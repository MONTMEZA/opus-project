/**
 * Accès à l'appareil photo, à la galerie et aux fichiers.
 *
 * Ces fonctions ne renvoient que l'adresse LOCALE du fichier sur le
 * téléphone. L'envoi vers Supabase Storage se fait ensuite (voir
 * lib/storage.js) : c'est lui qui rend le média visible par les autres.
 */
import { Platform } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import * as DocumentPicker from 'expo-document-picker';
import { File, FileMode, Paths } from 'expo-file-system';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';
import {
  signatureDuLogo, enTeteDuFichier, planDePreparation, suiteDuPlan, phraseDuRefus,
  TYPES_DE_LOGO, CIBLE_DU_LOGO_OCTETS, AVANT_DECODAGE,
} from './logo';

/**
 * Limite par fichier. Supabase plafonne aussi côté projet (50 Mo par défaut) :
 * on reste en dessous pour que le refus vienne d'ici, avec une phrase claire,
 * plutôt que du serveur avec un code d'erreur.
 */
export const TAILLE_MAX_MO = 45;

/**
 * Un clip court, et filmé en qualité moyenne.
 *
 * Ce n'est pas de l'avarice : trente secondes filmées en 4K pèsent plus de
 * 100 Mo, ne passent pas, et mettent une minute à se charger chez celui qui
 * regarde. Vingt secondes en 720p pèsent une dizaine de mégaoctets et
 * démarrent tout de suite. Sur un chantier, c'est la seule version qui sert.
 */
export const DUREE_CLIP_MAX = 20;
export const CLIPS_MAX = 6;

/**
 * Combien de photos dans une même publication.
 *
 * Un chantier ne se montre pas en une image : le carrelage, la douche, la
 * robinetterie, les joints. Six, c'est assez pour raconter un chantier et
 * assez peu pour que personne n'abandonne au milieu du carrousel.
 */
export const PHOTOS_MAX = 6;

/** Qualité de capture vidéo : moyenne, volontairement (voir ci-dessus). */
const QUALITE_VIDEO = ImagePicker.UIImagePickerControllerQualityType
  ? ImagePicker.UIImagePickerControllerQualityType.Medium
  : undefined;

/** Formats de découpe selon l'usage. */
const RATIOS = {
  avatar: [1, 1],
  banniere: [3, 1],
  photo: [4, 3],
};

/**
 * LA LARGEUR MAXIMALE DE CHAQUE IMAGE, SELON CE QU'ELLE SERT À MONTRER.
 *
 * POURQUOI CE RÉGLAGE EXISTE
 * --------------------------
 * `expo-image-picker` était réglé sur `quality: 0.8` mais SANS aucune limite
 * de dimension : une photo d'iPhone arrivait telle quelle, 3 à 4 Mo. Une
 * publication de six photos, c'était une vingtaine de mégaoctets — à
 * l'envoi, sur le forfait de l'artisan, et de nouveau à CHAQUE fois que
 * quelqu'un la regardait.
 *
 * 1600 px de large, c'est déjà plus que ce que montre un téléphone (un
 * iPhone affiche environ 1200 px de large en pixels réels sur toute la
 * largeur de l'écran). Au-delà, on paie des pixels que personne ne voit.
 *
 * Un avatar de 40 px affiché n'a aucun besoin de 4000 px : 512 suffisent
 * largement, y compris sur la grande photo du profil.
 */
const LARGEUR_MAX = {
  photo: 1600,
  banniere: 1600,
  avatar: 512,
};

/** En dessous, on ne touche à rien : recompresser une petite image l'abîme. */
const POIDS_PLANCHER = 200 * 1024;

/**
 * Réduit une image avant l'envoi, et renvoie sa nouvelle adresse locale.
 *
 * Deux garde-fous :
 *   - on ne fait RIEN si le fichier est déjà petit. Repasser une image de
 *     80 Ko dans un compresseur la dégrade sans rien gagner ;
 *   - en cas d'échec, on renvoie l'image d'origine plutôt que de faire
 *     échouer la publication. Une photo lourde vaut mieux que pas de photo.
 *
 * `resize` avec la seule largeur conserve les proportions : on ne déforme
 * jamais, et on ne recadre pas — le recadrage, c'est le rôle de
 * `allowsEditing`, quand l'utilisateur le décide.
 */
