/**
 * LE JUGE DES ESSAIS SQL, ÉPROUVÉ SANS BASE — relecture de 2c-E (26/11/2026).
 *
 *   npm run verifier-juge-sql
 *
 * POURQUOI IL MANQUAIT
 * --------------------
 * `npm run essais-sql` (scripts/jouer-essais-sql.mjs) juge les essais de
 * `supabase/` contre leur oracle figé. Mais RIEN ne jugeait le juge : un
 * `return 1` du bilan changé en `return 0` laissait GitHub vert avec un
 * essai rouge (mesuré : « ✘ 1 essai(s) sur 1… » imprimé, code 0), et
 * `npm run verifier` restait à 56 sur 56. Les 47 sabotages du constructeur
 * avaient été joués UNE fois, dans son dossier de travail. C'est la règle de
 * CLAUDE.md « un contrôle se vérifie en cassant ce qu'il surveille »,
 * appliquée une fois et pas tenue (C4).
 *
 * CE QU'IL FAIT
 * -------------
 * Il FAIT TOURNER les fonctions pures du script — `lireSource`,
 * `normaliseur`, `analyser`, `juger`, `auditer`, `lireAttendus`,
 * `comparer`, `verdictPropre`, `gardesDeFiger`, `codeDuBilan`,
 * `ecartsDeLaListe` — sur une sortie de psql FIGÉE ci-dessous, puis sur
 * cette sortie abîmée d'une seule chose à la fois. Et il lance le VRAI script
 * cinq fois, sans base (une option inconnue, un nom sous CI, `--comme-github`
 * avec un nom, un lancement par un LIEN, une liste qui ne correspond plus).
 *
 * ET IL FIGE CE QUI DÉCIDE D'UN ROUGE (étape 0 de 2c-3a, 07/12/2026). Faire
 * tourner les fonctions pures ne suffisait pas : ce qui NOURRIT le compteur
 * `rouges` de `principal()` n'était tenu par rien. Mesuré sur `d759079` :
 * `if (pbs.length) rouges += 1;` changé en `rouges += 0;` laissait ce
 * contrôle et `verifier-atelier` à 0 — l'essai imprimait ✘, le bilan ✔, le
 * code 0 ; même chose en retirant `comparer(…)`, seul juge de dix-huit
 * essais ; et un `--verifier` de générateur muet (`if (false && …)`)
 * laissait un fichier de parité faux sans un rouge. Les sections 4 à 6 de
 * `principal()`, le corps de `jouerParite` et le bloc `--verifier` de chaque
 * générateur de `PARITES` sont donc comparés ENTIERS à leur copie figée
 * ci-dessous, comme la colle du bilan : les changer se DÉCIDE, dans le même
 * diff que la copie. Le tour de corrections de 2c-3a (08/12/2026) y ajoute
 * le corps de `jouerEssai` et la closure `moitie` de `jouerRattrapage` (ce
 * qui remplit `propres`, CTL-1), celui de `ceQuiNEstPasCommite` (S-CT6c), et
 * une règle : un générateur ne LIT aucun fichier hors de son bloc figé
 * (XGEN1).
 *
 * Il ne demande pas PostgreSQL : son nom commence par `verifier-`, il tourne
 * dans `npm run verifier`, partout. (Ce n'est PAS `verifier-essais-sql`, que
 * verifier-atelier refuse à dessein : un contrôle qui LANCERAIT les essais
 * aurait besoin d'une base.)
 */
import { spawnSync } from 'node:child_process';
import {
  copyFileSync, mkdirSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  ESSAIS, HORS_LISTE, PARITES, PROCEDURES_A_DEUX, ORACLE, DOSSIER_ATTENDUS,
  analyser, auditer, casDeLaSortie, codeDuBilan, comparer, ecartsDeLaListe, essaiVersTexte, gardesDeFiger,
  juger, lireAttendus, lireSource, normaliseur, pariteVersTexte, verdictPropre,
} from './jouer-essais-sql.mjs';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const SCRIPT = join(RACINE, 'scripts', 'jouer-essais-sql.mjs');

let echecs = 0;
const verifier = (nom, ok, detail = '') => {
  if (ok) { console.log(`  ✔ ${nom}`); return; }
  echecs += 1;
  console.error(`  ✘ ${nom}${detail ? `\n      ${detail}` : ''}`);
};

/* ==========================================================================
   LA SORTIE FIGÉE — un essai de démonstration, et ce que psql en rend
   (VERBOSITY=verbose, NULL affiché ∅, comme `jouer-essais-sql` le lance)
   ========================================================================== */
const NOM = 'essais-demo';
const ENTREE = { nom: NOM, raison: 'démonstration', annonce: { motif: /FIN — (\d+) refus attendus/ } };
/* Ses dates sont ÉCRITES (le titre, la version des conditions, le
   commentaire) : la normalisation ne doit jamais les toucher. */
const SOURCE = [
  '-- Un essai de démonstration, qui n’existe que dans verifier-juge-sql',
  '-- (relevé le 30/10/2026). Ses dates sont écrites : jamais normalisées.',
  "\\set A 'aaaa0000-0000-4000-8000-00000000aaaa'",
  "\\echo '=== 1. Le rognage du nom (lot du 30/10/2026) ==='",
  "select true as rogne_attendu_t, 'SCI du Moulin' as nom, 2 as compte, null as rien_attendu_null;",
  "\\echo '--- 2. Un nom vide est refusé (attendu : ERROR 23514)'",
  "insert into public.clients (pro_id, nom) values (:'A', '');",
  "\\echo '--- 3. La version gardée « 2026-10-15 », et la date que pose la base'",
  "select '2026-10-15' as cgu_version, now() as cree_le, :'A' as proprietaire;",
  "\\echo '=== FIN — 1 refus attendus ==='",
  '',
].join('\n');

/* `base` : l'horodatage que la base pose (now()), le jour du passage. */
const sortie = ({ base = '2026-11-26 03:25:08.074609+00', cgu = '2026-10-15' } = {}) => [
  '=== 1. Le rognage du nom (lot du 30/10/2026) ===',
  ' rogne_attendu_t |      nom      | compte | rien_attendu_null ',
  '-----------------+---------------+--------+-------------------',
  ' t               | SCI du Moulin |      2 | ∅',
  '(1 row)',
  '',
  '--- 2. Un nom vide est refusé (attendu : ERROR 23514)',
  'BEGIN',
  'psql:supabase/essais-demo.sql:7: ERROR:  23514: new row for relation "clients" violates check constraint "client_nom_check"',
  `DETAIL:  Failing row contains (3f2b8c1e-9a4d-4e2f-8b1a-2c3d4e5f6a7b, aaaa0000-0000-4000-8000-00000000aaaa, ${base}).`,
  'SCHEMA NAME:  public',
  'TABLE NAME:  clients',
  'CONSTRAINT NAME:  client_nom_check',
  'LOCATION:  ExecConstraints, execMain.c:2032',
  'ROLLBACK',
  '--- 3. La version gardée « 2026-10-15 », et la date que pose la base',
  ' cgu_version |            cree_le            |             proprietaire             ',
  '-------------+-------------------------------+--------------------------------------',
  ` ${cgu}  | ${base} | aaaa0000-0000-4000-8000-00000000aaaa`,
  '(1 row)',
  '',
  '=== FIN — 1 refus attendus ===',
  '',
].join('\n');

/* L'ORACLE FIGÉ de cette sortie, tel que `--figer` l'écrirait — écrit EN DUR :
   s'il dérive, c'est que la façon d'écrire un oracle a changé. */
const ORACLE_FIGE = [
  '# Ce que doit rendre supabase/essais-demo.sql, joué par `npm run essais-sql`',
  '# (scripts/jouer-essais-sql.mjs). ENGENDRÉ par',
  "# `npm run essais-sql -- --figer essais-demo` : ne s'écrit pas à la main. Un changement",
  '# se relit dans le diff — [sortie] est la sortie de psql, normalisée, ligne à',
  '# ligne —, puis se commite avec sa raison. Le compte d’erreurs figé ici doit',
  '# rester celui que l’essai ANNONCE quand il en annonce un.',
  `oracle: ${ORACLE}`,
  'essai: essais-demo',
  '',
  '[partie essai]',
  'erreurs: 1',
  'valeurs-jugees: 2',
  '[erreurs]',
  '| @ --- 2. Un nom vide est refusé (attendu : ERROR 23514)',
  '|   23514 new row for relation "clients" violates check constraint "client_nom_check"',
  '[valeurs]',
  '| rogne_attendu_t = t',
  '| rien_attendu_null = ∅',
  '[sortie]',
  '| === 1. Le rognage du nom (lot du 30/10/2026) ===',
  '| rogne_attendu_t | nom | compte | rien_attendu_null',
  '| ----',
  '| t | SCI du Moulin | 2 | ∅',
  '| (1 row)',
  '|',
  '| --- 2. Un nom vide est refusé (attendu : ERROR 23514)',
  '| BEGIN',
  '| ERREUR 23514 new row for relation "clients" violates check constraint "client_nom_check"',
  '| ROLLBACK',
  '| --- 3. La version gardée « 2026-10-15 », et la date que pose la base',
  '| cgu_version | cree_le | proprietaire',
  '| ----',
  '| 2026-10-15 | <horodatage> | aaaa0000-0000-4000-8000-00000000aaaa',
  '| (1 row)',
  '|',
  '| === FIN — 1 refus attendus ===',
  '',
].join('\n');

const source = lireSource(SOURCE);
const juge = (texte, jour = '2026-11-26') => analyser(texte, source, ENTREE, normaliseur(source, jour));
const run = (texte, code = 0) => ({ code, delaiDepasse: false, texte });
const attendu = lireAttendus(ORACLE_FIGE).parties.essai;
const ecarts = (texte, jour) => comparer(NOM, juge(texte, jour), attendu);
const propres = (texte, jour) => verdictPropre(ENTREE, source, run(texte), juge(texte, jour));

console.log('\nLe juge rend « juste » sur la sortie qu’il a figée');
{
  const r = juge(sortie());
  verifier('l’oracle s’écrit EXACTEMENT comme figé ici (essaiVersTexte, puis lireAttendus)',
    essaiVersTexte(NOM, r) === ORACLE_FIGE,
    'la façon d’écrire un oracle a changé : c’est un changement d’ORACLE (monter ORACLE, `--figer --oracle`)');
  verifier('lireAttendus relit sa version, son essai, son erreur, ses deux valeurs, ses 17 lignes de sortie',
    lireAttendus(ORACLE_FIGE).entete.oracle === String(ORACLE) && lireAttendus(ORACLE_FIGE).entete.essai === NOM
      && attendu.erreurs.length === 1 && attendu.erreurs[0].cas === '--- 2. Un nom vide est refusé (attendu : ERROR 23514)'
      && attendu.valeurs.length === 2 && attendu.sortie.length === 17);
  verifier('comparer ne trouve rien, et le verdict propre non plus', ecarts(sortie()).length === 0 && propres(sortie()).length === 0,
    [...ecarts(sortie()), ...propres(sortie())].join(' / '));
  verifier('l’UUID tiré au hasard devient <uuid>, celui que l’essai nomme reste',
    !r.erreurs[0].signature.includes('3f2b8c1e') && r.projection.some((l) => l.includes('aaaa0000-0000-4000-8000-00000000aaaa')));
}

