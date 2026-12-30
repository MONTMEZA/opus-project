/**
 * LES ALERTES DE SÉCURITÉ NPM — lesquelles comptent, et laquelle ne compte pas.
 *
 * POURQUOI CE CONTRÔLE EXISTE
 * ---------------------------
 * Le 04/10/2026, le propriétaire lance `npm install` et lit :
 *
 *     26 vulnerabilities (7 moderate, 19 high)
 *     To address all issues (including breaking changes), run:
 *       npm audit fix --force
 *
 * C'est inquiétant, c'est écrit en rouge, et la commande proposée
 * **détruirait le projet** : mesuré le jour même, `--force` installerait
 * **expo@44.0.6** — trois versions majeures en arrière, une version de
 * 2021. (Le 30/09 il proposait expo@46 ; le chiffre empire avec le temps.)
 *
 * Et le nombre monte tout seul : 11 alertes le 30/09, 26 le 04/10, sans
 * qu'une seule ligne du projet ait changé. Ce sont de NOUVEAUX avis publiés
 * sur des paquets déjà installés.
 *
 * LA SEULE QUESTION QUI COMPTE
 * ----------------------------
 * Pas « combien ? », mais : **est-ce que ce paquet part sur le téléphone ?**
 *
 * Les 26 alertes du 04/10 se ramènent à TROIS causes, et les trois vivent
 * dans les outils d'Expo qui tournent sur l'ordinateur pendant
 * `npm start` :
 *
 *     expo > @expo/cli > @expo/code-signing-certificates > node-forge
 *     expo > @expo/cli > @expo/metro-file-map > micromatch > braces
 *     expo > @expo/cli > node-forge
 *     expo > @expo/config-plugins > xcode > uuid
 *
 * Aucune n'entre dans l'application installée. Et `xcode` ne sert qu'au
 * `prebuild`, que ce projet ne fait jamais puisqu'il tourne dans Expo Go.
 *
 * CE QUE CE CONTRÔLE VÉRIFIE DONC
 * -------------------------------
 *   1. **Expo n'a pas été ramené en arrière.** C'est le garde-fou contre
 *      un `npm audit fix --force` lancé un jour de fatigue. Il tourne même
 *      sans réseau, et c'est le plus important des deux ;
 *   2. **aucune alerte ne touche un paquet qui part sur le téléphone.**
 *      Tant que tout passe par les outils d'Expo (`@expo/cli`,
 *      `@expo/config-plugins`, `@expo/metro`, `@expo/config`) ou par une
 *      dépendance de développement, ou ne tourne qu'au navigateur
 *      (`AU_NAVIGATEUR`), il n'y a rien à faire. Le jour où une alerte apparaît ailleurs —
 *      `react-native`, `@supabase/supabase-js`, `expo-image` — ce contrôle
 *      rougit, et là il faut agir.
 *
 *   npm run verifier-dependances
 */
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};

/* La version MAJEURE sous laquelle le projet ne tourne plus. Expo 57 est
   celle d'Expo Go aujourd'hui ; descendre casse tout, et c'est exactement
   ce que `npm audit fix --force` propose. */
const EXPO_MINIMUM = 57;