export async function reduireImage(uri, usage = 'photo') {
  if (!uri) return uri;
  const largeur = LARGEUR_MAX[usage] || LARGEUR_MAX.photo;

  try {
    const avant = await poidsDe(uri);
    if (avant !== null && avant < POIDS_PLANCHER) return uri;

    /* L'API contextuelle d'expo-image-manipulator : on enchaîne les
       transformations, `renderAsync` attend qu'elles soient faites, et
       `saveAsync` écrit le résultat dans le cache. `resize` avec la seule
       largeur conserve les proportions. */
    const rendu = await ImageManipulator.manipulate(uri)
      .resize({ width: largeur })
      .renderAsync();
    const image = await rendu.saveAsync({ compress: 0.75, format: SaveFormat.JPEG });
    return image.uri || uri;
  } catch (e) {
    /* On le dit dans les journaux — c'est ce qui permettra de comprendre si
       un jour les envois redeviennent lourds — mais on ne bloque pas. */
    console.warn('Réduction de l’image impossible, envoi tel quel :', e);
    return uri;
  }
}

/**
 * Le poids d'un fichier local, ou null si on ne peut pas le savoir.
 *
 * `getInfoAsync` n'existe plus dans expo-file-system : depuis le SDK 54,
 * c'est la classe `File` qui porte la taille. Même usage que dans
 * lib/storage.js.
 */
export async function poidsDe(uri) {
  try {
    const taille = new File(uri).size;
    return typeof taille === 'number' ? taille : null;
  } catch {
    return null;
  }
}

async function autorisation(camera) {
  const demande = camera
    ? ImagePicker.requestCameraPermissionsAsync
    : ImagePicker.requestMediaLibraryPermissionsAsync;
  const { granted } = await demande();
  return granted;
}

/**
 * Ouvre l'appareil photo ou la galerie et renvoie l'adresse locale de l'image
 * choisie, ou null si l'utilisateur annule ou refuse l'autorisation.
 */
export async function choisirImage({ camera = false, usage = 'photo' } = {}) {
  if (!(await autorisation(camera))) {
    throw new Error(camera
      ? "Accès à l'appareil photo refusé. Autorisez-le dans les réglages du téléphone."
      : 'Accès aux photos refusé. Autorisez-le dans les réglages du téléphone.');
  }

  const options = {
    mediaTypes: ['images'],
    allowsEditing: true,
    aspect: RATIOS[usage] || RATIOS.photo,
    quality: 0.8,
  };

  const res = camera
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);

  if (res.canceled || !res.assets || res.assets.length === 0) return null;
  return reduireImage(res.assets[0].uri, usage);
}

/** Une vidéo, filmée ou prise dans la galerie. Renvoie l'asset complet. */
export async function choisirVideo({ camera = false, dureeMax = 60 } = {}) {
  if (!(await autorisation(camera))) {
    throw new Error('Accès refusé. Autorisez-le dans les réglages du téléphone.');
  }

  const options = {
    mediaTypes: ['videos'],
    allowsEditing: true,
    videoMaxDuration: dureeMax,
    videoQuality: QUALITE_VIDEO,
    quality: 0.7,
  };

  const res = camera
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);

  if (res.canceled || !res.assets || res.assets.length === 0) return null;
  return res.assets[0];
}

/**
 * Plusieurs photos d'un coup, pour une publication à faire défiler.
 *
 * ATTENTION à un détail qui surprend : avec `allowsMultipleSelection`, le
 * recadrage (`allowsEditing`) est IGNORÉ par le système, sur iPhone comme sur
 * Android. Les photos gardent donc leur cadrage d'origine — ce qui tombe
 * bien ici : c'est le carrousel qui impose un cadre commun à l'affichage, et
 * recadrer six photos à la main serait une corvée.
 */