console.log('\nUne seule chose abîmée à la fois — chacune rougit, par la bonne vérification');
{
  /* Une erreur de PLUS, dans le cas 3. */
  const deux = sortie().replace('--- 3. La version gardée', [
    "psql:supabase/essais-demo.sql:8: ERROR:  23505: duplicate key value violates unique constraint \"clients_pkey\"",
    'LOCATION:  _bt_check_unique, nbtinsert.c:666',
    '--- 3. La version gardée',
  ].join('\n'));
  const e = ecarts(deux);
  verifier('une erreur de plus : « 2 erreur(s) au lieu de 1 », au bon cas',
    e.some((p) => /^2 erreur\(s\) au lieu de 1\. Premier écart, dans le cas « --- 2\. Un nom vide/.test(p)), e.join(' / '));
  verifier('…et le compte que l’essai ANNONCE la refuse aussi', propres(deux).some((p) => /l’essai annonce 1 refus, il en a rendu 2/.test(p)),
    propres(deux).join(' / '));
  /* Une erreur de MOINS. */
  const zero = sortie().replace(/psql:supabase\/essais-demo\.sql:7: ERROR:[\s\S]*?LOCATION: [^\n]*\n/, '');
  verifier('une erreur de moins : « 0 erreur(s) au lieu de 1 »', ecarts(zero).some((p) => /^0 erreur\(s\) au lieu de 1/.test(p)));
  /* Une cellule jugée fausse. */
  const faux = sortie().replace(' t               | SCI du Moulin', ' f               | SCI du Moulin');
  verifier('une valeur jugée fausse : « la valeur `rogne_attendu_t` vaut « f » »',
    propres(faux).includes('la valeur `rogne_attendu_t` vaut « f »'), propres(faux).join(' / '));
  verifier('…et la valeur figée a changé', ecarts(faux).some((p) => /la valeur jugée n° 1 a changé/.test(p)));
  /* Une ligne de sortie changée (une colonne qui n'est pas un verdict). */
  const ligne = sortie().replace('| SCI du Moulin |', '| SCI du Moulon |');
  verifier('une ligne changée : « la sortie a changé, ligne 4 »',
    ecarts(ligne).some((p) => /^la sortie a changé, ligne 4 : attendu « t \| SCI du Moulin \| 2 \| ∅ », reçu « t \| SCI du Moulon/.test(p)),
    ecarts(ligne).join(' / '));
  /* Une erreur de l'OUTIL (psql), pas de l'essai. */
  const outil = sortie().replace('ROLLBACK\n', 'ROLLBACK\npsql:supabase/essais-demo.sql:8: error: no rows returned for \\gset\n');
  verifier('une erreur de l’outil : nommée comme telle', propres(outil).some((p) => /^erreur de l’outil psql, pas de l’essai : « psql: error: no rows returned for \\gset »/.test(p)),
    propres(outil).join(' / '));
  verifier('…et psql qui ne rend pas 0 est un rouge', verdictPropre(ENTREE, source, run(sortie(), 3), juge(sortie())).some((p) => /psql a rendu le code 3/.test(p)));
  /* Un espace de TÊTE dans une valeur (le défaut d'un rognage). */
  const espace = sortie()
    .replace(' rogne_attendu_t |      nom      | compte | rien_attendu_null ', ' rogne_attendu_t |      nom       | compte | rien_attendu_null ')
    .replace('-----------------+---------------+--------+-------------------', '-----------------+----------------+--------+-------------------')
    .replace(' t               | SCI du Moulin |      2 | ∅', ' t               |  SCI du Moulin |      2 | ∅');
  verifier('un espace de tête dans le contenu : rendu visible (␣SCI du Moulin), la sortie a changé',
    ecarts(espace).some((p) => /reçu « t \| ␣SCI du Moulin \| 2 \| ∅ »/.test(p)), ecarts(espace).join(' / '));
  verifier('…et une cellule jugée qui en porte un est fausse', juger('nom_attendu_sci_du_moulin', ' SCI du Moulin') === false
    && juger('nom_attendu_sci_du_moulin', 'SCI du Moulin') === true);
  /* La dernière annonce absente : l'essai s'est arrêté avant sa fin. */
  const coupe = sortie().replace('=== FIN — 1 refus attendus ===\n', '');
  verifier('l’essai coupé avant sa fin : « sa dernière annonce … n’est pas dans la sortie »',
    propres(coupe).some((p) => /sa dernière annonce .* n’est pas dans la sortie/.test(p)));
  /* L'audit des « (attendu : ERROR …) ». */
  const sansRefus = sortie().replace(/psql:supabase\/essais-demo\.sql:7: ERROR:[\s\S]*?LOCATION: [^\n]*\n/, '');
  const a = auditer(sansRefus, source);
  verifier('l’audit : un cas qui annonce une erreur et n’en montre aucune',
    a.annoncees === 1 && a.ko.some((k) => /annonce une erreur, et n’en montre aucune/.test(k)) && auditer(sortie(), source).ko.length === 0);
}

