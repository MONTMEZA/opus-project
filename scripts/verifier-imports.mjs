/**
 * Aucun `await import(...)` dans `src/`. Jamais.
 *
 * POURQUOI CETTE RÈGLE EXISTE
 * ---------------------------
 * Un `await import()` n'est pas un import. Sur téléphone, c'est Metro qui
 * DÉCOUPE le paquet en morceaux et va chercher le morceau manquant auprès
 * du serveur de développement, **au moment où la ligne s'exécute**.
 *
 * Tant que la liaison tient, personne ne voit la différence. Le jour où
 * elle a bougé — téléphone en veille, Wi-Fi qui change, serveur
 * redémarré —, la ligne échoue sur une erreur venue des entrailles
 * d'Expo, qui ne parle ni du fichier ni du réseau.
 *
 * CE QUE ÇA A COÛTÉ, DEUX FOIS
 * ----------------------------
 * **29/09/2026** — « Enregistrement impossible » sur la photo de profil,
 * puis plus rien après un `npm start -- --clear`, sans qu'aucune
 * correction n'ait touché à l'envoi. Resté sans explication.
 *
 * **01/10/2026** — « Envoi de la photo de profil impossible : cannot read
 * property 'reload' of undefined ». `reload` n'existe nulle part dans ce
 * projet : il vient du mécanisme de découpage d'Expo.
 *
 * Les sept imports dynamiques de `src/` ont été remis en haut des
 * fichiers. Ce sont tous des dépendances DIRECTES du projet : elles sont
 * dans le paquet de toute façon, les charger en haut ne coûte rien.
 *
 * ET SI ON EN A VRAIMENT BESOIN UN JOUR ?
 * ---------------------------------------
 * Pour un module lourd qu'on ne veut charger qu'à la demande, ce sera un
 * choix réfléchi — pas la forme par défaut. Il faudra alors retirer le
 * fichier de cette liste EN SACHANT ce qu'on accepte.
 *
 * npm run verifier-imports
 */
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import ts from 'typescript';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};

const fichiers = execFileSync('git',
  /* `--others` : un fichier NEUF, pas encore ajouté à git, échappait à
     tous les contrôles — constaté le 02/10/2026 avec `Ouverture.js`,
     qui est passé vert sans jamais avoir été lu. */
  ['ls-files', '--cached', '--others', '--exclude-standard', 'src'], { encoding: 'utf8' })
  .split('\n').filter((f) => f.endsWith('.js'));

/**
 * Le code, sans les commentaires — et SANS perdre les numéros de ligne.
 *
 * LE DÉFAUT QUE CECI CORRIGE
 * --------------------------
 * La première version cherchait `await import(` ligne par ligne, et
 * signalait le commentaire de `storage.js` qui EXPLIQUE pourquoi on n'en
 * veut plus. Un contrôle qui accuse la documentation de ce qu'elle décrit
 * cesse d'être lu — c'est la deuxième fois en deux jours que je me fais
 * avoir par une recherche de texte trop naïve.
 *
 * On remplace donc chaque caractère de commentaire par une espace : les
 * lignes gardent leur numéro, et il ne reste que du code.
 */
function sansCommentaires(source) {
  let dedans = null;          // 'ligne' ou 'bloc'
  let sortie = '';
  for (let i = 0; i < source.length; i += 1) {
    const c = source[i];
    const suivant = source[i + 1];
    if (!dedans && c === '/' && suivant === '/') { dedans = 'ligne'; }
    else if (!dedans && c === '/' && suivant === '*') { dedans = 'bloc'; }
    else if (dedans === 'ligne' && c === '\n') { dedans = null; }
    else if (dedans === 'bloc' && c === '*' && suivant === '/') {
      dedans = null;
      sortie += '  ';
      i += 1;
      continue;
    }
    sortie += dedans && c !== '\n' ? ' ' : c;
  }
  return sortie;
}

