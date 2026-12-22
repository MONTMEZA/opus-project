/**
 * LA SONDE DU PARTAGE — Opus Dev SEULEMENT, sur iPhone seulement (étape
 * 2c-4a, cahier 2c-4 v2 §3.1, §4.8, §6.11.1 ; 22/12/2026).
 *
 * POURQUOI UNE SONDE AVANT LE GESTE
 * ---------------------------------
 * `react-native-share` 12.3.1 est dans Opus Dev depuis la reconstruction du
 * 26/11, et n'a JAMAIS été appelé. Avant de construire « Envoyer à votre
 * client » (2c-4b), il faut MESURER sur l'iPhone ce que rien ne mesure dans
 * ce conteneur : que le module natif est là et que le paquet se charge (deux
 * lignes qu'on ne confond plus, M7) ; que la feuille s'ouvre avec plusieurs
 * fichiers ; ce qu'elle rend pour chaque application ; les noms reçus ;
 * l'effet d'un objet et d'un message ; la RÈGLE D'EFFACEMENT de T13, jouée
 * telle quelle (essai C, sous des noms en ASCII : l'essai du 22/12 a montré
 * qu'un nom accentué empêchait la feuille de s'ouvrir, et ce résultat est
 * acquis — `docs/travail-2c-4/8-essai-iphone-2c-4a.md`) ; ce que Mail fait de
 * vraies photos de plusieurs Mo, et au-delà de 20 Mo (essais D et E) ; les
 * erreurs EXACTES d'un téléchargement (essai F), pour que la classification
 * de 2c-4b soit écrite sur des formes mesurées ; et ce que devient un
 * téléchargement EN COURS quand Opus passe en arrière-plan (essai F,
 * troisième appui, MES-1 : la règle `refusArrierePlan` de 2c-4b, cahier
 * §9.2).
 *
 * CE QU'ELLE N'EST PAS
 * --------------------
 *   - Elle n'envoie JAMAIS un devis, ni rien qui vienne de la base : ses
 *     fichiers sont INVENTÉS (le PDF témoin de l'aperçu, le logo de
 *     démonstration), ou des photos que le propriétaire choisit LUI-MÊME
 *     dans SA Photothèque (une photo à lui, jamais un document de client),
 *     et leurs noms sont inventés aussi (T26 : jamais le numéro d'un vrai
 *     devis) ;
 *   - elle ne lit ni n'écrit la base ;
 *   - elle n'est JAMAIS dans la version publiée : « Mes devis » la charge par
 *     `__DEV__ ? require('../lib/essai-du-partage') : null` (la forme que
 *     Metro retire du paquet publié, M0), et seulement quand `STATUT` vaut
 *     `'essai'` et que l'appareil est un iPhone. Ses textes vivent dans
 *     `TEXTES_D_OPUS_DEV` (`empreintes-apercu.js`), chargés de la même
 *     façon (H.2, H.4 de `verifier-apercu`) ;
 *   - elle MONTRE les messages d'erreur BRUTS (le code et le texte natifs) :
 *     c'est son but, et c'est la seule exception à la règle CTL-5, qui ne
 *     vaut ni pour 2c-4b ni pour la version publiée.
 *
 * LA RÈGLE D'EFFACEMENT (T13), JOUÉE TELLE QUELLE
 * -----------------------------------------------
 * Les fichiers préparés (`Paths.cache/devis-envois/<jeton>/`) ne s'effacent
 * JAMAIS à la résolution de la feuille — une extension tierce (une
 * messagerie) peut les lire APRÈS avoir rendu la main. Ils s'effacent à
 * l'essai suivant (ici, en tête de chaque essai), à la sortie de « Mes
 * devis » (`OpusApp`, l'équivalent du démontage de la fiche en 2c-4b), à la
 * purge du démarrage et de chaque connexion, et à la déconnexion. La ligne
 * du résultat dit « fichiers encore là : oui / non », RELU à chaque
 * affichage (question 12 de l'essai sur l'iPhone, CTL-21).
 *
 * LE VERROU, ET LA FEUILLE QUI NE REND PAS LA MAIN
 * ------------------------------------------------
 * Un seul essai à la fois : pendant un essai, les six boutons sont
 * désactivés et la ligne dit « Essai X en cours… » (E23). Mais
 * `ouvrirLaFeuille` peut ne JAMAIS rendre la main (le module natif sort sans
 * répondre dans plusieurs cas, T4, T22) : le verrou se relâche donc aussi
 * quand on QUITTE « Mes devis » (le démontage de la sonde), et la ligne dit
 * alors que la feuille n'avait pas rendu la main — c'est une mesure, pas un
 * échec. Si elle la rend plus tard, sa réponse remplace la ligne, tant
 * qu'aucun autre essai n'a commencé.
 *
 * L'ÉTAT VIT DANS CE MODULE, pas dans le composant : quitter « Mes devis »
 * et y revenir garde le dernier résultat (et relit si ses fichiers sont
 * encore là), comme la question 12 le demande.
 *
 * POURQUOI SANS JSX : `verifier-devis` (section « 2c-4a », 4a.10) exécute le
 * VRAI code de ce fichier, pris dans l'arbre, avec des doublures — un texte
 * JSX ne s'y exécute pas.
 *
 * SA DURÉE DE VIE : elle est RETIRÉE dans le commit qui clôt son diagnostic,
 * au plus tard avec 2c-4b, sauf décision écrite du propriétaire (cahier
 * §3.1, E23 ; la règle du compteur d'images du 17/10).
 */
