/**
 * VALIDER ET NUMÉROTER UN DEVIS — étape 2c-3b-4b (plan v2, étape A).
 *
 * POURQUOI CE FICHIER EXISTE
 * --------------------------
 * Valider un devis est le geste qui ne se défait pas : la base lui donne un
 * numéro (`valider_devis`, section 55.7), fige ce que la page imprime, et
 * plus rien ne se modifie. Tout ce qui DÉCIDE autour de ce geste vit ici,
 * dans un fichier que `node` fait tourner sans React Native :
 *   - `peutValider` : le bouton « Valider et numéroter » s'affiche-t-il, et
 *     sinon, quelle phrase dit pourquoi — UNE seule porte, appelée par
 *     l'aperçu seulement (F.3) ;
 *   - `confirmationDeLaValidation` : la feuille qui demande confirmation,
 *     datée par l'INSTANTANÉ que la base a calculé (jamais par l'horloge du
 *     téléphone : un téléphone à l'heure fausse imprimerait une date fausse
 *     dans une phrase qui engage) ;
 *   - `validerEtRanger` : la chaîne — enregistrer, valider, relire le bloc
 *     figé, fabriquer le document, l'envoyer dans l'espace privé `devis`,
 *     le ranger ;
 *   - `rangerDepuisLaFiche` : « Ranger le document » de la fiche d'un devis
 *     validé ;
 *   - le verrou par devis, pour que deux gestes sur le même devis ne se
 *     croisent pas.
 *
 * LA RÈGLE QUI PORTE TOUT : APRÈS LE NUMÉRO, ON NE REVIENT JAMAIS AU
 * BROUILLON. Une fois que la base a numéroté le devis, il EST validé, quoi
 * qu'il arrive ensuite au document (une fabrication refusée, un envoi coupé,
 * un rangement refusé). L'écran le dit, et propose « Ranger le document » ;
 * jamais « Valider et numéroter » une seconde fois (garantie 1).
 *
 * Tous les outils sont INJECTÉS : le réseau, le stockage, la fabrique, la
 * file d'écriture. Le contrôle (`verifier-devis`, section F) fait tourner la
 * chaîne avec de faux outils, scénario par scénario.
 *
 * Il n'importe que six fichiers, tous purs (F.0) : `devis.js` (les textes),
 * `erreurs.js` (les refus de la base, `messageClair`), `etapes-apercu.js`
 * (la phrase d'un enregistrement qui bloque, les présentations),
 * `instantane-devis.js` (les versions et les statuts), `entreprise.js` (la
 * date en français) et `formats.js` (« 30 jours », « 1 jour »). Aucune
 * horloge cachée.
 */
import { TEXTES_DE_LA_VALIDATION, remplirTexte } from './devis.js';
import { REFUS_VALIDATION, estUnRefusDefinitif, messageClair } from './erreurs.js';
import {
  PHRASES_DE_LA_SEANCE, PRESENTATIONS_DE_L_ECRAN, nomDeLaPresentation, phraseDeLEnregistrement,
} from './etapes-apercu.js';
import { STATUTS_EDITEUR, VERSION_INSTANTANE, VERSIONS_DU_RENDU } from './instantane-devis.js';
import { dateFrancaise } from './entreprise.js';
import { nombreDe } from './formats.js';

const T = TEXTES_DE_LA_VALIDATION;

/** La taille la plus grande qu'un document de devis peut avoir dans
 *  l'espace privé `devis` : 10 485 760 octets (l'espace la refuse au-delà,
 *  section 56.1, et `ranger_le_document` aussi, OP034). Jugée AVANT l'envoi :
 *  envoyer 12 Mo sur un réseau de chantier pour se les voir refuser serait
 *  du temps perdu. */
export const TAILLE_MAX_DU_DOCUMENT = 10485760;

/* L'empreinte de l'aperçu, telle que la base la calcule
   (`empreinte_de_l_apercu`, un md5) : 32 caractères hexadécimaux, en
   minuscules. Une autre forme vient d'une base qui ne sait pas encore
   valider. */
const FORME_DE_L_EMPREINTE = /^[0-9a-f]{32}$/;

/* Le triplet de CETTE application : ce qu'elle compose. La base n'accepte
   une validation que pour un triplet de `rendus_acceptes()` ; les trois
   numéros viennent des constantes, JAMAIS de la séance (N9) — une séance
   ne choisit pas la version de la page qu'elle fige. */
const TRIPLET_DE_L_APPLICATION = Object.freeze({
  instantane: VERSION_INSTANTANE,
  composition: VERSIONS_DU_RENDU.composition,
  gabarit: VERSIONS_DU_RENDU.gabarit,
});
const CHAMPS_DU_TRIPLET = Object.freeze(['instantane', 'composition', 'gabarit']);

/* ================================================================== */
/*  A.1 — LE BOUTON S'AFFICHE-T-IL ?                                    */
/* ================================================================== */

const MUET = Object.freeze({ visible: false, phrase: null, cle: null, suite: null });
const BOUTON = Object.freeze({ visible: true, phrase: null, cle: null, suite: 'valider' });

/* Une règle en échec : sa phrase (remplie s'il le faut), sa clé, et ce que
   la rangée propose à la place du bouton (`'refaire'` : « Refaire
   l’aperçu » ; `null` : rien, la phrase seule). */
function enEchec(cle, suite = null, ...valeurs) {
  return Object.freeze({
    visible: false,
    phrase: valeurs.length ? remplirTexte(T[cle], ...valeurs) : T[cle],
    cle,
    suite,
  });
}

/* Le triplet de l'application est-il dans `rendus` ? Comparé CHAMP PAR
   CHAMP, jamais comme une chaîne : la base range les clés d'un `jsonb`
   autrement (`{"gabarit": 6, "instantane": 3, "composition": 5}`).
   `'oui'` ; `'plus_recente'` quand un triplet de la base est plus grand sur
   un champ au moins (c'est l'APPLICATION qui est en retard) ; `'non'`
   sinon (c'est la base). */