console.log(`\nAucun import dynamique — ${fichiers.length} fichiers relus`);
{
  const coupables = [];
  fichiers.forEach((f) => {
    sansCommentaires(readFileSync(f, 'utf8')).split('\n').forEach((ligne, i) => {
      if (/\bawait\s+import\s*\(/.test(ligne)) coupables.push(`${f}:${i + 1}`);
    });
  });
  verifier('aucun `await import(...)` dans src/',
    coupables.length === 0,
    `${coupables.join('\n      ')}\n      → remonte l'import en haut du fichier`);
}
{
  /* …ni `import(...)` SANS `await` (épreuve du banc M2, V36) : un
     `import('./logo').then(…)` fait entrer la même machinerie de découpage
     dans le paquet (`asyncRequire`), et rien ne l'attendait. Le garde du
     paquet de développement (lire-exports, « zéro asyncRequire ») ne tourne
     que dans le job GitHub ; celui-ci tourne dans `npm run verifier`. */
  const dynamiques = [];
  fichiers.forEach((f) => {
    sansCommentaires(readFileSync(f, 'utf8')).split('\n').forEach((ligne, i) => {
      if (/(^|[^.\w$])import\s*\(/.test(ligne)) dynamiques.push(`${f}:${i + 1}`);
    });
  });
  verifier('aucun `import(...)` dynamique dans src/, même sans `await` (V36 du banc M2)',
    dynamiques.length === 0,
    `${dynamiques.join('\n      ')}\n      → remonte l'import en haut du fichier`);
}

console.log('\nLes modules dont dépend un envoi sont chargés en haut');
{
  /* Ce sont ceux du chemin critique : une photo de profil, une bannière,
     un Kbis, une vidéo. Si l'un d'eux redevient dynamique, l'envoi
     redevient fragile sans que rien ne le dise. */
  const attendus = {
    'src/lib/storage.js': ['expo-file-system'],
    'src/lib/media.js': ['expo-file-system', 'expo-document-picker', 'expo-image-picker'],
    'src/lib/cloudinary.js': ['expo-file-system'],
  };
  Object.entries(attendus).forEach(([fichier, modules]) => {
    const contenu = readFileSync(fichier, 'utf8');
    modules.forEach((m) => {
      const statique = new RegExp(`^import[^\n]*from '${m}';`, 'm').test(contenu);
      verifier(`${fichier} charge ${m} en haut`, statique);
    });
  });
}

console.log('\nUn envoi qui échoue dit À QUELLE ÉTAPE');
{
  const storage = readFileSync('src/lib/storage.js', 'utf8');
  const etapes = ['lecture du fichier', 'taille du fichier', 'session', 'envoi vers Supabase'];
  etapes.forEach((e) => {
    verifier(`l'étape « ${e} » est nommée`, storage.includes(`'${e}'`));
  });
}

/**
 * CHAQUE PAQUET IMPORTÉ EXISTE VRAIMENT — ajouté le 11/10/2026.
 *
 * LE DÉFAUT QUI A COÛTÉ CE CONTRÔLE. En écrivant le carnet de clients,
 * j'ai importé `lucide-react-native` dans deux fichiers. Ce paquet n'est
 * PAS une dépendance d'Opus : le projet a son propre `src/components/
 * icons.js`, qui porte les mêmes noms « pour que les écrans se lisent
 * comme le fichier de référence » — c'est écrit en tête de ce fichier-là,
 * et je ne l'avais pas lu.
 *
 * ET CE QUI REND CE CONTRÔLE NÉCESSAIRE, c'est que RIEN ne l'a attrapé :
 *
 *   - le linter se tait (il ne résout pas les modules) ;
 *   - les 42 contrôles passaient ;
 *   - **et `npx expo export --platform ios` a rendu un code de sortie
 *     ZÉRO** en affichant pourtant son « Import stack » d'échec. Mesuré.
 *
 * Le troisième est le plus grave : ce projet lit les codes de sortie
 * depuis le lot 8 précisément pour ne pas se fier au texte, et là c'est
 * le code de sortie qui mentait. Seul `npx expo start --web` l'a dit — en
 * répondant 500 sur le paquet, c'est-à-dire un écran blanc.
 *
 * > **Un paquet importé dans `src/` doit figurer dans `package.json`.**
 * > C'est mécanique, ça tourne en une seconde, et ça n'attend pas qu'on
 * > pense à lancer l'application.
 */
console.log('\nChaque paquet importé existe vraiment');
{
  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const connus = new Set([
    ...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {}),
  ]);

  const fichiers = [];
  const parcourir = (dossier) => {
    for (const e of readdirSync(dossier, { withFileTypes: true })) {
      const chemin = `${dossier}/${e.name}`;
      if (e.isDirectory()) parcourir(chemin);
      else if (/\.(js|jsx|mjs)$/.test(e.name)) fichiers.push(chemin);
    }
  };
  parcourir('src');

  const inconnus = [];
  for (const f of fichiers) {
    /* ON VISE LE `from`, PAS LA FORME DE L'IMPORT. Le premier jet
       exigeait `^import … from '…';` sur UNE ligne : il est passé au vert
       en n'éprouvant presque rien, parce qu'un import de sept icônes
       s'écrit sur trois lignes. Éprouvé en remettant le défaut à la main,
       et il ne l'a pas vu. Dixième fois dans ce projet qu'un contrôle rend
       le bon résultat pour la mauvaise raison.

       Les lignes de commentaire partent d'abord — une documentation qui
       NOMME le paquet fautif ne doit pas être accusée (c'est arrivé neuf
       fois, et il y en a justement une dans `icons.js`). */
    const contenu = readFileSync(f, 'utf8')
      .split('\n')
      .filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l))
      .join('\n');
    for (const m of contenu.matchAll(/\bfrom\s+'([^']+)'/g)) {
      const spec = m[1];
      if (spec.startsWith('.') || spec.startsWith('/')) continue;
      /* Le nom du PAQUET, pas le chemin dedans : `@expo/vector-icons` est
         deux segments, `expo-image/build/x` un seul plus la suite. */
      const paquet = spec.startsWith('@')
        ? spec.split('/').slice(0, 2).join('/')
        : spec.split('/')[0];
      if (!connus.has(paquet)) inconnus.push(`${f} → ${spec}`);
    }
  }

  verifier(`les ${fichiers.length} fichiers de src/ n'importent que des paquets déclarés`,
    inconnus.length === 0,
    inconnus.length
      ? `Introuvable(s) dans package.json :\n      ${inconnus.join('\n      ')}\n      `
        + 'Un paquet inventé passe le linter ET `expo export` (qui rend 0 en '
        + 'échouant) : l’application affiche un écran blanc au démarrage.'
      : '');
}

