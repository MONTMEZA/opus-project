/**
 * L'ATELIER — ce qu'un développeur voit en ouvrant le dépôt.
 *
 * CE QUI MANQUAIT, LE 02/10/2026
 * ------------------------------
 * Le projet comptait vingt-deux contrôles et **aucune commande pour les
 * lancer tous** : il fallait les connaître par leur nom. Autrement dit,
 * personne ne les lançait tous, jamais.
 *
 * Et aucun linter, sur 86 fichiers de JavaScript. Son premier passage a
 * trouvé **deux défauts réels** que l'œil n'avait pas vus en trois jours :
 *
 *   1. `setMsgDraft` appelé à DEUX endroits alors que la fonction avait été
 *      supprimée au lot 4. Un `ReferenceError` à chaque fois qu'un
 *      particulier contactait un artisan, et à chaque réponse à une
 *      annonce. Le contrôle `verifier-listes` cherchait pourtant
 *      `msgDraft` dans `OpusApp` — mais `setMsgDraft` porte un M
 *      majuscule, et la recherche était sensible à la casse. Le contrôle
 *      passait au vert pendant que l'application plantait.
 *   2. `latitude` et `longitude` écrits DEUX FOIS dans le même objet, dans
 *      `api.js`. La seconde paire écrasait la première en silence.
 *
 * > **Un contrôle écrit à la main cherche ce qu'on a pensé à chercher.**
 * > Un linter, lui, lit ce qui est écrit. Les deux sont nécessaires, et
 * > aucun ne remplace l'autre.
 *
 * LE CLIQUET SUR LE LINTER
 * ------------------------
 * Il reste 33 alertes, toutes de la famille `react-hooks` — les règles du
 * compilateur React. Elles décrivent de vrais risques (une référence lue
 * pendant le rendu, un `setState` dans un effet), mais chacune demande un
 * arbitrage, et les corriger en bloc serait réécrire `OpusApp` à l'aveugle.
 *
 * Même parade qu'au lot 7 : **un cliquet**. Le nombre ne peut que
 * descendre. On ne répare pas tout aujourd'hui ; on s'interdit d'empirer.
 *
 *   npm run verifier-atelier
 */
import {
  readFileSync, existsSync, mkdtempSync, readdirSync, rmdirSync,
  mkdirSync, writeFileSync, openSync, ftruncateSync, closeSync, statSync, rmSync, writeSync,
} from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import path from 'node:path';
/* La liste fermée des essais SQL, lue sans rien lancer : le module ne fait
   rien d'autre que se déclarer quand on l'importe. */
import {
  ESSAIS, HORS_LISTE, PARITES, PROCEDURES_A_DEUX, ORACLE, ecartsDeLaListe,
} from './jouer-essais-sql.mjs';

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};
const lire = (f) => readFileSync(f, 'utf8');

/* Le cliquet du linter. On le REDESCEND quand on a réparé, jamais l'inverse. */
const PLAFOND_LINT = 32;

console.log('\nUne seule commande pour tout vérifier');
{
  const scripts = JSON.parse(lire('package.json')).scripts || {};
  const controles = Object.keys(scripts).filter((n) => n.startsWith('verifier-'));
  verifier('`npm run verifier` existe', !!scripts.verifier && existsSync('scripts/verifier.mjs'),
    'vingt-deux contrôles qu’il faut connaître par leur nom, personne ne les lance tous');

  /* Le coureur DÉCOUVRE les contrôles dans package.json au lieu de les
     énumérer : c'est ce qui fait qu'un contrôle ajouté demain entre tout
     seul. Une liste écrite à la main se périme au premier oubli. */
  verifier('…et il les découvre au lieu de les énumérer',
    /startsWith\('verifier-'\)/.test(lire('scripts/verifier.mjs')),
    'sinon un contrôle ajouté plus tard ne sera jamais lancé');

  verifier(`il y a ${controles.length} contrôles, et ils sont tous préfixés`,
    controles.length >= 20);

  /* La règle de CLAUDE.md que rien ne tenait avant ce coureur. */
  verifier('un contrôle qui PLANTE est rapporté comme tel',
    /N'A PAS PU SE LANCER/.test(lire('scripts/verifier.mjs')),
    'un contrôle qui meurt n’écrit aucun « ✘ » : il ressemble à un contrôle qui passe');
}

console.log('\nLe linter, et son cliquet');
{
  verifier('le linter est installé et configuré',
    existsSync('eslint.config.js')
    && !!(JSON.parse(lire('package.json')).devDependencies || {}).eslint);

  const r = spawnSync('npx', ['eslint', '.', '-f', 'json'], { encoding: 'utf8', maxBuffer: 32 * 1024 * 1024 });
  let total = null;
  let nonDeclares = [];
  try {
    const rapport = JSON.parse(r.stdout);
    total = rapport.reduce((n, f) => n + f.messages.length, 0);
    nonDeclares = rapport.flatMap((f) => f.messages.filter((m) => m.ruleId === 'no-undef')
      .map((m) => `${f.filePath.replace(`${process.cwd()}/`, '')}:${m.line} ${m.message}`));
  } catch (e) {
    verifier('le linter se lance', false, (r.stderr || '').trim().split('\n').slice(-3).join('\n'));
  }
  if (total !== null) {
    verifier(`${total} alerte(s) (plafond ${PLAFOND_LINT})`, total <= PLAFOND_LINT,
      total > PLAFOND_LINT
        ? `${total - PLAFOND_LINT} de plus qu’avant. On ne laisse pas le linter se dégrader.`
        : '');
    if (total < PLAFOND_LINT) {
      console.log(`      ↓ ${PLAFOND_LINT - total} de moins : redescendez le plafond à ${total}.`);
    }
    /* Épreuve des corrections de 2c-3a (T3c) : un nom employé sans être
       déclaré ni importé (`no-undef`) est l'écran blanc, ou une lecture qui
       lève à chaque aperçu. Le cliquet ne le refuse que tant que le compte
       n'a pas baissé : une alerte corrigée sans redescendre le plafond lui
       laissait la place. Refusé ici À PART, quel que soit le compte. */
    verifier('aucun nom employé sans être déclaré ni importé (`no-undef`), quel que soit le cliquet', nonDeclares.length === 0,
      nonDeclares.slice(0, 5).join(' | '));
  }
}