function versionDansLesRendus(rendus) {
  const triplets = rendus.filter((t) => t && typeof t === 'object' && !Array.isArray(t));
  if (triplets.some((t) => CHAMPS_DU_TRIPLET.every((c) => t[c] === TRIPLET_DE_L_APPLICATION[c]))) return 'oui';
  if (triplets.some((t) => CHAMPS_DU_TRIPLET.some((c) => Number.isInteger(t[c]) && t[c] > TRIPLET_DE_L_APPLICATION[c]))) {
    return 'plus_recente';
  }
  return 'non';
}

/* Le logo, tel que la composition l'a jugé (`etatDuLogoLu`, étape B) :
   ce qui peut se corriger en refaisant l'aperçu (une lecture ratée, une
   image arrivée en partie) propose « Refaire l’aperçu » ; ce qui ne le peut
   pas (une image illisible, un fichier disparu) envoie dans « Mon
   entreprise ». Une valeur inconnue — `undefined` compris — est traitée
   comme une lecture ratée : on ne valide jamais une page dont on ne sait
   pas si son logo est entier. */
const LOGO_SANS_REFUS = Object.freeze(['aucun', 'entier']);
const REFUS_DU_LOGO = Object.freeze({
  non_lu: Object.freeze(['logoNonLu', 'refaire']),
  tronque: Object.freeze(['logoIncomplet', 'refaire']),
  illisible: Object.freeze(['logoAChoisir', null]),
  introuvable: Object.freeze(['logoAChoisir', null]),
});

/**
 * LE BOUTON « VALIDER ET NUMÉROTER » S'AFFICHE-T-IL ? (plan v2 §A.1)
 *
 * `etat` : l'état de la séance de l'aperçu, lu au moment
 * (`seance.pourValider()`) ; `plateforme` : `'ios'`, `'android'` ou `'web'`,
 * passée par l'écran.
 *   → `{ visible: true, phrase: null, cle: null, suite: 'valider' }` : le
 *     bouton ;
 *   → `{ visible: false, phrase, cle, suite }` : la phrase qui dit pourquoi,
 *     et `suite` — `'refaire'` (« Refaire l’aperçu ») ou `null`.
 *
 * LA GARDE 0 EST MUETTE (ni bouton ni phrase) : un aperçu qui n'est ni prêt
 * ni au navigateur, un EXEMPLE, un devis déjà validé, ou un état sans
 * `validation` (la base ne l'a pas rendue).
 *
 * PUIS DIX RÈGLES, DANS CET ORDRE — LA PREMIÈRE QUI ÉCHOUE PARLE SEULE :
 *   1. l'appareil (Android ne valide pas ; l'iPhone et le navigateur, oui —
 *      au navigateur, la chaîne s'arrête après le numéro, le document se
 *      fabriquant sur l'iPhone) ;
 *   2. la forme de la base (l'empreinte, les rendus) ;
 *   3. la version (le triplet de l'application parmi ceux de la base) ;
 *   4. le statut d'Opus (essai, particulier, micro, société) ;
 *   5. la liste « Pour le remettre » est LUE ;
 *   6. elle est VIDE ;
 *   7. la présentation montrée est celle de « Mon entreprise » (décision
 *      Q4 du propriétaire, 10/12/2026 : on valide ce que ses clients
 *      verront) — et cette version la connaît ;
 *   8. le logo est entier (ou il n'y en a pas) ;
 *   9. la page ne porte aucune mention à compléter entre crochets
 *      (décision 5, A1 : « L'application refuse ») ;
 *  10. la confirmation se compose (le jour, l'année, la validité) — en
 *      DERNIER : placée plus haut, un devis sans validité dirait « la base
 *      n’est pas prête » au lieu de « complétez ce qui manque ».
 */
export function peutValider(etat, plateforme) {
  const e = etat && typeof etat === 'object' ? etat : null;
  if (!e || (e.etape !== 'pret' && e.etape !== 'web')) return MUET;
  if (e.exemple === true || (e.faits && typeof e.faits === 'object' && e.faits.exemple === true) || e.valide === true) return MUET;
  if (e.devis && typeof e.devis === 'object' && e.devis.statut === 'remis') return MUET;
  const v = e.validation;
  if (!v || typeof v !== 'object') return MUET;

  /* 1. L'appareil. */
  if (plateforme === 'android') return enEchec('pasSurCetAppareil');
  /* 2. La forme de la base. */
  if (typeof v.empreinte !== 'string' || !FORME_DE_L_EMPREINTE.test(v.empreinte) || !Array.isArray(v.rendus)) {
    return enEchec('basePasPrete');
  }
  /* 3. La version. */
  const version = versionDansLesRendus(v.rendus);
  if (version === 'plus_recente') return enEchec('mettreAJour');
  if (version !== 'oui') return enEchec('basePasPrete');
  /* 4. Le statut d'Opus. */
  if (!STATUTS_EDITEUR.includes(v.statut)) return enEchec('mettreAJour');
  /* 5. La liste « Pour le remettre », lue. */
  if (!Array.isArray(e.motifs)) return enEchec('motifsNonLus', 'refaire');
  /* 6. …et vide. */
  if (e.motifs.length > 0) return enEchec('completer');
  /* 7. La présentation : d'abord une présentation enregistrée que cette
        version ne connaît pas (l'aperçu montre alors « Épuré », qui n'est
        PAS forcément celle de ses devis : M-5) ; puis la montrée, égale à
        l'enregistrée. */
  const enregistree = e.presentationEnregistree ?? 'epure';
  if (e.presentationInconnue === true || !PRESENTATIONS_DE_L_ECRAN.includes(enregistree)) {
    return enEchec('presentationInconnue');
  }
  if (e.presentation !== enregistree) return enEchec('revenirALaPresentation', null, nomDeLaPresentation(enregistree));
  /* 8. Le logo. */
  if (!LOGO_SANS_REFUS.includes(e.logoEntier)) {
    const [cle, suite] = Object.prototype.hasOwnProperty.call(REFUS_DU_LOGO, e.logoEntier)
      ? REFUS_DU_LOGO[e.logoEntier] : REFUS_DU_LOGO.non_lu;
    return enEchec(cle, suite);
  }
  /* 9. Aucun crochet à compléter sur la page — un nombre qui n'est pas un
        entier est traité, par prudence, comme un crochet. */
  if (!(Number.isInteger(e.crochets) && e.crochets === 0)) return enEchec('marqueursSurLaPage');
  /* 10. La confirmation se compose. */
  if (confirmationDeLaValidation(e) === null) return enEchec('basePasPrete');
  return BOUTON;
}