/**
 * LES MODULES NATIFS DE LA RECONSTRUCTION 2c-0 — ajouté le 26/11/2026.
 *
 * POURQUOI. `expo-print`, `react-native-webview`, `react-native-share`,
 * `expo-web-browser` et `expo-crypto` chargent leur code natif DÈS L'IMPORT
 * (lu dans leur code publié : `requireNativeModule('ExpoPrint')`,
 * `requireNativeModule('ExpoWebBrowser')`, `requireNativeModule('ExpoCrypto')`,
 * `TurboModuleRegistry.getEnforcing`).
 * Importés par une version d'Opus que le téléphone ne contient pas encore,
 * ils font PLANTER Opus au démarrage. La règle de CLAUDE.md — installer,
 * construire, réinstaller, PUIS committer le code qui importe — n'était
 * tenue par rien : `from '…'` était lu, `require('…')` et `import '…'`
 * (sans `from`) passaient sans être vus.
 *
 * `expo-splash-screen` et `expo-apple-authentication`, eux, ne plantent pas
 * (`requireOptionalNativeModule`), mais ils suivent la même règle : leur
 * import part après la réinstallation (sans son module natif, la connexion
 * Apple lèverait `UnavailabilityError`).
 *
 * N'y sont PAS, exprès : `expo-application`, déjà dans l'application
 * installée le 25/10 (dépendance d'`expo-notifications`, d'après le verrou
 * de ce jour-là) — l'importer ne fait rien planter ; `expo-linking` et
 * `expo-auth-session`, qui ne sont pas installés : la vérification « chaque
 * paquet chargé est déclaré » les refuse déjà.
 *
 * LA RÈGLE. Un module de cette liste ne se charge QUE dans les fichiers
 * nommés à côté de lui (son « enveloppe »), et sous AUCUNE forme ailleurs :
 * `import … from`, `import '…'`, `export … from`, `require(…)`,
 * `import(…)`. Une liste VIDE veut dire : personne. Ajouter un fichier à une
 * liste est une DÉCISION, prise dans le commit qui part APRÈS la
 * réinstallation sur l'iPhone — jamais avant.
 *
 * COMMENT IL LIT. Par l'arbre syntaxique de TypeScript (déjà une dépendance
 * déclarée, et déjà utilisé par `verifier-siret` et `verifier-tva`), pas par
 * une expression régulière : un commentaire qui NOMME le module ne fait pas
 * rougir, une chaîne qui contient « // » ne cache pas ce qui la suit, un
 * import écrit sur trois lignes est vu. Un `require(x)` ou un `import(x)`
 * dont le nom n'est pas écrit en toutes lettres est refusé partout : on ne
 * peut pas savoir ce qu'il charge. Un fichier que TypeScript ne sait pas
 * lire est refusé, au lieu de passer pour vide.
 *
 * Il lit `src/`, et AUSSI `App.js` et `index.js`, qui sont hors de `src/`
 * et que Metro met dans le paquet.
 *
 * DEPUIS L'ÉTAPE 2c-1 (cahier §8.2, 27/11/2026), trois enveloppes s'ouvrent,
 * et `@cantoo/pdf-lib` entre dans la liste :
 *   - `expo-print` et `@cantoo/pdf-lib` → `src/lib/devis-pdf.js` ;
 *   - `react-native-webview` → `src/components/AfficheurPdf.js`.
 * Chacune ne charge son module qu'AU MOMENT DE S'EN SERVIR (dans une
 * fonction, jamais en haut du fichier), et APRÈS avoir demandé si son code
 * natif est là (`requireOptionalNativeModule('ExpoPrint')`,
 * `requireOptionalNativeModule('RNCWebViewModule')`) : une version d'Opus
 * installée sans eux ne plante pas, l'aperçu dit « [module] ».
 * `@cantoo/pdf-lib` n'a pas de code natif : il n'est pas là parce qu'il
 * ferait planter au démarrage (« modules natifs » serait faux pour lui,
 * K-m5), mais parce qu'il est lourd et ne sert qu'à l'aperçu — sa forme
 * (`require` dans le bloc d'un `try`) est tenue par `verifier-apercu` (F.2).
 * `react-native-share` reste SANS enveloppe : rien ne partage en 2c-1.
 *
 * ET LA VRAIE PROPRIÉTÉ, en plus de la règle par fichier : la FERMETURE des
 * imports STATIQUES depuis `App.js` — ce que Metro charge au démarrage, quoi
 * qu'il arrive — ne contient ni ces trois modules, ni les polices du devis,
 * ni les exemples de l'aperçu, ni son témoin. Et `devis-pdf` et
 * `AfficheurPdf` s'importent SANS extension : Metro prend alors leur
 * variante `.web.js` au navigateur (K12) ; écrits `devis-pdf.js`, il
 * prendrait celle du téléphone partout.
 */