/* LES PORTES D'ENTRÉE DES OUTILS. Tout ce qui ne passe QUE par l'une
   d'elles tourne sur l'ordinateur, jamais sur le téléphone :
     - `@expo/cli` : le serveur de développement, le surveillant de
       fichiers, la signature du paquet de développement ;
     - `@expo/config-plugins` : la génération d'un projet natif
       (`prebuild`), que ce projet ne fait jamais — il tourne dans Expo Go ;
     - `@expo/metro` : le bundler lui-même, ajouté le 06/10/2026.

   POURQUOI `@expo/metro` a été AJOUTÉ, et comment ça a été prouvé.
   Expo 57.0.27 a réorganisé ses paquets : `metro-file-map` — le scanner de
   fichiers du bundler — passait par `@expo/cli > @expo/metro-file-map`, il
   passe maintenant par `@expo/metro`. Le contrôle a donc rougi sur
   `expo > @expo/metro > metro-file-map > micromatch > braces`, le MÊME
   paquet que ce document décrit depuis le 04/10 comme un outil. Un
   renommage de chemin, pas un changement de nature.

   Et ça ne se croit pas, ça se MESURE. Sur le paquet iOS exporté
   (`npx expo export --platform ios`, 4,7 Mo de bytecode Hermes) :

     metro-file-map   0 occurrence
     micromatch       0 occurrence
     braces           2 occurrences — et ce sont des NOMS D'ICÔNES
                      (`application-braces-outline`, `code-block-braces`),
                      la table de `@expo/vector-icons`.

   Le bundler construit le paquet ; il n'entre pas dedans. La règle de ce
   contrôle est inchangée : **la bonne question n'est jamais « combien ? »,
   c'est « est-ce que ce paquet part sur le téléphone ? »** — et on y
   répond en regardant le paquet, pas en raisonnant sur un nom.

   ET LES DÉPENDANCES DE DÉVELOPPEMENT, ajoutées le 24/10/2026. Ce jour-là,
   le contrôle a rougi sans qu'une ligne du projet ait bougé : un avis neuf
   sur `zod`, par `eslint-config-expo > eslint-plugin-react-hooks > zod`.
   C'est le LINTER : il tourne sur l'ordinateur quand on lance `npm run
   lint`, et il est rangé dans `devDependencies`. Mesuré sur le paquet iOS
   exporté (5,9 Mo) : `zod-validation-error`, `eslint-plugin-react-hooks` et
   `ZodError` 0 occurrence ; les 4 « zod » trouvés sont des noms d'icônes
   (`zodiac-aries`, `zodiac-leo`…). Un chemin qui PART d'une dépendance de
   développement est donc un outil — à une condition, que le contrôle tient
   aussi : qu'aucun fichier de `src/` ne l'importe, sinon il entrerait dans
   le paquet comme n'importe quelle dépendance. */
/* ET `@expo/config`, ajouté le 29/10/2026 — même famille, même preuve.
   Ce jour-là, la vérification continue (GitHub) a rougi à CHAQUE envoi
   depuis le 29/10 à 17 h, sans qu'une ligne du projet ait bougé : un avis
   neuf, de gravité « faible », sur `deepmerge`, par
   `expo > @expo/config > deepmerge`. `@expo/config` est le LECTEUR de
   `app.json` : il tourne sur l'ordinateur quand Metro, le serveur ou un
   build lisent la configuration. Mesuré sur le paquet iOS exporté (6,1 Mo
   de bytecode Hermes) : `isMergeableObject`, `deepmerge`,
   `cloneUnlessOtherwiseSpecified`, `customMerge` (le code de `deepmerge`),
   `getConfigFilePaths` et `withConfigPlugins` (celui d'`@expo/config`) :
   0 occurrence chacun — et le témoin `accentTexte` (une couleur de
   `theme.js`) : 1. Un mot ASCII survit dans la table des chaînes de
   Hermes ; s'il n'y est pas, le code n'y est pas. */
/* ET `@expo/fingerprint` ET `@expo/metro-config`, ajoutés le 31/10/2026 —
   même famille, même preuve. Ce jour-là, le contrôle a rougi sans qu'une
   ligne du projet ait bougé : des avis neufs sur `glob` et `minimatch`, par
   `expo > @expo/fingerprint > glob|minimatch` et
   `expo > @expo/metro-config > glob`. `@expo/fingerprint` calcule
   l'empreinte du projet natif pour un build ou une mise à jour ;
   `@expo/metro-config` est la configuration du bundler (`metro.config.js`) :
   les deux tournent sur l'ordinateur. Mesuré sur le paquet iOS exporté
   (6,1 Mo de bytecode Hermes) : `GLOBSTAR`, `braceExpand`, `minimatch`,
   `PathScurry`, `GlobStream`, `escapePath`, `globSync` (le code de `glob`
   et de `minimatch`), `createFingerprintAsync` et `getDefaultConfig` :
   0 occurrence chacun. Un seul « makeRe » : un morceau de
   « _makeReferrer-Policy » dans la table des chaînes, pas une fonction de
   `minimatch`. Témoin `accentTexte` : 1. */