/* ================================================================== */
/*  A.2 — LA FEUILLE DE CONFIRMATION                                    */
/* ================================================================== */

/* Le nombre de jours d'un mois, sans aucune horloge : un calcul. */
function joursDuMois(annee, mois) {
  if (mois === 2) return (annee % 4 === 0 && annee % 100 !== 0) || annee % 400 === 0 ? 29 : 28;
  return [4, 6, 9, 11].includes(mois) ? 30 : 31;
}

/* « AAAA-MM-JJ », et une date qui EXISTE (pas de 31 février), ou `null`. */
function jourLisible(jour) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(typeof jour === 'string' ? jour : '');
  if (!m) return null;
  const a = Number(m[1]);
  const mo = Number(m[2]);
  const j = Number(m[3]);
  if (mo < 1 || mo > 12 || j < 1 || j > joursDuMois(a, mo)) return null;
  return jour;
}

/**
 * LA FEUILLE DE CONFIRMATION (plan v2 §A.2) —
 * `{ titre, corps, essai, confirmer, annuler }`, ou `null`.
 *
 * DATÉE PAR L'INSTANTANÉ, jamais par le téléphone : `etat.instantane.jour`
 * (« AAAA-MM-JJ », le jour de Paris que la base a posé), son année, et la
 * validité du devis. Le jour est EXACTEMENT celui que la page validée
 * imprimera (`documentDuDevisValide`, « Date : JJ/MM/AAAA ») : la phrase
 * promet « la date du … », elle doit dire la bonne.
 *
 * `essai` : la phrase de l'essai, quand le statut que la base a rendu est
 * `essai` ; `null` sinon.
 *
 * `null` si l'un des trois faits manque ou ne se lit pas (un jour qui
 * n'existe pas, une année qui n'est pas celle du jour, une validité qui
 * n'est pas un nombre entier de jours) : la règle 10 cache alors le bouton
 * — jamais un appui qui n'ouvrirait rien.
 */
export function confirmationDeLaValidation(etat) {
  const e = etat && typeof etat === 'object' ? etat : null;
  const i = e && e.instantane && typeof e.instantane === 'object' ? e.instantane : null;
  if (!i) return null;
  const jour = jourLisible(i.jour);
  if (!jour) return null;
  if (!Number.isInteger(i.annee) || i.annee !== Number(jour.slice(0, 4))) return null;
  const d = i.devis && typeof i.devis === 'object' ? i.devis : null;
  const validite = d ? d.validite_jours : null;
  if (!Number.isInteger(validite) || validite < 1) return null;
  const date = dateFrancaise(jour);
  if (!date) return null;
  const statut = e.validation && typeof e.validation === 'object' ? e.validation.statut : null;
  return Object.freeze({
    titre: T.confirmationTitre,
    corps: remplirTexte(T.confirmationCorps, i.annee, date, nombreDe(validite, 'jour', 'jours')),
    essai: statut === 'essai' ? T.confirmationEssai : null,
    confirmer: T.confirmer,
    annuler: T.annuler,
  });
}

/* ================================================================== */
/*  A.5 — LE VERROU PAR DEVIS                                           */
/* ================================================================== */

/**
 * UN VERROU PAR DEVIS (plan v2 §A.5) : `prendre(id)` rend VRAI s'il l'a
 * pris, FAUX si un autre geste le tient ; `rendre(id)` ; `tient(id)`. Pris
 * par la chaîne de validation, par « Ranger le document » et par la
 * suppression d'un devis validé : deux fiches du même devis (« Mes devis »
 * et « Ses devis ») ne peuvent pas ranger et supprimer en même temps — le
 * second geste reçoit « Un autre geste est en cours sur ce devis ».
 */
export function creerVerrouDesDevis() {
  const tenus = new Set();
  const cle = (id) => String(id);
  return Object.freeze({
    prendre(id) {
      if (id == null || tenus.has(cle(id))) return false;
      tenus.add(cle(id));
      return true;
    },
    rendre(id) { if (id != null) tenus.delete(cle(id)); },
    tient(id) { return id != null && tenus.has(cle(id)); },
  });
}

/** LE verrou de l'application, créé UNE fois : tous les gestes le partagent. */
export const VERROU_DES_DEVIS = creerVerrouDesDevis();

/* ================================================================== */
/*  A.3 — LA CHAÎNE : VALIDER, FABRIQUER, ENVOYER, RANGER               */
/* ================================================================== */

/** Les quatre étapes que la chaîne annonce, et le texte de chacune. */
export const ETAPES_DE_LA_VALIDATION = Object.freeze({
  enregistrement: 'etapeEnregistrement',
  validation: 'etapeValidation',
  fabrication: 'etapeFabrication',
  rangement: 'etapeRangement',
});

/** Le texte d'une étape de la chaîne, ou `null` pour un nom inconnu. */
export function texteDeLEtape(nom) {
  return Object.prototype.hasOwnProperty.call(ETAPES_DE_LA_VALIDATION, nom) ? T[ETAPES_DE_LA_VALIDATION[nom]] : null;
}

/* Les étapes d'AVANT le numéro : une erreur y laisse le devis en brouillon. */
const ETAPES_AVANT_LE_NUMERO = Object.freeze(['enregistrement', 'validation']);

