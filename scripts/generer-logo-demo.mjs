#!/usr/bin/env node
/**
 * LE LOGO DE DÉMONSTRATION (M2, cahier §5.5) — le logo du sixième exemple
 * d'Opus Dev, « Exemple : avec un logo ».
 *
 * CE QU'IL EST : un PNG à palette, 480 × 180 pixels, un toit, trois barres
 * et quatre traits — AUCUNE lettre, AUCUN nom, AUCUNE police, aucune marque.
 * Deux couleurs hors de la palette d'Opus (`#2E6B4F`, `#3C3C3C`) sur un fond
 * transparent : ce n'est ni l'icône d'Opus, ni son logo de démarrage, ni le
 * logo d'une entreprise réelle. Un logo inventé ne prête rien à personne
 * (la règle de la démonstration du 26/10).
 *
 * POURQUOI UN LITTÉRAL FIGÉ, ÉCRIT UNE FOIS (PT-14). La sortie de `deflate`
 * peut changer avec la version de `node` (ou de zlib) : refabriquer le logo
 * au passage changerait ses octets, donc la page de l'exemple, donc son
 * empreinte (El), sans que le dessin ait bougé. Ce script ÉCRIT le littéral
 * dans `src/data/apercu-exemples.js`, entre deux repères, et c'est ce
 * littéral qui part dans Opus Dev. Le contrôle (`verifier-apercu`, H.4) ne
 * recompresse JAMAIS : il DÉCODE le littéral (`inflate`, déterministe) et
 * compare ses PIXELS au dessin calculé ici.
 *
 *   node scripts/generer-logo-demo.mjs             écrit le littéral
 *   node scripts/generer-logo-demo.mjs --verifier  rend 1 si le littéral
 *                                                  n'est plus le dessin
 *
 * Le littéral ne vit QUE dans `apercu-exemples.js` : `lire-exports` en prend
 * une tranche du MILIEU comme marque (tout PNG en base64 commence par
 * `iVBORw0KGgo`, que le gabarit publié contient), absente de la version
 * publiée et présente dans Opus Dev.
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';

export const LARGEUR = 480;
export const HAUTEUR = 180;
/* L'index 0 est le fond, entièrement transparent (son blanc ne se voit
   jamais) ; 1 le vert, 2 le gris. */
export const PALETTE = Object.freeze([[255, 255, 255], [46, 107, 79], [60, 60, 60]]);
export const TRANSPARENCE = Object.freeze([0, 255, 255]);