console.log('\nLes modules natifs et l’impression d’un devis ne se chargent que dans leur enveloppe, au moment de s’en servir');
{
  const ENVELOPPES = {
    'expo-print': ['src/lib/devis-pdf.js'],
    'react-native-webview': ['src/components/AfficheurPdf.js'],
    '@cantoo/pdf-lib': ['src/lib/devis-pdf.js'],
    'react-native-share': [],
    'expo-splash-screen': ['App.js', 'src/components/Ouverture.js'],
    'expo-web-browser': [],
    'expo-crypto': [],
    'expo-apple-authentication': [],
  };
  const lus = [
    ...execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src'],
      { encoding: 'utf8' }).split('\n'),
    'App.js', 'index.js',
  ].filter((f) => /\.(js|jsx|mjs|cjs|ts|tsx)$/.test(f));

  const moduleDe = (spec) => Object.keys(ENVELOPPES)
    .find((m) => spec === m || spec.startsWith(`${m}/`));
  const litteral = (n) => n && (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n));

  const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
  const declares = new Set([...Object.keys(pkg.dependencies || {}),
    ...Object.keys(pkg.devDependencies || {})]);
  const paquetDe = (spec) => (spec.startsWith('@')
    ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
  const inconnus = [];
  const horsEnveloppe = [];
  const illisibles = [];
  const noms = [];
  /* 2c-2 (30/11/2026, cahier §8.1, DÉCIDÉ) : ce qui ne s'imprime pas vit
     hors de `src/`, dans `scripts/donnees/` (les sources avec leur texte, la
     liste des mentions avec leurs citations, la grille, les mots interdits)
     — EC17 : ni dans le paquet de l'application, ni chargé par lui. Un
     chargement de `src/`, `App.js` ou `index.js` qui mène hors de ces
     dossiers (dans `scripts/`, `supabase/`…) est refusé, sous toutes ses
     formes ; et `src/data/mentions-devis.js`, les textes IMPRIMÉS, ne charge
     RIEN. */
  const versScripts = [];
  const chargesDesMentions = [];
  const importsDynamiques = [];
  /* 2c-3b-4b, étape 0 — pC (décision 6 du propriétaire, 15/12/2026) : LES
     ICÔNES PAR SOUS-CHEMIN, JAMAIS PAR L'INDEX. `import { Feather,
     MaterialCommunityIcons } from '@expo/vector-icons'` charge l'index
     (`build/Icons.js`), qui charge les quinze familles d'icônes, leurs
     tables de glyphes et leurs dix-neuf polices : MESURÉ pendant la
     construction perdue, −187 370 octets de `.hbc` iOS (−269 196 de
     JavaScript) quand on importe `@expo/vector-icons/Feather` et
     `@expo/vector-icons/MaterialCommunityIcons` à la place — et rien ne
     change pour l'utilisateur (ce sont les deux seules familles qu'Opus
     emploie). Sans garde, un import de l'index écrit un jour par habitude,
     n'importe où dans le paquet, ramènerait les treize autres familles sans
     qu'aucune vérification ne rougisse : seul le poids le dirait.

     LA RÈGLE, lue par l'arbre (un commentaire ou une chaîne qui NOMME
     l'index ne rougit pas) : un chargement dont le nom est
     `@expo/vector-icons`, ou commence par `@expo/vector-icons/`, est REFUSÉ
     partout — `src/`, `App.js`, `index.js`, et sous toutes les formes :
     `import … from`, `import '…'`, `export … from`, `require(…)`,
     `import(…)` —, sauf dans `src/components/icons.js`, et là seulement
     sous les deux formes EXACTES, une fois chacune :
       import Feather from '@expo/vector-icons/Feather';
       import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
     (un import par défaut, du nom de la famille, sans `* as` ni accolades :
     `node_modules/@expo/vector-icons/Feather.js` ne fait que
     `export default` de `./build/Feather`). Un autre sous-chemin (une autre
     famille, `build/…`, l'index par `/index`) est refusé, avec sa ligne et
     sa forme. Changer de famille d'icônes se DÉCIDE, ici et dans
     `verifier-devis` (la règle de `icons.js`), dans le même commit. */
  const ICONES = '@expo/vector-icons';
  const ICONES_PERMISES = { [`${ICONES}/Feather`]: 'Feather', [`${ICONES}/MaterialCommunityIcons`]: 'MaterialCommunityIcons' };
  const FICHIER_DES_ICONES = 'src/components/icons.js';
  const iconesRefusees = [];
  const iconesPermisesVues = [];
  for (const f of lus) {
    const texte = readFileSync(f, 'utf8');
    const sf = ts.createSourceFile(f, texte, ts.ScriptTarget.Latest, true,
      /\.tsx?$/.test(f) ? ts.ScriptKind.TSX : ts.ScriptKind.JSX);
    /* `parseDiagnostics` n'est pas une propriété publique de TypeScript :
       si une version future la retirait, un fichier illisible passerait
       pour vide sans un mot. Son absence est donc un refus, pas un « rien ». */
    if (!Array.isArray(sf.parseDiagnostics)) {
      illisibles.push(`${f} : TypeScript ne dit plus s'il a su lire ce fichier`);
      continue;
    }
    if (sf.parseDiagnostics.length) {
      illisibles.push(`${f} : ${ts.flattenDiagnosticMessageText(sf.parseDiagnostics[0].messageText, ' ')}`);
      continue;
    }
    const ligne = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1;
    const charge = (spec, n, forme) => {
      if (!spec.startsWith('.') && !spec.startsWith('/') && !declares.has(paquetDe(spec))) {
        inconnus.push(`${f}:${ligne(n)} → ${forme} '${spec}'`);
      }
      const m = moduleDe(spec);
      if (m && !ENVELOPPES[m].includes(f)) horsEnveloppe.push(`${f}:${ligne(n)} → ${forme} '${spec}'`);
      if (spec.startsWith('.') || spec.startsWith('/')) {
        const cible = path.posix.normalize(spec.startsWith('/') ? spec : path.posix.join(path.posix.dirname(f), spec));
        if (!/^(src\/|App(\.js)?$|index(\.js)?$|assets\/|package\.json$|app\.json$)/.test(cible)) {
          versScripts.push(`${f}:${ligne(n)} → ${forme} '${spec}' (${cible})`);
        }
      }
      if (f === 'src/data/mentions-devis.js') chargesDesMentions.push(`${ligne(n)} → ${forme} '${spec}'`);
      if (spec === ICONES || spec.startsWith(`${ICONES}/`)) {
        /* La seule forme permise : dans `icons.js`, `import <Famille> from
           '@expo/vector-icons/<Famille>'`, un import par défaut et rien
           d'autre (ni accolades, ni `* as`, ni import de type). */
        const clause = ts.isImportDeclaration(n) ? n.importClause : null;
        const permise = f === FICHIER_DES_ICONES && Object.hasOwn(ICONES_PERMISES, spec) && !!clause
          && !clause.isTypeOnly && !!clause.name && clause.name.text === ICONES_PERMISES[spec] && !clause.namedBindings;
        if (permise) iconesPermisesVues.push(spec);
        else iconesRefusees.push(`${f}:${ligne(n)} → ${forme} '${spec}'`
          + `${clause && clause.namedBindings ? (ts.isNamespaceImport(clause.namedBindings) ? ' (import * as)' : ' (accolades)') : ''}`);
      }
    };
    const visiter = (n) => {
      if (ts.isImportDeclaration(n) && litteral(n.moduleSpecifier)) {
        charge(n.moduleSpecifier.text, n, n.importClause ? 'import … from' : 'import');
      } else if (ts.isExportDeclaration(n) && n.moduleSpecifier && litteral(n.moduleSpecifier)) {
        charge(n.moduleSpecifier.text, n, 'export … from');
      } else if (ts.isCallExpression(n)) {
        const appel = n.expression;
        const estImport = appel.kind === ts.SyntaxKind.ImportKeyword;
        const estRequire = (ts.isIdentifier(appel) && appel.text === 'require')
          || (ts.isPropertyAccessExpression(appel) && ts.isIdentifier(appel.expression)
            && appel.expression.text === 'require');
        if (estImport) importsDynamiques.push(`${f}:${ligne(n)}`);
        if (estImport || estRequire) {
          const forme = estImport ? 'import(…)' : `${appel.getText(sf)}(…)`;
          const arg = n.arguments[0];
          if (litteral(arg)) charge(arg.text, n, forme);
          else noms.push(`${f}:${ligne(n)} → ${forme} sans nom écrit en toutes lettres`);
        }
      }
      ts.forEachChild(n, visiter);
    };
    visiter(sf);
  }

  /* V36, lu par l'ARBRE (épreuve des corrections, 06/12) : la lecture ligne
     par ligne, plus haut, ne voyait ni `import` seul sur sa ligne et la
     parenthèse à la suivante, ni App.js et index.js,
     qui sont dans le paquet. L'arbre voit toutes les formes. */
  verifier('aucun `import(…)` dynamique, sous aucune forme (lu par l’arbre syntaxique), dans src/, App.js et index.js (V36)',
    importsDynamiques.length === 0,
    `${importsDynamiques.join('\n      ')}\n      → remonte l'import en haut du fichier`);
  verifier(`les ${lus.length} fichiers du paquet se lisent`, illisibles.length === 0,
    `${illisibles.join('\n      ')}\n      → un fichier illisible passerait pour vide`);
  verifier('aucun chargement dont le nom ne se lit pas', noms.length === 0,
    `${noms.join('\n      ')}\n      → écrire le nom du module en toutes lettres`);
  verifier('chaque paquet chargé, sous toutes ses formes, est déclaré', inconnus.length === 0,
    `${inconnus.join('\n      ')}\n      → absent de package.json : écran blanc au démarrage`);
  verifier('2c-2 : rien de `src/`, `App.js` ni `index.js` ne charge un fichier hors de `src/` (ni `scripts/donnees/`, les sources, '
    + 'la liste des mentions, la grille et les mots interdits, qui ne s’impriment pas)', versScripts.length === 0,
  `${versScripts.join('\n      ')}\n      → hors du paquet, par décision (EC17)`);
  verifier('2c-2 : `src/data/mentions-devis.js`, les textes imprimés, ne charge RIEN (et il est bien lu)',
    lus.includes('src/data/mentions-devis.js') && chargesDesMentions.length === 0, chargesDesMentions.join(' | '));
  verifier(`${Object.keys(ENVELOPPES).join(', ')} : chargés nulle part hors de leur enveloppe`,
    horsEnveloppe.length === 0,
    `${horsEnveloppe.join('\n      ')}\n      `
      + '→ importés par une version d’Opus que le téléphone ne contient pas encore, '
      + 'expo-print, react-native-webview, react-native-share, expo-web-browser et '
      + 'expo-crypto la font planter au démarrage (expo-splash-screen et '
      + 'expo-apple-authentication, eux, se taisent, mais la règle de l’ordre vaut '
      + 'pour eux aussi) ; @cantoo/pdf-lib, sans code natif, est lourd et ne sert '
      + 'qu’à l’aperçu d’un devis. Un module ne se charge que dans son enveloppe, et '
      + 'l’enveloppe ne s’ajoute qu’APRÈS la réinstallation.');
  const vues = iconesPermisesVues.slice().sort();
  verifier('2c-3b-4b (pC) : l’index de `@expo/vector-icons` n’est chargé nulle part dans src/, App.js et index.js, sous aucune forme ; '
    + 'seul `src/components/icons.js` charge les icônes, et seulement par leur sous-chemin, une fois chacun : '
    + '`import Feather from \'@expo/vector-icons/Feather\'` et `import MaterialCommunityIcons from '
    + '\'@expo/vector-icons/MaterialCommunityIcons\'`',
  iconesRefusees.length === 0 && JSON.stringify(vues) === JSON.stringify(Object.keys(ICONES_PERMISES).sort())
    && lus.includes(FICHIER_DES_ICONES),
  `${iconesRefusees.length ? `refusé(s) :\n      ${iconesRefusees.join('\n      ')}\n      ` : ''}`
    + `formes permises vues dans ${FICHIER_DES_ICONES} : ${vues.join(', ') || 'aucune'} (attendu : chacune une fois)\n      `
    + '→ l’index charge les quinze familles d’icônes et leurs polices (MESURÉ : environ 187 000 octets de .hbc iOS de plus) ; '
    + 'importer une famille par son sous-chemin, dans icons.js seulement');

  /* LA FERMETURE DES IMPORTS STATIQUES DEPUIS `App.js` : ce que Metro
     évalue au démarrage, quoi qu'il arrive. Un `require` dans une fonction
     n'y est pas (il ne s'exécute qu'à l'appel) ; un `require` au niveau du
     module, si. Les fichiers relatifs se résolvent comme Metro le fait pour
     le téléphone : `x`, puis `x.js`, puis `x/index.js` (jamais `.web.js`,
     qui n'est pas le paquet du téléphone). */
  const auNiveauDuModule = (n) => {
    for (let p = n.parent; p; p = p.parent) if (ts.isFunctionLike(p)) return false;
    return true;
  };
  const resoudre = (de, spec) => {
    const base = path.posix.normalize(path.posix.join(path.posix.dirname(de), spec));
    return [base, `${base}.js`, `${base}/index.js`].find((c) => /\.(js|jsx)$/.test(c) && existsSync(c)) || null;
  };
  const statiques = new Set();
  const paquetsAuDemarrage = new Set();
  const avecExtension = [];
  const aVoir = ['App.js', 'index.js'].filter((x) => existsSync(x));
  while (aVoir.length) {
    const f = aVoir.shift();
    if (statiques.has(f)) continue;
    statiques.add(f);
    const sf = ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
    const specs = [];
    const visiter = (n) => {
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
        specs.push(n.moduleSpecifier.text);
      } else if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'require'
        && n.arguments[0] && ts.isStringLiteral(n.arguments[0]) && auNiveauDuModule(n)) {
        specs.push(n.arguments[0].text);
      }
      ts.forEachChild(n, visiter);
    };
    visiter(sf);
    for (const spec of specs) {
      if (/(?:^|\/)(?:devis-pdf|AfficheurPdf)(?:\.web)?\.js$/.test(spec)) avecExtension.push(`${f} → '${spec}'`);
      if (spec.startsWith('.')) {
        const r = resoudre(f, spec);
        if (r && !statiques.has(r)) aVoir.push(r);
      } else paquetsAuDemarrage.add(spec.startsWith('@') ? spec.split('/').slice(0, 2).join('/') : spec.split('/')[0]);
    }
  }
  const interditsAuDemarrage = [
    ...['expo-print', 'react-native-webview', '@cantoo/pdf-lib'].filter((m) => paquetsAuDemarrage.has(m)),
    /* Étape 0 bis de M2 (TECHNIQUE-2) : le calcul des empreintes d'Opus Dev
       non plus — il partait dans la version publiée tant qu'il vivait dans
       `composition-apercu.js`, que la saisie charge au démarrage. */
    ...['src/data/polices-devis.js', 'src/data/apercu-exemples.js', 'src/data/pdf-temoin.js', 'src/lib/empreintes-apercu.js']
      .filter((x) => statiques.has(x)),
  ];
  verifier(`au démarrage (${statiques.size} fichiers chargés par les imports statiques depuis App.js) : ni expo-print, ni `
    + 'react-native-webview, ni @cantoo/pdf-lib, ni les polices du devis, ni les exemples, ni le témoin de l’aperçu, ni le calcul '
    + 'des empreintes d’Opus Dev',
  interditsAuDemarrage.length === 0 && statiques.size > 50 && statiques.has('src/screens/SaisieDevisScreen.js')
    && statiques.has('src/lib/devis-pdf.js'),
  interditsAuDemarrage.length ? `${interditsAuDemarrage.join(', ')} → chargés au démarrage d’Opus`
    : `${statiques.size} fichiers ; la saisie ${statiques.has('src/screens/SaisieDevisScreen.js') ? 'y est' : 'n’y est pas'}, `
      + `l’enveloppe ${statiques.has('src/lib/devis-pdf.js') ? 'y est' : 'n’y est pas'} (la fermeture doit les atteindre)`);
  verifier('`devis-pdf` et `AfficheurPdf` s’importent SANS extension (Metro choisit la variante de la plateforme, K12)',
    avecExtension.length === 0, avecExtension.join(' | '));
}

