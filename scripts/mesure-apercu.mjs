/**
 * L'APERÇU D'UN DEVIS, MESURÉ AU NAVIGATEUR — étape 2c-1, cahier §8.3.
 *
 * POURQUOI UN SCRIPT, ET POURQUOI HORS DE `npm run verifier`
 * ----------------------------------------------------------
 * `verifier-apercu` fait tourner TOUTE la chaîne sans navigateur : le
 * tampon y est posé sur trois PDF commités (`scripts/donnees/`), et le HTML
 * y est lu par ses règles. Ce qu'il ne peut pas faire, faute de navigateur :
 * mettre une page EN PAGES, puis relire le PDF qui en sort comme un lecteur
 * le relit. Et rien ne disait encore si l'écran de l'aperçu, dans
 * l'application, se conduit comme la séance le promet.
 *
 * Il lui faut Chromium (`/opt/pw-browsers`, ou CHROME=…), Playwright, et
 * `pdftotext` / `pdffonts` / `pdftohtml` (poppler) — présents dans le
 * conteneur de travail, pas dans GitHub. D'où sa place à côté de
 * `mesure-devis`, et pas dans `npm run verifier`.
 *
 *   npx expo start --web -c --port 8097      (sans .env : la démonstration)
 *   npm run mesure-apercu                    (ou : node scripts/mesure-apercu.mjs --sorties <dossier>)
 *   node scripts/mesure-apercu.mjs --sans-application   (la chaîne seule, sans serveur)
 *
 * Codes de sortie, qu'on lit — jamais le texte : 0 juste ; 1 une mesure
 * fausse, ou qui n'a pas pu se faire (une cible introuvable est un échec,
 * pas un silence) ; 2 la machine (ni Chromium, ni Playwright, ni poppler,
 * ni serveur).
 *
 * I. LA CHAÎNE, AU NAVIGATEUR (§8.3, points 1 à 5)
 * -------------------------------------------------
 * Les trois exemples d'Opus Dev (`apercu-exemples.js`) et une douzaine de
 * variantes tirées d'eux (franchise, non déclaré, client professionnel,
 * association, assurance échue, déplacement offert ou à 35 €, réduction et
 * acompte en euros, devis vide, une ligne sans TVA, client absent, mode
 * aperçu, désignations très longues) passent par LA chaîne de l'application :
 * `composerLApercu` (l'instantané, la composition, le gabarit, les polices
 * engendrées), puis `page.pdf` aux mesures de `format-a4.js` et à l'ÉCHELLE
 * D'iOS — `scale: 1.0667`, parce qu'iOS imprime 1 px CSS à 0,8 pt quand
 * Chromium l'imprime à 0,75 (D30) —, puis le VRAI tampon (`tamponner`, avec
 * `@cantoo/pdf-lib` chargé comme Metro le charge : `cjs/`).
 *
 * Ce qui se REFUSE ici :
 *   - chaque désignation, chaque titre, chaque réserve se retrouve ENTIÈRE
 *     dans le texte extrait (`pdftotext -raw`, blancs réduits) ;
 *   - le numéro en attente, par POSITION en page 1 (§4.6) : « DEV-2026- »
 *     puis « ···· » sur la même ligne, à moins d'un caractère, dans la zone
 *     du contenu ; aucun « 0000 » (le gabarit est caché) ; aucun chiffre
 *     après « DEV-2026- » ;
 *   - sur CHAQUE page : la tête « APERÇU — ce document n’est pas remis » et
 *     le pied « Devis DEV-2026-···· — Page k sur N », lus dans le texte ;
 *   - `pdffonts` liste Inter ET Oswald, embarquées ;
 *   - « Łukasz » et « Łazienka » (le latin étendu) sont écrits en Inter
 *     (`pdftohtml -xml` : la police de chaque morceau de texte).
 * Ce qui se relève À TITRE INDICATIF SEULEMENT (ⓘ, jamais un refus) : le
 * nombre de pages, la page des totaux, une ligne coupée entre deux pages.
 * Un PDF de Chromium prouve la CHAÎNE, pas le document : la vraie mise en
 * page ne se voit que sur l'iPhone (WebKit coupe autrement).
 *
 * II. L'APPLICATION, EN DÉMONSTRATION (§8.3, point 6)
 * ----------------------------------------------------
 *   - « Mes devis » : les trois exemples EN COLONNE, chacun ouvert dans
 *     l'écran « Exemple d’aperçu », avec la marque d'exemple dans la page ;
 *   - un brouillon → « Aperçu du devis (page A4) » → la carte est TOUJOURS
 *     OUVERTE après l'étape d'enregistrement (E-G1 : `attendreLaFile`, pas
 *     `enregistrerTout`, qui fermait la carte) ;
 *   - le cadre web : `sandbox=""`, sa bande, la phrase « Au navigateur : ni
 *     pages… » ; et le texte de la carte, cette phrase retirée, ne dit JAMAIS
 *     « sur chaque page » — ni « Mise en page… » ni « Marque « APERÇU » sur
 *     chaque page… » à aucun instant de la séance (E-M5) ;
 *   - aucun bouton « Partager » ou « Imprimer » ;
 *   - un script placé dans une DÉSIGNATION ne tourne pas (T13 : on éprouve
 *     CELA, pas un écouteur sur `print`) ;
 *   - VoiceOver : une annonce au début, une à la fin, pas une par étape ;
 *   - la carte fermée par « ‹ Devis » ; rouverte, un aperçu neuf ;
 *   - fermer PENDANT l'enregistrement, puis rouvrir : l'aperçu vient (E-M4) ;
 *   - une ligne qui ne part pas : « [enregistrement] … » et « Revenir au
 *     devis », jamais « Réessayer », et pas d'aperçu ;
 *   - la part du document : au moins 60 % de la hauteur utile, à 393 × 852
 *     et à 320 × 568 (E-M2). Le document, c'est la FEUILLE montrée dans le
 *     cadre web (ses marges de papier de 15 mm comprises, comme la page
 *     d'un PDF sur l'iPhone garde les siennes) ; ce que la page porte à
 *     l'intérieur de ces marges est relevé à titre indicatif ;
 *   - un brouillon neuf : la phrase « L’aperçu sera possible dès que… », sur
 *     44 points, et aucune rangée.
 *
 * « NE PART PAS » EN DÉMONSTRATION, ET CE QUI EST SIMULÉ. Il n'y a aucune
 * route à couper : la base des devis vit en mémoire (`devis-demo.js`), et une
 * écriture y prend `PAUSE_ECRITURE_DEMO` (`api.js`). On ALLONGE cette seule
 * minuterie, appelée depuis l'écrivain de démonstration, comme le fait
 * `mesure-devis` : à 60 s, l'écriture ne revient pas avant le délai de la
 * file (8 s) ; à 3 s, elle est EN ROUTE le temps de fermer la carte.
 *
 * I bis. LES TROIS PRÉSENTATIONS (M1, cahier v2 §4 et §7.9)
 * -----------------------------------------------------------
 * Les cinq exemples, « 60 lignes » à désignations de 116 caractères, un cas
 * en franchise, un cas aux extrêmes et une désignation de 2 000 caractères,
 * dans Épuré, Classique et Compact : la chaîne (le PDF tamponné, chaque page
 * marquée, chaque désignation entière), et la mise en page relue à la
 * largeur d'iOS (638 px CSS). Ce qui se REFUSE : une case qui déborde (la
 * quantité, le prix, la TVA, le total, un sous-total, un titre de colonne) ;
 * dans Classique, un titre de colonne qui n'a pas la largeur de SA case ; en
 * franchise, une colonne de TVA (P16) ; aux extrêmes, une case qui ne porte
 * pas ce qu'elle doit. Ce qui se RELÈVE (ⓘ) : les pages de chaque
 * présentation (les tableaux du §4), ce qui passe sur deux lignes, et la
 * hauteur sur le papier d'une ligne de 2 000 caractères (P8).
 *
 * II.9 LE CHOIX DE LA PRÉSENTATION (M1, cahier v2 §7.9), en vrais événements
 * tactiles (`Input.dispatchTouchEvent`), sur un exemple puis sur la carte d'un
 * brouillon : la rangée de 45 ± 0,5 points à 393 × 852 et à 320 × 568, deux
 * cibles sœurs, la droite d'au moins 44 × 44, rien qui déborde ; le dépliant
 * (trois « bouton radio », un seul coché, atteignables à 320 × 568) ; un
 * choix rend le CADRE (pas la liste), annonce « Présentation « … »… » puis
 * « Aperçu prêt. », et ne montre jamais l'enregistrement ni la lecture ;
 * trois changements n'écrivent RIEN (le compte des écritures de la base de
 * démonstration et le stockage du navigateur, identiques) ; aucune clé
 * (« epure »…) à l'écran ; la phrase de « Ce que montre cet aperçu », en
 * toutes lettres ; la part du document sur la carte, en Classique.
 *
 * Ce que le navigateur ne dit PAS : rien de l'iPhone — ni `pdf-lib` sous
 * Hermes, ni la mise en page de WebKit, ni l'afficheur de PDF d'iOS, ni
 * `accessibilityViewIsModal` (une propriété d'iOS que `react-native-web` ne
 * traduit pas), ni VoiceOver lui-même.
 */
import {
  existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { isDeepStrictEqual as egal } from 'node:util';

import { composerLApercu, composerLeDevisValide } from '../src/lib/composition-apercu.js';
import { tamponner } from '../src/lib/tampon-apercu.js';
import { tamponnerValide } from '../src/lib/tampon-valide.js';
import { faitsDuDevis, VERSIONS_DU_RENDU } from '../src/lib/instantane-devis.js';
import * as A4 from '../src/lib/format-a4.js';
import { totauxDevis, totalLigne, TEXTES_DE_LA_VALIDATION } from '../src/lib/devis.js';
import {
  AVANCES, PALIERS_CLASSIQUE, REGLE_DES_COLONNES, largeursDeClassique, palierDe,
} from '../src/lib/devis-html.js';
import { TEXTES_DE_L_ECRAN } from '../src/lib/etapes-apercu.js';
/* 2c-3b-2, allègement du paquet publié (11/12/2026) : les noms des exemples
   et le titre de leur écran vivent dans `TEXTES_D_OPUS_DEV`
   (`empreintes-apercu.js`, Opus Dev seulement). */
import { TEXTES_D_OPUS_DEV } from '../src/lib/empreintes-apercu.js';
import { DELAI_ECRITURE } from '../src/lib/file-ecriture.js';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const exiger = createRequire(import.meta.url);

/* LES ORACLES SONT ÉCRITS ICI, EN TOUTES LETTRES (K11) : comparer la page à
   une constante qu'on importe du code ne vérifie rien — une marque réécrite
   dans le code le serait aussi dans la mesure. Les constantes importées ne
   servent qu'à TROUVER une cible à l'écran. */
const MARQUE_APERCU = 'APERÇU — ce document n’est pas remis';
const MARQUE_ESSAI = 'Document d’essai — sans valeur';
const MARQUE_EXEMPLE = 'Exemple — données inventées';
const DIAGONALE = 'APERÇU';
const pied = (numero, k, total) => `Devis ${numero} — Page ${k} sur ${total}`;
const PHRASE_WEB = 'Au navigateur : ni pages, ni marque sur chaque page, ni numéros de page.';
const BANDE_WEB = 'APERÇU — ce document n’est pas remis';
/* La bande d'un devis VALIDÉ, au navigateur (2c-3b-4b, plan v2 §D.4, PAGE-7), écrite ici en toutes lettres. */
const BANDE_WEB_VALIDE = 'Page du devis, sans ses pages A4 ni leurs marques : le document se fabrique sur iPhone.';
const ETAPE_ENREGISTREMENT = 'Enregistrement de vos dernières modifications…';
const ETAPE_MISE_EN_PAGE = 'Mise en page…';
const ETAPE_MARQUE = 'Marque « APERÇU » sur chaque page…';
const ANNONCE_FIN_WEB = 'Aperçu prêt.';
/* M2 (cahier §6.3, §7.9) : la tête et la phrase ne sont plus UNES — elles
   disent où vit le choix. Copies ÉCRITES ICI, une par texte, comparées
   en toutes lettres à l'oracle par H.2 de `verifier-apercu` ; « {nom} »
   et « {enregistree} » se remplissent par `avec`. */
const PHRASE_DU_CHOIX_EXEMPLE = 'Cet aperçu est en présentation « {nom} » ; le contenu du devis est le même dans les trois présentations.';
const TETE_DE_L_EXEMPLE = 'Choisissez une présentation pour voir cet exemple autrement. Rien n’est gardé : un exemple s’ouvre toujours en « Épuré ».';
const TETE_DU_CHOIX = 'Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix n’est pas gardé : l’aperçu s’ouvre toujours en « Épuré », tant que vous n’en choisissez pas une autre dans « Mon entreprise ».';
const TETE_ENREGISTREE = 'Choisissez une présentation pour voir ce devis autrement. Votre devis ne change pas, et ce choix n’est pas gardé : l’aperçu s’ouvre toujours dans la présentation de vos devis, « {nom} », choisie dans « Mon entreprise ».';
const PHRASE_ENREGISTREE = 'Cet aperçu est dans la présentation de vos devis, « {nom} » ; le contenu du devis est le même dans les trois présentations.';
const PHRASE_PAR_DEFAUT = 'Cet aperçu est en « Épuré », la présentation par défaut ; le contenu du devis est le même dans les trois présentations.';
const PHRASE_DE_L_ESSAI = 'Cet aperçu essaie « {nom} » ; vos devis restent en « {enregistree} ». Le contenu du devis est le même dans les trois présentations.';
const LOGO_ILLISIBLE = 'Votre logo n’a pas pu être lu : cet aperçu est fait sans lui. Fermez cet aperçu et rouvrez-le ; s’il manque encore, renvoyez-le dans « Mon entreprise ».';
const avec = (t, nom, enregistree = '') => t.replace('{nom}', () => nom).replace('{enregistree}', () => enregistree);
const PHRASE_DU_CHOIX = (nom) => avec(PHRASE_DU_CHOIX_EXEMPLE, nom);
const REFUS_UNE_LIGNE = '[enregistrement] Il n’y a pas d’aperçu : 1 ligne n’est pas encore en base.';
const REVENIR = 'Revenir au devis';
const REESSAYER = 'Réessayer';
const PAS_EN_BASE = 'L’aperçu sera possible dès que ce devis aura une ligne ou un objet.';
const PRECEDENT = 'Un aperçu précédent se termine encore : réessayez dans quelques secondes.';
/* 2c-3b-2 (cahier 2c-3b §4.8) : la phrase de l'exemple « devis validé »,
   recopiée MOT POUR MOT du cahier. */
const PHRASE_EXEMPLE_VALIDE = 'Cet exemple est inventé : il montre la page d’un devis validé, avec un numéro et une date qui ne sont pas réels.';

/* ------------------------------------------------------------------ */
/*  Les options, la machine                                             */
/* ------------------------------------------------------------------ */

const PORT = process.env.PORT || 8097;
const iSorties = process.argv.indexOf('--sorties');
const SORTIES = iSorties > 0 ? path.resolve(process.argv[iSorties + 1]) : null;
const SANS_APPLICATION = process.argv.includes('--sans-application');
const DOSSIER = SORTIES || mkdtempSync(path.join(os.tmpdir(), 'mesure-apercu-'));
mkdirSync(DOSSIER, { recursive: true });

const machine = (m) => { console.error(`\n✘ La machine : ${m}`); process.exit(2); };

for (const outil of ['pdftotext', 'pdffonts', 'pdftohtml']) {
  const r = spawnSync(outil, ['-v'], { encoding: 'utf8' });
  if (r.error) machine(`« ${outil} » est introuvable (poppler-utils). Ce script en a besoin pour relire les PDF.`);
}
const PW = '/opt/node22/lib/node_modules/playwright/index.js';
const playwright = await import('playwright').catch(() => (existsSync(PW) ? import(PW).then((m) => m.default || m) : null));
if (!playwright || !playwright.chromium) machine('Playwright est introuvable (ni dans node_modules, ni dans /opt/node22).');
const CHEMINS_CHROME = [
  process.env.CHROME,
  '/opt/pw-browsers/chromium-1194/chrome-linux/chrome',
  '/opt/pw-browsers/chromium',
  '/opt/pw-browsers/chromium-1243/chrome-linux64/chrome',
].filter(Boolean);
const CHROME = CHEMINS_CHROME.find((c) => existsSync(c));
if (!CHROME) machine(`aucun navigateur (essayés : ${CHEMINS_CHROME.join(', ')}). Donnez son chemin par CHROME=…`);

/* `pdf-lib`, résolu comme Metro le résout (`cjs/`, K-m3). */
const PDFLib = exiger('@cantoo/pdf-lib');
/* Les polices engendrées et les exemples : chargés ICI, au moment de s'en
   servir — jamais en haut d'un fichier de l'application (§4.9, T17). */
const { POLICES_DEVIS } = await import(pathToFileURL(path.join(RACINE, 'src/data/polices-devis.js')).href);
const EXEMPLES = await import(pathToFileURL(path.join(RACINE, 'src/data/apercu-exemples.js')).href);

/* ------------------------------------------------------------------ */
/*  Les outils                                                          */
/* ------------------------------------------------------------------ */

let echecs = 0;
let justes = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { justes += 1; console.log(`  ✔ ${nom}`); return true; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${String(detail).slice(0, 1500)}` : ''}`);
  return false;
};
const indicatifs = [];
const noter = (nom, valeur) => { indicatifs.push({ nom, valeur }); console.log(`  ⓘ ${nom} : ${valeur}`); };
/* La section en cours : une erreur de console dit OÙ elle est arrivée. */
let sectionCourante = '';
const titre = (t) => { sectionCourante = t.split(' ')[0]; console.log(`\n${t}`); };
const attendre = (ms) => new Promise((r) => { setTimeout(r, ms); });
/* Les blancs réduits à une espace : un retour à la ligne n'est pas une
   coupure de la désignation. */
