/**
 * LIRE LES PAQUETS QUE GITHUB VIENT DE CONSTRUIRE — étape 2c-1, cahier §8.4
 * (K12).
 *
 * POURQUOI LIRE LA SORTIE, ET PAS LE CODE
 * ---------------------------------------
 * `npx expo export` a déjà rendu 0 en affichant une pile d'import (CLAUDE.md,
 * lot de la fiche client : un paquet inventé, et le code de sortie mentait).
 * Le job `verifier` de GitHub construit donc ses paquets en gardant leur
 * journal (`… 2>&1 | tee /tmp/export-<plateforme>.log`, sous `bash -o
 * pipefail`), puis ce script LIT ce que chaque export a écrit et ce qu'il a
 * produit. `verifier-atelier` fige la forme de ce job, cette étape comprise.
 *
 *   node scripts/lire-exports.mjs --dans /tmp
 *
 * Il attend, dans le dossier donné :
 *   export-ios.log      et paquet-ios/        (le paquet publié, en bytecode Hermes)
 *   export-android.log  et paquet-android/
 *   export-web.log      et paquet-web/        (avec ses cartes de sources : `--source-maps`)
 *   export-ios-dev.log  et paquet-ios-dev/    (le paquet de DÉVELOPPEMENT : `--dev`)
 *
 * CE QU'IL VÉRIFIE
 * ----------------
 *   1. pour chacun des quatre : exactement un « Exported: <son dossier> »,
 *      zéro « Import stack », et le paquet produit (`metadata.json`, un seul
 *      fichier de paquet de la bonne nature) ;
 *   2. dans le `.hbc` iOS (le bytecode d'Hermes, reconnu à son en-tête) : les
 *      textes du tampon, cherchés EN UTF-16 — Hermes y range les chaînes qui
 *      ne sont pas en ASCII, et un `grep` ordinaire ne les verrait pas
 *      (CLAUDE.md, 2b-3) —, et `PDFDocument` : `@cantoo/pdf-lib` est bien
 *      DANS le paquet, pas la dépendance facultative laissée vide qu'un
 *      `npm ci` oublié produirait (D29). Une contre-épreuve : une marque
 *      fausse n'y est pas (la recherche n'est pas vraie par construction) ;
 *   3. le paquet du NAVIGATEUR, par ses cartes de sources : ni
 *      `expo-print`, ni `react-native-webview`, ni `@cantoo/pdf-lib` — au
 *      navigateur, `printToFileAsync` EST `window.print()` —, et ce sont
 *      bien `devis-pdf.web.js` et `AfficheurPdf.web.js` qui y sont (le refus
 *      STRUCTUREL des `.web.js` : un import écrit avec `.js` les ferait
 *      sauter, K12) ;
 *   2 bis. (étape « modèles et logo », M0, 01/12/2026) le `.hbc` iOS publié
 *      ne contient NI le PDF témoin, NI les exemples d'Opus Dev (leurs
 *      marques, ci-dessous) : ce sont des données de développement, et une
 *      sortie anticipée « if (!__DEV__) return » les y laissait (MESURÉ le
 *      30/11 : 67 787 octets). Chaque marque est d'abord trouvée dans SON
 *      fichier source, et dans aucun autre fichier de `src/` : sinon son
 *      absence ne prouverait rien. Et elle doit être DANS UNE CHAÎNE DU CODE
 *      de ce fichier (lue par l'arbre de TypeScript) : la construction
 *      publiée retire les commentaires, les noms, et les chemins d'import
 *      (Metro les remplace par des numéros) — MESURÉ le 01/12 sur le `.hbc`
 *      de `006b77a`, qui portait les exemples ET le témoin : « LE PDF TÉMOIN
 *      DES EMPREINTES », « entrepriseEtFiche », « ./devis-demo.js » y
 *      valaient 0. Une marque de ce genre rendrait la recherche aveugle.
 *      Depuis l'étape 0 bis de M2 (05/12/2026), le calcul des empreintes
 *      d'Opus Dev (`empreintes-apercu.js`) a ses marques dans la même liste ;
 *      et les RECETTES des mentions (`commeImprime`, `PAIRES`), sorties de
 *      `src/` vers `scripts/donnees/mentions-recettes.mjs`, ont les leurs :
 *      dans leur fichier, dans AUCUN fichier de `src/`, et pas dans le
 *      `.hbc`. Puis le `.hbc` ne dépasse pas le PLAFOND
 *      (`PLAFOND_HBC_IOS`, écrit une fois, avec sa raison) — la taille, le
 *      plafond et la marge s'affichent à chaque passage. Et aucun chemin de
 *      la machine n'est dans le `.hbc` (ni celui du dépôt, ni l'adresse d'un
 *      fichier joint servi depuis hors du dépôt) : la taille ne dépend donc
 *      pas du dossier de travail (celui de GitHub n'est pas celui du
 *      conteneur) ;
 *   2 ter. (2c-3b-4b, étape 0 — pC) dans les `.hbc` iOS ET Android : l'index
 *      de `@expo/vector-icons` n'y est pas (la chaîne `zocial`, le nom de
 *      police d'une famille qu'Opus n'emploie pas, absente), et la
 *      contre-épreuve (`material-community`, une famille employée, présente) ;
 *      et, dans le paquet de développement, `build/Icons.js` absent,
 *      `build/Feather.js` présent (`ICONES`, avec ses mesures) ;
 *   4. le paquet de DÉVELOPPEMENT iOS : ZÉRO `asyncRequire` (CLAUDE.md :
 *      « `await import(...)` interdit dans `src/` », deux incidents). C'est
 *      le paquet de développement qu'il faut lire : celui de production
 *      range tout dans un seul fichier et ne montre rien. MESURÉ le
 *      27/11/2026 sur une copie du dépôt : sans `await import`, 0 ; avec UN
 *      seul `await import(...)` ajouté à `App.js`, **15** — le nombre que
 *      CLAUDE.md avait relevé sur le paquet servi par Metro. Le contrôle
 *      n'est donc pas aveugle ; et il exige que ce paquet soit bien un
 *      paquet de développement (ses modules y portent leur nom). Et les
 *      marques du témoin et des exemples y SONT (M0) : Opus Dev, où `__DEV__`
 *      vaut vrai, les garde. Ce n'est PAS la preuve qu'une marque survit à
 *      la construction publiée : ce paquet n'est pas réduit, il garde les
 *      commentaires et les noms. Ce qui le prouve, c'est la règle « une
 *      chaîne du code » du 2 bis (MESURÉ le 01/12 : dans le `.hbc` de
 *      `006b77a`, toutes les chaînes des exemples hors chemins d'import y
 *      sont).
 *
 * Codes de sortie : 0 juste ; 1 un paquet absent, ou qui ne se lit pas comme
 * il faut ; 2 la machine (le dossier donné n'existe pas).
 */
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

const RACINE = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { TEXTES_DU_TAMPON } = await import(pathToFileURL(path.join(RACINE, 'src/lib/tampon-apercu.js')).href);

const iDans = process.argv.indexOf('--dans');
const DANS = path.resolve(iDans > 0 ? process.argv[iDans + 1] || '' : '/tmp');
if (!existsSync(DANS) || !statSync(DANS).isDirectory()) {
  console.error(`✘ La machine : le dossier « ${DANS} » n’existe pas. Donnez celui des paquets par --dans <dossier>.`);
  process.exit(2);
}

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return true; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${String(detail).slice(0, 1200)}` : ''}`);
  return false;
};