import React from 'react';
import { View, Text, Image, StyleSheet, AppState } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { File } from 'expo-file-system';
import { C, F, T as TAILLES, S, interligne } from '../theme';
import { BtnOutline } from '../components/ui';
import {
  partageDansLApplication, paquetCharge, erreurDuPaquet, paquetAttrapeParMetro, ouvrirLaFeuille,
} from './partage-devis';
import {
  dossierDUnEnvoi, telecharger, tailleDe, nomsDans, effacerLesEnvois,
} from './fichiers-envoi';
import { photoDemo } from '../data/photos-demo';

/* Les six essais, dans l'ordre de l'écran (cahier §4.8). */
export const LETTRES_DES_ESSAIS = Object.freeze(['A', 'B', 'C', 'D', 'E', 'F']);

/* La photo de la démonstration que l'essai F fait servir par l'ordinateur
   (le serveur de développement), et le chemin, inconnu de ce serveur, du
   deuxième téléchargement. */
const PHOTO_SERVIE = 'demo:peinture-mur';
const CHEMIN_INCONNU = '/essai-du-partage-opus/adresse-inconnue.jpg';
/* Le délai d'un téléchargement de l'essai F, en millisecondes. */
const DELAI_D_UN_TELECHARGEMENT = 20000;
/* LE TROISIÈME APPUI DE L'ESSAI F (MES-1) : le paquet de développement
   d'Opus, servi par le même serveur — un gros fichier (17 580 238 octets,
   MESURÉ le 22/12 sur un serveur du conteneur ; servi en 0,13 s une fois
   prêt, mais la PREMIÈRE demande de cette variante fait d'abord tout
   transformer au serveur : 12 à 20 s ici). Téléchargé EN BOUCLE, au plus 30
   fois et 90 s, chaque essai avec un délai de 120 s. */
const CHEMIN_DU_LONG = '/index.bundle?platform=ios&dev=true&minify=false';
const DELAI_D_UN_LONG = 120000;
const DUREE_MAX_DES_LONGS = 90000;
const NOMBRE_MAX_DE_LONGS = 30;
/* TEL-1 (relecture du 22/12, DÉDUIT de `expo-image-picker` 57.0.22 et de
   `RCTPresentedViewController`) : la Photothèque rend la main PENDANT
   qu'elle se ferme (les photos sont copiées avant `dismiss(animated:)`,
   `ImagePickerHandler.swift`), et une feuille demandée aussitôt serait
   présentée sur un écran qui présente encore le sélecteur — iOS peut la
   refuser sans répondre. D'où une pause de 800 ms, au-delà de l'animation
   de fermeture (environ 0,3 à 0,5 s), avant d'ouvrir la feuille. */
