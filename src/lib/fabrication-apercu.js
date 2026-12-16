/**
 * LA FABRICATION DE L'APERÇU — du HTML au fichier PDF marqué sur chaque
 * page (étape 2c-1, cahier §5.2).
 *
 * TOUT CE QUI DÉCIDE EST ICI, LES OUTILS SONT PASSÉS (K6). L'enveloppe du
 * téléphone (`devis-pdf.js`) ne fait que fournir les vrais outils —
 * l'impression d'`expo-print`, les fichiers d'`expo-file-system`, le module
 * `pdf-lib` — et `verifier-apercu` (F) fait tourner CE fichier avec des faux
 * qui enregistrent leurs appels : le verrou, les délais, l'effacement du
 * fichier brut, la purge, le refus d'un document vide se JOUENT, au lieu
 * d'être relus.
 *
 * LES ÉTAPES, chacune NOMMÉE dans sa phrase (la leçon d'`envoiTelephone` :
 * sur un défaut qu'on ne peut pas reproduire, la phrase que lit l'artisan est
 * la seule donnée qu'on aura) :
 *   module → purge → mise en page → validité → lecture → marque → écriture.
 *
 * LE DÉLAI D'UNE ÉTAPE LOCALE NE PASSE JAMAIS PAR `messageClair` (T7) :
 * `avecDelai` lève une erreur qu'`erreurs.js` prend pour une coupure du
 * RÉSEAU. Un rendu de pages trop long n'est pas une coupure : il a ses
 * phrases, et son minuteur (`attendre`, passé).
 *
 * LE VERROU, ET LE RENDU QUI NE REVIENT JAMAIS (T7). `expo-print` ne sait pas
 * quand le moteur de rendu de WebKit meurt : sa promesse peut ne JAMAIS se
 * régler. D'où :
 *   - un seul rendu à la fois : un second appel ATTEND le premier ;
 *   - au délai DOUX (30 s), la fabrication rend son échec (« met trop
 *     longtemps »), mais le verrou reste tenu : le rendu tourne peut-être
 *     encore ;
 *   - au délai DUR (90 s), le verrou se relâche : le rendu est perdu ;
 *   - un résultat arrivé APRÈS un délai voit son fichier brut EFFACÉ à son
 *     arrivée ;
 *   - `enCours()` rend une promesse qui se règle quand le rendu en cours
 *     finit ou est tenu pour perdu (et `null` quand rien ne tourne).
 *
 * LES FICHIERS (D21) : le dossier de l'aperçu est CRÉÉ avant d'écrire (sous
 * iOS, écrire dans un dossier absent échoue) ; le brut d'`expo-print` est
 * effacé dès qu'il est lu ; les deux dossiers sont purgés au geste suivant
 * (une application tuée laisse son fichier : la purge le ramasse). Aucune de
 * ces étapes de nettoyage ne lève jamais.
 *
 * LA PAGE D'UN DEVIS VALIDÉ (2c-3b-2, cahier 2c-3b §4.2, §4.4) passe par la
 * MÊME fabrique, sous LE MÊME verrou (une mise en page à la fois), par une
 * seconde porte, `fabriquerLeDevisValide` — la même chaîne (`laChaine`), trois
 * différences :
 *   - elle n'appelle PAS `purger()` : la purge effacerait le PDF que la carte
 *     d'aperçu affiche encore (PT-11) ;
 *   - elle marque par le tampon validé (`tamponnerValide`, sans « APERÇU ») ;
 *   - elle écrit dans `devis-valides/` (`dossierValides`), un dossier que
 *     `purger()` ne nomme JAMAIS, sous un nom NEUF à chaque fabrication
 *     (`<devis_id>-<n>.pdf`, `n` monte toujours : jamais le même fichier
 *     réécrit pendant qu'un envoi le lit, PT-4), et à côté son fichier voisin
 *     `<devis_id>-<n>.json` (l'identifiant du devis, l'empreinte du bloc, les
 *     versions, la taille) — c'est lui qui dira, avant de renvoyer un fichier
 *     déjà fabriqué, qu'il est bien celui de ce bloc (§4.3).
 * Elle n'efface que le brut d'`expo-print` qu'elle vient de LIRE. Qui efface
 * ces fichiers, et quand : à la déconnexion et à la suppression du compte,
 * `effacerLesDevisValides` (`devis-pdf.js`, depuis 2c-3b-2) ; le document
 * rangé, le devis supprimé, avec le geste (2c-3b-4). Rien ici ne le fait.
 * Un EXEMPLE d'Opus Dev (`provisoire: true`) n'est pas un devis : son fichier
 * va avec les aperçus (`apercu-devis/`, ramassé par la purge suivante), sans
 * fichier voisin.
 *
 * CE FICHIER N'IMPORTE QUE `./tampon-apercu.js`, `./tampon-valide.js` ET
 * `./format-a4.js`, qui n'importent rien d'autre : `node` le fait tourner.
 */