export async function choisirPhotos({ restants = PHOTOS_MAX } = {}) {
  if (!(await autorisation(false))) {
    throw new Error('Accès aux photos refusé. Autorisez-le dans les réglages du téléphone.');
  }

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: Math.max(1, restants),
    quality: 0.8,
  });

  if (res.canceled || !res.assets) return [];
  /* En série : six réductions en parallèle saturent la mémoire d'un
     téléphone d'entrée de gamme, et l'application se ferme sans rien dire. */
  const reduites = [];
  for (const a of res.assets) reduites.push(await reduireImage(a.uri, 'photo'));
  return reduites;
}

/**
 * Plusieurs clips d'un coup, pour un montage. La galerie permet la sélection
 * multiple ; l'appareil photo, non — on filme un clip à la fois.
 */
export async function choisirClips({ restants = CLIPS_MAX } = {}) {
  if (!(await autorisation(false))) {
    throw new Error('Accès aux vidéos refusé. Autorisez-le dans les réglages du téléphone.');
  }

  const res = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['videos'],
    allowsMultipleSelection: true,
    selectionLimit: Math.max(1, restants),
    videoMaxDuration: DUREE_CLIP_MAX,
    videoQuality: QUALITE_VIDEO,
    quality: 0.7,
  });

  if (res.canceled || !res.assets) return [];
  return res.assets.map((a) => ({
    uri: a.uri,
    duree: a.duration ? Math.round(a.duration / 1000) : null,
    taille: a.fileSize || null,
  }));
}

/**
 * Bande-son du montage, prise dans les fichiers du téléphone.
 *
 * Pas de bibliothèque de musiques intégrée : il faudrait des morceaux sous
 * licence, ce qui est une décision d'entreprise, pas un détail technique.
 * L'artisan apporte donc sa musique — et reste responsable de ses droits.
 */