const PAUSE_APRES_LES_PHOTOS = 800;
/* Le seuil de l'essai E : 20 Mo, au-delà duquel Mail propose un lien. */
const VINGT_MO = 20 * 1024 * 1024;

/* LES TEXTES, chargés au moment de s'en servir et dans le `?` d'un ternaire
   sur `__DEV__` (H.4) : jamais en haut du fichier. */
function textes() {
  return __DEV__ ? require('./empreintes-apercu').TEXTES_D_OPUS_DEV : null;
}
/* Les deux fichiers inventés des essais A à D (cahier §4.8) : le PDF témoin
   de l'aperçu (39 553 octets) et le logo de démonstration (658 octets), en
   base64, chargés de la même façon. */
function pdfTemoin() {
  return __DEV__ ? require('../data/pdf-temoin').PDF_TEMOIN : null;
}
function logoDemo() {
  return __DEV__ ? require('../data/apercu-exemples').LOGO_DEMO : null;
}

/* Remplir un gabarit « … {cle} … » par une FONCTION de remplacement : un
   message d'erreur brut qui contient « $& » ou « $' » reste tel quel. */
function remplir(gabarit, valeurs) {
  return String(gabarit).replace(/\{(\w+)\}/g, (tout, cle) => (
    Object.prototype.hasOwnProperty.call(valeurs, cle) ? String(valeurs[cle]) : tout));
}

/* Une valeur brute d'une erreur (son code, son message), ou le mot qui dit
   qu'elle manque. */
function brut(valeur, T) {
  return valeur === undefined || valeur === null || valeur === '' ? T.valeurAbsente : String(valeur);
}

/* L'ÉTAT DE LA SONDE — un seul, pour toute l'application :
     - `enCours` : l'essai qui tient le verrou ({ jeton, lettre, dossier,
       attendus, poids }), ou `null` ;
     - `dernier` : le dernier résultat, gelé, ou `null` ;
     - `dernierJeton` : le jeton du dernier essai COMMENCÉ — une réponse
       tardive ne remplace le résultat que s'il est encore le sien ;
     - `phaseF` : les téléchargements déjà faits de l'essai F (deux, puis
       trois), en attente de l'appui suivant (le mode avion, puis la boucle
       longue), ou `null`. */
const ETAT = { enCours: null, dernier: null, dernierJeton: 0, phaseF: null };
let compteur = 0;
const abonnes = new Set();
function annoncer() {
  for (const f of [...abonnes]) {
    try { f(); } catch (e) { /* un abonné qui lève ne casse rien */ }
  }
}

/* Noter ce que l'essai en cours a préparé (son dossier, ses fichiers, leur
   poids) : la ligne d'un essai abandonné le dit aussi. */
function noter(jeton, quoi) {
  if (ETAT.enCours && ETAT.enCours.jeton === jeton) ETAT.enCours = { ...ETAT.enCours, ...quoi };
}

/* Le poids, en octets, des fichiers d'un dossier d'envoi. */
function poidsDe(dossier, noms) {
  return noms.reduce((total, nom) => {
    const t = tailleDe(new File(dossier, nom).uri);
    return total + (typeof t === 'number' ? t : 0);
  }, 0);
}

/* Attendre, sans rien bloquer. */
function pause(ms) {
  return new Promise((ok) => { setTimeout(ok, ms); });
}

/* Écrire un fichier INVENTÉ, en base64, dans le dossier de l'envoi. */
function ecrireInvente(dossier, nom, base64) {
  if (typeof base64 !== 'string' || base64 === '') throw new Error(`${nom} : contenu absent`);
  new File(dossier, nom).write(base64, { encoding: 'base64' });
}

/* L'extension d'une photo choisie, lue dans son adresse (jpg, heic, png…),
   ou « jpg ». */
