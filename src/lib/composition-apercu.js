/**
 * LA COMPOSITION D'UN APERÇU, EN UNE FONCTION — des données lues au geste à
 * la page HTML (étape 2c-1, cahier §5.3 : le `composer` que la séance reçoit).
 *
 * POURQUOI UN FICHIER À PART. La séance (`etapes-apercu.js`) reçoit son
 * `composer` de l'appelant, et deux appelants le lui donnent : la saisie d'un
 * devis (les vraies lectures) et l'écran des exemples (des données
 * inventées). Écrite dans chacun d'eux, la même suite — l'instantané, le
 * document, la page, le compte des points de la liste — finirait par
 * différer, et un exemple ne prouverait plus rien du vrai aperçu.
 *
 * LES POLICES SONT PASSÉES, jamais importées ici : `polices-devis.js` (≈ 60 Ko
 * de chaînes) ne se charge qu'au geste, par l'enveloppe (`devis-pdf.js`, D3).
 * `verifier-apercu` (H) fait tourner CE fichier avec des polices d'essai.
 *
 * `donnees` = les entrées de `instantaneDuDevis` (sans `maintenant`, que la
 * séance donne) — OU, depuis 2c-3a, `{ faitsDeLaBase, statut, mode }` (ce
 * que la base a calculé : `instantaneDeLaBase`) —, plus `motifs` : la liste
 * « Pour le remettre » LUE, ou `null`
 * quand elle n'a pas pu l'être — l'écran tait alors le compte des points
 * (A.2). Une liste lue et vide n'est pas une liste illisible.
 *
 * ET `logo` (M2, cahier §3.4), OBLIGATOIRE comme une entrée de l'instantané
 * — une clé absente LÈVE : `null` (la fiche n'a pas de logo), `{ chemin,
 * base64 }` (lu), `{ chemin, echec }` (pas pu être lu). Ce sont des OCTETS,
 * passés à la composition (`documentDuDevis`) : la base ne sait pas lire une
 * image, et l'instantané ne porte que son CHEMIN (`emetteur.logo_chemin`).
 * Un appelant qui oublierait la clé ferait LEVER l'aperçu, au lieu de rendre
 * en silence une page sans le logo de l'artisan.
 *
 * LA PAGE D'UN DEVIS VALIDÉ (2c-3b-2, cahier 2c-3b §4.2, §4.3) se compose
 * ici aussi, par une seconde porte, `composerLeDevisValide` : depuis le BLOC
 * FIGÉ que rend la base (`devis_figes`), jamais depuis des lectures du
 * téléphone, et SEULEMENT dans les versions de cette application.
 *
 * CE QUE LA VALIDATION LIRA (2c-3b-4b, plan v2 §B.2) : le logo jugé par UNE
 * fonction (`etatDuLogoLu`, la même pour l'aperçu et pour un devis validé),
 * et le NOMBRE de mentions à compléter que la page porte
 * (`compterLesCrochets`) — un nombre, jamais la page : la page porte le logo
 * en base64, déjà gardé dans la lecture.
 *
 * CE FICHIER N'IMPORTE QUE DES FICHIERS PURS : `node` le fait tourner.
 */
import {
  instantaneDuDevis, instantaneDeLaBase, VERSION_INSTANTANE, STATUTS_EDITEUR,
} from './instantane-devis.js';
import { documentDuDevis, documentDuDevisValide, LIGNE_DECENNALE, VERSION_COMPOSITION } from './document-devis.js';
import { OPUS } from '../data/mentions-devis.js';
import {
  devisHtml, devisHtmlValide, PRESENTATIONS, PRESENTATION_PAR_DEFAUT, VERSION_GABARIT,
} from './devis-html.js';
import { compterLesPlaces, droitsDuClient } from './devis.js';
import { faitsDuLogo, base64Entier } from './logo.js';
import { PREFIXE_MANQUE, PREFIXE_MANQUE_PARTICULIER } from './emetteur.js';

/* Ce que la page porte de ce qui n'y est pas encore joint (2c-2, DR8) : les
   deux tournures du document, et elles seules (`OPUS.decennale`,
   `OPUS.energieSigne`, `OPUS.energieSousTraitantDetient`, dans
   `mentions-devis.js` — `verifier-apercu` vérifie qu'elles y sont). */