export async function choisirMusique() {
  const res = await DocumentPicker.getDocumentAsync({
    type: 'audio/*',
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (res.canceled || !res.assets || res.assets.length === 0) return null;
  const a = res.assets[0];
  return { uri: a.uri, nom: a.name, taille: a.size };
}

/**
 * Choix d'un justificatif : PDF ou photo du document.
 * Un Kbis est souvent un PDF téléchargé, une attestation d'assurance souvent
 * une photo — on accepte les deux.
 */
export async function choisirDocument() {
  const res = await DocumentPicker.getDocumentAsync({
    type: ['application/pdf', 'image/*'],
    copyToCacheDirectory: true,
    multiple: false,
  });
  if (res.canceled || !res.assets || res.assets.length === 0) return null;
  const a = res.assets[0];
  return { uri: a.uri, nom: a.name, taille: a.size, type: a.mimeType };
}

/**
 * UNE PIÈCE JOINTE, DEPUIS LÀ OÙ ELLE SE TROUVE VRAIMENT.
 *
 * LE DÉFAUT SIGNALÉ PAR LE PROPRIÉTAIRE, le 04/10/2026
 * ----------------------------------------------------
 * « Le bouton ouvre directement les fichiers sur le téléphone ; il faudrait
 * qu'on puisse choisir, si par exemple ce qu'on veut envoyer est une
 * photo. »
 *
 * Il a raison, et c'est une erreur de ma part : sur iPhone, l'application
 * **Fichiers** ne montre PAS la photothèque. Ce sont deux mondes séparés.
 * Un `type: ['image/*']` passé au sélecteur de documents n'y change rien —
 * il filtre ce qu'on voit dans Fichiers, il n'ouvre pas les Photos.
 *
 * Et sur un chantier, c'est le cas le PLUS fréquent : on photographie une
 * fissure, un compteur, un support avant de couler. Le devis en PDF vient
 * après.
 *
 * TROIS PORTES, ET CHACUNE A SA RAISON
 * ------------------------------------
 *   - `photos`   : la photothèque — la fissure prise ce matin ;
 *   - `camera`   : l'appareil photo — on est devant, on ne range pas
 *                  d'abord dans la photothèque pour ressortir aussitôt ;
 *   - `fichiers` : l'application Fichiers — le devis, le plan, le PDF.
 *
 * TROIS CHOSES À NE PAS REDÉCOUVRIR
 * ---------------------------------
 *   1. **Aucun recadrage.** `choisirImage()` impose `allowsEditing` avec un
 *      rapport fixe, parce qu'une photo de publication entre dans un cadre.
 *      Une pièce jointe, non : recadrer en 16:10 la photo d'une fissure
 *      verticale en couperait la moitié. Ici, on ne touche pas au cadrage ;
 *   2. **le nom rendu par la photothèque peut être vide.** On en fabrique
 *      un lisible et daté — « photo-2026-10-04-1530.jpg ». Sans ça, la
 *      bulle afficherait « Pièce jointe » et deux photos du même chantier
 *      deviendraient indiscernables ;
 *   3. **la forme rendue est la MÊME dans les trois cas**
 *      (`{ uri, nom, taille, type }`), pour que l'écran n'ait pas à savoir
 *      d'où vient le fichier.
 */
export const SOURCES_PIECE = [
  { cle: 'photos', label: 'Photothèque', aide: 'Une photo déjà prise' },
  { cle: 'camera', label: 'Appareil photo', aide: 'Photographier maintenant' },
  { cle: 'fichiers', label: 'Fichiers', aide: 'Un devis, un plan, un PDF' },
];

/** Deux chiffres, pour que la date se lise et se trie. */
const deux = (n) => String(n).padStart(2, '0');

function nomDatePour(type) {
  const d = new Date();
  const ext = (type || '').includes('png') ? 'png' : 'jpg';
  return `photo-${d.getFullYear()}-${deux(d.getMonth() + 1)}-${deux(d.getDate())}`
    + `-${deux(d.getHours())}${deux(d.getMinutes())}.${ext}`;
}

export async function choisirPieceJointe(depuis = 'fichiers') {
  if (depuis === 'fichiers') return choisirDocument();

  const camera = depuis === 'camera';
  if (!(await autorisation(camera))) {
    throw new Error(camera
      ? 'Accès à l’appareil photo refusé. Autorisez-le dans les réglages du téléphone.'
      : 'Accès aux photos refusé. Autorisez-le dans les réglages du téléphone.');
  }

  /* PAS de `allowsEditing` : voir le point 1 ci-dessus. */
  const options = { mediaTypes: ['images'], quality: 0.8 };
  const res = camera
    ? await ImagePicker.launchCameraAsync(options)
    : await ImagePicker.launchImageLibraryAsync(options);

  if (res.canceled || !res.assets || res.assets.length === 0) return null;
  const a = res.assets[0];
  const type = a.mimeType || 'image/jpeg';
  return {
    uri: a.uri,
    nom: a.fileName || nomDatePour(type),
    taille: a.fileSize ?? (await poidsDe(a.uri)),
    type,
  };
}

/* ==================================================================== */
/*  LE LOGO DE L'ENTREPRISE (M2, étape 4 ; cahier §4.2)                  */
/* ==================================================================== */

/**
 * LES DEUX PORTES D'UN LOGO — la Photothèque et Fichiers, JAMAIS l'Appareil
 * photo (décision du propriétaire du 01/12/2026 : un logo est une image
 * qu'on a déjà, pas une photo qu'on prend). L'écran les lit ici, et leurs
 * libellés dans `TEXTES_DE_LA_PRESENTATION` (emetteur.js).
 */
export const SOURCES_DU_LOGO = Object.freeze(['photos', 'fichiers']);

/**
 * CHOISIR UN LOGO. Aucune fonction existante ne convenait (cahier §4.2) :
 * `choisirImage` recadre (en carré sur l'iPhone), `reduireImage` passe tout
 * en JPEG et perdrait la transparence d'un PNG.
 *   - `photos` : la photothèque, `quality: 1` et SANS `allowsEditing` — elle
 *     rend les octets bruts, EXIF et position GPS compris : d'où le redessin
 *     TOUJOURS, plus bas ;
 *   - `fichiers` : le sélecteur de documents, qui ACCEPTE le PDF exprès —
 *     grisé, l'artisan ne comprendrait pas pourquoi ; choisi, il reçoit la
 *     phrase qui explique (R1).
 * Rend `{ uri, largeur, hauteur, taille }` (largeur et hauteur : celles que
 * donne la photothèque, `null` depuis Fichiers), ou `null` (annulé).
 */
export async function choisirLogo(depuis) {
  if (!SOURCES_DU_LOGO.includes(depuis)) throw new Error(`choisirLogo : source inconnue (${String(depuis)})`);
  if (depuis === 'fichiers') {
    const res = await DocumentPicker.getDocumentAsync({
      type: ['image/*', 'application/pdf'],
      copyToCacheDirectory: true,
      multiple: false,
    });
    if (res.canceled || !res.assets || res.assets.length === 0) return null;
    const a = res.assets[0];
    return { uri: a.uri, largeur: null, hauteur: null, taille: Number.isFinite(a.size) ? a.size : null };
  }
  if (!(await autorisation(false))) {
    throw new Error('Accès aux photos refusé. Autorisez-le dans les réglages du téléphone.');
  }
  const res = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 1 });
  if (res.canceled || !res.assets || res.assets.length === 0) return null;
  const a = res.assets[0];
  const dim = (n) => (Number.isInteger(n) && n > 0 ? n : null);
  return {
    uri: a.uri,
    largeur: dim(a.width),
    hauteur: dim(a.height),
    taille: Number.isFinite(a.fileSize) ? a.fileSize : null,
  };
}