console.log('\nLes dates : celles que l’essai ÉCRIT ne bougent jamais, celles de la base seulement près du passage');
{
  /* L'invariance qui manquait (G1, C1) : un dépôt immobile ne rougit pas un
     autre jour. La base pose sa date le jour du passage, quel qu'il soit. */
  const jours = [['2026-11-26', '2026-11-26 03:25:08.074609+00'], ['2029-11-25', '2029-11-25 05:51:08.123456+00'],
    ['2023-11-27', '2023-11-27 05:51:08.123456+00'], ['2036-11-23', '2036-11-23 05:51:08.123456+00'],
    ['2028-12-31', '2029-01-01 00:00:41.000001+00'],
    /* À UN jour des dates que l'essai écrit : c'est là que la version 1 de
       l'oracle les effaçait (« 2026-10-15 », « 30/10/2026 »). */
    ['2026-10-16', '2026-10-16 09:00:00.000001+00'], ['2026-10-31', '2026-10-31 09:00:00.000001+00']];
  for (const [jour, base] of jours) {
    verifier(`le passage du ${jour} (la base pose ${base.slice(0, 16)}) rend l’oracle figé`, ecarts(sortie({ base }), jour).length === 0,
      ecarts(sortie({ base }), jour).join(' / '));
  }
  /* La contre-épreuve de C1 : la base rend la version + 1 jour. */
  const c1 = ecarts(sortie({ cgu: '2026-10-16' }));
  verifier('la version des conditions rendue d+1 (« 2026-10-16 ») : la sortie a changé',
    c1.some((p) => /attendu « 2026-10-15 \| <horodatage>.*reçu « 2026-10-16 \| <horodatage>/.test(p)), c1.join(' / '));
  /* La contre-épreuve de M1 : la base range la date du jour à la place de la version envoyée. */
  const m1 = ecarts(sortie({ cgu: '2026-11-26' }));
  verifier('la date du jour à la place de la version : <jour> au lieu de « 2026-10-15 », rouge',
    m1.some((p) => /attendu « 2026-10-15 \|.*reçu « <jour> \|/.test(p)), m1.join(' / '));
  /* Une date de la base LOIN du passage : gardée telle quelle, et `--figer` la refuse. */
  const loin = juge(sortie({ base: '2025-10-22 03:25:08.074609+00' }));
  const g = gardesDeFiger(loin, source, attendu);
  verifier('une date de la base à 400 jours du passage : `--figer` la refuse (elle changerait chaque jour)',
    g.some((p) => /« 2025-10-22 03:25:08\.074609\+00 », que l’essai n’écrit pas/.test(p)), g.join(' / '));
  verifier('…et la sortie du jour, elle, se fige', gardesDeFiger(juge(sortie()), source, attendu).length === 0,
    gardesDeFiger(juge(sortie()), source, attendu).join(' / '));
  /* Une date d'aujourd'hui sous une forme que la normalisation ne réduit pas. */
  const auj = juge(sortie().replace('BEGIN', 'BEGIN\n2026/11/26'));
  verifier('« 2026/11/26 » le jour même : `--figer` la refuse', gardesDeFiger(auj, source, attendu, { maintenant: Date.UTC(2026, 10, 26, 12) })
    .some((p) => /hier, d’aujourd’hui ou de demain \(.*2026\/11\/26/.test(p)));
}

console.log('\n`--figer` ne fige pas un essai vidé (C9)');
{
  const vide = analyser('=== essai vide ===\n', lireSource("\\echo '=== essai vide ==='\n"), { nom: NOM }, (s) => s);
  const g = gardesDeFiger(vide, lireSource("\\echo '=== essai vide ==='\n"), attendu);
  verifier('tous ses refus perdus, toutes ses valeurs, tous ses cas : trois refus',
    g.some((p) => /perdu TOUS ses refus \(1 → 0\)/.test(p)) && g.some((p) => /perdu TOUTES ses valeurs jugées \(2 → 0\)/.test(p))
      && g.some((p) => /aucun des 4 cas de l’oracle d’avant ne revient/.test(p)), g.join(' / '));
  /* Un essai qui numérote ses cas « 0. », « 1. » (l'essai 25), sans « --- » :
     ses cas sont ses lignes de texte, pas les tableaux ni les étiquettes. */
  const vingtCinq = ['0. LA DONNEE EXISTE', 'BEGIN', 'INSERT 0 1', 'est_admin | x', '----', 't | f', '(1 row)', '',
    'ERREUR 23514 refus', 'ALTER DEFAULT PRIVILEGES', '1. est_admin : admin / tiers / visiteur', 'appel', '----', 't', '(1 row)'];
  verifier('les cas d’une sortie figée sont ses lignes de texte, même sans « --- » (l’essai 25)',
    JSON.stringify(casDeLaSortie(vingtCinq)) === JSON.stringify(['0. LA DONNEE EXISTE', '1. est_admin : admin / tiers / visiteur']),
    JSON.stringify(casDeLaSortie(vingtCinq)));
  const vingtCinqVide = gardesDeFiger(vide, lireSource("\\echo '=== essai vide ==='\n"), { erreurs: [], valeurs: [], sortie: vingtCinq });
  verifier('…et vidé, il les a tous perdus', vingtCinqVide.some((p) => /aucun des 2 cas de l’oracle d’avant ne revient/.test(p)), vingtCinqVide.join(' / '));
  verifier('…sauf `--accepter-la-perte`, tapé à la main',
    gardesDeFiger(vide, lireSource("\\echo '=== essai vide ==='\n"), attendu, { accepterLaPerte: true }).length === 0);
}

console.log('\nLe code de sortie (le bilan)');
{
  const c = (o) => codeDuBilan(o).code;
  verifier('un essai rouge : 1', c({ rouges: 1, joues: 38, total: 38, ci: true }) === 1 && c({ rouges: 1, joues: 1, total: 38, ci: false }) === 1);
  verifier('tout juste, complet : 0', c({ rouges: 0, joues: 38, total: 38, ci: true }) === 0 && c({ rouges: 0, joues: 38, total: 38, ci: false }) === 0);
  verifier('sous CI, un passage PARTIEL : un rouge (C3)', c({ rouges: 0, joues: 1, total: 38, ci: true }) === 1
    && /Sous CI, le passage doit jouer les 38 entrées : il en a joué 1/.test(codeDuBilan({ rouges: 0, joues: 1, total: 38, ci: true }).phrase));
  verifier('à la main, un passage partiel : 0, et il le DIT', c({ rouges: 0, joues: 1, total: 38, ci: false }) === 0
    && /1 sur 38 joués : ce n’est PAS le passage complet/.test(codeDuBilan({ rouges: 0, joues: 1, total: 38, ci: false }).phrase));

  /* La COLLE du bilan dans `principal()`, comparée entière : c'est elle qui
     rend le code de `codeDuBilan`. Un `return 0` glissé là ne se verrait pas
     autrement sans base. */
  const texte = readFileSync(SCRIPT, 'utf8');
  const debut = texte.indexOf('  /* 8. LE BILAN.');
  const fin = texte.indexOf('\n}\n', debut);
  const colle = debut < 0 || fin < 0 ? '' : texte.slice(debut, fin).replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  const COLLE = 'const total = ESSAIS.length + PROCEDURES_A_DEUX.length + PARITES.length; const nonCommites = ceQuiNEstPasCommite(); '
    + 'if (nonCommites && nonCommites.length) { console.log(`\\n ⚠ ${nonCommites.length} fichier(s) lu(s) par les essais ne sont pas commités — GitHub jouera la version COMMITÉE :`); '
    + 'nonCommites.slice(0, 12).forEach((l) => console.log(` ${l}`)); console.log(\' Après le commit, avant l’envoi : `npm run essais-sql -- --comme-github`.\'); } '
    + 'const bilan = codeDuBilan({ rouges, joues, total, ci: !!process.env.CI }); if (bilan.code !== 0) { console.error(`\\n${bilan.phrase}`); '
    + 'console.error(` Les sorties brutes : ${sorties}\\n`); return bilan.code; } if (propreSorties) rmSync(sorties, { recursive: true, force: true }); '
    + 'console.log(`\\n${bilan.phrase}\\n`); return bilan.code;';
  verifier('la fin de `principal()` rend le code de `codeDuBilan`, et rien d’autre (forme figée)', colle === COLLE,
    `reçu : ${colle.slice(0, 300)}…`);
}

/* ==========================================================================
   CE QUI DÉCIDE D'UN ROUGE, FIGÉ — étape 0 de 2c-3a (07/12/2026 : V1, CT-2,
   CT-1, CT-6 du cahier de 2c-3a)
   ==========================================================================
   Les copies ci-dessous sont la FORME de ces lignes : les commentaires
   barre-étoile retirés, chaque ligne réduite à ses blancs simples (la
   comparaison réduit aussi les blancs entre les lignes). Une ligne changée
   ici est une DÉCISION, prise dans le même diff que le code. Ce qu'elles
   tiennent :
   - SECTIONS_4_A_6 : dans `principal()`, le texte entre les marques
     « /* 4. LES ESSAIS » et « /* 7. --figer » — les essais, le rattrapage,
     la famille D et les parités : leurs neuf `rouges += …` (dont trois dans
     les branches `--figer` ; la colle du bilan est figée plus haut) et
     chaque `comparer(…)`, seul juge des essais qui n'ont aucune valeur
     jugée ;
   - JOUER_PARITE : le corps de `jouerParite` — sans son `pb.push(…)`, une
     parité qui « ne correspond plus » était verte ;
   - GENERATEURS_FIGES : pour CHAQUE générateur de `PARITES` (la liste est
     fermée dans les deux sens), ses déclarations de `SORTIE`, `VERIFIER` et
     `texte`, et son bloc `if (VERIFIER) { … } else { … }`, jusqu'à la fin du
     fichier : c'est lui qui compare le fichier commité à ce que la base rend.
     Une parité ajoutée (le commit 2 de 2c-3a) ajoute SON générateur ici. */
const SECTIONS_4_A_6 = [
  "for (const entree of ESSAIS) {",
  "if (!veut(entree.nom)) continue;",
  "joues += 1;",
  "if (entree.procedure === 'rattrapage-lot-t') {",
  "const r = jouerRattrapage(g, entree, sorties, jour);",
  "let pbs = [...r.problemes];",
  "const a = lire(entree.nom);",
  "if (opts.figer) {",
  "const r2 = jouerRattrapage(g, entree, sorties, jour, '_bis');",
  "const pareil = MOITIES.every(([n]) => r.parties[n] && r2.parties[n] && r.parties[n].projection.join('\\n') === r2.parties[n].projection.join('\\n'));",
  "if (!pareil) pbs.push('deux passages de la procédure ne rendent pas la même sortie : rien à figer.');",
  "for (const [n] of MOITIES) {",
  "if (!r.parties[n]) continue;",
  "pbs.push(...gardesDeFiger(r.parties[n], r.source, a?.parties[n], { accepterLaPerte: opts.accepterLaPerte })",
  ".map((p) => `moitié « ${n} » : ${p}`));",
  "}",
  "if (pbs.length) refus.push([entree.nom, pbs]);",
  "else aEcrire.push([entree.nom, rattrapageVersTexte(entree.nom, r), a, r]);",
  "ligne(!pbs.length, entree.nom, s1(r.duree), pbs.length ? 'NON FIGÉ' : 'à figer', pbs);",
  "if (pbs.length) rouges += 1;",
  "continue;",
  "}",
  "if (a) {",
  "if (a.entete['notice-premier-rejeu'] !== r.notice) pbs.push(`la notice du rattrapage a changé : attendu « ${a.entete['notice-premier-rejeu']} », reçu « ${r.notice} ».`);",
  "for (const [n] of MOITIES) {",
  "if (!r.parties[n]) continue;",
  "if (!a.parties[n]) { pbs.push(`moitié « ${n} » absente de l’oracle.`); continue; }",
  "pbs.push(...comparer(entree.nom, r.parties[n], a.parties[n]).map((p) => `moitié « ${n} » : ${p}`));",
  "}",
  "}",
  "const nbc = MOITIES.map(([n]) => r.parties[n]?.cellules.length ?? 0).join(' / ');",
  "ligne(!pbs.length, entree.nom, s1(r.duree), `12 étapes · valeurs jugées ${nbc}`, pbs);",
  "if (pbs.length) rouges += 1;",
  "continue;",
  "}",
  "const source = lireSource(readFileSync(join(RACINE, `supabase/${entree.nom}.sql`), 'utf8'));",
  "const kf = verifierFichiersLus(source, entree.nom);",
  "if (kf.length) { ligne(false, entree.nom, '—', 'pas joué', kf); rouges += 1; continue; }",
  "const { run, r, propres, source: lue } = jouerEssai(g, modele, entree, sorties, jour);",
  "writeFileSync(join(sorties, `${entree.nom}.projection`), `${r.projection.join('\\n')}\\n`);",
  "const detail = `${String(r.erreurs.length).padStart(3)} erreurs attendues · ${String(r.cellules.length).padStart(3)} valeurs jugées`;",
  "if (opts.figer) {",
  "const pbs = [...propres];",
  "const bis = jouerEssai(g, modeleBis, entree, sorties, jour, '_bis');",
  "if (bis.r.projection.join('\\n') !== r.projection.join('\\n')) {",
  "const k = r.projection.findIndex((p, i) => p !== bis.r.projection[i]);",
  "pbs.push(`deux modèles construits l’un après l’autre ne rendent pas la même sortie (ligne ${k + 1} : « ${r.projection[k]} » / « ${bis.r.projection[k]} ») : rien à figer.`);",
  "}",
  "const ancien = lire(entree.nom);",
  "pbs.push(...gardesDeFiger(r, lue, ancien?.parties.essai, { accepterLaPerte: opts.accepterLaPerte }));",
  "if (pbs.length) { refus.push([entree.nom, pbs]); rouges += 1; } else aEcrire.push([entree.nom, essaiVersTexte(entree.nom, r), ancien, { parties: { essai: r } }]);",
  "ligne(!pbs.length, entree.nom, s1(run.duree), `${detail} · ${pbs.length ? 'NON FIGÉ' : 'à figer'}`, pbs);",
  "continue;",
  "}",
  "const a = lire(entree.nom);",
  "const pbs = [...propres, ...(a?.parties.essai ? comparer(entree.nom, r, a.parties.essai)",
  ": [`l’oracle ${DOSSIER_ATTENDUS}/${entree.nom}.txt n’a pas de partie « essai » : refigez-le.`])];",
  "ligne(!pbs.length, entree.nom, s1(run.duree), detail, pbs);",
  "if (pbs.length) rouges += 1;",
  "}",
  "const procedures = PROCEDURES_A_DEUX.filter((p) => veut(p.nom));",
  "if (opts.figer && procedures.length) console.log('\\n (la famille D ne se fige pas : son oracle est écrit dans le script)');",
  "if (procedures.length && !opts.figer) {",
  "const decor = `decor_${process.pid}`;",
  "g.creerBase(decor, modele);",
  "const d = g.jouer(decor, 'supabase/essais-section-49.sql', join(sorties, 'decor-famille-d.sortie'));",
  "if (d.code !== 0) {",
  "procedures.forEach((p) => ligne(false, p.nom, '—', 'pas joué', [`le décor (l’essai 49) a rendu le code ${d.code}`]));",
  "rouges += procedures.length;",
  "} else {",
  "console.log('');",
  "for (const p of procedures) {",
  "joues += 1;",
  "const r = await jouerProcedure(g, decor, p, sorties);",
  "ligne(!r.problemes.length, p.nom, s1(r.duree), p.titre, r.problemes);",
  "if (r.problemes.length) rouges += 1;",
  "}",
  "}",
  "g.supprimerBase(decor);",
  "}",
  "for (const p of PARITES) {",
  "if (!veut(p.nom)) continue;",
  "joues += 1;",
  "console.log('');",
  "const r = jouerParite(g, p, sorties);",
  "const a = lire(p.nom);",
  "const pbs = [...r.problemes];",
  "if (opts.figer) {",
  "if (pbs.length) { refus.push([p.nom, pbs]); rouges += 1; } else aEcrire.push([p.nom, pariteVersTexte(p, r.cas), a, null]);",
  "} else if (a && r.cas !== null && Number(a.entete.cas) !== r.cas) {",
  "pbs.push(`${r.cas} cas au lieu de ${a.entete.cas} : des situations ont été retirées (ou ajoutées) du générateur. Si c’est voulu : \\`npm run essais-sql -- --figer ${p.nom}\\`.`);",
  "}",
  "ligne(!pbs.length, p.nom, s1(r.duree), `${r.cas ?? '?'} cas`, pbs);",
  "if (pbs.length && !opts.figer) rouges += 1;",
  "}",
];
const JOUER_PARITE = [
  "function jouerParite(g, p, sorties) {",
  "const t0 = Date.now();",
  "const r = spawnSync(process.execPath, [join(RACINE, p.script), '--verifier'], {",
  "cwd: RACINE, env: g.env, encoding: 'utf8', timeout: DELAI_ESSAI_S * 1000, killSignal: 'SIGKILL', maxBuffer: 1 << 26,",
  "});",
  "const texte = `${r.stdout || ''}${r.stderr || ''}`;",
  "writeFileSync(join(sorties, `${p.nom}.sortie`), texte);",
  "const m = texte.match(/✔ .*\\((\\d+) cas\\)/);",
  "const pb = [];",
  "if (r.status === 1 && /ne correspond plus/.test(texte)) pb.push(`${p.fichier} ne correspond plus à ce que la base rend : relancer le générateur, relire le diff.`);",
  "else if (r.status !== 0 || !m) pb.push(`le générateur n’a pas pu se lancer (code ${r.status}) : « ${texte.trim().split('\\n').slice(-2).join(' / ').slice(0, 300)} »`);",
  "return { cas: m ? Number(m[1]) : null, problemes: pb, duree: Date.now() - t0 };",
  "}",
];
const GENERATEURS_FIGES = {
  'scripts/generer-cas-remise.mjs': {
    declarations: [
      "const SORTIE = join(RACINE, 'supabase', 'cas-remise.json');",
      "const VERIFIER = process.argv.includes('--verifier');",
      "const texte = `{\"_lisez_moi\": ${JSON.stringify(LISEZ_MOI)},\\n\"cas\": [\\n${cas.map((c) => JSON.stringify(c)).join(',\\n')}\\n]}\\n`;",
    ],
    bloc: [
      "if (VERIFIER) {",
      "let actuel = '';",
      "try { actuel = readFileSync(SORTIE, 'utf8'); } catch { }",
      "if (actuel !== texte) {",
      "console.error('✘ supabase/cas-remise.json ne correspond plus à ce que la base rend : relancez '",
      "+ '`node scripts/generer-cas-remise.mjs`, relisez le diff, et commitez-le.');",
      "process.exit(1);",
      "}",
      "console.log(`✔ supabase/cas-remise.json correspond à ce que la base rend (${cas.length} cas)`);",
      "} else {",
      "writeFileSync(SORTIE, texte);",
      "const motifs = cas.reduce((t, c) => t + c.attendu.length, 0);",
      "console.log(`${cas.length} cas écrits dans supabase/cas-remise.json (${motifs} motifs, `",
      "+ `${cas.filter((c) => c.attendu.length === 0).length} cas où rien ne manque)`);",
      "}",
    ],
  },
  /* 2c-3a (commit 2, cahier 2c-3a §5.1 ; S41) : le générateur de la seconde
     parité — ses déclarations, son bloc, ET sa conversion du jour : remplacée
     par `jourAParis`, le fichier ne changerait pas d'un octet aujourd'hui
     (les deux règles s'accordent sur les dix bords), donc seule cette forme
     figée garde la confrontation de la règle de la base à celle du
     téléphone. Et il n'importe RIEN de `src/` (un `jourAParis` importé ne
     pourrait pas s'y glisser). */
  'scripts/generer-cas-instantane.mjs': {
    declarations: [
      "const SORTIE = join(RACINE, 'supabase', 'cas-instantane.json');",
      "const VERIFIER = process.argv.includes('--verifier');",
      "const texte = `{\"_lisez_moi\": ${JSON.stringify(LISEZ_MOI)},\\n\"cas\": [\\n${cas.map((c) => JSON.stringify(c)).join(',\\n')}\\n]}\\n`;",
    ],
    bloc: [
      "if (VERIFIER) {",
      "let actuel = '';",
      "try { actuel = readFileSync(SORTIE, 'utf8'); } catch { }",
      "if (actuel !== texte) {",
      "console.error('✘ supabase/cas-instantane.json ne correspond plus à ce que la base rend : relancez '",
      "+ '`node scripts/generer-cas-instantane.mjs`, relisez le diff, et commitez-le.');",
      "process.exit(1);",
      "}",
      "console.log(`✔ supabase/cas-instantane.json correspond à ce que la base rend (${cas.length} cas)`);",
      "} else {",
      "writeFileSync(SORTIE, texte);",
      "console.log(`${cas.length} cas écrits dans supabase/cas-instantane.json`);",
      "}",
    ],
    fonctions: {
      jourParLaBase: [
        "function jourParLaBase(client, maintenant) {",
        "if (!Number.isInteger(maintenant)) throw new Error(`jourParLaBase : un instant en millisecondes entières, pas « ${maintenant} »`);",
        "const jour = client(`select to_char((to_timestamp(${maintenant} / 1000.0) at time zone 'Europe/Paris')::date, 'YYYY-MM-DD');`).trim();",
        "if (!/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(jour)) throw new Error(`jourParLaBase : la base a rendu « ${jour} »`);",
        "return { jour, annee: Number(jour.slice(0, 4)) };",
        "}",
      ],
    },
    sansSrc: true,
  },
  /* 2c-3b-4a (étape A, plan A.4) : le générateur de la troisième parité —
     ses déclarations et son bloc, comme les deux autres. Il n'importe RIEN
     de `src/` : les jumeaux ne peuvent pas s'y glisser pour se juger
     eux-mêmes. */
  'scripts/generer-cas-validation.mjs': {
    declarations: [
      "const SORTIE = join(RACINE, 'supabase', 'cas-validation.json');",
      "const VERIFIER = process.argv.includes('--verifier');",
      "const texte = `{\"_lisez_moi\": ${JSON.stringify(LISEZ_MOI)},\\n\"cas\": [\\n${cas.map((c) => JSON.stringify(c)).join(',\\n')}\\n]}\\n`;",
    ],
    bloc: [
      "if (VERIFIER) {",
      "let actuel = '';",
      "try { actuel = readFileSync(SORTIE, 'utf8'); } catch { }",
      "if (actuel !== texte) {",
      "console.error('✘ supabase/cas-validation.json ne correspond plus à ce que la base rend : relancez '",
      "+ '`node scripts/generer-cas-validation.mjs`, relisez le diff, et commitez-le.');",
      "process.exit(1);",
      "}",
      "console.log(`✔ supabase/cas-validation.json correspond à ce que la base rend (${cas.length} cas)`);",
      "} else {",
      "writeFileSync(SORTIE, texte);",
      "console.log(`${cas.length} cas écrits dans supabase/cas-validation.json`);",
      "}",
    ],
    /* L'année de Paris vient de la BASE, dans la transaction de la
       validation, et le numéro est vérifié contre elle avant d'être réduit
       à sa forme : sans ces deux fonctions, le fichier ne changerait pas
       d'un octet, et seule leur forme figée garde la vérification. */
    fonctions: {
      anneeDeParisEnSql: [
        "function anneeDeParisEnSql() {",
        "return \"extract(year from (now() at time zone 'Europe/Paris'))::int\";",
        "}",
      ],
      numeroDeLaBase: [
        "function numeroDeLaBase(n, rendu, anneeDeParis) {",
        "const attendu = `DEV-${rendu.annee}-${String(rendu.rang).padStart(Math.max(4, String(rendu.rang).length), '0')}`;",
        "if (rendu.numero !== attendu || rendu.annee !== anneeDeParis || typeof rendu.remis_le !== 'string') {",
        "throw new Error(`geste ${n} : le numéro « ${rendu.numero} » n’est pas DEV-<année de Paris>-<rang> (année de Paris : ${anneeDeParis})`);",
        "}",
        "return rendu.numero;",
        "}",
      ],
    },
    sansSrc: true,
  },
};

console.log('\nCe qui décide d’un rouge, figé (étape 0 de 2c-3a)');
{
  const forme = (t) => t.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  const fige = (lignes) => lignes.join(' ').replace(/\s+/g, ' ').trim();
  /* Le premier écart, avec ce qui l'entoure : le diff doit pouvoir se lire. */
  const ecart = (recu, attendu) => {
    if (recu === attendu) return '';
    let k = 0;
    while (k < recu.length && k < attendu.length && recu[k] === attendu[k]) k += 1;
    return `premier écart au caractère ${k} — attendu « …${attendu.slice(Math.max(0, k - 60), k + 60)}… », `
      + `reçu « …${recu.slice(Math.max(0, k - 60), k + 60)}… »`;
  };
  /* Une marque doit être là UNE fois : deux « /* 4. LES ESSAIS » rendraient
     la tranche ambiguë. */
  const unique = (texte, marque) => {
    const i = texte.indexOf(marque);
    return i >= 0 && i === texte.lastIndexOf(marque) ? i : -1;
  };
  const jouer = readFileSync(SCRIPT, 'utf8');

  const d4 = unique(jouer, '    /* 4. LES ESSAIS');
  const d7 = unique(jouer, '    /* 7. --figer');
  const sections = d4 < 0 || d7 < d4 ? '' : forme(jouer.slice(d4, d7));
  verifier('les sections 4 à 6 de `principal()` — les essais, le rattrapage, la famille D, les parités : leurs `rouges += …` '
    + 'et leurs `comparer(…)` — : forme figée', sections !== '' && sections === fige(SECTIONS_4_A_6),
  sections === '' ? 'les marques « /* 4. LES ESSAIS » et « /* 7. --figer » ne sont plus là, une fois chacune, dans cet ordre'
    : ecart(sections, fige(SECTIONS_4_A_6)));

  const dp = unique(jouer, 'function jouerParite(');
  const fp = dp < 0 ? -1 : jouer.indexOf('\n}\n', dp);
  const parite = dp < 0 || fp < 0 ? '' : forme(jouer.slice(dp, fp + 2));
  verifier('le corps de `jouerParite` — ce qui fait d’une parité un rouge — : forme figée',
    parite !== '' && parite === fige(JOUER_PARITE), parite === '' ? '`function jouerParite(` introuvable, ou là deux fois' : ecart(parite, fige(JOUER_PARITE)));

  /* Banc final de 2c-3a (S-CT6c) : la liste que `ceQuiNEstPasCommite`
     surveille — un générateur de parité modifié et pas commité doit être
     DIT avant l'envoi (`--comme-github`). Sans cette forme, la liste revenue
     au texte en dur taisait l'avertissement, et rien ne rougissait. */
  const dn = unique(jouer, 'function ceQuiNEstPasCommite(');
  const fn = dn < 0 ? -1 : jouer.indexOf('\n}\n', dn);
  const nonCommite = dn < 0 || fn < 0 ? '' : forme(jouer.slice(dn, fn + 2));
  const NON_COMMITE = [
    'function ceQuiNEstPasCommite() {',
    "const r = spawnSync('git', ['-C', RACINE, 'status', '--porcelain', '--', 'supabase', 'scripts/jouer-essais-sql.mjs',",
    "...PARITES.map((p) => p.script), 'src/lib', 'src/data', 'package.json', '.github/workflows/verifier.yml'], { encoding: 'utf8' });",
    'if (r.status !== 0) return null;',
    "return r.stdout.split('\\n').filter(Boolean);",
    '}',
  ];
  verifier('le corps de `ceQuiNEstPasCommite` — ce qu’on DIT avant l’envoi : supabase, le juge, les générateurs de PARITES, src/lib, src/data — : forme figée',
    nonCommite !== '' && nonCommite === fige(NON_COMMITE), nonCommite === '' ? '`function ceQuiNEstPasCommite(` introuvable, ou là deux fois' : ecart(nonCommite, fige(NON_COMMITE)));

  /* Tour de corrections de 2c-3a (CTL-1) : le BRANCHEMENT du verdict propre.
     Les sections 4 à 6 figent ce qui fait d'un `pbs` un rouge, mais pas ce
     qui remplit `propres` : `propres: []` à la place de
     `propres: verdictPropre(…)` dans `jouerEssai` retirait l'annonce, l'audit
     et chaque valeur `…_attendu_<v>` de TOUS les essais, et `--figer`
     écrivait alors un oracle amputé (mesuré : « erreurs 12 → 11 »,
     `anon_attendu_f = f → t`), sans qu'aucun contrôle ne rougisse. Même trou
     dans la closure `moitie` de `jouerRattrapage`. Les deux corps sont donc
     comparés ENTIERS à leur copie figée, comme `jouerParite`. */
  const JOUER_ESSAI = [
    "function jouerEssai(g, modele, entree, sorties, jour, suffixe = '') {",
    "const fichier = `supabase/${entree.nom}.sql`;",
    "const source = sourceDe(fichier);",
    "const base = `e_${process.pid}_${entree.nom.replace(/[^a-z0-9]/g, '_')}${suffixe}`;",
    "g.creerBase(base, modele);",
    "try {",
    "const run = g.jouer(base, fichier, join(sorties, `${entree.nom}${suffixe}.sortie`));",
    "const r = analyser(run.texte, source, entree, normaliseur(source, jour));",
    "return { run, r, source, propres: verdictPropre(entree, source, run, r) };",
    "} finally {",
    "g.supprimerBase(base);",
    "}",
    "}",
  ];
  const de = unique(jouer, 'function jouerEssai(');
  const fe = de < 0 ? -1 : jouer.indexOf('\n}\n', de);
  const essai = de < 0 || fe < 0 ? '' : forme(jouer.slice(de, fe + 2));
  verifier('le corps de `jouerEssai` — ce qui remplit `propres` (l’annonce, l’audit, les valeurs jugées) — : forme figée',
    essai !== '' && essai === fige(JOUER_ESSAI), essai === '' ? '`function jouerEssai(` introuvable, ou là deux fois' : ecart(essai, fige(JOUER_ESSAI)));
  const MOITIE = [
    "const moitie = (nom, valeur, arret) => {",
    "const run = pas(fichier, nom, { arret, vars: { moitie: valeur } });",
    "const r = analyser(run.texte, source, entree, norm);",
    "res.parties[nom] = r;",
    "for (const p of verdictPropre(entree, source, run, r)) if (!/code \\d/.test(p)) res.problemes.push(`moitié « ${nom} » : ${p}`);",
    "};",
  ];
  const dm = unique(jouer, '    const moitie = (nom, valeur, arret) => {');
  const fm = dm < 0 ? -1 : jouer.indexOf('\n    };\n', dm);
  const moitie = dm < 0 || fm < 0 ? '' : forme(jouer.slice(dm, fm + 7));
  verifier('la closure `moitie` de `jouerRattrapage` — son verdict propre, moitié par moitié — : forme figée',
    moitie !== '' && moitie === fige(MOITIE), moitie === '' ? '`const moitie = (nom, valeur, arret) => {` introuvable, ou là deux fois' : ecart(moitie, fige(MOITIE)));

  /* 2c-3b-1 (cahier 2c-3b v2, §7.1 : « la section du juge qui joue les
     procédures (PROCEDURES_A_DEUX, oracles dans les valeurs) figée
     ENTIÈRE ») : les outils des procédures P1 à P4 de la validation
     (`COMME_V`, `validerV`, `ligneV`, les deux phrases, la lecture de la
     réponse, l'attente du minuit de Paris) et le corps ENTIER de
     `jouerProcedure` — les procédures A, B, C de l'essai 49 comprises. Leurs
     oracles sont des valeurs écrites DANS ce code (« deja: true », les rangs 1
     et 2, la PHRASE des lignes, « aucun interblocage ») : un `pb.push(…)`
     retiré, une phrase changée ou une condition retournée rendaient une
     procédure verte sans rien éprouver, et rien ne le voyait. Changer l'une
     d'elles se DÉCIDE : le script, puis cette copie, dans le même commit.
     2c-5b (étape 2 du plan) : `refaireV`, `reponseDeVersion` et les deux
     branches `refaire-…` y entrent ; rien d'autre n'y change.
     2c-5c (E0a, 02/01/2027), CHANGÉ EN LE DISANT : `validerV` lit la paire
     (composition, gabarit) dans `rendus_acceptes()` au lieu de l'écrire ;
     rien d'autre n'y change. */
  const PROCEDURES = [
    "const COMME_V = ['begin', 'set local role authenticated', `set local request.jwt.claim.sub = '${V_A}'`];",
    "const validerV = (d) => `select public.valider_devis('${d}', public.apercu_du_devis('${d}') ->> 'empreinte', r.composition, r.gabarit) `",
    "+ 'from jsonb_to_record(public.rendus_acceptes() -> 0) as r(composition integer, gabarit integer)';",
    "const ligneV = `insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, `",
    "+ `prix_unitaire_centimes, taux_tva_centiemes, generation) values ('${V_D1}', 2000, 'poste', `",
    "+ `'Ligne écrite pendant la validation', 1000, 'u', 1000, 0, 100)`;",
    "const PHRASE_LIGNES = 'Ce devis est validé : ses lignes ne se modifient plus. Rien n’a été enregistré.';",
    "const PHRASE_DEVIS = 'Ce devis est validé : il ne se modifie plus. Rien n’a été enregistré.';",
    "const PHRASE_OP027 = 'Ce devis n’existe pas, ou il n’est pas le vôtre.';",
    "function reponseDeValidation(texte) {",
    "for (const l of texte.split('\\n')) {",
    "const t = l.trim();",
    "if (t.startsWith('{') && t.includes('\"numero\"')) {",
    "try { return JSON.parse(t); } catch {  }",
    "}",
    "}",
    "return null;",
    "}",
    "const refaireV = (d, n) => `select public.refaire_devis('${d}', '${n}')`;",
    "function reponseDeVersion(texte) {",
    "for (const l of texte.split('\\n')) {",
    "const t = l.trim();",
    "if (t.startsWith('{') && t.includes('\"existante\"')) {",
    "try { return JSON.parse(t); } catch {  }",
    "}",
    "}",
    "return null;",
    "}",
    "async function apresMinuitDeParis(q) {",
    "const reste = Number(q(`select extract(epoch from (date_trunc('day', now() at time zone 'Europe/Paris') + interval '1 day') `",
    "+ `- (now() at time zone 'Europe/Paris'))`));",
    "if (reste < 15) await new Promise((r) => setTimeout(r, (reste + 15) * 1000));",
    "}",
    "async function jouerProcedure(g, decor, p, sorties) {",
    "const base = `d_${process.pid}_${p.nom.replace(/-/g, '_')}`;",
    "const pb = [];",
    "const t0 = Date.now();",
    "g.creerBase(base, decor);",
    "try {",
    "const q = (sql) => g.requete(sql, base);",
    "const sortie = (n) => join(sorties, `${p.nom}.${n}.sortie`);",
    "let s1;",
    "let s2;",
    "const deux = async (o1, o2) => {",
    "const premiere = g.session(base, o1, sortie('session-1'));",
    "if (!(await attendreLeSommeil(g, base))) pb.push('la première session n’a jamais dormi : la procédure n’a pas eu lieu.');",
    "s2 = await g.session(base, o2, sortie('session-2'));",
    "s1 = await premiere;",
    "};",
    "if (p.nom.startsWith('concurrence')) {",
    "q(`insert into public.devis (id, pro_id, generation) values ('${D_DEVIS}', '${D_A}', 10)`);",
    "if (p.nom === 'concurrence-avec-temoin') {",
    "const t = g.jouer(base, 'supabase/essais-section-49-temoin.sql', sortie('temoin'), { arret: true, vars: { etape: 'poser' } });",
    "if (t.code !== 0 || !t.texte.includes('Le témoin est posé')) pb.push(`le témoin n’a pas pu être posé : « ${premiereErreur(t.texte)} »`);",
    "}",
    "await deux([...COMME_A, ligneSql(1, 20), 'select pg_sleep(3)', 'commit'], [...COMME_A, ligneSql(2, 21), 'commit']);",
    "for (const [n, s] of [[1, s1], [2, s2]]) {",
    "if (/40P01|deadlock detected/.test(s.texte)) pb.push(`session ${n} : « deadlock detected » (40P01) — le verrou de recalcule_devis n’est plus « for no key update ».`);",
    "else if (s.code !== 0) pb.push(`session ${n} : code ${s.code}, « ${premiereErreur(s.texte)} »`);",
    "}",
    "const [lignes, ht, nb] = q(`select (select count(*) from public.devis_lignes where devis_id = '${D_DEVIS}'), d.total_ht_centimes, `",
    "+ `(select nb_lignes from public.devis_tva where devis_id = d.id and taux_tva_centiemes = 1000) from public.devis d where d.id = '${D_DEVIS}'`).split('\\t');",
    "if (lignes !== '2') pb.push(`${lignes} ligne(s) en base au lieu de 2.`);",
    "if (ht !== '2000') pb.push(`le total HT vaut ${ht} au lieu de 2000 — une ligne enregistrée en même temps qu’une autre a été oubliée par le recalcul.`);",
    "if (nb !== '2') pb.push(`la ventilation compte ${nb} ligne(s) au lieu de 2.`);",
    "} else if (p.nom === 'requete-tardive') {",
    "q(`insert into public.devis (id, pro_id, generation) values ('${D_DEVIS}', '${D_A}', 10)`);",
    "q(`insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, `",
    "+ `taux_tva_centiemes, generation) values ('${D_LIGNE}', '${D_DEVIS}', 1, 'poste', 'Ligne', 1000, 'u', 4000, 1000, 11)`);",
    "const maj = (prix, n) => `update public.devis_lignes set prix_unitaire_centimes = ${prix}, generation = ${n} where id = '${D_LIGNE}'`;",
    "await deux([...COMME_A, maj(6000, 13), 'select pg_sleep(3)', 'commit'], [...COMME_A, maj(5000, 12), 'commit']);",
    "if (s1.code !== 0) pb.push(`la modification récente (n° 13) a échoué : « ${premiereErreur(s1.texte)} »`);",
    "if (!/OP015/.test(s2.texte)) pb.push(`la modification tardive (n° 12) n’a pas été refusée par OP015 : « ${premiereErreur(s2.texte)} »`);",
    "const prix = q(`select prix_unitaire_centimes from public.devis_lignes where id = '${D_LIGNE}'`);",
    "if (prix !== '6000') pb.push(`la base garde ${prix} au lieu de 6000 : la modification ANCIENNE a écrasé la récente.`);",
    "} else if (p.nom === 'plafond-par-demande') {",
    "q(`insert into public.devis (pro_id, quote_request_id, generation) select '${D_A}', '${D_QA}', 1 from generate_series(1, 19)`);",
    "const vingtieme = `insert into public.devis (pro_id, quote_request_id, generation) values ('${D_A}', '${D_QA}', 1)`;",
    "await deux([...COMME_A, vingtieme, 'select pg_sleep(3)', 'commit'], [...COMME_A, vingtieme, 'commit']);",
    "if (s1.code !== 0) pb.push(`le premier 20e devis a échoué : « ${premiereErreur(s1.texte)} »`);",
    "if (!/OP017/.test(s2.texte)) pb.push(`le second 20e devis n’a pas été refusé par OP017 : « ${premiereErreur(s2.texte)} »`);",
    "const n = q(`select count(*) from public.devis where quote_request_id = '${D_QA}'`);",
    "if (n !== '20') pb.push(`${n} devis liés à la demande au lieu de 20 : deux insertions simultanées ont compté chacune 19.`);",
    "} else if (p.nom.startsWith('validation-') || p.nom.startsWith('refaire-') || p.nom === 'reponse-tardive') {",
    "const sur = async (b, o1, o2) => {",
    "const qb = (sql) => g.requete(sql, b);",
    "const premiere = g.session(b, o1, sortie(`${b === base ? 'a' : 'b'}.session-1`));",
    "if (!(await attendreLeSommeil(g, b))) pb.push('la première session n’a jamais dormi : la procédure n’a pas eu lieu.');",
    "const t = Date.now();",
    "const r2 = await g.session(b, o2, sortie(`${b === base ? 'a' : 'b'}.session-2`));",
    "const d2 = Date.now() - t;",
    "const r1 = await premiere;",
    "for (const [n, x] of [[1, r1], [2, r2]]) {",
    "if (/40P01|deadlock detected/.test(x.texte)) pb.push(`session ${n} : « deadlock detected » (40P01).`);",
    "}",
    "return { r1, r2, d2, qb };",
    "};",
    "const poser = (b) => g.requete(DECOR_VALIDATION, b);",
    "poser(base);",
    "await apresMinuitDeParis(q);",
    "const motifs = q(`set request.jwt.claim.sub = '${V_A}'; select count(*) from public.motifs_refus_remise('${V_D1}')`)",
    ".split('\\n').pop();",
    "if (motifs !== '0') pb.push(`le décor des procédures a ${motifs} point(s) dans « Pour le remettre » : D1 n’est pas validable.`);",
    "if (p.nom === 'validation-meme-devis') {",
    "const { r1, r2, d2 } = await sur(base, [...COMME_V, validerV(V_D1), 'select pg_sleep(3)', 'commit'],",
    "[...COMME_V, validerV(V_D1), 'commit']);",
    "const [v1, v2] = [reponseDeValidation(r1.texte), reponseDeValidation(r2.texte)];",
    "if (r1.code !== 0 || !v1) pb.push(`la première validation a échoué : « ${premiereErreur(r1.texte)} »`);",
    "if (r2.code !== 0 || !v2) pb.push(`la seconde validation a échoué : « ${premiereErreur(r2.texte)} »`);",
    "const [numero, blocs, compteur] = q(`select (select numero from public.devis where id = '${V_D1}'), `",
    "+ `(select count(*) from public.devis_figes where devis_id = '${V_D1}'), `",
    "+ `(select coalesce(sum(dernier), 0) from public.devis_compteurs where pro_id = '${V_A}')`).split('\\t');",
    "if (v1 && v1.deja !== false) pb.push('la première validation a rendu « déjà » : elle n’a pas validé.');",
    "if (v2 && v2.deja !== true) pb.push('la seconde validation, avec la même empreinte, n’a pas rendu « déjà ».');",
    "if (v1 && v2 && (v1.numero !== numero || v2.numero !== numero)) pb.push('les deux réponses ne portent pas le numéro rangé sur le devis.');",
    "if (v1 && v2 && v1.remis_le !== v2.remis_le) pb.push('les deux réponses ne portent pas la même date de validation.');",
    "if (blocs !== '1') pb.push(`${blocs} bloc(s) figé(s) au lieu d’un.`);",
    "if (compteur !== '1') pb.push(`le compteur vaut ${compteur} au lieu de 1 : la seconde validation a consommé un numéro.`);",
    "if (d2 <= 1000) pb.push('la seconde validation n’a pas attendu la première : le devis n’est plus verrouillé.');",
    "} else if (p.nom === 'validation-deux-devis') {",
    "const { r1, r2, d2 } = await sur(base, [...COMME_V, validerV(V_D1), 'select pg_sleep(3)', 'commit'],",
    "[...COMME_V, validerV(V_D2), 'commit']);",
    "const [v1, v2] = [reponseDeValidation(r1.texte), reponseDeValidation(r2.texte)];",
    "if (r1.code !== 0 || !v1) pb.push(`la validation de D1 a échoué : « ${premiereErreur(r1.texte)} »`);",
    "if (r2.code !== 0 || !v2) pb.push(`la validation de D2 a échoué : « ${premiereErreur(r2.texte)} »`);",
    "const [rang1, rang2, n2, compteur] = q(`select (select rang from public.devis where id = '${V_D1}'), `",
    "+ `(select rang from public.devis where id = '${V_D2}'), (select numero from public.devis where id = '${V_D2}'), `",
    "+ `(select coalesce(sum(dernier), 0) from public.devis_compteurs where pro_id = '${V_A}')`).split('\\t');",
    "if (rang1 !== '1' || rang2 !== '2') pb.push(`les rangs valent ${rang1} et ${rang2} au lieu de 1 et 2.`);",
    "if (v2 && v2.numero !== n2) pb.push('la réponse de D2 ne porte pas le numéro rangé sur le devis.');",
    "if (v2 && v2.rang !== 2) pb.push(`la réponse de D2 porte le rang ${v2.rang} au lieu de 2.`);",
    "if (compteur !== '2') pb.push(`le compteur vaut ${compteur} au lieu de 2.`);",
    "if (d2 <= 1000) pb.push('la seconde validation n’a pas attendu la ligne du compteur : deux numéros ont pu se croiser.');",
    "} else if (p.nom === 'validation-contre-ligne') {",
    "const t = g.jouer(base, 'supabase/essais-section-49-temoin.sql', sortie('temoin'), { arret: true, vars: { etape: 'poser' } });",
    "if (t.code !== 0 || !t.texte.includes('Le témoin est posé')) pb.push(`le témoin n’a pas pu être posé : « ${premiereErreur(t.texte)} »`);",
    "const a = await sur(base, [...COMME_V, ligneV, 'commit'], [...COMME_V, validerV(V_D1), 'commit']);",
    "const va = reponseDeValidation(a.r2.texte);",
    "if (a.r2.code !== 0 || !va || va.deja !== false) pb.push(`a) la validation a échoué : « ${premiereErreur(a.r2.texte)} »`);",
    "if (a.r1.code === 0) pb.push('a) la ligne écrite pendant la validation a été enregistrée dans un devis validé.');",
    "else if (!a.r1.texte.includes(PHRASE_LIGNES)) {",
    "pb.push(`a) la ligne est refusée, mais pas par la garde du recalcul : « ${premiereErreur(a.r1.texte)} »`",
    "+ (a.r1.texte.includes(PHRASE_DEVIS) ? ' (la phrase du DEVIS : la garde de recalcule_devis ne tient plus)' : ''));",
    "}",
    "const [statutA, lignesA, blocsA] = q(`select (select statut from public.devis where id = '${V_D1}'), `",
    "+ `(select count(*) from public.devis_lignes where devis_id = '${V_D1}'), `",
    "+ `(select count(*) from public.devis_figes where devis_id = '${V_D1}')`).split('\\t');",
    "if (statutA !== 'remis' || lignesA !== '1' || blocsA !== '1') pb.push(`a) le devis : ${statutA}, ${lignesA} ligne(s), ${blocsA} bloc(s) au lieu de remis, 1, 1.`);",
    "const baseB = `${base}_b`;",
    "g.creerBase(baseB, decor);",
    "try {",
    "poser(baseB);",
    "const b = await sur(baseB, [...COMME_V, validerV(V_D1), 'select pg_sleep(3)', 'commit'], [...COMME_V, ligneV, 'commit']);",
    "const vb = reponseDeValidation(b.r1.texte);",
    "if (b.r1.code !== 0 || !vb || vb.deja !== false) pb.push(`b) la validation a échoué : « ${premiereErreur(b.r1.texte)} »`);",
    "if (b.r2.code === 0) pb.push('b) la ligne écrite pendant la validation a été enregistrée dans un devis validé.');",
    "else if (!b.r2.texte.includes(PHRASE_LIGNES)) pb.push(`b) la ligne est refusée, mais pas par la garde du recalcul : « ${premiereErreur(b.r2.texte)} »`);",
    "if (b.d2 <= 1000) pb.push('b) la ligne n’a pas attendu la validation.');",
    "const [statutB, lignesB] = b.qb(`select (select statut from public.devis where id = '${V_D1}'), `",
    "+ `(select count(*) from public.devis_lignes where devis_id = '${V_D1}')`).split('\\t');",
    "if (statutB !== 'remis' || lignesB !== '1') pb.push(`b) le devis : ${statutB}, ${lignesB} ligne(s) au lieu de remis, 1.`);",
    "} finally {",
    "g.supprimerBase(baseB);",
    "}",
    "} else if (p.nom === 'validation-contre-suppression') {",
    "q('create function public.essai_55_temoin_compteur() returns trigger language plpgsql as $f$ '",
    "+ 'begin perform pg_sleep(3); return new; end; $f$');",
    "q('create trigger zz_essai_55_temoin before insert on public.devis_compteurs '",
    "+ 'for each row execute function public.essai_55_temoin_compteur()');",
    "const annee = q(`select extract(year from now() at time zone 'Europe/Paris')::int`);",
    "const { r1, r2, d2 } = await sur(base, [...COMME_V, validerV(V_D1), 'commit'],",
    "[...COMME_V, 'select public.preparer_suppression_compte() is not null as suppr', 'commit']);",
    "const v1 = reponseDeValidation(r1.texte);",
    "if (r1.code !== 0 || !v1) pb.push(`la validation a échoué : « ${premiereErreur(r1.texte)} »`);",
    "else if (v1.numero !== `DEV-${annee}-0001` || v1.deja !== false) pb.push('la validation n’a pas rendu le premier numéro de l’année.');",
    "if (r2.code !== 0) pb.push(`la suppression du compte a échoué : « ${premiereErreur(r2.texte)} »`);",
    "if (d2 <= 1000) pb.push('la suppression du compte n’a pas attendu la validation.');",
    "const [devis, blocs, compteurs] = q(`select (select count(*) from public.devis where pro_id = '${V_A}'), `",
    "+ `(select count(*) from public.devis_figes where pro_id = '${V_A}'), `",
    "+ `(select count(*) from public.devis_compteurs where pro_id = '${V_A}')`).split('\\t');",
    "if (devis !== '0' || blocs !== '0' || compteurs !== '0') pb.push(`après la suppression : ${devis} devis, ${blocs} bloc(s), ${compteurs} compteur(s) au lieu de 0, 0, 0.`);",
    "} else if (p.nom === 'validation-apres-suppression') {",
    "for (const [lettre, b, lien] of [['a', base, `quote_request_id = '${V_QA}'`], ['b', `${base}_b`, `sos_request_id = '${V_SQ}'`]]) {",
    "if (b !== base) {",
    "g.creerBase(b, decor);",
    "poser(b);",
    "}",
    "try {",
    "const qb = (sql) => g.requete(sql, b);",
    "qb(`update public.devis set ${lien}, generation = generation + 1 where id = '${V_D1}'`);",
    "qb('create function public.essai_55_temoin_users() returns trigger language plpgsql as $f$ '",
    "+ 'begin perform pg_sleep(3); return old; end; $f$');",
    "qb('create trigger zz_essai_55_temoin before delete on public.users '",
    "+ 'for each row execute function public.essai_55_temoin_users()');",
    "const r = await sur(b, [...COMME_V, 'select public.preparer_suppression_compte() is not null as suppr', 'commit'],",
    "[...COMME_V, validerV(V_D1), 'commit']);",
    "if (r.r1.code !== 0) pb.push(`${lettre}) la suppression du compte a échoué : « ${premiereErreur(r.r1.texte)} »`);",
    "if (r.r2.code === 0) pb.push(`${lettre}) la validation est passée pendant la suppression du compte : « ${(reponseDeValidation(r.r2.texte) || {}).numero} »`);",
    "else if (!/OP027/.test(r.r2.texte) || !r.r2.texte.includes(PHRASE_OP027)) pb.push(`${lettre}) la validation n’a pas été refusée par OP027 : « ${premiereErreur(r.r2.texte)} »`);",
    "if (r.d2 <= 1000) pb.push(`${lettre}) la validation n’a pas attendu la suppression du compte.`);",
    "const [devis, blocs, compteurs, comptes] = qb(`select (select count(*) from public.devis where pro_id = '${V_A}'), `",
    "+ `(select count(*) from public.devis_figes where pro_id = '${V_A}'), `",
    "+ `(select count(*) from public.devis_compteurs where pro_id = '${V_A}'), `",
    "+ `(select count(*) from public.users where id = '${V_A}')`).split('\\t');",
    "if (devis !== '0' || blocs !== '0' || compteurs !== '0' || comptes !== '0') {",
    "pb.push(`${lettre}) après la suppression : ${devis} devis, ${blocs} bloc(s), ${compteurs} compteur(s), ${comptes} compte(s) au lieu de 0, 0, 0, 0.`);",
    "}",
    "} finally {",
    "if (b !== base) g.supprimerBase(b);",
    "}",
    "}",
    "} else if (p.nom === 'reponse-tardive') {",
    "const commeA = (sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${V_A}'; ${sql}; commit;`;",
    "q(commeA(validerV(V_D1)));",
    "q(`insert into storage.objects (bucket_id, name, owner, metadata) values ('devis', '${V_A}/${V_D1}.pdf', '${V_A}', `",
    "+ `jsonb_build_object('eTag', '\"0123456789abcdef0123456789abcdef\"', 'size', 123456, 'mimetype', 'application/pdf'))`);",
    "q(commeA(`select public.ranger_le_document('${V_D1}') is not null`));",
    "q(commeA(`insert into public.devis_suites (devis_id, pro_id, suite) values ('${V_D1}', '${V_A}', 'refuse')`));",
    "const noteLe = () => q(`select note_le from public.devis_suites where devis_id = '${V_D1}'`);",
    "const ecrire = (suite, n) => `update public.devis_suites set suite = '${suite}' where devis_id = '${V_D1}' and note_le = '${n}'`;",
    "const n0 = noteLe();",
    "const a = await sur(base, [...COMME_V, ecrire('a_modifier', n0), 'select pg_sleep(3)', 'commit'],",
    "[...COMME_V, ecrire('refuse', n0), 'commit']);",
    "if (a.r1.code !== 0 || !/^UPDATE 1$/m.test(a.r1.texte)) pb.push(`a) la première modification n’a pas touché la réponse : « ${premiereErreur(a.r1.texte)} »`);",
    "if (a.r2.code !== 0) pb.push(`a) la seconde modification a échoué : « ${premiereErreur(a.r2.texte)} »`);",
    "else if (!/^UPDATE 0$/m.test(a.r2.texte)) pb.push('a) la seconde modification, qui portait l’ancien `note_le`, a touché la réponse : la date n’est plus reposée à chaque écriture.');",
    "if (a.d2 <= 1000) pb.push('a) la seconde modification n’a pas attendu la première.');",
    "const [suiteA, nombreA] = q(`select (select suite from public.devis_suites where devis_id = '${V_D1}'), `",
    "+ `(select count(*) from public.devis_suites where devis_id = '${V_D1}')`).split('\\t');",
    "if (suiteA !== 'a_modifier' || nombreA !== '1') pb.push(`a) la réponse vaut ${suiteA} (${nombreA} ligne) au lieu de a_modifier (1 ligne) : l’écriture ANCIENNE a écrasé la récente.`);",
    "const n1 = noteLe();",
    "if (n1 === n0) pb.push('a) `note_le` n’a pas bougé à la modification.');",
    "const b = await sur(base, [...COMME_V, ecrire('refuse', n1), 'select pg_sleep(3)', 'commit'],",
    "[...COMME_V, `delete from public.devis_suites where devis_id = '${V_D1}' and note_le = '${n1}'`, 'commit']);",
    "if (b.r1.code !== 0 || !/^UPDATE 1$/m.test(b.r1.texte)) pb.push(`b) la modification n’a pas touché la réponse : « ${premiereErreur(b.r1.texte)} »`);",
    "if (b.r2.code !== 0) pb.push(`b) le retrait a échoué : « ${premiereErreur(b.r2.texte)} »`);",
    "else if (!/^DELETE 0$/m.test(b.r2.texte)) pb.push('b) le retrait, qui portait l’ancien `note_le`, a retiré la réponse modifiée.');",
    "if (b.d2 <= 1000) pb.push('b) le retrait n’a pas attendu la modification.');",
    "const suiteB = q(`select coalesce((select suite from public.devis_suites where devis_id = '${V_D1}'), 'aucune')`);",
    "if (suiteB !== 'refuse') pb.push(`b) la réponse vaut ${suiteB} au lieu de refuse.`);",
    "} else if (p.nom === 'refaire-deux-fois') {",
    "const commeA = (sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${V_A}'; ${sql}; commit;`;",
    "q(`update public.devis set quote_request_id = '${V_QA}', generation = generation + 1 where id = '${V_D1}'`);",
    "for (const d of [V_D1, V_D2, V_D3]) q(commeA(validerV(d)));",
    "q(commeA(`insert into public.devis (pro_id, quote_request_id, generation) select '${V_A}', '${V_QA}', 1 from generate_series(1, 18)`));",
    "const lies = q(`select count(*) from public.devis where quote_request_id = '${V_QA}'`);",
    "if (lies !== '19') pb.push(`le décor a ${lies} devis liés à la demande au lieu de 19.`);",
    "for (const [lettre, d, fin] of [['a', V_D1, 'commit'], ['b', V_D2, 'commit'], ['c', V_D3, 'rollback']]) {",
    "const [n1, n2] = [V_N1, V_N2].map((n) => n.replace('00000000f', `0000000${lettre}f`));",
    "const r = await sur(base, [...COMME_V, refaireV(d, n1), 'select pg_sleep(3)', fin], [...COMME_V, refaireV(d, n2), 'commit']);",
    "const [v1, v2] = [reponseDeVersion(r.r1.texte), reponseDeVersion(r.r2.texte)];",
    "if (r.r1.code !== 0 || !v1) pb.push(`${lettre}) la première a échoué : « ${premiereErreur(r.r1.texte)} »`);",
    "if (r.r2.code !== 0 || !v2) pb.push(`${lettre}) la seconde a échoué : « ${premiereErreur(r.r2.texte)} »`);",
    "if (r.d2 <= 1000) pb.push(`${lettre}) la seconde n’a pas attendu la première.`);",
    "if (v1 && (v1.id !== n1 || v1.existante !== false)) pb.push(`${lettre}) la première n’a pas créé la version qu’elle proposait.`);",
    "const garde = fin === 'commit' ? n1 : n2;",
    "if (v2 && (v2.id !== garde || v2.existante !== (fin === 'commit'))) {",
    "pb.push(fin === 'commit' ? `${lettre}) la seconde n’a pas rendu la version de la première.` : `${lettre}) la première annulée, la seconde n’a pas créé la sienne.`);",
    "}",
    "const [versions, lignes, id] = q(`select (select count(*) from public.devis where remplace_id = '${d}'), `",
    "+ `(select count(*) from public.devis_lignes l join public.devis v on v.id = l.devis_id where v.remplace_id = '${d}'), `",
    "+ `(select min(id::text) from public.devis where remplace_id = '${d}')`).split('\\t');",
    "if (versions !== '1' || lignes !== '1' || id !== garde) pb.push(`${lettre}) ${versions} version(s), ${lignes} ligne(s) au lieu d’une version et d’une ligne.`);",
    "}",
    "const pleine = q(`select count(*) from public.devis where quote_request_id = '${V_QA}'`);",
    "if (pleine !== '20') pb.push(`${pleine} devis liés à la demande au lieu de 20.`);",
    "} else if (p.nom === 'refaire-contre-suppression') {",
    "const commeA = (sql) => `begin; set local role authenticated; set local request.jwt.claim.sub = '${V_A}'; ${sql}; commit;`;",
    "const temoin = (b, nom, quand, table) => {",
    "g.requete(`create function public.${nom}() returns trigger language plpgsql as $f$ `",
    "+ `begin ${table === 'devis' ? 'if new.remplace_id is not null then perform pg_sleep(3); end if; return new;' : 'perform pg_sleep(3); return old;'} end; $f$`, b);",
    "g.requete(`create trigger zz_${nom} before ${quand} on public.${table} for each row execute function public.${nom}()`, b);",
    "};",
    "const suppression = 'select public.preparer_suppression_compte() is not null as suppr';",
    "const resteDuCompte = (qb) => qb(`select (select count(*) from public.devis where pro_id = '${V_A}'), `",
    "+ `(select count(*) from public.devis_lignes l where not exists (select 1 from public.devis d where d.id = l.devis_id)), `",
    "+ `(select count(*) from public.users where id = '${V_A}')`);",
    "q(commeA(validerV(V_D1)));",
    "q(commeA(validerV(V_D2)));",
    "temoin(base, 'essai_58_temoin_devis', 'insert', 'devis');",
    "const a = await sur(base, [...COMME_V, refaireV(V_D1, V_N1), 'commit'], [...COMME_V, `delete from public.devis where id = '${V_D1}'`, 'commit']);",
    "const va = reponseDeVersion(a.r1.texte);",
    "if (a.r1.code !== 0 || !va || va.id !== V_N1) pb.push(`a) la nouvelle version a échoué : « ${premiereErreur(a.r1.texte)} »`);",
    "if (a.r2.code !== 0 || !/^DELETE 1$/m.test(a.r2.texte)) pb.push(`a) l’ancien n’a pas été supprimé : « ${premiereErreur(a.r2.texte)} »`);",
    "if (a.d2 <= 1000) pb.push('a) la suppression de l’ancien n’a pas attendu la copie : l’ancien n’est plus tenu.');",
    "const [ancienA, lignesA, totalA] = q(`select (select count(*) from public.devis where id = '${V_D1}'), `",
    "+ `(select count(*) from public.devis_lignes where devis_id = '${V_N1}'), `",
    "+ `(select total_ht_centimes from public.devis where id = '${V_N1}')`).split('\\t');",
    "if (ancienA !== '0') pb.push('a) l’ancien est toujours là.');",
    "if (lignesA !== '1' || totalA !== '100000') pb.push(`a) la nouvelle version a ${lignesA} ligne(s) et un total de ${totalA} au lieu d’une ligne et 100000 : l’ancien est parti pendant la copie.`);",
    "const b = await sur(base, [...COMME_V, refaireV(V_D2, V_N2), 'commit'], [...COMME_V, suppression, 'commit']);",
    "if (b.r1.code !== 0 || !reponseDeVersion(b.r1.texte)) pb.push(`b) la nouvelle version a échoué : « ${premiereErreur(b.r1.texte)} »`);",
    "if (b.r2.code !== 0) pb.push(`b) la suppression du compte a échoué : « ${premiereErreur(b.r2.texte)} »`);",
    "if (b.d2 <= 1000) pb.push('b) la suppression du compte n’a pas attendu la copie.');",
    "if (resteDuCompte(q) !== '0\\t0\\t0') pb.push(`b) après la suppression : ${resteDuCompte(q).replace(/\\t/g, ', ')} (devis, lignes orphelines, compte) au lieu de 0, 0, 0.`);",
    "const baseC = `${base}_c`;",
    "g.creerBase(baseC, decor);",
    "try {",
    "poser(baseC);",
    "g.requete(commeA(validerV(V_D1)), baseC);",
    "temoin(baseC, 'essai_58_temoin_users', 'delete', 'users');",
    "const c = await sur(baseC, [...COMME_V, suppression, 'commit'], [...COMME_V, refaireV(V_D1, V_N1), 'commit']);",
    "if (c.r1.code !== 0) pb.push(`c) la suppression du compte a échoué : « ${premiereErreur(c.r1.texte)} »`);",
    "if (c.r2.code === 0) pb.push('c) une nouvelle version est née pendant la suppression du compte.');",
    "else if (!/OP027/.test(c.r2.texte) || !c.r2.texte.includes(PHRASE_OP027)) pb.push(`c) la nouvelle version n’a pas été refusée par OP027 : « ${premiereErreur(c.r2.texte)} »`);",
    "if (c.d2 <= 1000) pb.push('c) la nouvelle version n’a pas attendu la suppression du compte.');",
    "if (resteDuCompte(c.qb) !== '0\\t0\\t0') pb.push(`c) après la suppression : ${resteDuCompte(c.qb).replace(/\\t/g, ', ')} (devis, lignes orphelines, compte) au lieu de 0, 0, 0.`);",
    "} finally {",
    "g.supprimerBase(baseC);",
    "}",
    "} else {",
    "pb.push(`aucune branche ne joue « ${p.nom} » : la procédure n’a pas eu lieu.`);",
    "}",
    "} else {",
    "pb.push(`aucune branche ne joue « ${p.nom} » : la procédure n’a pas eu lieu.`);",
    "}",
    "} catch (e) {",
    "pb.push(`la procédure n’a pas pu se jouer : ${e.message.split('\\n')[0]}`);",
    "} finally {",
    "g.supprimerBase(base);",
    "}",
    "return { problemes: pb, duree: Date.now() - t0 };",
    "}",
  ];
  const dv = unique(jouer, 'const COMME_V = [');
  const djp = unique(jouer, 'async function jouerProcedure(');
  const fjp = djp < 0 ? -1 : jouer.indexOf('\n}\n', djp);
  const procedures = dv < 0 || djp < dv || fjp < 0 ? '' : forme(jouer.slice(dv, fjp + 2));
  verifier('les outils des procédures P1 à P4 b (2c-3b-1), R (2c-5a), V et V 2 (2c-5b), et le corps ENTIER de `jouerProcedure` — les oracles des douze procédures à deux '
    + 'sessions — : forme figée', procedures !== '' && procedures === fige(PROCEDURES),
  procedures === '' ? '« const COMME_V = [ » puis « async function jouerProcedure( » introuvables, ou là deux fois, ou dans le désordre'
    : ecart(procedures, fige(PROCEDURES)));

  /* Banc de 2c-3b-1 (AT-H1) : le NOM d'une procédure est ce qui choisit sa
     branche dans `jouerProcedure` (figée ci-dessus). Un nom changé dans
     PROCEDURES_A_DEUX, et pas dans sa branche, ne jouait plus rien : la
     procédure passait au vert sans rien éprouver, et le compte des entrées
     (`FIGES`) restait juste. Les noms sont donc figés (douze depuis 2c-5b), dans leur ordre ;
     en changer un se DÉCIDE, avec sa branche, dans le même commit. */
  const NOMS_DES_PROCEDURES = [
    'concurrence-sans-temoin', 'concurrence-avec-temoin', 'requete-tardive', 'plafond-par-demande',
    'validation-meme-devis', 'validation-deux-devis', 'validation-contre-ligne', 'validation-contre-suppression',
    /* P4 b, à la correction de 2c-3b-1 (relecture CON-1) : l'autre ordre de
       P4, sur un devis LIÉ, que P4 ne jouait pas — décidé ici, avec sa
       branche, dans le même commit. */
    'validation-apres-suppression',
    /* R, à 2c-5a (cahier 2c-5 v2, §4.11) : l'écriture tardive d'une réponse
       du client, à deux sessions — décidée ici, avec sa branche, dans le
       même commit. */
    'reponse-tardive',
    /* V et V 2, à 2c-5b (étape 2 du plan) : « Faire une nouvelle version » à
       deux sessions — deux appuis à la fois ; l'ancien, puis le compte,
       supprimés pendant la copie. Décidées ici, avec leurs branches, dans le
       même commit. */
    'refaire-deux-fois', 'refaire-contre-suppression',
  ];
  const noms = PROCEDURES_A_DEUX.map((p) => p.nom);
  verifier('`PROCEDURES_A_DEUX` porte EXACTEMENT ces douze noms, dans cet ordre — chacun choisit une branche de `jouerProcedure`',
    noms.length === NOMS_DES_PROCEDURES.length && noms.every((n, i) => n === NOMS_DES_PROCEDURES[i]),
    `reçu : ${noms.join(', ')}`);

  /* Banc de 2c-3b-1 (AT-H3) : `attendreLeSommeil` est la SEULE garantie que
     la seconde session part quand la première DORT (son `pg_sleep`, ou celui
     du témoin de l'essai 49). Rendue immédiate, P3 a) passait sans que la
     ligne ait été retenue PENDANT la validation : le croisement n'avait pas
     lieu, la validation pouvait passer la première, et la ligne était
     refusée avec la même phrase — un vert qui n'éprouvait rien. Forme figée. */
  const SOMMEIL = [
    "async function attendreLeSommeil(g, base) {",
    "const fin = Date.now() + 30000;",
    "while (Date.now() < fin) {",
    "const n = g.requete(`select count(*) from pg_stat_activity where datname = '${base}' and wait_event = 'PgSleep'`);",
    "if (Number(n) >= 1) return true;",
    "await new Promise((r) => setTimeout(r, 50));",
    "}",
    "return false;",
    "}",
  ];
  const dsom = unique(jouer, 'async function attendreLeSommeil(');
  const fsom = dsom < 0 ? -1 : jouer.indexOf('\n}\n', dsom);
  const sommeil = dsom < 0 || fsom < 0 ? '' : forme(jouer.slice(dsom, fsom + 2));
  verifier('`attendreLeSommeil` — la seconde session d’une procédure ne part que quand la première DORT — : forme figée',
    sommeil !== '' && sommeil === fige(SOMMEIL),
    sommeil === '' ? '`async function attendreLeSommeil(` introuvable, ou là deux fois' : ecart(sommeil, fige(SOMMEIL)));

  const scripts = PARITES.map((p) => p.script);
  verifier('chaque générateur de `PARITES` a sa forme figée ici, et aucune forme figée n’est orpheline (une parité ajoutée fige SON générateur)',
    scripts.length === Object.keys(GENERATEURS_FIGES).length && scripts.every((s) => Object.hasOwn(GENERATEURS_FIGES, s)),
    `PARITES : ${scripts.join(', ')} ; formes figées : ${Object.keys(GENERATEURS_FIGES).join(', ')}`);
  for (const p of PARITES) {
    const f = GENERATEURS_FIGES[p.script];
    if (!f) continue;
    let src = '';
    try { src = readFileSync(join(RACINE, p.script), 'utf8'); } catch { src = ''; }
    const sans = src.replace(/\/\*[\s\S]*?\*\//g, '');
    const decl = ['SORTIE', 'VERIFIER', 'texte'].map((n) => sans.match(new RegExp(`^const ${n} = .*$`, 'gm')) || []);
    const declarations = decl.every((m) => m.length === 1) ? fige(decl.map((m) => m[0])) : '';
    verifier(`${p.script} : ses déclarations de \`SORTIE\`, \`VERIFIER\` et \`texte\` (le fichier comparé, l’option, ce qu’on compare) : forme figée`,
      declarations !== '' && declarations === fige(f.declarations),
      declarations === '' ? 'chacune doit être déclarée UNE fois, en tête de ligne (`const NOM = …`)' : ecart(declarations, fige(f.declarations)));
    const db = unique(src, '\nif (VERIFIER) {');
    const bloc = db < 0 ? '' : forme(src.slice(db + 1));
    verifier(`${p.script} : son bloc \`if (VERIFIER) { … } else { … }\`, jusqu’à la fin du fichier — un \`--verifier\` muet laissait un fichier faux — : forme figée`,
      bloc !== '' && bloc === fige(f.bloc), bloc === '' ? '`if (VERIFIER) {` introuvable en tête de ligne, ou là deux fois' : ecart(bloc, fige(f.bloc)));
    /* 2c-3a (commit 2) : les FONCTIONS figées d'un générateur (`jourParLaBase`),
       de `function NOM(` en tête de ligne jusqu'à la première accolade
       fermante en tête de ligne. */
    for (const [nom, lignes] of Object.entries(f.fonctions || {})) {
      const df = unique(src, `\nfunction ${nom}(`);
      const ff = df < 0 ? -1 : src.indexOf('\n}\n', df + 1);
      const corps = df < 0 || ff < 0 ? '' : forme(src.slice(df + 1, ff + 2));
      verifier(`${p.script} : sa fonction \`${nom}\` : forme figée`, corps !== '' && corps === fige(lignes),
        corps === '' ? `\`function ${nom}(\` introuvable en tête de ligne, ou là deux fois` : ecart(corps, fige(lignes)));
      /* 2c-3b-4a (étape A) : une fonction figée que plus rien n'APPELLE ne
         garde rien — l'appel retiré, le générateur restait vert (mesuré sur
         `numeroDeLaBase`). Hors commentaires de ligne, son nom suivi d'une
         parenthèse doit paraître hors de sa déclaration. */
      const appels = (sans.replace(/^[ \t]*\/\/.*$/gm, '').match(new RegExp(`\\b${nom}\\(`, 'g')) || []).length;
      verifier(`${p.script} : sa fonction \`${nom}\` est APPELÉE (une fonction figée qu’on n’appelle plus ne garde rien)`,
        appels >= 2, `${appels} occurrence(s) de « ${nom}( », déclaration comprise`);
    }
    /* Banc final de 2c-3a (XGEN1) : hors de la déclaration de `SORTIE` et de
       son bloc `if (VERIFIER)` figé, le générateur ne LIT aucun fichier et ne
       nomme pas le fichier qu'il juge. Sans cette règle, deux lignes hors des
       morceaux figés — `const cas = … JSON.parse(readFileSync(SORTIE,
       'utf8')).cas` — rendaient `--verifier` muet : le texte comparé était le
       fichier lui-même, et la parité ne jugeait plus rien (mesuré sur
       bd0d294 : le générateur, la parité, `npm run verifier`, tout vert ; seule
       la forme entière de la fonction voyait encore un défaut de la base, et
       plus rien la dérive du miroir après une décision). Lu sans
       commentaires (de bloc : `sans` ; de ligne, ici). Ce n'est pas une
       preuve : un nom de fichier fabriqué par morceaux, ou un programme lancé
       qui le lit, lui échapperaient ; c'est la garde de l'oubli, pas du
       saboteur. */
    {
      const sansLignes = sans.replace(/^[ \t]*\/\/.*$/gm, '');
      const fb = sansLignes.indexOf('\nif (VERIFIER) {');
      const avant = fb < 0 ? '' : sansLignes.slice(0, fb).replace(/^const SORTIE = .*$/m, '');
      const nomFichier = (/'([^']+\.json)'\);$/.exec(f.declarations[0]) || [])[1];
      const lectures = [...avant.matchAll(/\b(?:readFileSync|readFile|createReadStream|openSync|readSync|readdirSync|opendirSync)\s*\(|\brequire\s*\(|\bimport\s*\(|\bfs\s*\.\s*promises\b|from\s+['"]node:fs\/promises['"]|\bwith\s*\{\s*type\s*:\s*['"]json['"]|(?<![.\w'|])SORTIE\b(?!\|)/g)].map((m) => m[0]);
      if (nomFichier && avant.includes(nomFichier)) lectures.push(nomFichier);
      verifier(`${p.script} ne LIT aucun fichier hors de son bloc figé, et ne nomme pas le fichier qu’il juge (la parité ne peut pas relire ce qu’elle juge)`,
        fb >= 0 && !!nomFichier && lectures.length === 0,
        fb < 0 ? '`if (VERIFIER) {` introuvable en tête de ligne' : `trouvé hors du bloc : ${lectures.join(', ') || '(nom du fichier jugé introuvable dans sa déclaration figée)'}`);
    }
    if (f.sansSrc) {
      const importeSrc = /^\s*import\b[^;]*from\s+['"][^'"]*\/src\//m.test(sans) || /\bimport\s*\(\s*['"`][^'"`]*\/src\//.test(sans)
        || /\brequire\s*\(\s*['"`][^'"`]*\/src\//.test(sans);
      verifier(`${p.script} n’importe RIEN de \`src/\` (la règle du jour vient de la base, jamais de \`jourAParis\`)`, !importeSrc,
        'un import de src/ trouvé');
    }
  }

  /* CT-6 : la plomberie ne nomme aucun générateur en dur. L'oracle d'une
     parité est exactement ce que `pariteVersTexte` écrit pour SON entrée —
     l'oracle de `cas-remise` n'a pas changé d'un octet en le vérifiant. */
  for (const p of PARITES) {
    let o = '';
    try { o = readFileSync(join(RACINE, DOSSIER_ATTENDUS, `${p.nom}.txt`), 'utf8'); } catch { o = ''; }
    const cas = Number(lireAttendus(o).entete.cas);
    verifier(`l’oracle de « ${p.nom} » s’écrit exactement comme \`pariteVersTexte\` l’écrit, en nommant SON script (${p.script})`,
      o !== '' && Number.isInteger(cas) && pariteVersTexte(p, cas) === o,
      o === '' ? 'oracle absent' : `attendu :\n${pariteVersTexte(p, cas)}`);
  }
}

console.log('\nLa liste fermée, sur un dossier temporaire (C8)');
{
  const d = mkdtempSync(join(tmpdir(), 'opus-juge-liste-'));
  try {
    mkdirSync(join(d, DOSSIER_ATTENDUS), { recursive: true });
    for (const e of [...ESSAIS, ...HORS_LISTE]) writeFileSync(join(d, 'supabase', `${e.nom}.sql`), '\n');
    for (const n of [...ESSAIS.map((e) => e.nom), ...PARITES.map((p) => p.nom)]) writeFileSync(join(d, DOSSIER_ATTENDUS, `${n}.txt`), `oracle: ${ORACLE}\n`);
    for (const f of ['schema.sql', 'local-prelude.sql', 'seed.sql']) writeFileSync(join(d, 'supabase', f), '\n');
    verifier('la liste du dépôt, recopiée : aucun écart', ecartsDeLaListe(d).length === 0, ecartsDeLaListe(d).join(' / '));
    const essaye = (rel, motif) => {
      mkdirSync(dirname(join(d, 'supabase', rel)), { recursive: true });
      writeFileSync(join(d, 'supabase', rel), "\\echo '=== 1. un cas qui casse'\nselect 1/0;\n");
      const e = ecartsDeLaListe(d);
      rmSync(join(d, 'supabase', rel));
      return e.length === 1 && motif.test(e[0]);
    };
    verifier('un essai rangé nulle part', essaye('essais-section-99.sql', /essais-section-99\.sql n’est dans aucune liste/));
    verifier('…au singulier (essai-…)', essaye('essai-section-52.sql', /essai-section-52\.sql ressemble à un essai, mais il ne sera JAMAIS joué/));
    verifier('…dans un sous-dossier', essaye('essais/essais-section-53.sql', /essais\/essais-section-53\.sql ressemble à un essai/));
    verifier('…avec une majuscule', essaye('Essais-section-54.sql', /Essais-section-54\.sql ressemble à un essai/));
    verifier('…avec l’extension en majuscules', essaye('essais-section-55.SQL', /essais-section-55\.SQL ressemble à un essai/));
    rmSync(join(d, DOSSIER_ATTENDUS, `${ESSAIS[0].nom}.txt`));
    verifier('un oracle qui manque', ecartsDeLaListe(d).some((e) => new RegExp(`« ${ESSAIS[0].nom} » n’a pas d’oracle`).test(e)));
  } finally {
    rmSync(d, { recursive: true, force: true });
  }
}

console.log('\nLe VRAI script, lancé sans base');
{
  const lancer = (args, { env = {}, cwd = RACINE, script = SCRIPT } = {}) => {
    const base = Object.fromEntries(Object.entries(process.env).filter(([k]) => k !== 'CI'));
    const r = spawnSync(process.execPath, [script, ...args], { cwd, env: { ...base, ...env }, encoding: 'utf8', timeout: 60000 });
    return { code: r.status, texte: `${r.stdout || ''}${r.stderr || ''}` };
  };
  /* Le code d'une option inconnue, jusqu'au `process.exit` : la promesse de
     `principal()` est bien rendue au processus. */
  const bidon = lancer(['--option-bidon']);
  verifier('une option inconnue : code 2', bidon.code === 2 && /Option inconnue : --option-bidon/.test(bidon.texte), `code ${bidon.code} : ${bidon.texte.trim().slice(0, 200)}`);
  const ci = lancer(['essais-section-25'], { env: { CI: 'true' } });
  verifier('sous CI, un nom d’essai : refusé, code 2 (C3)', ci.code === 2 && /Sous CI, le passage est COMPLET/.test(ci.texte), `code ${ci.code} : ${ci.texte.trim().slice(0, 200)}`);
  const cg = lancer(['--comme-github', 'essais-section-25']);
  verifier('`--comme-github` avec un nom : refusé, code 2 (il pose CI=true)', cg.code === 2 && /rejoue le passage COMPLET/.test(cg.texte), `code ${cg.code}`);
  /* m1 : par un chemin qui passe par un LIEN, le script tournait… à vide. */
  const t = mkdtempSync(join(tmpdir(), 'opus-juge-lien-'));
  try {
    symlinkSync(RACINE, join(t, 'lien'));
    const lien = lancer(['--option-bidon'], { cwd: '/', script: join(t, 'lien', 'scripts', 'jouer-essais-sql.mjs') });
    verifier('lancé par un chemin qui passe par un lien, il TOURNE (code 2 sur une option inconnue, et non 0 en silence)',
      lien.code === 2 && /Option inconnue/.test(lien.texte), `code ${lien.code} : « ${lien.texte.trim().slice(0, 120)} »`);
  } finally {
    rmSync(t, { recursive: true, force: true });
  }
  /* Une liste qui ne correspond plus, dans une COPIE du script : le code 1
     arrive avant toute base. */
  const c = mkdtempSync(join(tmpdir(), 'opus-juge-copie-'));
  try {
    mkdirSync(join(c, 'scripts'));
    mkdirSync(join(c, DOSSIER_ATTENDUS), { recursive: true });
    copyFileSync(SCRIPT, join(c, 'scripts', 'jouer-essais-sql.mjs'));
    for (const e of [...ESSAIS, ...HORS_LISTE]) writeFileSync(join(c, 'supabase', `${e.nom}.sql`), '\n');
    for (const n of [...ESSAIS.map((e) => e.nom), ...PARITES.map((p) => p.nom)]) writeFileSync(join(c, DOSSIER_ATTENDUS, `${n}.txt`), `oracle: ${ORACLE}\n`);
    writeFileSync(join(c, 'supabase', 'essai-section-52.sql'), "select 1/0;\n");
    const l = lancer([], { cwd: c, script: join(c, 'scripts', 'jouer-essais-sql.mjs') });
    verifier('une liste qui ne correspond plus : code 1, avant toute base', l.code === 1 && /La liste fermée ne correspond pas/.test(l.texte),
      `code ${l.code} : ${l.texte.trim().slice(0, 200)}`);
  } finally {
    rmSync(c, { recursive: true, force: true });
  }
  /* Importé, le module ne fait RIEN (verifier-atelier et ce contrôle-ci l'importent). */
  const imp = spawnSync(process.execPath, ['-e', `import(${JSON.stringify(SCRIPT)}).then(() => console.log('importé'))`], { encoding: 'utf8', timeout: 30000 });
  verifier('importé, il ne lance rien', imp.status === 0 && imp.stdout.trim() === 'importé', `${imp.stdout}${imp.stderr}`.trim().slice(0, 200));
}

console.log('');
if (echecs) {
  console.error(`✘ ${echecs} vérification(s) en échec : le juge des essais SQL ne juge plus ce qu’il annonce.\n`);
  process.exit(1);
}
console.log('✔ Le juge des essais SQL tient : il rougit sur chaque défaut qu’on lui montre, et son code de sortie aussi.\n');