export const A_JOINDRE = 'à joindre à ce devis';
export const A_ANNEXER = 'à annexer à ce devis';
/* Les justificatifs : un ÉLÉMENT du bloc d'énergie compte une fois s'il
   porte la FIN d'un modèle d'Opus (prise dans le modèle, jamais recopiée) —
   jamais un mot cherché dans un texte tapé. POURQUOI (relecture TECH-1 du
   30/11) : les deux faits se comptaient avant dans TOUT le texte de la
   page ; une désignation « Photos à joindre à ce devis », un nom de client
   ou un texte de « Mon entreprise » faisait dire à l'écran que l'attestation
   décennale partirait avec le devis, alors que la page ne la demandait pas.
   Le reste connu : une raison sociale de sous-traitant SANS label qui
   contiendrait mot pour mot la fin d'un de ces modèles compterait une pièce
   de trop (absurde, noté dans ce qui reste). */
const apresDernierePlace = (m) => m.slice(m.lastIndexOf('}') + 1);
const FIN_SIGNE = apresDernierePlace(OPUS.energieSigne);
const FIN_SOUS_TRAITANT = apresDernierePlace(OPUS.energieSousTraitantDetient);
const FIN_PHRASE = apresDernierePlace(OPUS.energieSousTraitant);
function piecesDeLEnergie(document) {
  const e = document && document.energie && Array.isArray(document.energie.enveloppes) ? document.energie.enveloppes.flat() : [];
  return e.filter((x) => x && typeof x.texte === 'string' && (x.texte.endsWith(FIN_SIGNE)
    || x.texte.endsWith(FIN_SOUS_TRAITANT + FIN_PHRASE) || x.texte.includes(FIN_SOUS_TRAITANT + OPUS.energieSousTraitantSeparateur))).length;
}

/**
 * LES FAITS DE LA PAGE (2c-2, cahier §6.1) — ce que « Ce que montre cet
 * aperçu » doit savoir, calculé UNE fois, ici, sur le document composé :
 *   - `exemple` : la page porte la marque de l'exemple ;
 *   - `decennale` : la page porte LA ligne de l'attestation décennale « à
 *     joindre » (`LIGNE_DECENNALE`, reconnue par ÉGALITÉ dans les
 *     informations — jamais par un mot qu'un texte tapé pourrait contenir) ;
 *   - `justificatifs` : combien d'éléments du bloc d'énergie disent un
 *     justificatif « à annexer » (`piecesDeLEnergie`) ;
 *   - `neuf` : la page ne porte pas les blocs de rétractation PARCE QUE le
 *     devis est « Oui » au bâtiment neuf — la grille de la page
 *     (`droitsDuClient`, la même que la composition) : un client protégé,
 *     et « Oui ». Pour un client « pour son entreprise », ces blocs
 *     n'existent de toute façon pas : la phrase se tait ;
 *   - `logo` (M2, cahier §3.4) : `'present'` (la page porte le logo),
 *     `'absent'` (la fiche n'a pas de `logo_chemin`) ou `'illisible'` (elle
 *     en a un, et la page ne le porte pas : pas pu être lu, ou refusé) ;
 *   - `logoLu` : pour « Détails de la fabrication », `{ type, largeur,
 *     hauteur, octets }` d'un logo lu et imprimable, `{ echec }` sinon (la
 *     raison de la lecture, ou celle de `faitsDuLogo`), `null` sans logo.
 *     Jamais le base64, jamais le chemin (il porte l'identifiant du compte) ;
 *   - `logoEntier` (2c-3b-4b, plan v2 §B.2) : le logo jugé par
 *     `etatDuLogoLu` — la règle 8 de `peutValider` le lit, et un devis validé
 *     refuse par la MÊME fonction (`composerLeDevisValide`).
 */