/* Ce qu'on lit du début d'un fichier pour décider : 1 Mio au plus. La
   SIGNATURE ne regarde que les 512 premiers octets ; l'EN-TÊTE d'un JPEG,
   lui, se trouve après son bloc EXIF, qui peut peser plusieurs dizaines de
   kilo-octets (écart au cahier, qui lisait 512 octets : un JPEG d'iPhone y
   aurait été refusé, faute d'atteindre sa taille). */
const DEBUT_LU = 1048576;

/** LE DÉBUT ET LA TAILLE D'UN FICHIER LOCAL, sans le décoder :
 *  `{ octets, taille }`. Sur le téléphone, une lecture bornée
 *  (`open(FileMode.ReadOnly)`, `readBytes`, `close`) ; au navigateur, le
 *  `Blob` de l'adresse, découpé. */
async function debutDuFichier(uri) {
  if (Platform.OS === 'web') {
    const blob = await (await fetch(uri)).blob();
    const octets = new Uint8Array(await blob.slice(0, DEBUT_LU).arrayBuffer());
    return { octets, taille: blob.size };
  }
  const fichier = new File(uri);
  const taille = typeof fichier.size === 'number' ? fichier.size : null;
  const lecteur = fichier.open(FileMode.ReadOnly);
  try {
    const n = taille == null ? DEBUT_LU : Math.min(taille, DEBUT_LU);
    return { octets: lecteur.readBytes(n), taille };
  } finally {
    lecteur.close();
  }
}

/** Le poids d'un fichier produit, ou `null`. */
async function poidsDuFichier(uri) {
  if (Platform.OS === 'web') {
    try { return (await (await fetch(uri)).blob()).size; } catch { return null; }
  }
  return poidsDe(uri);
}

/**
 * EFFACER UNE COPIE dont on n'a plus besoin (cahier §4.2, étape 6) : la
 * copie du sélecteur, une sortie abandonnée du manipulateur, une image
 * préparée qu'on ne garde pas. Sur le téléphone, SEULEMENT un fichier du
 * CACHE de l'application (`Paths.cache`) : jamais un fichier de l'artisan
 * ailleurs. Au navigateur, l'adresse `blob:` est libérée. Un échec n'est pas
 * une panne : le système vide son cache de lui-même.
 */