function extensionDe(uri) {
  const m = /\.([A-Za-z0-9]{1,5})$/.exec(String(uri || '').split('?')[0]);
  return m ? m[1].toLowerCase() : 'jpg';
}

/* Préparer un dossier neuf, puis ouvrir la feuille avec ses fichiers. Rien
   n'est effacé à la résolution (T13). */
async function partager(jeton, lettre, dossier, attendus, { objet, message } = {}) {
  const poids = poidsDe(dossier, attendus);
  noter(jeton, { dossier, attendus, poids });
  const issue = await ouvrirLaFeuille({ dossier, attendus, objet, message });
  return {
    lettre, genre: issue.genre, activite: issue.activite, erreur: issue.erreur, dossier, attendus, poids,
  };
}

/* LES ESSAIS A, B, C : deux fichiers inventés écrits dans un dossier neuf.
   C porte ses deux noms à lui, en ASCII comme ceux de A et B, mais
   distincts : un envoi de l'essai C se reconnaît à l'arrivée. */
async function essaiInvente(jeton, lettre, T) {
  const dossier = dossierDUnEnvoi();
  if (!dossier) return { lettre, genre: 'preparation', erreur: null };
  const [premier, second] = lettre === 'C' ? [T.nomPdfEffacement, T.nomPngEffacement] : [T.nomPdf, T.nomPng];
  try {
    ecrireInvente(dossier, premier, pdfTemoin());
    ecrireInvente(dossier, second, logoDemo());
  } catch (e) {
    return { lettre, genre: 'preparation', erreur: e };
  }
  const options = lettre === 'B' ? { objet: T.objetEssai, message: T.messageEssai } : {};
  return partager(jeton, lettre, dossier, [premier, second], options);
}

/* LES ESSAIS D ET E : des photos que le propriétaire choisit dans SA
   Photothèque, copiées TELLES QUELLES (JPEG ou HEIC, sans réduction :
   `quality: 1`, sans recadrage, dans leur forme d'origine). D : le PDF
   témoin et UNE photo ; E : plusieurs photos. Puis la pause de TEL-1 :
   la feuille n'est demandée qu'une fois la Photothèque fermée. */
async function essaiPhotos(jeton, lettre, T) {
  let res;
  try {
    const permis = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permis || !permis.granted) return { lettre, genre: 'photos_refusees' };
    res = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: false,
      quality: 1,
      exif: false,
      base64: false,
      preferredAssetRepresentationMode: 'current',
      allowsMultipleSelection: lettre === 'E',
      selectionLimit: lettre === 'E' ? 0 : 1,
    });
  } catch (e) {
    return { lettre, genre: 'preparation', erreur: e };
  }
  const photos = res && !res.canceled && Array.isArray(res.assets) ? res.assets : [];
  if (photos.length === 0) return { lettre, genre: 'aucune_photo' };
  const dossier = dossierDUnEnvoi();
  if (!dossier) return { lettre, genre: 'preparation', erreur: null };
  const attendus = [];
  try {
    if (lettre === 'D') {
      ecrireInvente(dossier, T.nomPdf, pdfTemoin());
      attendus.push(T.nomPdf);
    }
    for (let i = 0; i < photos.length; i += 1) {
      const nom = remplir(T.nomPhoto, { n: i + 1, ext: extensionDe(photos[i].uri) });
      await new File(photos[i].uri).copy(new File(dossier, nom));
      attendus.push(nom);
    }
  } catch (e) {
    return { lettre, genre: 'preparation', erreur: e };
  }
  await pause(PAUSE_APRES_LES_PHOTOS);
  return partager(jeton, lettre, dossier, attendus);
}

/* L'ADRESSE DE LA PHOTO SERVIE par le serveur de développement : celle que
   React Native donne à une image du paquet (« http://<ordinateur>:8081/
   assets/… » quand Opus Dev est relié au serveur), ou `null`. */