export function faitsDeLApercu(instantane, document, logo = null) {
  const d = instantane && instantane.devis ? instantane.devis : {};
  const e = instantane && instantane.emetteur ? instantane.emetteur : {};
  const droits = droitsDuClient({ valable: d.pour_qui_valable ?? null, chantierNeuf: d.chantier_neuf_conso });
  const rempli = e.logo_chemin != null && e.logo_chemin !== '';
  const present = !!(document && document.logo);
  return Object.freeze({
    exemple: !!(document && document.marques && document.marques.exemple),
    decennale: Array.isArray(document && document.informations) && document.informations.includes(LIGNE_DECENNALE),
    justificatifs: piecesDeLEnergie(document),
    neuf: droits.neuf && droits.protege,
    logo: present ? 'present' : (rempli ? 'illisible' : 'absent'),
    logoLu: rempli ? logoLuDe(logo) : null,
    logoEntier: etatDuLogoLu(logo, e.logo_chemin),
  });
}

/**
 * LE LOGO LU EST-IL ENTIER ? (2c-3b-4b, plan v2 §B.2, mineur 7 de la
 * critique) — la SEULE fonction qui en juge : `faitsDeLApercu` la recopie
 * dans `faits.logoEntier` (la règle 8 de `peutValider`, qui cache le bouton
 * « Valider et numéroter »), et `composerLeDevisValide` refuse par elle. Deux
 * écritures de la même règle finiraient par diverger : l'aperçu laisserait
 * valider une page que la fabrication refuserait ensuite, après le numéro.
 *
 * `logo` : ce que la lecture a rendu (`null`, `{ chemin, base64 }` ou
 * `{ chemin, echec }`) ; `chemin` : celui de la fiche (`logo_chemin`).
 *   → `'aucun'`       la fiche n'a pas de logo ;
 *   → `'non_lu'`      la lecture a échoué en route (`adresse`, `telechargement`,
 *                      `delai`, `reseau`) — refaire l'aperçu peut suffire ;
 *                      aussi un logo pas passé, lu pour un AUTRE chemin, sans
 *                      octets, ou une cause que cette version ne connaît pas
 *                      (prudence : on ne valide jamais une page dont on ne
 *                      sait pas si son logo est entier) ;
 *   → `'introuvable'` le fichier n'est plus dans l'espace privé ;
 *   → `'illisible'`   trop lourd, illisible (`taille`, `lecture`, `tronque`,
 *                      `illisible` — les causes que `CAUSES_DU_LOGO_VALIDE`
 *                      range sous « illisible » —, `demonstration` : en
 *                      démonstration, un chemin sans adresse EST un logo
 *                      illisible, `api.js`), ou des octets que `faitsDuLogo`
 *                      refuse ;
 *   → `'tronque'`     les octets ne finissent pas comme une image entière
 *                      (`base64Entier`) : l'image est arrivée en partie ;
 *   → `'entier'`      sinon.
 */
export function etatDuLogoLu(logo, chemin) {
  if (typeof chemin !== 'string' || chemin === '') return 'aucun';
  if (!logo || typeof logo !== 'object' || logo.chemin !== chemin) return 'non_lu';
  if (typeof logo.echec === 'string') {
    if (logo.echec === 'demonstration') return 'illisible';
    const genre = Object.prototype.hasOwnProperty.call(CAUSES_DU_LOGO_VALIDE, logo.echec) ? CAUSES_DU_LOGO_VALIDE[logo.echec] : null;
    if (genre === 'introuvable') return 'introuvable';
    if (genre === 'illisible') return 'illisible';
    return 'non_lu';
  }
  if (typeof logo.base64 !== 'string') return 'non_lu';
  const f = faitsDuLogo(logo.base64);
  if (!f.ok) return 'illisible';
  if (!base64Entier(logo.base64, f.type)) return 'tronque';
  return 'entier';
}

/**
 * LE NOMBRE DE MENTIONS À COMPLÉTER QUE LA PAGE PORTE (2c-3b-4b, plan v2
 * §B.2, V2-f ; décision 5 du propriétaire, A1 : « L'application refuse ») —
 * chaque « [à compléter : » (`PREFIXE_MANQUE`) et chaque « [pour un
 * particulier : » (`PREFIXE_MANQUE_PARTICULIER`) du HTML composé, Y COMPRIS
 * « [à compléter : voir l’en-tête] », que la composition pose sans passer par
 * la liste de ses marqueurs (le mineur de CODE-1 : A1 ne tenait que par le
 * couplage D9). Compté dans la PAGE, pas dans le document : c'est ce que
 * l'artisan validerait. Les deux préfixes passent tels quels dans le HTML
 * (`echapper` ne touche ni « [ », ni « à », ni « : »). Un texte tapé qui
 * porterait l'un d'eux compte aussi : la page l'imprimerait. La séance ne
 * garde que ce NOMBRE (jamais le HTML, qui porte le logo en base64).
 */