/* Les couleurs du terminal retirées : un journal coloré ne doit pas cacher
   « Exported ». */
const ECHAP = String.fromCharCode(27);
const COULEURS = new RegExp(`${ECHAP}\\[[0-9;]*[A-Za-z]`, 'g');
const sansCouleurs = (s) => s.replace(COULEURS, '');
/* Les fichiers d'un dossier, récursivement (le paquet range ses fichiers
   sous `_expo/static/js/<plateforme>/`). */
const fichiers = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? fichiers(p) : [p];
}) : []);

/* Les ORACLES, écrits en toutes lettres (K11) : les marques et la diagonale
   du tampon, les quatre points du numéro en attente, la rangée de la saisie.
   Et chaque texte NON ASCII de `TEXTES_DU_TAMPON`, pour qu'un texte ajouté au
   tampon demain soit cherché lui aussi. */
const ORACLES_UTF16 = [
  'APERÇU — ce document n’est pas remis',
  'Document d’essai — sans valeur',
  'Exemple — données inventées',
  'APERÇU',
  '····',
  'Aperçu du devis (page A4)',
  /* 2c-5a (constructeur 4, cahier 2c-5 v2 §7.6) : le titre du mode de la
     réponse notée (`TEXTES_DE_LA_REPONSE.titre`, `reponse-devis.js`, que la
     fiche d'un devis validé affiche) — DANS le `.hbc` iOS publié, en
     UTF-16. */
  'Qu’a répondu votre client ?',
  /* 2c-5b (plan, étape 7) : le bouton de la confirmation de « Faire une
     nouvelle version » (`TEXTES_DE_LA_REPONSE.versionOui`, le même fichier,
     affiché par `VersionDuDevis.js`) — DANS le `.hbc` iOS publié. Ce texte-là
     et pas « Faire une nouvelle version » : Hermes ne range en UTF-16 qu'une
     chaîne qui a un caractère hors ASCII. Le nom du bouton n'a aucun accent :
     il est rangé un octet par caractère, et la recherche en UTF-16 n'y
     trouverait que le TITRE de la confirmation, qui commence par les mêmes
     mots (MESURÉ sur le paquet du 30/12) — un bouton disparu passerait. */
  'Préparer la nouvelle version',
];
const nonAscii = (t) => [...t].some((c) => c.codePointAt(0) > 127);
const CHERCHES = [...new Set([...ORACLES_UTF16, ...Object.values(TEXTES_DU_TAMPON).filter(nonAscii)])];
const FAUSSE = 'APERÇU — ce document est remis';
const MAGIE_HERMES = Buffer.from([0xc6, 0x1f, 0xbc, 0x03, 0xc1, 0x03, 0x19, 0x1f]);

/* LE PLAFOND DU `.hbc` iOS PUBLIÉ, en octets — écrit UNE fois, ici.
   D'où il vient : l'étape 2c-1 s'était fixé de ne pas faire grossir le
   paquet iOS de plus de 1 500 000 octets (1,5 Mo), mesurés depuis la
   reconstruction du 26/11 (`2a1929a`) : 6 627 733 octets (remesuré le 30/11 ;
   CLAUDE.md écrivait 6 627 732 — le bruit d'un export est de ±2 octets, le
   nom du dossier temporaire de Metro, `/tmp/expo-bundler-<hasard>`, gravé
   dans le paquet). 6 627 733 + 1 500 000 = 8 127 733. Pourquoi un plafond :
   chaque octet de ce fichier se télécharge, se charge et se garde en mémoire
   sur le téléphone de chaque utilisateur, et rien ne le tenait — à 2c-2 il
   ne restait que 11 707 octets sans que personne ne l'ait vu venir. LE
   RELEVER EST UNE DÉCISION DU PROPRIÉTAIRE, PAS UN RÉGLAGE : on cherche
   d'abord ce qui a grossi.
   RELEVÉ UNE FOIS, de 100 000 octets, le 14/12/2026 (décision du
   propriétaire, « Relever l'alarme », au début de 2c-3b-4) : il ne restait
   que 15 023 octets de marge (mesuré par GitHub sur `83813ff`, après
   l'allègement de 2c-3b-2), et 2c-3b-4 en coûte probablement 15 à 50 000.
   Le gros levier qui restait — sortir la démonstration sans `.env` du
   paquet publié, environ −103 Ko — est un lot à part, pas décidé.
   8 127 733 + 100 000 = 8 227 733. La règle « prévenir sous 15 000 octets
   de marge » ne change pas.
   RELEVÉ UNE SECONDE FOIS, de 100 000 octets, le 27/12/2026 (décision du
   propriétaire, « Relever l'alarme », Q7 du cahier de 2c-5) : il ne restait
   que 26 091 octets de marge (mesuré par GitHub sur `ac1e2f5`, après 2c-4,
   qui fait entrer le paquet du partage dans la version publiée), et 2c-5
   en coûte probablement 40 000 à 70 000 (estimé, pas mesuré). Le gros
   levier reste le même lot à part, pas décidé.
   8 227 733 + 100 000 = 8 327 733. */
const PLAFOND_HBC_IOS = 8327733;
/* LE SEUIL OÙ L'ON PRÉVIENT, en octets de marge sous le plafond — la
   décision du propriétaire du 02/12/2026 (« Garder la limite », TECHNIQUE-1
   de M1) : plus de budget par étape ; le plafond reste la seule limite, et
   dès qu'il reste MOINS de 15 000 octets sous lui, on PRÉVIENT le
   propriétaire AVANT de continuer, en cherchant d'abord quoi alléger. Ce
   n'est pas un refus : la ligne « ⚠ » ne fait rougir aucune vérification
   (seul le dépassement du plafond rougit). `verifier-atelier` tient les deux
   nombres en dur : changer l'un ou l'autre se décide. */
const SEUIL_POUR_PREVENIR = 15000;
const enOctets = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');

/* LES DONNÉES DE DÉVELOPPEMENT, et leurs MARQUES (M0, mesurées le 30/11) :
   des chaînes ASCII qui n'existent que dans leur fichier, chacune DANS UNE
   CHAÎNE DU CODE (entre apostrophes : une valeur, ni un commentaire, ni un
   nom, ni un chemin d'import), et que Metro range telles quelles dans le
   paquet quand le fichier y entre. Le témoin : le début, et une tranche du
   MILIEU, du PDF témoin en base64 (deux marques : un seul remplacement
   maladroit ne le rend plus invisible ; la tranche MESURÉE le 01/12 : 1 dans
   le `.hbc` de `006b77a`, 0 dans celui de M0) ; les exemples : l'identifiant
   du devis de l'exemple de 60 lignes, celui de son client, l'adresse
   inventée. */