console.log('\nLes secrets ne partent jamais sur GitHub');
{
  /* La règle la plus dure du projet, et la seule dont une violation ne se
     rattrape pas : une clé publiée est une clé à changer. */
  const suivis = execFileSync('git', ['ls-files'], { encoding: 'utf8' }).split('\n');
  verifier('`.env` n’est pas suivi par git', !suivis.includes('.env'),
    'un secret poussé reste dans l’historique, même effacé ensuite');
  verifier('…et `.gitignore` le dit', /^\.env$/m.test(lire('.gitignore')));
  verifier('`.env.example` existe', existsSync('.env.example'));

  /* Un exemple incomplet est pire que pas d'exemple : on croit avoir tout
     rempli, et l'application repart en mode démonstration sans le dire. */
  const exemple = lire('.env.example');
  const lues = new Set(
    execFileSync('git', ['grep', '-ho', 'process\\.env\\.EXPO_PUBLIC_[A-Z_]*', '--', 'src'],
      { encoding: 'utf8' })
      .split('\n').filter(Boolean).map((x) => x.replace('process.env.', '')),
  );
  const manquantes = [...lues].filter((v) => !exemple.includes(v));
  verifier(`\`.env.example\` cite les ${lues.size} variables que le code lit`,
    manquantes.length === 0,
    `${manquantes.join(', ')} — on croirait avoir tout rempli, et l’application `
    + 'repasserait en mode démonstration sans le dire');

  /* Une clé SECRÈTE dans l'application serait lisible par n'importe qui :
     tout ce qui est dans le paquet part sur le téléphone. */
  const interdits = ['SERVICE_ROLE', 'ANTHROPIC_API_KEY', 'CLOUDINARY_API_SECRET'];
  const fautifs = interdits.filter((mot) => {
    const g = spawnSync('git', ['grep', '-l', mot, '--', 'src', 'App.js'], { encoding: 'utf8' });
    return g.status === 0 && g.stdout.trim();
  });
  verifier('aucune clé secrète nommée dans `src/`', fautifs.length === 0,
    `${fautifs.join(', ')} — tout ce qui est dans le paquet part sur le téléphone`);
}

