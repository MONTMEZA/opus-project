/**
 * L'ENVELOPPE DE L'APERÇU AU NAVIGATEUR — les mêmes noms que `devis-pdf.js`,
 * et RIEN n'est appelé (étape 2c-1, cahier §5.4, D23).
 *
 * Au navigateur, `printToFileAsync` d'`expo-print` EST `window.print()` : il
 * ouvrirait la boîte d'impression du navigateur. Ce fichier n'importe donc
 * ni `expo-print`, ni `expo-file-system`, ni `@cantoo/pdf-lib`. Sa fabrique
 * ne fabrique rien : elle dit `surLeWeb`, et la séance montre la page HTML
 * dans le cadre web (`AfficheurPdf.web.js`), sans étape « mise en page » ni
 * « marque », sans résumé « N pages » (E-M5) — il n'y a ni pages, ni marque
 * sur chaque page, ni numéros de page au navigateur.
 *
 * Metro prend ce fichier au navigateur parce que les importeurs écrivent
 * `'../lib/devis-pdf'` SANS extension (K12) ; `verifier-imports` refuse un
 * import écrit avec `.js`.
 */
import { composerLApercu, composerLeDevisValide } from './composition-apercu.js';

/* Les polices, chargées au premier aperçu : la page du cadre web les pose
   comme celle du téléphone. */
let cachePolices = null;
export function policesDuDevis() {
  if (!cachePolices) cachePolices = require('../data/polices-devis').POLICES_DEVIS;
  return cachePolices;
}

/** Le `composer` de la séance : la même composition que sur l'iPhone. */
export function composerPourLApercu(donnees, maintenant, options) {
  return composerLApercu(donnees, maintenant, policesDuDevis(), options);
}

/** La page d'un devis validé : la même composition que sur l'iPhone. */
export function composerPourLeDevisValide(donnees) {
  return composerLeDevisValide(donnees, policesDuDevis());
}

/* Une fabrique qui ne fabrique rien : la séance s'arrête à la page. */
const FABRIQUE_DU_NAVIGATEUR = Object.freeze({
  surLeWeb: true,
  fabriquer: async () => ({ ok: false, etape: 'web', phrase: null, detail: null, durees: {} }),
  fabriquerLeDevisValide: async () => ({ ok: false, etape: 'web', phrase: null, detail: null, durees: {} }),
  enCours: () => null,
  effacer: () => false,
  purger: () => 0,
});

export function fabriqueDuTelephone() {
  return FABRIQUE_DU_NAVIGATEUR;
}

/** Au navigateur, le document d'un devis validé ne se fabrique pas : la
 *  chaîne et la fiche disent qu'il se fabrique sur iPhone (2c-3b-4b, M-4).
 *  Rien n'est composé ici : une page qui ne se fabrique pas n'a pas à
 *  l'être. */
export async function fabriquerLeDocumentDuDevis() {
  return { ok: false, etape: 'web', raison: null, phrase: null, detail: null };
}

export function effacerApercu() {
  return false;
}

export function purgerApercus() {
  return 0;
}

/** Au navigateur, aucune page de devis validé n'est jamais rangée : rien à
 *  effacer. */
export function effacerLesDevisValides() {
  return 0;
}

/** Au navigateur, aucune page d'un devis validé n'est fabriquée : rien à
 *  effacer après sa suppression. */
export function effacerLesFichiersDuDevis() {
  return 0;
}

/* 2c-3b-4b (plan v2 §C.3) — LES FICHIERS DES DEVIS VALIDÉS, au navigateur :
   les MÊMES noms que sur l'iPhone, et rien n'est jamais écrit ni lu. Le
   document d'un devis validé se fabrique, se range et se rouvre sur
   l'iPhone. */

/** Aucun fichier, donc une génération qui ne bouge jamais. */
export function generationDesFichiers() {
  return 0;
}

/** Rien à purger. */
export function purgerLesDevisValides() {
  return 0;
}

/** Aucune page n'a été fabriquée ici. */
export async function documentDejaFabrique() {
  return null;
}

/** Rien à effacer. */
export function effacerLaPaire() {
  return 0;
}

/** Le document rangé se rouvre sur l'iPhone. */
export async function ouvrirLeDocumentRange() {
  return { ok: false, raison: 'web' };
}

/** Aucun document rouvert à effacer. */
export function effacerLesDocumentsOuverts() {
  return 0;
}

/** Aucun document rouvert : rien à effacer (relecture SECURITE-1). */
export function effacerLeDocumentOuvert() {
  return 0;
}

/* L'exemple « devis validé » d'Opus Dev : son `composer` et sa fabrique
   vivent dans `empreintes-apercu.js` (2c-3b-2, allègement) — la même
   composition que sur l'iPhone ; au navigateur, la fabrique de l'exemple
   garde `surLeWeb`, et `fabriquerLeDevisValide` ne fabrique rien. */

/** Les empreintes de contrôle (K9) ne valent que pour l'iPhone : rien ici. */
export async function empreintesDuTelephone() {
  return null;
}