const MARQUES_DE_DEVELOPPEMENT = [
  { fichier: 'src/data/pdf-temoin.js', marque: 'JVBERi0xLjQKJdPr6eEKMSAwIG9iago8PC9UaXRsZSA8' },
  { fichier: 'src/data/pdf-temoin.js', marque: '0633Jyu8ZuEDxW8LLfcpfhKcTiO37mXFOmd5ld/sYoTvAnjh' },
  { fichier: 'src/data/apercu-exemples.js', marque: 'de000060-0000-4000-8000-000000000060' },
  { fichier: 'src/data/apercu-exemples.js', marque: 'cl-exemple-60' },
  { fichier: 'src/data/apercu-exemples.js', marque: '7 chemin Imaginaire' },
  /* Étape 0 bis de M2 (05/12/2026, TECHNIQUE-2) : le calcul des empreintes
     d'Opus Dev, sorti de `composition-apercu.js` (qui part dans la version
     publiée) vers `empreintes-apercu.js`, chargé dans la branche `__DEV__`.
     Ses deux listes de paires sont des DONNÉES du calcul, écrites en une
     chaîne chacune et découpées : une paire de chacune sert de marque. */
  { fichier: 'src/lib/empreintes-apercu.js', marque: 'E60:exempleSoixanteLignes' },
  { fichier: 'src/lib/empreintes-apercu.js', marque: 'Ec:classique Ek:compact' },
  /* Étape 0 de 2c-3b (10/12/2026, TEL-5) : la comparaison base / téléphone
     d'Opus Dev (`lignesDeLaComparaison`, `cheminsQuiDifferent`) a quitté
     `etapes-apercu.js` et `instantane-devis.js`, qui partent dans la version
     publiée, pour `empreintes-apercu.js`. Une chaîne de SON code, écrite
     dans ce seul fichier (l'argument de `nombreLocal`) : MESURÉ, elle est
     dans le `.hbc` iOS d'avant (878aeb6, en UTF-16) et plus dans celui
     d'après. Les deux marques ci-dessus ne voyaient pas ce déménagement :
     une comparaison revenue dans `etapes-apercu.js` les laisserait au vert. */
  { fichier: 'src/lib/empreintes-apercu.js', marque: 'chemins diffèrent' },
  /* …et une chaîne du code de `cheminsQuiDifferent` ELLE-MÊME (relecture de
     l'étape 0, CTL-6 et COD-3, MESURÉ) : une copie de la fonction remise dans
     `instantane-devis.js` (publié) laissait les marques au vert, puisque
     « chemins diffèrent » est écrit par `lignesDeLaComparaison`, pas par
     elle. « (racine) » n'est écrit, dans `src/`, que par elle (MESURÉ par la
     contre-relecture : 0 dans les `.hbc` publiés iOS et Android de l'étape 0,
     4 dans le paquet de développement). Une garde de l'oubli : une copie qui
     changerait ce littéral lui échapperait. */
  { fichier: 'src/lib/empreintes-apercu.js', marque: '(racine)' },
  /* 2c-3b-2, ALLÈGEMENT DU PAQUET PUBLIÉ (11/12/2026) : ce qui ne servait
     qu'à Opus Dev dans des fichiers publiés a quitté `etapes-apercu.js`,
     `devis-pdf.js` et `DevisScreen.js` pour `empreintes-apercu.js`. Deux
     chaînes de SON code, écrites dans ce seul fichier de `src/` : un nom de
     durée des Détails de la fabrication (`detailsDeFabrication`), et la
     ligne des exemples de « Mes devis » (`TEXTES_D_OPUS_DEV`, cherchée en
     UTF-16 comme Hermes la range). MESURÉ dans un clone : chacune 1 fois dans
     le `.hbc` iOS d'avant l'allègement, 0 fois après. Les marques plus haut
     ne voyaient pas ce déménagement : des Détails revenus dans
     `etapes-apercu.js` les laisseraient au vert. */
  { fichier: 'src/lib/empreintes-apercu.js', marque: 'relecture du PDF' },
  { fichier: 'src/lib/empreintes-apercu.js', marque: 'Pour les essais de l’aperçu (Opus Dev seulement)' },
  /* M2 (étape 3, 05/12/2026 ; cahier M2 §7.8, PT-15) : le LOGO DE
     DÉMONSTRATION (`LOGO_DEMO`, `apercu-exemples.js`), une tranche du MILIEU
     de son base64 (les caractères 400 à 448) — jamais son début : tout PNG
     en base64 commence par `iVBORw0KGgo`, que le gabarit publié contient
     (`devis-html.js` vérifie la signature d'un logo), et l'absence d'un
     début ne prouverait rien. Absente du `.hbc` publié, présente dans le
     paquet de développement ; écrite dans ce seul fichier (S84). */
  { fichier: 'src/data/apercu-exemples.js', marque: 'A9KDHwf8Oct3jzDgPt8twoCbbsC7bsOAO303CANu9V0vDLjX' },
  /* 2c-3b-2 (11/12/2026 ; cahier 2c-3b §4.8) : L'EXEMPLE « DEVIS VALIDÉ »
     d'Opus Dev (`exempleDevisValide`, `apercu-exemples.js`) — l'instant fixe
     qui le date, une chaîne de SON code, écrite dans ce seul fichier de
     `src/` (la date du jour d'un devis validé inventé, jamais en base).
     Absente du `.hbc` publié, présente dans le paquet de développement : la
     fonction vit dans le fichier des exemples, chargé dans la branche
     `__DEV__` d'`OpusApp.js`. */
  { fichier: 'src/data/apercu-exemples.js', marque: '2026-12-10T11:00:00Z' },
  /* M2 (étape 4, 05/12/2026 ; décision Q4 du propriétaire, 02/12) : LE TEXTE
     INVENTÉ DE LA DÉMONSTRATION (`src/data/demo.js`), chargé par `api.js`
     dans la branche `__DEV__` seulement. Deux données de ce fichier : le
     nom d'un artisan inventé, et un commentaire de démonstration. Absentes
     du `.hbc` publié, présentes dans le paquet de développement. */
  { fichier: 'src/data/demo.js', marque: 'Quintavel Serrurerie' },
  { fichier: 'src/data/demo.js', marque: 'On attaque les murs la semaine prochaine' },
  /* 2c-3b-4a (14/12/2026 ; plan de 4a, D.3) : LES JUMEAUX DE LA VALIDATION
     (`src/data/devis-demo.js`, chargé par `api.js` dans la branche `__DEV__`
     seulement, comme `demo.js`) — deux chaînes de SON code, écrites dans ce
     seul fichier de `src/` : un nom de ce que `valider` exige qu'on lui
     injecte (`exigerValidation`), et l'identifiant de la graine « Validé »
     (`DEVIS_DEMO_IDS.valide`). Sans elles, rien ne voyait les jumeaux
     revenir dans le paquet publié : aucune marque ne visait ce fichier.
     Absentes du `.hbc` publié, présentes dans le paquet de développement. */
  { fichier: 'src/data/devis-demo.js', marque: 'fichierAbsentDe' },
  { fichier: 'src/data/devis-demo.js', marque: 'de000006-0000-4000-8000-000000000006' },
  /* 2c-5a (constructeur 4, cahier 2c-5 v2 §7.6) : LES GRAINES DE LA RÉPONSE
     NOTÉE et les jumeaux de la section 57 (`zoneDe`, `rangementDe`, la
     liste en cases), dans le même fichier — deux chaînes de SON code,
     écrites dans ce seul fichier de `src/` : l'identifiant de la graine « à
     ranger » à la validité finie (`DEVIS_DEMO_IDS.aRangerFini`), et la
     désignation d'un des 28 acceptés de la case coupée (une valeur de
     donnée, entre apostrophes). Absentes du `.hbc` publié, présentes dans le
     paquet de développement. (Le refus d'une graine impossible, essayé
     d'abord, vit dans un gabarit `${…}` : la lecture des marques ne le
     compte pas comme une chaîne — MESURÉ, il a fait rougir ce contrôle.) */
  { fichier: 'src/data/devis-demo.js', marque: 'de000014-0000-4000-8000-000000000014' },
  { fichier: 'src/data/devis-demo.js', marque: 'Joint silicone de la douche' },
  /* 2c-5b (plan, étape 3, 29/12/2026) : LES GRAINES DE LA NOUVELLE VERSION et
     le jumeau de `refaire_devis`, dans le même fichier — la désignation de la
     paire validée (une chaîne de SON code, écrite dans ce seul fichier de
     `src/`). Absente des `.hbc` publiés, présente dans le paquet de
     développement. */
  { fichier: 'src/data/devis-demo.js', marque: 'Porte coulissante en applique, fournie et posée' },
  /* 2c-4a (22/12/2026) : la marque de LA SONDE DU PARTAGE d'Opus Dev
     (`essai-du-partage.js`) vivait ici ; la sonde est RETIRÉE avec 2c-4b
     (cahier 2c-4 v3 §3.1, E23), sa marque avec elle. */
  /* 2c-4b (cahier 2c-4 v3 §4.5.4) : LES ÉTATS DE L'EXEMPLE DU VOLET
     D'ENVOI (`src/data/volet-exemples.js`, chargé par
     `ExemplesDuVolet.js`, lui-même chargé par `OpusApp.js` dans une
     branche « if (__DEV__) »). Une chaîne de SON code, écrite dans ce seul
     fichier de `src/` : le numéro INVENTÉ du devis de l'exemple (T26 :
     jamais celui d'un vrai devis). Absente des `.hbc` publiés, présente
     dans le paquet de développement. */
  { fichier: 'src/data/volet-exemples.js', marque: 'DEV-2026-0742' },
];
/* LE PAQUET DU PARTAGE, `react-native-share` (2c-4a, 22/12/2026 ; cahier
   2c-4 v2 §6.7, CTL-6) — sa marque : une chaîne du CODE de la source que
   Metro prend pour le téléphone (le champ `react-native` de son
   `package.json` : `src/index.tsx`), qu'AUCUN fichier de `src/`, d'`App.js`
   ni d'`index.js` n'écrit. En 2c-4a, seule la sonde d'Opus Dev atteint
   l'enveloppe (`partage-devis.js`) : la marque est ABSENTE des `.hbc` iOS et
   Android publiés, et le paquet n'est pas dans les sources du navigateur ;
   elle est PRÉSENTE dans le paquet de développement, avec son module. Et la
   contre-épreuve qui compte, MESURÉE le 22/12 dans un clone : avec
   `partage-devis.js` importé en haut d'`App.js`, la marque est dans le `.hbc`
   iOS publié (la chaîne d'un `throw new Error(…)` survit à la construction).
   (La sonde d'Opus Dev est retirée avec 2c-4b.)
   EN 2c-4b, le geste charge le paquet dans la version publiée : la condition
   s'INVERSE (présente dans le `.hbc` iOS), EN LE DISANT ici.
   2c-4b (cahier 2c-4 v3 §3.2, commit 5), FAIT EN LE DISANT : la fiche d'un
   devis validé importe `partage-devis` (« Envoyer à votre client ») ; la
   marque est désormais EXIGÉE dans les `.hbc` iOS ET Android publiés
   (Metro prend `partage-devis.js` pour les deux ; sur Android, la fiche ne
   montre pas le bouton, mais le paquet y entre — mesuré). Au navigateur,
   c'est `partage-devis.web.js` : le paquet reste absent de ses sources. */