console.log('\nCe qui tourne tout seul');
{
  verifier('une intégration continue existe',
    existsSync('.github/workflows/verifier.yml'),
    'sans elle, les contrôles ne tournent que si quelqu’un y pense');
  if (existsSync('.github/workflows/verifier.yml')) {
    const ci = lire('.github/workflows/verifier.yml');
    verifier('…elle lance la commande unique', /npm run verifier/.test(ci));
    verifier('…et elle construit le paquet des DEUX plateformes',
      /platform ios/.test(ci) && /platform android/.test(ci),
      'une construction qui ne passe que d’un côté se découvre trop tard');
    /* LE JOB `verifier`, FIGÉ ENTIER (2c-1, cahier §8.2, K12), comme celui
       des essais SQL plus bas : l'aperçu d'un devis a des fichiers propres
       à une plateforme (`devis-pdf.web.js`, `AfficheurPdf.web.js`), et une
       construction iOS ou Android qu'on ferait sauter (`if: false`,
       `continue-on-error`, `|| true`) cacherait celle qui ne passe pas.
       Changer ce job se DÉCIDE : le workflow ET la forme ci-dessous, dans le
       même commit. Depuis 2c-1 (§8.4), les quatre exports — iOS, Android,
       le navigateur et le paquet iOS de développement — gardent leur
       journal, et l'étape `lire-exports` LIT leur sortie : la retirer, ou
       sauter un export, rougit ici (S61). Lu comme le job des essais : sans
       commentaires, sans lignes vides, les fins de ligne rognées. */
    const lignesCi = ci.split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l !== '' && !/^\s*#/.test(l));
    const iVerifier = lignesCi.findIndex((l) => l === '  verifier:');
    const finVerifier = lignesCi.findIndex((l, i) => i > iVerifier && /^ {2}\S/.test(l));
    const jobVerifier = iVerifier < 0 ? [] : lignesCi.slice(iVerifier, finVerifier < 0 ? lignesCi.length : finVerifier);
    const JOB_VERIFIER = [
      '  verifier:',
      '    runs-on: ubuntu-latest',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '      - uses: actions/setup-node@v4',
      '        with:',
      "          node-version: '22'",
      '          cache: npm',
      '      - name: Installer les dépendances',
      '        run: npm ci',
      '      - name: Les contrôles du projet',
      '        run: npm run verifier',
      /* Chaque export garde son journal, sous `bash -o pipefail` : c'est
         sa SORTIE que `lire-exports` lit (§8.4) — un export a déjà rendu 0
         en affichant une pile d'import. */
      '      - name: Construire le paquet iOS',
      '        shell: bash',
      '        run: npx expo export --platform ios --output-dir /tmp/paquet-ios 2>&1 | tee /tmp/export-ios.log',
      '      - name: Construire le paquet Android',
      '        shell: bash',
      '        run: npx expo export --platform android --output-dir /tmp/paquet-android 2>&1 | tee /tmp/export-android.log',
      '      - name: Construire le paquet du navigateur',
      '        shell: bash',
      '        run: npx expo export --platform web --source-maps --output-dir /tmp/paquet-web 2>&1 | tee /tmp/export-web.log',
      '      - name: Construire le paquet iOS de développement',
      '        shell: bash',
      '        run: npx expo export --platform ios --dev --output-dir /tmp/paquet-ios-dev 2>&1 | tee /tmp/export-ios-dev.log',
      '      - name: Lire les paquets',
      '        run: node scripts/lire-exports.mjs --dans /tmp',
    ];
    verifier('…et le job `verifier` a EXACTEMENT sa forme figée (K12 : ni `if:`, ni `continue-on-error`, ni `|| true`)',
      lignesCi.filter((l) => l === '  verifier:').length === 1 && JSON.stringify(jobVerifier) === JSON.stringify(JOB_VERIFIER),
      (() => {
        const k = JOB_VERIFIER.findIndex((l, i) => l !== jobVerifier[i]);
        const i = k >= 0 ? k : JOB_VERIFIER.length;
        return `ligne ${i + 1} du job : attendu « ${JOB_VERIFIER[i] ?? '(fin du job)'} », reçu « ${jobVerifier[i] ?? '(fin du job)'} »`;
      })());
    /* …et `lire-exports` lit EXACTEMENT ce que le job écrit : chaque journal
       et chaque dossier de paquet nommés par une étape d'export le sont
       aussi par le script. Renommer l'un sans l'autre, et l'étape de lecture
       chercherait un journal qui n'existe pas — elle rougirait dans GitHub,
       mais ici, avant l'envoi, c'est mieux. */
    const lecteur = existsSync('scripts/lire-exports.mjs') ? lire('scripts/lire-exports.mjs') : '';
    const ecrits = JOB_VERIFIER.join('\n').match(/\/tmp\/(export-[a-z-]+\.log|paquet-[a-z-]+)/g) || [];
    const oublies = ecrits.map((x) => x.replace('/tmp/', '')).filter((x) => !lecteur.includes(`'${x}'`));
    verifier(`…et \`scripts/lire-exports.mjs\` lit les ${ecrits.length} journaux et paquets que le job écrit`,
      !!lecteur && ecrits.length === 8 && oublies.length === 0, oublies.join(', ') || 'scripts/lire-exports.mjs absent');
    /* LE PLAFOND ET LE SEUIL OÙ L'ON PRÉVIENT (décision du propriétaire du
       02/12/2026, « Garder la limite » ; étape 0 de M2) : `lire-exports` ne
       tourne que dans GitHub, après les exports — rien de cette commande ne
       tenait ses deux nombres. Ils sont écrits ICI en dur : relever le
       plafond (8 327 733 octets, relevé de 100 000 le 14/12/2026 puis le 27/12/2026) ou toucher au seuil (15 000 octets de
       marge) se DÉCIDE, dans les deux fichiers et le même commit. Et la
       ligne « ⚠ » PRÉVIENT, elle ne refuse pas : elle est un `console.log`
       sous un `if` qui compare la marge au seuil, jamais un `verifier(` ; le
       seuil n'est nommé nulle part ailleurs. */
    const lecteurSans = lecteur.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const declarations = (nom) => (lecteurSans.match(new RegExp(`\\b(?:const|let|var)\\s+${nom}\\b[^;]*;`, 'g')) || []);
    const plafond = declarations('PLAFOND_HBC_IOS');
    const seuil = declarations('SEUIL_POUR_PREVENIR');
    verifier('…et `lire-exports` a son plafond du .hbc iOS en dur, une seule fois : 8 327 733 octets (le relever est une décision du propriétaire)',
      plafond.length === 1 && plafond[0] === 'const PLAFOND_HBC_IOS = 8327733;', plafond.join(' | ') || 'aucune déclaration');
    const usages = (lecteurSans.match(/\bSEUIL_POUR_PREVENIR\b/g) || []).length;
    const iSi = lecteurSans.indexOf('if (PLAFOND_HBC_IOS - taille < SEUIL_POUR_PREVENIR) {');
    const blocSi = iSi < 0 ? '' : lecteurSans.slice(iSi, lecteurSans.indexOf('\n  }', iSi) + 4);
    verifier('…et son seuil où l’on PRÉVIENT, en dur, une seule fois : 15 000 octets de marge (décision du 02/12/2026) ; nommé à sa '
      + 'déclaration, dans une seule comparaison « marge < seuil », et dans la phrase ; la ligne « ⚠ IL RESTE MOINS DE … OCTETS : '
      + 'prévenir le propriétaire avant de continuer » est un console.log sous ce `if`, jamais un verifier( : elle ne rougit pas',
    seuil.length === 1 && seuil[0] === 'const SEUIL_POUR_PREVENIR = 15000;' && usages === 3 && iSi >= 0
      && /^if \(PLAFOND_HBC_IOS - taille < SEUIL_POUR_PREVENIR\) \{\n\s*console\.log\(`  ⚠ IL RESTE MOINS DE \$\{enOctets\(SEUIL_POUR_PREVENIR\)\} OCTETS : prévenir le propriétaire avant de continuer /.test(blocSi)
      && !/\bverifier\(|\bprocess\.exit|\bthrow\b|echecs/.test(blocSi),
    `${seuil.join(' | ') || 'aucune déclaration'} ; ${usages} usage(s) ; ${iSi < 0 ? 'pas de « if (PLAFOND_HBC_IOS - taille < SEUIL_POUR_PREVENIR) {»' : blocSi.slice(0, 200)}`);
  }
}

console.log('\nLe lecteur des paquets rougit quand il ne voit rien (2c-3a, étape 0, commit 0b)');
{
  /* POURQUOI UNE ÉPREUVE DE COMPORTEMENT, ET PAS UNE LIGNE FIGÉE. Le plafond
     du `.hbc` iOS n'est tenu que par `scripts/lire-exports.mjs`, qui ne
     tourne que dans GitHub, après les exports ; ses deux nombres sont figés
     plus haut, son CODE DE SORTIE ne l'était par rien. MESURÉ le 07/12/2026
     sur d759079 : sa dernière ligne remplacée par `process.exit(0);`, il
     écrivait ses « ✘ » et rendait 0, et `verifier-atelier` restait à 0 —
     dans GitHub, l'étape « Lire les paquets » serait passée au vert avec un
     paquet trop lourd. Figer cette ligne seule laisserait passer
     `echecs += 0` dans son aide `verifier` (la famille exacte du
     `rouges += 0` des essais SQL, commit 0a). On le FAIT DONC TOURNER sur un
     dossier temporaire VIDE : aucun des quatre journaux d'export n'y est,
     chacun doit être un échec, et le tout doit rendre 1.

     Relevé avant d'écrire ces lignes, sur l'arbre réel (70af836) : code 1,
     « ✘ 4 vérification(s) en échec : un paquet ne se lit pas comme il
     faut. », les quatre « ✘ le journal de l’export est là » (les marques des
     données de développement, lues dans les SOURCES, passent : elles ne
     dépendent pas du dossier).

     Ce qui est exigé, et pourquoi chaque morceau :
       - le code 1, exactement : 0 est le défaut gardé ; 2 voudrait dire
         « la machine » (le dossier donné n'existe pas), donc que le dossier
         n'a pas été lu ; un code vide, qu'il a été tué (le délai) ;
       - « ✘ N vérification(s) en échec », et N égal au nombre de lignes
         « ✘ » écrites par l'aide `verifier` : le compteur dit ce que l'écran
         montre ;
       - le chemin de CHACUN des journaux que le job `verifier` de GitHub
         écrit (lus dans le workflow, que la forme figée plus haut tient),
         dans CE dossier : la preuve que `--dans` est lu, et que les quatre
         exports sont cherchés ;
       - le dossier encore vide après le passage : un lecteur n'écrit rien.
     Le dossier vient de `mkdtempSync` dans le dossier temporaire de la
     machine, et il est retiré dans le `finally` — par `rmdirSync`, qui ne
     retire qu'un dossier VIDE : s'il ne l'était pas, on le dit et on le
     laisse, on n'efface rien de ce qu'on n'a pas créé. */
  const ci = existsSync('.github/workflows/verifier.yml') ? lire('.github/workflows/verifier.yml') : '';
  const journaux = [...new Set((ci.match(/\/tmp\/export-[a-z-]+\.log/g) || []).map((x) => x.replace('/tmp/', '')))];
  const dossier = mkdtempSync(path.join(tmpdir(), 'atelier-lire-exports-'));
  let r = null;
  let reste = null;
  let retire = false;
  try {
    r = spawnSync(process.execPath, [path.join('scripts', 'lire-exports.mjs'), '--dans', dossier],
      { encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 });
  } finally {
    try { reste = readdirSync(dossier); } catch { reste = null; }
    try { rmdirSync(dossier); retire = true; } catch { retire = false; }
  }
  const sortie = `${r.stdout || ''}\n${r.stderr || ''}`;
  const bilan = /^✘ (\d+) vérification\(s\) en échec/m.exec(sortie);
  const annonce = bilan ? Number(bilan[1]) : null;
  const croix = (sortie.match(/^ {2}✘ /gm) || []).length;
  const absents = journaux.filter((j) => !sortie.includes(path.join(dossier, j)));
  verifier(`\`node scripts/lire-exports.mjs --dans <dossier vide>\` rend le code 1 et « ✘ N vérification(s) en échec », N égal à ses `
    + `lignes « ✘ » (${annonce ?? '?'} annoncées, ${croix} écrites) — un paquet qu’il ne voit pas fait rougir GitHub`,
  r.status === 1 && annonce !== null && annonce >= 1 && annonce === croix,
  `code ${r.status === null ? `vide (${r.signal || r.error?.code || 'tué'})` : r.status} ; `
    + `${bilan ? bilan[0] : 'aucune ligne « ✘ N vérification(s) en échec »'} ; ${croix} ligne(s) « ✘ » — `
    + 'le code de sortie de scripts/lire-exports.mjs (sa dernière ligne, ou le compteur `echecs` de son aide `verifier`) ne dit plus '
    + 'ses échecs : l’étape « Lire les paquets » de GitHub passerait au vert avec un paquet trop lourd ou absent\n      '
    + `${sortie.trim().split('\n').slice(-4).join('\n      ')}`);
  verifier(`…et il a cherché, dans CE dossier, chacun des ${journaux.length} journaux que le job \`verifier\` écrit `
    + `(${journaux.join(', ') || 'aucun lu dans le workflow'})`,
  journaux.length === 4 && absents.length === 0,
  journaux.length === 4
    ? `non nommés dans sa sortie : ${absents.map((j) => path.join(dossier, j)).join(', ')} — \`--dans\` n’est plus lu ?`
    : `${journaux.length} journal(aux) « /tmp/export-….log » lus dans .github/workflows/verifier.yml, 4 attendus`);
  /* …ET SES SEULS ÉCHECS SONT LES QUATRE JOURNAUX ABSENTS (relecture de
     2c-3b-2, CTL-4, MESURÉ). La moitié « source » de `lire-exports` — les
     marques du code d'Opus Dev, cherchées dans les SOURCES de `src/` hors de
     leurs fichiers — ne dépend pas du dossier : elle tourne ici aussi. Une
     copie renommée de `detailsDeFabrication` dans `etapes-apercu.js`, un
     fichier publié, y ajoute un cinquième « ✘ » ; sans cette ligne, seul
     GitHub (sur les `.hbc`) la voyait. Exiger EXACTEMENT les quatre lignes
     « le journal de l’export est là » fait tourner cette moitié dans
     `npm run verifier`, sans seconde écriture. Sa limite : une copie qui ne
     porte aucune des marques, ou une chaîne coupée en morceaux, ne se voit
     que par le poids. */
  const lignesCroix = sortie.split('\n').filter((l) => /^ {2}✘ /.test(l)).map((l) => l.trim());
  verifier('…et ses SEULS « ✘ » sont les quatre « le journal de l’export est là » : aucune marque du code d’Opus Dev n’est trouvée hors '
    + 'de ses fichiers, dans les sources de src/ (la moitié « source » de lire-exports, qui ne dépend pas du dossier)',
  JSON.stringify(lignesCroix) === JSON.stringify(Array(4).fill('✘ le journal de l’export est là')),
  lignesCroix.filter((l) => l !== '✘ le journal de l’export est là').join(' | ') || `${lignesCroix.length} ligne(s) « ✘ »`);
  verifier('…et il n’a rien écrit dans le dossier, retiré ensuite (`rmdirSync`, qui ne retire qu’un dossier vide)',
    Array.isArray(reste) && reste.length === 0 && retire,
    `${Array.isArray(reste) ? `${reste.length} entrée(s) : ${reste.slice(0, 5).join(', ')}` : 'dossier illisible'} ; `
      + `${retire ? 'retiré' : `laissé en place : ${dossier}`}`);
}

console.log('\nLe plafond du .hbc iOS, éprouvé par deux faux paquets (2c-3b, étape 0, CTL-2)');
{
  /* POURQUOI. La comparaison du `.hbc` iOS à son plafond
     (`taille <= PLAFOND_HBC_IOS`, dans `scripts/lire-exports.mjs`) n'était ni
     éprouvée ni figée : remplacée par « le plafond × 2 », `npm run verifier`
     restait à 60 sur 60 (MESURÉ par la relecture de 2c-3a, CTL-2). Le
     plafond et le seuil sont figés plus haut, et le code de sortie de
     `lire-exports` est éprouvé sur un dossier vide ; il manquait la
     COMPARAISON elle-même. 2c-3b va faire grossir le paquet (la fiche, la
     confirmation, la page d'un devis validé) : c'est le moment où elle doit
     tenir.

     COMMENT. Deux faux dossiers d'export, chacun dans un dossier temporaire
     (`mkdtempSync`), avec ce que `lire-exports` cherche AVANT le plafond :
     le journal `export-ios.log` portant UNE ligne « Exported: <dossier>/paquet-ios »,
     et, dans `paquet-ios/`, `metadata.json` et UN `.hbc` sous
     `_expo/static/js/ios/`. Ce `.hbc` est un fichier CREUX (`ftruncateSync` :
     aucun octet écrit, le disque ne bouge pas), de taille exacte : le
     plafond + 1 (8 327 734) dans le premier, le plafond (8 327 733) dans le
     second. Puis `node scripts/lire-exports.mjs --dans <dossier>` sur chacun.

     CE QU'ON JUGE : la LIGNE du plafond, jamais le code de sortie. Il vaut 1
     dans les deux cas (un faux paquet n'est pas du bytecode Hermes, il n'a
     pas les textes du tampon, les autres exports manquent) ; la ligne du
     plafond s'imprime quand même, que les autres vérifications passent ou
     non. Exigé : exactement UNE ligne « … ne dépasse pas le plafond de … »
     par passage ; en « ✘ » avec 8 327 734 puis 8 327 733 pour le premier, en
     « ✔ » avec 8 327 733 deux fois pour le second (les chiffres lus sans les
     séparateurs de milliers, qui sont l'affaire de `enOctets`). Le dossier
     temporaire est retiré dans un `finally`, par son chemin rendu par
     `mkdtempSync`, et rien d'autre.

     ET LA LIGNE DOIT COMPTER (relecture de l'étape 0, CTL-4, MESURÉ) : juger
     la seule LIGNE laissait passer une comparaison qui l'écrit sans compter
     d'échec — le `verifier(…)` du plafond remplacé par un `console.error`
     qui écrit la même ligne « ✘ » : `lire-exports` rendait 0 et « ✔ Les
     quatre paquets se lisent comme il faut » sur un vrai `.hbc` de
     8 327 734 octets, et ce contrôle restait vert. D'où, pour chaque faux
     paquet : le bilan « ✘ N vérification(s) en échec » existe, N vaut le
     nombre de lignes « ✘ » écrites, le code de sortie vaut 1 ; et
     N(plafond + 1) = N(plafond) + 1 — un octet de plus, un échec COMPTÉ de
     plus, et rien d'autre. Le faux `.hbc` commence par les huit octets de
     l'en-tête Hermes (`MAGIE_HERMES` de `lire-exports`, écrite ici en toutes
     lettres) : une comparaison qui exempterait le vrai bytecode passerait
     sinon, puisqu'un faux paquet sans cet en-tête n'en est pas. */
  const PLAFOND = 8327733;
  const chiffres = (t) => [...t].filter((c) => c >= '0' && c <= '9').join('');
  const passer = (taille) => {
    const dossier = mkdtempSync(path.join(tmpdir(), 'atelier-plafond-'));
    let r = null;
    let creux = null;
    let retire = false;
    try {
      const paquet = path.join(dossier, 'paquet-ios');
      const js = path.join(paquet, '_expo', 'static', 'js', 'ios');
      mkdirSync(js, { recursive: true });
      writeFileSync(path.join(dossier, 'export-ios.log'), `Exported: ${paquet}\n`);
      writeFileSync(path.join(paquet, 'metadata.json'), '{}\n');
      const hbc = path.join(js, 'index-faux.hbc');
      const fd = openSync(hbc, 'w');
      try {
        writeSync(fd, Buffer.from([0xc6, 0x1f, 0xbc, 0x03, 0xc1, 0x03, 0x19, 0x1f]), 0, 8, 0);
        ftruncateSync(fd, taille);
      } finally { closeSync(fd); }
      creux = statSync(hbc).size;
      r = spawnSync(process.execPath, [path.join('scripts', 'lire-exports.mjs'), '--dans', dossier],
        { encoding: 'utf8', timeout: 120000, maxBuffer: 16 * 1024 * 1024 });
    } finally {
      try { rmSync(dossier, { recursive: true, force: true }); retire = !existsSync(dossier); } catch { retire = false; }
    }
    const sortie = `${(r && r.stdout) || ''}\n${(r && r.stderr) || ''}`;
    const lignes = sortie.split('\n').filter((l) => l.includes('ne dépasse pas le plafond de'));
    const bilan = /^✘ (\d+) vérification\(s\) en échec/m.exec(sortie);
    const annonce = bilan ? Number(bilan[1]) : null;
    const croix = (sortie.match(/^ {2}✘ /gm) || []).length;
    return { r, creux, retire, lignes, dossier, annonce, croix };
  };
  const juger = (o, signe, attendu) => o.lignes.length === 1 && o.lignes[0].startsWith(`  ${signe} le .hbc iOS (`)
    && chiffres(o.lignes[0]) === attendu && o.retire;
  const detail = (o) => `taille du faux .hbc : ${o.creux ?? '?'} ; code ${o.r ? o.r.status : '?'} ; `
    + `${o.lignes.length} ligne(s) du plafond : ${o.lignes.join(' | ') || 'aucune'} ; ${o.retire ? 'dossier retiré' : `laissé : ${o.dossier}`} ; `
    + `bilan : ${o.annonce ?? 'aucun'} échec(s) annoncé(s), ${o.croix} ligne(s) « ✘ » écrite(s)`;
  /* Un faux paquet COMPTE ses échecs : le bilan existe, il annonce autant
     d'échecs qu'il y a de lignes « ✘ », et le code vaut 1. */
  const compte = (o) => o.annonce !== null && o.annonce === o.croix && o.annonce > 0 && o.r && o.r.status === 1;
  const auDela = passer(PLAFOND + 1);
  verifier('un faux paquet iOS dont le .hbc fait le plafond + 1 (8 327 734 octets) donne la ligne « ✘ le .hbc iOS (8 327 734 octets) ne '
    + 'dépasse pas le plafond de 8 327 733 octets » — la comparaison de lire-exports au plafond, éprouvée (CTL-2)',
  auDela.creux === PLAFOND + 1 && juger(auDela, '✘', `${PLAFOND + 1}${PLAFOND}`), detail(auDela));
  const pile = passer(PLAFOND);
  verifier('…et un faux paquet dont le .hbc fait EXACTEMENT le plafond (8 327 733 octets) donne la même ligne en « ✔ » : le plafond est '
    + 'permis, un octet de plus ne l’est pas',
  pile.creux === PLAFOND && juger(pile, '✔', `${PLAFOND}${PLAFOND}`), detail(pile));
  verifier('…et la ligne du plafond COMPTE : pour chaque faux paquet, le bilan « ✘ N vérification(s) en échec » annonce autant d’échecs '
    + 'que de lignes « ✘ » écrites, le code vaut 1, et le plafond + 1 donne exactement UN échec de plus que le plafond (CTL-4 : une '
    + 'ligne « ✘ » écrite sans compter laissait lire-exports rendre 0 sur un paquet trop lourd)',
  compte(auDela) && compte(pile) && auDela.annonce === pile.annonce + 1,
  `plafond + 1 : ${detail(auDela)} — plafond : ${detail(pile)}`);
}

console.log('\nLes essais SQL : une liste fermée, hors de cette commande (étape 2c-E)');
{
  /* `npm run essais-sql` joue les fichiers `supabase/essais-*.sql` sur une
     grappe PostgreSQL qu'il crée ; cette commande-ci doit passer partout,
     y compris sans base. Ce qui se vérifie ICI, donc sur toutes les
     machines : qu'un essai ajouté demain n'échappe pas à la liste. C'est
     l'incident du 15-17/10 — sept fichiers d'essais cassés pendant deux
     jours, parce que rien ne les rejouait.

     La comparaison au disque est CELLE du script (`ecartsDeLaListe`), pas
     une recopie de son motif : la première version de ce contrôle ne voyait
     ni un `essai-…` au singulier, ni un `Essais-…`, ni un `….SQL`, ni un
     essai rangé dans un sous-dossier (relecture de 2c-E, C8). */
  const ecarts = ecartsDeLaListe();
  verifier('la liste fermée correspond à ce qui existe : chaque fichier qui ressemble à un essai est rangé, '
    + `chacun a son fichier, sa raison et son oracle à la version ${ORACLE}, aucun oracle n’est orphelin`,
  ecarts.length === 0, ecarts.join('\n      '));

  /* LE NOMBRE D'ENTRÉES EST FIGÉ, comme le nombre de cas de la parité
     (relecture de 2c-E, C10) : déplacer un essai dans HORS_LISTE avec
     n'importe quelle raison et effacer son oracle faisait passer le total de
     38 à 37 sans un mot. Sortir — ou ajouter — un essai se DÉCIDE : on change
     ces nombres ici, dans le même commit, en disant pourquoi. Et la seule
     entrée hors de la liste est nommée : l'outil de la famille D.
     M2 (étape 1, cahier M2 §2.6) : 33 → 34, `essais-section-54` (le logo des
     devis, l'espace privé `logos`, la présentation enregistrée) entre dans
     la liste.
     2c-3a (commit 1, cahier 2c-3a §3.7) : 34 → 35,
     `essais-section-49-instantane` (l'instantané d'un devis calculé par la
     base : la garde OP027, les filtres éprouvés par une enveloppe definer, le
     jour de Paris, les droits, les chemins de champs-instantane.json) entre
     dans la liste.
     2c-3a (commit 2, cahier 2c-3a §5.1) : les parités 1 → 2,
     `parite-cas-instantane` (la fonction `instantane_du_devis` rejouée sur
     les situations de supabase/cas-instantane.json, dont verifier-apercu,
     section J, fait tourner le miroir `faitsDuDevis`) entre dans la liste :
     41 entrées.
     2c-3b-1 (cahier 2c-3b v2, §3.10 et §3.11) : 35 → 36 essais,
     `essais-section-55` (la validation d'un devis : le numéro, la photo
     figée, le figeage et ses portes, les refus OP027 à OP033, les barrières
     éprouvées par des copies dérivées, le jour de Paris) entre dans la
     liste ; et les procédures à deux sessions 4 → 8, P1 à P4 de la
     validation (deux validations du même devis, deux devis de la même
     entreprise, une ligne écrite pendant la validation, la validation contre
     la suppression du compte), écrites dans le script avec leur oracle EN
     VALEURS : 46 entrées.
     2c-3b-1, après sa relecture (CON-1) : les procédures 8 → 9, P4 b — la
     suppression du compte d'abord, sur un devis LIÉ à une demande puis à
     une urgence, la validation ensuite : P4 ne jouait que l'autre ordre, sur
     un devis sans lien, et cet ordre-ci s'interbloquait (40P01, mesuré) tant
     que `preparer_suppression_compte()` ne prenait pas la fiche en premier.
     47 entrées.
     2c-3b-3 (cahier 2c-3b v2, §5.5) : 36 → 37 essais, `essais-section-56`
     (le document d'un devis validé : l'espace privé `devis` et ses trois
     règles, `ranger_le_document` et ses refus OP027 et OP034, `deja`,
     « Mes devis » triés par la base et leur borne, la suppression en entier
     de la décision Q2) entre dans la liste : 48 entrées.
     2c-3b-4a (étape A, plan A.4) : les parités 2 → 3,
     `parite-cas-validation` (`valider_devis`, `ranger_le_document` et
     `mes_devis_en_liste` jouées sur une suite de gestes : les refus et leurs
     phrases, « déjà », les rangs, l'ordre et les états de la liste, rangés
     dans supabase/cas-validation.json, dont verifier-devis fait tourner les
     jumeaux de démonstration) entre dans la liste : 49 entrées. Le cahier
     (§5.7) disait « 48 » : il comptait avant 2c-3b-3 (écart É-3 du plan).
     2c-5a (cahier 2c-5 v2, §4.11) : 37 → 38 essais, `essais-section-57`
     (la réponse du client à un devis validé : la fin de validité au jour de
     Paris, les bornes d'un accord, la règle des cases, `devis_suites` et
     OP035, l'écriture tardive, le rangement d'un devis, « Mes devis » en
     cases), et les procédures 9 → 10, `reponse-tardive` (deux écritures
     conditionnées sur le MÊME `note_le`, à deux sessions : la seconde
     attend, puis ne touche rien) : 51 entrées.
     2c-5b (étape 2 du plan de 2c-5b) : 38 → 39 essais, `essais-section-58`
     (« Faire une nouvelle version » : la copie exacte de deux anciens dont
     CHAQUE colonne est remplie, l'ancien jamais écrit, le jour de Paris,
     OP027 et les six détails d'OP036, la seconde garde, la vie d'une
     version, les gardes sans la RLS, le catalogue), et les procédures
     10 → 12 : `refaire-deux-fois` (deux appuis, la version qui existe rendue
     avant tout refus) et `refaire-contre-suppression` (l'ancien, puis le
     compte, supprimés PENDANT la copie : sans la seconde, les deux verrous
     de `refaire_devis` pourraient disparaître au vert) : 54 entrées. */
  const FIGES = { essais: 39, procedures: 12, parites: 3 };
  const HORS_LISTE_FIGEE = ['essais-section-49-temoin'];
  verifier(`${FIGES.essais} essais, ${FIGES.procedures} procédures à deux sessions, ${FIGES.parites} parité : `
    + `${FIGES.essais + FIGES.procedures + FIGES.parites} entrées, le nombre figé`,
  ESSAIS.length === FIGES.essais && PROCEDURES_A_DEUX.length === FIGES.procedures && PARITES.length === FIGES.parites,
  `trouvé ${ESSAIS.length} essais, ${PROCEDURES_A_DEUX.length} procédures, ${PARITES.length} parité(s) — sortir ou ajouter `
    + 'un essai se décide : mettre à jour FIGES dans scripts/verifier-atelier.mjs, et dire pourquoi dans le commit');
  const horsListe = HORS_LISTE.map((e) => e.nom).sort();
  verifier(`hors de la liste : ${HORS_LISTE_FIGEE.join(', ')}, et rien d’autre`,
    JSON.stringify(horsListe) === JSON.stringify(HORS_LISTE_FIGEE),
    `trouvé : ${horsListe.join(', ') || '(rien)'} — un essai ne sort pas de la liste sans qu’on le décide ici`);

  /* LA COMMANDE NPM, EXACTE (relecture de 2c-E, C3) : « contient le nom du
     script » laissait passer `node scripts/jouer-essais-sql.mjs || true` (un
     rouge avalé) et `… essais-section-43` (un essai sur 38). Et aucun script
     `pre`/`post` : npm les lance d'office autour de la commande. */
  const scripts = JSON.parse(lire('package.json')).scripts || {};
  verifier('`npm run essais-sql` est EXACTEMENT `node scripts/jouer-essais-sql.mjs`',
    scripts['essais-sql'] === 'node scripts/jouer-essais-sql.mjs', `reçu : ${scripts['essais-sql'] ?? '(absent)'}`);
  verifier('…sans `preessais-sql` ni `postessais-sql`', !scripts['preessais-sql'] && !scripts['postessais-sql']);
  /* Le NOM tient tout : `scripts/verifier.mjs` lance ce qui commence par
     `verifier-`. Préfixés ainsi, les essais demanderaient une base à tout
     `npm run verifier`. */
  const prefixes = Object.entries(scripts).filter(([n, c]) => n.startsWith('verifier-') && /jouer-essais-sql/.test(c)).map(([n]) => n);
  verifier('…et aucun contrôle `verifier-` ne le lance', prefixes.length === 0,
    `${prefixes.join(', ')} — \`npm run verifier\` aurait besoin d’une base, et rougirait partout ailleurs`);

  /* LES COMMANDES DES CONTRÔLES, EXACTES (relecture « contrôles » de 2c-1,
     27/11) : `scripts/verifier.mjs` lance chaque `npm run --silent
     verifier-…` et lit son CODE. Un `|| true` posé dans `package.json` sur
     `verifier-apercu` avalait ses 271 vérifications, et `npm run verifier`
     restait vert, dans GitHub aussi. Chaque contrôle est donc EXACTEMENT
     `node scripts/<son nom>.mjs` — un seul nom fait exception, écrit ici —,
     sans `pre`/`post`, et leur nombre ne descend pas sans qu'on le décide. */
  const EXCEPTIONS_DE_NOM = { 'verifier-signature': 'verifier-signature-cloudinary' };
  /* 2c-2 (30/11/2026, CT14, DÉCIDÉ) : 59 → 60, `verifier-mentions` (les
     textes de droit imprimés, comparés à leurs sources). Et il est NOMMÉ
     ci-dessous, comme `verifier-apercu` : retirer `verifier-mentions` en
     ajoutant un autre contrôle laissait le nombre à 60 et tout vert (S69). */
  const NOMBRE_DE_CONTROLES = 60;
  const controles = Object.keys(scripts).filter((n) => n.startsWith('verifier-'));
  const commandesFausses = controles.filter((n) => scripts[n] !== `node scripts/${EXCEPTIONS_DE_NOM[n] || n}.mjs`)
    .map((n) => `${n} : ${scripts[n]}`);
  verifier('chaque contrôle `verifier-…` est EXACTEMENT `node scripts/<son nom>.mjs` (une exception, écrite ici), et `verifier` aussi',
    commandesFausses.length === 0 && scripts.verifier === 'node scripts/verifier.mjs',
    `${commandesFausses.join(' | ')}${scripts.verifier === 'node scripts/verifier.mjs' ? '' : ` | verifier : ${scripts.verifier}`}`);
  const prePost = Object.keys(scripts).filter((n) => /^(pre|post)verifier/.test(n));
  verifier('…sans aucun script `pre`/`post` autour d’eux', prePost.length === 0, prePost.join(', '));
  verifier(`…au moins ${NOMBRE_DE_CONTROLES}, dont \`verifier-apercu\`, \`verifier-mentions\` et \`verifier-atelier\` — retirer un `
    + 'contrôle se décide ici',
    controles.length >= NOMBRE_DE_CONTROLES && controles.includes('verifier-apercu') && controles.includes('verifier-mentions')
      && controles.includes('verifier-atelier'),
    `${controles.length} contrôles`);

  const WORKFLOW = '.github/workflows/verifier.yml';
  if (!existsSync(WORKFLOW)) verifier(`${WORKFLOW} existe`, false);
  else {
    /* LA FORME DU JOB, FIGÉE ET COMPARÉE ENTIÈRE (relecture de 2c-E, C2, M2) :
       le premier contrôle ne cherchait que « npm run essais-sql » et
       « fetch-depth: 0 ». Sept retouches qui empêchent le job d'échouer
       passaient au vert : `|| true` sur la ligne, `continue-on-error: true`
       sur le job ou l'étape, `if: false` sur le job ou l'étape, `run: echo
       npm run essais-sql`, un seul essai nommé. C'est la règle « une forme
       figée, comparée entière » de verifier-moderation : changer ce job se
       DÉCIDE — on change le workflow ET la forme ci-dessous, dans le même
       commit, en disant pourquoi.

       Lu : les lignes de commentaire retirées (elles ne s'exécutent pas, et
       celle qui présente le job nomme la commande), les lignes vides
       retirées, les fins de ligne rognées. Rien d'autre n'est toléré : un
       commentaire en FIN de ligne, une ancre YAML, un `env:` ajouté rougissent. */
    const lignes = lire(WORKFLOW).split('\n').map((l) => l.replace(/\s+$/, '')).filter((l) => l !== '' && !/^\s*#/.test(l));
    const iJobs = lignes.findIndex((l) => l === 'jobs:');
    const PREAMBULE = [
      'name: Vérifier',
      'on:',
      '  push:',
      "    branches: ['**']",
      '  pull_request:',
    ];
    /* Le préambule entier : les déclencheurs RÉELS (tout envoi, toute branche,
       et chaque pull request), et rien d'autre — un `env: { CI: '' }` posé ici
       lèverait la règle « sous CI, le passage est complet ». */
    verifier('le workflow se déclenche à chaque envoi, sur toute branche, et à chaque pull request — rien d’autre avant `jobs:`',
      iJobs > 0 && JSON.stringify(lignes.slice(0, iJobs)) === JSON.stringify(PREAMBULE),
      `reçu :\n        ${lignes.slice(0, Math.max(iJobs, 0)).join('\n        ')}`);
    const iJob = lignes.findIndex((l) => l === '  essais-sql:');
    const nbJobs = lignes.filter((l) => l === '  essais-sql:').length;
    const finJob = lignes.findIndex((l, i) => i > iJob && /^ {2}\S/.test(l));
    const job = iJob < 0 ? [] : lignes.slice(iJob, finJob < 0 ? lignes.length : finJob);
    const JOB = [
      '  essais-sql:',
      '    runs-on: ubuntu-24.04',
      '    timeout-minutes: 25',
      '    steps:',
      '      - uses: actions/checkout@v4',
      '        with:',
      '          fetch-depth: 0',
      '      - uses: actions/setup-node@v4',
      '        with:',
      "          node-version: '22'",
      '      - name: PostgreSQL 16',
      '        run: |',
      '          if [ ! -x /usr/lib/postgresql/16/bin/initdb ]; then',
      '            sudo apt-get update',
      '            sudo apt-get install -y postgresql-16',
      '          fi',
      '          /usr/lib/postgresql/16/bin/postgres --version',
      '      - name: Les essais SQL',
      '        run: npm run essais-sql -- --sorties "$RUNNER_TEMP/sorties-essais-sql"',
      '      - name: Garder les sorties brutes si un essai a rougi',
      '        if: failure()',
      '        uses: actions/upload-artifact@v4',
      '        with:',
      '          name: sorties-essais-sql',
      '          path: ${{ runner.temp }}/sorties-essais-sql',
      '          retention-days: 7',
    ];
    verifier('GitHub les joue, dans UN job à part, `essais-sql`', nbJobs === 1, `${nbJobs} job(s) de ce nom`);
    /* Les causes, nommées une à une — la forme entière, plus bas, est ce qui
       ferme tout le reste. */
    const lignesRun = job.filter((l) => /essais-sql/.test(l) && /^\s+(- )?run:/.test(l));
    const run = '        run: npm run essais-sql -- --sorties "$RUNNER_TEMP/sorties-essais-sql"';
    verifier('…la ligne `run:` des essais, mot pour mot : ni `||`, ni `;`, ni `&&`, ni `true`, ni `echo`, ni nom d’essai',
      lignesRun.length === 1 && lignesRun[0] === run
        && !/\|\||;|&&|\btrue\b|\becho\b|essais-section|essais-suppression/.test(lignesRun[0].replace('npm run essais-sql', '')),
      `reçu : ${lignesRun.join(' / ') || '(aucune)'}`);
    verifier('…aucun `continue-on-error`, sur le job ni sur ses étapes', !job.some((l) => /continue-on-error/.test(l)),
      'un job qui ne peut plus échouer ne rougit plus jamais, même avec un essai cassé');
    const conditions = job.filter((l) => /^\s+(- )?if:/.test(l));
    const iArtefact = job.findIndex((l) => /actions\/upload-artifact/.test(l));
    verifier('…un seul `if:`, `if: failure()`, et c’est celui de l’artefact',
      conditions.length === 1 && conditions[0] === '        if: failure()' && iArtefact === job.indexOf('        if: failure()') + 1,
      `reçu : ${conditions.join(' / ') || '(aucun)'} — un \`if: false\` sur le job ou l’étape les fait SAUTER, en vert`);
    verifier('…avec l’historique entier (le rattrapage du lot T lit d0560e8)', job.includes('          fetch-depth: 0'));
    verifier('…et le job a EXACTEMENT sa forme figée (scripts/verifier-atelier.mjs)', JSON.stringify(job) === JSON.stringify(JOB),
      (() => {
        const k = JOB.findIndex((l, i) => l !== job[i]);
        const i = k >= 0 ? k : JOB.length;
        return `ligne ${i + 1} du job : attendu « ${JOB[i] ?? '(fin du job)'} », reçu « ${job[i] ?? '(fin du job)'} »`;
      })());
  }
}

console.log('\nUn contrôle qui boucle ne bloque plus tout');
{
  /* Le délai par contrôle de `scripts/verifier.mjs` (26/11/2026), et ce qui
     le rend vrai : arrêter le GROUPE, sinon le petit-enfant de `npm run`
     survit en tenant les tuyaux, et le coureur attend toujours. */
  const v = lire('scripts/verifier.mjs');
  const d = Number((v.match(/DELAI_PAR_DEFAUT_S = (\d+)/) || [])[1]);
  verifier(`chaque contrôle a un délai (${d || '?'} s)`, d > 0, 'un contrôle qui ne finit pas bloquerait tous les suivants');
  verifier('…et c’est le GROUPE qui est arrêté', /detached: true/.test(v) && /process\.kill\(-/.test(v),
    'tuer `npm` seul laisse son petit-enfant tenir les tuyaux');
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec.\n`);
  process.exit(1);
}
console.log('✔ L’atelier tient : une commande, un linter avec son cliquet, '
  + 'aucun secret qui sorte.\n');