const net = (s) => String(s ?? '').replace(/\s+/g, ' ').trim();
const lancer = (cmd, args) => {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (r.error || r.status !== 0) throw new Error(`${cmd} ${args.join(' ')} : ${r.error ? r.error.message : (r.stderr || '').trim()}`);
  return r.stdout;
};
const versEntites = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;|&apos;/g, '\'')
  .replace(/&#(\d+);/g, (m, n) => String.fromCodePoint(Number(n))).replace(/&amp;/g, '&');

/* ================================================================== */
/*  I. LA CHAÎNE, AU NAVIGATEUR                                         */
/* ================================================================== */

/* Le 26/11/2026 à 10 h 30 à Paris : un instant FIXÉ, pour que deux passages
   composent la même page. */
const MAINTENANT = Date.UTC(2026, 10, 26, 9, 30);

/* LES TOTAUX D'UNE VARIANTE, refaits par le miroir du téléphone
   (`totauxDevis`) : une variante change des lignes ou des conditions, ses
   totaux doivent suivre — un exemple prouve la mise en page, pas un calcul. */
function recalculer(d) {
  const lu = d.devisLu;
  lu.lignes = lu.lignes.map((l) => (l.type === 'poste' || l.type === 'option' ? { ...l, totalCentimes: totalLigne(l) } : l));
  const t = totauxDevis(lu.lignes, lu.devis);
  if (!t.ok) throw new Error(`les lignes de la variante sont irrecevables (${t.contrainte})`);
  Object.assign(lu.devis, {
    totalHtCentimes: t.ht, totalTvaCentimes: t.tva, totalTtcCentimes: t.ttc, remiseHtCentimes: t.reduction.effectif,
    acompteTtcCentimes: t.acompte.effectif, totalTtcOptionsCentimes: t.ttcOptions,
  });
  lu.ventilation = t.ventilation.filter((v) => v.nbLignes > 0);
  return d;
}
const varier = (base, f) => {
  const d = structuredClone(base);
  f(d);
  return recalculer(d);
};
const TITRES = new Set(['zone', 'piece', 'reserve']);

const E1 = (await EXEMPLES.exempleUneLigne(MAINTENANT)).donnees;
const E5 = (await EXEMPLES.exempleCinqPostes(MAINTENANT)).donnees;
const E60 = (await EXEMPLES.exempleSoixanteLignes(MAINTENANT)).donnees;
/* 2c-2 (cahier §7, §8.1) : les deux exemples nouveaux. */
const ET = (await EXEMPLES.exempleToutUrgent(MAINTENANT)).donnees;
const EN = (await EXEMPLES.exempleBatimentNeuf(MAINTENANT)).donnees;
/* M2 (cahier §5.5, §7.9) : le sixième exemple, « 5 postes » avec le logo de
   démonstration. La section I bis le compose aussi dans les trois
   présentations (relecture du 05/12 : seul un script hors du dépôt avait
   compté ses pages). */
const EL = (await EXEMPLES.exempleAvecUnLogo(MAINTENANT)).donnees;

const LONGUE = (k) => `Poste ${k} : reprise soignée du support existant, ponçage, dépoussiérage, application d’une sous-couche `
  + 'adaptée puis de deux couches de finition, protection des sols et des menuiseries, nettoyage du chantier en fin de journée';

/** Les cas : un nom, les données de la séance, et ce que la page doit montrer. */
const CAS = [
  { nom: 'E1 — Exemple : 1 ligne', donnees: E1 },
  { nom: 'E5 — Exemple : 5 postes (9 lignes)', donnees: E5 },
  { nom: 'E60 — Exemple : 60 lignes', donnees: E60, latin: ['Łukasz', 'Łazienka'] },
  { nom: 'ET — Exemple : tout urgent', donnees: ET },
  { nom: 'EN — Exemple : bâtiment neuf', donnees: EN },
  { nom: 'E5 en mode aperçu (« Document d’essai — sans valeur »)', donnees: varier(E5, (d) => { d.mode = 'apercu'; }) },
  { nom: 'E60 en mode aperçu', donnees: varier(E60, (d) => { d.mode = 'apercu'; }), latin: ['Łukasz', 'Łazienka'] },
  {
    nom: 'E5 en franchise de TVA',
    donnees: varier(E5, (d) => {
      d.emetteur = { ...d.emetteur, regime_tva: 'franchise' };
      d.devisLu.lignes = d.devisLu.lignes.map((l) => (TITRES.has(l.type) ? l : { ...l, tauxTvaCentiemes: 0 }));
    }),
  },
  {
    nom: 'E5 au régime non déclaré, titres et réserve seulement',
    donnees: varier(E5, (d) => {
      d.emetteur = { ...d.emetteur, regime_tva: null };
      d.devisLu.lignes = d.devisLu.lignes.filter((l) => TITRES.has(l.type));
    }),
  },
  {
    nom: 'E5, le client commande pour son entreprise',
    donnees: varier(E5, (d) => {
      d.client = { ...d.client, type: 'entreprise', nom: 'SCI DE L’EXEMPLE', siret: '00004800900013' };
      Object.assign(d.devisLu.devis, { pourQui: 'professionnel', pourQuiClient: d.client.id });
    }),
  },
  {
    nom: 'E5, une association, une copropriété ou une société civile',
    donnees: varier(E5, (d) => { Object.assign(d.devisLu.devis, { pourQui: 'non_professionnel', pourQuiClient: d.client.id }); }),
  },
  {
    nom: 'E5, une assurance dont la date est passée',
    donnees: varier(E5, (d) => { d.assurances = d.assurances.map((a) => ({ ...a, valide_jusquau: '2026-10-01' })); }),
  },
  {
    nom: 'E5, déplacement offert',
    donnees: varier(E5, (d) => { d.tarifs = { pro_id: '1', frais_deplacement_centimes: 0, frais_deplacement_texte: null, affiche: false }; }),
  },
  {
    nom: 'E5, déplacement à 35 € au-delà de 20 km',
    donnees: varier(E5, (d) => {
      d.tarifs = { pro_id: '1', frais_deplacement_centimes: 3500, frais_deplacement_texte: 'au-delà de 20 km', affiche: false };
    }),
  },
  {
    nom: 'E5, réduction et acompte en euros, payant, 30 jours',
    donnees: varier(E5, (d) => {
      Object.assign(d.devisLu.devis, {
        remiseCentiemes: null, remiseCentimes: 5000, acompteCentiemes: null, acompteCentimes: 20000, acompteNature: 'acompte',
        validiteJours: 30, coutDevisCentimes: 3000,
      });
    }),
  },
  {
    nom: 'E1, une ligne sans TVA au régime réel',
    donnees: varier(E1, (d) => {
      const l = d.devisLu.lignes.find((x) => x.type === 'poste');
      d.devisLu.lignes = [...d.devisLu.lignes, {
        ...l, id: `${l.id.slice(0, -3)}999`, ordre: 999000, designation: 'Évacuation des déchets verts', unite: 'forfait',
        quantiteMilliemes: 1000, prixUnitaireCentimes: 9000, tauxTvaCentiemes: 0,
      }];
    }),
  },
  {
    nom: 'E1, le client absent',
    donnees: varier(E1, (d) => {
      d.client = null;
      Object.assign(d.devisLu.devis, { clientId: null, pourQui: null, pourQuiClient: null });
    }),
  },
  {
    nom: 'E1, un devis vide',
    donnees: varier(E1, (d) => {
      d.client = null;
      d.devisLu.lignes = [];
      Object.assign(d.devisLu.devis, {
        clientId: null, pourQui: null, pourQuiClient: null, objet: null, lieuAdresse: null, lieuCodePostal: null, lieuVille: null,
        delaiExecution: null, validiteJours: null, coutDevisCentimes: null,
      });
    }),
  },
  {
    nom: 'E60, chaque désignation longue de 200 caractères',
    donnees: varier(E60, (d) => {
      let k = 0;
      d.devisLu.lignes = d.devisLu.lignes.map((l) => {
        if (l.type !== 'poste') return l;
        k += 1;
        return { ...l, designation: LONGUE(k) };
      });
    }),
  },
];

/* CE QUE LA PAGE DOIT PORTER EN ENTIER : les désignations des lignes et des
   options, les titres des zones et des pièces, les réserves — tels que la
   composition les écrit. */
function textesEntiers(document) {
  const t = [];
  for (const e of document.decompte || []) {
    if (e.genre === 'ligne') t.push(e.designation);
    else if (e.genre === 'reserve') t.push(e.texte);
    else if (e.titre) t.push(e.titre);
  }
  for (const e of (document.options && document.options.lignes) || []) t.push(e.designation);
  return t.filter((x) => typeof x === 'string' && x.trim());
}

/* LES MOTS DE `pdftotext -bbox`, page par page. */
function motsParPage(xhtml) {
  return xhtml.split(/<page\b/).slice(1).map((p) => [...p.matchAll(/<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)<\/word>/g)]
    .map((m) => ({ x0: +m[1], y0: +m[2], x1: +m[3], y1: +m[4], t: versEntites(m[5]) })));
}