const PAQUET_DU_PARTAGE = {
  source: 'node_modules/react-native-share/src/index.tsx',
  marque: 'To share to Instagram Stories you need to provide appId',
};
/* LES RECETTES DES MENTIONS, SORTIES DE `src/` (étape 0 bis de M2,
   05/12/2026) : `commeImprime` et `PAIRES` ne servent qu'aux contrôles ;
   elles vivaient dans `src/data/mentions-devis.js`, que la page importe, et
   partaient dans le paquet du téléphone. Elles vivent désormais dans
   `scripts/donnees/mentions-recettes.mjs`, hors du paquet. Leurs marques :
   une chaîne du CODE de ce fichier (lue par l'arbre, comme ci-dessus), que
   AUCUN fichier de `src/`, d'`App.js` ou d'`index.js` n'écrit — sinon elle
   pourrait être dans le `.hbc` pour une autre raison —, et qui n'est pas
   dans le `.hbc` iOS publié. Le genre d'une paire, et la clé de la source
   de l'avis type. */
const MARQUES_SORTIES_DE_SRC = [
  { fichier: 'scripts/donnees/mentions-recettes.mjs', marque: 'passage_officiel' },
  { fichier: 'scripts/donnees/mentions-recettes.mjs', marque: 'conso_annexe_R221_3' },
];
/* LES ICÔNES PAR SOUS-CHEMIN, PROUVÉES PAR LE PAQUET (2c-3b-4b, étape 0 —
   pC, décision 6 du propriétaire ; mineur 22 de la critique du plan).
   `verifier-imports` refuse l'index de `@expo/vector-icons` dans les
   SOURCES ; rien ne disait qu'il était sorti du PAQUET — un module de
   `node_modules` qui l'importerait le ramènerait, sans une ligne de `src/`.
   La preuve : une chaîne de code propre à une famille qu'Opus n'emploie
   PAS, le nom de police de Zocial (`createIconSet(glyphMap, 'zocial',
   font)`, `build/Zocial.js`), ABSENTE des `.hbc` iOS et Android. MESURÉ le
   16/12/2026 : 1 fois dans chacun des deux `.hbc` avant pC (l'index charge
   les quinze familles), 0 après. Et, pour que l'absence prouve quelque
   chose (la recherche n'est pas aveugle) : la chaîne de même nature d'une
   famille qu'Opus EMPLOIE, le nom de police de MaterialCommunityIcons
   (`'material-community'`, `build/MaterialCommunityIcons.js`), PRÉSENTE
   dans les deux `.hbc` (MESURÉ : 1 avant, 1 après). Chacune doit être une
   CHAÎNE DU CODE de son fichier dans `node_modules`, et n'être écrite par
   aucun fichier du paquet d'Opus (`src/`, `App.js`, `index.js`) : sinon
   elle serait dans le `.hbc` pour une autre raison.
   Et dans les paquets où les modules portent leur nom — le paquet de
   DÉVELOPPEMENT iOS, et les cartes de sources du navigateur —, l'index
   lui-même n'y est pas, ni Zocial, et `build/Feather.js` y est. L'index
   n'a PAS le même fichier partout (MESURÉ le 16/12, et c'est le piège :
   une première version ne cherchait que `build/Icons.js`, ABSENT du paquet
   de développement iOS AVANT pC aussi — elle n'aurait rien vu) : Metro
   prend `build/IconsLazy.js` (le champ `main`) pour le téléphone, et
   `build/Icons.js` (le champ `module`) pour le navigateur. Les deux sont
   cherchés partout. MESURÉ avant pC : `IconsLazy.js` 1 fois dans le
   paquet de développement iOS, `Icons.js` dans les sources du navigateur ;
   0 après. */