/* ET `@expo/image-utils`, ajouté le 01/12/2026 — même famille, même preuve.
   Ce jour-là, le contrôle a rougi sans qu'une ligne du projet ait bougé :
   un avis neuf, de gravité « critique », sur `cross-spawn` (une injection de
   commande sous WINDOWS, en lançant un fichier de commandes), par
   `expo-notifications > @expo/image-utils > @expo/spawn-async >
   cross-spawn`. `@expo/image-utils` fabrique les icônes de notification
   pendant la construction de l'application : seul le GREFFON de
   `expo-notifications` l'importe (`plugin/build/withNotificationsAndroid.js`,
   lu), jamais son code qui tourne dans le téléphone (`build/`). Mesuré sur
   le paquet iOS exporté (8,0 Mo de bytecode Hermes) : `generateImageAsync`,
   `compositeImagesAsync`, `findSharpInstanceAsync`, `jimp-compact`,
   `sharp-cli/package.json`, « Failed to read the icon cache » (le code
   d'`@expo/image-utils`), `ERR_CHILD_PROCESS_STDIO_MAXBUFFER` (celui
   d'`@expo/spawn-async`), `shebang-command`, `path-key`, `cmd.exe`,
   `spawnSync` et `child_process` (celui de `cross-spawn`) : 0 occurrence
   chacun. Témoin `accentTexte` : 1. */
/* ET `ws`, ajouté le 01/12/2026 au soir — même famille, même preuve, et
   c'est le premier paquet de la liste qui n'est pas une porte d'entrée mais
   le paquet signalé lui-même. Ce jour-là, à 19 h 51 UTC, un avis neuf, de
   gravité « haute » (GHSA-37g9-w4hg-h9qr : une mémoire épuisée par des
   réponses « pong » sans limite), sur `ws` 7.5.13, par `react-native > ws`
   et `react-native > react-devtools-core > ws`. `ws` est le serveur et le
   client WebSocket de NODE : celui du serveur de développement, de Metro et
   des outils de débogage. Dans le téléphone, React Native se sert de son
   propre WebSocket, écrit en code natif. Mesuré sur le paquet iOS exporté
   (8 048 239 octets, `--clear`) : `Sec-WebSocket-Accept`,
   `permessage-deflate`, `WS_ERR_INVALID_CLOSE_CODE`,
   `WS_ERR_UNEXPECTED_RSV_1`, « Invalid WebSocket frame » et le GUID du
   protocole (`258EAFA5-…`), chacun présent dans le code de `ws`
   (`node_modules/ws/lib`) : 0 occurrence chacun dans le paquet. Témoin
   `accentTexte` : 1. Et aucun fichier de `src/`, `App.js` ni `index.js`
   ne l'importe.

   POURQUOI PAS `npm audit fix` (sans `--force`) : MESURÉ par `--dry-run`, il
   aurait changé TREIZE paquets et en aurait ajouté 35 — dont `zod` de 3 à 4
   (une version MAJEURE) et tous les paquets `@typescript-eslint` du
   correcteur de code. Ce n'est plus « une ligne du verrou » : c'est une
   mise à jour, qui se décide et s'éprouve à part.

   LA GARDE QUI VA AVEC : un paquet de cette liste que l'application
   IMPORTE cesse d'être un outil (`importeParLApplication`, plus bas) — le
   jour où `src/` ferait `require('ws')`, ce contrôle rougirait de nouveau. */
const OUTILS = ['@expo/cli', '@expo/config-plugins', '@expo/metro', '@expo/config',
  '@expo/fingerprint', '@expo/metro-config', '@expo/image-utils', 'ws'];