import { tamponner } from './tampon-apercu.js';
import { tamponnerValide } from './tampon-valide.js';
import * as A4 from './format-a4.js';

/** Le délai DOUX de la mise en page : la séance dit « met trop longtemps ».
 *  Une minute, et pas trente secondes : passé 5 s, l'écran dit « Sur un long
 *  devis, cela peut prendre jusqu’à une minute » — abandonné à 30 s, un rendu
 *  de 40 s n'était JAMAIS montré, et « Réessayer » rejouait le même échec
 *  (relectures « technique » et « écran » du 27/11, mesuré). Le délai DUR
 *  reste au-dessus. */
export const DELAI_DOUX = 60000;
/** Le délai DUR : le rendu est tenu pour perdu, le verrou se relâche. */
export const DELAI_DUR = 90000;

/** Les phrases de la fabrication, l'étape entre crochets (A.2 et §5.2). */
export const PHRASES_DE_LA_FABRICATION = Object.freeze({
  module: '[module] Cette version d’Opus ne sait pas encore fabriquer un aperçu : mettez Opus à jour.',
  /* pdf-lib ABSENT DU PAQUET (relecture « technique » du 27/11) : un
     `npm ci` oublié sur l'ordinateur, après un `git pull` — mettre Opus à
     jour n'y ferait rien. La commande est celle que le propriétaire lance
     déjà (PowerShell). */
  moduleAbsent: '[module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), '
    + 'lancez « npm ci », puis « npx expo start -c ».',
  tropLong: '[mise en page] Le téléphone met trop longtemps à fabriquer les pages.',
  rendu: '[mise en page] Le téléphone n’a pas pu fabriquer les pages.',
  vide: '[mise en page] Le téléphone a rendu un document vide.',
  lecture: '[lecture] Le document fabriqué n’a pas pu être relu.',
  marque: '[marque sur chaque page] L’aperçu n’a pas pu être marqué sur chaque page : il n’est pas montré.',
  ecriture: '[écriture] L’aperçu n’a pas pu être rangé sur le téléphone.',
});

/** Les outils sans lesquels la fabrication ne peut pas commencer. */
export const OUTILS_REQUIS = Object.freeze([
  'imprimer', 'lireOctets', 'creerDossier', 'ecrire', 'effacer', 'lister', 'existe', 'maintenant', 'attendre', 'nouvelId',
]);
/** …et, pour la page d'un devis validé, de quoi écrire le fichier voisin
 *  (un texte JSON). Le dossier `dossierValides` est exigé aussi. */
export const OUTILS_REQUIS_VALIDE = Object.freeze([...OUTILS_REQUIS, 'ecrireTexte']);