export function compterLesCrochets(html) {
  if (typeof html !== 'string') return null;
  const compter = (prefixe) => html.split(prefixe).length - 1;
  return compter(PREFIXE_MANQUE) + compter(PREFIXE_MANQUE_PARTICULIER);
}

/* Ce que « Détails de la fabrication » dit du logo : ses faits, ou la
   raison de son absence — jamais ses octets. */
function logoLuDe(logo) {
  if (!logo || typeof logo !== 'object') return Object.freeze({ echec: 'non_passe' });
  if (typeof logo.echec === 'string') return Object.freeze({ echec: logo.echec });
  if (typeof logo.base64 !== 'string') return Object.freeze({ echec: 'non_passe' });
  const f = faitsDuLogo(logo.base64);
  return f.ok
    ? Object.freeze({ type: f.type, largeur: f.largeur, hauteur: f.hauteur, octets: f.octets })
    : Object.freeze({ echec: f.raison });
}

/**
 * `{ ok: true, html, document, places, faits, presentation,
 * presentationEnregistree, presentationInconnue }`, ou le refus de
 * l'instantané tel quel (`{ ok: false, raison, phrase? }`) : la séance en
 * fait sa phrase. Sur le chemin de la base (`faitsDeLaBase`), une exception
 * de la composition ou du gabarit rend `{ ok: false, raison: 'forme_base',
 * detail }` (relecture ECR-3). `places` : `{ page, horsPage, pasEncore }` sur la liste
 * lue (2c-2, `compterLesPlaces`), ou `null`. `faits` : `faitsDeLApercu`.
 * `crochets` (2c-3b-4b, plan v2 §B.2) : `compterLesCrochets(html)`.
 *
 * `options.presentation` (M1, étape 2 ; M2, cahier §3.5) : la présentation
 * DEMANDÉE, une clé de `PRESENTATIONS` — une clé inconnue rend `{ ok: false,
 * raison: 'presentation_inconnue' }` AVANT toute composition, sans appeler le
 * gabarit (qui lèverait) : c'est une faute de programmation. AUCUNE demandée
 * (`undefined` ou `null`) : la présentation ENREGISTRÉE dans « Mon
 * entreprise » (`emetteur.presentation_devis`) ; vide → « Épuré » ; une valeur
 * que cette version ne connaît pas (écrite par une version plus récente) →
 * « Épuré » ET `presentationInconnue: true` — jamais un refus, qui
 * empêcherait tout aperçu à une application en retard. Le DOCUMENT est le
 * même dans les trois : seule la page change.
 * `presentationEnregistree` : `null` ou une clé connue.
 */