export function effacerCopie(uri) {
  if (!uri || typeof uri !== 'string') return;
  try {
    if (Platform.OS === 'web') {
      if (uri.startsWith('blob:') && typeof URL !== 'undefined' && URL.revokeObjectURL) URL.revokeObjectURL(uri);
      return;
    }
    const cache = Paths.cache && Paths.cache.uri;
    if (!cache || !uri.startsWith(cache)) return;
    const f = new File(uri);
    if (f.exists) f.delete();
  } catch {
    /* rien : voir ci-dessus */
  }
}

/* UN REDESSIN : le manipulateur décode l'image (orientation EXIF
   appliquée), la réduit si `cote` le demande — par son GRAND côté, jamais
   agrandie —, et enregistre la SORTIE, PNG (transparence gardée) ou JPEG. */
async function redessiner(uri, { format, compression, cote, largeur, hauteur }) {
  let contexte = ImageManipulator.manipulate(uri);
  if (cote != null && largeur != null && hauteur != null && Math.max(largeur, hauteur) > cote) {
    contexte = contexte.resize(largeur >= hauteur ? { width: cote } : { height: cote });
  }
  const rendu = await contexte.renderAsync();
  const sortie = await rendu.saveAsync({
    format: format === 'png' ? SaveFormat.PNG : SaveFormat.JPEG,
    compress: compression,
  });
  return { uri: sortie.uri, largeur: sortie.width || rendu.width || null, hauteur: sortie.height || rendu.height || null };
}

/* …et L'ORIENTATION. Les dimensions de l'en-tête sont celles d'AVANT
   l'orientation EXIF, que le manipulateur applique : une photo tournée,
   réduite par le côté qui était le plus grand, garderait un grand côté
   RÉEL au-delà de `cote`. Un second redessin, par le bon côté, depuis la
   première sortie (petite) — qui est alors effacée. */
async function redessinerAuCote(uri, options) {
  const rendu = await redessiner(uri, options);
  const { cote } = options;
  if (cote == null || !rendu.largeur || !rendu.hauteur || Math.max(rendu.largeur, rendu.hauteur) <= cote) return rendu;
  const juste = await redessiner(rendu.uri, { ...options, largeur: rendu.largeur, hauteur: rendu.hauteur });
  effacerCopie(rendu.uri);
  return juste;
}

/**
 * PRÉPARER UN LOGO CHOISI (cahier §4.2) — ce fichier EXÉCUTE le plan de
 * `planDePreparation` (logo.js) et ne décide RIEN lui-même :
 *   1. LIRE LE DÉBUT du fichier et sa taille, AVANT tout décodage — devant
 *      un PDF, le manipulateur lèverait une erreur de « permission » qui
 *      trompe, et il charge le fichier ENTIER avant de regarder ses pixels ;
 *   2. LE PLAN : la signature, l'en-tête, la borne de taille (S107) ;
 *   3. REDESSINER, TOUJOURS — même quand le côté ne change pas (PT-17) :
 *      c'est la SORTIE, et elle seule, qui est envoyée ; l'EXIF et la
 *      position GPS d'une photo ne partent jamais (S106) ;
 *   4. LE POIDS : au-delà de la cible, le second passage du plan ; encore
 *      trop lourd, R4 ;
 *   5. VÉRIFIER LA SORTIE : sa signature et sa taille relues ;
 *   6. EFFACER la copie du sélecteur et les sorties abandonnées.
 * → `{ ok: true, uri, type, format, largeur, hauteur, octets, petit,
 *   original: { largeur, hauteur } }` ou `{ ok: false, phrase }`.
 */