/**
 * UNE ERREUR QU'UN OUTIL N'AURAIT PAS DÛ LEVER (plan v2 §A.6) :
 * `{ genre, phrase }`. Avant le numéro, rien n'est validé : refaire le geste
 * est sûr (`reessayable`). Après, le devis EST validé (`numerote`). La
 * phrase passe par `messageClair` — jamais le message brut, tel que
 * JavaScript l'a écrit.
 */
export function issueInconnue(e, etape) {
  return Object.freeze({
    genre: ETAPES_AVANT_LE_NUMERO.includes(etape) ? 'reessayable' : 'numerote',
    phrase: clair(e),
  });
}

/**
 * UNE ERREUR QUI SORT DE LA CHAÎNE ELLE-MÊME (essai sur l'iPhone du 21/12 :
 * « validerEtRanger : il manque devisId », une promesse rejetée que personne
 * n'attrapait — l'écran rouge d'Opus Dev, et rien du tout dans une version
 * publiée). `validerEtRanger` ne lève qu'à l'entrée, pour un outil
 * manquant ; mais la saisie attrape TOUT ce qui sort de son appel (la
 * fabrique des outils comprise) et en fait cette issue : genre `inconnue`,
 * ni succès, ni numéro, ni passation. Elle ne sait pas OÙ l'erreur est née,
 * donc elle ne dit pas si le devis a été validé — elle renvoie à « Mes
 * devis » (`erreurDeLaChaine`) ; et la carte ne rend pas le bouton
 * « Valider et numéroter » : rejouer la chaîne rejouerait la même erreur.
 */
export function issueDUneErreurDeLaChaine() {
  return issue('inconnue', { cle: 'erreurDeLaChaine', phrase: T.erreurDeLaChaine });
}

/* `messageClair`, sur ce qu'un outil a pu rendre : une erreur sans message
   (un objet qui ne porte qu'un code) donnerait « [object Object] » ; on lui
   passe alors une erreur vide qui garde le code. Et la phrase commence par
   une majuscule : sans sujet, la dernière phrase de `messageClair` (« une
   erreur est survenue ») n'en a pas. */
function clair(err) {
  if (typeof err === 'string' && err.trim()) return majuscule(messageClair(err));
  const e = err && typeof err === 'object' ? err : null;
  const lisible = e && typeof e.message === 'string' && e.message.trim()
    ? e : Object.assign(new Error(''), e && e.code ? { code: String(e.code) } : {});
  return majuscule(messageClair(lisible));
}
function majuscule(s) {
  const t = String(s || '');
  return t ? `${t.charAt(0).toUpperCase()}${t.slice(1)}` : t;
}

/* LA FORME D'UNE ISSUE — toujours la même, quel que soit le genre. Les
   drapeaux (`ok`, `numerote`, `interrompu`, `passation`) sont dérivés du
   genre, une seule fois, ici : la saisie lit les drapeaux, l'écran le
   genre ; les deux ne peuvent pas se contredire. `numerote` est vrai dès
   qu'un numéro a été obtenu PAR CE GESTE (le succès compris) ; `vert` :
   le seul bandeau vert est celui du succès. */
function issue(genre, plus = {}) {
  return Object.freeze({
    genre,
    ok: genre === 'ok',
    numerote: genre === 'ok' || genre === 'numerote',
    interrompu: genre === 'interrompu',
    passation: genre === 'passation',
    vert: genre === 'ok',
    numero: null,
    devis: null,
    phrase: null,
    cle: null,
    suite: null,
    code: null,
    detail: null,
    etat: genre === 'ok' ? 'valide' : (genre === 'numerote' ? 'a_ranger' : null),
    ...plus,
  });
}

/* Un appel d'outil qui ne lève jamais : sa valeur, ou `{ leve: e }`. */
async function sansLever(faire) {
  try {
    return { valeur: await faire() };
  } catch (e) {
    return { leve: e };
  }
}

const codeDe = (r) => String((r && (r.code || (r.erreur && r.erreur.code))) || '');
const messageDe = (r) => String((r && r.erreur && r.erreur.message) || '');

/* La phrase d'un refus de la base : la sienne (un code `OP…` porte déjà son
   français, que `messageClair` rend tel quel), à défaut la copie de
   `REFUS_VALIDATION` quand elle n'a pas de place à remplir, à défaut
   `messageClair`. */
function phraseDuRefus(r, code) {
  if (r && r.erreur && messageDe(r)) return clair(r.erreur);
  const copie = Object.prototype.hasOwnProperty.call(REFUS_VALIDATION, code) ? REFUS_VALIDATION[code] : null;
  if (typeof copie === 'string' && !copie.includes('%')) return copie;
  return clair((r && r.erreur) || { code });
}

/* « Votre session a peut-être expiré… », SANS le préfixe de la lecture :
   la base refuse d'exécuter `valider_devis` (42501) — le plus souvent, la
   session s'est perdue et le téléphone est retombé sur la clé publiable.
   La phrase générique de `messageClair` (« Il manque un `grant execute` »)
   est faite pour le développeur, pas pour l'artisan. */
const SESSION_PERDUE = PHRASES_DE_LA_SEANCE.sessionPerdue.replace(/^\[[^\]]*\]\s*/, '');

/* CE QUE DIT UNE RÉPONSE DE `valider` QUI N'EST PAS UN NUMÉRO :
   `{ genre, … }` — une passation (OP003 : validé AILLEURS, avec une autre
   empreinte) ; un refus (`suite` : `'refaire'` quand refaire l'aperçu peut
   suffire — OP029, le devis a changé ; OP030, il manque un point — ,
   `'revenir'` sinon) ; ou un échec à réessayer (40P01, 57014 : la
   transaction a été annulée en entier, rien n'est validé ; et toute erreur
   qui n'est pas un refus définitif). */