/**
 * LES JUMEAUX DU NAVIGATEUR — ajouté le 22/12/2026 (étape 2c-4a, cahier 2c-4
 * v2 §6.1, CTL-8, K12).
 *
 * POURQUOI. Un fichier du téléphone qui a un jumeau `.web.js` (Metro prend
 * le jumeau au navigateur) doit s'importer SANS extension : écrit
 * `'./fichiers-envoi.js'`, Metro prendrait le fichier du téléphone PARTOUT,
 * et il chargerait au navigateur un module natif qui n'y existe pas (K12) ;
 * écrit `'./fichiers-envoi.web'`, il prendrait le jumeau sur le téléphone.
 * Et les deux doivent exporter EXACTEMENT les mêmes noms : un nom qui manque
 * au jumeau lève au navigateur — rien ne le dirait avant que quelqu'un y
 * ouvre l'écran.
 *
 * COMMENT IL LIT. Par l'arbre (les mêmes fichiers que la règle des
 * enveloppes : `src/`, `App.js`, `index.js`), sous toutes les formes de
 * chargement (`import … from`, `import '…'`, `export … from`, `require`) —
 * jamais seulement ce que charge le démarrage : un fichier que seul Opus Dev
 * atteint compte aussi. Les exports se relèvent dans l'arbre de chaque
 * jumeau (fonctions, constantes, classes, `export { … }`, `export default`).
 */
