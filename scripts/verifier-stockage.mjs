#!/usr/bin/env node
/**
 * Le stockage et le badge suspendu — lot S-a (25/10/2026).
 *
 *   npm run verifier-stockage
 *
 * POURQUOI CE CONTRÔLE EXISTE
 * ---------------------------
 * Deux règles GÉNÉRALES de la section 13 (« remplacement de mes fichiers »,
 * « suppression de mes fichiers ») s'appliquaient à TOUS les espaces de
 * stockage, sans filtre : l'expéditeur d'une pièce jointe pouvait la retirer
 * ou la remplacer, un artisan vérifié pouvait remplacer son Kbis validé sous
 * le même nom, et le DÉPLACER vers un espace public (le « move » de
 * storage-api est un UPDATE). Des règles RLS s'additionnent : une absence de
 * règle « à soi » ne ferme rien si une règle plus large existe déjà.
 *
 * Ce qu'il refuse :
 *   A. toute politique de storage.objects sans filtre d'espace (bucket_id = …
 *      ou bucket_id in (…)) au premier niveau de sa condition, pour TOUS les
 *      verbes ; une politique sans « for … » (FOR ALL : quatre portes) ; une
 *      politique UPDATE qui ouvre un espace, ou DELETE hors des trois espaces
 *      publics et de `devis` (l'exception de la décision Q2, 2c-3b-3) ; un
 *      `or` au premier niveau ;
 *   B. dans src/ : `upsert: true`, un en-tête `x-upsert`, une méthode du
 *      stockage hors de la liste permise, et — le chemin HTTP DIRECT du
 *      téléphone, que les appels du client Supabase ne montrent pas — toute
 *      adresse `/storage/v1/object` appelée autrement qu'en POST, ou vers
 *      `move` / `copy` ;
 *   B bis (2c-4b). dans TOUT src/, lu par l'arbre syntaxique :
 *      `/storage/v1/object` hors de ses deux places de `storage.js`,
 *      `object/authenticated`, un en-tête dans les options d'un
 *      `downloadFileAsync` ; et la liste FERMÉE des appels à
 *      `adresseTemporaire` (le document d'un devis et une pièce, d'une
 *      minute, une fois chacun) ; `list` permis par DEUX permissions
 *      nommées, chacune une fois (`relireLeDocumentSupabase` sur `devis`,
 *      `lireUnePieceSupabase` sur `documents`) ;
 *   C. un espace créé dans schema.sql que la fonction Edge `compte` ne vide
 *      pas ;
 *   C bis. (étape 0 de M2) un espace PRIVÉ (`public = false`, posé par
 *      l'`insert` ou par un `update` de storage.buckets) qui n'est pas dans
 *      `ESPACES_PRIVES` de `src/lib/storage.js`, ou un nom de cette liste qui
 *      n'est pas un espace privé ; un espace PUBLIC hors d'`ESPACES_PUBLICS`
 *      (ce contrôle), ou l'inverse — ouvrir un espace au public se décide ;
 *   D. le badge suspendu : la règle de l'écran (`src/lib/verification.js`)
 *      tourne sur les MÊMES cas que `supabase/essais-section-51a.sql`, et la
 *      base tient les cinq points de la décision D4 ;
 *   E. la phrase du 409 (« ce fichier existe déjà ») vit AVANT la branche du
 *      23505 dans `erreurs.js` : la fonction est APPELÉE, pas lue ;
 *   A bis. (M2, l'espace `logos`) exactement deux politiques nomment `logos`,
 *      l'envoi et la lecture, `to authenticated`, par `mes_entreprises()` ;
 *      l'envoi exige la FORME du nom (`<uuid>/logo-<13 chiffres>.png|jpg`,
 *      critique BS1), la même que `emetteur_logo_chemin_check` ;
 *   A ter. (2c-3b-3, l'espace `devis`) exactement trois politiques nomment
 *      `devis` : l'envoi, la lecture et la suppression, `to authenticated`,
 *      par `mes_entreprises()`, chacune avec ses termes EXACTS ; l'envoi
 *      exige la forme `<uuid>/<uuid>.pdf` ET un devis VALIDÉ de ce nom, le
 *      nom que `ranger_le_document` et `devis_fige_document_check` attendent ;
 *   F. (M2) LE MÉNAGE DE COMPTE, FAIT TOURNER : la vraie fonction Edge
 *      `compte`, transpilée et lancée dans un processus à part avec un faux
 *      client Supabase et un faux `Deno` (le modèle de `verifier-tva
 *      --banc`). Elle vide `logos`, descend les sous-dossiers, DIT une liste
 *      refusée (jamais `retires: 0` seul) et un dossier de 1 000 entrées,
 *      et l'écrit dans ses journaux (critique BS2). La partie « D » du
 *      cahier M2 porte ici la lettre F : D existait déjà (le badge).
 *
 * LIMITE, et elle est écrite : A et D-base lisent du TEXTE. La preuve de
 * sécurité reste l'essai SQL, qui interroge pg_policies sur une base rejouée
 * (`essais-section-51a.sql`, cas B12 et B13).
 */