function adresseServie() {
  try {
    const source = photoDemo(PHOTO_SERVIE);
    const r = source ? Image.resolveAssetSource(source) : null;
    return r && typeof r.uri === 'string' ? r.uri : null;
  } catch (e) {
    return null;
  }
}
/* La même origine, un autre chemin : celui que ce serveur ne connaît pas,
   ou celui du paquet de développement. */
function memeOrigine(servie, chemin) {
  const m = /^(https?:\/\/[^/?#]+)/.exec(servie || '');
  return m ? `${m[1]}${chemin}` : null;
}

/* Ce que garde un téléchargement de la boucle : son issue brute, sans
   l'adresse du fichier (effacé aussitôt). */
function issueGardee(t) {
  return t ? { ok: !!t.ok, octets: t.octets, erreur: t.erreur, raison: t.raison } : null;
}

/* LE TROISIÈME APPUI DE L'ESSAI F (MES-1) : le paquet de développement,
   téléchargé EN BOUCLE pendant que le propriétaire va à l'écran d'accueil de
   l'iPhone (30 s) puis revient. Chaque changement d'état d'Opus (`AppState` :
   `inactive`, `background`, `active`) est daté depuis le début — au moment où
   le JavaScript le reçoit, qui peut être APRÈS le retour quand l'iPhone a
   figé Opus. La boucle s'arrête au retour (un `active` après un départ), au
   premier refus, ou au bout de 90 s ou de 30 téléchargements. Le
   téléchargement MESURÉ est le premier qui finit après le départ : celui
   qui était en cours quand Opus a quitté l'écran (ou qui a commencé juste
   après, avant que l'iPhone ne le fige). Chaque fichier est effacé aussitôt.
   Sans départ, la ligne dit que la mesure n'est pas faite. */
async function telechargementsLongs(jeton, dossier, servie, T) {
  noter(jeton, { etape: 'long' });
  annoncer();
  const url = memeOrigine(servie, CHEMIN_DU_LONG);
  const debut = Date.now();
  const depuis = () => Date.now() - debut;
  const etats = [];
  let parti = false;
  let revenu = false;
  let abonnement = null;
  try {
    abonnement = AppState.addEventListener('change', (etat) => {
      etats.push({ etat: String(etat), a: depuis() });
      if (etat !== 'active') parti = true;
      else if (parti) revenu = true;
    });
  } catch (e) {
    abonnement = null;
  }
  const taches = [];
  try {
    for (let n = 1; n <= NOMBRE_MAX_DE_LONGS && !revenu && depuis() < DUREE_MAX_DES_LONGS; n += 1) {
      const commence = depuis();
      const t = await telecharger(url, dossier, remplir(T.nomTelechargementLong, { n }), { delai: DELAI_D_UN_LONG });
      taches.push({ commence, fini: depuis(), partiApres: parti, t: issueGardee(t) });
      if (!t || !t.ok) break;
      try { new File(t.uri).delete(); } catch (e) { /* effacé à l'essai suivant */ }
    }
  } finally {
    try { if (abonnement) abonnement.remove(); } catch (e) { /* rien */ }
  }
  const mesure = taches.find((x) => x.partiApres) || null;
  return {
    nombre: taches.length, duree: depuis(), etats,
    mesure: mesure ? { commence: mesure.commence, fini: mesure.fini, t: mesure.t } : null,
  };
}

/* L'ESSAI F : des téléchargements par `telecharger` (la fonction de 2c-4b),
   sans feuille, en trois appuis. Le premier fait les deux premiers (l'image
   servie, l'adresse inconnue) ; le second, après le passage en mode avion,
   refait le premier ; le troisième, revenu au Wi-Fi, fait la boucle longue
   pendant l'arrière-plan (MES-1). Les codes et messages des rejets sont
   gardés BRUTS. */
async function essaiTelechargements(jeton, T) {
  const dossier = dossierDUnEnvoi();
  if (!dossier) return { lettre: 'F', genre: 'preparation', erreur: null };
  const servie = adresseServie();
  const options = { delai: DELAI_D_UN_TELECHARGEMENT };
  if (!ETAT.phaseF) {
    const t1 = await telecharger(servie, dossier, remplir(T.nomTelechargement, { n: 1 }), options);
    const t2 = await telecharger(memeOrigine(servie, CHEMIN_INCONNU), dossier, remplir(T.nomTelechargement, { n: 2 }), options);
    ETAT.phaseF = { telechargements: [t1, t2] };
    return { lettre: 'F', genre: 'telechargements', telechargements: [t1, t2], adresse: servie, dossier, suivant: 'avion' };
  }
  if (ETAT.phaseF.telechargements.length === 2) {
    const t3 = await telecharger(servie, dossier, remplir(T.nomTelechargement, { n: 3 }), options);
    const telechargements = [...ETAT.phaseF.telechargements, t3];
    ETAT.phaseF = { telechargements };
    return { lettre: 'F', genre: 'telechargements', telechargements, adresse: servie, dossier, suivant: 'long' };
  }
  const telechargements = [...ETAT.phaseF.telechargements];
  const long = await telechargementsLongs(jeton, dossier, servie, T);
  ETAT.phaseF = null;
  return { lettre: 'F', genre: 'telechargements', telechargements, long, adresse: servie, dossier, suivant: null };
}

/**
 * LANCER UN ESSAI — sous le verrou : rend `false` sans rien faire si un essai
 * est déjà en cours, `true` sinon (une fois l'essai fini). Efface d'abord
 * les envois précédents (« à l'essai suivant », T13). Ne lève jamais.
 */
export async function lancerUnEssai(lettre) {
  if (ETAT.enCours || !LETTRES_DES_ESSAIS.includes(lettre)) return false;
  const T = textes();
  if (!T) return false;
  compteur += 1;
  const jeton = compteur;
  ETAT.enCours = { jeton, lettre, dossier: null, attendus: [], poids: 0 };
  ETAT.dernierJeton = jeton;
  annoncer();
  let resultat;
  try {
    effacerLesEnvois();
    if (lettre === 'F') resultat = await essaiTelechargements(jeton, T);
    else if (lettre === 'D' || lettre === 'E') resultat = await essaiPhotos(jeton, lettre, T);
    else resultat = await essaiInvente(jeton, lettre, T);
  } catch (e) {
    resultat = { lettre, genre: 'leve', erreur: e };
  }
  if (ETAT.dernierJeton === jeton) ETAT.dernier = Object.freeze({ ...resultat, lettre, jeton });
  if (ETAT.enCours && ETAT.enCours.jeton === jeton) ETAT.enCours = null;
  annoncer();
  return true;
}

/**
 * QUITTER LA SONDE (son démontage, c'est-à-dire la sortie de « Mes devis ») :
 * un essai encore en cours relâche le verrou, et le résultat dit que la
 * feuille n'avait pas rendu la main. Ne lève jamais.
 */
export function quitterLEssai() {
  const enCours = ETAT.enCours;
  if (!enCours) return;
  ETAT.enCours = null;
  if (ETAT.dernierJeton === enCours.jeton) {
    ETAT.dernier = Object.freeze({
      lettre: enCours.lettre, genre: 'abandonne', jeton: enCours.jeton,
      dossier: enCours.dossier, attendus: enCours.attendus, poids: enCours.poids,
    });
  }
  annoncer();
}

/** L'état de la sonde, en lecture : { enCours, dernier, phaseF }. */
export function etatDeLEssai() {
  return { enCours: ETAT.enCours, dernier: ETAT.dernier, phaseF: ETAT.phaseF };
}

/**
 * LES DEUX LIGNES D'ÉTAT (M7) : « Partage dans l'application » (la sonde
 * du module natif, qui ne charge rien) et « Paquet chargé » (le paquet
 * JavaScript, chargé une fois — jamais quand le module natif manque ; sinon
 * le message BRUT de ce qu'il a levé ; et quand Metro a attrapé ce qu'il a
 * levé — le `require` a rendu `undefined` —, la ligne renvoie à l'écran
 * rouge, sans jamais dire « s'est chargé » : CODE-1).
 */
export function lignesDEtat(T) {
  if (!partageDansLApplication()) return [T.partageNon, T.paquetPasEssaye];
  if (paquetCharge()) return [T.partageOui, T.paquetOui];
  if (paquetAttrapeParMetro()) return [T.partageOui, remplir(T.paquetNon, { erreur: T.paquetAttrape })];
  const e = erreurDuPaquet();
  return [T.partageOui, remplir(T.paquetNon, { erreur: e ? brut(e.message || String(e), T) : T.paquetSansOpen })];
}

/* Les états d'Opus pendant la boucle longue, datés, ou « aucun changement ». */
function ligneDesEtats(etats, T) {
  return etats.length ? etats.map((e) => remplir(T.etatA, { etat: e.etat, a: e.a })).join(', ') : T.etatsVides;
}

/* La ligne d'un téléchargement de l'essai F, brute. */
function issueDUnTelechargement(t, T) {
  if (t && t.ok) return remplir(T.telechargeOk, { octets: brut(t.octets, T) });
  const e = t ? t.erreur : null;
  return remplir(T.telechargeRefus, {
    code: brut(e && e.code, T), message: brut(e && e.message, T), raison: brut(t && t.raison, T),
  });
}

/* « Fichiers encore là : oui / non », RELU au moment de l'affichage. */
function ligneDesFichiers(r, T) {
  const attendus = Array.isArray(r.attendus) ? r.attendus : [];
  if (!r.dossier || attendus.length === 0) return null;
  const presents = nomsDans(r.dossier);
  const encore = attendus.every((nom) => presents.includes(nom));
  return remplir(encore ? T.fichiersOui : T.fichiersNon, { poids: brut(r.poids, T), nombre: attendus.length });
}

/**
 * LA LIGNE DU RÉSULTAT, brute : l'essai en cours (et l'aide si la feuille ne
 * rend pas la main), ou le dernier résultat — `success`, l'activité, le
 * code et le message d'une erreur, « fichiers encore là » relu maintenant,
 * le poids envoyé ; pour F, les téléchargements, et, au troisième appui, la
 * boucle longue (combien, les états d'Opus, le téléchargement mesuré).
 */
export function lignesDuResultat(T) {
  if (ETAT.enCours) {
    const e = ETAT.enCours;
    const aide = e.lettre !== 'F' ? T.aideEnCours : (e.etape === 'long' ? T.aideLong : T.aideTelechargement);
    return [remplir(T.enCours, { lettre: e.lettre }), aide];
  }
  const r = ETAT.dernier;
  if (!r) return [];
  const lettre = r.lettre;
  const lignes = [];
  if (r.genre === 'termine' || r.genre === 'ferme') {
    lignes.push(remplir(r.genre === 'termine' ? T.resultatTermine : T.resultatFerme, {
      lettre, activite: r.activite ? r.activite : T.activiteVide,
    }));
  } else if (r.genre === 'erreur') {
    lignes.push(r.erreur
      ? remplir(T.resultatErreur, { lettre, code: brut(r.erreur.code, T), message: brut(r.erreur.message || String(r.erreur), T) })
      : remplir(T.resultatErreurNulle, { lettre }));
  } else if (r.genre === 'fichiers_absents') {
    lignes.push(remplir(T.resultatFichiersAbsents, { lettre }));
  } else if (r.genre === 'abandonne') {
    lignes.push(remplir(T.abandonne, { lettre }));
  } else if (r.genre === 'photos_refusees') {
    lignes.push(remplir(T.resultatPhotosRefusees, { lettre }));
  } else if (r.genre === 'aucune_photo') {
    lignes.push(remplir(T.resultatAucunePhoto, { lettre }));
  } else if (r.genre === 'preparation') {
    lignes.push(remplir(T.resultatPreparation, { lettre, message: brut(r.erreur && (r.erreur.message || String(r.erreur)), T) }));
  } else if (r.genre === 'telechargements') {
    const gabarits = [T.telechargementServi, T.telechargementInconnu, T.telechargementAvion];
    lignes.push(remplir(T.adresseServie, { adresse: brut(r.adresse, T) }));
    r.telechargements.forEach((t, i) => lignes.push(remplir(gabarits[i], { issue: issueDUnTelechargement(t, T) })));
    if (r.long) {
      lignes.push(remplir(T.longTaches, { nombre: r.long.nombre, duree: r.long.duree }));
      lignes.push(remplir(T.longEtats, { etats: ligneDesEtats(r.long.etats, T) }));
      lignes.push(r.long.mesure
        ? remplir(T.longMesure, { debut: r.long.mesure.commence, fin: r.long.mesure.fini, issue: issueDUnTelechargement(r.long.mesure.t, T) })
        : T.longSansArrierePlan);
    }
    if (r.suivant === 'avion') lignes.push(T.attendreAvion);
    if (r.suivant === 'long') lignes.push(T.attendreLong);
  } else {
    lignes.push(remplir(T.resultatLeve, { lettre, message: brut(r.erreur && (r.erreur.message || String(r.erreur)), T) }));
  }
  if (r.genre === 'telechargements') {
    const attendus = r.telechargements.filter((t) => t && t.ok).map((t) => decodeURIComponent(String(t.uri).split('/').pop()));
    const ligne = ligneDesFichiers({ ...r, attendus, poids: r.telechargements.reduce((n, t) => n + (t && t.ok && t.octets ? t.octets : 0), 0) }, T);
    if (ligne) lignes.push(ligne);
  } else {
    const ligne = ligneDesFichiers(r, T);
    if (ligne) lignes.push(ligne);
  }
  if (lettre === 'E' && typeof r.poids === 'number' && r.poids > 0 && r.poids < VINGT_MO) {
    lignes.push(remplir(T.moinsDeVingtMo, { poids: r.poids }));
  }
  if (lettre === 'C' && (r.genre === 'termine' || r.genre === 'ferme')) lignes.push(T.apresC);
  return lignes;
}

/**
 * LA SONDE À L'ÉCRAN, sous les exemples de « Mes devis » : son titre, les
 * deux lignes d'état, les six essais (désactivés pendant un essai), la
 * ligne du résultat (sélectionnable : on la recopie). Son démontage — la
 * sortie de « Mes devis » — relâche le verrou (`quitterLEssai`).
 */
export function EssaiDuPartage() {
  const [, setTic] = React.useState(0);
  React.useEffect(() => {
    const surChangement = () => setTic((n) => n + 1);
    abonnes.add(surChangement);
    return () => {
      abonnes.delete(surChangement);
      quitterLEssai();
    };
  }, []);
  const T = textes();
  if (!T) return null;
  const occupe = !!ETAT.enCours;
  return React.createElement(
    View,
    { style: s.bloc },
    React.createElement(Text, { style: s.titre }, T.sondeTitre),
    ...lignesDEtat(T).map((ligne) => React.createElement(Text, { key: ligne, style: s.ligne, selectable: true }, ligne)),
    ...LETTRES_DES_ESSAIS.map((lettre) => React.createElement(BtnOutline, {
      key: lettre,
      label: T[`essai${lettre}`],
      disabled: occupe,
      onPress: () => { lancerUnEssai(lettre); },
    })),
    ...lignesDuResultat(T).map((ligne, i) => React.createElement(
      Text,
      { key: `${i}-${ligne}`, style: s.resultat, selectable: true },
      ligne,
    )),
  );
}

const s = StyleSheet.create({
  bloc: { gap: S.sm },
  titre: { fontFamily: F.inter, fontSize: TAILLES.petit, color: C.muted, lineHeight: interligne(TAILLES.petit) },
  ligne: { fontFamily: F.inter, fontSize: TAILLES.petit, color: C.ink, lineHeight: interligne(TAILLES.petit) },
  resultat: { fontFamily: F.inter, fontSize: TAILLES.petit, color: C.ink, lineHeight: interligne(TAILLES.petit) },
});