/* LA POLICE DE CHAQUE MORCEAU DE TEXTE, par `pdftohtml -xml`. */
function morceauxEtPolices(xml) {
  const polices = new Map([...xml.matchAll(/<fontspec id="(\d+)"[^>]*family="([^"]*)"/g)].map((m) => [m[1], m[2]]));
  return [...xml.matchAll(/<text [^>]*font="(\d+)"[^>]*>([\s\S]*?)<\/text>/g)]
    .map((m) => ({ police: polices.get(m[1]) || '?', texte: versEntites(m[2].replace(/<[^>]+>/g, '')) }));
}

const navigateur = await playwright.chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
const releve = [];

titre(`I. La chaîne, au navigateur — Chromium ${navigateur.version()}, ${CAS.length} cas, échelle d’iOS (1,0667)`);
verifier('cinq exemples (2c-2 : « tout urgent » et « bâtiment neuf » en plus) et une douzaine de variantes (§8.3, point 1)',
  CAS.length >= 17 && CAS.some((c) => c.donnees === ET) && CAS.some((c) => c.donnees === EN), String(CAS.length));

for (const [rang, c] of CAS.entries()) {
  titre(`I.${rang + 1} ${c.nom}`);
  const fichier = path.join(DOSSIER, `cas-${String(rang + 1).padStart(2, '0')}`);
  let compose;
  try {
    compose = composerLApercu(c.donnees, MAINTENANT, POLICES_DEVIS);
  } catch (e) {
    verifier('la chaîne compose la page', false, String(e && e.stack));
    continue;
  }
  if (!verifier('la chaîne compose la page', compose && compose.ok === true, JSON.stringify(compose && { raison: compose.raison, phrase: compose.phrase }))) continue;
  const { document, html } = compose;
  writeFileSync(`${fichier}.html`, html);

  /* 2. LA MISE EN PAGES, aux mesures d'iOS. */
  const page = await navigateur.newPage();
  await page.setContent(html, { waitUntil: 'load' });
  await page.evaluate(() => document.fonts.ready);
  const brut = Buffer.from(await page.pdf({
    width: A4.A4_MM.largeur, height: A4.A4_MM.hauteur, margin: A4.MARGES_MM, scale: 1.0667,
  }));
  await page.close();

  /* 3. LE TAMPON, le vrai, dans `node`. */
  let t;
  try {
    t = await tamponner(PDFLib, brut, { textes: document.marques, numeroAffiche: document.numeroAffiche, a4: A4 });
  } catch (e) {
    verifier('le tampon se pose', false, String(e && e.message));
    continue;
  }
  writeFileSync(`${fichier}.pdf`, t.octets);
  const N = t.pages;

  /* 4. CE QUI SE REFUSE. */
  const brutTexte = lancer('pdftotext', ['-enc', 'UTF-8', '-raw', `${fichier}.pdf`, '-']);
  const pages = brutTexte.split('\f');
  const tout = net(brutTexte);
  const entiers = textesEntiers(document);
  const absents = entiers.filter((x) => !tout.includes(net(x)));
  verifier(`chaque désignation, titre et réserve se lit ENTIER dans le texte du PDF (${entiers.length})`, absents.length === 0,
    absents.map((x) => `« ${x} »`).join(' | '));

  /* Les marques de CHAQUE page, posées par le tampon. */
  /* La page 1 porte la marque DEUX fois : dans le flux (le gabarit) et en
     tête (le tampon). Les suivantes, une fois : celle du tampon. La
     diagonale est une ligne « APERÇU » seule. */
  const sansTete = [];
  const sansDiagonale = [];
  const sansPied = [];
  for (let k = 1; k <= N; k += 1) {
    const brute = pages[k - 1] || '';
    const p = net(brute);
    if (p.split(MARQUE_APERCU).length - 1 < (k === 1 ? 2 : 1)) sansTete.push(k);
    if (!brute.split('\n').some((l) => l.trim() === DIAGONALE)) sansDiagonale.push(k);
    if (!p.includes(net(pied(document.numeroAffiche, k, N)))) sansPied.push(k);
  }
  verifier(`chaque page porte « ${MARQUE_APERCU} » en tête (la page 1 aussi dans le flux)`, sansTete.length === 0,
    `pages ${sansTete.join(', ')}`);
  verifier(`…la diagonale « ${DIAGONALE} »`, sansDiagonale.length === 0, `pages ${sansDiagonale.join(', ')}`);
  verifier(`…et son pied « ${pied(document.numeroAffiche, 1, N)} », page par page`, sansPied.length === 0, `pages ${sansPied.join(', ')}`);
  if (document.marques && document.marques.exemple) {
    const sansExemple = pages.slice(0, N).map((p, k) => (net(p).includes(MARQUE_EXEMPLE) ? null : k + 1)).filter(Boolean);
    verifier(`…et « ${MARQUE_EXEMPLE} » sur chaque page (D19)`, sansExemple.length === 0, `pages ${sansExemple.join(', ')}`);
  }

  /* Le numéro en attente, PAR POSITION, en page 1 (§4.6). */
  {
    const mots = motsParPage(lancer('pdftotext', ['-enc', 'UTF-8', '-bbox', '-f', '1', '-l', '1', `${fichier}.pdf`, '-']))[0] || [];
    const haut = A4.MARGES_PT.top - 1;
    const bas = A4.A4_PT.hauteur - A4.MARGES_PT.bottom + 1;
    const dansLeContenu = mots.filter((m) => m.y0 >= haut && m.y1 <= bas);
    const prefixe = document.numero.prefixe;
    const i = dansLeContenu.findIndex((m) => m.t === prefixe || m.t.startsWith(prefixe));
    const dev = dansLeContenu[i];
    let ok = false;
    let detail = `aucun mot « ${prefixe} » dans la zone du contenu`;
    if (dev && dev.t === `${prefixe}····`) {
      ok = true;
      detail = '';
    } else if (dev && dev.t === prefixe) {
      const suite = dansLeContenu[i + 1];
      const em = dev.y1 - dev.y0;
      const ecart = suite ? suite.x0 - dev.x1 : null;
      ok = !!suite && suite.t === '····' && Math.abs(suite.y0 - dev.y0) < 1 && ecart >= -0.5 && ecart < em;
      detail = suite ? `« ${suite.t} », écart ${ecart.toFixed(1)} pt, hauteur d’un caractère ${em.toFixed(1)} pt` : 'rien après';
      if (ok) noter('l’écart entre « DEV-2026- » et « ···· »', `${ecart.toFixed(1)} pt (un caractère : ${em.toFixed(1)} pt)`);
    }
    verifier(`le numéro : « ${prefixe} » puis « ···· » sur la même ligne, à moins d’un caractère, dans le contenu de la page 1`, ok, detail);
    /* Ni le gabarit « 0000 », ni un rang chiffré collé au préfixe, ni un
       nombre posé sur la ligne du numéro. */
    const chiffres = dansLeContenu.filter((m) => m.t === '0000' || new RegExp(`^${prefixe}\\d`).test(m.t)
      || (dev && Math.abs(m.y0 - dev.y0) < 1 && m.x0 > dev.x0 && /^\d+$/.test(m.t)));
    verifier('…et ni « 0000 » ni un rang chiffré ne se lit (le gabarit est caché)', chiffres.length === 0,
      chiffres.map((m) => m.t).join(' | '));
  }

  /* Les polices : Inter et Oswald, embarquées. */
  {
    const lignes = lancer('pdffonts', [`${fichier}.pdf`]).split('\n').slice(2).filter(Boolean);
    const embarquee = (re) => lignes.some((l) => re.test(l.split(/\s+/)[0]) && /\byes\b/.test(l.split(/\s+/).slice(-5).join(' ')));
    verifier('`pdffonts` : Inter et Oswald, embarquées', embarquee(/Inter/i) && embarquee(/Oswald/i), lignes.map((l) => l.split(/\s+/)[0]).join(', '));
  }

  /* Le latin étendu, en Inter (jamais en Oswald, jamais une police du
     système). */
  if (c.latin) {
    const morceaux = morceauxEtPolices(lancer('pdftohtml', ['-xml', '-i', '-q', '-stdout', `${fichier}.pdf`]));
    for (const mot of c.latin) {
      const ou = morceaux.filter((m) => m.texte.includes(mot));
      verifier(`« ${mot} » est écrit en Inter (${ou.length} fois)`, ou.length > 0 && ou.every((m) => /Inter/i.test(m.police)),
        ou.map((m) => `${m.police} : « ${m.texte} »`).join(' | ') || 'introuvable');
    }
  }

  /* 5. CE QUI SE RELÈVE, SANS REFUSER. */
  const rangeeTotal = ((document.totaux && document.totaux.rangees) || []).find((r) => r.cle === 'total');
  const pageDesTotaux = rangeeTotal
    ? pages.slice(0, N).map((p, k) => (net(p).includes(net(rangeeTotal.libelle)) && net(p).includes(net(rangeeTotal.montant)) ? k + 1 : null))
      .filter(Boolean).pop() ?? null
    : null;
  /* Les lignes chiffrées : celles du décompte et les options. Une ligne
     « coupée » n'a pas sa désignation ET son détail sur une même page ; les
     totaux sont « seuls » quand leur page ne porte aucune de ces lignes. */
  const lignesChiffrees = [...(document.decompte || []), ...((document.options && document.options.lignes) || [])]
    .filter((e) => e.genre === 'ligne');
  const coupees = lignesChiffrees.filter((e) => !pages.slice(0, N).some((p) => net(p).includes(net(e.designation))
    && net(p).includes(net(e.detail || ''))));
  const totauxSeuls = pageDesTotaux > 1
    && !lignesChiffrees.some((e) => net(pages[pageDesTotaux - 1]).includes(net(e.designation)));
  noter('pages', String(N));
  noter('page des totaux', pageDesTotaux == null ? 'aucune rangée « total »' : `${pageDesTotaux}${totauxSeuls ? ' (les totaux sont SEULS sur cette page)' : ''}`);
  noter('lignes coupées entre deux pages', coupees.length ? coupees.map((e) => `« ${e.designation.slice(0, 40)} »`).join(' ; ') : 'aucune');
  releve.push({
    cas: c.nom, pages: N, pageDesTotaux, totauxSeuls, coupees: coupees.length, octets: t.octets.length, polices: t.polices,
  });
}

/* ================================================================== */
/*  I bis. LES TROIS PRÉSENTATIONS (M1, cahier v2 §4, §7.9)             */
/* ================================================================== */

/* Les clés et les noms sont ÉCRITS ICI (K11) : la mesure ne lit pas la liste
   du gabarit pour savoir quoi mesurer — une présentation retirée du code le
   serait aussi de la mesure. */
const LES_TROIS = Object.freeze(['epure', 'classique', 'compact']);
const NOM_DE = Object.freeze({ epure: 'Épuré', classique: 'Classique', compact: 'Compact' });
/* LA LARGEUR DE LA PAGE, en px CSS, telle que l'iPhone la met en page :
   180 mm de papier entre les marges, à 0,8 pt le px CSS (D30), font
   168,75 mm CSS, soit 638 px. Une case de largeur fixe (en mm) déborde ou
   non quelle que soit l'échelle ; la colonne de la désignation, elle, prend
   le reste — d'où cette largeur, et pas celle de la fenêtre. */
const LARGEUR_IOS_PX = 638;
/* Une hauteur relevée en px CSS, rendue en mm de PAPIER sous l'iPhone. */
const mmSurLePapier = (px) => (px * 25.4 * 1.0667) / 96;
/* La désignation des mesures du cahier (§4.2, §4.3) : aussi longue que celles
   des anciens devis du propriétaire. */
const DESIGNATION_LONGUE = 'Création d’une contre-cloison en placo y compris pose de l’ossature métallique, pose du placo et création des bandes';
/* Une désignation de 2 000 caractères, le plafond de la base
   (`devis_ligne_designation_check`) : P8, une ligne de Classique peut
   dépasser une page. */
const DESIGNATION_2000 = Array.from({ length: 12 }, (_, k) => LONGUE(k + 1)).join(' ').slice(0, 2000).trimEnd();
/* Les plafonds de la base, écrits ici : 99 999 999,99 € (`PLAFOND`,
   devis.js) et 99 999,999 de quantité (`devis_ligne_quantite_check`). */
const PLAFOND_CENTIMES = 9999999999;
const QUANTITE_MAX_MILLIEMES = 99999999;
/* Les espaces insécables du papier (les milliers, avant « € ») ramenées à une
   espace, pour chercher un montant écrit ici. */
const sansInsecables = (s) => String(s).replace(/[\u00a0\u202f]/g, ' ');
const designationsDe = (base, texte) => varier(base, (d) => {
  d.devisLu.lignes = d.devisLu.lignes.map((l) => (l.type === 'poste' || l.type === 'option' ? { ...l, designation: texte } : l));
});
const FRANCHISE = CAS.find((c) => c.nom === 'E5 en franchise de TVA');
const CAS_TROIS = [
  { nom: 'E1 — Exemple : 1 ligne', donnees: E1 },
  { nom: 'E5 — Exemple : 5 postes (9 lignes)', donnees: E5 },
  { nom: 'E60 — Exemple : 60 lignes', donnees: E60 },
  { nom: 'ET — Exemple : tout urgent', donnees: ET },
  { nom: 'EN — Exemple : bâtiment neuf', donnees: EN },
  /* Les pages attendues : celles que la mesure du 05/12 a relevées sous
     Chromium, à l'échelle d'iOS (« 5 postes » sans logo : 5 / 5 / 4 ; le
     logo, au-dessus de l'en-tête, n'ajoute aucune page ici). Indicatif :
     l'iPhone découpe autrement. */
  { nom: 'EL — Exemple : avec un logo', donnees: EL, logo: true, pagesAttendues: { epure: 5, classique: 5, compact: 4 } },
  { nom: 'E60, désignations de 116 caractères', donnees: designationsDe(E60, DESIGNATION_LONGUE) },
  { nom: 'E5 en franchise de TVA', donnees: FRANCHISE && FRANCHISE.donnees, franchise: true },
  {
    nom: 'Classique aux extrêmes : un prix et un total au plafond, une quantité au plafond',
    extremes: true,
    donnees: varier(E1, (d) => {
      const l = d.devisLu.lignes.find((x) => x.type === 'poste');
      /* 99 999,999 forfaits × 0,01 € HT à 20 % : 1 000,00 € HT, 1 200,00 €
         TTC ; le reste du plafond va au prix, « sans TVA », pour que le TTC
         du devis tombe EXACTEMENT sur le plafond. L'unité « forfait » (M1
         bis, K7) : « 99 999,999 forfaits » est la quantité la plus large que
         la base permette ; « m linéaires » se coupe à son espace, et la
         mesure ne voyait pas le débordement des forfaits. */
      d.devisLu.lignes = [
        { ...l, id: `${l.id.slice(0, -3)}901`, ordre: 1000, designation: 'Prix et total au plafond', unite: 'u',
          quantiteMilliemes: 1000, prixUnitaireCentimes: PLAFOND_CENTIMES - 120000, tauxTvaCentiemes: 0 },
        { ...l, id: `${l.id.slice(0, -3)}902`, ordre: 2000, designation: 'Quantité au plafond', unite: 'forfait',
          quantiteMilliemes: QUANTITE_MAX_MILLIEMES, prixUnitaireCentimes: 1, tauxTvaCentiemes: 2000 },
      ];
    }),
  },
  { nom: 'E1, une désignation de 2 000 caractères', donnees: designationsDe(E1, DESIGNATION_2000), longue: true },
];

titre(`I bis. Les trois présentations (M1) — ${CAS_TROIS.length} cas × ${LES_TROIS.length}, à l’échelle d’iOS`);
verifier('la désignation de 2 000 caractères en fait bien 2 000 (le plafond de la base)', [...DESIGNATION_2000].length === 2000,
  String([...DESIGNATION_2000].length));
const pageMesure = await navigateur.newPage({ viewport: { width: LARGEUR_IOS_PX, height: 1000 } });
await pageMesure.emulateMedia({ media: 'print' });
/* LA MISE EN PAGE, relue élément par élément à la largeur d'iOS : ce qui
   déborde de sa case (un texte plus large que la case ne se coupe pas : il
   sort), ce qui passe sur deux lignes, l'alignement de chaque titre de
   colonne sur sa case, et la plus haute des lignes. */
const mesurerLaMiseEnPage = async (html) => {
  await pageMesure.setContent(html, { waitUntil: 'load' });
  await pageMesure.evaluate(() => document.fonts.ready);
  return pageMesure.evaluate(() => {
    const lignesDe = (e) => {
      const r = document.createRange();
      r.selectNodeContents(e);
      return new Set([...r.getClientRects()].map((x) => Math.round(x.top))).size;
    };
    const CASES = '.ligne-montant, .col-quantite, .col-prix, .col-tva, .titre-somme, .entete-designation, .entete-quantite, .entete-prix, .entete-tva, .entete-montant';
    const deborde = [];
    const deuxLignes = [];
    document.querySelectorAll(CASES).forEach((e) => {
      const quoi = `${e.className} « ${e.textContent.trim().slice(0, 40)} »`;
      if (e.scrollWidth > e.clientWidth + 0.5) deborde.push(quoi);
      if (e.textContent.trim() && lignesDe(e) > 1) deuxLignes.push(quoi);
    });
    const PAIRES = [['entete-designation', 'ligne-texte'], ['entete-quantite', 'col-quantite'], ['entete-prix', 'col-prix'],
      ['entete-tva', 'col-tva'], ['entete-montant', 'ligne-montant']];
    const desalignes = [];
    const rangees = [...document.querySelectorAll('.colonnes-entete')];
    /* CHAQUE ligne à colonnes, contre la rangée de titres qui la précède —
       pas seulement la première après les titres (M1 bis, K7 : la quantité
       au plafond est la SECONDE ligne du cas « aux extrêmes », et une case
       élargie par le filet n'était pas vue). */
    let t = null;
    for (const e of document.querySelectorAll('.colonnes-entete, .ligne')) {
      if (e.classList.contains('colonnes-entete')) { t = e; continue; }
      const l = e;
      if (!t && !l.querySelector(':scope > [class^="col-"]')) continue;
      for (const [a, b] of PAIRES) {
        const x = t && t.querySelector(`:scope > .${a}`);
        const y = l.querySelector(`:scope > .${b}`);
        if (!x && !y) continue;
        if (!x || !y) { desalignes.push(`${a} / ${b} : l’un sans l’autre`); continue; }
        const rx = x.getBoundingClientRect();
        const ry = y.getBoundingClientRect();
        if (Math.abs(rx.left - ry.left) > 0.05 || Math.abs(rx.right - ry.right) > 0.05) {
          desalignes.push(`${a} [${rx.left.toFixed(2)}, ${rx.right.toFixed(2)}] / ${b} [${ry.left.toFixed(2)}, ${ry.right.toFixed(2)}]`);
        }
      }
    }
    const hauteurs = [...document.querySelectorAll('.ligne')].map((l) => l.getBoundingClientRect().height);
    return {
      deborde,
      deuxLignes,
      desalignes,
      rangees: rangees.map((t) => [...t.children].map((c) => c.className).join(' ')),
      lignes: [...document.querySelectorAll('.ligne')].map((l) => [...l.children].map((c) => c.className).join(' ')),
      tva: document.querySelectorAll('.col-tva, .entete-tva').length,
      plusHaute: hauteurs.length ? Math.max(...hauteurs) : 0,
    };
  });
};
/* LE PDF D'UNE PAGE, tamponné, relu : le nombre de pages, chaque page avec
   sa tête, sa diagonale et son pied, les textes entiers. */
const pdfTamponne = async (html, document, fichier) => {
  const pg = await navigateur.newPage();
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const brut = Buffer.from(await pg.pdf({
    width: A4.A4_MM.largeur, height: A4.A4_MM.hauteur, margin: A4.MARGES_MM, scale: 1.0667,
  }));
  await pg.close();
  const t = await tamponner(PDFLib, brut, { textes: document.marques, numeroAffiche: document.numeroAffiche, a4: A4 });
  writeFileSync(`${fichier}.pdf`, t.octets);
  const brutTexte = lancer('pdftotext', ['-enc', 'UTF-8', '-raw', `${fichier}.pdf`, '-']);
  const pages = brutTexte.split('\f').slice(0, t.pages);
  const marquesManquantes = [];
  pages.forEach((brute, i) => {
    const k = i + 1;
    const p = net(brute);
    if (p.split(MARQUE_APERCU).length - 1 < (k === 1 ? 2 : 1)) marquesManquantes.push(`tête p. ${k}`);
    if (!brute.split('\n').some((l) => l.trim() === DIAGONALE)) marquesManquantes.push(`diagonale p. ${k}`);
    if (!p.includes(net(pied(document.numeroAffiche, k, t.pages)))) marquesManquantes.push(`pied p. ${k}`);
  });
  return { N: t.pages, pages, tout: net(brutTexte), marquesManquantes };
};

const tableauDesPages = [];
for (const [rang, c] of CAS_TROIS.entries()) {
  titre(`I bis.${rang + 1} ${c.nom}`);
  if (!verifier('le cas existe', !!c.donnees)) continue;
  const parDefaut = composerLApercu(c.donnees, MAINTENANT, POLICES_DEVIS);
  const ligneDuTableau = { cas: c.nom };
  for (const p of LES_TROIS) {
    let compose;
    try {
      compose = composerLApercu(c.donnees, MAINTENANT, POLICES_DEVIS, { presentation: p });
    } catch (e) {
      verifier(`${NOM_DE[p]} : la chaîne compose la page`, false, String(e && e.stack));
      continue;
    }
    if (!verifier(`${NOM_DE[p]} : la chaîne compose la page, et dit sa présentation`, compose && compose.ok === true && compose.presentation === p,
      JSON.stringify(compose && { raison: compose.raison, presentation: compose.presentation }))) continue;
    const { document, html } = compose;
    const aUneLigne = (document.decompte || []).some((e) => e.genre === 'ligne');
    if (p === 'epure') {
      verifier('Épuré : la page nommée « epure » est la page composée sans présentation', !!parDefaut && parDefaut.ok && html === parDefaut.html);
    } else {
      verifier(`${NOM_DE[p]} : la page n’est pas celle d’Épuré`, !!parDefaut && parDefaut.ok && html !== parDefaut.html);
    }
    if (p === 'classique' && aUneLigne) {
      verifier('Classique : les titres des colonnes et les cases sont dans la page',
        html.includes('class="colonnes-entete"') && html.includes('class="col-quantite"') && html.includes('class="col-prix"'));
    }
    if (p === 'compact') verifier('Compact : la désignation se met en ligne', html.includes('.designation { display: inline; }'));
    if (c.logo) {
      verifier(`${NOM_DE[p]} : la page porte le logo — UNE image, PNG, celle du sixième exemple`,
        (html.match(/<img\b/g) || []).length === 1 && html.includes(`src="data:image/png;base64,${EL.logo.base64}"`));
    }
    const fichier = path.join(DOSSIER, `trois-${String(rang + 1).padStart(2, '0')}-${p}`);
    writeFileSync(`${fichier}.html`, html);
    let lu;
    try {
      lu = await pdfTamponne(html, document, fichier);
    } catch (e) {
      verifier(`${NOM_DE[p]} : le PDF se fait et se tamponne`, false, String(e && e.message));
      continue;
    }
    verifier(`${NOM_DE[p]} : chaque page porte sa tête, sa diagonale et son pied (${lu.N} pages)`, lu.marquesManquantes.length === 0,
      lu.marquesManquantes.join(', '));
    const absents = textesEntiers(document).filter((x) => !lu.tout.includes(net(x)));
    /* La ligne de 2 000 caractères peut être COUPÉE entre deux pages dans
       Classique (P8, dit et pas corrigé en M1) : sa coupure se RELÈVE plus
       bas, elle ne se refuse pas ici. */
    if (!c.longue) {
      verifier(`${NOM_DE[p]} : chaque désignation, titre et réserve se lit ENTIER dans le PDF`, absents.length === 0,
        absents.map((x) => `« ${x.slice(0, 80)} »`).join(' | '));
    }
    const m = await mesurerLaMiseEnPage(html);
    verifier(`${NOM_DE[p]} : aucune case ne déborde (quantité, prix, TVA, total, sous-total, titres des colonnes)`, m.deborde.length === 0,
      m.deborde.slice(0, 6).join(' | '));
    if (p === 'classique') {
      verifier('Classique : chaque titre de colonne a exactement la largeur de SA case (au vingtième de px)', m.desalignes.length === 0,
        m.desalignes.slice(0, 6).join(' | '));
    } else {
      verifier(`${NOM_DE[p]} : aucune rangée de titres, aucune case`, m.rangees.length === 0 && !m.lignes.some((l) => /col-/.test(l)),
        JSON.stringify(m.rangees.slice(0, 2)));
    }
    if (c.franchise && p === 'classique') {
      verifier('franchise (P16) : quatre colonnes — ni « TVA » dans les titres, ni case de TVA dans les lignes',
        m.tva === 0 && m.rangees.length > 0 && m.rangees.every((r) => r === 'entete-designation entete-quantite entete-prix entete-montant')
        && m.lignes.every((l) => l === 'ligne-texte col-quantite col-prix ligne-montant'), JSON.stringify({ tva: m.tva, rangees: m.rangees.slice(0, 2), lignes: m.lignes.slice(0, 2) }));
    }
    if (c.extremes && p === 'classique') {
      verifier('aux extrêmes : les cases portent bien les montants et la quantité au plafond',
        sansInsecables(html).includes('99 999,999 forfaits') && sansInsecables(html).includes('99 998 799,99 €')
        && html.includes('sans TVA'),
        'la variante ne porte pas ce qu’elle doit porter');
      noter('aux extrêmes, ce qui passe sur deux lignes', m.deuxLignes.join(' | ') || 'rien');
    }
    if (c.longue) {
      const coupee = !lu.pages.some((pg) => net(pg).includes(net(DESIGNATION_2000)));
      noter(`la ligne de 2 000 caractères, ${NOM_DE[p]}`, `${mmSurLePapier(m.plusHaute).toFixed(0)} mm de haut sur le papier, ${lu.N} pages, `
        + `${coupee ? 'COUPÉE entre deux pages' : 'entière sur une page'}`);
      ligneDuTableau[`${p}Hauteur`] = Math.round(mmSurLePapier(m.plusHaute));
      ligneDuTableau[`${p}Coupee`] = coupee;
    }
    ligneDuTableau[p] = lu.N;
    if (c.pagesAttendues) {
      verifier(`${NOM_DE[p]} : ${c.pagesAttendues[p]} pages, comme relevé le 05/12 sous Chromium à l’échelle d’iOS (${lu.N})`,
        lu.N === c.pagesAttendues[p]);
    }
    ligneDuTableau[`${p}DeuxLignes`] = m.deuxLignes.length;
    if (m.deuxLignes.length && !c.extremes) noter(`${NOM_DE[p]}, sur deux lignes`, m.deuxLignes.slice(0, 4).join(' | '));
  }
  noter('pages (Épuré / Classique / Compact)', LES_TROIS.map((p) => ligneDuTableau[p] ?? '?').join(' / '));
  tableauDesPages.push(ligneDuTableau);
}
await pageMesure.close();
releve.push({ troisPresentations: tableauDesPages });

/* I ter. « CLASSIQUE » : CHAQUE PALIER, PAR SA PLUS LONGUE VALEUR (M1 bis,
   décision du 02/12/2026 : les colonnes de chiffres ajustées au devis).
   Des lignes aux bornes de la base (une quantité de chaque unité jusqu'à
   99 999,999 ; un prix de 1 à 8 chiffres ; le total d'une option à chaque
   taux ; chaque taux, et la ligne sans taux), au réel ET en franchise, une
   page par ligne. La RÈGLE du gabarit (`palierDe`) range chaque valeur dans
   son palier ; pour chaque (régime, colonne, palier), les pages des valeurs
   les plus LONGUES (plus bas, en trois sens) sont mesurées ici, sous Chromium :
   aucun texte ne sort de sa case (au vingtième de px), chaque case a la
   largeur que la page déclare (le « filet » — `table-layout: auto` — ne
   joue jamais), et chaque case d'une ligne est alignée sur le titre de sa
   colonne (au vingtième de px). Sous WebKit, la tolérance serait 0,1 px
   (C5) ; ce balayage ne tourne que sous Chromium, qui dessine l'espace à
   550 unités, plus étroite que les 576 de l'iPhone : la règle, elle,
   compte 576 (l'oracle de `verifier-apercu`, C.11.8, le tient).
   LES LIGNES À PRÉCISIONS (relecture de M1 bis, CONTROLES-1, fermé à
   l'étape 0 de M2) : chaque page a sa jumelle, dont la ligne qui porte la
   valeur a ses précisions — un poste « fourniture non comprise ·
   réparation urgente », une option « fourniture non comprise » (la base
   refuse l'urgence sur une option). Les plus longues valeurs se retiennent
   par (régime, colonne, palier) ET par genre de ligne (simple, à
   précisions) : sans cela, la jumelle, de mêmes valeurs, ne serait jamais
   retenue, et une règle qui sauterait les lignes à précisions passerait
   (MESURÉ par la relecture de M1 bis : 366 justes, 0 en échec). */
titre('I ter. Classique : chaque palier, par sa plus longue valeur, en lignes simples et à précisions (M1 bis, CONTROLES-1)');
const NEUFS_B = (k) => 10 ** k - 1;
const UNITES_DU_BALAYAGE = ['m2', 'm3', 'm', 'u', 'h', 'jour', 'forfait'];
const unitesDuTexte = (t) => [...t].reduce((s, c) => {
  const a = AVANCES[c.codePointAt(0).toString(16)];
  return s === null || a === undefined ? null : s + a;
}, 0);
const candidatsDuBalayage = [];
const GENRES_DE_LIGNE = ['simple', 'à précisions'];
/* Le genre d'une ligne du DOCUMENT : lu dans ses cases, jamais dans le nom
   de la page. */
const genreDeLaLigne = (x) => (x.cases && x.cases.precisions != null ? 'à précisions' : 'simple');
for (const regime of ['reel', 'franchise']) {
  const tauxDeBase = regime === 'reel' ? 2000 : 0;
  /* La jumelle : la DERNIÈRE ligne (celle qui porte la valeur) avec ses
     précisions. */
  const aPrecisions = (lignes) => lignes.map((x, k) => (k < lignes.length - 1 ? x
    : { ...x, fournitureNonComprise: true, ...(x.type === 'option' ? {} : { urgence: true }) }));
  const ajouter = (nom, lignes) => {
    ajouterUne(nom, lignes);
    ajouterUne(`${nom}, à précisions`, aPrecisions(lignes));
  };
  const ajouterUne = (nom, lignes) => {
    let donnees = null;
    try {
      donnees = varier(E1, (d) => {
        if (regime === 'franchise') d.emetteur = { ...d.emetteur, regime_tva: 'franchise' };
        const l = d.devisLu.lignes.find((x) => x.type === 'poste');
        d.devisLu.lignes = lignes.map((x, k) => ({
          ...l, id: `${l.id.slice(0, -3)}${String(700 + k)}`, ordre: 1000 * (k + 1), designation: nom, type: 'poste',
          unite: 'u', quantiteMilliemes: 1000, prixUnitaireCentimes: 100, tauxTvaCentiemes: tauxDeBase,
          offert: false, urgence: false, fournitureNonComprise: false, ...x,
        }));
      });
    } catch {
      return; /* au-delà d'un plafond de la base : la base la refuserait */
    }
    candidatsDuBalayage.push({ regime, nom, donnees });
  };
  for (const unite of UNITES_DU_BALAYAGE) {
    for (let e = 1; e <= 5; e += 1) {
      for (let dd = 0; dd <= 3; dd += 1) {
        for (const entier of (e === 1 ? [1, 9] : [NEUFS_B(e)])) {
          const q = entier * 1000 + (dd === 0 ? 0 : NEUFS_B(dd) * 10 ** (3 - dd));
          ajouter(`quantité ${q} ${unite}`, [{ unite, quantiteMilliemes: q }]);
        }
      }
    }
  }
  const lesTaux = regime === 'reel' ? [2000, 1000, 550, 0] : [0];
  for (let k = 1; k <= 8; k += 1) {
    for (const t of lesTaux) {
      ajouter(`prix à ${k} chiffres, taux ${t}`, [{ prixUnitaireCentimes: NEUFS_B(k) * 100 + 99, tauxTvaCentiemes: t }]);
      ajouter(`option à ${k} chiffres, taux ${t}`, [{}, { type: 'option', prixUnitaireCentimes: NEUFS_B(k) * 100 + 99, tauxTvaCentiemes: t }]);
    }
  }
  ajouter('poste offert', [{ offert: true }]);
  ajouter('option offerte', [{}, { type: 'option', offert: true }]);
  if (regime === 'reel') ajouter('ligne sans taux', [{ tauxTvaCentiemes: null }]);
}
/* La règle range chaque valeur ; on garde, par (régime, colonne, palier),
   les pages des valeurs les plus LONGUES, en trois sens : le MORCEAU le plus
   large (entre deux espaces ordinaires — l'insécable lie : c'est lui qui
   déborderait), la LIGNE la plus large une fois la valeur coupée à la
   largeur du palier, comme la règle la coupe, et le plus d'unités en tout.
   Un seul sens ne suffit pas : « 99 999,999 m linéaires » a plus d'unités
   que « 99 999,999 forfaits », mais se coupe à son espace ; le second ne se
   coupe nulle part (MESURÉ au banc : avec la plus longue en unités seule, le
   palier de 29 mm retiré, « 99 999,999 forfaits » élargissait sa case sans
   que ce balayage la mesure). */
const COLONNES_B = ['quantite', 'prix', 'tva', 'total'];
const capaciteDuPalier = (l) => Math.floor(((20 * l - REGLE_DES_COLONNES.margeVingtiemesDeMm) * REGLE_DES_COLONNES.fraction.vingtiemesDeMm)
  / REGLE_DES_COLONNES.fraction.unites);
const longueurs = (v, l) => {
  const morceaux = v.split(' ').map(unitesDuTexte);
  if (morceaux.some((u) => u === null)) return null;
  const espace = AVANCES['20'];
  const cap = capaciteDuPalier(l);
  let ligne = null;
  let plusLarge = 0;
  for (const u of morceaux) {
    if (ligne !== null && ligne + espace + u <= cap) ligne += espace + u;
    else {
      if (ligne !== null) plusLarge = Math.max(plusLarge, ligne);
      ligne = u;
    }
  }
  plusLarge = Math.max(plusLarge, ligne);
  return { morceau: Math.max(...morceaux), ligne: plusLarge, unites: unitesDuTexte(v) };
};
const SENS = ['morceau', 'ligne', 'unites'];
const retenues = new Map();
const refusesB = [];
const inconnusB = [];
for (const c of candidatsDuBalayage) {
  const compose = composerLApercu(c.donnees, MAINTENANT, POLICES_DEVIS, { presentation: 'classique' });
  if (!compose || compose.ok !== true) {
    refusesB.push(`${c.regime} ${c.nom} : ${JSON.stringify(compose && compose.raison)}`);
    continue;
  }
  const doc = compose.document;
  const lignesDoc = [...(doc.decompte || []).filter((x) => x.genre === 'ligne'), ...((doc.options && doc.options.lignes) || [])];
  for (const x of lignesDoc) {
    const cases = x.cases || {};
    const valeurs = { quantite: cases.quantite, prix: cases.prixUnitaire, tva: cases.tva, total: x.total };
    for (const k of COLONNES_B) {
      const v = valeurs[k];
      if (v == null) continue;
      const palier = palierDe(v, PALIERS_CLASSIQUE[k], REGLE_DES_COLONNES.uneLigneJusqua[k]);
      const mesure = longueurs(v, palier);
      if (!mesure) {
        inconnusB.push(`${c.regime} ${k} « ${v} »`);
        continue;
      }
      const genre = genreDeLaLigne(x);
      const cle = `${c.regime}|${k}|${palier}|${genre}`;
      if (!retenues.has(cle)) retenues.set(cle, {});
      const r = retenues.get(cle);
      for (const sens of SENS) {
        if (!r[sens] || mesure[sens] > r[sens].mesure[sens]) {
          r[sens] = { regime: c.regime, colonne: k, palier, genre, valeur: v, mesure, html: compose.html, largeurs: largeursDeClassique(lignesDoc) };
        }
      }
    }
  }
}
verifier('chaque valeur du balayage n’a que des caractères de la table des avances', inconnusB.length === 0, inconnusB.slice(0, 4).join(' | '));
/* Les pages à mesurer : par palier, une à trois (les sens qui désignent la
   même valeur n'en font qu'une). */
const aMesurer = [];
for (const r of retenues.values()) {
  const vues = new Set();
  for (const sens of SENS) {
    const x = r[sens];
    if (!vues.has(x.valeur)) {
      vues.add(x.valeur);
      aMesurer.push(x);
    }
  }
}
verifier(`les ${candidatsDuBalayage.length} pages du balayage se composent toutes (aucun refus)`, refusesB.length === 0, refusesB.slice(0, 4).join(' | '));
const paliersAtteints = (regime, k, genre = 'simple') => PALIERS_CLASSIQUE[k].filter((p) => retenues.has(`${regime}|${k}|${p}|${genre}`));
const sansValeur = [];
const ecartsDesGenres = [];
for (const regime of ['reel', 'franchise']) {
  for (const k of COLONNES_B) {
    if (regime === 'franchise' && k === 'tva') continue;
    const manquants = PALIERS_CLASSIQUE[k].filter((p) => !retenues.has(`${regime}|${k}|${p}|simple`));
    if (manquants.length) sansValeur.push(`${regime} ${k} : ${manquants.join(', ')} mm`);
    const simples = paliersAtteints(regime, k, 'simple').join('·');
    const aPrecisions = paliersAtteints(regime, k, 'à précisions').join('·');
    if (simples !== aPrecisions) ecartsDesGenres.push(`${regime} ${k} : simples ${simples || '—'}, à précisions ${aPrecisions || '—'}`);
  }
}
/* Chaque palier qu'une ligne simple atteint, une ligne à précisions
   l'atteint aussi : sinon, la jumelle ne mesure pas ce palier-là. */
verifier('les lignes à précisions atteignent, régime par régime et colonne par colonne, les mêmes paliers que les lignes simples',
  ecartsDesGenres.length === 0 && GENRES_DE_LIGNE.every((g) => [...retenues.keys()].some((c) => c.endsWith(`|${g}`))),
  ecartsDesGenres.join(' | '));
noter('paliers atteints par une valeur (réel)', COLONNES_B.map((k) => `${k} ${paliersAtteints('reel', k).join('·')}`).join(' ; '));
noter('paliers atteints par une valeur (franchise)', COLONNES_B.filter((k) => k !== 'tva').map((k) => `${k} ${paliersAtteints('franchise', k).join('·')}`).join(' ; '));
noter('paliers sans aucune valeur du balayage', sansValeur.join(' | ') || 'aucun');
const pageBalayage = await navigateur.newPage({ viewport: { width: LARGEUR_IOS_PX, height: 1000 } });
await pageBalayage.emulateMedia({ media: 'print' });
const fautesB = [];
const relevesB = [];
for (const x of aMesurer) {
  await pageBalayage.setContent(x.html, { waitUntil: 'load' });
  await pageBalayage.evaluate(() => document.fonts.ready);
  const r = await pageBalayage.evaluate((largeurs) => {
    const PX = 96 / 25.4;
    const TOL = 0.05;
    const PAIRES = [['quantite', 'col-quantite', 'entete-quantite'], ['prix', 'col-prix', 'entete-prix'],
      ['tva', 'col-tva', 'entete-tva'], ['total', 'ligne-montant', 'entete-montant']];
    const contenu = (e) => {
      const r0 = e.getBoundingClientRect();
      const s = getComputedStyle(e);
      const n = (p) => parseFloat(s[p]) || 0;
      return { gauche: r0.left + n('borderLeftWidth') + n('paddingLeft'), droite: r0.right - n('borderRightWidth') - n('paddingRight') };
    };
    const fautes = [];
    let tete = null;
    let lignesVues = 0;
    for (const e of document.querySelectorAll('.colonnes-entete, .ligne')) {
      if (e.classList.contains('colonnes-entete')) { tete = e; continue; }
      if (!e.querySelector(':scope > .col-quantite')) continue;
      lignesVues += 1;
      for (const [k, c, t] of PAIRES) {
        const y = e.querySelector(`:scope > .${c}`);
        if (!y) continue;
        const b = contenu(y);
        const voulu = largeurs[k] * PX;
        if (Math.abs((b.droite - b.gauche) - voulu) > TOL) fautes.push(`${k} : case de ${((b.droite - b.gauche) / PX).toFixed(3)} mm, la page en déclare ${largeurs[k]}`);
        if (y.textContent.trim()) {
          const g = document.createRange();
          g.selectNodeContents(y);
          for (const q of g.getClientRects()) {
            if (q.left < b.gauche - TOL || q.right > b.droite + TOL) {
              fautes.push(`${k} « ${y.textContent.trim()} » sort de sa case de ${(Math.max(b.gauche - q.left, q.right - b.droite) / PX).toFixed(3)} mm`);
              break;
            }
          }
        }
        const x = tete && tete.querySelector(`:scope > .${t}`);
        if (!x) { fautes.push(`${k} : aucun titre de colonne au-dessus`); continue; }
        const rx = x.getBoundingClientRect();
        const ry = y.getBoundingClientRect();
        if (Math.abs(rx.left - ry.left) > TOL || Math.abs(rx.right - ry.right) > TOL) {
          fautes.push(`${k} désalignée : titre [${rx.left.toFixed(2)}, ${rx.right.toFixed(2)}] / case [${ry.left.toFixed(2)}, ${ry.right.toFixed(2)}]`);
        }
      }
    }
    if (!lignesVues) fautes.push('aucune ligne à colonnes dans la page');
    return { fautes, lignesVues };
  }, x.largeurs);
  relevesB.push(`${x.regime} ${x.colonne} ${x.palier} mm (${x.genre}) « ${x.valeur.replace(/\s/g, '·')} »`);
  r.fautes.forEach((f) => fautesB.push(`${x.regime} ${x.colonne} ${x.palier} mm (${x.genre}) « ${x.valeur.replace(/\s/g, '·')} » : ${f}`));
}
await pageBalayage.close();
verifier(`les ${retenues.size} paliers atteints (lignes simples et à précisions), chacun par ses plus longues valeurs (${aMesurer.length} pages : le morceau, la ligne, les unités), au réel et en franchise : aucun texte ne sort de sa case, `
  + 'chaque case a la largeur déclarée (le filet ne joue pas), chaque case est alignée sur son titre (au vingtième de px, Chromium)',
fautesB.length === 0 && retenues.size > 20, fautesB.slice(0, 6).join(' | '));
noter('le balayage', `${candidatsDuBalayage.length} pages composées, ${aMesurer.length} mesurées`);
releve.push({ balayageDesPaliers: relevesB, paliersSansValeur: sansValeur });

/* ================================================================== */
/*  I quater. LA PAGE D'UN DEVIS VALIDÉ (2c-3b-2, cahier 2c-3b §4.8, §4.9) */
/* ================================================================== */
/* L'exemple « devis validé » d'Opus Dev, dans les trois présentations, par
   LA seconde porte de l'application (`composerLeDevisValide`, mode
   `exemple`), mis en pages à l'échelle d'iOS, puis le VRAI tampon validé
   (`tamponnerValide`) : aucun « APERÇU » nulle part, le numéro ÉCRIT et la
   date du bloc, la tête et le pied de chaque page. Puis le rang à cinq
   chiffres (rien ne déborde), « 0001 » à la largeur de « 0000 » (indicatif,
   Chromium), et K.6 : la page validée et l'aperçu ont le MÊME nombre de
   pages et la MÊME dernière ligne de texte sur chaque page — sur les six
   exemples et le balayage « 5 postes + 0 à 45 postes », × 3 présentations.
   Les oracles sont ÉCRITS ICI (K11) : le numéro, la date, les marques. */
const NUMERO_VALIDE = 'DEV-2026-0001';
const DATE_VALIDEE = 'Date : 10/12/2026';
const piedValide = (k, total) => `Devis ${NUMERO_VALIDE} — Page ${k} sur ${total}`;
/* Le bloc qu'une validation FIGERAIT pour des données d'exemple : ses faits
   par le miroir de la base (`faitsDuDevis`, au même instant que l'aperçu),
   le statut de l'exemple, les versions de CETTE application. */
const blocValideDe = (donnees, maintenant, numero) => {
  const r = faitsDuDevis({
    devisLu: donnees.devisLu, entreprise: donnees.entreprise, emetteur: donnees.emetteur, assurances: donnees.assurances,
    tarifs: donnees.tarifs, preuveTva: donnees.preuveTva, lieux: donnees.lieux, labels: donnees.labels,
    sousTraitants: donnees.sousTraitants, client: donnees.client, maintenant,
  });
  if (!r || !r.ok) throw new Error('les faits de l’exemple ne se composent pas');
  const id = donnees.devisLu.devis.id;
  return {
    bloc: { devis_id: id, instantane: r.faits, statut_document: donnees.statut, composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit },
    devis: { id, numero },
    logo: donnees.logo ?? null,
  };
};

titre('I quater. La page d’un devis VALIDÉ (2c-3b-2) — l’exemple d’Opus Dev, le rang à cinq chiffres, K.6');
const EV = await EXEMPLES.exempleDevisValide();
verifier('l’exemple « devis validé » se fabrique : le bloc de « 5 postes », DEV-2026-0001, le jour du 10/12/2026, sans logo',
  !!EV && EV.ok === true && EV.donnees.devis.numero === NUMERO_VALIDE && EV.donnees.bloc.instantane.jour === '2026-12-10'
  && EV.donnees.logo === null && EV.donnees.bloc.statut_document === 'essai',
  JSON.stringify(EV && EV.ok && { numero: EV.donnees.devis.numero, jour: EV.donnees.bloc.instantane.jour }));
for (const p of LES_TROIS) {
  if (!EV || !EV.ok) break;
  let c;
  try {
    c = composerLeDevisValide(EV.donnees, POLICES_DEVIS, { mode: 'exemple', presentation: p });
  } catch (e) {
    verifier(`exemple validé, ${NOM_DE[p]} : la seconde porte compose la page`, false, String(e && e.stack));
    continue;
  }
  if (!verifier(`exemple validé, ${NOM_DE[p]} : la seconde porte compose la page, VALIDÉE, dans sa présentation`,
    !!c && c.ok === true && c.valide === true && c.presentation === p, JSON.stringify(c && { raison: c.raison, detail: c.detail }))) continue;
  const { document, html } = c;
  const fichier = path.join(DOSSIER, `valide-${p}`);
  writeFileSync(`${fichier}.html`, html);
  verifier(`exemple validé, ${NOM_DE[p]} : la page ne porte ni « APERÇU » ni le numéro en attente ; elle porte le numéro, la date du bloc et la marque d’exemple`,
    !html.includes('APERÇU') && !html.includes('····') && html.includes('<span class="rang">0001</span>') && html.includes(DATE_VALIDEE)
    && html.includes(MARQUE_EXEMPLE) && html.includes(MARQUE_ESSAI));
  const pg = await navigateur.newPage();
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  const brut = Buffer.from(await pg.pdf({ width: A4.A4_MM.largeur, height: A4.A4_MM.hauteur, margin: A4.MARGES_MM, scale: 1.0667 }));
  await pg.close();
  let t;
  try {
    t = await tamponnerValide(PDFLib, brut, { textes: document.marques, numeroAffiche: document.numeroAffiche, a4: A4 });
  } catch (e) {
    verifier(`exemple validé, ${NOM_DE[p]} : le tampon validé se pose`, false, String(e && e.message));
    continue;
  }
  writeFileSync(`${fichier}.pdf`, t.octets);
  const brutTexte = lancer('pdftotext', ['-enc', 'UTF-8', '-raw', `${fichier}.pdf`, '-']);
  const pages = brutTexte.split('\f').slice(0, t.pages);
  const tout = net(brutTexte);
  const manques = [];
  pages.forEach((brute, i) => {
    const k = i + 1;
    const pp = net(brute);
    if (!pp.includes(MARQUE_ESSAI) || !pp.includes(MARQUE_EXEMPLE)) manques.push(`tête p. ${k}`);
    if (!pp.includes(net(piedValide(k, t.pages)))) manques.push(`pied p. ${k}`);
    if (brute.includes('APERÇU')) manques.push(`« APERÇU » p. ${k}`);
    if (brute.includes('····')) manques.push(`« ···· » p. ${k}`);
  });
  verifier(`exemple validé, ${NOM_DE[p]} : sur CHAQUE page (${t.pages}), la tête (essai, exemple) et le pied « Devis DEV-2026-0001 — Page k sur N », aucune diagonale ni « APERÇU »`,
    t.pages > 0 && manques.length === 0, manques.join(', '));
  /* Le rang est une boîte à lui (`.rang`, `position: relative`) : la lecture
     « brute » le range plus loin ; la lecture À LA PLACE (`-layout`) le lit
     sur la ligne du numéro, comme un lecteur. */
  const ligneDuNumero = lancer('pdftotext', ['-enc', 'UTF-8', '-layout', '-f', '1', '-l', '1', `${fichier}.pdf`, '-'])
    .split('\n').find((l) => l.includes('N° DEV-2026-')) || '';
  verifier(`exemple validé, ${NOM_DE[p]} : la page 1 dit « N° DEV-2026-0001 » d’un trait, et « ${DATE_VALIDEE} »`,
    /N°\s*DEV-2026-0001\b/.test(ligneDuNumero) && net(pages[0]).includes(DATE_VALIDEE), ligneDuNumero);
  const absents = textesEntiers(document).filter((x) => !tout.includes(net(x)));
  verifier(`exemple validé, ${NOM_DE[p]} : chaque désignation, titre et réserve se lit ENTIER`, absents.length === 0,
    absents.map((x) => `« ${x} »`).join(' | '));
  const lignesF = lancer('pdffonts', [`${fichier}.pdf`]).split('\n').slice(2).filter(Boolean);
  const embarqueeV = (re) => lignesF.some((l) => re.test(l.split(/\s+/)[0]) && /\byes\b/.test(l.split(/\s+/).slice(-5).join(' ')));
  verifier(`exemple validé, ${NOM_DE[p]} : \`pdffonts\` — Inter et Oswald, embarquées`, embarqueeV(/Inter/i) && embarqueeV(/Oswald/i));
  noter(`exemple validé, ${NOM_DE[p]} : pages`, String(t.pages));
}

/* LE RANG À CINQ CHIFFRES, ET « 0001 » À LA LARGEUR DE « 0000 ». La boîte du
   numéro (`.numero`, `white-space: nowrap`) dans sa colonne, à la largeur
   d'iOS : un rang de cinq chiffres ne déborde ni de sa colonne ni de la page
   — refusé sinon. Et la boîte du rang (`.rang`) : « 0001 » (validé) contre
   le gabarit invisible « 0000 » (aperçu), au centième de px — INDICATIF :
   Chromium n'est pas l'iPhone. */
const pageNumero = await navigateur.newPage({ viewport: { width: LARGEUR_IOS_PX, height: 1000 } });
await pageNumero.emulateMedia({ media: 'print' });
const mesurerLeNumero = async (html) => {
  await pageNumero.setContent(html, { waitUntil: 'load' });
  await pageNumero.evaluate(() => document.fonts.ready);
  return pageNumero.evaluate(() => {
    const n = document.querySelector('.numero');
    const r = document.querySelector('.rang');
    if (!n || !r) return null;
    const bn = n.getBoundingClientRect();
    const parent = n.parentElement;
    const bp = parent.getBoundingClientRect();
    return {
      numero: [bn.left, bn.right], colonne: [bp.left, bp.right], rang: r.getBoundingClientRect().width,
      deborde: parent.scrollWidth > parent.clientWidth + 0.5 || bn.right > bp.right + 0.5 || bn.left < bp.left - 0.5
        || bn.right > document.documentElement.clientWidth + 0.5,
      lignes: new Set([...(() => { const g = document.createRange(); g.selectNodeContents(n); return g.getClientRects(); })()].map((x) => Math.round(x.top))).size,
    };
  });
};
if (EV && EV.ok) {
  for (const p of LES_TROIS) {
    const c5 = composerLeDevisValide({ ...EV.donnees, devis: { ...EV.donnees.devis, numero: 'DEV-2026-12345' } }, POLICES_DEVIS,
      { mode: 'exemple', presentation: p });
    const c4 = composerLeDevisValide(EV.donnees, POLICES_DEVIS, { mode: 'exemple', presentation: p });
    const ca = composerLApercu(E5, MAINTENANT, POLICES_DEVIS, { presentation: p });
    if (!verifier(`rang à cinq chiffres, ${NOM_DE[p]} : la page se compose (« DEV-2026-12345 »)`,
      !!c5 && c5.ok && c5.html.includes('<span class="rang">12345</span>') && !!c4 && c4.ok && !!ca && ca.ok)) continue;
    const m5 = await mesurerLeNumero(c5.html);
    const m4 = await mesurerLeNumero(c4.html);
    const ma = await mesurerLeNumero(ca.html);
    verifier(`rang à cinq chiffres, ${NOM_DE[p]} : le numéro tient d’un trait dans sa colonne et dans la page (à ${LARGEUR_IOS_PX} px, Chromium)`,
      !!m5 && m5.deborde === false && m5.lignes === 1 && !!m4 && m4.deborde === false, JSON.stringify({ m5, m4 }));
    if (m4 && ma) {
      noter(`« 0001 » (validé) contre « 0000 » (le gabarit de l’aperçu), ${NOM_DE[p]}`,
        `${m4.rang.toFixed(2)} px contre ${ma.rang.toFixed(2)} px (écart ${(m4.rang - ma.rang).toFixed(2)} px ; Chromium, indicatif)`);
    }
  }
}

await pageNumero.close();

/* K.6 — LES COUPURES (cahier 2c-3b §4.5, PT-1). K.1 (`verifier-apercu`)
   prouve le TEXTE de la page validée ; ceci prouve la PAGE : même nombre de
   pages, et même dernière ligne de texte sur chaque page (`pdftotext
   -layout`), entre l'aperçu (`composerLApercu`) et la page validée
   (`composerLeDevisValide`) des MÊMES données, à l'échelle d'iOS. Les PDF
   SANS tampon (le tampon écrit dans la marge : il ne déplace rien). Les
   seules différences de TEXTE attendues — le numéro écrit ou en attente,
   la date — sont ramenées à une même forme avant de comparer : ce sont les
   coupures qu'on compare, pas les mots (K.1 les compare). 0 écart attendu
   (MESURÉ par la v2 du cahier, sous Chromium) ; un écart est un REFUS. */
const pdfSansTampon = async (pg, html) => {
  await pg.setContent(html, { waitUntil: 'load' });
  await pg.evaluate(() => document.fonts.ready);
  return Buffer.from(await pg.pdf({ width: A4.A4_MM.largeur, height: A4.A4_MM.hauteur, margin: A4.MARGES_MM, scale: 1.0667 }));
};
const normaliser = (l) => l.replace(/DEV-\d{4}-(?:\d{4,}|····)/g, 'DEV-NUMERO')
  .replace(/Date : (?:\d{2}\/\d{2}\/\d{4}|le jour où ce devis sera remis)/g, 'Date : JOUR').replace(/\s+/g, ' ').trim();
const finsDesPages = (pdf, nom) => {
  const f = path.join(DOSSIER, `k6-${nom}.pdf`);
  writeFileSync(f, pdf);
  const pagesK = lancer('pdftotext', ['-enc', 'UTF-8', '-layout', f, '-']).split('\f');
  const vraies = pagesK.filter((x, i) => i < pagesK.length - 1 || x.trim());
  return vraies.map((x) => { const ls = x.split('\n').map(normaliser).filter(Boolean); return ls[ls.length - 1] || ''; });
};
const pageK6 = await navigateur.newPage();
const ecartsK6 = [];
let casK6 = 0;
/* LES VARIANTES (relecture de 2c-3b-2, PAGE-2, MESURÉ) : jusque-là, chaque
   devis de K.6 était composé en mode « exemple », statut « essai » — la
   boîte des marques toujours [réservée, essai, exemple]. Jamais la boîte
   d'un VRAI devis validé (mode « apercu » : [réservée, essai]), ni la boîte
   ENTIÈRE réservée d'un éditeur hors de l'essai (statut « micro » ou
   « societe » : plus aucune marque visible) — la seconde moitié de la mesure
   du cahier §4.5. Une réserve retirée (`.marques-reservees { display:
   none; }`) laissait K.6 à « 0 écart » ; en statut « micro », 127 devis sur
   174 changeaient de coupures. En mode « apercu », un vrai devis validé ne
   reçoit AUCUNE présentation (il prend celle de son bloc) : on la pose dans
   la fiche « Mon entreprise » des DEUX côtés, l'aperçu la lit comme
   présentation enregistrée, la page validée dans son bloc. */
const VARIANTES_K6 = Object.freeze({
  'exemple/essai': { mode: 'exemple', statut: 'essai' },
  'apercu/essai': { mode: 'apercu', statut: 'essai' },
  'apercu/micro': { mode: 'apercu', statut: 'micro' },
  'apercu/societe': { mode: 'apercu', statut: 'societe' },
});
const parVariante = {};
const comparerK6 = async (nom, donneesDeLExemple, p, variante = 'exemple/essai') => {
  const { mode, statut } = VARIANTES_K6[variante];
  const donnees = { ...structuredClone(donneesDeLExemple), mode, statut };
  if (mode === 'apercu') donnees.emetteur = { ...donnees.emetteur, presentation_devis: p };
  const a = composerLApercu(donnees, MAINTENANT, POLICES_DEVIS, mode === 'exemple' ? { presentation: p } : {});
  const v = composerLeDevisValide(blocValideDe(donnees, MAINTENANT, `DEV-${String(new Date(MAINTENANT).getUTCFullYear())}-0001`), POLICES_DEVIS,
    mode === 'exemple' ? { mode, presentation: p } : {});
  if (!a || !a.ok || !v || !v.ok || v.valide !== true || a.presentation !== p || v.presentation !== p) {
    ecartsK6.push(`${nom}, ${variante}, ${NOM_DE[p]} : ne se compose pas, ou pas dans « ${p} » (${JSON.stringify([a && (a.raison || a.presentation), v && (v.raison || v.detail || v.presentation)])})`);
    return;
  }
  /* Les marques des deux pages : celles que la variante demande, écrites
     ici en toutes lettres (l'aperçu ajoute « APERÇU » ; la page validée, la
     ligne réservée — et la boîte réservée quand plus rien n'est visible). */
  const attendues = [statut === 'essai' ? 'Document d’essai — sans valeur' : null, mode === 'exemple' ? 'Exemple — données inventées' : null]
    .filter(Boolean);
  const marquesDe = (html) => [...html.matchAll(/<p class="marque">([^<]*)<\/p>/g)].map((m) => m[1]);
  if (!egal(marquesDe(a.html), ['APERÇU — ce document n’est pas remis', ...attendues]) || !egal(marquesDe(v.html), attendues)
    || v.html.includes('<div class="marques marques-reservees">') !== (attendues.length === 0)) {
    ecartsK6.push(`${nom}, ${variante}, ${NOM_DE[p]} : les marques ${JSON.stringify([marquesDe(a.html), marquesDe(v.html)])}`);
    return;
  }
  casK6 += 1;
  parVariante[variante] = (parVariante[variante] || 0) + 1;
  const cle = `${nom}-${variante}-${p}`.replace(/[^\w-]+/g, '_');
  const fa = finsDesPages(await pdfSansTampon(pageK6, a.html), `${cle}-a`);
  const fv = finsDesPages(await pdfSansTampon(pageK6, v.html), `${cle}-v`);
  if (fa.length !== fv.length) {
    ecartsK6.push(`${nom}, ${NOM_DE[p]} : ${fa.length} page(s) pour l’aperçu, ${fv.length} pour la page validée`);
    return;
  }
  const k = fa.findIndex((x, i) => x !== fv[i]);
  if (k >= 0) ecartsK6.push(`${nom}, ${NOM_DE[p]}, page ${k + 1} : l’aperçu finit par « ${fa[k]} », la page validée par « ${fv[k]} »`);
};
const SIX = [['E1', E1], ['E5', E5], ['E60', E60], ['ET', ET], ['EN', EN], ['EL', EL]];
for (const [nom, d] of SIX) for (const p of LES_TROIS) for (const variante of Object.keys(VARIANTES_K6)) await comparerK6(nom, d, p, variante);
const modeleK6 = E5.devisLu.lignes.find((l) => l.type === 'poste');
for (const p of LES_TROIS) {
  for (let n = 0; n <= 45; n += 1) {
    const d = structuredClone(E5);
    for (let k = 0; k < n; k += 1) {
      d.devisLu.lignes.push({
        ...modeleK6, id: `00000000-0000-4000-8000-${String(900000 + k).padStart(12, '0')}`, ordre: 900000 + k,
        designation: `Poste ajouté ${k + 1} : reprise du support, enduit, ponçage`,
      });
    }
    recalculer(d);
    for (const variante of ['exemple/essai', 'apercu/essai', 'apercu/micro']) await comparerK6(`E5+${n}`, d, p, variante);
  }
}
await pageK6.close();
const comptesK6 = Object.entries(parVariante).map(([v, n]) => `${v} : ${n}`).join(', ');
verifier(`K.6 : la page validée et l’aperçu ont le MÊME nombre de pages et la MÊME dernière ligne sur chaque page — ${casK6} devis (les six exemples × 3 présentations × 4 variantes, et « 5 postes + 0 à 45 postes » × 3 présentations × 3 variantes ; ${comptesK6} ; Chromium à l’échelle d’iOS, sans tampon)`,
  casK6 === 6 * 3 * 4 + 46 * 3 * 3 && egal(parVariante, { 'exemple/essai': 6 * 3 + 46 * 3, 'apercu/essai': 6 * 3 + 46 * 3,
    'apercu/micro': 6 * 3 + 46 * 3, 'apercu/societe': 6 * 3 }) && ecartsK6.length === 0, ecartsK6.slice(0, 6).join(' | ') || `${casK6} devis`);
noter('K.6', `${ecartsK6.length} écart(s) sur ${casK6} devis (${comptesK6})`);
releve.push({ k6: { devis: casK6, ecarts: ecartsK6 } });
await navigateur.close();

/* ================================================================== */
/*  II. L'APPLICATION, EN DÉMONSTRATION                                 */
/* ================================================================== */

const PAUSE_DEMO = Number((readFileSync(path.join(RACINE, 'src/lib/api.js'), 'utf8').match(/const PAUSE_ECRITURE_DEMO = (\d+);/) || [])[1]);
const RANGEE_VOIX = TEXTES_DE_L_ECRAN.rangeeVoix;
const TERRASSE = 'Platelage de terrasse en pin traité';
/* Une désignation qui essaie de faire tourner du code dans le cadre : un
   `<script>` et un `<img onerror>`, qui écriraient tous deux à la page. */
const PIEGE = `${TERRASSE} <script>parent.postMessage('opus-script','*')</script><img src=x onerror="parent.postMessage('opus-img','*')">`;

if (SANS_APPLICATION) {
  titre('II. L’application : non mesurée (--sans-application)');
} else {
  const reponse = await fetch(`http://localhost:${PORT}`).catch(() => null);
  if (!reponse || !reponse.ok) machine(`aucun serveur sur http://localhost:${PORT}. Lancez : npx expo start --web -c --port ${PORT} (sans .env).`);
  titre(`II. L’application, en démonstration — http://localhost:${PORT}`);
  verifier(`la pause de la base de démonstration est lue dans api.js (${PAUSE_DEMO} ms)`, PAUSE_DEMO > 0,
    'sans elle, une écriture qui ne revient pas ne se simule pas : la mesure a perdu sa cible');

  const n = await playwright.chromium.launch({ executablePath: CHROME, args: ['--no-sandbox'] });
  const ctx = await n.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2 });
  await ctx.addInitScript(({ pause }) => {
    /* LA PAGE SEULE, jamais le cadre de l'aperçu : Playwright pose ce script
       dans CHAQUE cadre, celui `sandbox=""` compris, où chaque tour de la
       minuterie ci-dessous est un script BLOQUÉ — mesuré le 27/11 : environ
       cinquante « Blocked script execution in 'about:srcdoc' » par seconde,
       qui venaient de cette mesure et non du devis. */
    if (window.top !== window) return;
    /* L'ÉCRITURE DE DÉMONSTRATION, ralentie à la demande : seule la
       minuterie de `pause` millisecondes appelée depuis l'écrivain
       (`ecrire`). `null` = la vraie. */
    const origine = window.setTimeout.bind(window);
    window.__opusPauseEcritures = null;
    window.setTimeout = (f, ms, ...reste) => {
      if (window.__opusPauseEcritures != null && ms === pause && /\becrire\b/.test(String(new Error().stack))) {
        return origine(f, window.__opusPauseEcritures, ...reste);
      }
      return origine(f, ms, ...reste);
    };
    /* LE TEXTE DE L'ÉCRAN, relevé à chaque changement pendant une séance :
       « jamais à aucun instant » se juge à chaque instant. */
    window.__opusReleve = null;
    const relever = () => {
      if (!window.__opusReleve || !document.body) return;
      const t = document.body.innerText;
      if (window.__opusReleve[window.__opusReleve.length - 1] !== t) window.__opusReleve.push(t);
    };
    window.setInterval(relever, 20);
    document.addEventListener('DOMContentLoaded', () => {
      new MutationObserver(relever).observe(document.body, { childList: true, subtree: true, characterData: true });
    });
    /* CE QU'UN SCRIPT DU CADRE ÉCRIRAIT À LA PAGE. */
    window.__opusMessages = [];
    window.addEventListener('message', (e) => { window.__opusMessages.push(String(e.data)); });
    /* LES ANNONCES À VOICEOVER, relevées une fois branchées. */
    window.__opusAnnonces = [];
  }, { pause: PAUSE_DEMO });
  const page = await ctx.newPage();
  const erreurs = [];
  page.on('console', (m) => {
    if (m.type() !== 'error') return;
    const ou = m.location() && m.location().url ? ` (${String(m.location().url).slice(0, 60)})` : '';
    erreurs.push(`[${sectionCourante}] ${m.text().slice(0, 300)}${ou}`);
  });
  page.on('pageerror', (e) => erreurs.push(`[${sectionCourante}] pageerror : ${String(e.message).slice(0, 300)}`));

  const texte = () => page.evaluate(() => document.body.innerText);
  const parLibelle = (l) => page.getByLabel(l, { exact: true }).first();
  const bouton = (nom) => page.getByRole('button', { name: nom, exact: true }).first();
  const capture = async (nom) => { if (SORTIES) await page.screenshot({ path: path.join(SORTIES, `capture-${nom}.png`) }); };
  const appuyer = async (loc) => { await loc.scrollIntoViewIfNeeded({ timeout: 8000 }); await loc.click({ timeout: 8000 }); await attendre(350); };
  const jusqua = async (f, ms = 15000, pas = 100) => {
    const fin = Date.now() + ms;
    for (;;) {
      const v = await f().catch(() => null);
      if (v || Date.now() > fin) return v;
      await attendre(pas);
    }
  };
  const cadre = () => page.locator('iframe').first().evaluate((f) => ({
    sandbox: f.getAttribute('sandbox'), doc: f.getAttribute('srcdoc') || '', titre: f.getAttribute('title'),
  })).catch(() => null);
  /* LE LOGO EST-IL DESSINÉ DANS LE CADRE ? (M2, cahier §7.9) Le cadre est
     fermé (`sandbox=""`) : la page parente ne lit pas son document. Le
     protocole de Chrome, lui, l'atteint (`frameLocator`). « Dessiné » : une
     image `.logo` chargée (`complete`), de largeur naturelle non nulle, et
     une boîte non vide — pas seulement une balise dans le texte. */
  const logoDuCadre = (pg) => pg.frameLocator('iframe').first().locator('img.logo').evaluateAll((es) => es.map((e) => {
    const r = e.getBoundingClientRect();
    return { complete: e.complete, naturelle: e.naturalWidth, hauteurNaturelle: e.naturalHeight, l: r.width, h: r.height,
      src: (e.getAttribute('src') || '').slice(0, 22) };
  })).catch((e) => ({ erreur: String(e && e.message).slice(0, 200) }));
  const logoDessine = (l) => Array.isArray(l) && l.length === 1 && l[0].complete === true && l[0].naturelle > 0
    && l[0].l > 0 && l[0].h > 0 && l[0].src === 'data:image/png;base64,';
  /* Les boutons visibles DANS la carte de l'aperçu (la carte est posée par
     dessus la saisie, qui reste montée dessous). */
  const boutonsDeLaCarte = () => page.evaluate((libelleRetour) => {
    let racine = document.querySelector(`[aria-label="${libelleRetour}"]`);
    while (racine && racine.parentElement && getComputedStyle(racine).position !== 'absolute') racine = racine.parentElement;
    if (!racine) return null;
    return [...racine.querySelectorAll('[role="button"],button')].map((b) => (b.getAttribute('aria-label') || b.innerText || '').trim());
  }, TEXTES_DE_L_ECRAN.retourVoix);
  /* LA PART DU DOCUMENT dans la hauteur UTILE : entre le bas de la barre de
     la carte (« ‹ Devis ») et le haut de la barre du bas d'OpusApp (ou le
     bas de la fenêtre si elle n'y est pas). Le document : la FEUILLE (le
     parent du cadre, réduit à la largeur de l'écran), marges de papier
     comprises. Le premier jet mesurait le cadre SEUL, à l'intérieur des
     15 mm de marge : il comptait les marges blanches de la page comme du
     vide — ce que la page d'un PDF, sur l'iPhone, ne fait pas. Ce qu'il
     mesurait reste relevé, à titre indicatif (`interieur`). */
  const partDuDocument = () => page.evaluate((libelleRetour) => {
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    let barre = document.querySelector(`[aria-label="${libelleRetour}"]`);
    while (barre && barre.parentElement && barre.getBoundingClientRect().width < vw - 1) barre = barre.parentElement;
    const f = document.querySelector('iframe');
    if (!barre || !f) return null;
    const onglets = document.querySelector('[role="tablist"]');
    const bo = onglets ? onglets.getBoundingClientRect() : null;
    const basUtile = bo && bo.height > 0 && bo.top < vh ? bo.top : vh;
    const hautUtile = barre.getBoundingClientRect().bottom;
    const doc = (f.parentElement || f).getBoundingClientRect();
    const dedans = f.getBoundingClientRect();
    const part = (r) => Math.min(r.bottom, basUtile) - Math.max(r.top, hautUtile);
    return {
      utile: basUtile - hautUtile, document: part(doc), interieur: part(dedans), vw, vh,
    };
  }, TEXTES_DE_L_ECRAN.retourVoix);
  const releverTextes = (oui) => page.evaluate((v) => { window.__opusReleve = v ? [] : null; }, oui);
  /* Le relevé se LIT avant d'être arrêté : arrêté d'abord, il ne rendait
     rien, et « à aucun des 0 instants » ne jugeait rien (mesuré, 27/11). */
  const finirLeReleve = () => page.evaluate(() => { const r = window.__opusReleve || []; window.__opusReleve = null; return r; });
  const annonces = () => page.evaluate(() => window.__opusAnnonces.slice());
  const viderAnnonces = () => page.evaluate(() => { window.__opusAnnonces.length = 0; });

  /* LE WEB DIT LA VÉRITÉ : la phrase fixe retirée, aucun « sur chaque
     page » ; ni « Mise en page… », ni la marque sur chaque page, ni le résumé
     « N pages ». Sur CHAQUE texte relevé pendant la séance. */
  const ditFaux = (t) => {
    const sans = t.split(PHRASE_WEB).join(' ');
    return /sur chaque page/.test(sans) || sans.includes(ETAPE_MISE_EN_PAGE) || sans.includes(ETAPE_MARQUE);
  };
  const PARTAGER = /partag|imprim|share|print/i;

  try {
    titre('II.1 Le démarrage');
    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
    await page.getByText('JE SUIS UN PROFESSIONNEL').first().waitFor({ timeout: 240000 });
    const ecoute = await page.evaluate(() => {
      const ms = window.__r && window.__r.getModules ? window.__r.getModules() : null;
      if (!ms) return false;
      const tous = [...(ms instanceof Map ? ms.entries() : Object.entries(ms))].map(([, m]) => m);
      for (const m of tous) {
        if (m && m.isInitialized && typeof m.verboseName === 'string'
          && m.verboseName.endsWith('node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js')) {
          const o = m.publicModule && m.publicModule.exports && (m.publicModule.exports.default || m.publicModule.exports);
          if (!o || typeof o.announceForAccessibility !== 'function') return false;
          if (!o.opusEcoute) {
            const avant = o.announceForAccessibility;
            o.announceForAccessibility = function ecouter(t) { window.__opusAnnonces.push(String(t)); return avant.call(this, t); };
            o.opusEcoute = true;
          }
          return true;
        }
      }
      return false;
    });
    verifier('les annonces à VoiceOver sont écoutées (Metro expose ses modules en développement)', ecoute);
    await appuyer(page.getByText('JE SUIS UN PROFESSIONNEL').first());
    await attendre(2500);
    if (await page.getByText('Plus tard').first().count()) await appuyer(page.getByText('Plus tard').first());
    if (!verifier('la démonstration démarre (« MODE DÉMONSTRATION »)', /MODE DÉMONSTRATION/.test(await texte()))) throw new Error('pas de démonstration');

    titre('II.2 « Mes devis » : les exemples d’Opus Dev');
    await appuyer(page.getByRole('tab', { name: 'Profil' }));
    await appuyer(parLibelle('Mes devis'));
    /* 2c-5a : « Mes devis » s'ouvre sur une case (« En attente » quand il y
       en a un, en démonstration) ; les brouillons sont dans la leur. */
    await appuyer(page.getByRole('tab', { name: /^Brouillons \(\d+\)$/ }).first());
    await page.getByText('Rénovation salle de bains').first().waitFor({ timeout: 8000 });
    await attendre(500);
    verifier(`la ligne « ${TEXTES_D_OPUS_DEV.exemplesTitre} »`, (await texte()).includes(TEXTES_D_OPUS_DEV.exemplesTitre));
    const NOMS = [TEXTES_D_OPUS_DEV.exempleUneLigne, TEXTES_D_OPUS_DEV.exempleCinqPostes, TEXTES_D_OPUS_DEV.exempleSoixanteLignes,
      TEXTES_D_OPUS_DEV.exempleToutUrgent, TEXTES_D_OPUS_DEV.exempleBatimentNeuf, TEXTES_D_OPUS_DEV.exempleAvecUnLogo,
      TEXTES_D_OPUS_DEV.exempleDevisValide];
    const boites = [];
    for (const b of NOMS) boites.push(await bouton(b).boundingBox().catch(() => null));
    verifier('…sept boutons EN COLONNE (2c-2 : deux de plus ; M2 : « avec un logo » ; 2c-3b-2 : « devis validé »), de 44 points au moins, à la même abscisse',
      boites.length === 7 && boites.every((x) => x && x.height >= 43.5 && x.width >= 43.5)
      && boites.every((x, k) => k === 0 || x.y > boites[k - 1].y) && boites.every((x) => Math.abs(x.x - boites[0].x) < 1), JSON.stringify(boites.map((x) => x && [Math.round(x.x), Math.round(x.y), Math.round(x.height)])));
    /* SIX depuis 2c-5b (30/12/2026) : la démonstration porte une nouvelle
       version en brouillon, celle du devis « à modifier » (la graine
       `versionEnCours` de `devis-demo.js`). Le nombre s'écrit ici, jamais lu
       dans les graines : un exemple compté pour un brouillon les ferait
       bouger ensemble. */
    const brouillons = await page.locator('button[aria-label^="Ouvrir le brouillon "]').count();
    verifier('…et les cartes de brouillon sont toujours six (cinq, plus la nouvelle version en brouillon de 2c-5b ; les exemples n’en sont pas)',
      brouillons === 6, `${brouillons} carte(s)`);
    await capture('mes-devis');
    const ATTENDUS = { [NOMS[0]]: 'Terrasse', [NOMS[1]]: 'Rénovation', [NOMS[2]]: 'Łukasz',
      [NOMS[3]]: 'Étaiement d’urgence du mur de façade fissuré', [NOMS[4]]: 'Fondations et dalle de l’extension', [NOMS[5]]: 'Rénovation',
      [NOMS[6]]: 'Rénovation' };
    for (const b of NOMS) {
      await appuyer(bouton(b));
      const vu = await jusqua(() => page.locator('iframe').count().then((k) => k > 0), 30000);
      await attendre(500);
      const t = await texte();
      const f = await cadre();
      /* 2c-3b-4b (étape F), CHANGÉ EN LE DISANT : l'exemple d'un devis
         VALIDÉ porte la bande d'un devis validé (plan v2 §D.4, PAGE-7) —
         ni « APERÇU », ni « pas remis » ; les autres gardent celle de
         l'aperçu. */
      const bandeAttendue = b === TEXTES_D_OPUS_DEV.exempleDevisValide ? BANDE_WEB_VALIDE : BANDE_WEB;
      verifier(`${b} : l’écran « ${TEXTES_D_OPUS_DEV.titreExemple} », la phrase du navigateur et la bande « ${bandeAttendue.slice(0, 30)}… »`,
        !!vu && t.includes(TEXTES_D_OPUS_DEV.titreExemple) && t.includes(PHRASE_WEB) && t.includes(bandeAttendue)
        && (bandeAttendue === BANDE_WEB || !t.includes(BANDE_WEB)));
      verifier(`${b} : le cadre est fermé (sandbox=""), il porte la page composée et « ${MARQUE_EXEMPLE} »`,
        !!f && f.sandbox === '' && f.doc.includes(ATTENDUS[b]) && f.doc.includes(MARQUE_EXEMPLE) && !/<script/i.test(f.doc),
        f && `${f.sandbox} ${f.doc.length}`);
      verifier(`${b} : le texte de l’écran ne dit pas « sur chaque page » (hors de sa phrase fixe), aucun bouton qui partage ou imprime`,
        !ditFaux(t) && !(await page.getByRole('button').evaluateAll((bs) => bs.map((x) => x.getAttribute('aria-label') || x.innerText || '')))
          .some((x) => PARTAGER.test(x)));
      /* 2c-2 (§6.1) : le cadre de « tout urgent » porte la phrase de
         l'urgence seule et son formulaire, pas l'avis ; celui de « bâtiment
         neuf » ne porte ni l'avis ni le formulaire. */
      if (b === NOMS[3]) {
        verifier(`${b} : la page porte « Droit de rétractation » seul et le formulaire, pas l’avis type`, !!f
          && f.doc.includes('Droit de rétractation') && f.doc.includes('MODÈLE DE FORMULAIRE DE RÉTRACTATION')
          && !f.doc.includes('INFORMATIONS CONCERNANT L’EXERCICE DU DROIT DE RÉTRACTATION'));
      }
      if (b === NOMS[4]) {
        verifier(`${b} : la page ne porte ni l’avis, ni le formulaire, ni la demande de commencer`, !!f
          && !f.doc.includes('INFORMATIONS CONCERNANT L’EXERCICE DU DROIT DE RÉTRACTATION')
          && !f.doc.includes('MODÈLE DE FORMULAIRE DE RÉTRACTATION') && !f.doc.includes('Demande de commencer les travaux'));
        if (await parLibelle(TEXTES_DE_L_ECRAN.depliant).count()) {
          await appuyer(parLibelle(TEXTES_DE_L_ECRAN.depliant));
          const dn = await texte();
          verifier(`${b} : « Ce que montre cet aperçu » dit le bâtiment neuf, et que c’est un exemple — ni le numéro ni la date`,
            dn.includes(TEXTES_DE_L_ECRAN.neuf) && dn.includes(TEXTES_DE_L_ECRAN.exemple)
            && !dn.includes(TEXTES_DE_L_ECRAN.numeroEtDate), dn.slice(0, 300));
          await appuyer(parLibelle(TEXTES_DE_L_ECRAN.depliant));
        } else verifier(`${b} : la rangée « ${TEXTES_DE_L_ECRAN.depliant} » existe sur l’écran d’un exemple`, false);
      }
      /* 2c-3b-2 (cahier 2c-3b §4.8) : « devis validé » montre la page d'un
         devis VALIDÉ — sans la marque « APERÇU », le numéro écrit
         (DEV-2026-0001) et la date du bloc (10/12/2026), la marque d'exemple ;
         « Ce que montre cet aperçu » dit SA phrase, mot pour mot, et pas celle
         des autres exemples ; aucun bouton « Valider et numéroter ». */
      if (b === NOMS[6]) {
        verifier(`${b} : la page n’a pas la marque « APERÇU » ; elle a le numéro écrit, la date du bloc et la marque d’exemple`, !!f
          && !f.doc.includes(MARQUE_APERCU) && !f.doc.includes('····') && f.doc.includes('<span class="rang">0001</span>')
          && f.doc.includes(DATE_VALIDEE) && f.doc.includes(MARQUE_EXEMPLE) && f.doc.includes(MARQUE_ESSAI));
        verifier(`${b} : aucun bouton « Valider et numéroter » à l’écran`,
          !(await page.getByRole('button').evaluateAll((bs) => bs.map((x) => x.getAttribute('aria-label') || x.innerText || '')))
            .some((x) => /valider/i.test(x)) && !t.includes('Valider et numéroter'));
        if (await parLibelle(TEXTES_DE_L_ECRAN.depliant).count()) {
          await appuyer(parLibelle(TEXTES_DE_L_ECRAN.depliant));
          const dv = await texte();
          verifier(`${b} : « Ce que montre cet aperçu » dit « ${PHRASE_EXEMPLE_VALIDE} », pas la phrase des autres exemples`,
            dv.includes(PHRASE_EXEMPLE_VALIDE) && !dv.includes('Cet exemple est inventé : il ne se remet jamais.'), dv.slice(0, 400));
          await appuyer(parLibelle(TEXTES_DE_L_ECRAN.depliant));
        } else verifier(`${b} : la rangée « ${TEXTES_DE_L_ECRAN.depliant} » existe sur l’écran d’un exemple`, false);
      }
      /* M2 (cahier §7.9) : seul « avec un logo » porte une image, et elle est
         DESSINÉE dans le cadre ; les cinq autres n'en portent aucune (leurs
         pages, et les codes vus sur l'iPhone, ne bougent pas). */
      if (b === NOMS[5]) {
        const l = await logoDuCadre(page);
        verifier(`${b} : UNE image « logo », en PNG, DESSINÉE dans le cadre (chargée, largeur naturelle non nulle, boîte non vide)`,
          !!f && (f.doc.match(/<img /g) || []).length === 1 && f.doc.includes('<img class="logo" alt="" src="data:image/png;base64,')
          && logoDessine(l), JSON.stringify(l));
        noter(`${b}, le logo dans le cadre`, Array.isArray(l) && l[0] ? `${l[0].naturelle} × ${l[0].hauteurNaturelle} pixels, boîte ${l[0].l.toFixed(1)} × ${l[0].h.toFixed(1)}` : JSON.stringify(l));
      } else {
        verifier(`${b} : aucune image dans la page (pas de logo)`, !!f && !/<img/i.test(f.doc));
      }
      await capture(`exemple-${NOMS.indexOf(b) + 1}`);
      await appuyer(parLibelle('Revenir en arrière'));
      await page.getByText('Rénovation salle de bains').first().waitFor({ timeout: 8000 });
    }
    verifier('« Revenir en arrière » ramène à « Mes devis » après chaque exemple', (await texte()).includes(TEXTES_D_OPUS_DEV.exemplesTitre));

    /* 2c-3b-2 (cahier 2c-3b §4.7, §4.9) : L'APERÇU EN UN APPEL NE CHANGE PAS
       LA PAGE. La carte d'un brouillon de démonstration encore intact
       (« Rénovation salle de bains », avant que II.9 et II.10 ne posent une
       présentation et un logo) montre EXACTEMENT la page que la chaîne
       compose sous `node` pour les MÊMES données — le devis de « 5 postes »,
       relu comme la démonstration le relit, en mode aperçu, au même jour —,
       relevé par l'empreinte SHA-256 du document du cadre. C'est le chemin
       d'avant (les données lues, composées par `composerLApercu`) contre le
       chemin nouveau (`apercuDuDevisDeLaBase`, ses faits et son statut). */
    titre('II.2 bis Un brouillon de démonstration : la carte montre la page que la chaîne compose (2c-3b-2 : un appel)');
    await appuyer(page.locator('button[aria-label^="Ouvrir le brouillon "]').filter({ hasText: 'Rénovation salle de bains' }).first());
    await parLibelle(RANGEE_VOIX).waitFor({ timeout: 8000 });
    await appuyer(parLibelle(RANGEE_VOIX));
    await jusqua(() => page.locator('iframe').count().then((k) => k > 0), 30000);
    await attendre(800);
    const fRenov = await cadre();
    const maintenantRenov = Date.now();
    const dRenov = structuredClone((await EXEMPLES.exempleCinqPostes(maintenantRenov)).donnees);
    dRenov.mode = 'apercu';
    /* L'identité de l'entreprise : la MÊME (`IDENTITE_DEMO_DU_PRO`), mais
       l'exemple la marque `source: 'exemple'` (« Identité inventée pour
       l'exemple ») quand la démonstration de l'application la garde comme le
       répertoire la rendrait (`entreprisesDemo`, `api.js`) — la seule
       différence de DONNÉES entre les deux, relevée le 11/12/2026. */
    dRenov.entreprise = { ...dRenov.entreprise, source: 'registre' };
    const cRenov = composerLApercu(dRenov, maintenantRenov, POLICES_DEVIS);
    const empreinte = (x) => createHash('sha256').update(String(x)).digest('hex');
    verifier('la carte de « Rénovation salle de bains » montre la page que `composerLApercu` compose pour les mêmes données (empreinte SHA-256 du document du cadre)',
      !!fRenov && !!cRenov && cRenov.ok === true && empreinte(fRenov.doc) === empreinte(cRenov.html),
      fRenov && cRenov && cRenov.ok ? `cadre ${empreinte(fRenov.doc).slice(0, 16)} (${fRenov.doc.length}) / node ${empreinte(cRenov.html).slice(0, 16)} (${cRenov.html.length})` : JSON.stringify(cRenov && cRenov.raison));
    if (fRenov) noter('empreinte de la page de la carte de « Rénovation salle de bains »', empreinte(fRenov.doc));
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.retourVoix));
    await appuyer(parLibelle('Revenir en arrière'));
    await page.getByText('Rénovation salle de bains').first().waitFor({ timeout: 8000 });

    titre('II.3 Un brouillon → « Aperçu du devis (page A4) » : la carte reste ouverte, le cadre web');
    await appuyer(page.locator('button[aria-label^="Ouvrir le brouillon "]').filter({ hasText: 'Terrasse en bois' }).first());
    await parLibelle(RANGEE_VOIX).waitFor({ timeout: 8000 });
    const rangee = parLibelle(RANGEE_VOIX);
    await rangee.scrollIntoViewIfNeeded();
    const bRangee = await rangee.boundingBox();
    verifier(`la rangée « ${TEXTES_DE_L_ECRAN.rangee} », 44 points par sa boîte`, !!bRangee && bRangee.height >= 43.5, JSON.stringify(bRangee));
    /* Une ligne CHANGÉE juste avant le geste : l'enregistrement a quelque
       chose à attendre. La désignation porte le piège. */
    await appuyer(parLibelle(`${TERRASSE}, ouvrir`));
    await page.getByLabel('Désignation de la ligne', { exact: true }).first().fill(PIEGE);
    await appuyer(parLibelle('Enregistrer cette ligne et revenir au devis'));
    await viderAnnonces();
    await releverTextes(true);
    await appuyer(parLibelle(RANGEE_VOIX));
    const vu = await jusqua(() => page.locator('iframe').count().then((k) => k > 0), 30000);
    await attendre(1500);
    const etapes = await finirLeReleve();
    const t = await texte();
    verifier('la carte « Aperçu du devis » est OUVERTE après l’enregistrement (E-G1) : « ‹ Devis », son titre, le cadre',
      !!vu && t.includes(TEXTES_DE_L_ECRAN.retour) && t.includes(TEXTES_DE_L_ECRAN.titre) && t.includes(BANDE_WEB)
      && t.includes(PHRASE_WEB));
    noter('étapes vues pendant la séance', [ETAPE_ENREGISTREMENT, 'Lecture du devis…', ETAPE_MISE_EN_PAGE, ETAPE_MARQUE]
      .filter((x) => etapes.some((e) => e.includes(x))).join(', ') || 'aucune (trop rapide)');
    const faux = etapes.filter(ditFaux);
    verifier(`à aucun des ${etapes.length} instants relevés, l’écran ne dit « sur chaque page », « Mise en page… » ou la marque sur chaque page (E-M5)`,
      etapes.length > 0 && faux.length === 0, faux.slice(0, 2).join(' ⏎ ').slice(0, 600));
    const f = await cadre();
    verifier('le cadre : sandbox="" (la chaîne vide), le titre « Aperçu du devis », « Document d’essai — sans valeur », pas la marque d’exemple',
      !!f && f.sandbox === '' && f.titre === TEXTES_DE_L_ECRAN.titre && f.doc.includes(MARQUE_ESSAI) && !f.doc.includes(MARQUE_EXEMPLE));
    verifier('le piège de la désignation est ÉCHAPPÉ dans la page (aucun <script, aucun <img)',
      !!f && f.doc.includes('&lt;script&gt;') && !/<script/i.test(f.doc) && !/<img/i.test(f.doc));
    const messages = await page.evaluate(() => window.__opusMessages.slice());
    verifier('…et aucun script n’a tourné : rien n’est arrivé à la page (T13)', messages.length === 0, messages.join(' | '));
    const boutons = await boutonsDeLaCarte();
    verifier('aucun bouton « Partager » ou « Imprimer » dans la carte', Array.isArray(boutons) && !boutons.some((x) => PARTAGER.test(x)),
      JSON.stringify(boutons));
    const ann = await annonces();
    verifier(`VoiceOver : une annonce au début (« ${ETAPE_ENREGISTREMENT} »), une à la fin (« ${ANNONCE_FIN_WEB} »), pas une par étape`,
      ann.length === 2 && ann[0] === ETAPE_ENREGISTREMENT && ann[1] === ANNONCE_FIN_WEB, JSON.stringify(ann));
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.depliant));
    /* 2c-2 (cahier §6.1) : « Ce n’est pas encore le document complet » sort ;
       un VRAI devis dit le numéro et la date à venir, et la présentation —
       jamais la phrase d'un exemple. Écrites ici en toutes lettres. */
    const deplie = await texte();
    verifier('« Ce que montre cet aperçu » déplie ses phrases, À LA PLACE du document : un fait par phrase (2c-2), celles d’un vrai devis',
      /* 2c-3b-4b (plan v2 de la reprise, §E.3) : à la validation. */
      deplie.includes('Le numéro et la date du devis se poseront quand vous le validerez avec « Valider et numéroter » : '
        + 'ce sera la date du jour de la validation, pas celle du jour où vous l’enverrez.')
      /* M1 (cahier §6.2) : la phrase de la présentation REGARDÉE — l'aperçu
         s'ouvre en Épuré. L'ancienne (« La présentation changera… ») est
         retirée. */
      /* M2 (cahier §6.3) : pour un DEVIS, la phrase dit où vit le choix —
         rien d'enregistré dans la fiche de démonstration : A6. La phrase de
         M1 ne se dit plus que d'un exemple. */
      && deplie.includes(PHRASE_PAR_DEFAUT) && !deplie.includes(PHRASE_DU_CHOIX('Épuré'))
      && !deplie.includes('La présentation changera')
      && !deplie.includes('Ce n’est pas encore le document complet') && !deplie.includes('Cet exemple est inventé')
      && (await page.locator('iframe').count()) === 0);
    await capture('ce-que-montre');
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.depliant));
    for (const [l, h] of [[393, 852], [320, 568]]) {
      await page.setViewportSize({ width: l, height: h });
      await attendre(900);
      const p = await partDuDocument();
      verifier(`à ${l} × ${h} : la feuille du document garde au moins 60 % de la hauteur utile (E-M2)`, !!p && p.utile > 0 && p.document / p.utile >= 0.6,
        JSON.stringify(p));
      if (p) {
        noter(`part de la feuille à ${l} × ${h}`, `${Math.round((100 * p.document) / p.utile)} % (${Math.round(p.document)} sur ${Math.round(p.utile)} points)`);
        noter(`…dont l’intérieur des marges de papier`, `${Math.round((100 * p.interieur) / p.utile)} % (${Math.round(p.interieur)} points)`);
      }
      await capture(`carte-${l}x${h}`);
    }
    await page.setViewportSize({ width: 393, height: 852 });
    await attendre(600);

    titre('II.4 « ‹ Devis » ferme la carte ; rouvrir donne un aperçu neuf');
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.retourVoix));
    verifier('la carte est fermée : la saisie est là, plus de cadre', (await page.locator('iframe').count()) === 0
      && (await parLibelle(RANGEE_VOIX).count()) === 1 && !(await texte()).includes(BANDE_WEB));
    await appuyer(parLibelle(RANGEE_VOIX));
    verifier('rouvrir : un aperçu neuf, le cadre revient',
      !!(await jusqua(() => page.locator('iframe').count().then((k) => k === 1), 15000)));
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.retourVoix));

    titre('II.5 Fermer PENDANT l’enregistrement, puis rouvrir (E-M4)');
    await page.evaluate(() => { window.__opusPauseEcritures = 3000; });
    await appuyer(parLibelle(`${PIEGE}, ouvrir`));
    await page.getByLabel('Désignation de la ligne', { exact: true }).first().fill(TERRASSE);
    await appuyer(parLibelle('Enregistrer cette ligne et revenir au devis'));
    await releverTextes(true);
    await appuyer(parLibelle(RANGEE_VOIX));
    const enCours = await jusqua(() => texte().then((x) => x.includes(ETAPE_ENREGISTREMENT)), 2500, 30);
    verifier(`la séance est à « ${ETAPE_ENREGISTREMENT} » (une écriture en route)`, !!enCours);
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.retourVoix));
    verifier('…fermée pendant l’enregistrement : aucun cadre', (await page.locator('iframe').count()) === 0);
    await appuyer(parLibelle(RANGEE_VOIX));
    const revenu = await jusqua(() => page.locator('iframe').count().then((k) => k === 1), 20000);
    const etapesM4 = await finirLeReleve();
    const apres = await texte();
    const fauxM4 = etapesM4.filter(ditFaux);
    verifier(`…à aucun des ${etapesM4.length} instants relevés de ce va-et-vient, l’écran ne dit « sur chaque page » (E-M5)`,
      etapesM4.length > 0 && fauxM4.length === 0, fauxM4.slice(0, 2).join(' ⏎ ').slice(0, 600));
    verifier('rouverte : l’aperçu vient, sans refus ni « aperçu précédent »', !!revenu
      && !apres.includes(PRECEDENT) && !apres.includes('[enregistrement]'));
    verifier('…et le cadre porte la désignation enregistrée', !!(await cadre()) && (await cadre()).doc.includes(TERRASSE)
      && !(await cadre()).doc.includes('&lt;script&gt;'));
    await page.evaluate(() => { window.__opusPauseEcritures = null; });
    await appuyer(parLibelle(TEXTES_DE_L_ECRAN.retourVoix));

    titre('II.6 Une ligne qui ne part pas : « [enregistrement] … », « Revenir au devis », pas d’aperçu');
    await page.evaluate(() => { window.__opusPauseEcritures = 60000; });
    await appuyer(parLibelle(`${TERRASSE}, ouvrir`));
    await page.getByLabel('Désignation de la ligne', { exact: true }).first().fill(`${TERRASSE}, lames de 27 mm`);
    await appuyer(parLibelle('Enregistrer cette ligne et revenir au devis'));
    await viderAnnonces();
    await appuyer(parLibelle(RANGEE_VOIX));
    const refus = await jusqua(() => texte().then((x) => x.includes('[enregistrement]')), DELAI_ECRITURE + 8000, 200);
    const tr = await texte();
    const bc = await boutonsDeLaCarte();
    verifier(`le refus dit « ${REFUS_UNE_LIGNE} »`, !!refus && tr.includes(REFUS_UNE_LIGNE), tr.slice(0, 400));
    verifier(`…avec « ${REVENIR} », jamais « ${REESSAYER} », et aucun cadre`,
      Array.isArray(bc) && bc.filter((x) => x === REVENIR).length >= 2 && !bc.includes(REESSAYER)
      && (await page.locator('iframe').count()) === 0, JSON.stringify(bc));
    /* LA PHRASE DU REFUS (§6.3) : « [enregistrement] … », puis la phrase de
       la garde PAR CAS (`bilanDeLaGarde`) — ici une ligne en route, ou une
       ligne qui n'a pas pu l'être, selon l'instant. Écrites en toutes
       lettres (K11). */
    const GARDES = [
      'Une ligne n’est pas encore enregistrée : l’envoi continue, mais rien ne garantit qu’il aboutira.',
      'Une ligne n’a pas pu être enregistrée.',
    ];
    const refusEntiers = GARDES.map((g) => `${REFUS_UNE_LIGNE} ${g}`);
    verifier('…la phrase du refus est suivie de la phrase de la garde, par cas (§6.3)',
      refusEntiers.some((x) => tr.includes(x)), tr.slice(0, 400));
    const annR = await annonces();
    /* LES ANNONCES DE LA SÉANCE (§5.3) : une au début, une au refus, aucune
       « Aperçu prêt ». La SAISIE, elle, annonce son propre échec d'écriture
       (« Une ligne n’a pas pu être enregistrée. », lot 1) : relevé, pas
       jugé ici. */
    const deLaSeance = annR.filter((a) => a === ETAPE_ENREGISTREMENT || a.startsWith('[') || a === ANNONCE_FIN_WEB);
    verifier('VoiceOver, les annonces de la séance : celle du début, puis la phrase ENTIÈRE du refus — et aucune « Aperçu prêt »',
      deLaSeance.length === 2 && deLaSeance[0] === ETAPE_ENREGISTREMENT && refusEntiers.includes(deLaSeance[1])
      && annR[annR.length - 1] === deLaSeance[1], JSON.stringify(annR));
    const autres = annR.filter((a) => !deLaSeance.includes(a));
    noter('autres annonces pendant la séance (la saisie)', autres.length ? JSON.stringify(autres) : 'aucune');
    await capture('refus-enregistrement');
    /* Le bouton du REFUS (le second « Revenir au devis » : le premier est la
       barre de la carte). */
    await appuyer(page.getByRole('button', { name: REVENIR, exact: true }).last());
    verifier(`« ${REVENIR} » ferme la carte`, (await parLibelle(RANGEE_VOIX).count()) === 1 && !(await texte()).includes(BANDE_WEB));
    await page.evaluate(() => { window.__opusPauseEcritures = null; });
    /* LE MÉNAGE : la ligne repart, par son « Réessayer » (la rangée de la
       ligne : « Ligne non enregistrée. Réessayer »), pour que la saisie se
       quitte sans la garde. */
    const reessayer = parLibelle('Ligne non enregistrée. Réessayer');
    await jusqua(() => reessayer.count().then((k) => k > 0), 2 * DELAI_ECRITURE + 5000);
    if (await reessayer.count()) await appuyer(reessayer);
    const repartie = await jusqua(() => reessayer.count().then((k) => k === 0), DELAI_ECRITURE + 4000);
    verifier('le ménage : la ligne est repartie (plus de « Non enregistrée »)', !!repartie);

    titre('II.7 Un brouillon NEUF : la phrase, sur la même hauteur, et aucune rangée');
    await appuyer(parLibelle('Revenir en arrière'));
    const surMesDevis = await jusqua(() => page.getByText('Nouveau devis', { exact: true }).count().then((k) => k > 0), DELAI_ECRITURE + 4000);
    if (!surMesDevis) throw new Error(`la saisie ne s’est pas quittée : ${(await texte()).slice(-300)}`);
    await appuyer(page.getByText('Nouveau devis', { exact: true }).first());
    const phrase = page.getByText(PAS_EN_BASE, { exact: true }).first();
    await jusqua(() => phrase.count().then((k) => k > 0), 8000);
    const bPhrase = await phrase.evaluate((e) => e.parentElement.getBoundingClientRect().height).catch(() => null);
    verifier(`« ${PAS_EN_BASE} », aucune rangée`, (await phrase.count()) === 1 && (await parLibelle(RANGEE_VOIX).count()) === 0);
    verifier('…sur 44 points au moins, la place de la rangée', bPhrase >= 43.5, String(bPhrase));
    await capture('brouillon-neuf');

    titre('II.9 Choisir la présentation (M1, cahier v2 §7.9) — en vrais événements tactiles, sur un exemple puis sur la carte d’un brouillon');
    /* Un contexte À PART, tactile (`hasTouch`), une page neuve : les appuis
       sont de vrais `touchStart` / `touchEnd` du protocole de Chrome, comme
       `mesure-devis`. Les textes attendus sont ÉCRITS ICI (K11). */
    const NOMS_P = ['Épuré', 'Classique', 'Compact'];
    const ETAPE_DU_CHOIX = (nom) => `Présentation « ${nom} »…`;
    const LECTURE_DU_DEVIS = 'Lecture du devis…';
    const CLE_A_L_ECRAN = /«\s*(epure|classique|compact)\s*»|\b(epure|classique|compact)\b/;
    const ctxT = await n.newContext({ viewport: { width: 393, height: 852 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
    await ctxT.addInitScript(({ pause }) => {
      if (window.top !== window) return;
      /* CE QUI EST ÉCRIT (E7) : chaque écriture de la base de démonstration
         passe par la minuterie de `pause` millisecondes, appelée depuis
         l'écrivain (`ecrire`) — le crochet qui sert déjà à la ralentir. On la
         COMPTE, sans rien changer à son délai. */
      const origine = window.setTimeout.bind(window);
      window.__opusEcritures = 0;
      window.setTimeout = (f, ms, ...reste) => {
        if (ms === pause && /\becrire\b/.test(String(new Error().stack))) window.__opusEcritures += 1;
        return origine(f, ms, ...reste);
      };
      window.__opusReleve = null;
      const relever = () => {
        if (!window.__opusReleve || !document.body) return;
        const t = document.body.innerText;
        if (window.__opusReleve[window.__opusReleve.length - 1] !== t) window.__opusReleve.push(t);
      };
      window.setInterval(relever, 20);
      document.addEventListener('DOMContentLoaded', () => {
        new MutationObserver(relever).observe(document.body, { childList: true, subtree: true, characterData: true });
      });
      window.__opusAnnonces = [];
    }, { pause: PAUSE_DEMO });
    const pt = await ctxT.newPage();
    pt.on('console', (m) => { if (m.type() === 'error') erreurs.push(`[II.9] ${m.text().slice(0, 300)}`); });
    pt.on('pageerror', (e) => erreurs.push(`[II.9] pageerror : ${String(e.message).slice(0, 300)}`));
    const cdp = await ctxT.newCDPSession(pt);
    const texteT = () => pt.evaluate(() => document.body.innerText);
    const parLibelleT = (l) => pt.getByLabel(l, { exact: true }).first();
    const captureT = async (nom) => { if (SORTIES) await pt.screenshot({ path: path.join(SORTIES, `capture-m1-${nom}.png`) }); };
    /* UN APPUI DU DOIGT, au centre de la cible — et la cible doit être SOUS
       le doigt (sinon : recouverte, et l'appui irait ailleurs). */
    const toucherT = async (loc) => {
      await loc.scrollIntoViewIfNeeded({ timeout: 8000 });
      await attendre(300);
      /* Une animation (l'ouverture d'Opus, au premier lancement), une bande
         qui arrive : six secondes au plus pour que la cible soit SOUS le
         doigt — au-delà, elle est recouverte, et l'appui irait ailleurs. */
      let x;
      let y;
      let sous = 'rien';
      const fin = Date.now() + 6000;
      for (;;) {
        const b = await loc.boundingBox();
        if (!b) throw new Error('cible introuvable');
        x = b.x + b.width / 2;
        y = b.y + b.height / 2;
        sous = await loc.evaluate((e, q) => {
          const t = document.elementFromPoint(q.x, q.y);
          return !t || e === t || e.contains(t) || t.contains(e) ? null : `${t.tagName} « ${(t.getAttribute('aria-label') || t.innerText || '').slice(0, 40)} »`;
        }, { x, y });
        if (!sous || Date.now() > fin) break;
        await attendre(200);
      }
      if (sous) throw new Error(`la cible est recouverte par ${sous}`);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await attendre(60);
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
      await attendre(400);
    };
    const jusquaT = async (f, ms = 20000) => {
      const fin = Date.now() + ms;
      for (;;) {
        const v = await f().catch(() => null);
        if (v || Date.now() > fin) return v;
        await attendre(100);
      }
    };
    const cadreT = () => pt.locator('iframe').first().evaluate((f) => f.getAttribute('srcdoc') || '').catch(() => null);
    const stockageT = () => pt.evaluate(() => JSON.stringify(Object.fromEntries(Object.keys(localStorage).sort()
      .map((k) => [k, localStorage.getItem(k)]))));
    const ecrituresT = () => pt.evaluate(() => window.__opusEcritures);
    const annoncesT = () => pt.evaluate(() => window.__opusAnnonces.slice());
    /* LA RANGÉE : la vue qui porte les deux cibles, sa hauteur (bordure
       comprise) ; chaque cible, sa boîte, et si son contenu déborde. */
    const rangeeT = () => pt.evaluate((libelleGauche) => {
      const g = document.querySelector(`[aria-label="${libelleGauche}"]`);
      const d = document.querySelector('[aria-label^="Présentation : "]');
      if (!g) return null;
      const b = (e) => {
        if (!e) return null;
        const r = e.getBoundingClientRect();
        return { w: r.width, h: r.height, min: parseFloat(getComputedStyle(e).minHeight) || 0, deborde: e.scrollWidth > e.clientWidth + 0.5 };
      };
      return {
        rangee: b(g.parentElement),
        gauche: b(g),
        droite: b(d),
        soeurs: !!d && d.parentElement === g.parentElement && !g.contains(d) && !d.contains(g),
        libelle: d && d.getAttribute('aria-label'),
        ouverte: d && d.getAttribute('aria-expanded'),
        texte: d && d.innerText,
      };
    }, TEXTES_DE_L_ECRAN.depliant);
    const radiosT = () => pt.getByRole('radio').evaluateAll((es) => es.map((e) => ({
      nom: (e.getAttribute('aria-label') || '').split('.')[0], coche: e.getAttribute('aria-checked'),
    })));
    const partT = () => pt.evaluate((libelleRetour) => {
      const vh = window.innerHeight;
      let barre = document.querySelector(`[aria-label="${libelleRetour}"]`);
      while (barre && barre.parentElement && barre.getBoundingClientRect().width < window.innerWidth - 1) barre = barre.parentElement;
      const f = document.querySelector('iframe');
      if (!barre || !f) return null;
      const onglets = document.querySelector('[role="tablist"]');
      const bo = onglets ? onglets.getBoundingClientRect() : null;
      const basUtile = bo && bo.height > 0 && bo.top < vh ? bo.top : vh;
      const hautUtile = barre.getBoundingClientRect().bottom;
      const doc = (f.parentElement || f).getBoundingClientRect();
      return { utile: basUtile - hautUtile, document: Math.min(doc.bottom, basUtile) - Math.max(doc.top, hautUtile) };
    }, TEXTES_DE_L_ECRAN.retourVoix);
    const juger45 = async (ou) => {
      for (const [l, h] of [[393, 852], [320, 568]]) {
        await pt.setViewportSize({ width: l, height: h });
        await attendre(700);
        const r = await rangeeT();
        noter(`${ou}, la rangée à ${l} × ${h}`, r ? `${r.rangee.h.toFixed(1)} pt ; gauche ${r.gauche.w.toFixed(0)} × ${r.gauche.h.toFixed(0)}, droite ${r.droite ? `${r.droite.w.toFixed(0)} × ${r.droite.h.toFixed(0)}` : '—'}` : '—');
        /* La boîte ne suffit pas : dans la rangée, la cible droite S'ÉTIRE à
           la hauteur de la gauche, et son `minHeight` retiré ne se voyait
           pas (S29, le banc de l'étape 4). Chaque cible garde donc ses
           44 points dans sa FEUILLE calculée. */
        verifier(`${ou}, à ${l} × ${h} : la rangée fait 45 ± 0,5 points (bordure comprise) ; deux cibles SŒURS ; la droite d’au moins 44 × 44 ; `
          + 'chacune avec `min-height` de 44 dans sa feuille (S29) ; rien ne déborde',
          !!r && Math.abs(r.rangee.h - 45) <= 0.5 && r.soeurs && !!r.droite && r.droite.h >= 43.5 && r.droite.w >= 43.5 && r.gauche.h >= 43.5
          && r.droite.min >= 43.5 && r.gauche.min >= 43.5
          && !r.gauche.deborde && !r.droite.deborde && !r.rangee.deborde, JSON.stringify(r));
      }
      await pt.setViewportSize({ width: 393, height: 852 });
      await attendre(500);
    };
    /* LE DÉPLIANT, puis un choix : la cible s'ouvre ; trois « bouton radio »,
       un seul coché ; les trois s'atteignent à 320 × 568 ; un appui sur le
       nom → le CADRE revient (pas la liste : S27), dans la présentation, avec
       ses annonces et sans aucune étape d'enregistrement ni de lecture. */
    const choisir = async (ou, depuis, vers, attenduCoche, tete) => {
      await toucherT(parLibelleT(`Présentation : ${depuis}`));
      const rs = await radiosT();
      verifier(`${ou} : le dépliant — trois « bouton radio » dans l’ordre Épuré, Classique, Compact, « ${depuis} » seul coché, le document n’est plus monté`,
        rs.map((x) => x.nom).join('|') === NOMS_P.join('|') && rs.map((x) => x.coche).join('|') === attenduCoche
        && (await pt.locator('iframe').count()) === 0, JSON.stringify(rs));
      const td = await texteT();
      verifier(`${ou} : la phrase de tête, et la cible dit qu’elle est OUVERTE`,
        td.includes(tete) && (await rangeeT()).ouverte === 'true', td.slice(0, 300));
      verifier(`${ou} : aucune clé à l’écran dans le dépliant`, !CLE_A_L_ECRAN.test(td), (td.match(CLE_A_L_ECRAN) || [])[0]);
      await pt.evaluate(() => { window.__opusAnnonces.length = 0; window.__opusReleve = []; });
      await toucherT(pt.getByRole('radio', { name: new RegExp(`^${vers}\\.`) }).first());
      const revenu = await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000);
      await attendre(900);
      const releve = await pt.evaluate(() => { const r = window.__opusReleve || []; window.__opusReleve = null; return r; });
      const ann = await annoncesT();
      verifier(`${ou} : « ${vers} » → le CADRE revient, pas la liste (S27)`, !!revenu && (await pt.getByRole('radio').count()) === 0);
      verifier(`${ou} : VoiceOver dit « ${ETAPE_DU_CHOIX(vers)} » d’abord, « ${ANNONCE_FIN_WEB} » à la fin`,
        ann[0] === ETAPE_DU_CHOIX(vers) && ann[ann.length - 1] === ANNONCE_FIN_WEB, JSON.stringify(ann));
      verifier(`${ou} : à aucun des ${releve.length} instants relevés, l’écran ne dit « ${ETAPE_ENREGISTREMENT} » ni « ${LECTURE_DU_DEVIS} » (E1)`,
        releve.length > 0 && !releve.some((x) => x.includes(ETAPE_ENREGISTREMENT) || x.includes(LECTURE_DU_DEVIS)));
      noter(`${ou}, l’étape « ${ETAPE_DU_CHOIX(vers)} » vue à l’écran`, releve.some((x) => x.includes(ETAPE_DU_CHOIX(vers))) ? 'oui' : 'non (trop rapide au navigateur)');
      const r = await rangeeT();
      verifier(`${ou} : la cible dit « Présentation : ${vers} », fermée`, !!r && r.libelle === `Présentation : ${vers}` && r.ouverte === 'false', JSON.stringify(r));
    };

    await pt.goto(`http://localhost:${PORT}`, { waitUntil: 'domcontentloaded' });
    await pt.getByText('JE SUIS UN PROFESSIONNEL').first().waitFor({ timeout: 240000 });
    verifier('II.9 : les annonces à VoiceOver sont écoutées', await pt.evaluate(() => {
      const ms = window.__r && window.__r.getModules ? window.__r.getModules() : null;
      if (!ms) return false;
      for (const [, m] of (ms instanceof Map ? ms.entries() : Object.entries(ms))) {
        if (m && m.isInitialized && typeof m.verboseName === 'string'
          && m.verboseName.endsWith('node_modules/react-native-web/dist/exports/AccessibilityInfo/index.js')) {
          const o = m.publicModule && m.publicModule.exports && (m.publicModule.exports.default || m.publicModule.exports);
          if (!o || typeof o.announceForAccessibility !== 'function') return false;
          if (!o.opusEcoute) {
            const avant = o.announceForAccessibility;
            o.announceForAccessibility = function ecouter(t) { window.__opusAnnonces.push(String(t)); return avant.call(this, t); };
            o.opusEcoute = true;
          }
          return true;
        }
      }
      return false;
    }));
    await toucherT(pt.getByText('JE SUIS UN PROFESSIONNEL').first());
    await attendre(2500);
    if (await pt.getByText('Plus tard').first().count()) await toucherT(pt.getByText('Plus tard').first());
    await toucherT(pt.getByRole('tab', { name: 'Profil' }));
    await toucherT(parLibelleT('Mes devis'));
    /* 2c-5a : les brouillons sont dans leur case. */
    await toucherT(pt.getByRole('tab', { name: /^Brouillons \(\d+\)$/ }).first());
    await pt.getByText('Rénovation salle de bains').first().waitFor({ timeout: 8000 });

    /* 1. SUR UN EXEMPLE. */
    const EX = TEXTES_D_OPUS_DEV.exempleUneLigne;
    await toucherT(pt.getByRole('button', { name: EX, exact: true }).first());
    verifier(`« ${EX} » s’ouvre, en Épuré (aucune case de Classique dans la page)`,
      !!(await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000))
      && !(await cadreT()).includes('class="colonnes-entete"') && (await rangeeT()).libelle === 'Présentation : Épuré');
    await juger45(`L’exemple « ${EX} »`);
    const exEpure = await cadreT();
    await captureT('exemple-epure');
    await choisir(`L’exemple « ${EX} »`, 'Épuré', 'Classique', 'true|false|false', TETE_DE_L_EXEMPLE);
    const exClassique = await cadreT();
    verifier(`L’exemple : la page de Classique porte les titres des colonnes et les cases, et n’est pas celle d’Épuré`,
      !!exClassique && exClassique.includes('class="colonnes-entete"') && exClassique.includes('class="col-quantite"') && exClassique !== exEpure);
    await captureT('exemple-classique');
    /* La présentation déjà choisie : le document revient, la MÊME page, rien n'est refait. */
    await toucherT(parLibelleT('Présentation : Classique'));
    verifier('L’exemple, dépliant rouvert : « Classique » est coché', (await radiosT()).map((x) => x.coche).join('|') === 'false|true|false');
    await pt.evaluate(() => { window.__opusAnnonces.length = 0; });
    await toucherT(pt.getByRole('radio', { name: /^Classique\./ }).first());
    await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 5000);
    verifier('L’exemple : toucher la présentation déjà choisie rend le document, la même page, sans aucune annonce',
      (await cadreT()) === exClassique && (await annoncesT()).length === 0);
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const exMontre = await texteT();
    verifier('L’exemple : « Ce que montre cet aperçu » dit la présentation regardée, et plus l’ancienne phrase',
      exMontre.includes(PHRASE_DU_CHOIX('Classique')) && !exMontre.includes('La présentation changera') && !CLE_A_L_ECRAN.test(exMontre));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    /* À 320 × 568 : les trois choix s'atteignent (E17). */
    await pt.setViewportSize({ width: 320, height: 568 });
    await attendre(700);
    await toucherT(parLibelleT('Présentation : Classique'));
    const atteints = [];
    for (const nom of NOMS_P) {
      const loc = pt.getByRole('radio', { name: new RegExp(`^${nom}\\.`) }).first();
      await loc.scrollIntoViewIfNeeded({ timeout: 5000 }).catch(() => {});
      const b = await loc.boundingBox();
      atteints.push(!!b && b.y >= 0 && b.y + Math.min(b.height, 44) <= 568 && b.height >= 43.5);
    }
    verifier('L’exemple, à 320 × 568 : les trois choix s’atteignent par défilement, 44 points au moins (E17)', atteints.every(Boolean), JSON.stringify(atteints));
    await captureT('exemple-depliant-320');
    await toucherT(pt.getByRole('radio', { name: /^Compact\./ }).first());
    await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000);
    await attendre(500);
    verifier('L’exemple, à 320 × 568 : « Compact » rend la page de Compact', (await cadreT() || '').includes('.designation { display: inline; }'));
    await pt.setViewportSize({ width: 393, height: 852 });
    await attendre(500);
    await toucherT(parLibelleT('Revenir en arrière'));
    await pt.getByText('Rénovation salle de bains').first().waitFor({ timeout: 8000 });

    /* 2. SUR LA CARTE D'UN BROUILLON. */
    await toucherT(pt.locator('button[aria-label^="Ouvrir le brouillon "]').filter({ hasText: 'Terrasse en bois' }).first());
    await parLibelleT(RANGEE_VOIX).waitFor({ timeout: 8000 });
    /* LE COMPTE DES ÉCRITURES COMPTE-T-IL ? Une ligne changée à la main doit
       le faire monter : sans cette preuve, « aucune écriture » plus bas
       pourrait venir d'un compteur qui ne compte rien. */
    const avantLigne = await ecrituresT();
    await toucherT(parLibelleT(`${TERRASSE}, ouvrir`));
    await pt.getByLabel('Désignation de la ligne', { exact: true }).first().fill(`${TERRASSE}, lames de 21 mm`);
    await toucherT(parLibelleT('Enregistrer cette ligne et revenir au devis'));
    const monte = await jusquaT(async () => (await ecrituresT()) > avantLigne, 10000);
    verifier(`le compte des écritures compte : une ligne changée à la main le fait monter (${avantLigne} → ${await ecrituresT()})`, !!monte);
    await toucherT(parLibelleT(RANGEE_VOIX));
    verifier('La carte de « Terrasse en bois » s’ouvre, en Épuré', !!(await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000))
      && (await rangeeT()).libelle === 'Présentation : Épuré');
    await attendre(800);
    await juger45('La carte');
    const carteEpure = await cadreT();
    /* Correction de l'épreuve de 2c-3a (TEL-1, ECR-2) : sur la séance d'un
       brouillon, qui lit les faits par le chemin de la base, « Détails de la
       fabrication » dit à part le temps de l'appel à la base (« lecture de la
       base N ms », après « lecture ») ; et, en démonstration, aucune ligne
       « Base et téléphone » : la comparaison d'Opus Dev ne tourne que sur la
       vraie base. */
    /* 2c-3b-4b (étape F, plan v2 §D.1), CHANGÉ EN LE DISANT : « Détails de
       la fabrication » est la DERNIÈRE ligne du dépliant « Ce que montre cet
       aperçu » (plus une rangée sous le document) — on ouvre le dépliant
       d'abord ; « Revenir au document » le ferme (X2). */
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    if (await parLibelleT('Détails de la fabrication').count()) {
      await toucherT(parLibelleT('Détails de la fabrication'));
      const detEpure = await texteT();
      verifier('La carte : « Détails de la fabrication » dit « lecture de la base N ms » dans ses durées, juste après « lecture » (TEL-1), '
        + 'et aucune ligne « Base et téléphone » en démonstration', /Durées : [^\n]*lecture \d+ ms · lecture de la base \d+ ms/.test(detEpure)
        && !detEpure.includes('Base et téléphone'), (detEpure.match(/Durées : [^\n]*/) || [''])[0]);
      await toucherT(parLibelleT('Revenir au document'));
      await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 10000);
    } else verifier('La carte : « Détails de la fabrication » existe (Opus Dev)', false);
    /* RIEN N'EST ÉCRIT (E7) : le compte des écritures et le stockage du
       navigateur, pris APRÈS l'ouverture (qui, elle, enregistre ce qui est en
       route), puis comparés après trois changements. */
    const ecrituresAvant = await ecrituresT();
    const stockageAvant = await stockageT();
    await choisir('La carte', 'Épuré', 'Classique', 'true|false|false', TETE_DU_CHOIX);
    const carteClassique = await cadreT();
    verifier('La carte : Classique, le même devis (« Platelage de terrasse en pin traité » des deux côtés), les titres des colonnes',
      !!carteClassique && carteClassique.includes(TERRASSE) && carteEpure.includes(TERRASSE) && carteClassique.includes('class="colonnes-entete"'));
    await pt.setViewportSize({ width: 320, height: 568 });
    await attendre(900);
    const part = await partT();
    verifier('La carte, en Classique à 320 × 568 : la feuille du document garde au moins 60 % de la hauteur utile', !!part && part.utile > 0
      && part.document / part.utile >= 0.6, JSON.stringify(part));
    if (part) noter('la part de la feuille, Classique, à 320 × 568', `${Math.round((100 * part.document) / part.utile)} %`);
    await pt.setViewportSize({ width: 393, height: 852 });
    await attendre(600);
    await choisir('La carte', 'Classique', 'Compact', 'false|true|false', TETE_DU_CHOIX);
    verifier('La carte : Compact', (await cadreT() || '').includes('.designation { display: inline; }') && (await cadreT() || '').includes(TERRASSE));
    /* 2c-3b-4b (étape F, plan v2 §D.1), CHANGÉ EN LE DISANT : « Détails de
       la fabrication » est la DERNIÈRE ligne du dépliant « Ce que montre cet
       aperçu » (plus une rangée sous le document) — on ouvre le dépliant
       d'abord ; « Revenir au document » le ferme (X2). */
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    if (await parLibelleT('Détails de la fabrication').count()) {
      await toucherT(parLibelleT('Détails de la fabrication'));
      const det = await texteT();
      verifier('La carte : « Détails de la fabrication » dit « Présentation : Compact », sans aucune clé', det.includes('Présentation : Compact')
        && !CLE_A_L_ECRAN.test(det), (det.match(CLE_A_L_ECRAN) || [])[0]);
      await toucherT(parLibelleT('Revenir au document'));
    } else verifier('La carte : « Détails de la fabrication » existe (Opus Dev)', false);
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const carteMontre = await texteT();
    verifier('La carte : « Ce que montre cet aperçu » dit qu’il ESSAIE « Compact » et que les devis restent en « Épuré » (M2, A7), sans aucune clé',
      carteMontre.includes(avec(PHRASE_DE_L_ESSAI, 'Compact', 'Épuré')) && !carteMontre.includes(PHRASE_DU_CHOIX('Compact'))
      && !carteMontre.includes('La présentation changera') && !CLE_A_L_ECRAN.test(carteMontre), carteMontre.slice(0, 400));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    await choisir('La carte', 'Compact', 'Épuré', 'false|false|true', TETE_DU_CHOIX);
    verifier('La carte : revenue en Épuré, la page d’Épuré du début, au caractère près', (await cadreT()) === carteEpure);
    const ecrituresApres = await ecrituresT();
    const stockageApres = await stockageT();
    verifier(`La carte : trois changements, AUCUNE écriture (${ecrituresAvant} → ${ecrituresApres}) et le stockage du navigateur identique (E7)`,
      ecrituresAvant === ecrituresApres && stockageAvant === stockageApres, `${stockageAvant.length} → ${stockageApres.length}`);
    noter('les écritures de la démonstration comptées pendant l’essai', `${ecrituresApres} en tout : la ligne changée à la main ; l’ouverture et les trois changements n’en ajoutent aucune`);
    await captureT('carte-epure-revenue');
    /* Revenue en Épuré, rien d'enregistré dans la fiche de démonstration :
       « Ce que montre cet aperçu » dit la présentation par défaut (M2, A6). */
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const carteRevenue = await texteT();
    verifier('La carte, revenue en Épuré sans rien d’enregistré : « Ce que montre cet aperçu » dit « Épuré », la présentation par défaut (M2, A6)',
      carteRevenue.includes(PHRASE_PAR_DEFAUT) && !carteRevenue.includes(LOGO_ILLISIBLE), carteRevenue.slice(0, 400));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    /* Fermer, rouvrir : l'aperçu repart d'Épuré. */
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.retourVoix));
    await parLibelleT(RANGEE_VOIX).waitFor({ timeout: 8000 });

    titre('II.11 2c-3b-4b (plan v2 §F.4) : la zone de validation à 45 points, chaque phrase COURTE sur deux lignes au plus, sans être coupée, et le document à 60 % au moins — à 393 × 852 et 320 × 568');
    /* L'ÉTAT NATUREL d'un brouillon de la démonstration : l'entreprise de
       démonstration garde ses cinq points, donc la règle « Pour le remettre »
       parle (`completer`, une phrase, `suite: null`). Puis CHAQUE phrase que
       la zone peut porter — les phrases courtes des règles, `nonValide`, et
       les quatre étapes de la chaîne — est POSÉE dans le même élément, par
       le DOM (une mesure de MISE EN PAGE : le même élément, ses styles, son
       `numberOfLines={2}`), puis rendue. Les états à bouton (« Valider et
       numéroter », « Refaire l’aperçu ») et `nonValide` par un vrai refus
       se mesurent dans `mesure-devis` (section 4b), où l'entreprise de
       démonstration est complétée par l'écran. */
    /* Une précondition qui manque ARRÊTE la mesure (`exiger`, ici, est le
       `require` de node). */
    const doitII11 = (ok, m) => { if (!ok) throw new Error(`précondition non tenue — ${m}`); };
    const TVZ = TEXTES_DE_LA_VALIDATION;
    const CLES_DES_PHRASES = ['pasSurCetAppareil', 'basePasPrete', 'mettreAJour', 'motifsNonLus', 'completer', 'presentationInconnue',
      'revenirALaPresentation', 'logoNonLu', 'logoIncomplet', 'logoAChoisir', 'marqueursSurLaPage', 'nonValide',
      'etapeEnregistrement', 'etapeValidation', 'etapeFabrication', 'etapeRangement',
      /* AJOUTÉE EN LE DISANT (essai sur l'iPhone du 21/12) : la phrase de
         l'issue `inconnue` — une erreur sortie de la chaîne —, que la zone
         porte à la place du bouton. */
      'erreurDeLaChaine'];
    const PHRASES_DE_LA_ZONE = CLES_DES_PHRASES.flatMap((k) => (k === 'revenirALaPresentation'
      ? ['Épuré', 'Classique', 'Compact'].map((nom) => ({ cle: `${k} (${nom})`, texte: TVZ[k].replace('%', nom) }))
      : [{ cle: k, texte: TVZ[k] }]));
    doitII11(PHRASES_DE_LA_ZONE.every((p) => typeof p.texte === 'string' && p.texte.length > 0 && !p.texte.includes('%')),
      `II.11 : les ${PHRASES_DE_LA_ZONE.length} phrases de la zone existent dans TEXTES_DE_LA_VALIDATION`);
    await toucherT(parLibelleT(RANGEE_VOIX));
    doitII11(await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000), 'II.11 : l’aperçu s’ouvre');
    await attendre(900);
    /* La zone : la vue au filet d'un point, de la largeur de l'écran, qui
       porte la phrase ; sa phrase : le texte de son enfant. */
    const zoneT = () => pt.evaluate(() => {
      const vw = window.innerWidth; const vh = window.innerHeight;
      const zones = [...document.querySelectorAll('div')].filter((e) => getComputedStyle(e).borderTopWidth === '1px'
        && Math.abs(e.getBoundingClientRect().width - vw) < 1 && e.children.length === 1 && e.firstElementChild.querySelector('div[dir="auto"]')
        && e.getBoundingClientRect().height > 30 && e.getBoundingClientRect().height < 60);
      const z = zones[zones.length - 1];
      if (!z) return null;
      const enfant = z.firstElementChild;
      const phrase = enfant.querySelector('div[dir="auto"]');
      const zb = z.getBoundingClientRect(); const eb = enfant.getBoundingClientRect(); const pb = phrase.getBoundingClientRect();
      const lh = parseFloat(getComputedStyle(phrase).lineHeight) || 1;
      return { h: zb.height, haut: zb.top, bas: zb.bottom, vh, enfantH: eb.height, phrase: phrase.innerText,
        lignes: Math.round(pb.height / lh), coupee: phrase.scrollHeight > phrase.clientHeight + 1, taille: getComputedStyle(phrase).fontSize };
    });
    const poserLaPhrase = (t) => pt.evaluate((x) => {
      const vw = window.innerWidth;
      const z = [...document.querySelectorAll('div')].filter((e) => getComputedStyle(e).borderTopWidth === '1px'
        && Math.abs(e.getBoundingClientRect().width - vw) < 1 && e.children.length === 1 && e.firstElementChild.querySelector('div[dir="auto"]')
        && e.getBoundingClientRect().height > 30 && e.getBoundingClientRect().height < 60).pop();
      if (!z) return false;
      z.firstElementChild.querySelector('div[dir="auto"]').textContent = x;
      return true;
    }, t);
    const z0 = await zoneT();
    doitII11(!!z0 && PHRASES_DE_LA_ZONE.some((p) => p.texte === z0.phrase.trim()),
      `II.11 : l’état naturel du brouillon montre une phrase de la zone (« ${z0 && z0.phrase} »)`);
    noter('II.11 : l’état naturel', `« ${z0.phrase.trim()} »`);
    const naturelle = z0.phrase;
    let pire = null;
    for (const [l, h] of [[393, 852], [320, 568]]) {
      await pt.setViewportSize({ width: l, height: h });
      await attendre(800);
      const echecsII11 = [];
      for (const ph of [{ cle: 'naturelle', texte: naturelle }, ...PHRASES_DE_LA_ZONE]) {
        doitII11(await poserLaPhrase(ph.texte), `II.11 : la phrase « ${ph.cle} » est posée`);
        await attendre(120);
        const z = await zoneT();
        const part = await partT();
        const ratio = part && part.utile > 0 ? part.document / part.utile : 0;
        const ok = !!z && Math.abs(z.h - 45) <= 0.6 && Math.abs(z.enfantH - 44) <= 0.6 && z.bas <= z.vh + 0.5 && z.lignes <= 2 && !z.coupee && ratio >= 0.6;
        if (!ok) echecsII11.push(`${ph.cle} : ${JSON.stringify({ z, ratio })}`);
        if (!pire || ratio < pire.ratio) pire = { ratio, cle: ph.cle, l, h };
      }
      verifier(`II.11 à ${l} × ${h} : l’état naturel et ${PHRASES_DE_LA_ZONE.length} phrases de la zone — la zone à 45 points (filet compris), son enfant `
        + 'à 44, entière à l’écran ; chaque phrase sur deux lignes au plus, sans être coupée ; le document à 60 % au moins de la hauteur utile',
      echecsII11.length === 0, echecsII11.slice(0, 4).join(' || '));
      await captureT(`ii11-zone-${l}`);
    }
    noter('II.11 : la plus petite part du document', pire ? `${Math.round(100 * pire.ratio)} % (« ${pire.cle} », ${pire.l} × ${pire.h})` : '—');
    await poserLaPhrase(naturelle);
    await pt.setViewportSize({ width: 393, height: 852 });
    await attendre(600);
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.retourVoix));
    await parLibelleT(RANGEE_VOIX).waitFor({ timeout: 8000 });

    /* II.11 — UN LOGO ILLISIBLE (relecture CODE-6 du 17/12, décision 7) :
       la phrase A9 posée AU-DESSUS du document, et la zone de validation
       qui parle, laissaient au document 42 % de la hauteur à 320 × 568
       (MESURÉ par la relecture). Désormais, quand la zone parle, A9 ne vit
       plus que dans « Ce que montre cet aperçu » : le document garde ses
       60 %, et la phrase n'est pas perdue. Le logo illisible est posé par le
       crochet de développement (un chemin sans adresse), dans l'état
       NATUREL du brouillon (la zone dit « Pour le remettre » : l'entreprise
       de démonstration garde ses points) ; la mesure est la VRAIE mise en
       page, pas une phrase posée par le DOM. */
    doitII11((await pt.evaluate(() => globalThis.__opusPresentationDemo(null, 'illisible'))) === true, 'II.11 : le crochet pose un logo illisible');
    await toucherT(parLibelleT(RANGEE_VOIX));
    doitII11(await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000), 'II.11 : l’aperçu s’ouvre, logo illisible');
    await attendre(900);
    for (const [l, h] of [[393, 852], [320, 568]]) {
      await pt.setViewportSize({ width: l, height: h });
      await attendre(800);
      const z = await zoneT();
      const part = await partT();
      const ratio = part && part.utile > 0 ? part.document / part.utile : 0;
      const t = await texteT();
      noter(`II.11 logo illisible à ${l} × ${h}`, `${Math.round(100 * ratio)} % ; la zone « ${z ? z.phrase.trim() : '—'} »`);
      verifier(`II.11 logo illisible à ${l} × ${h} (CODE-6) : la zone parle, à 45 points ; la phrase A9 n’est PAS posée au-dessus du document ; le `
        + 'document garde 60 % au moins de la hauteur utile',
      !!z && Math.abs(z.h - 45) <= 0.6 && !!z.phrase.trim() && t.split(LOGO_ILLISIBLE).length === 1 && ratio >= 0.6, JSON.stringify({ z, ratio }));
      await captureT(`ii11-logo-illisible-${l}`);
    }
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const depliantA9 = await texteT();
    verifier('II.11 logo illisible : « Ce que montre cet aperçu » dit A9, une fois — rien n’est perdu de ce que l’artisan doit savoir',
      depliantA9.split(LOGO_ILLISIBLE).length === 2, depliantA9.slice(0, 500));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    await pt.setViewportSize({ width: 393, height: 852 });
    await attendre(600);
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.retourVoix));
    await parLibelleT(RANGEE_VOIX).waitFor({ timeout: 8000 });
    doitII11((await pt.evaluate(() => globalThis.__opusPresentationDemo(null, null))) === true, 'II.11 : le crochet remet la fiche sans logo');

    titre('II.10 M2 (cahier §7.9) : la présentation ENREGISTRÉE et le logo, posés par le crochet de développement `__opusPresentationDemo`');
    /* Le crochet n'existe qu'en `__DEV__` (H.4 le tient) : il pose, dans la
       fiche de DÉMONSTRATION seulement, une présentation et un logo — ce que
       « Mon entreprise » écrira, sans passer par son écran. */
    const pose = await pt.evaluate(() => (typeof globalThis.__opusPresentationDemo === 'function'
      ? globalThis.__opusPresentationDemo('classique', true) : 'absent'));
    verifier('le crochet de développement existe, et pose « Classique » et le logo dans la fiche de démonstration', pose === true, String(pose));
    const ecrituresM2 = await ecrituresT();
    const stockageM2 = await stockageT();
    await toucherT(parLibelleT(RANGEE_VOIX));
    const ouvreM2 = await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000);
    await attendre(800);
    const docM2 = (await cadreT()) || '';
    const rM2 = await rangeeT();
    verifier('un devis dont l’entreprise a « Classique » enregistrée s’ouvre EN CLASSIQUE, et la rangée le dit (« Présentation : Classique »)',
      !!ouvreM2 && !!rM2 && rM2.libelle === 'Présentation : Classique' && docM2.includes('class="colonnes-entete"'), JSON.stringify(rM2));
    const lM2 = await logoDuCadre(pt);
    verifier('…et le logo est DESSINÉ dans le cadre (une seule image PNG, chargée, largeur naturelle non nulle, boîte non vide)',
      logoDessine(lM2) && (docM2.match(/<img /g) || []).length === 1, JSON.stringify(lM2));
    await captureT('m2-classique-logo');
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const m2Montre = await texteT();
    verifier('…« Ce que montre cet aperçu » dit la présentation de vos devis, « Classique » (A5), et rien du logo illisible',
      m2Montre.includes(avec(PHRASE_ENREGISTREE, 'Classique')) && !m2Montre.includes(LOGO_ILLISIBLE), m2Montre.slice(0, 400));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    await choisir('M2, la carte', 'Classique', 'Compact', 'false|true|false', avec(TETE_ENREGISTREE, 'Classique'));
    verifier('M2 : l’essai « Compact » rend la page de Compact, le logo toujours dessiné',
      logoDessine(await logoDuCadre(pt)) && ((await cadreT()) || '').includes('.designation { display: inline; }'));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const m2Essai = await texteT();
    verifier('M2 : « Ce que montre cet aperçu » dit qu’il ESSAIE « Compact » et que vos devis restent en « Classique » (A7)',
      m2Essai.includes(avec(PHRASE_DE_L_ESSAI, 'Compact', 'Classique')), m2Essai.slice(0, 400));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const ecrituresM2Apres = await ecrituresT();
    verifier(`M2 : ouvrir en Classique et essayer Compact n’écrit RIEN (${ecrituresM2} → ${ecrituresM2Apres}), le stockage du navigateur identique`,
      ecrituresM2Apres === ecrituresM2 && (await stockageT()) === stockageM2);
    /* Fermer, poser un logo ILLISIBLE (un chemin sans adresse), rouvrir. */
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.retourVoix));
    await parLibelleT(RANGEE_VOIX).waitFor({ timeout: 8000 });
    const pose2 = await pt.evaluate(() => globalThis.__opusPresentationDemo(null, 'illisible'));
    verifier('le crochet pose un logo illisible et retire la présentation enregistrée', pose2 === true, String(pose2));
    await toucherT(parLibelleT(RANGEE_VOIX));
    const ouvre2 = await jusquaT(() => pt.locator('iframe').count().then((k) => k === 1), 30000);
    await attendre(800);
    const doc2 = (await cadreT()) || '';
    const r2 = await rangeeT();
    const t2 = await texteT();
    const bA9 = await pt.getByText(LOGO_ILLISIBLE, { exact: true }).first().boundingBox({ timeout: 3000 }).catch(() => null);
    const bCadre = await pt.locator('iframe').first().boundingBox().catch(() => null);
    verifier('un logo illisible : l’aperçu s’ouvre quand même, en Épuré, et la page ne porte AUCUNE image',
      !!ouvre2 && !!r2 && r2.libelle === 'Présentation : Épuré' && !!doc2 && !/<img/i.test(doc2), JSON.stringify(r2));
    /* CHANGÉ EN LE DISANT (relecture CODE-6 du 17/12) : la zone de
       validation PARLE ici (« Pour le remettre » : l'entreprise de
       démonstration garde ses points) — A9 n'est donc plus posée au-dessus
       du document (elle lui prenait la place, décision 7), et ne se lit que
       dans « Ce que montre cet aperçu », juste après. Le cas où A9 se pose
       au-dessus (la zone muette) est tenu par H.2 de `verifier-apercu`. */
    verifier('…la zone de validation parle, et la phrase A9 n’est PAS posée au-dessus du document (CODE-6)',
      t2.split(LOGO_ILLISIBLE).length === 1 && !bA9 && !!bCadre, JSON.stringify({ bA9, bCadre }));
    await captureT('m2-logo-illisible');
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    const m2Liste = await texteT();
    verifier('…et « Ce que montre cet aperçu » la dit aussi, avec la présentation par défaut (A6)',
      m2Liste.includes(LOGO_ILLISIBLE) && m2Liste.includes(PHRASE_PAR_DEFAUT), m2Liste.slice(0, 500));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.depliant));
    await toucherT(parLibelleT(TEXTES_DE_L_ECRAN.retourVoix));
    await parLibelleT(RANGEE_VOIX).waitFor({ timeout: 8000 });
    verifier('le crochet remet la fiche de démonstration sans présentation ni logo', (await pt.evaluate(() => globalThis.__opusPresentationDemo(null, null))) === true);
    await ctxT.close();

    titre('II.8 La console');
    const graves = erreurs.filter((e) => !/play\(\)|Download the React DevTools|ResizeObserver|aria-hidden|Unknown event handler|accessibilityViewIsModal/.test(e));
    /* Le détail, GROUPÉ : chaque message une fois, avec son nombre. */
    const groupes = [...graves.reduce((m, e) => m.set(e, (m.get(e) || 0) + 1), new Map())].map(([e, k]) => `${k} × ${e}`);
    verifier('aucune erreur de console grave', graves.length === 0, groupes.slice(0, 8).join(' || '));
    verifier('…et aucun « Blocked script execution » : le cadre n’a jamais eu de script à bloquer',
      !erreurs.some((e) => /Blocked script execution/i.test(e)));
  } catch (e) {
    verifier('la mesure de l’application est allée au bout', false, String(e && e.stack).slice(0, 1200));
    await capture('erreur').catch(() => {});
  } finally {
    await n.close();
  }
}

/* ------------------------------------------------------------------ */
/*  Le bilan                                                            */
/* ------------------------------------------------------------------ */

if (SORTIES) writeFileSync(path.join(SORTIES, 'releve-indicatif.json'), `${JSON.stringify({ releve, indicatifs }, null, 1)}\n`);
else rmSync(DOSSIER, { recursive: true, force: true });
console.log(`\n${justes} justes, ${echecs} en échec${SORTIES ? ` — sorties dans ${SORTIES}` : ''}.`);
console.log('Ce que cette mesure ne dit pas : rien de l’iPhone (pdf-lib sous Hermes, la mise en page de WebKit, '
  + 'l’afficheur de PDF d’iOS, VoiceOver lui-même).');
process.exit(echecs ? 1 : 0);