function lireLeRefus(r) {
  const code = codeDe(r);
  const m = messageDe(r).toLowerCase();
  if ((r && r.passation === true) || code === 'OP003') {
    return { genre: 'passation', code: 'OP003', phrase: phraseDuRefus(r, 'OP003') };
  }
  if (code === 'PGRST202' || (code === '42883' && m.includes('function')) || /function .* does not exist/.test(m)) {
    return { genre: 'refus', suite: 'revenir', code, cle: 'basePasPrete', phrase: T.basePasPrete };
  }
  if (code === '42501') return { genre: 'refus', suite: 'revenir', code, phrase: SESSION_PERDUE };
  if (code === '40P01' || code === '57014') return { genre: 'reessayable', code, phrase: clair((r && r.erreur) || { code }) };
  if (code === 'OP029' || code === 'OP030') return { genre: 'refus', suite: 'refaire', code, phrase: phraseDuRefus(r, code) };
  if ((r && r.definitif === true) || estUnRefusDefinitif({ code })) {
    return { genre: 'refus', suite: 'revenir', code, phrase: phraseDuRefus(r, code) };
  }
  return { genre: 'reessayable', code: code || null, phrase: clair((r && r.erreur) || { code }) };
}

/* Un numéro rendu par la base : une chaîne non vide, ou `null`. */
const numeroDe = (x) => (typeof x === 'string' && x ? x : null);

/* Le chemin du logo figé dans le bloc, ou `null`. */
function cheminDuLogoFige(bloc) {
  const inst = bloc && bloc.instantane && typeof bloc.instantane === 'object' ? bloc.instantane : null;
  const em = inst && inst.emetteur && typeof inst.emetteur === 'object' ? inst.emetteur : null;
  const chemin = em ? em.logo_chemin : null;
  return typeof chemin === 'string' && chemin ? chemin : null;
}

/* LE LOGO À PASSER À LA FABRIQUE — toujours une valeur (garantie 4) :
   `null` quand le bloc n'a pas de logo, sinon ce que `lireLeLogo` rend
   (`{ chemin, base64 }` ou `{ chemin, echec }`). Une lecture qui lève, ou
   qui rend une forme inattendue, est un échec du RÉSEAU : la composition
   dira « Votre logo n’a pas pu être lu ». */
async function logoDuBloc(bloc, lireLeLogo) {
  const chemin = cheminDuLogoFige(bloc);
  if (!chemin) return null;
  const lu = await sansLever(() => lireLeLogo(chemin));
  const l = lu.valeur;
  if (!l || typeof l !== 'object' || l.chemin !== chemin || (typeof l.base64 !== 'string' && typeof l.echec !== 'string')) {
    return { chemin, echec: 'reseau' };
  }
  return l;
}

/* La phrase d'un refus de la fabrique (ou de la composition qu'elle fait
   d'abord) : la sienne, ou celle d'une présentation inconnue ; `null`
   sinon (l'appelant dit alors « n’a pas pu être rangé »). */
function phraseDuRefusDeFabrication(f) {
  if (f && typeof f.phrase === 'string' && f.phrase.trim()) return f.phrase;
  if (f && f.raison === 'presentation_inconnue') return T.presentationInconnue;
  return null;
}

/* Les identifiants que la purge ne touche pas : le devis du geste, TOUJOURS
   (garantie 8), et ceux qui sont « à ranger » — leur paire déjà fabriquée
   est la copie que « Ranger le document » renverra. */
function aGarder(devisId, aRanger) {
  const ids = [String(devisId)];
  for (const id of Array.isArray(aRanger) ? aRanger : []) {
    if (id != null && !ids.includes(String(id))) ids.push(String(id));
  }
  return Object.freeze(ids);
}

const OUTILS_DE_LA_CHAINE = Object.freeze([
  'purger', 'enregistrer', 'valider', 'relireLeDevisValide', 'lireLeLogo', 'generation', 'fabriquer', 'envoyer', 'ranger',
  'effacerLaPaire', 'etapes', 'interrompu',
]);

/**
 * LA CHAÎNE (plan v2 §A.3), appelée par la saisie après « Valider et
 * numéroter » dans la feuille de confirmation. Les outils :
 *   - `devisId`, `proId`, `plateforme`, `etat` (`seance.pourValider()` au
 *     moment de l'appui), `verrou` (`VERROU_DES_DEVIS`), `aRanger` (les
 *     identifiants « à ranger » de « Mes devis » lu, ou `[]`) ;
 *   - `purger(garder)`, `enregistrer()` → bilan (attendre la file — jamais
 *     fermer la carte), `valider({ devisId, empreinte, composition,
 *     gabarit })`, `relireLeDevisValide(devisId)` → `{ ok, devis, bloc }`,
 *     `lireLeLogo(chemin)`, `generation()`, `fabriquer({ bloc, devis,
 *     logo })` → `{ ok: true, uri, octets }` ou `{ ok: false, etape,
 *     phrase }`, `envoyer({ uri, proId, devisId, octets })`,
 *     `ranger(devisId)`, `effacerLaPaire(uri)`, `etapes(nom)`,
 *     `interrompu()`.
 *
 * Elle ne LÈVE jamais (un outil qui lève est rattrapé) ; seul un outil
 * MANQUANT lève, avant tout : c'est une faute de programmation.
 *
 * Rend une ISSUE (`issue()`) : `occupe`, `bloque`, `interrompu`, `refus`,
 * `reessayable`, `coupure`, `passation`, `numerote` ou `ok`. (`inconnue`
 * n'est jamais rendue par elle : c'est la saisie qui la fait, d'une erreur
 * qui sort de cet appel — `issueDUneErreurDeLaChaine`.)
 *
 * LES GARANTIES (le contrôle les fait tenir, scénario par scénario) :
 *   1. après le numéro, aucune issue ne rend `suite: 'valider'` ;
 *   2. OP003 n'est jamais un échec à réessayer : c'est une passation ;
 *   3. `valider` est appelé au plus DEUX fois, toujours avec la même
 *      empreinte, et jamais après un refus définitif ;
 *   4. la fabrique reçoit le bloc RELU après le numéro, et toujours la clé
 *      `logo` ;
 *   5. la génération des fichiers est lue avant la fabrique et relue après
 *      l'envoi, QUEL QU'EN SOIT LE RÉSULTAT (relecture SECURITE-1) : si elle
 *      a changé (une déconnexion a vidé le dossier), rien n'est rangé et la
 *      paire est effacée ;
 *   6. le verrou est rendu dans un `finally` ;
 *   7. aucun texte n'est composé ailleurs que par `remplirTexte` sur les
 *      textes de la validation, ou repris de la base, de `messageClair`, de
 *      la composition ou de la fabrique ;
 *   8. la purge est appelée une fois, en tête, et garde toujours le devis
 *      du geste ;
 *   9. un envoi qui répond « déjà là » passe toujours au rangement — sauf
 *      quand la génération a changé : la garantie 5 l'emporte.
 */
