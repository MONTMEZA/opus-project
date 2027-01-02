# 2c-5c — étape E0a : passation (02/01/2027)

Les outils de la base. **Aucune règle ne change** : `git diff 3e899e9 HEAD -- src supabase/schema.sql`
est vide, aucune page ni aucune version ne bouge, rien n'est écrit dans Supabase.

| commit | ce qu'il porte |
|---|---|
| `9c17258` | (1/2) la paire LUE dans `rendus_acceptes()`, le cas 21 b |
| `c9885a3` | (2/2) les 42 combinaisons du rang 11 et le cas 280, et leur entrée dans le corpus des pages |
| `d7322f7` | le commentaire du cas 21 b, remis d'accord avec ce que le banc a mesuré |

## 1. Ce qui est fait

### La paire (composition, gabarit) se LIT

- En tête des essais 55, 56, 57 et 58 : la variable `RENDU`, prise au premier triplet de
  `rendus_acceptes()`. Remplacés : 47 appels (dont 10 par `format`) et 2 comparaisons dans 55,
  4 appels dans 56, 6 dans 57, 12 (dont 1 par `format`) dans 58. Les titres « (5, 6) » disent
  « la paire acceptée ».
- `scripts/jouer-essais-sql.mjs` (`validerV`, les procédures à deux sessions), sa forme figée
  dans `verifier-juge-sql` changée en le disant.
- `scripts/generer-cas-validation.mjs` : `VALIDES` et l'état « passé » lisent la paire. Le fichier
  `cas-validation.json` est identique à l'octet.

**Restent écrits en dur, exprès** : la liste des triplets (55, cas 1 : c'est elle qui dit qu'on l'a
changée) ; les paires REFUSÉES (55 : (4, 5), (5, 5) et, au cas 23 f, (4, 6)) ; les paires posées à
la main dans `devis_figes` (55 cas 9 h et 11 g à 11 h, 57 DV et DN, 58 `essai_58_remettre`) ; la
version 3 de la photo (55, cas 2 c).

### Essai 49-remise, cas 21 b

Deux attestations jointes, dont une SANS DATE : l'autre finit aujourd'hui à Paris → rien ; hier →
`devis_attestation_date`. Sous deux fuseaux, comme avant.

### `cas-remise.json` : 237 → 280 cas

- Les cas 238 à 279, engendrés par une boucle à la fin : « rang 11 · situation · réponse », quatorze
  situations × « Oui », sans réponse, « Non ». Le numéro : 237 + 3 (s − 1) + r.
- Le cas 280 : les rangs 10 et 11 ensemble, sans aucune assurance.
- Une garde de couverture relit ce que la BASE a rendu : les cas à leur place, leur titre, leur
  réponse, leurs assurances, jamais deux attestations de même sorte le même jour, le rang 11 seul.
  Elle juge aussi la clé rendue, SAUF pour les situations 3, 8, 10 et 14, que la règle à venir
  change (`null` dans sa liste).
- Les 237 premiers cas sont identiques (par script).

### Le corpus des pages — la première puce de E0b, faite ICI

`verifier-apercu` rougit dès que `cas-remise.json` grandit (B.4, C.11, K.1) : la preuve demandée à
E0a (« `verifier` vert ») était impossible sans ce geste. Les 43 cas sont donc entrés dans
`apercu-empreintes.json` (330 → 373), `apercu-pages-sans-logo.json` (308 → 351) et
`apercu-pages-validees.json` (318 → 361). Par script : 0 cas changé, 0 retiré, l'ordre gardé ;
« avec logo » n'a pas bougé (9). Les deux constantes en dur et les en-têtes des références le
disent.

## 2. Mesuré

| | relevé |
|---|---|
| `npm run verifier` | 60, code 0, avant chaque commit (117 à 122 s) |
| le linter | 32 |
| `npm run essais-sql` | les 54 entrées, code 0 ; oracles refigés : 49-remise, 55 (des titres, le 21 b) et la parité `cas-remise` (237 → 280) |
| `--comme-github` sur `d7322f7` | les 54 entrées, code 0 |
| les deux autres générateurs, `--verifier` | 208 et 36 cas, verts |
| GitHub | les deux jobs verts sur `9c17258`, `c9885a3` et `d7322f7` |

### Le banc (dans des clones, chaque défaut posé puis défait)

**La paire** — sur les douze entrées qui valident un devis :