/* Un point dans un polygone (règle pair-impair), au centre du pixel. */
function dans(x, y, pts) {
  let c = false;
  for (let i = 0, j = pts.length - 1; i < pts.length; j = i, i += 1) {
    const [xi, yi] = pts[i];
    const [xj, yj] = pts[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

/** LE DESSIN : l'index de palette de chaque pixel, ligne par ligne. */
export function indicesDuLogoDemo() {
  const s = HAUTEUR / 180;
  const toit = [[20, 120], [100, 30], [180, 120], [152, 120], [100, 62], [48, 120]].map(([a, b]) => [a * s, b * s]);
  const barres = [0, 1, 2].map((k) => [(60 + k * 30) * s, 132 * s, (78 + k * 30) * s, 168 * s]);
  const traits = [0, 1, 2, 3].map((k) => [210 * s, (40 + k * 30) * s, (210 + 250 - k * 45) * s, (56 + k * 30) * s, k === 0 ? 1 : 2]);
  const indices = new Uint8Array(LARGEUR * HAUTEUR);
  for (let y = 0; y < HAUTEUR; y += 1) {
    for (let x = 0; x < LARGEUR; x += 1) {
      const X = x + 0.5;
      const Y = y + 0.5;
      let v = 0;
      if (dans(X, Y, toit)) v = 1;
      else {
        for (const [a, b, c, d] of barres) if (v === 0 && X >= a && X <= c && Y >= b && Y <= d) v = 2;
        for (const [a, b, c, d, k] of traits) if (v === 0 && X >= a && X <= c && Y >= b && Y <= d) v = k;
      }
      indices[y * LARGEUR + x] = v;
    }
  }
  return indices;
}

/* Le CRC des morceaux d'un PNG. */
const TABLE_CRC = new Int32Array(256).map((_, n) => {
  let c = n;
  for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c;
});
const crc = (b) => {
  let c = -1;
  for (const x of b) c = TABLE_CRC[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ -1) >>> 0;
};
const morceau = (type, donnees) => {
  const l = Buffer.alloc(4);
  l.writeUInt32BE(donnees.length);
  const td = Buffer.concat([Buffer.from(type, 'latin1'), donnees]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(td));
  return Buffer.concat([l, td, c]);
};

/** LE PNG du dessin (à palette, 8 bits, filtre 0 sur chaque ligne). Ses
 *  octets dépendent de zlib : il n'est appelé que pour ÉCRIRE le littéral. */
export function pngDuLogoDemo() {
  const indices = indicesDuLogoDemo();
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(LARGEUR, 0);
  ihdr.writeUInt32BE(HAUTEUR, 4);
  ihdr[8] = 8;
  ihdr[9] = 3;
  const lignes = [];
  for (let y = 0; y < HAUTEUR; y += 1) {
    const l = Buffer.alloc(LARGEUR + 1);
    for (let x = 0; x < LARGEUR; x += 1) l[x + 1] = indices[y * LARGEUR + x];
    lignes.push(l);
  }
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), morceau('IHDR', ihdr), morceau('PLTE', Buffer.from(PALETTE.flat())),
    morceau('tRNS', Buffer.from(TRANSPARENCE)), morceau('IDAT', zlib.deflateSync(Buffer.concat(lignes), { level: 9 })),
    morceau('IEND', Buffer.alloc(0))]);
}

/**
 * LIRE UN PNG À PALETTE (8 bits, sans entrelacement, filtre 0 partout) — ce
 * que ce script écrit, et rien de plus : `{ largeur, hauteur, palette,
 * transparence, indices }`, ou `null` pour tout autre PNG. Chaque CRC est
 * vérifié. `inflate` est déterministe : le contrôle lit le littéral par ici.
 */
export function pixelsDuLogoDemo(octets) {
  const b = Buffer.from(octets);
  if (b.length < 8 || !b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))) return null;
  let i = 8;
  let ihdr = null;
  let palette = null;
  let transparence = null;
  const idat = [];
  while (i + 12 <= b.length) {
    const n = b.readUInt32BE(i);
    const type = b.subarray(i + 4, i + 8).toString('latin1');
    if (i + 12 + n > b.length) return null;
    const donnees = b.subarray(i + 8, i + 8 + n);
    if (crc(b.subarray(i + 4, i + 8 + n)) !== b.readUInt32BE(i + 8 + n)) return null;
    if (type === 'IHDR') ihdr = donnees;
    else if (type === 'PLTE') palette = donnees;
    else if (type === 'tRNS') transparence = donnees;
    else if (type === 'IDAT') idat.push(donnees);
    else if (type === 'IEND') break;
    i += 12 + n;
  }
  if (!ihdr || ihdr.length !== 13 || !palette || palette.length % 3 !== 0) return null;
  const largeur = ihdr.readUInt32BE(0);
  const hauteur = ihdr.readUInt32BE(4);
  if (ihdr[8] !== 8 || ihdr[9] !== 3 || ihdr[10] !== 0 || ihdr[11] !== 0 || ihdr[12] !== 0) return null;
  let brut;
  try { brut = zlib.inflateSync(Buffer.concat(idat)); } catch { return null; }
  if (brut.length !== hauteur * (largeur + 1)) return null;
  const indices = new Uint8Array(largeur * hauteur);
  for (let y = 0; y < hauteur; y += 1) {
    if (brut[y * (largeur + 1)] !== 0) return null;
    for (let x = 0; x < largeur; x += 1) indices[y * largeur + x] = brut[y * (largeur + 1) + 1 + x];
  }
  const couleurs = [];
  for (let k = 0; k < palette.length; k += 3) couleurs.push([palette[k], palette[k + 1], palette[k + 2]]);
  return { largeur, hauteur, palette: couleurs, transparence: transparence ? [...transparence] : null, indices };
}

