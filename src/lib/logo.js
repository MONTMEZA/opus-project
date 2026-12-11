/**
 * LE LOGO DE L'ENTREPRISE, CE QUI SE DÉCIDE SANS TÉLÉPHONE (étape « modèles
 * et logo », M2, cahier §3.3 — décisions du propriétaire du 01/12/2026 :
 * le logo en PNG ou en JPEG, depuis la Photothèque ou Fichiers, rangé dans
 * un espace PRIVÉ ; et du 02/12/2026 : une seule fois, en haut de la
 * première page, jamais agrandi).
 *
 * POURQUOI UN FICHIER À PART, QUI N'IMPORTE RIEN. Ce qui DÉCIDE vit dans un
 * fichier que `node` fait tourner (la leçon de `cloudinary-adresses.js`) :
 * reconnaître un fichier par ses premiers octets, lire la taille d'une image
 * dans son en-tête, dire si un logo rangé peut s'imprimer, et le PLAN de ce
 * que le téléphone fera d'une image choisie. `media.js`, qui importe des
 * modules natifs, n'exécutera que les ordres de ce plan (étape 4) :
 * `verifier-apercu` (A.7) fait tourner chaque fonction d'ici sur des octets
 * écrits en LITTÉRAUX (`scripts/donnees/logos-essai.mjs`).
 *
 * RIEN N'Y DÉCODE UNE IMAGE ENTIÈRE. Un logo rangé peut peser 2 Mio, soit
 * 2,8 millions de caractères de base64 : sous Hermes (l'iPhone), ni
 * expression régulière sur une telle chaîne, ni décodage entier (cahier
 * PT-12). La FORME du base64 se vérifie par une boucle sur `charCodeAt` ; le
 * nombre d'octets se compte depuis la LONGUEUR et le remplissage ; et seuls
 * les octets dont l'en-tête a besoin sont décodés, à la demande
 * (`octetsDuBase64`), par leur position — un JPEG se parcourt de segment en
 * segment par leur longueur, sans lire ce qu'ils contiennent.
 *
 * LES NOMBRES, écrits UNE fois ici, sont des PROPOSITIONS à confirmer sur
 * l'iPhone (cahier §3.3) — sauf la limite de l'espace, `LIMITE_DU_LOGO_OCTETS`,
 * qui est celle de `schema.sql` (section 54 : `file_size_limit`), et que
 * `verifier-apercu` compare à la base.
 *
 * CE FICHIER N'IMPORTE RIEN, et `node` le fait tourner (A.6 le range parmi
 * les fichiers « purs » : ni horloge, ni langue, ni arrondi flottant).
 */

/** La limite de l'espace `logos` (`schema.sql`, section 54) : un logo rangé
 *  ne pèse jamais plus. La page et `faitsDuLogo` acceptent JUSQU'À elle : un
 *  fichier rangé doit pouvoir s'imprimer. */
export const LIMITE_DU_LOGO_OCTETS = 2097152;
/** Ce que vise la préparation sur le téléphone (1 Mio) : l'artisan
 *  rencontre la phrase d'Opus avant le refus du serveur. */
export const CIBLE_DU_LOGO_OCTETS = 1048576;
/** Le grand côté visé à la préparation, puis au second passage. */
export const COTE_DU_LOGO = 1200;
export const COTE_DU_SECOND_PASSAGE = 800;
/** Sous ce grand côté (de l'ORIGINAL), un logo est « petit » : imprimé, il
 *  risque d'être flou (300 px sur 64 mm font environ 119 points par pouce,
 *  cahier PT-13). */
export const COTE_D_UN_PETIT_LOGO = 600;
/** Ce qu'un logo RANGÉ peut avoir de pixels pour s'imprimer : l'espace borne
 *  des octets, pas des pixels, et un WebKit qui meurt sur une image géante
 *  laisse `expo-print` sans réponse. */