export function composerLApercu(donnees, maintenant, polices, options = {}) {
  const { presentation: demandee = null } = options && typeof options === 'object' ? options : {};
  if (demandee != null && !PRESENTATIONS.includes(demandee)) return { ok: false, raison: 'presentation_inconnue' };
  const lu = donnees && typeof donnees === 'object' ? donnees : {};
  if (!Object.prototype.hasOwnProperty.call(lu, 'logo') || lu.logo === undefined) {
    throw new Error('composerLApercu : la clé « logo » manque dans les données — passez le logo lu, ou null');
  }
  const { motifs = null, logo, ...entrees } = lu;
  /* DEUX CHEMINS VERS L'INSTANTANÉ (2c-3a, cahier §4.4), choisis par une
     clé : `faitsDeLaBase` — ce que rend la fonction de la base
     `instantane_du_devis`, avec `statut` et `mode` à côté (le jour vient
     alors de la BASE, et `maintenant` n'est pas lu) : c'est le chemin de
     l'aperçu d'un devis, depuis la saisie (`lireLApercu`), sur la vraie base
     comme en démonstration (où le miroir tient lieu de base) —, ou les
     lectures du téléphone, que le MIROIR compose (`instantaneDuDevis` : les
     exemples d'Opus Dev, le corpus des contrôles). Les deux rendent la même
     page : `verifier-apercu` (J.3) compose chaque cas de
     `cas-instantane.json` par les deux chemins, et compare les résultats
     entiers. */
  const parLaBase = Object.prototype.hasOwnProperty.call(lu, 'faitsDeLaBase');
  /* LE STATUT VIENT DE LA BASE depuis 2c-3b-2 (cahier §4.7 : `statut_d_opus()`,
     rendu par `apercu_du_devis`), plus de `legal.js` : c'est une donnée du
     RÉSEAU. Un statut que cette version ne connaît pas (une base plus
     récente, une réponse abîmée) n'est donc plus une faute de programmation
     qui lève : c'est un refus `forme_base` (« Revenir au devis »), le statut
     reçu dans le détail. Le mode, lui, est toujours posé par l'application :
     un mode inconnu reste une faute, qui lève (`instantaneDeLaBase`). */
  if (parLaBase && !STATUTS_EDITEUR.includes(lu.statut)) {
    return { ok: false, raison: 'forme_base', detail: `statut de l’éditeur inconnu de cette version : « ${String(lu.statut)} »` };
  }
  const r = parLaBase
    ? instantaneDeLaBase(lu.faitsDeLaBase, { statut: lu.statut, mode: lu.mode })
    : instantaneDuDevis({ ...entrees, maintenant });
  if (!r.ok) return r;
  const choix = presentationDeLaFiche(r.instantane.emetteur);
  const presentationEnregistree = choix.enregistree;
  const presentationInconnue = choix.inconnue;
  const presentation = demandee != null ? demandee : (presentationEnregistree || PRESENTATION_PAR_DEFAUT);
  /* SUR LE CHEMIN DE LA BASE (relecture ECR-3), une exception de la
     composition ou du gabarit vient des FAITS de la base — une valeur d'un
     type que cette version ne sait pas lire, à version égale : c'est un
     refus `forme_base` (« Revenir au devis »), le message dans le détail,
     jamais une erreur inattendue qui ferait proposer « Réessayer » sur le
     même échec. Sur le chemin du miroir (les exemples, le corpus des
     contrôles), elle reste ce qu'elle est : une faute de programmation, qui
     LÈVE. */
  let document;
  let html;
  try {
    document = documentDuDevis(r.instantane, { logo });
    html = devisHtml(document, polices, presentation);
  } catch (e) {
    if (!parLaBase) throw e;
    return { ok: false, raison: 'forme_base', detail: String((e && e.message) || e) };
  }
  return {
    ok: true,
    html,
    document,
    places: Array.isArray(motifs) ? compterLesPlaces(motifs) : null,
    faits: faitsDeLApercu(r.instantane, document, logo),
    presentation,
    presentationEnregistree,
    presentationInconnue,
    crochets: compterLesCrochets(html),
  };
}

/* LA FONCTION DE CHOIX de la présentation, la MÊME pour l'aperçu et pour un
   devis validé (cahier 2c-3b §4.2, PT-10) : ce que la fiche « Mon
   entreprise » de l'instantané a enregistré. `enregistree` : une clé connue
   de cette version, ou `null` (vide, ou inconnue) ; `inconnue` : une valeur
   écrite que cette version ne connaît pas. L'aperçu fait d'une inconnue
   « Épuré » (avec `presentationInconnue`) ; un devis validé la REFUSE. */
function presentationDeLaFiche(emetteur) {
  const brute = emetteur ? emetteur.presentation_devis : null;
  const ecrite = brute != null && brute !== '';
  const enregistree = ecrite && PRESENTATIONS.includes(brute) ? brute : null;
  return { enregistree, inconnue: ecrite && enregistree === null };
}

/* ────────────────────────────────────────────────────────────────────────
   LA PAGE D'UN DEVIS VALIDÉ (2c-3b-2, cahier 2c-3b §4.2, §4.3)
   ──────────────────────────────────────────────────────────────────────── */

/** La phrase d'un bloc figé dans des versions PLUS ANCIENNES que celles de
 *  cette application (cahier 2c-3b §4.3, mot pour mot ; texte à montrer au
 *  propriétaire). */