const PAQUET = JSON.parse(readFileSync('package.json', 'utf8'));
const DEV = Object.keys(PAQUET.devDependencies || {});

/* Une dépendance de développement importée par l'application entrerait dans
   le paquet : elle cesse alors d'être un outil. On lit les fichiers suivis
   de `src/`, commentaires compris — un faux « importé » ne fait que rougir,
   jamais passer au vert à tort. */
const SOURCES = spawnSync('git', ['ls-files', 'src'], { encoding: 'utf8' }).stdout
  .split('\n').filter((f) => /\.(js|jsx|ts|tsx|mjs)$/.test(f) && existsSync(f))
  .map((f) => readFileSync(f, 'utf8')).join('\n');
const importeParLApplication = (nom) => {
  const n = nom.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');
  return new RegExp(`(from\\s*|require\\(\\s*|import\\(\\s*)['"]${n}(['"/])`).test(SOURCES);
};
const estUnOutil = (chemin) => chemin.some((hop) => OUTILS.includes(hop) && !importeParLApplication(hop))
  || (DEV.includes(chemin[0]) && !importeParLApplication(chemin[0]));

/* CE QUI NE TOURNE QU'AU NAVIGATEUR — une seconde famille, ajoutée le
   30/12/2026, et à ne pas confondre avec les outils. Ce jour-là, vers 1 h 45
   (heure de Paris), le contrôle a rougi sans qu'une ligne du projet ait
   bougé : un avis neuf, de gravité « moyenne » (GHSA-xmcr-vgrj-vxj8 : une
   recherche de texte qui peut devenir très lente, en reconnaissant un vieux
   navigateur), sur `ua-parser-js`, par `expo-device > ua-parser-js` et
   `react-native-web > fbjs > ua-parser-js`. Ce paquet lit le nom du
   NAVIGATEUR. Il n'y en a pas dans l'application installée :
     - `expo-device` ne le charge que dans `ExpoDevice.web.js`, la version que
       Metro ne prend QUE pour le navigateur ;
     - `react-native-web` remplace React Native au navigateur, et là seulement.
   Mesuré sur les paquets iOS et Android exportés (`--clear`) : `UAParser`,
   `Archos`, `Naver`, `Ulefone`, `Zeki`, « Xperia Tablet », « Sogou Mobile »,
   `Konqueror`, `UA_MAX_LENGTH`, `IEMobile` (tous présents dans le code
   d'`ua-parser-js`) et `UserAgentData` (celui de `fbjs`) : 0 occurrence
   chacun. Témoin `accentTexte` : 1.

   POURQUOI PAS UNE LIGNE DE PLUS DANS `OUTILS` : `expo-device` est une
   dépendance de l'APPLICATION ; rangé là, TOUT avis à venir sur lui serait tu.
   Seuls ces deux CHEMINS entiers sont reconnus, et chacun a sa condition,
   relue à chaque passage : aucun fichier de `src/` n'importe `ua-parser-js`,
   `fbjs` ni `react-native-web`, et dans `expo-device`, seuls des fichiers
   `.web.js` nomment `ua-parser-js`. Le jour où l'un des deux change, le
   contrôle rougit de nouveau.

   Une version corrigée existe (0.7.42 et 1.0.42, du 03/12/2026) : elle viendra
   avec une mise à jour ordinaire. `npm audit fix` n'a PAS été lancé. */