const ICONES = {
  absente: { famille: 'Zocial', source: 'node_modules/@expo/vector-icons/build/Zocial.js', marque: 'zocial' },
  presente: { famille: 'MaterialCommunityIcons', source: 'node_modules/@expo/vector-icons/build/MaterialCommunityIcons.js',
    marque: 'material-community' },
  modulesAbsents: ['node_modules/@expo/vector-icons/build/IconsLazy.js', 'node_modules/@expo/vector-icons/build/Icons.js',
    'node_modules/@expo/vector-icons/build/Zocial.js'],
  employee: 'node_modules/@expo/vector-icons/build/Feather.js',
};
/* Une marque se cherche dans le `.hbc` dans les DEUX formes où Hermes range
   une chaîne : ASCII (latin1) et UTF-16 (s'il lui arrivait d'y passer). */
const dansLeBytecode = (b, t) => b.includes(Buffer.from(t, 'latin1')) || b.includes(Buffer.from(t, 'utf16le'));

/* Les fichiers que Metro peut mettre dans le paquet : `src/`, `App.js`,
   `index.js`. */
const fichiersDuPaquet = (() => {
  const dans = (d) => (existsSync(d) ? readdirSync(d, { withFileTypes: true }).flatMap((x) => {
    const p = path.join(d, x.name);
    return x.isDirectory() ? dans(p) : [p];
  }) : []);
  return [...dans(path.join(RACINE, 'src')), path.join(RACINE, 'App.js'), path.join(RACINE, 'index.js')]
    .filter((f) => /\.(js|jsx|ts|tsx)$/.test(f) && existsSync(f));
})();
/* LES CHAÎNES DU CODE d'un fichier qui contiennent une marque, lues par
   l'arbre de TypeScript : les littéraux entre apostrophes ou entre accents
   graves sans expression — ni un commentaire, ni un nom (la construction
   publiée les retire). Et on en EXCLUT : un chemin de module (l'argument
   d'un `require` ou d'un `import()`, un `import … from`, un `export … from`) —
   MESURÉ, Metro le retire du `.hbc` même quand le module y est ; une
   directive (« 'use strict' ») ; et un littéral sous une condition qui nomme
   `__DEV__` (un `if`, un ternaire, un `&&` ou un `||`) : la construction
   publiée le plierait. */
const estUnCheminDeModule = (n) => {
  const p = n.parent;
  return (ts.isCallExpression(p) && (p.expression.kind === ts.SyntaxKind.ImportKeyword
      || (ts.isIdentifier(p.expression) && p.expression.text === 'require')))
    || ts.isImportDeclaration(p) || ts.isExportDeclaration(p) || ts.isExternalModuleReference(p) || ts.isExpressionStatement(p);
};
const nommeDev = (n) => {
  let oui = false;
  const voir = (x) => { if (ts.isIdentifier(x) && x.text === '__DEV__') oui = true; ts.forEachChild(x, voir); };
  voir(n);
  return oui;
};
const sousUneConditionDeDev = (n) => {
  for (let a = n.parent; a; a = a.parent) {
    if ((ts.isIfStatement(a) || ts.isConditionalExpression(a)) && nommeDev(a.expression || a.condition)) return true;
    if (ts.isBinaryExpression(a) && [ts.SyntaxKind.AmpersandAmpersandToken, ts.SyntaxKind.BarBarToken].includes(a.operatorToken.kind)
      && nommeDev(a.left)) return true;
  }
  return false;
};
const chainesDuCodeAvec = (texte, nom, marque) => {
  const sf = ts.createSourceFile(nom, texte, ts.ScriptTarget.Latest, true, ts.ScriptKind.JS);
  let n = 0;
  const visite = (x) => {
    if ((ts.isStringLiteral(x) || ts.isNoSubstitutionTemplateLiteral(x)) && x.text.includes(marque)
      && !estUnCheminDeModule(x) && !sousUneConditionDeDev(x)) n += 1;
    ts.forEachChild(x, visite);
  };
  visite(sf);
  return n;
};
console.log('\nLes marques des données de développement, dans leurs sources (sans elles, leur absence du paquet ne prouverait rien)');
for (const { fichier, marque } of MARQUES_DE_DEVELOPPEMENT) {
  const source = path.join(RACINE, fichier);
  const chez = fichiersDuPaquet.filter((f) => readFileSync(f, 'utf8').includes(marque)).map((f) => path.relative(RACINE, f));
  const dansLeCode = existsSync(source) ? chainesDuCodeAvec(readFileSync(source, 'utf8'), fichier, marque) : 0;
  verifier(`« ${marque} » est dans ${fichier}, dans une CHAÎNE DU CODE (${dansLeCode}), et dans aucun autre fichier du paquet`,
    existsSync(source) && chez.length === 1 && chez[0] === fichier && dansLeCode >= 1,
    `trouvée dans : ${chez.join(', ') || 'aucun fichier'} ; dans une chaîne du code : ${dansLeCode} — la marque a changé dans sa source ? `
      + 'Choisir une autre chaîne ENTRE APOSTROPHES du code de ce fichier (une valeur de donnée), présente dans ce seul fichier — jamais '
      + 'un commentaire, un nom de fonction ou de constante, ni un chemin d’import : la construction publiée les retire, et l’absence ne '
      + 'prouverait plus rien. Puis la mettre à jour ici');
}
console.log('\nLes recettes des mentions, sorties de src/ (étape 0 bis de M2) : leurs marques, dans leur fichier et dans aucun fichier du paquet');
for (const { fichier, marque } of MARQUES_SORTIES_DE_SRC) {
  const source = path.join(RACINE, fichier);
  const chez = fichiersDuPaquet.filter((f) => readFileSync(f, 'utf8').includes(marque)).map((f) => path.relative(RACINE, f));
  const dansLeCode = existsSync(source) ? chainesDuCodeAvec(readFileSync(source, 'utf8'), fichier, marque) : 0;
  verifier(`« ${marque} » est dans ${fichier}, dans une CHAÎNE DU CODE (${dansLeCode}), et dans AUCUN fichier de src/, d’App.js ni d’index.js`,
    existsSync(source) && chez.length === 0 && dansLeCode >= 1,
    `écrite dans : ${chez.join(', ') || 'aucun fichier du paquet'} ; dans une chaîne du code : ${dansLeCode} — une recette des mentions `
      + '(`commeImprime`, `PAIRES`) est revenue dans `src/` ? Elle repartirait dans le paquet du téléphone, où elle ne sert pas');
}
console.log('\nLe paquet du partage (2c-4a) : sa marque, une chaîne du code de sa source, qu’aucun fichier du paquet d’Opus n’écrit');
{
  const chemin = path.join(RACINE, PAQUET_DU_PARTAGE.source);
  const chez = fichiersDuPaquet.filter((f) => readFileSync(f, 'utf8').includes(PAQUET_DU_PARTAGE.marque)).map((f) => path.relative(RACINE, f));
  const dansLeCode = existsSync(chemin) ? chainesDuCodeAvec(readFileSync(chemin, 'utf8'), PAQUET_DU_PARTAGE.source, PAQUET_DU_PARTAGE.marque) : 0;
  verifier(`« ${PAQUET_DU_PARTAGE.marque} » est une CHAÎNE DU CODE de ${PAQUET_DU_PARTAGE.source} (${dansLeCode}), et AUCUN fichier de `
    + 'src/, d’App.js ni d’index.js ne l’écrit', existsSync(chemin) && dansLeCode === 1 && chez.length === 0,
  `${existsSync(chemin) ? '' : `${PAQUET_DU_PARTAGE.source} absent (npm ci ?) ; `}écrite dans : ${chez.join(', ') || 'aucun fichier du paquet'} ; `
    + `dans une chaîne du code : ${dansLeCode} — react-native-share a changé de forme ? Choisir une autre chaîne de son code, la mesurer `
    + 'dans un .hbc où le paquet entre, puis la mettre à jour ici (PAQUET_DU_PARTAGE)');
}
console.log('\nLes icônes par sous-chemin (2c-3b-4b, pC) : la marque d’une famille absente et celle d’une famille présente, dans leurs sources');
for (const { famille, source, marque } of [ICONES.absente, ICONES.presente]) {
  const chemin = path.join(RACINE, source);
  const chez = fichiersDuPaquet.filter((f) => readFileSync(f, 'utf8').includes(marque)).map((f) => path.relative(RACINE, f));
  const dansLeCode = existsSync(chemin) ? chainesDuCodeAvec(readFileSync(chemin, 'utf8'), source, marque) : 0;
  verifier(`« ${marque} » (${famille}) est une CHAÎNE DU CODE de ${source} (${dansLeCode}), et AUCUN fichier de src/, d’App.js ni `
    + 'd’index.js ne l’écrit', existsSync(chemin) && dansLeCode === 1 && chez.length === 0,
  `${existsSync(chemin) ? '' : `${source} absent (npm ci ?) ; `}écrite dans : ${chez.join(', ') || 'aucun fichier du paquet'} ; `
    + `dans une chaîne du code : ${dansLeCode} — @expo/vector-icons a changé de forme ? Choisir une autre chaîne du code, propre à `
    + 'une famille, la mesurer dans le .hbc avant et après, puis la mettre à jour ici (ICONES)');
}