export const PHRASE_DES_VERSIONS = 'Cette version d’Opus ne sait pas refaire ce document : il a été validé avec une autre version. Votre devis, lui, reste validé ; son numéro et ce qu’il contient sont gardés. Une version d’Opus qui sait refaire ce document n’existe plus sur ce téléphone : vous pouvez le garder tel quel, ou le supprimer.';
/** …et celle d'un bloc PLUS RÉCENT sur un point au moins (relecture de
 *  2c-3b-2, PAGE-3) : une application plus récente l'a validé — ce qui le
 *  refait EXISTE, il suffit de mettre Opus à jour. Jamais « le supprimer » :
 *  un devis validé supprimé laisse un trou dans la numérotation (Q2), pour
 *  rien. Texte proposé par la relecture, à montrer au propriétaire. */
export const PHRASE_DES_VERSIONS_PLUS_RECENTES = 'Ce devis a été validé avec une version d’Opus plus récente que celle de ce téléphone : mettez Opus à jour pour refaire ce document. Votre devis, lui, reste validé ; son numéro et ce qu’il contient sont gardés.';

/** Les trois phrases du logo d'un devis validé, une PAR CAUSE (cahier 2c-3b
 *  §4.3, mot pour mot ; PT-14, DR-16) : un logo illisible REFUSE la
 *  composition — jamais la page sans logo, qui ne serait pas la page
 *  validée. */
export const PHRASES_DU_LOGO_VALIDE = Object.freeze({
  reseau: 'Votre logo n’a pas pu être lu : le document n’est pas rangé. Réessayez dans un moment ; votre devis, lui, reste validé.',
  introuvable: 'Votre logo n’existe plus dans votre espace privé : ce document ne peut plus être fabriqué avec lui. Votre devis, lui, reste validé ; vous pouvez le garder tel quel, ou le supprimer.',
  illisible: 'Votre logo ne peut plus être lu correctement : ce document ne peut plus être fabriqué avec lui. Votre devis, lui, reste validé ; vous pouvez le garder tel quel, ou le supprimer.',
});

/** Les causes d'échec de la lecture du logo (`lireLeLogo`, `storage.js`, et
 *  ce qu'une lecture du devis validé ajoutera), rangées sous les trois
 *  phrases. Une cause hors de cette liste (`sans_chemin`, `demonstration`)
 *  est une faute de programmation : la composition LÈVE. */
export const CAUSES_DU_LOGO_VALIDE = Object.freeze({
  adresse: 'reseau',
  telechargement: 'reseau',
  delai: 'reseau',
  reseau: 'reseau',
  introuvable: 'introuvable',
  taille: 'illisible',
  lecture: 'illisible',
  tronque: 'illisible',
  illisible: 'illisible',
});

const refusDuLogo = (cause) => {
  const genre = CAUSES_DU_LOGO_VALIDE[cause];
  return { ok: false, raison: 'logo', cause, genre, phrase: PHRASES_DU_LOGO_VALIDE[genre] };
};