const fichiersJs = (dossier) => (existsSync(dossier) ? readdirSync(dossier, { withFileTypes: true }).flatMap((e) => {
  const f = `${dossier}/${e.name}`;
  return e.isDirectory() ? (e.name === 'node_modules' ? [] : fichiersJs(f)) : (/\.(js|mjs|cjs)$/.test(e.name) ? [f] : []);
}) : []);
const AU_NAVIGATEUR = {
  'expo-device > ua-parser-js': () => {
    const qui = fichiersJs('node_modules/expo-device/build').filter((f) => readFileSync(f, 'utf8').includes('ua-parser-js'));
    return !importeParLApplication('ua-parser-js') && qui.length > 0 && qui.every((f) => f.endsWith('.web.js'));
  },
  'react-native-web > fbjs > ua-parser-js': () => !['ua-parser-js', 'fbjs', 'react-native-web'].some(importeParLApplication),
};
const neTourneQuAuNavigateur = (chemin) => {
  const condition = AU_NAVIGATEUR[chemin.join(' > ')];
  return !!condition && condition();
};

/* 2c-1 (cahier §8.2, relu) : L'APERÇU D'UN DEVIS PART SUR LE TÉLÉPHONE.
   `@cantoo/pdf-lib` (le tampon de chaque page), `expo-print` (la mise en
   page) et `react-native-webview` (l'afficheur) sont des dépendances de
   l'APPLICATION, et la chaîne de `@cantoo/pdf-lib` (lue dans le verrou :
   `culori`, `fflate`, `node-html-better-parser`, `tslib`) n'est pas un
   outil : une alerte sur l'un d'eux doit faire rougir ce contrôle, et c'est
   voulu. On le vérifie ici, sur la règle elle-même, pour qu'un réglage de
   `OUTILS` ou de `DEV` ne la range pas un jour parmi les outils sans bruit. */
console.log('\nL’aperçu d’un devis part sur le téléphone : ses alertes compteraient');
{
  const verrou = JSON.parse(readFileSync('package-lock.json', 'utf8'));
  const pdf = (verrou.packages || {})['node_modules/@cantoo/pdf-lib'] || null;
  const chaine = pdf ? Object.keys(pdf.dependencies || {}) : [];
  const pourLeTelephone = ['@cantoo/pdf-lib', 'expo-print', 'react-native-webview'];
  verifier('@cantoo/pdf-lib, expo-print et react-native-webview sont des dépendances de l’APPLICATION, pas de développement',
    pourLeTelephone.every((m) => Object.prototype.hasOwnProperty.call(PAQUET.dependencies || {}, m) && !DEV.includes(m)),
    pourLeTelephone.filter((m) => !(PAQUET.dependencies || {})[m] || DEV.includes(m)).join(', '));
  const rangesOutils = [...pourLeTelephone.map((m) => [m]), ...chaine.map((d) => ['@cantoo/pdf-lib', d])].filter((p) => estUnOutil(p));
  verifier(`…et ni elles, ni la chaîne de @cantoo/pdf-lib (${chaine.join(', ') || 'illisible dans le verrou'}) ne sont comptées parmi `
    + 'les outils : une alerte sur l’une d’elles fait rougir ce contrôle', !!pdf && chaine.length > 0 && rangesOutils.length === 0,
  rangesOutils.map((p) => p.join(' > ')).join(' | '));
}

console.log('\nExpo n’a pas été ramené en arrière');
{
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const demande = String((pkg.dependencies || {}).expo || '');
  const majeure = parseInt(demande.replace(/[^0-9.]/g, '').split('.')[0], 10);
  verifier(`package.json demande Expo ${demande || '(absent)'}`,
    Number.isFinite(majeure) && majeure >= EXPO_MINIMUM,
    `Expo ${EXPO_MINIMUM} au minimum. En dessous, l’application ne démarre plus — `
    + 'et c’est précisément ce que `npm audit fix --force` installerait.');

  const chemin = 'node_modules/expo/package.json';
  if (existsSync(chemin)) {
    const installee = JSON.parse(readFileSync(chemin, 'utf8')).version;
    const maj = parseInt(String(installee).split('.')[0], 10);
    verifier(`…et la version installée est Expo ${installee}`, maj >= EXPO_MINIMUM,
      'un `npm audit fix --force` est passé par là : réinstallez avec `npm ci`');
  } else {
    console.log('      (node_modules absent : rien à comparer)');
  }
}

