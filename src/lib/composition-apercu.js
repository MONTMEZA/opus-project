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
 * séance donne), plus `motifs` : la liste « Pour le remettre » LUE, ou `null`
 * quand elle n'a pas pu l'être — l'écran tait alors le compte des points
 * (A.2). Une liste lue et vide n'est pas une liste illisible.
 *
 * CE FICHIER N'IMPORTE QUE DES FICHIERS PURS : `node` le fait tourner.
 */
import { instantaneDuDevis } from './instantane-devis.js';
import { documentDuDevis, LIGNE_DECENNALE } from './document-devis.js';
import { OPUS } from '../data/mentions-devis.js';
import { devisHtml, PRESENTATIONS, PRESENTATION_PAR_DEFAUT } from './devis-html.js';
import { compterLesPlaces, droitsDuClient } from './devis.js';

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
 *     n'existent de toute façon pas : la phrase se tait.
 */
export function faitsDeLApercu(instantane, document) {
  const d = instantane && instantane.devis ? instantane.devis : {};
  const droits = droitsDuClient({ valable: d.pour_qui_valable ?? null, chantierNeuf: d.chantier_neuf_conso });
  return Object.freeze({
    exemple: !!(document && document.marques && document.marques.exemple),
    decennale: Array.isArray(document && document.informations) && document.informations.includes(LIGNE_DECENNALE),
    justificatifs: piecesDeLEnergie(document),
    neuf: droits.neuf && droits.protege,
  });
}

/**
 * `{ ok: true, html, document, places, faits, presentation }`, ou le refus
 * de l'instantané tel quel (`{ ok: false, raison, phrase? }`) : la séance en
 * fait sa phrase. `places` : `{ page, horsPage, pasEncore }` sur la liste
 * lue (2c-2, `compterLesPlaces`), ou `null`. `faits` : `faitsDeLApercu`.
 *
 * `options.presentation` (M1, étape 2) : la présentation de la page, une clé
 * de `PRESENTATIONS` — « Épuré » quand elle n'est pas donnée. Le DOCUMENT est
 * le même dans les trois : seule la page change. Une présentation inconnue
 * rend `{ ok: false, raison: 'presentation_inconnue' }` AVANT toute
 * composition, sans appeler le gabarit (qui lèverait).
 */
export function composerLApercu(donnees, maintenant, polices, options = {}) {
  const { presentation = PRESENTATION_PAR_DEFAUT } = options && typeof options === 'object' ? options : {};
  if (!PRESENTATIONS.includes(presentation)) return { ok: false, raison: 'presentation_inconnue' };
  const { motifs = null, ...entrees } = donnees && typeof donnees === 'object' ? donnees : {};
  const r = instantaneDuDevis({ ...entrees, maintenant });
  if (!r.ok) return r;
  const document = documentDuDevis(r.instantane);
  return {
    ok: true,
    html: devisHtml(document, polices, presentation),
    document,
    places: Array.isArray(motifs) ? compterLesPlaces(motifs) : null,
    faits: faitsDeLApercu(r.instantane, document),
    presentation,
  };
}

/* LES EMPREINTES DE CONTRÔLE d'Opus Dev (K9) ne vivent plus ici : elles sont
   dans `empreintes-apercu.js`, que seule la branche `__DEV__` de
   `empreintesDuTelephone` (`devis-pdf.js`) charge — ce fichier-ci part dans
   la version publiée, elles non (étape 0 bis de M2, TECHNIQUE-2). */