/**
 * COMPOSER LA PAGE D'UN DEVIS VALIDÉ — `bloc` : la ligne de `devis_figes`
 * (`devis_id`, `instantane`, `statut_document`, `composition`, `gabarit`) ;
 * `devis` : le devis remis (`id` ou `devis_id`, `numero`) ; `logo` : le logo
 * LU par son chemin (`{ chemin, base64 }` ou `{ chemin, echec }`), ou `null`
 * quand la fiche figée n'en a pas — la clé est OBLIGATOIRE, comme pour
 * l'aperçu.
 *   → { ok: true, html, document, presentation, numeroAffiche, textes }
 *   → { ok: false, raison: 'versions', phrase, versions: { bloc, application } } — `phrase` :
 *     `PHRASE_DES_VERSIONS_PLUS_RECENTES` si le bloc est plus récent sur un
 *     point au moins, `PHRASE_DES_VERSIONS` sinon (une version absente
 *     reçoit celle d'un bloc plus ancien : la garde qui la refuserait en
 *     `forme_base` attend, pour le poids du paquet publié — docs/A-FAIRE.md) ;
 *   → { ok: false, raison: 'logo', cause, genre, phrase }
 *   → { ok: false, raison: 'presentation_inconnue', presentation }
 *   → le refus de `instantaneDeLaBase` tel quel, ou `{ ok: false, raison:
 *     'forme_base', detail }` (un bloc qui ne se compose pas).
 * Les versions sont jugées AVANT tout : un bloc d'une autre version n'est
 * jamais composé, pas même en partie (§4.3). La présentation se lit dans le
 * BLOC, par la même fonction de choix que l'aperçu : vide → « Épuré »,
 * comme l'aperçu l'a montré ; inconnue → refus, jamais devinée.
 *
 * `options` (2c-3b-2, cahier 2c-3b §4.8) : `{ mode, presentation }`, pour
 * l'EXEMPLE « devis validé » d'Opus Dev SEULEMENT. `mode` : `'apercu'` (par
 * défaut : un vrai devis validé) ou `'exemple'` (la marque « Exemple —
 * données inventées » sur chaque page) ; `presentation` : une clé de
 * `PRESENTATIONS`, permise en mode `exemple` seulement — l'exemple
 * s'essaie dans les trois présentations ; un vrai devis validé prend celle
 * de son bloc, jamais une autre (une présentation demandée pour lui LÈVE :
 * c'est une faute de programmation). Le résultat dit aussi `faits` (ceux de
 * l'aperçu, `faitsDeLApercu`) et `valide: true` : la séance en tire ses
 * phrases (le résumé, la ligne pour VoiceOver, l'étape de la marque).
 */