const EXPORTS = [
  { nom: 'iOS', journal: 'export-ios.log', dossier: 'paquet-ios', plateforme: 'ios', extension: '.hbc' },
  { nom: 'Android', journal: 'export-android.log', dossier: 'paquet-android', plateforme: 'android', extension: '.hbc' },
  { nom: 'navigateur', journal: 'export-web.log', dossier: 'paquet-web', plateforme: 'web', extension: '.js' },
  { nom: 'iOS de développement', journal: 'export-ios-dev.log', dossier: 'paquet-ios-dev', plateforme: 'ios', extension: '.js' },
];

console.log(`\nLes paquets de ${DANS}`);
const paquets = {};
for (const e of EXPORTS) {
  console.log(`\n${e.nom} (${e.journal}, ${e.dossier}/)`);
  const journal = path.join(DANS, e.journal);
  const dossier = path.join(DANS, e.dossier);
  if (!verifier('le journal de l’export est là', existsSync(journal), `${journal} : l’étape d’export n’a pas tourné, ou n’a pas gardé son journal`)) continue;
  const lignes = sansCouleurs(readFileSync(journal, 'utf8')).split('\n');
  const exportes = lignes.map((l) => /^Exported: (.+)$/.exec(l.trim())).filter(Boolean);
  verifier('exactement un « Exported », vers SON dossier', exportes.length === 1 && path.resolve(exportes[0][1].trim()) === dossier,
    exportes.map((m) => m[0]).join(' | ') || 'aucun');
  const piles = lignes.filter((l) => /Import stack/.test(l)).length;
  verifier('zéro « Import stack »', piles === 0, `${piles} — un export peut rendre 0 en affichant une pile d’import`);
  const tous = fichiers(dossier);
  const bundles = tous.filter((f) => f.includes(`${path.sep}_expo${path.sep}static${path.sep}js${path.sep}${e.plateforme}${path.sep}`)
    && f.endsWith(e.extension));
  verifier(`le paquet est produit : metadata.json et UN fichier « ${e.extension} » sous _expo/static/js/${e.plateforme}/`,
    tous.some((f) => path.basename(f) === 'metadata.json') && bundles.length === 1, `${tous.length} fichiers, paquets : ${bundles.join(', ') || 'aucun'}`);
  if (bundles.length === 1) paquets[e.dossier] = bundles[0];
}

/* LES ICÔNES PAR SOUS-CHEMIN, dans un `.hbc` publié (pC) : la famille que
   l'index seul ferait entrer, absente ; celle qu'Opus emploie, présente. */
const iconesDuBytecode = (nom, b) => {
  verifier(`${nom} : l’index de @expo/vector-icons n’est pas dans le .hbc — « ${ICONES.absente.marque} » (la famille `
    + `${ICONES.absente.famille}, qu’Opus n’emploie pas) n’y est pas (pC)`, !dansLeBytecode(b, ICONES.absente.marque),
  'un import de l’index (`@expo/vector-icons`), dans src/ ou dans un module de node_modules, ramène les quinze familles d’icônes et '
    + 'leurs polices (MESURÉ : environ 187 000 octets de .hbc iOS) — verifier-imports le refuse dans src/ ; ici, c’est le paquet qui le dit');
  verifier(`${nom} : …et la contre-épreuve : « ${ICONES.presente.marque} » (la famille ${ICONES.presente.famille}, qu’Opus emploie) y est `
    + '(la recherche n’est pas aveugle)', dansLeBytecode(b, ICONES.presente.marque),
  'la famille employée n’est plus dans le paquet, ou Hermes range autrement ces chaînes : l’absence de la marque ci-dessus ne prouve plus rien');
};