export async function preparerLogo(choisi) {
  if (!choisi || !choisi.uri) return { ok: false, phrase: phraseDuRefus({ refus: 'R3' }) };
  const abandonnees = [];
  const finir = (resultat) => {
    abandonnees.forEach(effacerCopie);
    effacerCopie(choisi.uri);
    return resultat;
  };
  const refus = (plan) => finir({ ok: false, phrase: phraseDuRefus(plan) });

  /* 1. Le début, et la taille. */
  let debut;
  try {
    debut = await debutDuFichier(choisi.uri);
  } catch {
    return refus({ refus: 'R3' });
  }
  const octetsDuFichier = Number.isFinite(debut.taille) ? debut.taille : (Number.isFinite(choisi.taille) ? choisi.taille : null);

  /* 2. Le plan, avant tout décodage. Les dimensions d'un PNG ou d'un JPEG se
     lisent dans SON en-tête ; celles qu'a données la photothèque ne servent
     qu'à un autre format (un HEIC), dont l'en-tête ne se lit pas ici. */
  const signature = signatureDuLogo(debut.octets.subarray ? debut.octets.subarray(0, 512) : debut.octets);
  const lues = enTeteDuFichier(debut.octets);
  const pngOuJpeg = signature === 'png' || signature === 'jpeg';
  const largeur = lues ? lues.largeur : (pngOuJpeg ? null : choisi.largeur || null);
  const hauteur = lues ? lues.hauteur : (pngOuJpeg ? null : choisi.hauteur || null);
  let plan = planDePreparation({ signature, largeur, hauteur, octetsDuFichier });
  /* Un refus pour le POIDS dit le poids, jamais des pixels qu'on n'a pas
     jugés (R4 bis a deux formes, `phraseDuRefus`). */
  const parLePoids = Number.isFinite(octetsDuFichier) && octetsDuFichier > AVANT_DECODAGE.octets;
  if (!plan.ok) return refus({ ...plan, largeur: parLePoids ? null : largeur, hauteur: parLePoids ? null : hauteur });

  /* 3. Le redessin. Un format d'en-tête illisible (un HEIC venu de Fichiers)
     se redessine d'abord sans réduire, se MESURE, et le plan se refait avec
     ses dimensions. */
  let original = { largeur, hauteur };
  let rendu;
  try {
    if (plan.mesurer) {
      const mesure = await redessiner(choisi.uri, { format: plan.format, compression: plan.compression, cote: null });
      original = { largeur: mesure.largeur, hauteur: mesure.hauteur };
      plan = planDePreparation({
        signature, largeur: mesure.largeur, hauteur: mesure.hauteur, octetsDuFichier,
      });
      if (!plan.ok) { abandonnees.push(mesure.uri); return refus({ ...plan, ...original }); }
      if (plan.cote != null && Math.max(mesure.largeur, mesure.hauteur) > plan.cote) {
        abandonnees.push(mesure.uri);
        rendu = await redessinerAuCote(mesure.uri, { ...plan, ...original });
      } else {
        rendu = mesure;
      }
    } else {
      rendu = await redessinerAuCote(choisi.uri, { ...plan, ...original });
    }

    /* 4. Le poids : le second passage repart de l'ORIGINAL. */
    let octets = await poidsDuFichier(rendu.uri);
    let suite = suiteDuPlan(plan, { passage: 1, octets });
    if (suite.repasser) {
      abandonnees.push(rendu.uri);
      rendu = await redessinerAuCote(choisi.uri, { ...plan, cote: suite.repasser.cote, ...original });
      octets = await poidsDuFichier(rendu.uri);
      suite = suiteDuPlan(plan, { passage: 2, octets });
    }
    if (!suite.garder) { abandonnees.push(rendu.uri); return refus({ refus: suite.refus || 'R4' }); }

    /* 5. La sortie, relue : sa signature est celle qu'on a demandée, et sa
       taille se lit. */
    const relu = await debutDuFichier(rendu.uri);
    const sortieLue = enTeteDuFichier(relu.octets);
    if (signatureDuLogo(relu.octets.subarray ? relu.octets.subarray(0, 512) : relu.octets) !== plan.format || !sortieLue
      || !(octets <= CIBLE_DU_LOGO_OCTETS)) {
      abandonnees.push(rendu.uri);
      return refus({ refus: 'R3' });
    }
    return finir({
      ok: true,
      uri: rendu.uri,
      type: TYPES_DE_LOGO[plan.format],
      format: plan.format,
      largeur: sortieLue.largeur,
      hauteur: sortieLue.hauteur,
      octets,
      petit: plan.petit === true,
      original,
    });
  } catch {
    if (rendu && rendu.uri) abandonnees.push(rendu.uri);
    return refus({ refus: 'R3' });
  }
}