/** Le littéral est-il le dessin ? Les PIXELS, la palette, la transparence et
 *  la taille — jamais les octets compressés. */
export function estLeDessin(base64) {
  if (typeof base64 !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64) || base64.length % 4 !== 0) return false;
  const p = pixelsDuLogoDemo(Buffer.from(base64, 'base64'));
  if (!p || p.largeur !== LARGEUR || p.hauteur !== HAUTEUR) return false;
  if (JSON.stringify(p.palette) !== JSON.stringify(PALETTE) || JSON.stringify(p.transparence) !== JSON.stringify(TRANSPARENCE)) return false;
  const attendu = indicesDuLogoDemo();
  for (let k = 0; k < attendu.length; k += 1) if (p.indices[k] !== attendu[k]) return false;
  return true;
}

/* LE FICHIER ET SES REPÈRES : la seule ligne que ce script écrit. */
export const FICHIER_DES_EXEMPLES = 'src/data/apercu-exemples.js';
export const REPERE_DEBUT = '/* <logo-demo> écrit par scripts/generer-logo-demo.mjs : ne pas modifier à la main. */';
export const REPERE_FIN = '/* </logo-demo> */';
const LIGNE = /^export const LOGO_DEMO = '([A-Za-z0-9+/=]+)';$/;

/** Le littéral tel qu'il est dans le fichier des exemples, ou `null`. */
export function litteralDuFichier(texte) {
  const a = texte.indexOf(REPERE_DEBUT);
  const z = texte.indexOf(REPERE_FIN);
  if (a < 0 || z < a || texte.indexOf(REPERE_DEBUT, a + 1) >= 0) return null;
  const lignes = texte.slice(a + REPERE_DEBUT.length, z).split('\n').map((l) => l.trim()).filter(Boolean);
  if (lignes.length !== 1) return null;
  const m = LIGNE.exec(lignes[0]);
  return m ? m[1] : null;
}

const principal = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (principal) {
  const racine = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
  const fichier = path.join(racine, FICHIER_DES_EXEMPLES);
  const texte = fs.readFileSync(fichier, 'utf8');
  if (process.argv.includes('--verifier')) {
    const lu = litteralDuFichier(texte);
    if (lu && estLeDessin(lu)) {
      console.log(`✔ Le littéral du logo de démonstration est le dessin (${Buffer.from(lu, 'base64').length} octets).`);
      process.exit(0);
    }
    console.log('✘ Le littéral du logo de démonstration n’est plus le dessin de ce script (ou ses repères manquent).');
    process.exit(1);
  }
  const base64 = pngDuLogoDemo().toString('base64');
  if (!estLeDessin(base64)) { console.log('✘ Le PNG fabriqué ne se relit pas comme le dessin.'); process.exit(2); }
  const bloc = `${REPERE_DEBUT}\nexport const LOGO_DEMO = '${base64}';\n${REPERE_FIN}`;
  const a = texte.indexOf(REPERE_DEBUT);
  const z = texte.indexOf(REPERE_FIN);
  if (a < 0 || z < a) { console.log(`✘ Les repères du logo manquent dans ${FICHIER_DES_EXEMPLES}.`); process.exit(2); }
  fs.writeFileSync(fichier, texte.slice(0, a) + bloc + texte.slice(z + REPERE_FIN.length));
  console.log(`✎ ${FICHIER_DES_EXEMPLES} : le logo de démonstration écrit (${Buffer.from(base64, 'base64').length} octets, `
    + `${base64.length} caractères de base64).`);
}