console.log('\nLes jumeaux du navigateur ont les mêmes exports, et s’importent SANS extension');
{
  /* 2c-4a, étape 2 : `fichiers-envoi`. Ajouter un jumeau à cette liste se
     DÉCIDE ici. */
  const JUMEAUX = ['src/lib/fichiers-envoi'];
  const AVEC_JUMEAU = ['devis-pdf', 'AfficheurPdf', ...JUMEAUX.map((j) => j.split('/').pop())];
  const lusJ = [
    ...execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', 'src'], { encoding: 'utf8' }).split('\n'),
    'App.js', 'index.js',
  ].filter((f) => /\.(js|jsx|mjs|cjs|ts|tsx)$/.test(f) && existsSync(f));
  const arbre = (f) => ts.createSourceFile(f, readFileSync(f, 'utf8'), ts.ScriptTarget.Latest, true,
    /\.tsx?$/.test(f) ? ts.ScriptKind.TSX : ts.ScriptKind.JSX);
  const exportsDe = (f) => {
    const noms = [];
    for (const st of arbre(f).statements) {
      const exporte = (st.modifiers || []).some((m) => m.kind === ts.SyntaxKind.ExportKeyword);
      const parDefaut = (st.modifiers || []).some((m) => m.kind === ts.SyntaxKind.DefaultKeyword);
      if (exporte && parDefaut) noms.push('default');
      else if (exporte && (ts.isFunctionDeclaration(st) || ts.isClassDeclaration(st)) && st.name) noms.push(st.name.text);
      else if (exporte && ts.isVariableStatement(st)) st.declarationList.declarations.forEach((d) => noms.push(d.name.getText()));
      else if (ts.isExportAssignment(st)) noms.push('default');
      else if (ts.isExportDeclaration(st)) {
        if (st.exportClause && ts.isNamedExports(st.exportClause)) st.exportClause.elements.forEach((e) => noms.push(e.name.text));
        else noms.push(`* de ${st.moduleSpecifier ? st.moduleSpecifier.getText() : '?'}`);
      }
    }
    return noms.sort();
  };
  for (const base of JUMEAUX) {
    const tel = `${base}.js`;
    const web = `${base}.web.js`;
    const ok = existsSync(tel) && existsSync(web);
    const eT = ok ? exportsDe(tel) : [];
    const eW = ok ? exportsDe(web) : [];
    verifier(`${tel} et ${web} existent et exportent EXACTEMENT les mêmes noms (${eT.length})`,
      ok && eT.length > 0 && JSON.stringify(eT) === JSON.stringify(eW),
      `téléphone : ${eT.join(', ') || '—'}\n      navigateur : ${eW.join(', ') || '—'}`);
  }
  const AVEC_EXTENSION = new RegExp(`(?:^|/)(?:${AVEC_JUMEAU.join('|')})(?:\\.web(?:\\.js)?|\\.js)$`);
  const fautifs = [];
  for (const f of lusJ) {
    const sf = arbre(f);
    const visiter = (n) => {
      let spec = null;
      if ((ts.isImportDeclaration(n) || ts.isExportDeclaration(n)) && n.moduleSpecifier && ts.isStringLiteral(n.moduleSpecifier)) {
        spec = n.moduleSpecifier.text;
      } else if (ts.isCallExpression(n) && ts.isIdentifier(n.expression) && n.expression.text === 'require'
        && n.arguments[0] && ts.isStringLiteral(n.arguments[0])) spec = n.arguments[0].text;
      if (spec && AVEC_EXTENSION.test(spec)) fautifs.push(`${f}:${sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1} → '${spec}'`);
      ts.forEachChild(n, visiter);
    };
    visiter(sf);
  }
  /* La contre-épreuve, écrite ici : le motif DOIT refuser ces formes, et
     laisser passer le nom nu. */
  const refusees = ['./fichiers-envoi.js', '../lib/fichiers-envoi.web', '../lib/fichiers-envoi.web.js', './devis-pdf.js', '../components/AfficheurPdf.web.js'];
  const permises = ['./fichiers-envoi', '../lib/devis-pdf', '../components/AfficheurPdf', './envoi-devis.js'];
  const contre = [...refusees.filter((s) => !AVEC_EXTENSION.test(s)).map((s) => `pas vu : ${s}`),
    ...permises.filter((s) => AVEC_EXTENSION.test(s)).map((s) => `refusé à tort : ${s}`)];
  verifier(`${AVEC_JUMEAU.join(', ')} : jamais chargés avec une extension (« .js », « .web », « .web.js »), dans aucun des `
    + `${lusJ.length} fichiers du paquet — Metro choisit alors la variante de la plateforme (K12)`,
  fautifs.length === 0 && contre.length === 0, [...fautifs, ...contre].join('\n      '));
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ Rien ne se charge en route.\n');