/** Les phrases de la page d'un devis validé qui ne sont pas celles de
 *  l'aperçu : on ne parle plus d'un « aperçu ». Les étapes de mise en page,
 *  de validité et de lecture disent la même chose.
 *  L'étape `module` a les siennes depuis 2c-3b-4b (plan v2 §B.3, relecture
 *  de 2c-3b-2, PAGE-4, TEL-6) : avant, `laChaine` écrivait en dur la phrase
 *  de l'aperçu (« …fabriquer un aperçu… ») — or, quand un devis validé ne se
 *  fabrique pas, le devis EST validé et l'écran doit le dire (la règle de la
 *  chaîne : après le numéro, on ne revient jamais au brouillon). `module` :
 *  cette version ne sait pas fabriquer le document ; `moduleAbsent` : pdf-lib
 *  manque au paquet (un `npm ci` oublié sur l'ordinateur).
 *  Textes à montrer au propriétaire. */
export const PHRASES_DU_DEVIS_VALIDE = Object.freeze({
  marque: '[marque sur chaque page] Le document n’a pas pu être marqué sur chaque page : il n’est pas fabriqué.',
  ecriture: '[écriture] Le document n’a pas pu être enregistré sur le téléphone.',
  module: '[module] Cette version d’Opus ne sait pas encore fabriquer ce document : mettez Opus à jour. Votre devis, lui, reste validé.',
  moduleAbsent: '[module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), '
    + 'lancez « npm ci », puis « npx expo start -c ». Votre devis, lui, reste validé.',
});

/** Ce qu'un identifiant de devis peut être pour nommer un fichier : des
 *  lettres, des chiffres et des tirets (un UUID). */
const FORME_DE_L_IDENTIFIANT = /^[A-Za-z0-9-]{1,64}$/;

const message = (e) => (e && e.message ? String(e.message) : String(e));

/* Un chemin dans un dossier : `<dossier>/<nom>`, sans double barre. */
const dansLeDossier = (dossier, nom) => `${String(dossier).replace(/\/+$/, '')}/${nom}`;

/**
 * LA FABRIQUE — `outils` : `{ imprimer, lireOctets, creerDossier, ecrire,
 * effacer, lister, existe, pdfLib, maintenant, attendre, nouvelId,
 * dossierApercu, dossierImpression }` (ou `null` : pas de téléphone qui sache
 * imprimer) — et, pour la page d'un devis validé, `ecrireTexte` et
 * `dossierValides`. `a4` : le format (par défaut, `format-a4.js`).
 *   → { fabriquer, fabriquerLeDevisValide, enCours, effacer, purger }
 */