/* 2. LE PAQUET iOS PUBLIÉ : les textes du tampon, en UTF-16. */
if (paquets['paquet-ios']) {
  console.log('\niOS : ce que le téléphone recevra');
  const b = readFileSync(paquets['paquet-ios']);
  verifier('c’est du bytecode Hermes (son en-tête)', b.subarray(0, 8).equals(MAGIE_HERMES), b.subarray(0, 8).toString('hex'));
  const absents = CHERCHES.filter((t) => !b.includes(Buffer.from(t, 'utf16le')));
  verifier(`les ${CHERCHES.length} textes du tampon et de la rangée y sont, en UTF-16`, absents.length === 0, absents.map((t) => `« ${t} »`).join(' | '));
  verifier(`…et la contre-épreuve : « ${FAUSSE} » n’y est pas`, !b.includes(Buffer.from(FAUSSE, 'utf16le')));
  /* Un nom que SEUL pdf-lib définit (relecture « contrôles » du 27/11) :
     `PDFDocument` est aussi un nom de propriété dans le code d'Opus
     (`tampon-apercu.js`, `fabrication-apercu.js`) — Hermes le range dans le
     paquet même sans pdf-lib, et la vérification passait sur un paquet
     où pdf-lib manquait (mesuré). `PDFHexString` et `PDFRawStream` ne sont
     écrits nulle part dans `src/` : la contre-épreuve ci-dessous le tient. */
  verifier('`@cantoo/pdf-lib` est DANS le paquet (`PDFHexString`, `PDFRawStream`), pas une dépendance facultative laissée vide (D29)',
    ['PDFHexString', 'PDFRawStream'].every((n) => b.includes(Buffer.from(n, 'latin1'))),
    'un `npm ci` oublié ? Sans pdf-lib, l’aperçu dirait « [module] » sur l’iPhone');
  const fichiersDe = (d) => readdirSync(d, { withFileTypes: true })
    .flatMap((x) => (x.isDirectory() ? fichiersDe(path.join(d, x.name)) : [path.join(d, x.name)]));
  const dansSrc = fichiersDe(path.join(RACINE, 'src'))
    .filter((f) => /\.(js|jsx|ts|tsx)$/.test(f) && /PDFHexString|PDFRawStream/.test(readFileSync(f, 'utf8'))).join(', ');
  verifier('…et la contre-épreuve : aucun fichier de `src/` n’écrit ces deux noms (sinon la vérification ne prouverait rien)',
    dansSrc === '', dansSrc);

  /* 2 bis. LES DONNÉES DE DÉVELOPPEMENT, ABSENTES ; LE PLAFOND ; LE CHEMIN. */
  console.log('\niOS publié : ni le témoin ni les exemples, et un plafond de taille');
  const presentes = MARQUES_DE_DEVELOPPEMENT.filter(({ marque }) => dansLeBytecode(b, marque));
  verifier(`ni le PDF témoin, ni les exemples, ni le calcul des empreintes d’Opus Dev : aucune des ${MARQUES_DE_DEVELOPPEMENT.length} `
    + 'marques n’est dans le .hbc',
    presentes.length === 0,
    `${presentes.map(({ fichier, marque }) => `« ${marque} » (${fichier})`).join(' | ')} — un \`require\` de ce fichier n’est plus DANS `
      + 'une branche « if (__DEV__) » (ou un ternaire « __DEV__ ? ») : une sortie anticipée « if (!__DEV__) return » ne le retire pas '
      + 'du paquet publié (verifier-apercu, H.4)');
  const recettes = MARQUES_SORTIES_DE_SRC.filter(({ marque }) => dansLeBytecode(b, marque));
  verifier(`ni les recettes des mentions (\`commeImprime\`, \`PAIRES\`) : aucune des ${MARQUES_SORTIES_DE_SRC.length} marques n’est dans le .hbc`,
    recettes.length === 0, recettes.map(({ fichier, marque }) => `« ${marque} » (${fichier})`).join(' | '));
  iconesDuBytecode('iOS', b);
  verifier(`le paquet du partage EST dans le .hbc iOS publié : « ${PAQUET_DU_PARTAGE.marque} » y est (2c-4b : la fiche d’un devis `
    + 'validé charge son enveloppe — la condition de 2c-4a s’est inversée, EN LE DISANT)',
  dansLeBytecode(b, PAQUET_DU_PARTAGE.marque),
  'la fiche d’un devis validé n’atteint plus `partage-devis.js` dans la version publiée : « Envoyer à votre client » ne pourrait pas '
    + 'ouvrir la feuille de partage (ou `react-native-share` a changé de forme : voir PAQUET_DU_PARTAGE)');
  const taille = b.length;
  console.log(`  · taille du .hbc iOS : ${enOctets(taille)} octets · plafond : ${enOctets(PLAFOND_HBC_IOS)} · `
    + `marge : ${enOctets(PLAFOND_HBC_IOS - taille)}`);
  /* L'AVERTISSEMENT (décision du 02/12/2026) : une ligne, jamais un refus. */
  if (PLAFOND_HBC_IOS - taille < SEUIL_POUR_PREVENIR) {
    console.log(`  ⚠ IL RESTE MOINS DE ${enOctets(SEUIL_POUR_PREVENIR)} OCTETS : prévenir le propriétaire avant de continuer `
      + `(marge : ${enOctets(PLAFOND_HBC_IOS - taille)} octets ; chercher d’abord quoi alléger — l’alarme n’est pas relevée)`);
  }
  verifier(`le .hbc iOS (${enOctets(taille)} octets) ne dépasse pas le plafond de ${enOctets(PLAFOND_HBC_IOS)} octets`,
    taille <= PLAFOND_HBC_IOS,
    `${enOctets(taille - PLAFOND_HBC_IOS)} octets de trop. Relever ce plafond est une DÉCISION du propriétaire, pas un réglage : `
      + 'chercher d’abord ce qui a grossi (un paquet ajouté, une police, une donnée de développement sortie de sa garde `__DEV__`), '
      + 'en comparant à l’export du commit précédent ; la raison du plafond est écrite à `PLAFOND_HBC_IOS`, dans scripts/lire-exports.mjs.');
  /* LE CHEMIN DE LA MACHINE : MESURÉ absent le 01/12 (le seul chemin absolu
     du `.hbc` est le dossier temporaire de l'export, `<TMPDIR>/expo-bundler-
     <nombre au hasard>-<horodatage>/index.js` : sa longueur suit le `TMPDIR`,
     un caractère pour un octet, et varie d'un ou deux octets d'un export à
     l'autre — MESURÉ par la relecture de l'étape 0 de 2c-3b, COD-4 ; GitHub
     tourne toujours avec `/tmp`). S'il y entrait, la taille changerait d'un
     dossier de travail à l'autre, et le plafond ne vaudrait pas la même chose
     ici et sur GitHub. DEUX FORMES, toutes deux mesurées : le chemin du dépôt
     lui-même ; et un fichier joint (police, icône) servi depuis HORS du dépôt
     — un `node_modules` en lien symbolique vers un autre dossier : Metro
     écrit alors son adresse en remontant les dossiers, chaque « ../ » devenu
     un « _ », suivis du chemin de la machine
     (« /assets/_________home/user/… », 4 adresses et +421 octets sur une
     copie du dépôt, le 01/12). Sur GitHub, `npm ci` installe `node_modules`
     DANS le dépôt : les adresses restent « /assets/node_modules/… ». */
  const formes = [RACINE, RACINE.replace(/^\/+/, ''), '/assets/_'].filter((t) => dansLeBytecode(b, t));
  verifier(`ni le chemin du dépôt (« ${RACINE} »), ni un fichier joint servi depuis hors du dépôt (« /assets/_ ») dans le .hbc : `
    + 'la taille ne dépend pas du dossier de travail', formes.length === 0,
  `trouvé : ${formes.map((t) => `« ${t} »`).join(', ')} — un chemin de la machine dans le paquet : sa longueur change d’un dossier à l’autre `
    + '(`node_modules` en lien symbolique ? Lancer `npm ci` dans le dépôt)');
}

/* 2 ter. LE PAQUET ANDROID PUBLIÉ : les icônes par sous-chemin (pC). */
if (paquets['paquet-android']) {
  console.log('\nAndroid publié : les icônes par sous-chemin');
  const b = readFileSync(paquets['paquet-android']);
  verifier('c’est du bytecode Hermes (son en-tête)', b.subarray(0, 8).equals(MAGIE_HERMES), b.subarray(0, 8).toString('hex'));
  iconesDuBytecode('Android', b);
  verifier(`le paquet du partage EST dans le .hbc Android publié : « ${PAQUET_DU_PARTAGE.marque} » y est (2c-4b, EN LE DISANT)`,
    dansLeBytecode(b, PAQUET_DU_PARTAGE.marque));
  /* 2c-4b : les données de développement, absentes du .hbc Android publié
     aussi (la sonde du partage, retirée, y était vérifiée seule). */
  const presentesAndroid = MARQUES_DE_DEVELOPPEMENT.filter(({ marque }) => dansLeBytecode(b, marque));
  verifier(`aucune des ${MARQUES_DE_DEVELOPPEMENT.length} marques des données de développement n’est dans le .hbc Android publié`,
    presentesAndroid.length === 0, presentesAndroid.map(({ fichier, marque }) => `« ${marque} » (${fichier})`).join(' | '));
}