export const PIXELS_DU_LOGO = Object.freeze({ cote: 4000, total: 8000000 });
/** Ce qu'une image CHOISIE peut avoir AVANT tout décodage (cahier PT-3) : le
 *  manipulateur d'images du téléphone décode l'image entière avant de
 *  regarder ses pixels. */
export const AVANT_DECODAGE = Object.freeze({ octets: 31457280, cote: 12000, total: 60000000 });
/** La compression d'un JPEG redessiné. Un PNG ne se compresse pas avec perte. */
export const COMPRESSION_DU_JPEG = 0.9;

/** Les formats qu'Opus RANGE et IMPRIME : PNG et JPEG (décision du 01/12). */
export const TYPES_DE_LOGO = Object.freeze({ png: 'image/png', jpeg: 'image/jpeg' });
/** Les formats que le téléphone sait lire et qu'Opus CONVERTIT, et en quoi :
 *  ce qui est rangé reste un PNG (transparence gardée) ou un JPEG. */
export const FORMAT_DE_SORTIE = Object.freeze({
  png: 'png', gif: 'png', tiff: 'png', bmp: 'png', webp: 'png',
  jpeg: 'jpeg', heic: 'jpeg', heif: 'jpeg', avif: 'jpeg',
});
/** Les refus de la préparation, par format reconnu : une image dessinée ou
 *  un document ne se lit pas comme un logo en image. Les phrases (R1, R2,
 *  R8) viennent avec l'écran (étape 4). */
export const REFUS_PAR_FORMAT = Object.freeze({ pdf: 'R1', svg: 'R2', psd: 'R8', eps: 'R8' });

/* ------------------------------------------------------------------ */
/*  LE BASE64, SANS EXPRESSION RÉGULIÈRE                                */
/* ------------------------------------------------------------------ */

/* La valeur d'un caractère de base64, ou -1 (le remplissage « = » compris). */
function valeurBase64(c) {
  if (c >= 65 && c <= 90) return c - 65;
  if (c >= 97 && c <= 122) return c - 71;
  if (c >= 48 && c <= 57) return c + 4;
  if (c === 43) return 62;
  if (c === 47) return 63;
  return -1;
}

/** LA FORME D'UN BASE64, par une boucle : non vide, une longueur multiple de
 *  4, rien que des caractères de l'alphabet, puis au plus deux « = » à la
 *  fin et nulle part ailleurs. → le nombre de « = » (0, 1 ou 2), ou -1. */
export function remplissageDuBase64(b) {
  if (typeof b !== 'string' || b.length === 0 || b.length % 4 !== 0) return -1;
  const n = b.length;
  let egal = 0;
  for (let i = 0; i < n; i += 1) {
    const c = b.charCodeAt(i);
    if (c === 61) {
      if (i < n - 2) return -1;
      egal += 1;
    } else if (egal > 0 || valeurBase64(c) < 0) return -1;
  }
  return egal;
}

/** Les octets qu'un base64 BIEN FORMÉ porte, comptés sans le décoder. */
export function octetsDuBase64Compte(b) {
  const r = remplissageDuBase64(b);
  return r < 0 ? -1 : (b.length / 4) * 3 - r;
}

/* Le lecteur d'un base64 DÉJÀ JUGÉ bien formé, qui porte `total` octets :
   `(debut, n) → octets`, décodés à la demande, par leur position (trois
   octets par groupe de quatre caractères). La forme n'est jugée qu'UNE fois
   (une boucle sur toute la chaîne), jamais à chaque lecture. */