export function creerFabrique(outils, a4 = A4) {
  const o = outils || null;
  let verrou = null;

  /* Prendre le verrou : la promesse qu'`enCours()` rend, et la main qui le
     relâche — une seule fois, quel que soit le chemin. */
  const prendre = () => {
    let relacher = null;
    const promesse = new Promise((r) => { relacher = r; });
    const v = { promesse, libre: false };
    v.liberer = () => {
      if (v.libre) return;
      v.libre = true;
      if (verrou === v) verrou = null;
      relacher();
    };
    verrou = v;
    return v;
  };

  /* Les nettoyages ne lèvent jamais : un fichier qui ne s'efface pas n'est
     pas une raison de perdre l'aperçu. */
  const effacer = (uri) => {
    if (!o || typeof uri !== 'string' || !uri) return false;
    try { o.effacer(uri); return true; } catch { return false; }
  };
  const lister = (dossier) => {
    if (!o || !dossier) return [];
    try {
      const l = o.lister(dossier);
      return Array.isArray(l) ? l.filter((x) => typeof x === 'string') : [];
    } catch { return []; }
  };
  const existe = (uri) => {
    if (!o || typeof uri !== 'string') return null;
    try { return !!o.existe(uri); } catch { return null; }
  };
  /** La purge : les aperçus de `apercu-devis/`, et les PDF bruts que
   *  l'impression a laissés. Ne lève jamais ; rend le nombre de fichiers
   *  effacés. */
  const purger = () => {
    let n = 0;
    for (const uri of lister(o && o.dossierApercu)) if (effacer(uri)) n += 1;
    for (const uri of lister(o && o.dossierImpression)) if (/\.pdf$/i.test(uri) && effacer(uri)) n += 1;
    return n;
  };

  const instant = () => {
    const v = o.maintenant();
    return typeof v === 'number' ? v : Number(v);
  };

  /**
   * FABRIQUER — `html` : la page ; `textes` : les marques du document ;
   * `numeroAffiche` : « DEV-2026-···· » ; `surEtape(nom)` : prévenu quand la
   * marque commence (la séance l'affiche) ; `doitContinuer()` : lu avant
   * chaque étape (la séance arrêtée, la chaîne s'arrête là où elle en est).
   *   → { ok: true, uri, pages, pagesTelephone, polices, metadonnees, octets,
   *       durees, brutEncoreLa }
   *   → { ok: false, etape, phrase, detail, durees }
   */
  async function fabriquer({ html, textes, numeroAffiche, surEtape = null, doitContinuer = null } = {}) {
    return laChaine({
      html, surEtape, doitContinuer, requis: OUTILS_REQUIS, purge: true, phrases: PHRASES_DE_LA_FABRICATION,
      marquer: (octets) => tamponner(o.pdfLib, octets, { textes, numeroAffiche, a4 }),
      ecrireLeResultat: async (tampon, ecrits) => {
        o.creerDossier(o.dossierApercu);
        const uri = dansLeDossier(o.dossierApercu, `${o.nouvelId()}.pdf`);
        ecrits.push(uri);
        await o.ecrire(uri, tampon.octets);
        return { uri };
      },
    });
  }

  /* Le `<n>` d'un fichier de devis validé : l'heure, et jamais deux fois le
     même (il monte toujours, même si l'horloge recule ou se répète). */
  let dernierN = 0;
  const nouveauN = () => {
    const t = Math.trunc(instant());
    dernierN = Number.isFinite(t) && t > dernierN ? t : dernierN + 1;
    return dernierN;
  };

  /**
   * FABRIQUER LA PAGE D'UN DEVIS VALIDÉ (2c-3b-2) — `html` : la page de
   * `devisHtmlValide` ; `textes` : les marques du document (sans
   * « APERÇU ») ; `numeroAffiche` : « DEV-2026-0001 » ; `voisin` :
   * `{ devis_id, empreinte, versions }`, que le fichier voisin garde, avec
   * la taille du PDF ; `provisoire` : un exemple d'Opus Dev (le fichier va
   * avec les aperçus, sans voisin). Sous le MÊME verrou que l'aperçu, SANS
   * purge.
   *   → { ok: true, uri, uriVoisin, pages, pagesTelephone, polices,
   *       metadonnees, octets, durees, brutEncoreLa }
   *   → { ok: false, etape, phrase, detail, durees }
   */
  async function fabriquerLeDevisValide({
    html, textes, numeroAffiche, voisin = null, provisoire = false, surEtape = null, doitContinuer = null,
  } = {}) {
    const requis = provisoire ? OUTILS_REQUIS : OUTILS_REQUIS_VALIDE;
    const devisId = voisin && voisin.devis_id;
    if (!provisoire) {
      const sansVoisin = !voisin || typeof devisId !== 'string' || !FORME_DE_L_IDENTIFIANT.test(devisId);
      const sansDossier = !o || typeof o.dossierValides !== 'string' || !o.dossierValides;
      if (sansVoisin || sansDossier) {
        return {
          ok: false, etape: 'module', phrase: PHRASES_DU_DEVIS_VALIDE.module,
          detail: sansDossier ? 'le dossier des devis validés manque' : 'le devis du fichier voisin manque', durees: {},
        };
      }
    }
    return laChaine({
      html, surEtape, doitContinuer, requis, purge: false,
      phrases: { ...PHRASES_DE_LA_FABRICATION, ...PHRASES_DU_DEVIS_VALIDE },
      marquer: (octets) => tamponnerValide(o.pdfLib, octets, { textes, numeroAffiche, a4 }),
      ecrireLeResultat: async (tampon, ecrits) => {
        if (provisoire) {
          o.creerDossier(o.dossierApercu);
          const uri = dansLeDossier(o.dossierApercu, `${o.nouvelId()}.pdf`);
          ecrits.push(uri);
          await o.ecrire(uri, tampon.octets);
          return { uri, uriVoisin: null };
        }
        o.creerDossier(o.dossierValides);
        const nom = `${devisId}-${nouveauN()}`;
        const uri = dansLeDossier(o.dossierValides, `${nom}.pdf`);
        const uriVoisin = dansLeDossier(o.dossierValides, `${nom}.json`);
        ecrits.push(uri);
        await o.ecrire(uri, tampon.octets);
        ecrits.push(uriVoisin);
        await o.ecrireTexte(uriVoisin, JSON.stringify({
          devis_id: devisId, empreinte: voisin.empreinte ?? null, versions: voisin.versions ?? null, octets: tampon.octets.length,
        }));
        return { uri, uriVoisin };
      },
    });
  }

  /* LA CHAÎNE, POUR LES DEUX PORTES : les outils, le verrou, la purge (pour
     l'aperçu seulement), la mise en page et ses délais, la validité, la
     lecture et le brut effacé, la marque (`marquer`), l'écriture
     (`ecrireLeResultat`, qui note dans `ecrits` ce qu'il a commencé
     d'écrire : effacé si l'écriture échoue). Chaque phrase vient de
     `phrases`, celles de la porte — le module compris depuis 2c-3b-4b
     (PAGE-4) : un devis validé ne dit jamais « un aperçu ». */
  async function laChaine({ html, surEtape, doitContinuer, requis, purge, phrases, marquer, ecrireLeResultat }) {
    const durees = {};
    const refus = (etape, phrase, detail = null) => ({ ok: false, etape, phrase, detail: detail == null ? null : String(detail), durees });
    const manquants = o ? requis.filter((k) => typeof o[k] !== 'function') : ['tous'];
    if (!o || manquants.length) {
      return refus('module', phrases.module, o ? `outils absents : ${manquants.join(', ')}` : 'aucun outil');
    }
    if (!o.pdfLib || o.pdfLib.absent || !o.pdfLib.PDFDocument) {
      const detail = o.pdfLib && o.pdfLib.erreur ? message(o.pdfLib.erreur) : 'pdf-lib absent';
      /* Absent du paquet (le message de Metro ou de `node`), ou planté à son
         chargement : deux causes, deux phrases. */
      const absentDuPaquet = /Cannot find module|Requiring unknown module|Unable to resolve/i.test(detail);
      return refus('module', absentDuPaquet ? phrases.moduleAbsent : phrases.module, detail);
    }
    const continuer = () => (typeof doitContinuer === 'function' ? doitContinuer() !== false : true);

    /* Un rendu à la fois : on attend celui qui tourne (ou qui est tenu pour
       perdu au délai dur). */
    while (verrou) await verrou.promesse;
    if (!continuer()) return refus('arret', null);
    const v = prendre();
    let relacherPlusTard = false;
    const t0 = instant();
    try {
      /* LA PURGE (D21) : ce que le geste précédent a laissé — pour l'aperçu
         seulement : la page d'un devis validé ne purge rien (PT-11). */
      if (purge) {
        purger();
        durees.purge = instant() - t0;
        if (!continuer()) return refus('arret', null);
      }

      /* LA MISE EN PAGE, avec ses deux délais. */
      const t1 = instant();
      const rendu = Promise.resolve().then(() => o.imprimer({
        html,
        width: a4.A4_PT.largeur,
        height: a4.A4_PT.hauteur,
        margins: { top: a4.MARGES_PT.top, right: a4.MARGES_PT.right, bottom: a4.MARGES_PT.bottom, left: a4.MARGES_PT.left },
        base64: false,
      }));
      const DOUX = {};
      let issue;
      try {
        issue = await Promise.race([rendu, o.attendre(DELAI_DOUX).then(() => DOUX)]);
      } catch (e) {
        return refus('mise en page', phrases.rendu, message(e));
      }
      if (issue === DOUX) {
        /* Le rendu tourne peut-être encore : le verrou reste tenu jusqu'à
           sa fin, ou jusqu'au délai dur ; son fichier, s'il arrive, est
           effacé à son arrivée. */
        relacherPlusTard = true;
        rendu.then((r) => { if (r && typeof r.uri === 'string') effacer(r.uri); v.liberer(); }, () => v.liberer());
        o.attendre(DELAI_DUR - DELAI_DOUX).then(() => v.liberer(), () => v.liberer());
        return refus('mise en page', phrases.tropLong, `plus de ${DELAI_DOUX / 1000} s`);
      }
      durees.miseEnPage = instant() - t1;
      const r = issue;
      const brut = r && typeof r.uri === 'string' ? r.uri : null;

      /* LA VALIDITÉ (D22) : une adresse, et au moins une page. */
      if (!brut || !(Number(r.numberOfPages) > 0)) {
        effacer(brut);
        return refus('validité', phrases.vide, `uri ${typeof (r && r.uri)}, pages ${r ? r.numberOfPages : 'aucune'}`);
      }
      if (!continuer()) { effacer(brut); return refus('arret', null); }

      /* LA LECTURE, puis le brut EFFACÉ dans tous les cas. */
      const t2 = instant();
      let octets;
      try {
        octets = await o.lireOctets(brut);
        if (!octets || typeof octets.length !== 'number' || octets.length === 0) throw new Error('aucun octet');
      } catch (e) {
        effacer(brut);
        return refus('lecture', phrases.lecture, message(e));
      }
      effacer(brut);
      const brutEncoreLa = existe(brut);
      durees.relecture = instant() - t2;
      if (!continuer()) return refus('arret', null);

      /* LA MARQUE SUR CHAQUE PAGE. Un document de zéro page est un document
         VIDE : la même phrase que l'impression qui n'en rend aucune. */
      if (typeof surEtape === 'function') { try { surEtape('marque'); } catch { /* l'écran ne doit rien casser ici */ } }
      const t3 = instant();
      let tampon;
      try {
        tampon = await marquer(octets);
      } catch (e) {
        if (e && e.code === 'vide') return refus('marque', phrases.vide, message(e));
        return refus('marque', phrases.marque, message(e));
      }
      durees.marque = instant() - t3;
      if (!continuer()) return refus('arret', null);

      /* L'ÉCRITURE : le dossier CRÉÉ d'abord (T6). */
      const t4 = instant();
      const ecrits = [];
      let ecrit;
      try {
        ecrit = await ecrireLeResultat(tampon, ecrits);
      } catch (e) {
        ecrits.forEach((u) => effacer(u));
        return refus('écriture', phrases.ecriture, message(e));
      }
      durees.ecriture = instant() - t4;
      durees.total = instant() - t0;
      return {
        ok: true,
        ...ecrit,
        pages: tampon.pages,
        pagesTelephone: Number(r.numberOfPages),
        polices: tampon.polices,
        metadonnees: tampon.metadonnees,
        octets: tampon.octets.length,
        durees,
        brutEncoreLa,
      };
    } finally {
      if (!relacherPlusTard) v.liberer();
    }
  }

  return {
    fabriquer,
    fabriquerLeDevisValide,
    enCours: () => (verrou ? verrou.promesse : null),
    effacer,
    purger,
  };
}