/* 3. LE PAQUET DU NAVIGATEUR, par ses cartes de sources. */
if (paquets['paquet-web']) {
  console.log('\nLe navigateur : ce qui n’y entre pas');
  const carte = `${paquets['paquet-web']}.map`;
  let sources = null;
  try {
    sources = JSON.parse(readFileSync(carte, 'utf8')).sources;
  } catch (err) {
    verifier('la carte de sources se lit (`--source-maps`)', false, `${carte} : ${err.message}`);
  }
  if (Array.isArray(sources)) {
    const js = readFileSync(paquets['paquet-web'], 'utf8');
    verifier(`la carte de sources est celle du paquet (${sources.length} sources)`,
      sources.length >= 100 && js.includes(`sourceMappingURL=`) && js.includes(path.basename(carte)));
    const nom = (s) => String(s).replace(/\\/g, '/');
    const interdits = sources.filter((s) => /\/node_modules\/(expo-print|react-native-webview|@cantoo\/pdf-lib|react-native-share)\//.test(nom(s))
      || /\/src\/(data\/volet-exemples|components\/ExemplesDuVolet)\.js$/.test(nom(s)));
    /* 2c-4b : la sonde du partage (2c-4a) est retirée ; à sa place,
       l'exemple du volet d'envoi d'Opus Dev, qui n'entre pas dans le paquet
       publié du navigateur. */
    verifier('ni `expo-print`, ni `react-native-webview`, ni `@cantoo/pdf-lib`, ni `react-native-share`, ni l’exemple du volet d’envoi '
      + 'd’Opus Dev (2c-4b)', interdits.length === 0, interdits.slice(0, 5).join(' | '));
    /* pC : au navigateur, l'index des icônes est `build/Icons.js` (le champ
       `module`), MESURÉ dans les sources avant pC, absent après. */
    const iconesWeb = ICONES.modulesAbsents.filter((m) => sources.some((s) => nom(s).endsWith(`/${m}`)));
    const employeeWeb = sources.some((s) => nom(s).endsWith(`/${ICONES.employee}`));
    verifier('pC : ni l’index des icônes (`build/Icons.js`, `build/IconsLazy.js`), ni `build/Zocial.js` dans ses sources, et '
      + `\`${ICONES.employee}\` y est`, iconesWeb.length === 0 && employeeWeb,
    `${iconesWeb.length ? `y sont : ${iconesWeb.join(', ')}` : ''}${employeeWeb ? '' : ` ${ICONES.employee} n’y est pas : la recherche ne prouve plus rien`}`);
    const a = (fin) => sources.some((s) => nom(s).endsWith(fin));
    verifier('ce sont `devis-pdf.web.js` et `AfficheurPdf.web.js` qui y entrent, pas leurs jumeaux du téléphone',
      a('/src/lib/devis-pdf.web.js') && a('/src/components/AfficheurPdf.web.js') && !a('/src/lib/devis-pdf.js') && !a('/src/components/AfficheurPdf.js'),
      sources.filter((s) => /devis-pdf|AfficheurPdf/.test(nom(s))).join(' | '));
  }
}

/* 4. LE PAQUET DE DÉVELOPPEMENT iOS : aucun `asyncRequire`. */
if (paquets['paquet-ios-dev']) {
  console.log('\niOS de développement : aucun chargement différé');
  const js = readFileSync(paquets['paquet-ios-dev'], 'utf8');
  verifier('c’est un paquet de DÉVELOPPEMENT : ses modules portent leur nom', js.includes('"src/lib/devis-pdf.js"')
    && js.includes('"src/lib/etapes-apercu.js"') && js.includes('node_modules/@cantoo/pdf-lib/cjs/index.js'),
    'sans les noms des modules, zéro `asyncRequire` ne prouverait rien');
  const n = (js.match(/asyncRequire/g) || []).length;
  verifier(`zéro « asyncRequire » (${n})`, n === 0, 'un `await import(...)` dans src/ : Metro découpe le paquet et va chercher le morceau au serveur, '
    + 'au moment où la ligne s’exécute (CLAUDE.md)');
  /* pC : dans ce paquet, les modules portent leur nom — l'index des icônes
     n'y est pas (sous ses deux fichiers), ni Zocial ; la famille employée y
     est. */
  const iconesPresentes = ICONES.modulesAbsents.filter((m) => js.includes(m));
  verifier(`pC : ni l’index des icônes (\`build/IconsLazy.js\`, \`build/Icons.js\`), ni \`build/Zocial.js\`, et \`${ICONES.employee}\` y est`,
    iconesPresentes.length === 0 && js.includes(ICONES.employee),
    `${iconesPresentes.length ? `y sont : ${iconesPresentes.join(', ')} — quelque chose importe l’index de \`@expo/vector-icons\` (src/ ? un `
      + 'module de node_modules ?)' : ''}${js.includes(ICONES.employee) ? '' : ` ${ICONES.employee} n’y est pas : la recherche ne prouve plus rien`}`);
  /* M0 : le témoin et les exemples SONT dans le paquet de développement
     (Opus Dev les montre). Ce n'est PAS la contre-épreuve du 2 bis : ce
     paquet n'est pas réduit, il garde commentaires et noms ; il prouve que
     les modules sont dans Opus Dev, pas qu'une marque survit à la
     construction publiée — c'est la règle « une chaîne du code » qui le
     tient (ci-dessus). */
  const manquantes = MARQUES_DE_DEVELOPPEMENT.filter(({ marque }) => !js.includes(marque));
  /* 2c-4b : l'exemple du volet d'envoi (ses états, son écran) y est aussi. */
  const MODULES_DE_DEVELOPPEMENT = ['"src/data/pdf-temoin.js"', '"src/data/apercu-exemples.js"', '"src/lib/empreintes-apercu.js"',
    '"src/data/volet-exemples.js"', '"src/components/ExemplesDuVolet.js"'];
  const modules = MODULES_DE_DEVELOPPEMENT.filter((m) => !js.includes(m));
  verifier(`le PDF témoin, les exemples, le calcul des empreintes et l’exemple du volet y sont : les `
    + `${MARQUES_DE_DEVELOPPEMENT.length} marques et leurs ${MODULES_DE_DEVELOPPEMENT.length} modules (Opus Dev les garde)`,
    manquantes.length === 0 && modules.length === 0,
    [...manquantes.map(({ fichier, marque }) => `« ${marque} » (${fichier})`), ...modules].join(' | ')
      + ' — Opus Dev perdrait ses exemples ; et la recherche du .hbc ne serait plus éprouvée');
  /* 2c-4a : le paquet du partage était dans Opus Dev (la sonde
     l'atteignait). 2c-4b : la fiche d'un devis validé l'atteint ; sa marque
     et son module y sont. */
  verifier(`le paquet du partage y est (Opus Dev) : « ${PAQUET_DU_PARTAGE.marque} » et son module ${PAQUET_DU_PARTAGE.source}`,
    js.includes(PAQUET_DU_PARTAGE.marque) && js.includes(PAQUET_DU_PARTAGE.source),
    'l’enveloppe du partage n’est plus atteinte dans le paquet de développement');
}

console.log(echecs
  ? `\n✘ ${echecs} vérification(s) en échec : un paquet ne se lit pas comme il faut.`
  : '\n✔ Les quatre paquets se lisent comme il faut.');
process.exit(echecs ? 1 : 0);
