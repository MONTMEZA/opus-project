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
 * CE FICHIER N'IMPORTE QUE DES FICHIERS PURS : `node` le fait tourner.
 */
import { instantaneDuDevis, instantaneDeLaBase } from './instantane-devis.js';
import { documentDuDevis, LIGNE_DECENNALE } from './document-devis.js';
import { OPUS } from '../data/mentions-devis.js';
import { devisHtml, PRESENTATIONS, PRESENTATION_PAR_DEFAUT } from './devis-html.js';
import { compterLesPlaces, droitsDuClient } from './devis.js';
import { faitsDuLogo } from './logo.js';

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
 *     Jamais le base64, jamais le chemin (il porte l'identifiant du compte).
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
  });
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
  const r = parLaBase
    ? instantaneDeLaBase(lu.faitsDeLaBase, { statut: lu.statut, mode: lu.mode })
    : instantaneDuDevis({ ...entrees, maintenant });
  if (!r.ok) return r;
  const brute = r.instantane.emetteur ? r.instantane.emetteur.presentation_devis : null;
  const ecrite = brute != null && brute !== '';
  const presentationEnregistree = ecrite && PRESENTATIONS.includes(brute) ? brute : null;
  const presentationInconnue = ecrite && presentationEnregistree === null;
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
  };
}

/* LES EMPREINTES DE CONTRÔLE d'Opus Dev (K9) ne vivent plus ici : elles sont
   dans `empreintes-apercu.js`, que seule la branche `__DEV__` de
   `empreintesDuTelephone` (`devis-pdf.js`) charge — ce fichier-ci part dans
   la version publiée, elles non (étape 0 bis de M2, TECHNIQUE-2). */