function lecteurDuBase64(b, total) {
  return (debut, n) => {
    const fin = Math.min(total, debut + n);
    const sortie = [];
    for (let i = Math.max(0, debut); i < fin; i += 1) {
      const groupe = (i - (i % 3)) / 3;
      const k = groupe * 4;
      const v = (valeurBase64(b.charCodeAt(k)) * 262144) + (valeurBase64(b.charCodeAt(k + 1)) * 4096)
        + (Math.max(0, valeurBase64(b.charCodeAt(k + 2))) * 64) + Math.max(0, valeurBase64(b.charCodeAt(k + 3)));
      const rang = i % 3;
      let octet;
      if (rang === 0) octet = (v - (v % 65536)) / 65536;
      else if (rang === 1) octet = ((v % 65536) - (v % 256)) / 256;
      else octet = v % 256;
      sortie.push(octet);
    }
    return sortie;
  };
}

/** `n` octets d'un base64 bien formé, à partir de l'octet `debut` — décodés
 *  À LA DEMANDE, par leur position : jamais le fichier entier. Moins de `n`
 *  au-delà de la fin ; rien du tout si le base64 n'est pas de la bonne forme. */
export function octetsDuBase64(b, debut, n) {
  const total = octetsDuBase64Compte(b);
  return total < 0 ? [] : lecteurDuBase64(b, total)(debut, n);
}

/* ------------------------------------------------------------------ */
/*  LA SIGNATURE ET L'EN-TÊTE                                           */
/* ------------------------------------------------------------------ */

/* Les octets d'une source : un tableau (ou un Uint8Array), lus par leur
   position ; au-delà de la fin, rien. */
const lecteurDe = (octets) => (i, n) => {
  const sortie = [];
  for (let k = i; k < i + n && k < octets.length; k += 1) sortie.push(octets[k]);
  return sortie;
};
const commencePar = (o, debut, attendu) => attendu.every((x, k) => o[debut + k] === x);
const ascii = (texte) => Array.from(texte, (c) => c.charCodeAt(0));

/** LE FORMAT D'UN FICHIER, d'après ses premiers octets (512 au plus sont lus :
 *  un SVG commence souvent par un BOM, une espace, « <?xml » ou « <!-- »
 *  avant « <svg » ; un fichier d'Illustrator est un PDF). → `'png'`,
 *  `'jpeg'`, `'gif'`, `'tiff'`, `'bmp'`, `'webp'`, `'heic'`, `'heif'`,
 *  `'avif'`, `'pdf'`, `'svg'`, `'psd'`, `'eps'`, ou `null`. */