export async function validerEtRanger(outils = {}) {
  const o = outils && typeof outils === 'object' ? outils : {};
  const absents = OUTILS_DE_LA_CHAINE.filter((k) => typeof o[k] !== 'function');
  if (!o.verrou || typeof o.verrou.prendre !== 'function' || typeof o.verrou.rendre !== 'function') absents.push('verrou');
  if (o.devisId == null || o.devisId === '') absents.push('devisId');
  if (absents.length) throw new Error(`validerEtRanger : il manque ${absents.join(', ')}`);

  const { devisId, proId, plateforme } = o;
  if (!o.verrou.prendre(devisId)) return issue('occupe', { cle: 'gesteEnCours', phrase: T.gesteEnCours });
  try {
    return await derouler(o, devisId, proId, plateforme);
  } finally {
    o.verrou.rendre(devisId);
  }
}

async function derouler(o, devisId, proId, plateforme) {
  const annoncer = (nom) => { try { o.etapes(nom); } catch { /* une annonce ne casse pas la chaîne */ } };
  const effacer = (uri) => { try { o.effacerLaPaire(uri); } catch { /* ne lève jamais */ } };

  /* LA PURGE, EN TÊTE (garantie 8) : les paires d'un AUTRE devis, qui ne
     sont pas « à ranger », et les PDF sans voisin. */
  await sansLever(() => o.purger(aGarder(devisId, o.aRanger)));

  const etat = o.etat && typeof o.etat === 'object' ? o.etat : {};
  const empreinte = etat.validation && typeof etat.validation === 'object' ? etat.validation.empreinte : null;
  if (typeof empreinte !== 'string' || !FORME_DE_L_EMPREINTE.test(empreinte)) {
    return issue('refus', { suite: 'revenir', cle: 'basePasPrete', phrase: T.basePasPrete });
  }

  /* L'ENREGISTREMENT : ce qui n'est pas en base ne se valide pas. */
  annoncer('enregistrement');
  const en = await sansLever(() => o.enregistrer());
  if ('leve' in en) {
    const i = issueInconnue(en.leve, 'enregistrement');
    return issue(i.genre, { phrase: i.phrase });
  }
  const bilan = en.valeur;
  if (!bilan || bilan.ok !== true) {
    const complete = phraseDeLEnregistrement(bilan);
    const prefixe = PHRASES_DE_LA_SEANCE.prefixeEnregistrement;
    const suite = complete.startsWith(prefixe) ? complete.slice(prefixe.length) : complete;
    return issue('bloque', { cle: 'pasValide', phrase: `${T.pasValide}${suite}` });
  }

  /* LA SÉANCE ARRÊTÉE avant l'appel : rien n'a été validé, on se tait. */
  const arrete = await sansLever(() => o.interrompu());
  if (arrete.valeur === true) return issue('interrompu');

  /* LA VALIDATION — au plus deux appels, la même empreinte (garantie 3). */
  annoncer('validation');
  const demande = {
    devisId, empreinte, composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit,
  };
  const appeler = async () => {
    const r = await sansLever(() => o.valider({ ...demande }));
    /* Un appel qui lève ne dit pas si la base a validé : c'est une
       coupure, que la relecture tranchera. */
    if ('leve' in r) return { ok: false, coupure: true, erreur: r.leve };
    return r.valeur && typeof r.valeur === 'object' ? r.valeur : { ok: false, coupure: true };
  };
  let r = await appeler();
  if (r.ok !== true && r.coupure === true) r = await appeler();

  let numero = null;
  let devisRelu = null;
  let blocRelu = null;
  if (r.ok === true && numeroDe(r.numero)) {
    numero = r.numero;
  } else if (r.ok === true || r.coupure === true) {
    /* La base ne répond toujours pas (ou répond sans numéro) : on RELIT le
       devis. Validé → la suite, le bloc en main ; brouillon ou illisible →
       la coupure, et le bouton reste (rejouer est sûr : la même empreinte
       rend le même numéro). */
    const relu = await sansLever(() => o.relireLeDevisValide(devisId));
    const l = relu.valeur;
    if (l && l.ok === true && l.devis && l.devis.statut === 'remis' && numeroDe(l.devis.numero)) {
      numero = l.devis.numero;
      devisRelu = l.devis;
      blocRelu = l.bloc && typeof l.bloc === 'object' ? l.bloc : null;
    } else {
      return issue('coupure', { cle: 'coupureValidation', phrase: T.coupureValidation });
    }
  } else {
    const refus = lireLeRefus(r);
    if (refus.genre === 'passation') {
      return issue('passation', { code: 'OP003', phrase: refus.phrase, devis: Object.freeze({ id: devisId, statut: 'remis' }) });
    }
    return issue(refus.genre, {
      code: refus.code, phrase: refus.phrase, cle: refus.cle || null, suite: refus.genre === 'refus' ? refus.suite : null,
    });
  }

  /* ---------------- APRÈS LE NUMÉRO : LE DEVIS EST VALIDÉ ---------------- */
  return apresLeNumero(o, {
    devisId, proId, plateforme, numero, remisLe: r.ok === true ? (r.remisLe ?? null) : null, devisRelu, blocRelu, annoncer, effacer,
  });
}