| le défaut | avant E0a | après E0a |
|---|---|---|
| la base accepte (6, 6), photo 3 | **11 rouges sur 12** | 2 : l'essai 55 (la liste en dur) et la parité `cas-validation` |
| {4, 6, 6}, photo 4 (l'état de E2) | — | 2 : les mêmes, plus « version 3 » du cas 2 c |
| {4, 5, 6}, photo 4 (l'état de E1) | — | 2 : les mêmes |
| S30 : {3, 5, 6} en tête, {4, 6, 6} derrière, photo 4 | — | 11 rouges : rien ne se valide |
| la liste vide | — | 11 rouges (`no rows returned for \gset`) |
| un triplet de trop, {3, 4, 6} | — | 2 : la liste en dur, et le refus (4, 6) qui n'en est plus un |

La douzième, `validation-apres-suppression`, ne rougit jamais ici : elle éprouve un refus (OP027),
jugé avant la paire.

**Le cas 21 b** — « la règle à venir » est un prototype du §1.2, posé dans le clone :

| le défaut | l'ancien 21 b | le nouveau |
|---|---|---|
| S3, `>` au lieu de `>=`, règle d'aujourd'hui · à venir | vu · vu | vu · vu |
| S4, `current_date` dans « valable », d'aujourd'hui · à venir | vu · vu à 15 h, **pas vu** à 5 h UTC | vu · vu (à 15 h et à 5 h UTC) |
| `current_date` dans « valable » ET dans « finie », à venir | **jamais vu** | vu (à 15 h et à 5 h UTC) |

« Jamais vu » : à 15 h comme à 5 h UTC (horloge fixée par `faketime`). Dans l'ancien cas, la seconde
ligne vaut « rien » sous la règle à venir avec ou sans le défaut ; seule la première jugeait encore.
S3 est vu aussi par le cas 21 : le plan dit « 21 b, et lui seul », c'est inexact (sans effet).

**La garde du générateur** — neuf défauts, neuf arrêts : une situation retirée, doublée, un cas
inséré avant, deux attestations le même jour, « NON jointe » devenue jointe, deux réponses
permutées, le 280 retiré, le 280 avec une attestation, la RC pro changée en décennale. Et côté base :
« rien de joint passe » (une garde plus ancienne), « une attestation sans fichier compte » (cas 253),
« `v_dec_sans_date is true or` retiré » (S2, cas 262) arrêtent la génération ; « la RC pro compte »
ne l'arrête pas, la parité la voit (114, 277, 278).

**Le corpus** : le cas 280 retiré de `cas-remise.json` → B.4, C.11, K.1 ; le 265 retiré de chaque
fichier figé → C.11, K.1 bis, B.15 ; le 244 changé dans le fichier seul → la parité de
`verifier-devis`.

## 3. Pas fait, ou pas vérifié

- **E0b reste** : les deux cas à assurance finie de `verifier-mentions`, K.5 exact, K.2 en numéros
  relatifs, le bloc en photo 3 (`bloc-photo-3.json`). Seule sa première puce est faite.
- PostgreSQL 17 ; `mesure-apercu`, `mesure-devis` et les exports (ni `src/` ni une page ne changent).

## 4. Ce que la suite doit savoir

- **E1** : dans l'essai 55, changer la liste du cas 1 (`rendus`), et au cas 2 c la version de la
  photo et son titre. `cas-validation.json` se régénère : le plan prévoit que seule la liste des
  triplets y bouge (je n'ai pas lu ce diff : à relire). Rien d'autre dans les essais 55 à 58 (MESURÉ avec {4, 5, 6} et la photo 4, pour ces douze entrées ;
  l'essai 49-instantane et sa parité, eux, n'ont pas été joués).
- **E2** : avec le prototype, exactement DIX cas de `cas-remise.json` changent : 111, 121, 244, 245
  (situation 3), 259, 260 (8), 265, 266 (10), 277, 278 (14), et rien d'autre. Le générateur n'a rien
  à changer pour passer ; ses quatre `null` peuvent alors devenir `[]`. Dans l'essai 49-remise, deux
  lignes du cas **21** changent (la passée restée seule ; puis la même avec une décennale sans
  fichier et une RC pro) ; le 21 b, lui, ne bouge pas.
- Les paires (4, 5), (5, 5) et (4, 6) restent refusées avec (6, 6).
- Dans `cas-remise.json`, les assurances sont rangées par nature puis par date (sans date d'abord),
  quel que soit l'ordre d'écriture. Dans la situation 10, l'attestation que la page cite (la plus
  récente) est donc la DERNIÈRE de la liste : une règle « à joindre sous la dernière ligne » y
  passerait. Les situations 8 et 14 la voient.
- Un cas ajouté à `cas-remise.json` demande désormais, dans le même commit : B.4 et K.1 (deux
  nombres en dur), `--figer`, puis les deux constantes à `null`, `--figer-reference` et
  `--figer-reference-validees`, et leurs en-têtes.