console.log('\nAucune alerte ne touche ce qui part sur le téléphone');
{
  /* `npm audit` interroge le registre : sans réseau, il échoue. On le dit
     franchement plutôt que d’afficher un ✔ qui ne vérifierait rien — la
     règle du projet depuis `verifier-montage`. */
  const r = spawnSync('npm', ['audit', '--json'], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  let rapport = null;
  try { rapport = JSON.parse(r.stdout); } catch { rapport = null; }

  if (!rapport || !rapport.vulnerabilities) {
    console.log('  ⚠ `npm audit` n’a pas répondu (pas de réseau ?) — cette partie '
      + 'n’a RIEN vérifié.');
  } else {
    const v = rapport.vulnerabilities;
    const m = rapport.metadata ? rapport.metadata.vulnerabilities : {};
    console.log(`      ${m.total || 0} alerte(s) : ${m.critical || 0} critique(s), `
      + `${m.high || 0} haute(s), ${m.moderate || 0} moyenne(s)`);

    /* Les CAUSES racines : un paquet dont l'avis porte sur lui-même, et non
       sur une de ses dépendances. Une cause peut produire dix alertes. */
    const causes = Object.values(v)
      .filter((x) => (x.via || []).some((y) => typeof y === 'object'))
      .map((x) => x.name);

    if (!causes.length) {
      verifier('aucune alerte du tout', true);
    } else {
      const dansLApplication = [];
      const introuvables = [];
      causes.forEach((paquet) => {
        /* `--package-lock-only` : l'arbre se lit dans le VERROU, celui que
           `npm ci` installe — pas dans un `node_modules` qui peut en avoir
           dérivé. Constaté le 29/10 : dans le conteneur de travail, `npm ls`
           rendait un arbre VIDE, aucun chemin n'était trouvé, et le contrôle
           passait au vert sans avoir rien regardé, pendant que la
           vérification continue, installée par `npm ci`, rougissait. */
        const l = spawnSync('npm', ['ls', paquet, '--json', '--all', '--package-lock-only'],
          { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
        let arbre = null;
        try { arbre = JSON.parse(l.stdout); } catch { arbre = null; }
        const chemins = [];
        const marche = (n, pile) => {
          Object.entries((n && n.dependencies) || {}).forEach(([nom, x]) => {
            const p = [...pile, nom];
            if (nom === paquet) chemins.push(p);
            else marche(x, p);
          });
        };
        if (arbre) marche(arbre, []);

        /* Un paquet signalé dont on ne trouve AUCUN chemin n'est pas « dans
           les outils » : c'est le contrôle qui n'a rien vu. Il le dit. */
        if (!chemins.length) {
          introuvables.push(paquet);
          console.log(`      ? ${paquet} — aucun chemin trouvé dans le verrou`);
        }

        chemins.forEach((p) => {
          const outil = estUnOutil(p);
          const navigateur = !outil && neTourneQuAuNavigateur(p);
          console.log(`      ${outil || navigateur ? '·' : '⚠'} ${p.join(' > ')}${navigateur ? ' (au navigateur seulement)' : ''}`);
          if (!outil && !navigateur) dansLApplication.push(p.join(' > '));
        });
      });

      verifier('chaque paquet signalé est retrouvé dans le verrou',
        introuvables.length === 0,
        `${introuvables.join(', ')} : sans chemin, rien ne dit s’il part sur `
        + 'le téléphone. Le contrôle n’a rien vérifié pour lui.');

      verifier('tout passe par les outils ou ne tourne qu’au navigateur : rien ne part sur le téléphone',
        dansLApplication.length === 0,
        `${dansLApplication.join('\n      ')}\n      → CELLE-CI compte : le paquet `
        + 'part sur le téléphone. Chercher une version corrigée, pas un `--force`.');
    }
  }
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ Aucune alerte ne part sur le téléphone : des outils de l’ordinateur, ou le navigateur. '
  + '`npm audit fix --force` : JAMAIS.\n');