async function apresLeNumero(o, { devisId, proId, plateforme, numero, remisLe, devisRelu, blocRelu, annoncer, effacer }) {
  let devis = devisRelu;
  let bloc = blocRelu;
  const devisDeLIssue = () => Object.freeze(devis && typeof devis === 'object'
    ? { ...devis, numero: devis.numero || numero }
    : { id: devisId, numero, statut: 'remis', remisLe });
  const nonRange = (cle = 'documentNonRange', plus = {}) => issue('numerote', {
    numero, cle, phrase: remplirTexte(T[cle], numero), devis: devisDeLIssue(), ...plus,
  });

  annoncer('fabrication');
  /* LE BLOC FIGÉ, RELU : la validation ne le rend pas, et la page se
     fabrique depuis LUI, jamais depuis l'état de l'aperçu (garantie 4). */
  if (!bloc) {
    const relu = await sansLever(() => o.relireLeDevisValide(devisId));
    const l = relu.valeur;
    if (!l || l.ok !== true || !l.bloc || typeof l.bloc !== 'object' || !l.devis || l.devis.statut !== 'remis') {
      return nonRange();
    }
    devis = l.devis;
    bloc = l.bloc;
  }

  /* La séance arrêtée APRÈS le numéro : jamais une issue muette — le devis
     est validé, l'écran doit le dire. */
  const arretAvant = await sansLever(() => o.interrompu());
  if (arretAvant.valeur === true) return nonRange();

  const logo = await logoDuBloc(bloc, o.lireLeLogo);
  const g0 = await sansLever(() => o.generation());
  const fab = await sansLever(() => o.fabriquer({ bloc, devis: devisDeLIssue(), logo }));
  if ('leve' in fab) return nonRange('documentNonRange', { detail: issueInconnue(fab.leve, 'fabrication').phrase });
  const f = fab.valeur;
  if (!f || f.ok !== true || typeof f.uri !== 'string' || !f.uri) {
    /* Au NAVIGATEUR seulement, le document « se fabrique sur iPhone » ; sur
       l'iPhone, la fabrication a été REFUSÉE, et l'écran dit pourquoi. */
    if (plateforme === 'web') return nonRange('fabricationSurIphone');
    const phrase = phraseDuRefusDeFabrication(f);
    if (phrase) {
      return issue('numerote', {
        numero, cle: 'fabricationRefusee', phrase: remplirTexte(T.fabricationRefusee, numero, phrase), devis: devisDeLIssue(),
      });
    }
    return nonRange();
  }
  const uri = f.uri;
  if (Number.isFinite(f.octets) && f.octets > TAILLE_MAX_DU_DOCUMENT) {
    /* Trop lourd : il ne se rangera jamais — la paire est EFFACÉE. */
    effacer(uri);
    return issue('numerote', { numero, cle: 'documentTropLourd', phrase: T.documentTropLourd, devis: devisDeLIssue() });
  }

  const arretApres = await sansLever(() => o.interrompu());
  if (arretApres.valeur === true) return nonRange();

  annoncer('rangement');
  /* L'entreprise du document : celle du devis RELU (la chaîne relit
     toujours avant d'envoyer — il porte son entreprise), à défaut celle
     reçue (relecture CONTROLES-2 : un brouillon neuf n'a pas la sienne). */
  const proIdDuDevis = (devis && typeof devis === 'object' ? devis.proId : null) ?? proId;
  const env = await sansLever(() => o.envoyer({ uri, proId: proIdDuDevis, devisId, octets: f.octets }));
  const e = 'leve' in env ? { ok: false, coupure: true } : (env.valeur || { ok: false, coupure: true });
  const dejaLa = e.dejaLa === true;
  /* La génération RELUE après l'envoi, QUEL QU'EN SOIT LE RÉSULTAT
     (garantie 5 ; relecture SECURITE-1) : une déconnexion pendant la
     fabrication rend justement l'envoi refusé (plus de session, ou celle du
     compte suivant) — la paire écrite après l'effacement ne reste pas. */
  const g1 = await sansLever(() => o.generation());
  if ('leve' in g0 || 'leve' in g1 || g1.valeur !== g0.valeur) {
    effacer(uri);
    return nonRange();
  }
  if (e.ok !== true && !dejaLa) {
    if (e.tropLourd === true || e.raison === 'trop_lourd') {
      effacer(uri);
      return issue('numerote', { numero, cle: 'documentTropLourd', phrase: T.documentTropLourd, devis: devisDeLIssue() });
    }
    if (e.coupure === true) return nonRange('envoiCoupe');
    /* Un REFUS du stockage (403, 413, 415…) : jamais « le rangement s’est
       interrompu » (`envoiCoupe`) — renvoyer le même fichier rendrait le
       même refus. */
    return nonRange('documentNonRange', { detail: typeof e.phrase === 'string' ? e.phrase : null });
  }

  const rg = await sansLever(() => o.ranger(devisId));
  const g = rg.valeur;
  if ('leve' in rg || !g || g.ok !== true) return nonRange();

  /* RANGÉ. La paire n'a plus de raison d'être sur ce téléphone. */
  effacer(uri);
  return issue('ok', { numero, cle: 'devisValide', phrase: remplirTexte(T.devisValide, numero), devis: devisDeLIssue() });
}

/* ================================================================== */
/*  A.4 — « RANGER LE DOCUMENT », DEPUIS LA FICHE                       */
/* ================================================================== */

function issueDeLaFiche(genre, plus = {}) {
  return Object.freeze({
    genre, ok: genre === 'range', vert: genre === 'range', phrase: null, cle: null, numero: null, detail: null, ...plus,
  });
}