import { readFileSync, readdirSync, statSync, mkdtempSync, writeFileSync, rmSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';

/* `resolve` et `pathToFileURL` (relecture « écran », E13) : avec un chemin
   RELATIF en argument, `import()` le lisait par rapport au script, et le
   contrôle PLANTAIT au lieu de vérifier. Les options (`--banc-compte`) ne
   sont pas des chemins. */
const ICI = fileURLToPath(import.meta.url);
const RACINE = resolve(process.argv.slice(2).find((a) => !a.startsWith('--')) || process.cwd());
const importer = (f) => import(pathToFileURL(join(RACINE, f)).href);
const lire = (f) => readFileSync(join(RACINE, f), 'utf8');
const ESPACES_PUBLICS = ['avatars', 'bannieres', 'publications'];
/* Les espaces FIGÉS : aucune politique UPDATE ni DELETE ne les nomme.
   `logos` (M2, l'espace privé du logo de l'entreprise) y était AVANT
   d'exister : une politique qui l'ouvrirait rougit dès le jour où on l'écrit
   (étape 0 de M2, cahier M2 §7.1).
   `devis` y était aussi, et il en SORT avec 2c-3b-3, EN LE DÉCIDANT : la
   décision Q2 du propriétaire (le 10/12/2026, « Oui, avec confirmation ») —
   un devis validé se SUPPRIME en entier, avec son document, après une
   confirmation. Le document doit donc pouvoir partir avec lui : une
   politique DELETE nomme `devis` (« suppression de mes devis », section
   56), et c'est la SEULE exception à la règle D5 hors des trois espaces
   publics. Le REMPLACEMENT reste fermé (UPDATE : personne), et A ter tient
   la forme exacte des trois politiques. */
const ESPACES_FIGES = ['documents', 'pieces-jointes', 'logos'];
const PERMIS = {
  UPDATE: [],                 // option 1 : personne ne remplace un fichier
  /* option 1 : on retire SES photos publiques — et, depuis 2c-3b-3, le
     document d'un devis validé, quand on supprime le devis EN ENTIER
     (décision Q2 du 10/12/2026). */
  DELETE: [...ESPACES_PUBLICS, 'devis'],
};
/* Espaces que le ménage de compte a le droit de NE PAS vider, avec la raison.
   Vide : chaque espace doit être vidé. 2c-3b-3 l'a décidé pour `devis` : un
   devis validé ne survit pas au compte (la cascade le supprime, et la
   fonction `compte` vide l'espace `devis`). Une conservation légale après la
   fermeture du compte serait une décision du propriétaire, à inscrire ici
   avec sa raison. */
const EXCLUS_DU_MENAGE = {};
const METHODES_PERMISES = new Set(['from', 'upload', 'getPublicUrl', 'createSignedUrl', 'createSignedUrls']);
/* UNE PERMISSION NOMMÉE, ET ÉTROITE (2c-3b-4a, étape C, écart É-4 du plan
   de 4a) : `remove` n'entre PAS dans la liste permise. Il n'est permis
   qu'à UN endroit — la suppression d'un devis validé (décision Q2 du
   10/12/2026), qui retire son document de l'espace `devis` AVANT le devis —,
   par `storage.from('devis').remove(…)`, une seule fois dans tout `src/`,
   dans le corps de `supprimerDevisValideSupabase` (`src/lib/api.js`).
   Ailleurs, sur un autre espace, par une variable, ou une seconde fois : il
   rougit. La politique DELETE de l'espace (section 56) est tenue par A. */
const REMOVE_PERMIS = Object.freeze({ fichier: 'src/lib/api.js', fonction: 'supprimerDevisValideSupabase', espace: "'devis'" });
/* UNE SECONDE PERMISSION NOMMÉE, ET ÉTROITE (2c-3b-4b, étape C, plan v2
   §C.1), EN LE DÉCIDANT : `list` n'entre PAS non plus dans la liste
   permise. Il n'est permis qu'à UN endroit — la relecture du document d'un
   devis validé, après un envoi ou un rangement dont l'issue est inconnue
   (`relireLeDocumentSupabase`, `src/lib/api.js`) : la taille et l'eTag de
   l'objet, lus dans le dossier de MON entreprise, par
   `storage.from('devis').list(…)`, une seule fois dans tout `src/`.
   Ailleurs, sur un autre espace, par une variable, ou une seconde fois : il
   rougit.
   DEPUIS 2c-4b (commit 4, cahier v3 §6.3), EN LE DÉCIDANT : DEUX
   permissions nommées, chacune une seule fois. La seconde est la relecture
   d'une PIÈCE à joindre (une attestation, un certificat, un justificatif)
   avant de la donner au client (`lireUnePieceSupabase`, `src/lib/api.js`) :
   la taille, l'eTag et le type de l'objet, lus dans le dossier de MON
   entreprise de l'espace PRIVÉ `documents`, par
   `storage.from('documents').list(…)`. C'est la LISTE qui dit « absent »
   (T20), jamais une signature refusée. */
const LISTES_PERMISES = Object.freeze([
  Object.freeze({ fichier: 'src/lib/api.js', fonction: 'relireLeDocumentSupabase', espace: "'devis'" }),
  Object.freeze({ fichier: 'src/lib/api.js', fonction: 'lireUnePieceSupabase', espace: "'documents'" }),
]);

/* LE BANC DE `compte` (partie F) tourne dans un processus À PART : il
   remplace `Deno`, `console` et le client Supabase du processus, et ne doit
   jamais toucher celui des autres vérifications. Le contrôle le relance
   lui-même avec `--banc-compte`, puis relit sa dernière ligne. */
if (process.argv.includes('--banc-compte')) {
  await bancCompte();
  process.exit(0);
}

let echecs = 0;
const ok = (m) => console.log(`  ✔ ${m}`);
const ko = (m) => { echecs += 1; console.log(`  ✘ ${m}`); };

function sansCommentaires(sql) {
  // retire /* … */ puis -- … (hors chaînes simples, approximation suffisante ici)
  let s = sql.replace(/\/\*[\s\S]*?\*\//g, ' ');
  s = s.split('\n').map((ligne) => {
    let dansChaine = false;
    for (let i = 0; i < ligne.length; i += 1) {
      const c = ligne[i];
      if (c === "'") dansChaine = !dansChaine;
      if (!dansChaine && c === '-' && ligne[i + 1] === '-') return ligne.slice(0, i);
    }
    return ligne;
  }).join('\n');
  return s;
}

/** Le contenu des parenthèses qui s'ouvrent à `debut` (index de « ( »). */
function parenthese(s, debut) {
  let n = 0;
  for (let i = debut; i < s.length; i += 1) {
    if (s[i] === '(') n += 1;
    else if (s[i] === ')') { n -= 1; if (n === 0) return { dedans: s.slice(debut + 1, i), fin: i }; }
  }
  return null;
}

function sansParenthesesExterieures(e) {
  let x = e.trim();
  while (x.startsWith('(')) {
    const p = parenthese(x, 0);
    if (!p || p.fin !== x.length - 1) break;
    x = p.dedans.trim();
  }
  return x;
}

/** Découpe au premier niveau sur un mot-clé (and / or). */
function decouper(e, mot) {
  const parts = []; let n = 0; let dernier = 0; let chaine = false;
  const re = new RegExp(`^\\s${mot}\\s`, 'i');
  for (let i = 0; i < e.length; i += 1) {
    const c = e[i];
    if (c === "'") chaine = !chaine;
    if (chaine) continue;
    if (c === '(') n += 1; else if (c === ')') n -= 1;
    else if (n === 0 && re.test(e.slice(i, i + mot.length + 2))) {
      parts.push(e.slice(dernier, i)); dernier = i + mot.length + 1;
    }
  }
  parts.push(e.slice(dernier));
  return parts.map((p) => p.trim()).filter(Boolean);
}

/** Les espaces qu'une condition ouvre, ou une erreur lisible. */
function espacesDe(expr) {
  const e = sansParenthesesExterieures(expr);
  if (/^false$/i.test(e)) return { espaces: [] };
  if (decouper(e, 'or').length > 1) return { erreur: 'un « or » au premier niveau' };
  for (const terme of decouper(e, 'and')) {
    const t = sansParenthesesExterieures(terme);
    let m = t.match(/^bucket_id\s*=\s*'([^']+)'$/i);
    if (m) return { espaces: [m[1]] };
    m = t.match(/^bucket_id\s+in\s*\(([^()]*)\)$/i);
    if (m) return { espaces: [...m[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) };
    if (/^false$/i.test(t)) return { espaces: [] };
  }
  return { erreur: 'aucun filtre bucket_id au premier niveau' };
}

function politiques(sql) {
  const etat = new Map();
  const re = /\b(create|alter|drop)\s+policy\s+(?:if\s+exists\s+)?"([^"]+)"\s+on\s+storage\.objects\b([\s\S]*?);/gi;
  for (const m of sql.matchAll(re)) {
    const [, verbe, nom, reste] = m;
    if (verbe.toLowerCase() === 'drop') { etat.delete(nom); continue; }
    const p = verbe.toLowerCase() === 'create' ? { nom, cmd: null, using: null, check: null } : (etat.get(nom) || { nom, cmd: null });
    if (verbe.toLowerCase() === 'create') {
      const f = reste.match(/\bfor\s+(select|insert|update|delete|all)\b/i);
      p.cmd = f ? f[1].toUpperCase() : 'ALL (implicite)';
    }
    /* LES RÔLES, lus dans l'ÉTAT FINAL (relecture CTL-2 de 2c-3b-3) : la
       tête de la règle, jusqu'à `using (` ou `with check (`, puis tout ce
       qui suit `to` — « authenticated, anon » se lit entier. Une règle
       recréée plus bas (après son `drop`) est celle qui compte au rejeu :
       l'ancien `tete()` lisait la PREMIÈRE création, et une seconde
       création `to authenticated, anon` passait avec une coche fausse
       (MESURÉ). Sans `to`, le rôle est `public`. */
    const tete = reste.slice(0, (() => { const i = reste.search(/\b(using|with\s+check)\s*\(/i); return i < 0 ? reste.length : i; })());
    const roles = /\brename\s+to\b/i.test(tete) ? null : tete.match(/\bto\s+([\s\S]+)$/i);
    if (roles) p.roles = roles[1].replace(/\s+/g, ' ').trim();
    else if (verbe.toLowerCase() === 'create') p.roles = 'public (implicite)';
    const iu = reste.search(/\busing\s*\(/i);
    if (iu >= 0) p.using = parenthese(reste, reste.indexOf('(', iu)).dedans;
    const ic = reste.search(/\bwith\s+check\s*\(/i);
    if (ic >= 0) p.check = parenthese(reste, reste.indexOf('(', ic)).dedans;
    etat.set(nom, p);
  }
  return [...etat.values()];
}

console.log('— A. Les politiques de storage.objects (supabase/schema.sql)');
const schema = sansCommentaires(readFileSync(join(RACINE, 'supabase/schema.sql'), 'utf8'));
const liste = politiques(schema);
if (liste.length === 0) ko('aucune politique trouvée : le contrôle ne lit rien');
for (const p of liste) {
  if (p.cmd.startsWith('ALL')) { ko(`« ${p.nom} » est ${p.cmd} — quatre portes`); continue; }
  const conditions = [['using', p.using], ['with check', p.check]].filter(([, x]) => x !== null);
  if (conditions.length === 0) { ko(`« ${p.nom} » n'a aucune condition`); continue; }
  let espaces = null;
  for (const [quoi, x] of conditions) {
    const r = espacesDe(x);
    if (r.erreur) { ko(`« ${p.nom} » (${p.cmd}, ${quoi}) : ${r.erreur}`); espaces = null; break; }
    espaces = espaces === null ? r.espaces : [...new Set([...espaces, ...r.espaces])];
  }
  if (espaces === null) continue;
  if (p.cmd === 'UPDATE' || p.cmd === 'DELETE') {
    const interdits = espaces.filter((e) => !PERMIS[p.cmd].includes(e));
    const figes = espaces.filter((e) => ESPACES_FIGES.includes(e));
    if (figes.length) ko(`« ${p.nom} » (${p.cmd}) touche un espace figé : ${figes.join(', ')}`);
    else if (interdits.length) ko(`« ${p.nom} » (${p.cmd}) ouvre ${interdits.join(', ')}, hors de la liste permise`);
    else ok(`« ${p.nom} » (${p.cmd}) : ${espaces.length ? espaces.join(', ') : 'aucun espace (neutralisée)'}`);
  } else ok(`« ${p.nom} » (${p.cmd}) : ${espaces.join(', ')}`);
}

console.log('— A bis. L’espace `logos` (M2) : deux politiques, et la forme du nom à l’envoi');
{
  /* POURQUOI (cahier M2 §2.3, critique BS1) : sans la forme du nom DANS la
     politique d'envoi, un client modifié rangeait `<A>/a/b/c/d/x.png` (plus
     profond que ce que vide la fonction `compte`) ou `<A>/page.html` dans
     son propre dossier. Et une troisième politique qui nommerait `logos` —
     une lecture par l'administration, une suppression — s'ADDITIONNERAIT
     aux deux autres : la liste est FERMÉE. La preuve du comportement est
     l'essai SQL (`essais-section-54.sql`, cas 2 à 5) ; ici, le texte. */
  const FORME_DU_NOM = "name ~ '^[0-9a-f-]{36}/logo-[0-9]{13}[.](png|jpg)$'";
  const DOSSIER = '(storage.foldername(name))[1] in (select e::text from public.mes_entreprises() e)';
  const reduire = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const nommentLogos = liste.filter((p) => /'logos'/.test(`${p.using || ''} ${p.check || ''}`)).map((p) => p.nom).sort();
  if (JSON.stringify(nommentLogos) === JSON.stringify(['envoi de mes logos', 'lecture de mes logos'])) {
    ok('exactement deux politiques nomment `logos` : « envoi de mes logos » et « lecture de mes logos »');
  } else ko(`politiques qui nomment \`logos\` : ${nommentLogos.join(', ') || 'aucune'} — exactement « envoi de mes logos » et « lecture de mes logos » sont attendues`);
  const envoi = liste.find((p) => p.nom === 'envoi de mes logos');
  const lecture = liste.find((p) => p.nom === 'lecture de mes logos');
  const termes = (x) => decouper(sansParenthesesExterieures(reduire(x)), 'and').map((t) => sansParenthesesExterieures(t));
  if (envoi && envoi.cmd === 'INSERT' && envoi.using === null
    && JSON.stringify(termes(envoi.check)) === JSON.stringify(["bucket_id = 'logos'", DOSSIER, FORME_DU_NOM])) {
    ok('« envoi de mes logos » : INSERT, son dossier par `mes_entreprises()`, ET la forme du nom (trois termes, ni plus ni moins)');
  } else ko(`« envoi de mes logos » n’a pas sa forme : ${envoi ? `${envoi.cmd} — ${reduire(envoi.check)}` : 'absente'}`);
  if (lecture && lecture.cmd === 'SELECT' && lecture.check === null
    && JSON.stringify(termes(lecture.using)) === JSON.stringify(["bucket_id = 'logos'", DOSSIER])) {
    ok('« lecture de mes logos » : SELECT, son dossier par `mes_entreprises()`');
  } else ko(`« lecture de mes logos » n’a pas sa forme : ${lecture ? `${lecture.cmd} — ${reduire(lecture.using)}` : 'absente'}`);
  /* `to authenticated`, OBLIGATOIRE (cahier §2.3, BS5) : écrites `to
     public`, ces politiques feraient ÉCHOUER toute requête d'un visiteur sur
     le stockage, `mes_entreprises()` lui étant retirée. */
  /* Lu dans l'ÉTAT FINAL de `politiques()` (relecture CTL-2 de 2c-3b-3) :
     une seconde création plus bas, `to authenticated, anon`, rougit. */
  if (envoi && envoi.cmd === 'INSERT' && envoi.roles === 'authenticated'
    && lecture && lecture.cmd === 'SELECT' && lecture.roles === 'authenticated') {
    ok('les deux politiques sont `to authenticated` (un visiteur n’appelle jamais `mes_entreprises()`)');
  } else ko(`les politiques de \`logos\` doivent être \`to authenticated\` : envoi « ${envoi?.roles || '?'} », lecture « ${lecture?.roles || '?'} »`);
  /* LA MÊME FORME QUE LA COLONNE : la politique et `emetteur_logo_chemin_check`
     acceptent le même nom de fichier — sinon un logo envoyé ne pourrait pas
     être enregistré, ou une colonne nommerait un fichier qu'aucun envoi ne
     peut poser. */
  const colonne = (schema.match(/add constraint emetteur_logo_chemin_check\s+check \(logo_chemin is null or logo_chemin ~ \('\^' \|\| pro_id::text \|\| '([^']+)'\)\);/) || [])[1];
  if (colonne === '/logo-[0-9]{13}[.](png|jpg)$' && FORME_DU_NOM.endsWith(`${colonne}'`)) {
    ok('la forme du nom de la politique d’envoi est celle de `emetteur_logo_chemin_check` (`/logo-<13 chiffres>.png|jpg`)');
  } else ko(`\`emetteur_logo_chemin_check\` et la politique d’envoi ne disent pas la même forme : colonne « ${colonne || 'introuvable'} »`);
}

console.log('— A ter. L’espace `devis` (2c-3b-3) : trois politiques, leurs termes exacts');
{
  /* POURQUOI (cahier 2c-3b v2, §5.2) : le document d'un devis validé est la
     preuve de ce que l'artisan a remis. L'envoi exige la FORME du nom
     (`<uuid>/<uuid>.pdf`, un seul niveau : ce que vide la fonction `compte`)
     ET un devis VALIDÉ de ce nom exact — sans ce dernier terme, un client
     modifié rangeait n'importe quel PDF dans son dossier, sous le nom d'un
     brouillon. La suppression existe par la décision Q2 (10/12/2026) ; une
     QUATRIÈME politique (un remplacement, une lecture par
     l'administration) s'ADDITIONNERAIT aux trois : la liste est FERMÉE. La
     preuve du comportement est l'essai SQL (`essais-section-56.sql`, cas 2
     à 4 et 7) ; ici, le texte. */
  const DOSSIER = '(storage.foldername(name))[1] in (select e::text from public.mes_entreprises() e)';
  const FORME_DU_NOM = "name ~ '^[0-9a-f-]{36}/[0-9a-f-]{36}[.]pdf$'";
  const UN_DEVIS_VALIDE = "exists (select 1 from public.devis d where d.statut = 'remis' and d.pro_id::text || '/' || d.id::text || '.pdf' = objects.name)";
  const reduire = (t) => (t || '').replace(/\s+/g, ' ').trim();
  const termes = (x) => decouper(sansParenthesesExterieures(reduire(x)), 'and').map((t) => sansParenthesesExterieures(t));
  const ATTENDUES = ['envoi de mes devis', 'lecture de mes devis', 'suppression de mes devis'];
  const nommentDevis = liste.filter((p) => /'devis'/.test(`${p.using || ''} ${p.check || ''}`)).map((p) => p.nom).sort();
  if (JSON.stringify(nommentDevis) === JSON.stringify(ATTENDUES)) {
    ok('exactement trois politiques nomment `devis` : « envoi de mes devis », « lecture de mes devis » et « suppression de mes devis »');
  } else ko(`politiques qui nomment \`devis\` : ${nommentDevis.join(', ') || 'aucune'} — exactement ${ATTENDUES.map((n) => `« ${n} »`).join(', ')} sont attendues`);
  const trouver = (nom) => liste.find((p) => p.nom === nom);
  const envoi = trouver('envoi de mes devis');
  const lecture = trouver('lecture de mes devis');
  const suppression = trouver('suppression de mes devis');
  if (envoi && envoi.cmd === 'INSERT' && envoi.using === null
    && JSON.stringify(termes(envoi.check)) === JSON.stringify(["bucket_id = 'devis'", DOSSIER, FORME_DU_NOM, UN_DEVIS_VALIDE])) {
    ok('« envoi de mes devis » : INSERT, son dossier par `mes_entreprises()`, la forme du nom ET un devis validé de ce nom (quatre termes, ni plus ni moins)');
  } else ko(`« envoi de mes devis » n’a pas sa forme : ${envoi ? `${envoi.cmd} — ${reduire(envoi.check)}` : 'absente'}`);
  if (lecture && lecture.cmd === 'SELECT' && lecture.check === null
    && JSON.stringify(termes(lecture.using)) === JSON.stringify(["bucket_id = 'devis'", DOSSIER])) {
    ok('« lecture de mes devis » : SELECT, son dossier par `mes_entreprises()`');
  } else ko(`« lecture de mes devis » n’a pas sa forme : ${lecture ? `${lecture.cmd} — ${reduire(lecture.using)}` : 'absente'}`);
  if (suppression && suppression.cmd === 'DELETE' && suppression.check === null
    && JSON.stringify(termes(suppression.using)) === JSON.stringify(["bucket_id = 'devis'", DOSSIER])) {
    ok('« suppression de mes devis » : DELETE, son dossier par `mes_entreprises()` (la décision Q2 du 10/12/2026)');
  } else ko(`« suppression de mes devis » n’a pas sa forme : ${suppression ? `${suppression.cmd} — ${reduire(suppression.using)}` : 'absente'}`);
  /* `to authenticated`, OBLIGATOIRE : écrites `to public`, ces politiques
     feraient ÉCHOUER toute requête d'un visiteur sur le stockage,
     `mes_entreprises()` lui étant retirée (la leçon de `logos`, BS5). */
  /* Lu dans l'ÉTAT FINAL de `politiques()` (relecture CTL-2 de 2c-3b-3) :
     l'ancien `tete()` lisait la PREMIÈRE création — une seconde, plus bas,
     `to authenticated, anon` ou `to public`, passait avec une coche fausse. */
  const verbes = { 'envoi de mes devis': 'INSERT', 'lecture de mes devis': 'SELECT', 'suppression de mes devis': 'DELETE' };
  const fautives = ATTENDUES.map((n) => [n, trouver(n)]).filter(([n, p]) => !(p && p.cmd === verbes[n] && p.roles === 'authenticated'));
  if (fautives.length === 0) ok('les trois politiques sont `to authenticated` (un visiteur n’appelle jamais `mes_entreprises()`)');
  else ko(`les politiques de \`devis\` doivent être \`to authenticated\` : ${fautives.map(([n, p]) => `« ${n} » ${p?.cmd || '?'} to ${p?.roles || '?'}`).join(', ')}`);
  /* LE MÊME NOM PARTOUT : la politique d'envoi, `ranger_le_document` (qui
     relit l'objet) et `devis_fige_document_check` (qui range le chemin)
     disent `<pro_id>/<devis_id>.pdf`. Sinon un document envoyé ne pourrait
     jamais être rangé, ou un chemin rangé nommerait un objet qu'aucun envoi
     ne peut poser. */
  const ranger = (schema.match(/create or replace function public\.ranger_le_document\(p_devis uuid\)[\s\S]*?\$\$;/) || [''])[0];
  const fige = (schema.match(/add constraint devis_fige_document_check[\s\S]*?;/) || [''])[0];
  const nomRanger = /v_chemin := d\.pro_id::text \|\| '\/' \|\| d\.id::text \|\| '\.pdf';/.test(ranger);
  const nomFige = /document_chemin = pro_id::text \|\| '\/' \|\| devis_id::text \|\| '\.pdf'/.test(reduire(fige));
  if (nomRanger && nomFige) ok('le nom de l’envoi est celui de `ranger_le_document` et de `devis_fige_document_check` (`<pro_id>/<devis_id>.pdf`)');
  else ko(`le nom du document n’est pas le même partout : ranger_le_document ${nomRanger ? 'oui' : 'NON'}, devis_fige_document_check ${nomFige ? 'oui' : 'NON'}`);
}

console.log('— B. Les appels au stockage dans src/');
const fichiers = [];
(function parcourir(d) {
  for (const n of readdirSync(d)) {
    const c = join(d, n);
    if (statSync(c).isDirectory()) parcourir(c);
    else if (/\.(js|jsx|ts|tsx)$/.test(n)) fichiers.push(c);
  }
}(join(RACINE, 'src')));
let appels = 0;
const retraits = [];
const listes = [];
/** Le corps (entre ses accolades) de la fonction `nom` dans `code`, en
 *  indices — ou `null`. */
function bornesDeFonction(code, nomFn) {
  const m = new RegExp(`(?:async\\s+)?function\\s+${nomFn}\\s*\\(`).exec(code);
  if (!m) return null;
  /* Les paramètres d'abord (une déstructuration y porte des accolades). */
  let p = 1;
  let i = m.index + m[0].length;
  for (; i < code.length && p > 0; i += 1) { if (code[i] === '(') p += 1; else if (code[i] === ')') p -= 1; }
  const debut = code.indexOf('{', i);
  if (debut < 0) return null;
  let n = 0;
  for (let i = debut; i < code.length; i += 1) {
    if (code[i] === '{') n += 1;
    else if (code[i] === '}') { n -= 1; if (n === 0) return { debut, fin: i }; }
  }
  return null;
}
for (const f of fichiers) {
  const code = sansCommentaires(readFileSync(f, 'utf8'));
  const nom = f.replace(RACINE + '/', '');
  if (/\bupsert\s*:\s*true\b/.test(code) && /storage/.test(code)) ko(`${nom} : « upsert: true » dans un fichier qui parle au stockage`);
  if (/['"]x-upsert['"]/i.test(code)) ko(`${nom} : en-tête x-upsert`);
  for (const m of code.matchAll(/\.storage\s*\.\s*from\(([^)]*)\)\s*\.\s*([A-Za-z]+)/g)) {
    appels += 1;
    if (m[2] === 'remove') {
      const bornes = nom === REMOVE_PERMIS.fichier ? bornesDeFonction(code, REMOVE_PERMIS.fonction) : null;
      retraits.push({
        nom, espace: m[1].trim(), dedans: !!bornes && m.index > bornes.debut && m.index < bornes.fin,
      });
      continue;
    }
    if (m[2] === 'list') {
      /* Dans quelle permission nommée tombe cet appel (une fonction de la
         liste, son fichier) ? `null` : dans aucune. */
      const dans = LISTES_PERMISES.find((lp) => {
        if (nom !== lp.fichier) return false;
        const b = bornesDeFonction(code, lp.fonction);
        return !!b && m.index > b.debut && m.index < b.fin;
      });
      listes.push({ nom, espace: m[1].trim(), fonction: dans ? dans.fonction : null });
      continue;
    }
    if (!METHODES_PERMISES.has(m[2])) ko(`${nom} : storage.${m[2]}() n'est pas dans la liste permise`);
  }
  /* SECOND PASSAGE (relecture « écran », E8) : `const espace =
     supabase.storage.from('x')` puis `espace.remove(…)` échappait au premier.
     On relève les noms qui reçoivent un `storage.from(…)` ou un `.storage`,
     puis toute méthode appelée sur eux. */
  const noms = new Set();
  for (const m of code.matchAll(/\b(?:const|let|var)\s+([A-Za-z_$][\w$]*)\s*=\s*[^;\n]*?\.storage\b(?:\s*\.\s*from\([^)]*\))?\s*;?\s*$/gm)) noms.add(m[1]);
  for (const n of noms) {
    for (const m of code.matchAll(new RegExp(`\\b${n.replace(/\$/g, '\\$')}\\s*\\.\\s*([A-Za-z]+)\\s*\\(`, 'g'))) {
      appels += 1;
      if (!METHODES_PERMISES.has(m[1])) ko(`${nom} : ${n}.${m[1]}() (stockage par une variable) n'est pas dans la liste permise`);
    }
  }
}
if (appels === 0) ko('aucun appel au stockage trouvé : le contrôle ne lit rien');
else ok(`${appels} appels au stockage, tous dans la liste permise (ou signalés ci-dessus)`);
{
  const r = retraits[0] || null;
  if (retraits.length === 1 && r.nom === REMOVE_PERMIS.fichier && r.dedans && r.espace === REMOVE_PERMIS.espace) {
    ok(`un seul \`storage.from('devis').remove(…)\` dans src/, dans \`${REMOVE_PERMIS.fonction}\` (${REMOVE_PERMIS.fichier}) : la permission nommée (décision Q2)`);
  } else {
    ko(`\`remove\` du stockage : ${retraits.length} appel(s) — permis UNE fois, sur l'espace 'devis', dans \`${REMOVE_PERMIS.fonction}\` `
      + `(${REMOVE_PERMIS.fichier}) seulement : ${retraits.map((x) => `${x.nom} [${x.espace}]${x.dedans ? '' : ' hors de la fonction'}`).join(' ; ') || 'aucun'}`);
  }
}
{
  /* Exactement un appel par permission, sur SON espace écrit en toutes
     lettres, et aucun autre `list` dans src/. */
  const fautes = [];
  for (const lp of LISTES_PERMISES) {
    const vus = listes.filter((x) => x.fonction === lp.fonction);
    if (vus.length !== 1 || vus[0].espace !== lp.espace) {
      fautes.push(`\`${lp.fonction}\` (${lp.fichier}) : ${vus.length} appel(s) [${vus.map((x) => x.espace).join(', ') || 'aucun'}], `
        + `attendu UN seul sur ${lp.espace}`);
    }
  }
  const ailleurs = listes.filter((x) => x.fonction === null);
  if (ailleurs.length) fautes.push(`hors des permissions nommées : ${ailleurs.map((x) => `${x.nom} [${x.espace}]`).join(' ; ')}`);
  if (!fautes.length && listes.length === LISTES_PERMISES.length) {
    ok(`${listes.length} \`storage.from(…).list(…)\` dans src/, un par permission nommée : `
      + `${LISTES_PERMISES.map((lp) => `\`${lp.fonction}\` sur ${lp.espace}`).join(', ')} (2c-3b-4b, 2c-4b)`);
  } else {
    ko(`\`list\` du stockage : ${listes.length} appel(s) — permis une fois par permission nommée seulement : ${fautes.join(' ; ') || 'nombre faux'}`);
  }
}
/* S63 ter (banc de 2c-3b-4b, le 17/12) : LA SECONDE GARDE de la
   suppression d'un devis validé. `verifier-devis` (D.2) en est la garde
   principale ; neutralisée, le banc a MESURÉ qu'une suppression qui ne
   retirait le document QUE si on lui passait son chemin rangé
   (`documentChemin`, de la fiche ou de personne) passait les 60 contrôles —
   le PDF d'un client restait dans l'espace privé pendant que l'écran disait
   la réussite (décision Q2 : « supprimé EN ENTIER avec son document »).
   D'où cette lecture, indépendante de D.2, au même endroit que la
   permission nommée : la fonction prend EXACTEMENT `{ devisId, generation }`
   et ne nomme ni le chemin rangé ni le bloc ; chaque appel de
   `supprimerDevisValide` dans `src/` passe un objet de ces DEUX clés, et
   rien d'autre. */
{
  const impS = ts.createPrinter({ removeComments: true });
  const texteS = (sf, n) => impS.printNode(ts.EmitHint.Unspecified, n, sf).replace(/\s+/g, ' ').trim();
  const arbre = (f, brut) => ts.createSourceFile(f, brut, ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
  const sfApi = arbre(REMOVE_PERMIS.fichier, lire(REMOVE_PERMIS.fichier));
  const decls = [];
  const chercher = (n) => {
    if (ts.isFunctionDeclaration(n) && n.name && n.name.text === REMOVE_PERMIS.fonction) decls.push(n);
    ts.forEachChild(n, chercher);
  };
  chercher(sfApi);
  const fnS = decls.length === 1 ? decls[0] : null;
  const paramsS = fnS ? fnS.parameters.map((p) => texteS(sfApi, p)).join(', ') : '';
  const corpsS = fnS && fnS.body ? texteS(sfApi, fnS.body) : '';
  const appelsS = [];
  for (const f of fichiers) {
    const brut = readFileSync(f, 'utf8');
    if (!/\bsupprimerDevisValide\b/.test(brut)) continue;
    const nom = f.replace(RACINE + '/', '');
    const sf = arbre(nom, brut);
    const v = (n) => {
      if (ts.isCallExpression(n) && ((ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'supprimerDevisValide')
        || (ts.isIdentifier(n.expression) && n.expression.text === 'supprimerDevisValide'))) {
        const a = n.arguments;
        const cles = a.length === 1 && ts.isObjectLiteralExpression(a[0])
          ? a[0].properties.map((p) => ((ts.isPropertyAssignment(p) || ts.isShorthandPropertyAssignment(p)) && ts.isIdentifier(p.name) ? p.name.text : '…'))
          : null;
        appelsS.push({ nom, cles });
      }
      ts.forEachChild(n, v);
    };
    v(sf);
  }
  const clesJustes = appelsS.length > 0 && appelsS.every((x) => Array.isArray(x.cles) && JSON.stringify([...x.cles].sort()) === '["devisId","generation"]');
  if (fnS && paramsS === '{ devisId, generation } = {}' && !/document_chemin|documentChemin|\bbloc\b/.test(corpsS) && clesJustes) {
    ok(`S63 ter (seconde garde) \`${REMOVE_PERMIS.fonction}\` prend EXACTEMENT \`{ devisId, generation }\` et ne nomme ni le chemin rangé ni le bloc ; `
      + `${appelsS.length} appel(s) de \`supprimerDevisValide\` dans src/, chacun avec ces deux clés seules : le document part TOUJOURS, par son chemin calculé`);
  } else {
    ko(`S63 ter (seconde garde) la suppression d’un devis validé doit retirer son document sans condition : ${JSON.stringify({
      declarations: decls.length, params: paramsS, nommeLeChemin: /document_chemin|documentChemin|\bbloc\b/.test(corpsS), appels: appelsS,
    })}`);
  }
}

console.log('— B ter. Le logo de « Mon entreprise » (M2, étape 4) : envoyé et lu dans `logos`, et nulle part ailleurs');
{
  /* S70 : le logo rangé dans `publications` (public) serait lisible de
     quiconque en connaît l'adresse ; S104 : une adresse signée demandée dans
     `documents` (le paramètre `espace` oublié) rendrait une image morte, et
     la carte dirait « n'a pas pu s'afficher ». On relève CHAQUE fonction de
     src/ dont le nom parle d'un logo, et chaque espace qu'elle nomme. */
  const fonctionsDuLogo = [];
  for (const f of fichiers) {
    const code = sansCommentaires(readFileSync(f, 'utf8'));
    const nom = f.replace(RACINE + '/', '');
    for (const m of code.matchAll(/(?:async\s+)?function\s+([A-Za-z_$][\w$]*)\s*\(/g)) {
      if (!/logo/i.test(m[1])) continue;
      let i = m.index + m[0].length;
      let p = 1;
      while (i < code.length && p > 0) { if (code[i] === '(') p += 1; else if (code[i] === ')') p -= 1; i += 1; }
      const debut = code.indexOf('{', i);
      let q = 0;
      let fin = debut;
      for (; fin < code.length; fin += 1) {
        if (code[fin] === '{') q += 1;
        else if (code[fin] === '}') { q -= 1; if (q === 0) break; }
      }
      fonctionsDuLogo.push({ fichier: nom, nom: m[1], corps: code.slice(debut, fin + 1) });
    }
  }
  const fautes = [];
  let lectures = 0;
  let envois = 0;
  for (const fn of fonctionsDuLogo) {
    for (const m of fn.corps.matchAll(/\.storage\s*\.\s*from\(\s*([^)]*?)\s*\)/g)) {
      lectures += 1;
      if (m[1] !== "'logos'") fautes.push(`${fn.fichier} › ${fn.nom} : storage.from(${m[1]})`);
    }
    for (const m of fn.corps.matchAll(/\badresseTemporaire\(([^()]*)\)/g)) {
      lectures += 1;
      const args = m[1].split(',').map((x) => x.trim());
      if (args.length !== 3 || args[2] !== "'logos'") fautes.push(`${fn.fichier} › ${fn.nom} : adresseTemporaire(${m[1]}) — l’espace par défaut est \`documents\``);
    }
    for (const m of fn.corps.matchAll(/\benvoyerFichier\(\s*\{([\s\S]*?)\}\s*\)/g)) {
      envois += 1;
      const b = m[1].match(/\bbucket\s*:\s*([^,\n}]+)/);
      if (!b || b[1].trim() !== "'logos'") fautes.push(`${fn.fichier} › ${fn.nom} : envoyerFichier({ bucket: ${b ? b[1].trim() : '?'} })`);
    }
  }
  const noms = fonctionsDuLogo.map((x) => x.nom);
  if (!noms.includes('envoyerLogoSupabase') || !noms.includes('adresseDuLogoSupabase') || !noms.includes('lireLeLogo')) {
    ko(`fonctions du logo introuvables (envoyerLogoSupabase, adresseDuLogoSupabase, lireLeLogo) : ${noms.join(', ') || 'aucune'} — le contrôle ne lit rien`);
  } else if (envois === 0 || lectures < 2) {
    ko(`aucun envoi (${envois}) ou trop peu de lectures (${lectures}) relevés dans les fonctions du logo : le contrôle ne lit rien`);
  } else if (fautes.length) {
    for (const x of fautes) ko(`${x} — le logo vit dans l’espace PRIVÉ \`logos\`, et seulement là (S70, S104)`);
  } else {
    ok(`${fonctionsDuLogo.length} fonctions du logo : ${envois} envoi(s) et ${lectures} lecture(s), tous dans \`logos\`, écrit en toutes lettres (S70, S104)`);
  }
  /* Et le chemin du logo n'est lu par aucune autre porte : ni une adresse
     PUBLIQUE (`getPublicUrl`) ni `createSignedUrl` sur un autre espace. */
  const api = sansCommentaires(lire('src/lib/api.js'));
  if (/logo_chemin[\s\S]{0,200}getPublicUrl|getPublicUrl[\s\S]{0,200}logo/i.test(api)) ko('une adresse PUBLIQUE est demandée pour un logo (getPublicUrl) : l’espace `logos` est privé');
  else ok('aucune adresse publique demandée pour un logo');
}

console.log('— C. Chaque espace créé est vidé par le ménage de compte');
const crees = new Set();
for (const m of schema.matchAll(/insert\s+into\s+storage\.buckets[^;]*?values([\s\S]*?)(?:on\s+conflict|;)/gi)) {
  for (const t of m[1].matchAll(/\(\s*'([^']+)'/g)) crees.add(t[1]);
}
const compte = readFileSync(join(RACINE, 'supabase/functions/compte/index.ts'), 'utf8');
const mEsp = compte.match(/const\s+ESPACES\s*=\s*\[([^\]]*)\]/);
const vides = new Set(mEsp ? [...mEsp[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : []);
if (crees.size === 0) ko('aucun espace trouvé dans schema.sql');
for (const e of crees) {
  if (vides.has(e)) ok(`${e} : vidé`);
  else if (EXCLUS_DU_MENAGE[e]) ok(`${e} : exclu du ménage (${EXCLUS_DU_MENAGE[e]})`);
  else ko(`${e} : créé dans schema.sql, mais la fonction compte ne le vide pas`);
}


console.log('— C bis. Public ou privé : chaque espace privé est dans ESPACES_PRIVES (storage.js), et chaque espace public dans ESPACES_PUBLICS');
{
  /* POURQUOI (étape 0 de M2, cahier M2 §7.1) : rien ne vérifiait qu'un
     espace est PRIVÉ, ni que l'écran le sait. Un espace privé absent
     d'`ESPACES_PRIVES` ferait ranger une adresse publique morte (le défaut
     de `pieces-jointes`, le 04/10) ; un espace créé public par erreur
     rendrait lisible, par son adresse, ce que l'écran croit privé. L'état
     de chaque espace se lit dans schema.sql (sans commentaires), dans
     l'ORDRE du fichier, comme une base neuve le verrait : l'`insert into
     storage.buckets (colonnes) values (…)` (un `public` absent vaut
     `false`, le défaut de la colonne), un `on conflict … do update set
     public = …`, puis chaque `update storage.buckets set … public = …
     where id = '…'` ou `where id in (…)`. Une valeur qui n'est ni `true` ni
     `false`, ou un `where` illisible, rougit : ce contrôle ne devine pas. */
  const auPremierNiveau = (t, sep = ',') => {
    const parts = [];
    let n = 0;
    let chaine = false;
    let debut = 0;
    for (let i = 0; i < t.length; i += 1) {
      const c = t[i];
      if (c === "'") chaine = !chaine;
      if (chaine) continue;
      if (c === '(' || c === '[') n += 1;
      else if (c === ')' || c === ']') n -= 1;
      else if (c === sep && n === 0) { parts.push(t.slice(debut, i)); debut = i + 1; }
    }
    parts.push(t.slice(debut));
    return parts.map((x) => x.trim());
  };
  const groupes = (t) => {
    const g = [];
    let i = 0;
    while (i < t.length) {
      while (i < t.length && /[\s,]/.test(t[i])) i += 1;
      if (t[i] !== '(') break;
      const p = parenthese(t, i);
      if (!p) break;
      g.push(p.dedans);
      i = p.fin + 1;
    }
    return g;
  };
  const booleen = (v) => (/^true$/i.test(v) ? true : /^false$/i.test(v) ? false : null);
  const etat = new Map();
  const illisibles = [];
  const ordres = [...schema.matchAll(/\b(insert\s+into|update)\s+storage\.buckets\b([\s\S]*?);/gi)];
  for (const m of ordres) {
    const corps = m[2];
    if (/^insert/i.test(m[1])) {
      const mc = /^\s*\(([^)]*)\)\s*values\s*([\s\S]*)$/i.exec(corps);
      if (!mc) { illisibles.push(`insert sans liste de colonnes : « ${corps.trim().slice(0, 80)} »`); continue; }
      const cols = mc[1].split(',').map((c) => c.trim().replace(/"/g, '').toLowerCase());
      const iConflit = mc[2].search(/\bon\s+conflict\b/i);
      const valeurs = iConflit < 0 ? mc[2] : mc[2].slice(0, iConflit);
      const conflit = iConflit < 0 ? '' : mc[2].slice(iConflit);
      const surConflit = /\bdo\s+update\s+set\b([\s\S]*)$/i.exec(conflit);
      for (const g of groupes(valeurs)) {
        const v = auPremierNiveau(g);
        const id = (v[cols.indexOf('id')] || '').replace(/^'|'$/g, '');
        if (!id) { illisibles.push(`un espace sans id : « ${g} »`); continue; }
        let pub = cols.includes('public') ? booleen(v[cols.indexOf('public')]) : false;
        if (surConflit) {
          const a = auPremierNiveau(surConflit[1]).map((x) => /^"?public"?\s*=\s*(.+)$/i.exec(x)).find(Boolean);
          if (a) pub = /^excluded\.public$/i.test(a[1].trim()) ? pub : booleen(a[1].trim());
        }
        if (pub === null) illisibles.push(`${id} : une valeur de « public » qui n’est ni true ni false`);
        else etat.set(id, pub);
      }
    } else {
      const mu = /^\s*set\s+([\s\S]*?)\s+where\s+([\s\S]*)$/i.exec(corps);
      if (!mu) { illisibles.push(`update sans set … where : « ${corps.trim().slice(0, 80)} »`); continue; }
      const a = auPremierNiveau(mu[1]).map((x) => /^"?public"?\s*=\s*(.+)$/i.exec(x)).find(Boolean);
      if (!a) continue;
      const pub = booleen(a[1].trim());
      const w = mu[2].trim();
      const un = /^id\s*=\s*'([^']+)'$/i.exec(w);
      const plusieurs = /^id\s+in\s*\(([^()]*)\)$/i.exec(w);
      const ids = un ? [un[1]] : plusieurs ? [...plusieurs[1].matchAll(/'([^']+)'/g)].map((x) => x[1]) : null;
      if (pub === null || !ids) { illisibles.push(`update de « public » illisible : « ${corps.trim().slice(0, 120)} »`); continue; }
      ids.forEach((id) => etat.set(id, pub));
    }
  }
  const prives = [...etat].filter(([, p]) => p === false).map(([id]) => id).sort();
  const publics = [...etat].filter(([, p]) => p === true).map(([id]) => id).sort();
  const codeStockage = sansCommentaires(lire('src/lib/storage.js'));
  const decls = [...codeStockage.matchAll(/\bexport\s+const\s+ESPACES_PRIVES\s*=\s*\[([^\]]*)\]\s*;/g)];
  const liste = decls.length === 1 && /^\s*('[^']+'\s*,\s*)*('[^']+')?\s*,?\s*$/.test(decls[0][1])
    ? [...decls[0][1].matchAll(/'([^']+)'/g)].map((x) => x[1]).sort() : null;
  if (illisibles.length) ko(`storage.buckets illisible : ${illisibles.join(' | ')}`);
  if (etat.size === 0) ko('aucun espace lu dans schema.sql : le contrôle ne lit rien');
  if (!liste) ko(`ESPACES_PRIVES (src/lib/storage.js) : ${decls.length} déclaration(s) — une seule, faite de noms entre apostrophes, est attendue`);
  else {
    const manquent = prives.filter((e) => !liste.includes(e));
    const enTrop = liste.filter((e) => !prives.includes(e));
    if (manquent.length) ko(`espace(s) PRIVÉ(S) dans schema.sql, absent(s) d’ESPACES_PRIVES (src/lib/storage.js) : ${manquent.join(', ')} — l’écran y rangerait une adresse publique morte`);
    if (enTrop.length) ko(`ESPACES_PRIVES nomme ce qui n’est pas un espace privé de schema.sql : ${enTrop.join(', ')}${enTrop.some((e) => publics.includes(e)) ? ' (créé PUBLIC)' : ''}`);
    if (!manquent.length && !enTrop.length) ok(`les ${prives.length} espaces privés de schema.sql = ESPACES_PRIVES de storage.js : ${prives.join(', ')}`);
  }
  const pubManquent = publics.filter((e) => !ESPACES_PUBLICS.includes(e));
  const pubEnTrop = ESPACES_PUBLICS.filter((e) => !publics.includes(e));
  if (pubManquent.length) ko(`espace(s) PUBLIC(S) dans schema.sql hors d’ESPACES_PUBLICS (ce contrôle) : ${pubManquent.join(', ')} — ouvrir un espace au public se décide, ici`);
  if (pubEnTrop.length) ko(`ESPACES_PUBLICS (ce contrôle) nomme ce qui n’est pas un espace public de schema.sql : ${pubEnTrop.join(', ')}`);
  if (!pubManquent.length && !pubEnTrop.length) ok(`les ${publics.length} espaces publics de schema.sql = ESPACES_PUBLICS : ${publics.join(', ')}`);
}

console.log('— B bis. Le chemin HTTP direct du téléphone (storage.js)');
{
  const code = sansCommentaires(lire('src/lib/storage.js'));
  const adresses = [...code.matchAll(/\/storage\/v1\/object[^`'"\s]*/g)].map((m) => m[0]);
  if (adresses.length === 0) ko('aucune adresse /storage/v1/object trouvée : le contrôle ne lit rien');
  const deplace = adresses.filter((a) => /\/(move|copy)\b/.test(a));
  if (deplace.length) ko(`adresse de déplacement ou de copie : ${deplace.join(', ')}`);
  else ok(`${adresses.length} adresse(s) d’envoi, aucune vers move ou copy`);
  const methodes = [...code.matchAll(/httpMethod\s*:\s*'([A-Z]+)'/g)].map((m) => m[1]);
  if (methodes.length === 0) ko('aucune méthode HTTP déclarée pour l’envoi direct');
  else if (methodes.some((m) => m !== 'POST')) ko(`méthode HTTP autre que POST : ${methodes.join(', ')} (PUT remplace un fichier)`);
  else ok('l’envoi direct est un POST (créer, jamais remplacer)');
  if (/upsert\s*:\s*false/.test(code)) ok('le client Supabase envoie avec `upsert: false`');
  else ko('storage.js doit envoyer avec `upsert: false` explicitement');
}

/* « B bis » ÉTENDU À TOUT src/ (2c-4b, commit 4, cahier v3 §6.3, CTL-7).
   Un envoi au client télécharge des fichiers PRIVÉS (le document du devis,
   ses pièces) : il les lit par une ADRESSE SIGNÉE d'une minute, jamais par
   un téléchargement authentifié, que le réseau de diffusion peut servir de
   son cache (MESURÉ sur la vraie base le 14/12, 2c-3b-3). Ce contrôle lit
   l'ARBRE syntaxique (TypeScript), donc ni un commentaire ni un texte
   d'aide ne le trompent, et il refuse, partout dans src/ :
     - `/storage/v1/object` ailleurs qu'à ses DEUX places de `storage.js`
       (l’envoi d’un fichier par `envoiTelephone`, l’envoi du document d’un
       devis par `envoyerLeDocumentDuDevis`) ;
     - `object/authenticated` (le téléchargement authentifié), partout ;
     - un en-tête (`headers`, `Authorization`) dans les options d'un
       `downloadFileAsync` ;
   et il FIGE la liste FERMÉE des appels à `adresseTemporaire` : leur
   fonction, leur texte exact, et l'enveloppe `avecDelai`. Les deux formes
   de 2c-4b — le document d'un devis (`adresseDuDocument`) et une pièce
   (`adresseDUnePiece`), d'UNE minute — y sont une fois chacune ; une forme
   d'une heure, ou l'espace par défaut, ou un autre chemin, rougit. */
const ADRESSES_DU_STOCKAGE = Object.freeze([
  'src/lib/storage.js › envoiTelephone : /storage/v1/object/${bucket}/${encodeURI(chemin)}',
  'src/lib/storage.js › envoyerLeDocumentDuDevis : /storage/v1/object/devis/${encodeURI(cheminDuDocument(proId, devisId))}',
]);
const APPELS_D_ADRESSE_TEMPORAIRE = Object.freeze([
  "src/lib/api.js › adresseDuLogoSupabase : adresseTemporaire(chemin, 3600, 'logos')",
  "src/lib/api.js › documentDuDevisEncoreLa : avecDelai(adresseTemporaire(cheminDuDocument(currentUserId, devisId), 60, 'devis'), …)",
  "src/lib/api.js › adresseDuDocument : avecDelai(adresseTemporaire(cheminDuDocument(proId, devisId), 60, 'devis'), …)",
  "src/lib/api.js › adresseDUnePiece : avecDelai(adresseTemporaire(chemin, 60, 'documents'), …)",
]);
console.log('— B bis (2c-4b). Tout src/ : les adresses du stockage, le téléchargement authentifié, les adresses signées');
{
  const adresses = [];
  const authentifies = [];
  const enTetes = [];
  let telechargements = 0;
  const appels = [];
  const imprimeur = ts.createPrinter({ removeComments: true });
  for (const f of fichiers) {
    const nom = f.replace(RACINE + '/', '');
    const texte = readFileSync(f, 'utf8');
    const sf = ts.createSourceFile(nom, texte, ts.ScriptTarget.Latest, true, /\.tsx?$/.test(f) ? ts.ScriptKind.TSX : ts.ScriptKind.JSX);
    const imprime = (n) => imprimeur.printNode(ts.EmitHint.Unspecified, n, sf).replace(/\s+/g, ' ').trim();
    const pile = [];
    const nomDe = (n) => {
      if ((ts.isFunctionDeclaration(n) || ts.isMethodDeclaration(n)) && n.name) return n.name.getText(sf);
      if ((ts.isArrowFunction(n) || ts.isFunctionExpression(n)) && n.parent && ts.isVariableDeclaration(n.parent)) return n.parent.name.getText(sf);
      return null;
    };
    const visite = (n) => {
      const fn = nomDe(n);
      if (fn) pile.push(fn);
      const ou = pile.length ? pile[pile.length - 1] : '(fichier)';
      if (ts.isStringLiteral(n) || ts.isNoSubstitutionTemplateLiteral(n) || ts.isTemplateExpression(n)) {
        const t = ts.isTemplateExpression(n) ? n.getText(sf).slice(1, -1) : n.text;
        if (/object\/authenticated|\/authenticated\//.test(t)) authentifies.push(`${nom} › ${ou}`);
        for (const m of t.matchAll(/\/?storage\/v1\/object[^`'"]*/g)) adresses.push(`${nom} › ${ou} : ${m[0]}`);
        if (!/storage\/v1\/object/.test(t) && /storage\/v1/.test(t)) adresses.push(`${nom} › ${ou} : ${t}`);
      }
      if (ts.isCallExpression(n)) {
        const e = n.expression;
        const appele = ts.isIdentifier(e) ? e.text : (ts.isPropertyAccessExpression(e) ? e.name.text : null);
        if (appele === 'downloadFileAsync') {
          telechargements += 1;
          const args = n.arguments.map((a) => a.getText(sf)).join(', ');
          if (/\bheaders\b|authorization/i.test(args)) enTetes.push(`${nom} › ${ou} : downloadFileAsync(${args.replace(/\s+/g, ' ')})`);
        }
        if (appele === 'adresseTemporaire' && ts.isIdentifier(e)) {
          const p = n.parent;
          const enveloppe = p && ts.isCallExpression(p) && ts.isIdentifier(p.expression) && p.expression.text === 'avecDelai' && p.arguments[0] === n;
          appels.push(`${nom} › ${ou} : ${enveloppe ? `avecDelai(${imprime(n)}, …)` : imprime(n)}`);
        }
      }
      ts.forEachChild(n, visite);
      if (fn) pile.pop();
    };
    visite(sf);
  }
  const memes = (a, b) => JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
  if (memes(adresses, ADRESSES_DU_STOCKAGE)) {
    ok(`/storage/v1/object : ${adresses.length} adresses, à leurs deux places de storage.js, et nulle part ailleurs dans src/`);
  } else {
    ko(`/storage/v1 dans src/ hors de ses deux places de storage.js — trouvé : ${adresses.join(' ; ') || 'aucune'} `
      + `— attendu : ${ADRESSES_DU_STOCKAGE.join(' ; ')}`);
  }
  if (authentifies.length) ko(`téléchargement authentifié (object/authenticated) : ${authentifies.join(' ; ')} — un fichier privé se lit par une adresse SIGNÉE neuve`);
  else ok('aucune adresse « object/authenticated » dans src/ (jamais un téléchargement authentifié)');
  if (telechargements === 0) ko('aucun `downloadFileAsync` trouvé dans src/ : le contrôle ne lit rien');
  else if (enTetes.length) ko(`en-tête dans les options d’un téléchargement : ${enTetes.join(' ; ')} — un téléchargement ne porte aucun jeton, son adresse est signée`);
  else ok(`${telechargements} \`downloadFileAsync\`, aucun en-tête (ni headers ni Authorization) dans leurs options`);
  if (memes(appels, APPELS_D_ADRESSE_TEMPORAIRE)) {
    ok(`${appels.length} appels à adresseTemporaire, la liste FERMÉE : le document d’un devis et une pièce, d’une minute, une fois chacun (CTL-7)`);
  } else {
    const manquent = APPELS_D_ADRESSE_TEMPORAIRE.filter((x) => !appels.includes(x));
    const enTrop = appels.filter((x) => !APPELS_D_ADRESSE_TEMPORAIRE.includes(x));
    ko(`appels à adresseTemporaire hors de la liste fermée — manquent : ${manquent.join(' ; ') || 'aucun'} — en trop : ${enTrop.join(' ; ') || 'aucun'} `
      + `(ou un appel en double : ${appels.length} trouvés, ${APPELS_D_ADRESSE_TEMPORAIRE.length} attendus)`);
  }
}

console.log('— D. Le badge suspendu : la règle de l’écran tourne sur les cas de l’essai');
const V = await importer('src/lib/verification.js');
{
  const A = {
    verifie: true, verifieLe: '2026-01-01T00:00:00Z', verificationStatut: 'verifie',
    kbis: { valide: true, maj: '03/2026' }, assurance: { valide: true, expire: '12/2026' },
    kbisPath: 'a/kbis-1.pdf', assurancePath: 'a/assurance-1.pdf', rgePath: 'a/rge-1.pdf',
  };
  const T = '2026-10-25T10:00:00Z';
  const cas = [
    ['C1 — Kbis validé remplacé : badge suspendu, pièce suspendue, en attente',
      () => { const r = V.apresEnvoiDesPieces(A, { kbisPath: 'a/kbis-2.pdf' }, T);
        return !r.verifie && !r.kbis.valide && r.assurance.valide && r.verificationStatut === 'en_attente'
          && r.badgeSuspenduLe === T && r.verifieLe === null && V.metiersFiges(r); }],
    ['C1 — l’avertissement s’affiche avant l’envoi',
      () => V.envoiSuspendLeBadge(A, { kbis: true }) && V.envoiSuspendLeBadge(A, { assurance: true })],
    ['C5 — le MÊME chemin ne change rien',
      () => { const r = V.apresEnvoiDesPieces(A, { kbisPath: 'a/kbis-1.pdf' }, T);
        return r.verifie && !r.badgeSuspenduLe && r.verificationStatut === 'verifie'; }],
    ['C6 — vérifié SANS fichier : le premier envoi suspend',
      () => { const r = V.apresEnvoiDesPieces({ ...A, kbisPath: null, assurancePath: null }, { kbisPath: 'a/k9.pdf' }, T);
        return !r.verifie && r.badgeSuspenduLe === T && r.verificationStatut === 'en_attente'; }],
    ['C8 — non vérifié, pièce validée remplacée : pièce suspendue, aucun badge à suspendre',
      () => { const B = { ...A, verifie: false, assurance: { valide: false }, verificationStatut: 'en_attente' };
        const r = V.apresEnvoiDesPieces(B, { kbisPath: 'a/kbis-2.pdf' }, T);
        return !r.kbis.valide && !r.badgeSuspenduLe && !V.envoiSuspendLeBadge(B, { kbis: true }); }],
    ['D1 — un envoi RGE seul ne touche ni au badge, ni au statut, ni à l’avertissement',
      () => { const r = V.apresEnvoiDesPieces(A, { rgePath: 'a/rge-2.pdf', rge: { declare: true, numero: 'X' } }, T);
        return r.verifie && r.verificationStatut === 'verifie' && !r.badgeSuspenduLe && !V.envoiSuspendLeBadge(A, {}); }],
    ['les métiers sont figés pour un badge accordé ou suspendu, libres sinon',
      () => V.metiersFiges(A) && V.metiersFiges({ verifie: false, badgeSuspenduLe: T })
        && !V.metiersFiges({ verifie: false, badgeSuspenduLe: null })],
  ];
  for (const [nom, f] of cas) {
    let r = false;
    try { r = f(); } catch (e) { r = false; }
    if (r) ok(nom); else ko(nom);
  }
}

/* LES 768 CAS DE LA BASE (relecture « écran », E3) : le contrôle ne faisait
   tourner que sept cas écrits à la main — ni la première pièce d'un artisan
   non vérifié (le cas le plus courant), ni une déclaration RGE jointe.
   `supabase/cas-badge.json` range ce que le VRAI déclencheur fait de chaque
   situation (`scripts/generer-cas-badge.mjs`) ; la règle de l'écran doit
   rendre la même fiche, et prévenir exactement quand la base notifie. */
console.log('— D (suite). La règle de l’écran rend ce que la base a rendu, sur supabase/cas-badge.json');
{
  let donnees = null;
  try { donnees = JSON.parse(lire('supabase/cas-badge.json')); } catch (e) { donnees = null; }
  const liste = (donnees && Array.isArray(donnees.cas)) ? donnees.cas : [];
  if (liste.length < 768) ko(`supabase/cas-badge.json : ${liste.length} cas au lieu de 768 — le contrôle ne lit rien`);
  const T = '2026-10-25T10:00:00Z';
  const versPro = (f) => ({
    verifie: f[0], verifieLe: f[1] ? '2026-10-01T00:00:00Z' : null, verificationStatut: f[2],
    kbis: { valide: f[3], maj: f[4] }, assurance: { valide: f[5], expire: f[6] },
    kbisPath: f[7], assurancePath: f[8], rgePath: f[9], badgeSuspenduLe: f[10] ? '2026-10-20T10:00:00Z' : null,
  });
  const versFiche = (p) => [!!p.verifie, p.verifieLe ? 1 : 0, p.verificationStatut, !!(p.kbis && p.kbis.valide),
    (p.kbis && p.kbis.maj) || null, !!(p.assurance && p.assurance.valide), (p.assurance && p.assurance.expire) || null,
    p.kbisPath || null, p.assurancePath || null, p.rgePath || null, p.badgeSuspenduLe ? 1 : 0];
  const ecarts = []; const avertissements = [];
  for (const [n, avant, envoi, apres, notif] of liste) {
    const pro = versPro(avant);
    const [kbisPath, assurancePath, rgePath] = envoi;
    const rendu = versFiche(V.apresEnvoiDesPieces(pro,
      { kbisPath, assurancePath, rgePath, rge: { declare: true, numero: 'QB/1', expire: '12/2027' } }, T));
    if (JSON.stringify(rendu) !== JSON.stringify(apres)) ecarts.push(`cas ${n} : écran ${JSON.stringify(rendu)} / base ${JSON.stringify(apres)}`);
    const previent = V.envoiSuspendLeBadge(pro, { kbis: !!kbisPath, assurance: !!assurancePath });
    if (previent !== (notif === 1)) avertissements.push(`cas ${n} : l’écran ${previent ? 'prévient' : 'ne prévient pas'}, la base ${notif ? 'notifie' : 'ne notifie pas'}`);
  }
  if (liste.length && ecarts.length === 0) ok(`${liste.length} cas : la fiche rendue par l’écran est celle de la base`);
  else if (liste.length) ko(`${ecarts.length} écart(s), dont : ${ecarts.slice(0, 3).join(' | ')}`);
  if (liste.length && avertissements.length === 0) ok(`${liste.length} cas : l’avertissement avant envoi part exactement quand la base suspend le badge`);
  else if (liste.length) ko(`${avertissements.length} écart(s) d’avertissement, dont : ${avertissements.slice(0, 3).join(' | ')}`);
}

console.log('— D bis. La base tient les cinq points de la décision D4');
{
  const corps = (nom) => {
    const i = schema.search(new RegExp(`create or replace function public\\.${nom}\\(`));
    if (i < 0) return '';
    const debut = schema.indexOf('$$', i);
    const fin = schema.indexOf('$$', debut + 2);
    return schema.slice(debut, fin);
  };
  const tpp = corps('tient_le_profil_pro');
  const branche = tpp.slice(tpp.search(/if tg_op = 'UPDATE' and auth\.uid\(\) is not null and auth\.uid\(\) = new\.id then/));
  const verifs = [
    ['la colonne `badge_suspendu_le` existe', /add column if not exists badge_suspendu_le timestamptz/.test(schema)],
    ['le titulaire ne l’écrit pas : remise à l’ancienne valeur (UPDATE) et à vide (INSERT)',
      /new\.badge_suspendu_le\s*:=\s*old\.badge_suspendu_le/.test(branche)
      && /tg_op = 'INSERT'[\s\S]*?new\.badge_suspendu_le\s*:=\s*null[\s\S]*?end if;/.test(tpp)],
    ['une pièce VALIDÉE dont le chemin change est suspendue (Kbis et assurance)',
      /old\.kbis_valide and new\.kbis_url is distinct from old\.kbis_url/.test(branche)
      && /old\.assurance_valide and new\.assurance_url is distinct from old\.assurance_url/.test(branche)
      && /new\.kbis_valide\s*:=\s*false/.test(branche) && /new\.assurance_valide\s*:=\s*false/.test(branche)],
    ['si le badge était accordé : suspendu, daté par la BASE, et une notification',
      /if old\.verifie then[\s\S]*?new\.verifie\s*:=\s*false[\s\S]*?new\.badge_suspendu_le\s*:=\s*clock_timestamp\(\)[\s\S]*?insert into public\.notifications[\s\S]*?'verification_suspendue'/.test(branche)],
    ['un Kbis retiré sans autre pièce sort « non soumis », pas « en attente »',
      /new\.verification_statut\s*:=\s*case\s+when new\.kbis_url is not null or new\.assurance_url is not null then 'en_attente'\s+else 'non_soumis'/.test(branche)],
    ['le verrou des métiers tient PENDANT la suspension',
      /old\.verifie or old\.badge_suspendu_le is not null/.test(corps('tient_les_metiers'))],
    ['la suspension s’efface quand le badge est rendu ou refusé',
      (() => { const c = corps('synchronise_verification');
        return (c.match(/new\.badge_suspendu_le\s*:=\s*null/g) || []).length >= 2 && /'refuse'/.test(c); })()],
    ['l’écran fige les métiers par `metiersFiges()` et prévient avant l’envoi, avec les DEUX pièces choisies',
      (() => { const e = sansCommentaires(lire('src/screens/ProfilEditScreen.js'));
        return /verrouille=\{metiersFiges\(profil\)\}/.test(e)
          && /envoiSuspendLeBadge\(profil,\s*\{\s*kbis:\s*!!kbis,\s*assurance:\s*!!assurance\s*\}\)\s*&&/.test(e)
          && /\{AVERTISSEMENT_SUSPENSION\}/.test(e); })()],
    ['l’état local suit la base après l’envoi (`apresEnvoiDesPieces`, avec ce qui part vraiment)',
      (() => { const a = sansCommentaires(lire('src/OpusApp.js'));
        return /\[myProId\]:\s*apresEnvoiDesPieces\(prev\[myProId\],\s*\{\s*kbisPath,\s*assurancePath,\s*rgePath,\s*rge\s*\}\)/.test(a)
          && /envoiSuspendLeBadge\(avant,\s*\{\s*kbis:\s*!!kbisPath,\s*assurance:\s*!!assurancePath\s*\}\)/.test(a); })()],
    ['l’application LIT `badge_suspendu_le` sur sa propre fiche (sinon, après rechargement, des métiers modifiables que la base refusera)',
      (() => { const a = sansCommentaires(lire('src/lib/api.js'));
        /* Depuis le lot S-d : par `ma_fiche_pro()`, la seule porte vers les
           colonnes privées de SA fiche, fusionnée à elle seule ; et jamais
           dans la liste que tous les téléphones reçoivent. */
        const prives = (a.match(/function champsPrivesDeMaFiche\(row\) \{[\s\S]*?\n\}/) || [''])[0];
        return /supabase\.rpc\('ma_fiche_pro'\)\.maybeSingle\(\)/.test(a)
          && /badgeSuspenduLe:\s*row\.badge_suspendu_le \|\| null/.test(prives)
          && /if \(pros\[uid\]\) \{\s*if \(ficheRes\.error\) throw ficheRes\.error;\s*if \(ficheRes\.data\) pros\[uid\] = \{ \.\.\.pros\[uid\], \.\.\.champsPrivesDeMaFiche\(ficheRes\.data\) \};/.test(a)
          && !/COLONNES_PRO_LISTE\s*=[^;]*badge_suspendu_le/.test(a); })()],
    ['une fiche ne range que les pièces de SON dossier (`pro_pieces_dossier_check`, les trois pièces)',
      /add constraint pro_pieces_dossier_check[\s\S]{0,400}?kbis_url is null or split_part\(kbis_url, '\/', 1\) = id::text[\s\S]{0,200}?assurance_url is null or split_part\(assurance_url, '\/', 1\) = id::text[\s\S]{0,200}?rge_url is null or split_part\(rge_url, '\/', 1\) = id::text/.test(schema)],
    ['valider une pièce RETIRÉE est refusé (OP024 dans `admin_verifier_pro`)',
      /if \(p_kbis is true and le_kbis is null\) or \(p_assurance is true and l_assurance is null\) then[\s\S]{0,300}?errcode = 'OP024'/.test(corps('admin_verifier_pro'))],
    ['l’écran valide la pièce qu’il a VUE (`admin_valider_pieces` compare les chemins, OP024, appelée par l’application)',
      (() => { const c = corps('admin_valider_pieces');
        const a = sansCommentaires(lire('src/lib/api.js'));
        return /\(p_kbis is true and le_kbis is distinct from p_kbis_vu\)\s*or \(p_assurance is true and l_assurance is distinct from p_assurance_vu\)/.test(c)
          && /errcode = 'OP024'/.test(c) && /for update/.test(c) && /perform public\.admin_verifier_pro\(/.test(c)
          && /'public\.admin_valider_pieces\(uuid, text, text, boolean, boolean, boolean, text\)'/.test(schema)
          && /rpc\('admin_valider_pieces',[\s\S]{0,200}?p_kbis_vu[\s\S]{0,80}?p_assurance_vu/.test(a)
          && !/rpc\('admin_verifier_pro'/.test(a); })()],
    ['la suspension ne lève pas OP009 (`rattacher_mon_siret`)',
      /p\.verifie or p\.badge_suspendu_le is not null/.test(corps('rattacher_mon_siret'))],
    ['la fiche suspendue passe EN TÊTE de la file de l’administration',
      /order by \(p\.badge_suspendu_le is not null\) desc/.test(corps('admin_file_verifications'))],
    ['la notification dit la suspension sans promettre l’issue, et dit le retrait quand une pièce est retirée',
      (() => { const t = (schema.match(/'verification_suspendue',\s*case[\s\S]*?end\);/) || [''])[0];
        return /vous avez retiré une pièce/.test(t) && (t.match(/le rende ou le refuse/g) || []).length >= 1
          && !/reviendra|le temps que/.test(t); })()],
    ['`en_attente` ne part qu’avec une pièce d’existence ou d’assurance',
      /if \(kbisPath \|\| assurancePath\) patch\.verification_statut = 'en_attente'/.test(sansCommentaires(lire('src/lib/api.js')))],
    ['l’essai SQL du lot existe et éprouve la suspension, le verrou et le stockage',
      (() => { let t = ''; try { t = lire('supabase/essais-section-51a.sql').replace(/^\s*--.*$/gm, ''); } catch (e) { return false; }
        return /verification_suspendue/.test(t) && /tant que votre badge est suspendu/.test(t)
          && /on conflict \(bucket_id, name\) do update/.test(t) && /set bucket_id = 'publications'/.test(t); })()],
  ];
  for (const [nom, v] of verifs) { if (v) ok(nom); else ko(nom); }
}

console.log('— E. La phrase du 409 passe AVANT celle du 23505 (la fonction est appelée)');
{
  const E = await importer('src/lib/erreurs.js');
  const telephone = E.messageClair(new Error('Envoi refusé par Supabase : The resource already exists'), 'Votre pièce');
  const nav = new Error('The resource already exists'); nav.statusCode = '409';
  const navigateur = E.messageClair(nav, 'Votre pièce');
  const doublon = E.messageClair({ message: 'duplicate key value violates unique constraint "x_pkey"', code: '23505' }, 'Votre ligne');
  if (/ne remplace\s+jamais un fichier/.test(telephone) && /ne remplace\s+jamais un fichier/.test(navigateur))
    ok('un 409 du stockage (téléphone et navigateur) dit qu’Opus ne remplace jamais un fichier');
  else ko(`un 409 du stockage est mal traduit : « ${telephone} » / « ${navigateur} »`);
  if (/depuis un autre appareil/.test(doublon) && !/fichier/.test(doublon)) ok('un 23505 garde sa propre phrase');
  else ko(`un 23505 a perdu sa phrase : « ${doublon} »`);
  /* BASE-M2-1 (relecture du 05/12) : « Bucket not found » et le 413 du
     stockage, sous les DEUX formes (le téléphone enveloppe, le navigateur
     rend le message et `statusCode`) — jamais l'anglais à l'écran, et un
     « Object not found » (un autre 404) ne prend pas la phrase de l'espace. */
  const navBucket = new Error('Bucket not found'); navBucket.statusCode = '404';
  const nav413 = new Error('The object exceeded the maximum allowed size'); nav413.statusCode = '413';
  const formes = [
    E.messageClair(new Error('Envoi refusé par Supabase : Bucket not found'), 'L’envoi du logo'),
    E.messageClair(navBucket, 'L’envoi du logo'),
    E.messageClair(new Error('Envoi refusé par Supabase : The object exceeded the maximum allowed size'), 'Votre pièce'),
    E.messageClair(nav413, 'Votre pièce'),
    E.messageClair(Object.assign(new Error('Payload too large'), { statusCode: '413' }), 'Votre pièce'),
  ];
  const objetAbsent = E.messageClair(Object.assign(new Error('Object not found'), { statusCode: '404' }), 'Votre pièce');
  if (/l’espace de stockage n’existe pas encore dans la base d’Opus/.test(formes[0]) && /l’espace de stockage n’existe pas encore/.test(formes[1])
    && formes.slice(2, 5).every((t) => /dépasse la taille que le stockage d’Opus accepte/.test(t))
    && formes.every((t) => !/bucket|exceeded|payload/i.test(t))
    && !/espace de stockage/.test(objetAbsent))
    ok('« Bucket not found » et le 413 du stockage sont traduits sous les deux formes (téléphone, navigateur), et un autre 404 garde sa phrase');
  else ko(`« Bucket not found » ou le 413 mal traduits : ${formes.map((t) => `« ${t} »`).join(' / ')} ; 404 objet : « ${objetAbsent} »`);
}

console.log('— F. Le ménage de compte, FAIT TOURNER (la fonction Edge `compte`, dans un processus à part)');
{
  /* Un banc qui PLANTE ne vérifie rien : il doit écrire sa dernière ligne,
     `BANC <n> <échecs>`, et en avoir écrit assez. */
  const lance = spawnSync(process.execPath, [ICI, RACINE, '--banc-compte'], {
    cwd: RACINE, encoding: 'utf8', timeout: 60000,
  });
  const sortie = `${lance.stdout || ''}`;
  process.stdout.write(sortie.split('\n').filter((l) => !/^BANC /.test(l)).join('\n'));
  if (!sortie.endsWith('\n')) process.stdout.write('\n');
  const fin = (sortie.match(/^BANC (\d+) (\d+)$/m) || []);
  const nb = Number(fin[1] || 0);
  echecs += Number(fin[2] || 0);
  if (lance.status === 0 && fin.length === 3 && nb >= 25) ok(`le banc a tourné jusqu’au bout : ${nb} vérifications`);
  else ko(`le banc de \`compte\` n’est pas allé au bout : code ${lance.status}, ${nb} vérifications${lance.stderr ? ` — ${lance.stderr.slice(0, 600)}` : ''}`);
}

/* ================================================================== */
/*  F.2 bis (2c-3b-4b, plan v2 §C.2, §F.2 bis) — L'ENVOI DU DOCUMENT    */
/*  D'UN DEVIS VALIDÉ, LU DANS L'ARBRE de `envoyerLeDocumentDuDevis` :   */
/*  un POST au premier plan (N1), sans `x-upsert` ni aucun en-tête de    */
/*  plus — le message dit ce qui est EN TROP (N2) —, le type EXACT       */
/*  (N3), écrits SUR PLACE (B11 : un objet construit à part échapperait  */
/*  à la lecture) ; la taille jugée AVANT l'envoi ; « déjà là » branché. */
/* ================================================================== */
console.log('— F.2 bis. L’envoi du document d’un devis validé (storage.js)');
{
  const fichierSto = 'src/lib/storage.js';
  const sf = ts.createSourceFile(fichierSto, lire(fichierSto), ts.ScriptTarget.Latest, true, ts.ScriptKind.JSX);
  const imp = ts.createPrinter({ removeComments: true });
  const texte = (n) => imp.printNode(ts.EmitHint.Unspecified, n, sf).replace(/\s+/g, ' ').trim();
  let fn = null;
  const chercher = (n) => {
    if (!fn && ts.isFunctionDeclaration(n) && n.name && n.name.text === 'envoyerLeDocumentDuDevis') fn = n;
    ts.forEachChild(n, chercher);
  };
  chercher(sf);
  if (!fn || !fn.body) ko('F.2 bis : `envoyerLeDocumentDuDevis` introuvable dans storage.js — le contrôle ne lit rien');
  else {
    const instr = [...fn.body.statements].map(texte);
    const envois = [];
    const visiter = (n) => {
      if (ts.isCallExpression(n) && ts.isPropertyAccessExpression(n.expression) && n.expression.name.text === 'upload') envois.push(n);
      ts.forEachChild(n, visiter);
    };
    visiter(fn);
    const nomDe = (p) => (ts.isIdentifier(p.name) || ts.isStringLiteral(p.name) ? p.name.text : null);
    const proprietesDe = (o) => (o && ts.isObjectLiteralExpression(o) ? o.properties : []);
    if (envois.length !== 1) ko(`F.2 bis : ${envois.length} appel(s) à \`.upload(\` — UN seul, avec ses options écrites sur place, est attendu`);
    else {
      const options = envois[0].arguments[1];
      const surPlace = !!options && ts.isObjectLiteralExpression(options);
      const opts = proprietesDe(options);
      const etalees = opts.filter((p) => !ts.isPropertyAssignment(p)).length;
      const parNom = Object.fromEntries(opts.filter(ts.isPropertyAssignment).map((p) => [nomDe(p), p.initializer]));
      /* N1 : au PREMIER PLAN — une session d'arrière-plan resterait en
         attente sans fin hors ligne (2c-3a), et la chaîne aussi. */
      if (surPlace && parNom.sessionType && texte(parNom.sessionType) === "'foreground'") ok('F.2 bis (N1) l’envoi se fait au premier plan (`sessionType: \'foreground\'`)');
      else ko(`F.2 bis (N1) \`sessionType: 'foreground'\` attendu, écrit sur place : ${parNom.sessionType ? texte(parNom.sessionType) : 'absent'}`);
      if (surPlace && parNom.httpMethod && texte(parNom.httpMethod) === "'POST'") ok('F.2 bis l’envoi est un POST (créer, jamais remplacer)');
      else ko(`F.2 bis \`httpMethod: 'POST'\` attendu : ${parNom.httpMethod ? texte(parNom.httpMethod) : 'absent'}`);
      /* N2, N3 : les en-têtes, EXACTEMENT ces quatre, écrits sur place. */
      const ATTENDUS = ['Authorization', 'apikey', 'Content-Type', 'cache-control'];
      const entetes = parNom.headers;
      const ep = proprietesDe(entetes);
      const noms = ep.filter(ts.isPropertyAssignment).map(nomDe);
      const enTrop = noms.filter((n) => !ATTENDUS.includes(n));
      const manquent = ATTENDUS.filter((n) => !noms.includes(n));
      const etaleesEntetes = ep.filter((p) => !ts.isPropertyAssignment(p)).length;
      if (!surPlace || etalees || !entetes || !ts.isObjectLiteralExpression(entetes) || etaleesEntetes) {
        ko(`F.2 bis (B11) les options et les en-têtes de l’envoi doivent être écrits SUR PLACE, sans rien d’étalé : options ${surPlace ? 'sur place' : 'construites à part'}, ${etalees} étalée(s) ; en-têtes ${entetes && ts.isObjectLiteralExpression(entetes) ? 'sur place' : 'construits à part'}, ${etaleesEntetes} étalé(s)`);
      } else if (enTrop.length || manquent.length) {
        ko(`F.2 bis (N2) les en-têtes de l’envoi : ${enTrop.length ? `EN TROP : ${enTrop.join(', ')}` : ''}${enTrop.length && manquent.length ? ' ; ' : ''}${manquent.length ? `manquent : ${manquent.join(', ')}` : ''}`);
      } else ok('F.2 bis (N2) exactement quatre en-têtes — Authorization, apikey, Content-Type, cache-control —, aucun `x-upsert`');
      const ct = ep.find((p) => ts.isPropertyAssignment(p) && nomDe(p) === 'Content-Type');
      if (ct && texte(ct.initializer) === "'application/pdf'") ok('F.2 bis (N3) le type annoncé est EXACTEMENT `application/pdf` (le rangement refuse toute autre écriture, OP034)');
      else ko(`F.2 bis (N3) \`'Content-Type': 'application/pdf'\` attendu, au caractère près : ${ct ? texte(ct.initializer) : 'absent'}`);
      /* La taille jugée AVANT l'envoi : par le nombre que la fabrique a
         rendu, puis par le fichier lui-même. */
      const iEnvoi = instr.findIndex((x) => x.includes('.upload('));
      const iOctets = instr.indexOf("if (Number.isFinite(octets) && octets > TAILLE_MAX_DU_DOCUMENT) return { ok: false, tropLourd: true, raison: 'trop_lourd' };");
      const iFichier = instr.findIndex((x) => x.startsWith('try { fichier = new File(uri); const taille = fichier.size || 0; if (taille > TAILLE_MAX_DU_DOCUMENT) return { ok: false, tropLourd: true'));
      if (iOctets >= 0 && iFichier > iOctets && iEnvoi > iFichier) ok('F.2 bis la taille est jugée AVANT l’envoi : le nombre rendu par la fabrique, puis le fichier lui-même (« trop lourd », jamais un envoi refusé à 10 Mo)');
      else ko(`F.2 bis la taille doit être jugée avant l’envoi (octets, puis le fichier) : ${JSON.stringify({ iOctets, iFichier, iEnvoi })}`);
      /* « Déjà là » branché, juste après le succès. */
      const iDeja = instr.indexOf('if (estDejaLa(statut, corps)) return { ok: true, dejaLa: true };');
      const iCorps = instr.indexOf('const corps = resultat ? resultat.body : null;');
      if (iDeja > iEnvoi && iCorps >= 0 && iCorps < iDeja) ok('F.2 bis « déjà là » (`estDejaLa`) est branché sur la réponse de l’envoi, avec son corps');
      else ko(`F.2 bis \`if (estDejaLa(statut, corps)) return { ok: true, dejaLa: true };\` attendu après l’envoi : ${JSON.stringify({ iEnvoi, iCorps, iDeja })}`);
    }
  }
}

console.log(echecs ? `\n${echecs} défaut(s).` : '\nAucun défaut.');
process.exit(echecs ? 1 : 0);

/* ==================================================================== */
/*  LE BANC DE `compte` — la fonction Edge, transpilée et EXÉCUTÉE      */
/* ==================================================================== */
async function bancCompte() {
  const ecrire = (ligne) => process.stdout.write(`${ligne}\n`);
  let nb = 0;
  let ko2 = 0;
  const verifierB = (nom, cond, detail = '') => {
    nb += 1;
    if (cond) { ecrire(`  ✔ ${nom}`); return; }
    ko2 += 1;
    ecrire(`  ✘ ${nom}${detail ? `\n      ${String(detail).slice(0, 500)}` : ''}`);
  };

  /* --- la fonction, transpilée, son import du client remplacé --------- */
  const source = lire('supabase/functions/compte/index.ts');
  let js = ts.transpileModule(source, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const avant = js;
  js = js.replace(/import \{[^}]*\} from 'npm:@supabase\/supabase-js@[^']+';/, 'const { createClient } = globalThis.__banc;');
  if (js === avant || js.includes('npm:@supabase')) {
    verifierB('le banc a pu remplacer l’import du client Supabase', false);
    ecrire(`BANC ${nb} ${ko2}`);
    return;
  }
  const dossier = mkdtempSync(join(tmpdir(), 'opus-banc-compte-'));
  const fichier = join(dossier, 'index.mjs');
  writeFileSync(fichier, js);

  /* --- le journal de la fonction : capturé, jamais affiché ------------- */
  let journal = [];
  console.log = (...a) => journal.push(['log', a.map(String).join(' ')]);
  console.error = (...a) => journal.push(['error', a.map(String).join(' ')]);
  console.warn = (...a) => journal.push(['warn', a.map(String).join(' ')]);

  /* --- le stockage simulé ---------------------------------------------- */
  const MOI = 'a5400000-0000-4000-8000-00000000000a';
  /* E : l'état d'une scène — les fichiers de chaque espace (chemins
     complets), les espaces dont `list()` échoue, les appels reçus. */
  let E;
  const nouvelleScene = (fichiers = {}, options = {}) => {
    E = {
      fichiers, listeEnErreur: options.listeEnErreur || [], suppressionEnErreur: options.suppressionEnErreur || [],
      supprimerCompteEnErreur: !!options.supprimerCompteEnErreur,
      listes: [], suppressions: [], comptesSupprimes: [], getUser: [],
    };
    journal = [];
  };
  const lister = (espace, prefixe, opts) => {
    E.listes.push({ espace, prefixe, limite: opts && opts.limit });
    if (E.listeEnErreur.includes(espace)) return { data: null, error: { message: `liste refusée (${espace})` } };
    const tous = (E.fichiers[espace] || []).filter((c) => c.startsWith(`${prefixe}/`));
    const entrees = new Map();
    for (const c of tous) {
      const reste = c.slice(prefixe.length + 1);
      const i = reste.indexOf('/');
      if (i < 0) entrees.set(reste, { name: reste, id: `id-${c}` });
      else if (!entrees.has(reste.slice(0, i))) entrees.set(reste.slice(0, i), { name: reste.slice(0, i), id: null });
    }
    /* Comme le vrai stockage : au plus `limit` entrées par appel. */
    const limite = opts && Number.isInteger(opts.limit) ? opts.limit : 100;
    return { data: [...entrees.values()].slice(0, limite), error: null };
  };
  globalThis.__banc = {
    createClient: () => ({
      auth: {
        getUser: async (jeton) => {
          E.getUser.push(jeton);
          return jeton === 'jeton-de-A'
            ? { data: { user: { id: MOI } }, error: null }
            : { data: { user: null }, error: { message: 'invalid JWT' } };
        },
        admin: {
          deleteUser: async (id) => {
            E.comptesSupprimes.push(id);
            return { error: E.supprimerCompteEnErreur ? { message: 'refus du serveur' } : null };
          },
        },
      },
      storage: {
        from: (espace) => ({
          list: async (prefixe, opts) => lister(espace, prefixe, opts),
          remove: async (chemins) => {
            E.suppressions.push({ espace, chemins: [...chemins] });
            if (E.suppressionEnErreur.includes(espace)) return { data: null, error: { message: `suppression refusée (${espace})` } };
            E.fichiers[espace] = (E.fichiers[espace] || []).filter((c) => !chemins.includes(c));
            return { data: chemins.map((c) => ({ name: c })), error: null };
          },
        }),
      },
    }),
  };
  let traiter = null;
  globalThis.Deno = {
    env: { get: (k) => ({ SUPABASE_URL: 'https://banc.supabase.co', SUPABASE_SERVICE_ROLE_KEY: 'CLE-DU-BANC' })[k] },
    serve: (h) => { traiter = h; },
  };
  try {
    await import(pathToFileURL(fichier).href);
  } finally {
    rmSync(dossier, { recursive: true, force: true });
  }
  if (typeof traiter !== 'function') {
    verifierB('la fonction se charge et appelle Deno.serve', false);
    ecrire(`BANC ${nb} ${ko2}`);
    return;
  }

  const appeler = async ({ jeton = 'jeton-de-A', corps = { action: 'supprimer' }, methode = 'POST' } = {}) => {
    const entetes = { 'Content-Type': 'application/json' };
    if (jeton) entetes.Authorization = `Bearer ${jeton}`;
    const req = new Request('https://banc.supabase.co/functions/v1/compte', {
      method: methode, headers: entetes, body: methode === 'POST' ? JSON.stringify(corps) : undefined,
    });
    const rep = await traiter(req);
    let json = null;
    try { json = await rep.json(); } catch { json = null; }
    return { statut: rep.status, json };
  };
  /* `devis` (2c-3b-3) : le septième, à la fin, dans l'ordre d'`ESPACES`. */
  const ESPACES_ATTENDUS = ['avatars', 'bannieres', 'publications', 'documents', 'pieces-jointes', 'logos', 'devis'];
  const de = (r, espace) => (r.json && Array.isArray(r.json.fichiers) ? r.json.fichiers.find((f) => f.espace === espace) : null);

  /* 1. Des dossiers vides partout. */
  nouvelleScene({});
  let r = await appeler();
  verifierB('dossiers vides : 200, le compte supprimé, une ligne par espace, `logos` et `devis` compris, dans l’ordre',
    r.statut === 200 && r.json && r.json.supprime === true && E.comptesSupprimes.join() === MOI
    && JSON.stringify(r.json.fichiers.map((f) => f.espace)) === JSON.stringify(ESPACES_ATTENDUS),
    JSON.stringify(r.json));
  verifierB('dossiers vides : chaque espace dit `retires: 0, erreur: null` (rien à retirer, et c’est vrai)',
    r.json && r.json.fichiers.every((f) => f.retires === 0 && f.erreur === null), JSON.stringify(r.json && r.json.fichiers));
  verifierB('chaque espace est listé sous le dossier du COMPTE (le jeton), jamais un autre',
    E.listes.length === ESPACES_ATTENDUS.length && E.listes.every((l) => l.prefixe === MOI)
    && JSON.stringify(E.listes.map((l) => l.espace)) === JSON.stringify(ESPACES_ATTENDUS), JSON.stringify(E.listes));
  verifierB('`list()` est appelée avec `limit: 1000`', E.listes.every((l) => l.limite === 1000), JSON.stringify(E.listes));
  verifierB('dossiers vides : la fonction n’écrit aucune erreur dans ses journaux', !journal.some(([n]) => n === 'error'),
    JSON.stringify(journal));

  /* 2. Deux logos. */
  nouvelleScene({ logos: [`${MOI}/logo-1764700000000.png`, `${MOI}/logo-1764700000001.jpg`] });
  r = await appeler();
  verifierB('deux logos : `logos` dit `retires: 2, erreur: null`',
    de(r, 'logos') && de(r, 'logos').retires === 2 && de(r, 'logos').erreur === null, JSON.stringify(de(r, 'logos')));
  verifierB('…et les deux chemins exacts ont été retirés de `logos`, et seulement eux',
    E.suppressions.length === 1 && E.suppressions[0].espace === 'logos'
    && JSON.stringify([...E.suppressions[0].chemins].sort()) === JSON.stringify([`${MOI}/logo-1764700000000.png`, `${MOI}/logo-1764700000001.jpg`])
    && (E.fichiers.logos || []).length === 0, JSON.stringify(E.suppressions));

  /* 2 bis. (2c-3b-3) Deux documents de devis validés : le ménage les
     emporte, comme la cascade emporte leurs devis. */
  nouvelleScene({ devis: [`${MOI}/d5600000-0000-4000-8000-000000000001.pdf`, `${MOI}/d5600000-0000-4000-8000-000000000002.pdf`] });
  r = await appeler();
  verifierB('deux documents de devis : `devis` dit `retires: 2, erreur: null`, et les deux chemins exacts sont retirés',
    de(r, 'devis') && de(r, 'devis').retires === 2 && de(r, 'devis').erreur === null
    && E.suppressions.length === 1 && E.suppressions[0].espace === 'devis'
    && JSON.stringify([...E.suppressions[0].chemins].sort()) === JSON.stringify([`${MOI}/d5600000-0000-4000-8000-000000000001.pdf`, `${MOI}/d5600000-0000-4000-8000-000000000002.pdf`])
    && (E.fichiers.devis || []).length === 0, JSON.stringify(de(r, 'devis')));

  /* 3. Une liste REFUSÉE (S92) : jamais `retires: 0` seul. */
  nouvelleScene({ logos: [`${MOI}/logo-1764700000000.png`] }, { listeEnErreur: ['logos'] });
  r = await appeler();
  const l3 = de(r, 'logos');
  verifierB('liste de `logos` refusée : `retires: 0` ET une erreur qui le dit (jamais « rien à retirer » en silence)',
    l3 && l3.retires === 0 && typeof l3.erreur === 'string' && /refusée/.test(l3.erreur) && /liste refusée \(logos\)/.test(l3.erreur),
    JSON.stringify(l3));
  verifierB('…l’échec est écrit dans les journaux de la fonction (console.error, qui nomme l’espace)',
    journal.some(([n, t]) => n === 'error' && /« logos »/.test(t) && /refusée/.test(t)), JSON.stringify(journal));
  verifierB('…et le compte d’authentification est supprimé quand même (mieux vaut un fichier orphelin qu’un compte à moitié fermé)',
    r.statut === 200 && E.comptesSupprimes.join() === MOI, `${r.statut} ${JSON.stringify(E.comptesSupprimes)}`);
  verifierB('…les autres espaces sont vidés normalement', r.json && r.json.fichiers.filter((f) => f.espace !== 'logos')
    .every((f) => f.erreur === null), JSON.stringify(r.json && r.json.fichiers));

  /* 4. Un dossier de 1 000 entrées (S93). */
  const mille = Array.from({ length: 1000 }, (_, i) => `${MOI}/media-${String(i).padStart(4, '0')}.jpg`);
  nouvelleScene({ publications: [...mille, `${MOI}/media-9999.jpg`] });
  r = await appeler();
  const l4 = de(r, 'publications');
  verifierB('un dossier de 1 000 entrées (1 001 fichiers) : les 1 000 lus sont retirés, ET une erreur dit que des fichiers peuvent rester',
    l4 && l4.retires === 1000 && typeof l4.erreur === 'string' && /1000 entrées ou plus/.test(l4.erreur) && /peuvent rester/.test(l4.erreur),
    JSON.stringify(l4));
  verifierB('…et c’est écrit dans les journaux', journal.some(([n, t]) => n === 'error' && /« publications »/.test(t)), JSON.stringify(journal));
  nouvelleScene({ publications: mille.slice(0, 999) });
  r = await appeler();
  verifierB('999 entrées : tout est lu, aucune erreur',
    de(r, 'publications') && de(r, 'publications').retires === 999 && de(r, 'publications').erreur === null,
    JSON.stringify(de(r, 'publications')));

  /* 5. Un sous-dossier (les pièces jointes, `<uid>/<conversation>/…`). */
  nouvelleScene({ 'pieces-jointes': [`${MOI}/c5400000-0000-4000-8000-000000000001/devis-1.pdf`] });
  r = await appeler();
  verifierB('un sous-dossier est DESCENDU : la pièce jointe est retirée, sans erreur',
    de(r, 'pieces-jointes') && de(r, 'pieces-jointes').retires === 1 && de(r, 'pieces-jointes').erreur === null
    && JSON.stringify(E.suppressions.map((x) => x.chemins).flat()) === JSON.stringify([`${MOI}/c5400000-0000-4000-8000-000000000001/devis-1.pdf`]),
    JSON.stringify(E.suppressions));

  /* 6. Une arborescence trop profonde : elle se dit (le 04/10/2026). */
  nouvelleScene({ documents: [`${MOI}/a/b/c/x.pdf`] });
  r = await appeler();
  verifierB('plus de trois niveaux : `retires: 0` ET une erreur (la leçon du 04/10/2026)',
    de(r, 'documents') && de(r, 'documents').retires === 0 && typeof de(r, 'documents').erreur === 'string'
    && /n’a pas pu être lu en entier/.test(de(r, 'documents').erreur), JSON.stringify(de(r, 'documents')));

  /* 7. Une suppression refusée par le stockage. */
  nouvelleScene({ logos: [`${MOI}/logo-1764700000000.png`] }, { suppressionEnErreur: ['logos'] });
  r = await appeler();
  verifierB('suppression refusée : `retires: 0` et le motif du stockage',
    de(r, 'logos') && de(r, 'logos').retires === 0 && /suppression refusée/.test(de(r, 'logos').erreur || ''),
    JSON.stringify(de(r, 'logos')));

  /* 8. Les portes : le jeton, l'action, la méthode. */
  nouvelleScene({ logos: [`${MOI}/logo-1764700000000.png`] });
  r = await appeler({ jeton: null });
  verifierB('sans jeton : 401, rien listé, rien supprimé', r.statut === 401 && E.listes.length === 0 && E.comptesSupprimes.length === 0,
    `${r.statut} ${JSON.stringify(E.listes)}`);
  r = await appeler({ jeton: 'jeton-forge' });
  verifierB('un jeton refusé : 401, rien listé, rien supprimé', r.statut === 401 && E.listes.length === 0 && E.comptesSupprimes.length === 0,
    `${r.statut}`);
  r = await appeler({ corps: { action: 'lister' } });
  verifierB('une autre action : 400, rien listé, rien supprimé', r.statut === 400 && E.listes.length === 0 && E.comptesSupprimes.length === 0,
    `${r.statut}`);
  r = await appeler({ methode: 'GET' });
  verifierB('une autre méthode : 405', r.statut === 405, `${r.statut}`);
  verifierB('…et le fichier est toujours là après ces quatre refus', (E.fichiers.logos || []).length === 1,
    JSON.stringify(E.fichiers));

  /* 9. Le compte d'authentification qui ne se ferme pas. */
  nouvelleScene({ logos: [`${MOI}/logo-1764700000000.png`] }, { supprimerCompteEnErreur: true });
  r = await appeler();
  verifierB('compte non fermé : 500, les fichiers retirés dits quand même',
    r.statut === 500 && r.json && Array.isArray(r.json.fichiers) && de(r, 'logos') && de(r, 'logos').retires === 1,
    JSON.stringify(r.json));

  /* 10. Le texte : le nombre est UNE constante, et personne n'avale plus
     l'erreur. Une lecture, en plus du comportement : un `if (error) return
     { chemins: [], tronque: false }` remis passerait les scènes ci-dessus
     s'il était écrit ailleurs (aucune ne le prendrait). */
  const code = source.replace(/\/\*[\s\S]*?\*\//g, ' ').replace(/^\s*\/\/.*$/gm, '');
  verifierB('`list()` lit `LIMITE_LISTE`, qui vaut 1000, et `tronque` en dépend',
    /const LIMITE_LISTE = 1000;/.test(code) && /list\(prefixe, \{ limit: LIMITE_LISTE \}\)/.test(code)
    && /let tronque = data\.length >= LIMITE_LISTE;/.test(code) && !/limit:\s*\d/.test(code));
  verifierB('aucune branche ne rend `tronque: false` avec une liste refusée',
    !/if \(error \|\| !data\) return \{ chemins: \[\], tronque: false/.test(code));
  verifierB('`logos` est dans `ESPACES`', /const ESPACES = \[[^\]]*'logos'[^\]]*\];/.test(code));
  verifierB('`devis` est dans `ESPACES` (2c-3b-3)', /const ESPACES = \[[^\]]*'devis'[^\]]*\];/.test(code));

  ecrire(`BANC ${nb} ${ko2}`);
}