export function signatureDuLogo(premiersOctets) {
  if (!premiersOctets || typeof premiersOctets.length !== 'number') return null;
  const o = [];
  for (let k = 0; k < premiersOctets.length && k < 512; k += 1) o.push(premiersOctets[k]);
  if (commencePar(o, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) return 'png';
  if (commencePar(o, 0, [0xff, 0xd8, 0xff])) return 'jpeg';
  if (commencePar(o, 0, ascii('GIF87a')) || commencePar(o, 0, ascii('GIF89a'))) return 'gif';
  if (commencePar(o, 0, [0x49, 0x49, 0x2a, 0x00]) || commencePar(o, 0, [0x4d, 0x4d, 0x00, 0x2a])) return 'tiff';
  if (commencePar(o, 0, ascii('RIFF')) && commencePar(o, 8, ascii('WEBP'))) return 'webp';
  if (commencePar(o, 4, ascii('ftyp'))) {
    const marque = String.fromCharCode(...o.slice(8, 12));
    const compatibles = [];
    const taille = (o[0] * 16777216) + (o[1] * 65536) + (o[2] * 256) + o[3];
    for (let k = 16; k + 4 <= Math.min(taille, o.length); k += 4) compatibles.push(String.fromCharCode(...o.slice(k, k + 4)));
    if (marque === 'avif' || marque === 'avis' || compatibles.includes('avif')) return 'avif';
    if (['heic', 'heix', 'hevc', 'hevx', 'heim', 'heis'].includes(marque)) return 'heic';
    if (marque === 'mif1' || marque === 'msf1') return 'heif';
    return null;
  }
  if (commencePar(o, 0, ascii('%PDF'))) return 'pdf';
  if (commencePar(o, 0, ascii('8BPS'))) return 'psd';
  if (commencePar(o, 0, ascii('%!PS')) || commencePar(o, 0, [0xc5, 0xd0, 0xd3, 0xc6])) return 'eps';
  if (commencePar(o, 0, ascii('BM'))) return 'bmp';
  /* Un texte : le BOM et les blancs sautés, il commence par « < », et
     « <svg » s'y trouve (sans tenir compte de la casse). */
  let k = commencePar(o, 0, [0xef, 0xbb, 0xbf]) ? 3 : 0;
  while (k < o.length && (o[k] === 0x20 || o[k] === 0x09 || o[k] === 0x0a || o[k] === 0x0d)) k += 1;
  if (o[k] === 0x3c) {
    const bas = o.map((x) => (x >= 65 && x <= 90 ? x + 32 : x));
    for (let i = k; i + 4 <= bas.length; i += 1) if (commencePar(bas, i, ascii('<svg'))) return 'svg';
  }
  return null;
}

/* L'EN-TÊTE, par un lecteur `(debut, n) → octets` : la largeur et la hauteur
   d'un PNG (son IHDR) ou d'un JPEG (son premier SOF0, SOF1 ou SOF2, atteint de
   segment en segment par leur longueur — jamais en cherchant l'octet « FF C0 »,
   qui trouverait la VIGNETTE d'un bloc EXIF, cahier PT-10). Un JPEG
   arithmétique, sans perte ou hiérarchique est refusé (`null`). */
const SOF_LUS = Object.freeze([0xc0, 0xc1, 0xc2]);
const SOF_REFUSES = Object.freeze([0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf]);
const SANS_LONGUEUR = Object.freeze([0x01, 0xd0, 0xd1, 0xd2, 0xd3, 0xd4, 0xd5, 0xd6, 0xd7]);
function enTete(lire) {
  const debut = lire(0, 12);
  if (commencePar(debut, 0, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    /* Les octets 8 à 11 sont la LONGUEUR de l'IHDR, toujours 13
       (00 00 00 0D) : sans ce test, un PNG malformé à cet endroit passait ici
       et faisait LEVER le gabarit, dont le début attendu (« iVBORw0KGgo »)
       porte les deux bits hauts de l'octet 8 — l'aperçu de tous les devis
       refusait au lieu de rendre la page sans logo (PAGE-M2-1, relecture
       du 05/12). */
    const h = lire(8, 25);
    if (h.length < 25 || !commencePar(h, 0, [0x00, 0x00, 0x00, 0x0d]) || !commencePar(h, 4, ascii('IHDR'))) return null;
    const largeur = (h[8] * 16777216) + (h[9] * 65536) + (h[10] * 256) + h[11];
    const hauteur = (h[12] * 16777216) + (h[13] * 65536) + (h[14] * 256) + h[15];
    return largeur > 0 && hauteur > 0 ? { largeur, hauteur } : null;
  }
  if (!commencePar(debut, 0, [0xff, 0xd8])) return null;
  let p = 2;
  for (let tours = 0; tours < 4096; tours += 1) {
    const m = lire(p, 2);
    if (m.length < 2 || m[0] !== 0xff) return null;
    if (m[1] === 0xff) { p += 1; continue; }
    const marqueur = m[1];
    if (SANS_LONGUEUR.includes(marqueur)) { p += 2; continue; }
    if (marqueur === 0xd8 || marqueur === 0xd9 || marqueur === 0xda) return null;
    const l = lire(p + 2, 2);
    if (l.length < 2) return null;
    const longueur = (l[0] * 256) + l[1];
    if (longueur < 2) return null;
    if (SOF_REFUSES.includes(marqueur)) return null;
    if (SOF_LUS.includes(marqueur)) {
      const s = lire(p + 4, 5);
      if (s.length < 5) return null;
      const hauteur = (s[1] * 256) + s[2];
      const largeur = (s[3] * 256) + s[4];
      return largeur > 0 && hauteur > 0 ? { largeur, hauteur } : null;
    }
    p += 2 + longueur;
  }
  return null;
}

/** LA LARGEUR ET LA HAUTEUR DÉCLARÉES dans l'en-tête d'un PNG ou d'un JPEG
 *  (`octets` : un tableau ou un Uint8Array) — `{ largeur, hauteur }`, ou
 *  `null` (un autre format, un en-tête tronqué, 0 × 0, un JPEG sans SOF lu). */
export function enTeteDuFichier(octets) {
  if (!octets || typeof octets.length !== 'number') return null;
  return enTete(lecteurDe(octets));
}

/* ------------------------------------------------------------------ */
/*  UN LOGO RANGÉ PEUT-IL S'IMPRIMER ?                                  */
/* ------------------------------------------------------------------ */

/** LES FAITS D'UN LOGO RANGÉ (son base64, lu dans l'espace privé) :
 *  `{ ok: true, type, largeur, hauteur, octets }`, ou
 *  `{ ok: false, raison }` — `base64` (pas de la bonne forme), `octets` (au-delà
 *  de `limiteOctets`, la limite de l'espace par défaut), `signature` (ni PNG
 *  ni JPEG, d'après ses premiers octets — jamais d'après l'extension du
 *  chemin), `entete` (sa taille ne se lit pas), `pixels` (au-delà de
 *  `PIXELS_DU_LOGO`). Seul le DÉBUT est décodé. */
export function faitsDuLogo(base64, { limiteOctets = LIMITE_DU_LOGO_OCTETS } = {}) {
  const octets = octetsDuBase64Compte(base64);
  if (octets < 0) return { ok: false, raison: 'base64' };
  if (octets > limiteOctets) return { ok: false, raison: 'octets' };
  const lire = lecteurDuBase64(base64, octets);
  const signature = signatureDuLogo(lire(0, 512));
  const type = signature === 'png' || signature === 'jpeg' ? TYPES_DE_LOGO[signature] : null;
  if (!type) return { ok: false, raison: 'signature' };
  const t = enTete(lire);
  if (!t) return { ok: false, raison: 'entete' };
  if (t.largeur > PIXELS_DU_LOGO.cote || t.hauteur > PIXELS_DU_LOGO.cote || t.largeur * t.hauteur > PIXELS_DU_LOGO.total) {
    return { ok: false, raison: 'pixels' };
  }
  return { ok: true, type, largeur: t.largeur, hauteur: t.hauteur, octets };
}

/* ------------------------------------------------------------------ */
/*  UNE IMAGE ENTIÈRE (2c-3b-2, cahier §4.3 ; PAGE-M2-5)                */
/* ------------------------------------------------------------------ */

/* La FIN d'une image entière, par type : un PNG finit par son bloc `IEND`
   et le contrôle de ce bloc (`49 45 4E 44 AE 42 60 82`) ; un JPEG par la
   marque de fin d'image (`FF D9`). */
const FINS_D_IMAGE = Object.freeze({
  'image/png': Object.freeze([0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82]),
  'image/jpeg': Object.freeze([0xff, 0xd9]),
});

/** L'IMAGE EST-ELLE ENTIÈRE ? — `octets` : un tableau ou un Uint8Array ;
 *  `type` : `image/png` ou `image/jpeg`. Vrai seulement si les DERNIERS
 *  octets sont la fin de ce type d'image (`FINS_D_IMAGE`). Un fichier vide,
 *  plus court que sa fin, tronqué d'un octet, d'un autre type, ou un type
 *  inconnu : faux. POURQUOI : un logo coupé pendant son téléchargement garde
 *  son en-tête (sa taille se lit, `faitsDuLogo` l'accepte), mais sa page
 *  serait imprimée avec une image à moitié noire ; pour un devis VALIDÉ,
 *  dont la page est figée, Opus refuse de la fabriquer (cahier 2c-3b §4.3).
 *  L'aperçu ne change pas pour autant (A9 : la page sans logo, avec sa
 *  phrase). */
export function imageEntiere(octets, type) {
  const fin = FINS_D_IMAGE[type];
  if (!fin || !octets || typeof octets.length !== 'number' || octets.length < fin.length) return false;
  const debut = octets.length - fin.length;
  for (let k = 0; k < fin.length; k += 1) if (octets[debut + k] !== fin[k]) return false;
  return true;
}

/** LA MÊME QUESTION SUR UN LOGO RANGÉ, lu en base64 : seuls ses DERNIERS
 *  octets sont décodés (jamais le fichier entier, la règle de ce fichier).
 *  `type` : celui que `faitsDuLogo` a lu dans ses premiers octets. */
export function base64Entier(base64, type) {
  const fin = FINS_D_IMAGE[type];
  const total = octetsDuBase64Compte(base64);
  if (!fin || total < fin.length) return false;
  return imageEntiere(octetsDuBase64(base64, total - fin.length, fin.length), type);
}

/* ------------------------------------------------------------------ */
/*  LE PLAN DE LA PRÉPARATION (ce que le téléphone fera, étape 4)       */
/* ------------------------------------------------------------------ */

/** LE PLAN D'UNE IMAGE CHOISIE — `signature` (de `signatureDuLogo`),
 *  `largeur` et `hauteur` DÉCLARÉES (l'en-tête, ou ce que rend le sélecteur ;
 *  `null` quand on ne les sait pas), `octetsDuFichier` (la taille du fichier
 *  choisi). → un refus `{ ok: false, refus, format? }` — `R4bis` (trop grande,
 *  AVANT tout décodage : plus de 30 Mo, plus de 12 000 pixels de côté ou de
 *  60 millions de pixels), `R1` (un PDF), `R2` (un SVG), `R8` (un PSD ou un
 *  EPS, `format` le nomme), `R3` (rien de lisible) — ou les ORDRES :
 *  `{ ok: true, format, cote, compression, secondPassage, petit, mesurer }`.
 *  - `format` : `png` ou `jpeg` (`FORMAT_DE_SORTIE`) ;
 *  - TOUJOURS un redessin, même sans réduction (cahier PT-17 : à qualité 1, la
 *    Photothèque rend les octets bruts d'un JPEG, position GPS comprise) ;
 *  - `cote` : le grand côté visé, `min(grand côté, 1 200)` — jamais plus grand
 *    que l'original ; `null` et `mesurer: true` quand les dimensions ne sont
 *    pas connues (un HEIC ou un AVIF venu de Fichiers : leur en-tête est une
 *    boîte ISO) — le téléphone redessine sans réduire, mesure, et refait le
 *    plan avec les dimensions. Un PNG ou un JPEG dont l'en-tête ne se lit pas
 *    est refusé (`R3`) : c'est un fichier tronqué, ou un codage que l'on ne
 *    prend pas ;
 *  - `secondPassage` : `{ cote: 800 }` si le premier rendu dépasse la cible
 *    (`suiteDuPlan`) et que le côté visé est plus grand, sinon `null` ;
 *  - `petit` : le grand côté de l'ORIGINAL sous 600 pixels (`null` s'il n'est
 *    pas connu). */
export function planDePreparation({ signature = null, largeur = null, hauteur = null, octetsDuFichier = null } = {}) {
  const connues = Number.isInteger(largeur) && Number.isInteger(hauteur) && largeur > 0 && hauteur > 0;
  if (Number.isFinite(octetsDuFichier) && octetsDuFichier > AVANT_DECODAGE.octets) return { ok: false, refus: 'R4bis' };
  if (connues && (largeur > AVANT_DECODAGE.cote || hauteur > AVANT_DECODAGE.cote || largeur * hauteur > AVANT_DECODAGE.total)) {
    return { ok: false, refus: 'R4bis' };
  }
  if (REFUS_PAR_FORMAT[signature]) {
    const r = { ok: false, refus: REFUS_PAR_FORMAT[signature] };
    if (r.refus === 'R8') r.format = signature === 'psd' ? 'PSD' : 'EPS';
    return r;
  }
  const format = Object.prototype.hasOwnProperty.call(FORMAT_DE_SORTIE, signature) ? FORMAT_DE_SORTIE[signature] : null;
  if (!format) return { ok: false, refus: 'R3' };
  const compression = format === 'jpeg' ? COMPRESSION_DU_JPEG : 1;
  /* L'en-tête d'un PNG ou d'un JPEG se lit ici (`enTeteDuFichier`) : s'il ne
     se lit pas, le fichier est tronqué ou d'un codage que l'on ne prend pas
     (un JPEG arithmétique) — rien de lisible. */
  if (!connues && (signature === 'png' || signature === 'jpeg')) return { ok: false, refus: 'R3' };
  if (!connues) return { ok: true, format, cote: null, compression, secondPassage: null, petit: null, mesurer: true };
  const grand = Math.max(largeur, hauteur);
  const cote = Math.min(grand, COTE_DU_LOGO);
  return {
    ok: true,
    format,
    cote,
    compression,
    secondPassage: cote > COTE_DU_SECOND_PASSAGE ? { cote: COTE_DU_SECOND_PASSAGE } : null,
    petit: grand < COTE_D_UN_PETIT_LOGO,
    mesurer: false,
  };
}

/** CE QUI SUIT UN RENDU : `plan` (de `planDePreparation`), `passage` (1 ou 2),
 *  `octets` (le poids du fichier rendu). → `{ garder: true }` (sous la cible),
 *  `{ repasser: { cote } }` (le second passage), ou `{ refus: 'R4' }` (même
 *  réduit, trop lourd). */
export function suiteDuPlan(plan, { passage, octets }) {
  if (!plan || plan.ok !== true || !Number.isFinite(octets)) return { refus: 'R4' };
  if (octets <= CIBLE_DU_LOGO_OCTETS) return { garder: true };
  if (passage === 1 && plan.secondPassage) return { repasser: { cote: plan.secondPassage.cote } };
  return { refus: 'R4' };
}

/* ------------------------------------------------------------------ */
/*  LES PHRASES DES REFUS (étape 4, cahier §6.2 : R1 à R8)              */
/* ------------------------------------------------------------------ */

/** LES PHRASES DES REFUS DE LA PRÉPARATION, à côté du plan qui les choisit
 *  (cahier §6, ECT-22) — lues par l'écran (`FichePresentation`, par
 *  `phraseDuRefus`), comparées mot pour mot par `verifier-emetteur`. Les
 *  nombres affichés viennent de la CONSTANTE qu'ils décrivent (ECT-16) :
 *  « {limite} » est `CIBLE_DU_LOGO_OCTETS` mis en mégaoctets, « {poids} »
 *  `AVANT_DECODAGE.octets` — jamais « 1 Mo » écrit en dur, qui mentirait le
 *  jour où la cible changerait. R5 (le refus du STOCKAGE) vit dans
 *  `erreurs.js`, R6 et R7 (les refus de la BASE) aussi. */
export const PHRASES_DES_REFUS = Object.freeze({
  R1: 'Ce fichier est un PDF. Opus lit un logo en image : demandez-le en PNG à qui l’a dessiné.',
  R2: 'Ce fichier est un SVG, une image dessinée. Opus lit un logo en image : demandez-le en PNG à qui l’a dessiné.',
  R3: 'Ce fichier n’a pas pu être lu comme une image. Opus lit un logo en PNG ou en JPEG.',
  R4: 'Même réduit, ce logo pèse plus de {limite}, la limite d’Opus. Un logo aussi lourd est souvent une photo : '
    + 'choisissez une version plus simple.',
  /* R4 bis a DEUX formes (écart au cahier, qui n'en écrivait qu'une,
     « ({largeur} × {hauteur} pixels, ou plus de 30 Mo) ») : un fichier
     refusé pour son POIDS n'a pas toujours de dimensions lues (un HEIC venu
     de Fichiers), et une image refusée pour ses PIXELS n'est pas forcément
     lourde — la phrase dit ce qui a été mesuré, et rien d'autre. */
  R4bis: 'Cette image est trop grande pour un logo ({largeur} × {hauteur} pixels) : choisissez une version plus petite.',
  R4bisPoids: 'Cette image est trop grande pour un logo (plus de {poids}) : choisissez une version plus petite.',
  R8: 'Ce fichier est un {format}. Opus lit un logo en image : enregistrez-le en PNG, puis choisissez-le de nouveau.',
});

const UN_MO = 1048576;
/** DES OCTETS EN MÉGAOCTETS, en entiers seulement (ce fichier est « pur » :
 *  ni arrondi flottant, ni `toFixed`) — « 1 Mo », « 30 Mo », ou un dixième
 *  tronqué, « 1,5 Mo ». Une limite dite « plus de 1 Mo » ne doit jamais se
 *  lire « 1 Mo, pour 1 Mo au plus » (ECT-16). */
export function enMegaoctets(octets) {
  if (!Number.isInteger(octets) || octets < 0) return '';
  const dixiemes = (octets * 10 - ((octets * 10) % UN_MO)) / UN_MO;
  const entier = (dixiemes - (dixiemes % 10)) / 10;
  const reste = dixiemes % 10;
  return reste === 0 ? `${entier} Mo` : `${entier},${reste} Mo`;
}

/* Un nombre de pixels lisible : « 1200 », jamais « 1 200 » (la phrase T16
   l'écrit ainsi, et un espace insécable n'apporte rien à quatre chiffres). */
const pixels = (n) => (Number.isInteger(n) && n > 0 ? String(n) : '?');

/** LA PHRASE D'UN REFUS — `refus` (de `planDePreparation`, de `suiteDuPlan`,
 *  ou `R3` quand la sortie ne se relit pas), `format` (R8), `largeur`,
 *  `hauteur` (R4 bis, quand on les sait). Chaque « {…} » est rempli par une
 *  FONCTION de remplacement (la règle de 2b-6, ÉCRAN-3) : un nom n'est
 *  jamais lu comme un motif de `replace`. Un refus inconnu rend R3 : « ce
 *  fichier n'a pas pu être lu », jamais une phrase vide. */
export function phraseDuRefus({ refus, format = null, largeur = null, hauteur = null } = {}) {
  const avec = (gabarit, valeurs) => Object.keys(valeurs).reduce(
    (t, cle) => t.replace(`{${cle}}`, () => valeurs[cle]), gabarit,
  );
  if (refus === 'R4') return avec(PHRASES_DES_REFUS.R4, { limite: enMegaoctets(CIBLE_DU_LOGO_OCTETS) });
  if (refus === 'R4bis') {
    const connues = Number.isInteger(largeur) && Number.isInteger(hauteur) && largeur > 0 && hauteur > 0;
    return connues
      ? avec(PHRASES_DES_REFUS.R4bis, { largeur: pixels(largeur), hauteur: pixels(hauteur) })
      : avec(PHRASES_DES_REFUS.R4bisPoids, { poids: enMegaoctets(AVANT_DECODAGE.octets) });
  }
  if (refus === 'R8') return avec(PHRASES_DES_REFUS.R8, { format: format === 'EPS' ? 'EPS' : 'PSD' });
  if (refus === 'R1' || refus === 'R2' || refus === 'R3') return PHRASES_DES_REFUS[refus];
  return PHRASES_DES_REFUS.R3;
}