const OUTILS_DE_LA_FICHE = Object.freeze([
  'purger', 'documentDejaFabrique', 'lireLeLogo', 'fabriquer', 'envoyer', 'ranger', 'effacerLaPaire', 'generation',
]);

/**
 * « RANGER LE DOCUMENT » (plan v2 §A.4), depuis la fiche d'un devis validé
 * dont le document n'est pas rangé. Les outils : `devisId`, `proId`,
 * `plateforme`, `bloc` (relu par la fiche), `devis` (`{ id, numero }`),
 * `verrou`, `aRanger`, `purger`, `documentDejaFabrique(devisId, bloc)`,
 * `lireLeLogo`, `fabriquer`, `envoyer`, `ranger`, `effacerLaPaire`,
 * `generation`.
 *
 * Au NAVIGATEUR, rien n'est appelé (pas même le verrou) : le document se
 * fabrique et se range sur l'iPhone. Sinon : le verrou ; la purge ; la paire
 * DÉJÀ fabriquée, reprise telle quelle quand elle est de ce bloc (« un devis
 * validé ne se recompose que dans SES versions ») ; sinon le logo puis la
 * fabrique ; puis l'envoi, la génération relue QUEL QU'EN SOIT LE
 * RÉSULTAT (SECURITE-1), « déjà là » qui passe, le
 * rangement (`deja: true` vaut succès).
 *
 * Rend `{ genre: 'occupe' | 'web' | 'range' | 'echec', ok, vert, phrase,
 * cle, numero, detail }` — le SEUL bandeau vert est celui de `range`.
 */
export async function rangerDepuisLaFiche(outils = {}) {
  const o = outils && typeof outils === 'object' ? outils : {};
  const absents = OUTILS_DE_LA_FICHE.filter((k) => typeof o[k] !== 'function');
  if (!o.verrou || typeof o.verrou.prendre !== 'function' || typeof o.verrou.rendre !== 'function') absents.push('verrou');
  if (o.devisId == null || o.devisId === '') absents.push('devisId');
  if (absents.length) throw new Error(`rangerDepuisLaFiche : il manque ${absents.join(', ')}`);

  const { devisId, proId, plateforme } = o;
  if (plateforme === 'web') return issueDeLaFiche('web', { cle: 'rangerSurIphone', phrase: T.rangerSurIphone });
  if (!o.verrou.prendre(devisId)) return issueDeLaFiche('occupe', { cle: 'gesteEnCours', phrase: T.gesteEnCours });
  try {
    return await rangerSousLeVerrou(o, devisId, proId);
  } finally {
    o.verrou.rendre(devisId);
  }
}

async function rangerSousLeVerrou(o, devisId, proId) {
  const effacer = (uri) => { try { o.effacerLaPaire(uri); } catch { /* ne lève jamais */ } };
  const numero = o.devis && typeof o.devis === 'object' && numeroDe(o.devis.numero) ? o.devis.numero : null;
  const devis = Object.freeze({ ...(o.devis && typeof o.devis === 'object' ? o.devis : {}), id: devisId, numero });
  const echec = (cle, plus = {}) => issueDeLaFiche('echec', {
    numero, cle, phrase: T[cle].includes('%') ? remplirTexte(T[cle], numero) : T[cle], ...plus,
  });

  await sansLever(() => o.purger(aGarder(devisId, o.aRanger)));
  const g0 = await sansLever(() => o.generation());

  /* LA PAIRE DÉJÀ FABRIQUÉE, reprise telle quelle : jamais recomposée. */
  const deja = await sansLever(() => o.documentDejaFabrique(devisId, o.bloc));
  let uri = null;
  let octets = null;
  if (deja.valeur && typeof deja.valeur === 'object' && typeof deja.valeur.uri === 'string' && deja.valeur.uri) {
    ({ uri, octets } = deja.valeur);
  } else {
    const logo = await logoDuBloc(o.bloc, o.lireLeLogo);
    const fab = await sansLever(() => o.fabriquer({ bloc: o.bloc, devis, logo }));
    if ('leve' in fab) return echec('documentNonRange', { detail: issueInconnue(fab.leve, 'fabrication').phrase });
    const f = fab.valeur;
    if (!f || f.ok !== true || typeof f.uri !== 'string' || !f.uri) {
      const phrase = phraseDuRefusDeFabrication(f);
      return phrase
        ? issueDeLaFiche('echec', { numero, cle: 'fabricationRefusee', phrase: remplirTexte(T.fabricationRefusee, numero, phrase) })
        : echec('documentNonRange');
    }
    ({ uri, octets } = f);
  }

  if (Number.isFinite(octets) && octets > TAILLE_MAX_DU_DOCUMENT) {
    effacer(uri);
    return echec('documentTropLourd');
  }

  const env = await sansLever(() => o.envoyer({ uri, proId, devisId, octets }));
  const e = 'leve' in env ? { ok: false, coupure: true } : (env.valeur || { ok: false, coupure: true });
  /* La génération RELUE après l'envoi, quel qu'en soit le résultat
     (relecture SECURITE-1) : la fiche n'a pas de garde de déconnexion, et
     une déconnexion pendant la fabrication rend l'envoi refusé. */
  const g1 = await sansLever(() => o.generation());
  if ('leve' in g0 || 'leve' in g1 || g1.valeur !== g0.valeur) {
    effacer(uri);
    return echec('documentNonRange');
  }
  if (e.ok !== true && e.dejaLa !== true) {
    if (e.tropLourd === true || e.raison === 'trop_lourd') {
      effacer(uri);
      return echec('documentTropLourd');
    }
    if (e.coupure === true) return echec('envoiCoupe');
    return echec('documentNonRange', { detail: typeof e.phrase === 'string' ? e.phrase : null });
  }

  const rg = await sansLever(() => o.ranger(devisId));
  if ('leve' in rg || !rg.valeur || rg.valeur.ok !== true) return echec('documentNonRange');

  effacer(uri);
  return issueDeLaFiche('range', { numero, cle: 'documentRange', phrase: T.documentRange });
}