export function composerLeDevisValide(donnees, polices, options = {}) {
  const { mode = 'apercu', presentation: demandee = null } = options && typeof options === 'object' ? options : {};
  if (mode !== 'apercu' && mode !== 'exemple') throw new Error(`composerLeDevisValide : mode inconnu « ${String(mode)} »`);
  if (demandee != null && mode !== 'exemple') {
    throw new Error('composerLeDevisValide : une présentation demandée, pour un devis validé — seul un exemple en change');
  }
  if (demandee != null && !PRESENTATIONS.includes(demandee)) return { ok: false, raison: 'presentation_inconnue', presentation: demandee };
  const lu = donnees && typeof donnees === 'object' ? donnees : {};
  if (!Object.prototype.hasOwnProperty.call(lu, 'logo') || lu.logo === undefined) {
    throw new Error('composerLeDevisValide : la clé « logo » manque dans les données — passez le logo lu, ou null');
  }
  const { bloc, devis, logo } = lu;
  if (!bloc || typeof bloc !== 'object') throw new Error('composerLeDevisValide : le bloc figé manque');
  if (!devis || typeof devis !== 'object') throw new Error('composerLeDevisValide : le devis manque');

  /* LES VERSIONS, d'abord (§4.3) : les trois, ou rien. */
  const versionDuBloc = {
    instantane: bloc.instantane && typeof bloc.instantane === 'object' ? bloc.instantane.version ?? null : null,
    composition: bloc.composition ?? null,
    gabarit: bloc.gabarit ?? null,
  };
  const versionDeLApplication = { instantane: VERSION_INSTANTANE, composition: VERSION_COMPOSITION, gabarit: VERSION_GABARIT };
  if (versionDuBloc.instantane !== VERSION_INSTANTANE || versionDuBloc.composition !== VERSION_COMPOSITION
    || versionDuBloc.gabarit !== VERSION_GABARIT) {
    const plusRecent = versionDuBloc.instantane > VERSION_INSTANTANE || versionDuBloc.composition > VERSION_COMPOSITION
      || versionDuBloc.gabarit > VERSION_GABARIT;
    return {
      ok: false, raison: 'versions', phrase: plusRecent ? PHRASE_DES_VERSIONS_PLUS_RECENTES : PHRASE_DES_VERSIONS,
      versions: { bloc: versionDuBloc, application: versionDeLApplication },
    };
  }

  /* LE BLOC EST CELUI DE CE DEVIS. */
  const idDuDevis = devis.id ?? devis.devis_id ?? null;
  if (typeof bloc.devis_id !== 'string' || bloc.devis_id !== idDuDevis) {
    return { ok: false, raison: 'forme_base', detail: 'le bloc figé n’est pas celui de ce devis' };
  }

  /* LE STATUT DU BLOC est une donnée du RÉSEAU, comme celui de l'aperçu
     (`composerLApercu`) : inconnu de cette version, c'est un refus
     `forme_base`, jamais une exception (relecture de 2c-3b-2, PAGE-5,
     CTL-6). */
  if (!STATUTS_EDITEUR.includes(bloc.statut_document)) return { ok: false, raison: 'forme_base', detail: 'statut inconnu' };

  /* L'INSTANTANÉ, jugé comme celui de l'aperçu (la forme, la version, les
     clés imbriquées) ; ce qui distingue un devis validé n'est jamais un mode,
     c'est l'objet `valide` passé à la composition. */
  const r = instantaneDeLaBase(bloc.instantane, { statut: bloc.statut_document, mode });
  if (!r.ok) return r;

  /* LA PRÉSENTATION, dans le bloc — ou, pour l'exemple seulement, celle que
     la séance demande. */
  const choix = presentationDeLaFiche(r.instantane.emetteur);
  if (choix.inconnue && demandee == null) {
    return { ok: false, raison: 'presentation_inconnue', presentation: r.instantane.emetteur.presentation_devis };
  }
  const presentation = demandee != null ? demandee : (choix.enregistree || PRESENTATION_PAR_DEFAUT);

  /* LE LOGO : le logo figé, lu, ENTIER — ou un refus. Les fautes de
     programmation (un logo pas passé, celui d'un autre chemin, une cause
     inconnue, ni octets ni échec) LÈVENT d'abord ; puis le logo est jugé par
     `etatDuLogoLu` (2c-3b-4b, plan v2 §B.2), la MÊME fonction que la règle 8
     de l'aperçu : ce qu'elle ne dit pas « entier » est refusé, sous la cause
     de la lecture, ou « tronque » / « illisible » pour des octets. */
  const chemin = r.instantane.emetteur ? r.instantane.emetteur.logo_chemin : null;
  const avecLogo = typeof chemin === 'string' && chemin !== '';
  if (avecLogo) {
    if (!logo || typeof logo !== 'object') {
      throw new Error('composerLeDevisValide : la fiche figée a un logo (logo_chemin) — passez le logo lu');
    }
    if (logo.chemin !== chemin) throw new Error('composerLeDevisValide : un logo dont le chemin n’est pas celui de la fiche figée');
    if (typeof logo.echec === 'string' && !Object.prototype.hasOwnProperty.call(CAUSES_DU_LOGO_VALIDE, logo.echec)) {
      throw new Error(`composerLeDevisValide : une cause d’échec du logo inconnue (${logo.echec})`);
    }
    if (typeof logo.echec !== 'string' && typeof logo.base64 !== 'string') {
      throw new Error('composerLeDevisValide : un logo sans base64 ni échec');
    }
    const etatDuLogo = etatDuLogoLu(logo, chemin);
    if (etatDuLogo !== 'entier') {
      if (typeof logo.echec === 'string') return refusDuLogo(logo.echec);
      return refusDuLogo(etatDuLogo === 'tronque' ? 'tronque' : 'illisible');
    }
  } else if (logo !== null) {
    throw new Error('composerLeDevisValide : un logo, alors que la fiche figée n’a pas de logo_chemin');
  }

  let document;
  let html;
  try {
    document = documentDuDevisValide(r.instantane, { logo }, { numero: devis.numero });
    if (avecLogo && !document.logo) throw new Error('le logo lu n’est pas sur la page');
    html = devisHtmlValide(document, polices, presentation);
  } catch (e) {
    return { ok: false, raison: 'forme_base', detail: String((e && e.message) || e) };
  }
  return {
    ok: true,
    valide: true,
    html,
    document,
    presentation,
    numeroAffiche: document.numeroAffiche,
    textes: document.marques,
    faits: faitsDeLApercu(r.instantane, document, logo),
  };
}

/* LES EMPREINTES DE CONTRÔLE d'Opus Dev (K9) ne vivent plus ici : elles sont
   dans `empreintes-apercu.js`, que seule la branche `__DEV__` de
   `empreintesDuTelephone` (`devis-pdf.js`) charge — ce fichier-ci part dans
   la version publiée, elles non (étape 0 bis de M2, TECHNIQUE-2). */
