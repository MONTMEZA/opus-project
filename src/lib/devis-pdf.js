/**
 * L'ENVELOPPE DE L'APERÇU SUR LE TÉLÉPHONE — elle branche `expo-print`,
 * `expo-file-system` et `@cantoo/pdf-lib` sur la fabrication (étape 2c-1,
 * cahier §5.4, §4.7).
 *
 * MINCE, EXPRÈS (K6). Tout ce qui DÉCIDE — le verrou, les délais, l'effacement
 * du brut, la purge, le refus d'un document vide — vit dans
 * `fabrication-apercu.js`, que `node` fait tourner avec des faux
 * (`verifier-apercu`, F). Ici, on ne fait que fournir les VRAIS outils.
 *
 * CE QUI SE CHARGE AU GESTE, ET JAMAIS AU DÉMARRAGE D'OPUS :
 *   - `expo-print`, après avoir vérifié que son module natif est là
 *     (`requireOptionalNativeModule('ExpoPrint')`) : son fichier lève dès son
 *     chargement sans le natif (`ExponentPrint.ts:3`) ;
 *   - `@cantoo/pdf-lib`, par un `require` écrit comme PREMIÈRE instruction du
 *     bloc d'un `try` (D29) : Metro en fait une dépendance FACULTATIVE. Paquet
 *     absent du PC (un `npm ci` oublié), Opus s'ouvre quand même, et c'est
 *     l'aperçu seul qui dit « [module] » — mesuré à l'étape 1 de la
 *     construction (paquet de développement servi par Metro : la dépendance
 *     rangée `[null]`). UNE FORME FRAGILE : un `if` entre le `try` et le
 *     `require`, ou le `require` dans une fonction appelée depuis le `try`,
 *     et la dépendance redevient obligatoire — `verifier-apercu` (F.2) exige
 *     la forme exacte ;
 *   - les polices (`polices-devis.js`, ≈ 60 Ko de chaînes, §4.9).
 *
 * UNE FABRIQUE POUR TOUTE L'APPLICATION (`fabriqueDuTelephone`) : le verrou
 * est le sien, et deux cartes qui auraient chacune leur fabrique laisseraient
 * deux rendus tourner ensemble.
 *
 * LES FICHIERS. `expo-print` range son PDF dans `Library/Caches/Print/` ;
 * l'aperçu marqué va dans `Library/Caches/apercu-devis/`, CRÉÉ avant d'écrire
 * (T6). `Library/Caches` n'apparaît pas dans l'app Fichiers (`app.json` ne
 * pose ni `UIFileSharingEnabled` ni `LSSupportsOpeningDocumentsInPlace`).
 *
 * LA RÈGLE DES FICHIERS DEPUIS 2c-3b (cahier 2c-3b §4.4) :
 *   - la page d'un devis VALIDÉ va dans `Library/Caches/devis-valides/`,
 *     sous un nom NEUF à chaque fabrication, `<devis_id>-<n>.pdf` (jamais le
 *     même fichier réécrit pendant qu'un envoi le lit), avec à côté son
 *     fichier voisin `<devis_id>-<n>.json` (l'identifiant du devis,
 *     l'empreinte du bloc, les versions, la taille) ;
 *   - la purge de l'aperçu (`purger()`) continue d'effacer `apercu-devis/*`
 *     et `Print/*.pdf` — sûr, parce que les deux chemins passent sous le
 *     MÊME verrou et que chacun efface son brut dès qu'il l'a lu —, et elle
 *     ne nomme JAMAIS `devis-valides` ; la fabrication d'un devis validé,
 *     elle, ne purge rien ;
 *   - un fichier de `devis-valides` est effacé dès que le document est rangé
 *     dans l'espace privé, quand le devis est supprimé, à la déconnexion et à
 *     la suppression du compte, et au début de chaque validation et de
 *     chaque « Ranger le document » pour tout fichier qui n'est pas celui
 *     d'un devis encore « à ranger » ; il est GARDÉ après un rangement
 *     échoué, pour être renvoyé tel quel. Depuis 2c-3b-2, ce fichier fait
 *     l'effacement de la DÉCONNEXION et de la SUPPRESSION DU COMPTE
 *     (`effacerLesDevisValides`, appelée par `deconnexion` d'`OpusApp`, la
 *     même porte que les autres fichiers du compte — la suppression du
 *     compte y passe) ; depuis 2c-3b-4a (étape C), celui du devis supprimé
 *     (`effacerLesFichiersDuDevis`, appelée par la fiche d'un devis validé
 *     une fois la suppression faite) ; les autres (le document rangé, le
 *     début d'une validation) viennent avec le geste (2c-3b-4b).
 *   - `Library/Caches` peut être vidé par iOS lui-même (DÉDUIT de la
 *     documentation d'Apple) : on refabrique alors, depuis le bloc figé.
 *
 * SUR LE NAVIGATEUR, c'est `devis-pdf.web.js` qui est pris : il n'appelle
 * rien (au web, `printToFileAsync` EST `window.print()`). Les importeurs
 * écrivent `'../lib/devis-pdf'` SANS extension — avec `.js`, Metro prendrait
 * ce fichier-ci même au navigateur (K12).
 *
 * AUCUN BOUTON D'OPUS NE PARTAGE NI N'IMPRIME : ce fichier ne fabrique qu'un
 * fichier provisoire, que l'aperçu montre puis efface.
 */
import { Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import { File, Directory, Paths } from 'expo-file-system';
import { creerFabrique, PHRASES_DU_DEVIS_VALIDE } from './fabrication-apercu.js';
import * as A4 from './format-a4.js';
import { composerLApercu, composerLeDevisValide, CAUSES_DU_LOGO_VALIDE } from './composition-apercu.js';
import { nouvelIdentifiant } from './identifiant.js';
import { estUnFichierDuDevis, fichiersARetenir, fichiersAPurger, estLeVoisinDuBloc, voisinDuBloc } from './devis.js';

/* LE MODULE PDF, chargé au geste (D29). La forme est exacte : le `require`
   est la première instruction du bloc du `try`. */
let cachePdf = null;
function modulePdf() {
  if (cachePdf) return cachePdf;
  try {
    cachePdf = require('@cantoo/pdf-lib');
  } catch (e) {
    return { absent: true, erreur: e };
  }
  return cachePdf;
}

/* LES POLICES, chargées au premier aperçu, gardées ensuite. Exportées pour
   l'exemple « devis validé » d'Opus Dev (2c-3b-2, allègement) : son
   `composer` vit dans `empreintes-apercu.js`, hors du paquet publié, et
   reçoit les polices d'ici (`ouvrirExemple`, `OpusApp.js`). */
let cachePolices = null;
export function policesDuDevis() {
  if (!cachePolices) cachePolices = require('../data/polices-devis').POLICES_DEVIS;
  return cachePolices;
}

/** LE `composer` DE LA SÉANCE : les données lues → la page, avec les vraies
 *  polices. */
export function composerPourLApercu(donnees, maintenant, options) {
  return composerLApercu(donnees, maintenant, policesDuDevis(), options);
}

/** LA PAGE D'UN DEVIS VALIDÉ : `{ bloc, devis, logo }` → la page, avec les
 *  vraies polices (cahier 2c-3b §4.2). */
export function composerPourLeDevisValide(donnees) {
  return composerLeDevisValide(donnees, policesDuDevis());
}

/* Un nettoyage ne lève jamais : un fichier qui ne s'efface pas n'est pas une
   raison de perdre l'aperçu. `delete()` est synchrone, et lève si le fichier
   n'existe pas. */
function effacerFichier(uri) {
  try {
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch (e) { /* rien */ }
}

/* Le contenu d'un dossier, en adresses. `list()` lève sur un dossier absent :
   ce n'est pas une panne, c'est « rien ». */
function listerDossier(uri) {
  try {
    return new Directory(uri).list().map((x) => x.uri);
  } catch (e) {
    return [];
  }
}

/**
 * LES VRAIS OUTILS DE LA FABRICATION, ou `null` : hors de l'iPhone (l'aperçu
 * en pages A4 ne se fait que là), ou quand le module natif d'impression
 * manque à cette version d'Opus Dev.
 */
function outilsDuTelephone() {
  if (Platform.OS !== 'ios') return null;
  if (!requireOptionalNativeModule('ExpoPrint')) return null;
  let impression = null;
  try {
    impression = require('expo-print');
  } catch (e) {
    return null;
  }
  if (!impression || typeof impression.printToFileAsync !== 'function') return null;
  return {
    imprimer: (options) => impression.printToFileAsync(options),
    lireOctets: (uri) => new File(uri).bytes(),
    creerDossier: (uri) => { new Directory(uri).create({ intermediates: true, idempotent: true }); },
    ecrire: (uri, octets) => { new File(uri).write(octets); },
    /* Le fichier voisin d'un devis validé : un texte JSON. */
    ecrireTexte: (uri, texte) => { new File(uri).write(texte); },
    effacer: effacerFichier,
    lister: listerDossier,
    existe: (uri) => new File(uri).exists,
    /* Relu à CHAQUE fabrication : un module absent au premier geste peut être
       là au suivant (après un `npm ci` et un rechargement). */
    get pdfLib() { return modulePdf(); },
    maintenant: () => Date.now(),
    attendre: (ms) => new Promise((resoudre) => { setTimeout(resoudre, ms); }),
    nouvelId: () => nouvelIdentifiant() || `apercu-${Date.now()}`,
    dossierApercu: new Directory(Paths.cache, 'apercu-devis').uri,
    dossierImpression: new Directory(Paths.cache, 'Print').uri,
    /* Les pages des devis validés : un dossier que la purge ne nomme pas. */
    dossierValides: new Directory(Paths.cache, 'devis-valides').uri,
  };
}

let fabrique = null;
/** LA fabrique de l'application, créée au premier geste et gardée. */
export function fabriqueDuTelephone() {
  if (!fabrique) {
    let outils = null;
    try { outils = outilsDuTelephone(); } catch (e) { outils = null; }
    fabrique = creerFabrique(outils, A4);
  }
  return fabrique;
}

/** Effacer un aperçu ; ne lève jamais. */
export function effacerApercu(uri) {
  try { return fabriqueDuTelephone().effacer(uri); } catch (e) { return false; }
}

/** Purger les aperçus et les bruts laissés ; ne lève jamais. */
export function purgerApercus() {
  try { return fabriqueDuTelephone().purger(); } catch (e) { return 0; }
}

/* La génération des fichiers des devis validés (2c-3b-4b, TEL-7) : déclarée
   AVANT ce qui la lit (`generationDesFichiers`, plus bas) et ce qui la monte
   (`effacerLesDevisValides`). */
let generationDesValides = 0;

/**
 * EFFACER LES PAGES DES DEVIS VALIDÉS de ce téléphone (2c-3b-2, cahier 2c-3b
 * §4.4) — tout le contenu de `Paths.cache/devis-valides/` : les PDF et leurs
 * fichiers voisins. Appelée par `deconnexion` (`OpusApp.js`), la même porte
 * que les autres fichiers du compte : un PDF qui porte le nom et l'adresse
 * d'un client ne passe pas au compte suivant, ni ne survit à un compte
 * supprimé (la suppression du compte passe par la déconnexion). Hors de la
 * fabrique, et sans `Platform` : le dossier est le même sur tout téléphone,
 * et un dossier absent, c'est « rien ». Ne lève jamais ; rend le nombre
 * d'entrées trouvées.
 *
 * DEPUIS 2c-3b-4b (TEL-7), elle fait d'abord monter la GÉNÉRATION des
 * fichiers (`generationDesFichiers`) : une chaîne qui l'a lue avant de
 * fabriquer, et la relit après l'envoi, sait qu'une déconnexion a vidé le
 * dossier entre-temps — elle ne range rien.
 */
export function effacerLesDevisValides() {
  generationDesValides += 1;
  let n = 0;
  try {
    for (const uri of listerDossier(new Directory(Paths.cache, 'devis-valides').uri)) {
      effacerFichier(uri);
      n += 1;
    }
  } catch (e) { /* rien */ }
  return n;
}

/**
 * EFFACER LES PAGES D'UN SEUL DEVIS VALIDÉ de ce téléphone (2c-3b-4a, étape
 * C, cahier 2c-3b §6.5) — après sa suppression : ses PDF
 * (`<devis_id>-<n>.pdf`) et leurs fichiers voisins (`<devis_id>-<n>.json`)
 * dans `Paths.cache/devis-valides/`. Le devis n'existe plus en base : un
 * document qui porte le nom et l'adresse d'un client n'a plus à rester sur
 * le téléphone. Seuls les fichiers dont le nom COMMENCE par l'identifiant du
 * devis suivi d'un tiret partent (un identifiant est un UUID : il ne peut pas
 * être le début d'un autre). Un identifiant vide n'efface rien. Ne lève
 * jamais ; rend le nombre de fichiers effacés.
 */
export function effacerLesFichiersDuDevis(devisId) {
  if (typeof devisId !== 'string' || !devisId) return 0;
  let n = 0;
  try {
    for (const uri of listerDossier(new Directory(Paths.cache, 'devis-valides').uri)) {
      const nom = String(uri).replace(/\/+$/, '').split('/').pop() || '';
      /* La décision, écrite une fois et FAITE TOURNER par `verifier-devis`
         (`estUnFichierDuDevis`, relecture CTL-6 de 2c-3b-4a). */
      if (!estUnFichierDuDevis(nom, devisId)) continue;
      effacerFichier(uri);
      n += 1;
    }
  } catch (e) { /* rien */ }
  return n;
}

/* ================================================================== */
/*  2c-3b-4b — LES FICHIERS DES DEVIS VALIDÉS (plan v2 §C.3)            */
/* ================================================================== */

/** LA GÉNÉRATION DES FICHIERS (TEL-7) : le compteur du module, monté par
 *  `effacerLesDevisValides` (la déconnexion). La chaîne de « Valider et
 *  numéroter » et « Ranger le document » la lisent AVANT de fabriquer et la
 *  RELISENT après l'envoi : si elle a changé, le dossier a été vidé
 *  entre-temps — rien n'est rangé, et la paire est effacée. */
export function generationDesFichiers() {
  return generationDesValides;
}

/* Le dossier des pages validées, et celui des documents rouverts. */
const dossierDesValides = () => new Directory(Paths.cache, 'devis-valides').uri;
const dossierDesOuverts = () => new Directory(Paths.cache, 'devis-ouverts').uri;
const sansBarreFinale = (uri) => String(uri).replace(/[/]+$/, '');
const nomDe = (uri) => sansBarreFinale(uri).split('/').pop() || '';
const dansLeDossierValide = (nom) => `${sansBarreFinale(dossierDesValides())}/${nom}`;

/**
 * LA PURGE DU DÉBUT DE GESTE (mineur 12) — au début de chaque validation et
 * de chaque « Ranger le document » : dans `devis-valides/`, tout fichier
 * dont le devis (lu dans le NOM) n'est pas dans `garder` — le devis du
 * geste, et ceux qui sont « à ranger » —, et tout PDF sans voisin
 * (`fichiersAPurger`, dans `devis.js`, que `node` fait tourner). Ne lève
 * jamais ; rend le nombre de fichiers effacés.
 */
export function purgerLesDevisValides(garder) {
  let n = 0;
  try {
    const parNom = new Map(listerDossier(dossierDesValides()).map((u) => [nomDe(u), u]));
    for (const nom of fichiersAPurger([...parNom.keys()], garder)) {
      effacerFichier(parNom.get(nom));
      n += 1;
    }
  } catch (e) { /* rien */ }
  return n;
}

/**
 * LA PAGE DÉJÀ FABRIQUÉE DE CE BLOC, s'il y en a une (TEL-7) : parmi les
 * paires `<devis>-<n>.pdf` / `.json` de ce devis (`fichiersARetenir`, la
 * plus récente d'abord), la première dont le voisin est celui du bloc relu
 * (`estLeVoisinDuBloc` : le même devis, la même empreinte, les mêmes
 * versions) et dont le PDF a encore la taille écrite à côté → `{ uri,
 * octets }` — reprise TELLE QUELLE, jamais recomposée (« un devis validé
 * ne se recompose que dans SES versions »). Un PDF sans voisin, un voisin
 * illisible ou d'un autre bloc : effacés. Sinon `null` : « Ranger le
 * document » refabrique alors, depuis le bloc. Ne lève jamais.
 */
export async function documentDejaFabrique(devisId, bloc) {
  if (typeof devisId !== 'string' || !devisId) return null;
  try {
    const { paires, aEffacer } = fichiersARetenir(listerDossier(dossierDesValides()).map(nomDe), devisId);
    for (const nom of aEffacer) effacerFichier(dansLeDossierValide(nom));
    let trouve = null;
    for (const p of paires) {
      const uri = dansLeDossierValide(p.pdf);
      const uriVoisin = dansLeDossierValide(p.json);
      let lu = null;
      try {
        lu = JSON.parse(new File(uriVoisin).textSync());
      } catch (e) {
        lu = null;
      }
      if (!estLeVoisinDuBloc(lu, bloc)) {
        effacerFichier(uri);
        effacerFichier(uriVoisin);
        continue;
      }
      let taille = null;
      try {
        taille = new File(uri).size;
      } catch (e) {
        taille = null;
      }
      if (!trouve && taille === lu.octets) trouve = { uri, octets: lu.octets };
    }
    return trouve;
  } catch (e) {
    return null;
  }
}

/**
 * EFFACER UNE PAIRE — le PDF, PUIS son voisin `.json` — après un rangement
 * réussi, un document trop lourd, ou une génération qui a changé. Seulement
 * dans `devis-valides/`, et seulement un nom de la forme de la fabrique. Ne
 * lève jamais ; rend le nombre de fichiers effacés.
 */
export function effacerLaPaire(uri) {
  const u = typeof uri === 'string' ? uri : '';
  if (!/[.]pdf$/.test(u) || !u.startsWith(`${sansBarreFinale(dossierDesValides())}/`)) return 0;
  let n = 0;
  for (const x of [u, u.replace(/[.]pdf$/, '.json')]) {
    try {
      const f = new File(x);
      if (f.exists) {
        f.delete();
        n += 1;
      }
    } catch (e) { /* rien */ }
  }
  return n;
}

/* Un identifiant de devis : un UUID, et rien d'autre — il entre dans un nom
   de fichier. */
const UN_UUID = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/;
let dernierOuvert = 0;

/**
 * « ROUVRIR LE DOCUMENT » (S63 quinquies ; 2c-4b, cahier 2c-4 v3 §4.4, T12) :
 * le PDF rangé est TÉLÉCHARGÉ par son adresse signée neuve
 * (`api.adresseDuDocument`) dans `Paths.cache/devis-ouverts/<devis>-<n>.pdf`,
 * puis comparé à ce que le bloc a rangé — la TAILLE, puis l'EMPREINTE MD5 —
 * avant que l'afficheur ne reçoive le CHEMIN LOCAL, jamais l'adresse signée.
 * « Rouvrir » tient ainsi la MÊME preuve que l'envoi (garantie 23) : un réseau
 * de diffusion qui servirait de son cache un ancien fichier du même nom
 * (MESURÉ le 14/12) ne s'ouvre pas pour le document de ce devis.
 *
 *   - `empreinteAttendue` : le MD5 du bloc (`empreinteDeLEtag`, en
 *     minuscules), ou `null` quand l'eTag rangé n'a pas la forme d'un MD5 —
 *     la taille seule est alors comparée ;
 *   - `delai` (en millisecondes) : au-delà, le téléchargement est ARRÊTÉ (la
 *     fiche le calcule par `delaiPour`, la règle de l'envoi) ; sans délai
 *     lisible, 30 secondes ;
 *   - `signal` : le démontage de la fiche ARRÊTE le téléchargement.
 *
 * Rend `{ ok: true, uri, empreinteComparee }` ; `{ ok: false, raison:
 * 'different' }` (la taille ou l'empreinte n'est pas celle qui a été rangée :
 * le fichier est effacé) ; `{ ok: false, raison: 'telechargement', erreur }`
 * (l'erreur BRUTE, jamais lue ici : c'est la fiche qui relit alors la LISTE
 * pour savoir si l'objet est absent, T20). Ne lève jamais.
 */
export async function ouvrirLeDocumentRange({
  url, devisId, octetsAttendus, empreinteAttendue = null, delai, signal,
} = {}) {
  if (typeof url !== 'string' || !url || typeof devisId !== 'string' || !UN_UUID.test(devisId)) {
    return { ok: false, raison: 'telechargement', erreur: null };
  }
  if (signal && signal.aborted) return { ok: false, raison: 'telechargement', erreur: null };
  const local = new AbortController();
  const arreter = () => {
    try { local.abort(); } catch (e) { /* rien */ }
  };
  let minuteur = null;
  let cible = null;
  try {
    if (signal) signal.addEventListener('abort', arreter);
    new Directory(dossierDesOuverts()).create({ intermediates: true, idempotent: true });
    const t = Date.now();
    dernierOuvert = t > dernierOuvert ? t : dernierOuvert + 1;
    cible = new File(Paths.cache, 'devis-ouverts', `${devisId}-${dernierOuvert}.pdf`);
    minuteur = setTimeout(arreter, Number.isFinite(delai) && delai > 0 ? delai : 30000);
    const f = await File.downloadFileAsync(url, cible, { signal: local.signal });
    const uri = f && typeof f.uri === 'string' ? f.uri : cible.uri;
    const taille = f && typeof f.size === 'number' ? f.size : null;
    if (local.signal.aborted) {
      effacerFichier(uri);
      return { ok: false, raison: 'telechargement', erreur: null };
    }
    if (Number.isFinite(octetsAttendus) && taille !== octetsAttendus) {
      effacerFichier(uri);
      return { ok: false, raison: 'different' };
    }
    const empreinteComparee = typeof empreinteAttendue === 'string' && empreinteAttendue !== '';
    if (empreinteComparee && empreinteDuFichier(uri) !== empreinteAttendue) {
      effacerFichier(uri);
      return { ok: false, raison: 'different' };
    }
    return { ok: true, uri, empreinteComparee };
  } catch (e) {
    if (cible) effacerFichier(cible.uri);
    return { ok: false, raison: 'telechargement', erreur: e };
  } finally {
    if (minuteur !== null) clearTimeout(minuteur);
    if (signal) {
      try { signal.removeEventListener('abort', arreter); } catch (e) { /* rien */ }
    }
  }
}

/* L'EMPREINTE MD5 d'un fichier rouvert, en hexadécimal MINUSCULE (la forme
   d'un eTag du stockage une fois ses guillemets retirés), ou `null` —
   `File.md5` est synchrone (`expo-file-system`). Une empreinte qu'on ne sait
   pas calculer n'est jamais l'empreinte attendue. */
function empreinteDuFichier(uri) {
  try {
    const f = new File(uri);
    const m = f.exists ? f.md5 : null;
    if (typeof m !== 'string') return null;
    const minuscule = m.toLowerCase();
    return /^[0-9a-f]{32}$/.test(minuscule) ? minuscule : null;
  } catch (e) {
    return null;
  }
}

/**
 * EFFACER LES DOCUMENTS ROUVERTS — tout `Paths.cache/devis-ouverts/` : à la
 * fermeture de l'afficheur et à la déconnexion (un PDF qui porte le nom et
 * l'adresse d'un client ne passe pas au compte suivant). Ne lève jamais ;
 * rend le nombre d'entrées trouvées.
 */
export function effacerLesDocumentsOuverts() {
  let n = 0;
  try {
    for (const uri of listerDossier(dossierDesOuverts())) {
      effacerFichier(uri);
      n += 1;
    }
  } catch (e) { /* rien */ }
  return n;
}

/* Le nom d'un document rouvert : `<devis>-<n>.pdf`, le devis un UUID, le
   rang un nombre (`ouvrirLeDocumentRange`). */
const NOM_D_UN_DOCUMENT_OUVERT = /^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}-[0-9]+[.]pdf$/;

/**
 * EFFACER UN DOCUMENT ROUVERT — un seul fichier, et SEULEMENT dans
 * `devis-ouverts/` (relecture SECURITE-1 de 2c-3b-4b, le 17/12) : le
 * téléchargement de « Rouvrir le document » qui arrive APRÈS que la fiche
 * est partie (une déconnexion la démonte, puis remonte l'application) ne
 * reste pas sur le téléphone. Seul le NOM du fichier est lu, et le fichier
 * effacé est celui de ce nom DANS `devis-ouverts/` : aucune autre adresse
 * n'est touchée. Ne lève jamais ; rend 1 si un fichier a été effacé, sinon 0.
 */
export function effacerLeDocumentOuvert(uri) {
  const nom = typeof uri === 'string' ? nomDe(uri) : '';
  if (!NOM_D_UN_DOCUMENT_OUVERT.test(nom)) return 0;
  try {
    const f = new File(`${sansBarreFinale(dossierDesOuverts())}/${nom}`);
    if (f.exists) {
      f.delete();
      return 1;
    }
  } catch (e) { /* rien */ }
  return 0;
}

/* LE LOGO PASSÉ À LA COMPOSITION D'UN DEVIS VALIDÉ. `lireLeLogo`
   (`storage.js`) rend, en démonstration, un chemin sans adresse comme
   l'échec `demonstration` : la composition, elle, tient toute cause hors de
   `CAUSES_DU_LOGO_VALIDE` pour une faute de programmation, et LÈVE. Un logo
   qu'on ne peut pas lire en démonstration EST un logo illisible (la règle
   d'`etatDuLogoLu`, `composition-apercu.js`) ; une autre cause inconnue,
   une lecture ratée (`reseau`). */
function logoPourLaComposition(logo) {
  if (!logo || typeof logo !== 'object' || typeof logo.echec !== 'string') return logo ?? null;
  if (Object.prototype.hasOwnProperty.call(CAUSES_DU_LOGO_VALIDE, logo.echec)) return logo;
  return { chemin: logo.chemin, echec: logo.echec === 'demonstration' ? 'illisible' : 'reseau' };
}

/**
 * FABRIQUER LE DOCUMENT D'UN DEVIS VALIDÉ — l'outil `fabriquer({ bloc,
 * devis, logo })` de la chaîne (« Valider et numéroter ») et de « Ranger le
 * document » (2c-3b-4b, plan v2 §A.3 et §A.4), écrit UNE fois pour les deux
 * écrans qui s'en servent : la page composée depuis le BLOC figé relu (jamais
 * l'état de l'aperçu), puis la seconde porte de la fabrique, avec le fichier
 * voisin du bloc. Un refus de la composition rend sa phrase (`versions`,
 * le logo) ; une forme que cette version ne sait pas composer rend
 * `PHRASES_DU_DEVIS_VALIDE.module` (le plan, §A.3) ; une présentation
 * inconnue, sa `raison` (la chaîne dit alors `presentationInconnue`).
 *   → { ok: true, uri, octets, … } | { ok: false, etape, raison, phrase }
 */
export async function fabriquerLeDocumentDuDevis({ bloc, devis, logo = null } = {}) {
  const c = composerPourLeDevisValide({ bloc, devis, logo: logoPourLaComposition(logo) });
  if (!c || c.ok !== true) {
    const raison = c && typeof c.raison === 'string' ? c.raison : null;
    const phrase = c && typeof c.phrase === 'string' && c.phrase ? c.phrase
      : (raison === 'forme_base' ? PHRASES_DU_DEVIS_VALIDE.module : null);
    return { ok: false, etape: 'composition', raison, phrase, detail: c && c.detail ? String(c.detail) : null };
  }
  return fabriqueDuTelephone().fabriquerLeDevisValide({
    html: c.html, textes: c.textes, numeroAffiche: c.numeroAffiche, voisin: voisinDuBloc(bloc),
  });
}

/* L'EXEMPLE « DEVIS VALIDÉ » D'OPUS DEV (2c-3b-2, cahier 2c-3b §4.8) : son
   `composer` et sa fabrique (`composerDeLExempleValide`,
   `fabriqueDeLExempleValide`) vivent dans `empreintes-apercu.js` depuis
   l'allègement du paquet publié — ils partaient d'ici dans la version
   publiée. `ouvrirExemple` (`OpusApp.js`) les charge dans un ternaire
   « __DEV__ ? require(…) : … », et leur passe `policesDuDevis()` et
   `fabriqueDuTelephone()`. */

/**
 * LES EMPREINTES DE CONTRÔLE (K9, `__DEV__` seulement) — huit caractères
 * chacune, que le propriétaire compare à celles qu'imprime
 * `verifier-apercu` (H.4) : si elles sont égales, Hermes compose et tamponne
 * comme `node`. Les exemples, le PDF témoin ET le calcul des empreintes
 * (`empreintes-apercu.js`, sorti de `composition-apercu.js` à l'étape 0 bis
 * de M2 : il partait dans la version publiée, TECHNIQUE-2) se chargent ICI,
 * au geste. Rien d'un vrai devis n'y entre (C-M13). Ne lève jamais : une
 * erreur se dit dans les Détails.
 *
 * LA RÈGLE DU PAQUET (étape « modèles et logo », M0, mesuré le 30/11/2026) :
 * une SORTIE ANTICIPÉE sous `__DEV__` (« if (!__DEV__) return null; » puis
 * les `require`) ne retire RIEN du paquet publié. Metro remplace bien
 * `__DEV__` par `false` et plie la condition, mais il garde le code qui suit
 * un `return` : les deux `require` restaient, et le témoin et les exemples
 * partaient sur le téléphone (67 787 octets du `.hbc` iOS, mesurés). Un
 * `require` écrit DANS la branche « if (__DEV__) { … } » (ou dans un
 * ternaire « __DEV__ ? require(…) : … ») en sort : la branche entière
 * disparaît avant que Metro ne relève les dépendances. Metro plierait aussi
 * d'autres formes (un `&&`, une constante qui vaut `__DEV__` — mesuré par la
 * relecture de M0) ; Opus n'en accepte qu'une, celle-ci, pour qu'elle se
 * lise d'un coup d'œil. Aujourd'hui, donc : jamais dans une version publiée
 * — ni exécutés, ni dans le paquet ; et, depuis l'étape 0 bis de M2, le
 * calcul des empreintes non plus. `verifier-apercu` (H.4) refuse toute
 * autre forme, et `lire-exports` vérifie dans le paquet construit que leurs
 * marques n'y sont pas.
 */
export async function empreintesDuTelephone() {
  if (__DEV__) {
    try {
      return await require('./empreintes-apercu').empreintesDeControle({
        exemples: require('../data/apercu-exemples'),
        temoin: require('../data/pdf-temoin').PDF_TEMOIN,
        pdfLib: modulePdf(),
        polices: policesDuDevis(),
      });
    } catch (e) {
      return { erreur: e && e.message ? String(e.message) : String(e) };
    }
  }
  return null;
}
