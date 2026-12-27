# 2c-5a — passation du constructeur 2 (le téléphone, son jumeau, la parité)

Écrite le 27/12/2026 par le constructeur 2 sur 4 de 2c-5a, pour le suivant.
Le cahier qui fait foi : `docs/travail-2c-5/6-cahier-v2.md` ; les réponses
du propriétaire : `docs/travail-2c-5/8-reponses.md` (toutes « Recommandé »).
Ce que la base porte : `passation-1.md` (la section 57, commit `f46e30d`).

**La migration n'est PAS appliquée. Aucune écriture sur la vraie base.** Les
titres des commits commencent par « NE PAS FAIRE git pull AVANT LA MIGRATION
2c-5a — ». Le code de cette étape appelle `devis_suites` et
`rangement_du_devis` et lit `rangement` et `totaux` dans la liste : sans la
migration, l'écriture d'une réponse et la lecture du rangement tomberaient
sur une table ou une fonction absente (`rangementDuDevis` le dit par
`baseEnRetard` ; aucun écran ne l'appelle encore).

## Ce qui est fait

Commits `8feb5a0` (la construction), `6aa6651` (trois trous du banc
fermés), et le commit de cette note.

### `src/lib/reponse-devis.js` (nouveau, PUR)

- N'importe que `formats.js` et `erreurs.js` (qui n'importent rien) ; le
  contrôle 2c-5a.g refuse tout autre import.
- `TEXTES_DE_LA_REPONSE`, mot pour mot le cahier §5.6, et recopiés EN
  TOUTES LETTRES dans `verifier-devis` (2c-5a.a). **Trois textes sont du
  constructeur 2, à montrer au propriétaire** : `partielUn` (une case dont
  une seule carte n'est pas affichée), `partielUnAttente` (la même pour
  « En attente »), `bandePlusieurs` (le titre de la bande « à ranger » au
  pluriel). Deux viennent des treize textes écrits après le premier passage
  du cahier : `retirerSansDestination`, `ficheValableNote`.
- Les mises en forme LISENT ce que la base a rendu (`rangement`, aux noms de
  la base : `zone`, `jour`, `jour_du_devis`, `fin_validite`,
  `zone_sans_reponse`, `suite{…, note_le, accord_tardif}`) et ne recalculent
  JAMAIS la case (T15) : `mentionDeLaCarte`, `ligneDeValidite`,
  `ligneDeLaReponse`, `boutonDeLaReponse`, `bornesDuCalendrier`,
  `hierPermis`, `jourDeLAccord`, `manqueDeLaReponse`, `accordTardif`,
  `phraseTardif`, `confirmationDuChangement`, `confirmationDuRetrait`,
  `phraseDeLaSuppression`, `nomDeLaCase`, `phraseDeLaCase`,
  `titreDeLaBande`, `zoneParDefaut`, `etatInitialDeLaReponse`.
- Les dates se lisent par CHAÎNES (`dateCourte`, `jourDecale` par
  `Date.UTC`), un horodatage au jour de PARIS (`jourDeLaNote`), jamais
  `new Date('AAAA-MM-JJ')`.
- Ce que la base a rendu, lu : `rowToReponse` (garde `note_le` TELLE
  QUELLE, vide la date et la façon hors « accepté »), `rangementLu` (une
  case inconnue n'est jamais lue), `totauxDeLaListe` (sept nombres, jamais
  inventés : un nombre illisible vaut 0), `issueDeLaReponse` (l'issue d'une
  écriture : la ligne RENDUE, « changée entre-temps », 23505 pour noter
  deux fois, OP035 définitif, une coupure réessayable).
- `reponseDansLeRangement(rangement, reponse)` : la réponse rendue posée
  dans le rangement déjà lu ; **la case est GARDÉE et marquée
  `zone_a_relire: true`** — elle dépend de la base (la fin, la version plus
  récente) : l'écran relit `rangementDuDevis` avant de dire où le devis est
  allé (voir « Écarts »).

### `src/data/devis-demo.js` (chargé sous `__DEV__`)

- Les jumeaux des fonctions pures de 57.1 : `finDeValidite`,
  `bornesDeLAccord`, `zoneDe`, `rangementDe` ; `microsDeLaNote` (une heure
  lue à la MICROSECONDE, comme PostgreSQL ; une autre forme ne vaut rien).
- Dans la base de démonstration : la table des réponses, le déclencheur
  (`tenirLaSuite` : OP035 `non_valide`, `non_range`, `avant` avec le jour
  du devis, `futur` ; date et façon vidées hors « accepté » ; `note_le`
  posée par la base, strictement croissante, au format de PostgreSQL, zéros
  de fin retirés), les contraintes dans l'ordre de leur NOM, le droit de
  `note_le` (42501), le doublon (23505), `noterReponse`, `changerReponse`,
  `retirerReponse` (conditionnés à la microseconde : une note passée par
  `new Date()` ne retrouve plus la ligne), `rangementDuDevis` (OP027), la
  cascade d'un devis supprimé ; `enListe` en sept cases (nombres avant la
  coupe, 28 par case, l'ordre de 57.6) ; le crochet `figerUnDevisPasse`
  (un devis remis dans le passé, hors compteur, son document rangé — le
  jumeau du chemin `session_replication_role` du générateur).

### `src/lib/api.js`

- `noterLaReponse({ devisId, suite, accordLe, accordMoyen })` : un INSERT
  des cinq colonnes du droit (`pro_id` = le compte, jamais `note_le`),
  `.select()` jamais `.single()`, aucun `upsert`.
- `changerLaReponse({ devisId, noteLe, … })` et `retirerLaReponse({
  devisId, noteLe })` : conditionnés sur `devis_id` ET sur la CHAÎNE
  `note_le` reçue (CONTROLES-5) ; une note qui n'est pas une chaîne n'envoie
  rien ; aucune ligne = `{ ok: false, entreTemps: true }`.
- `rangementDuDevis(id)` : une LECTURE À PART (`rpc rangement_du_devis`),
  jamais une exception (`{ ok, rangement }` ou `{ ok: false, erreur }`,
  `erreur: null` pour une case illisible, `baseEnRetard` si la fonction
  manque).
- `mesDevis` : chaque devis porte `rangement` (lu par `rangementLu`), et la
  réponse porte `totaux` (sept nombres). `etat` ne change pas.
- Les jumeaux de démonstration de chacune.

### `src/lib/erreurs.js`

- `REFUS_REPONSE` : les quatre phrases d'OP035, octet pour octet celles de
  57.4 (2c-5a.c les compare au schéma, dans les deux sens).
- OP035 entre dans les refus DÉFINITIFS ; OP036 (réservé à 2c-5b) reste
  réessayable.

### La parité : `scripts/generer-cas-validation.mjs`, `supabase/cas-validation.json`

- 112 gestes (64 avant), joués par la VRAIE base sur une grappe
  PostgreSQL 16 privée, ajoutés À LA FIN : poser un document, ranger,
  noter, changer (avec la note du moment, puis une note ancienne : aucune
  ligne), retirer, noter deux fois (23505), les quatre détails d'OP035, les
  trois contraintes, `note_le` envoyée (42501), le rangement (et OP027 ×3),
  sept devis du passé (`poser_passe`), un accord tardif, un accord LE JOUR
  de la fin (pas tardif), « Sans suite », la suppression.
- Les jours sont RELATIFS au jour de Paris de la transaction (`J`, `J-1`,
  `J+30`) ; les notes réduites à « note » après vérification de leur forme ;
  **le fichier refuse toute date `AAAA-MM-JJ` ou `JJ/MM/AAAA`** (garde
  éprouvée, S30 bis) ; une suite qui traverse minuit à Paris est refusée
  (« relancez »).
- Gardes de couverture : les sept cases, les quatre détails d'OP035, la
  date du devis dans la phrase (« le J », « le J-40 »), les trois
  contraintes, 23505, 42501, « changée entre-temps » des deux côtés, l'accord
  tardif, l'accord du jour de fin, « à modifier » sur une validité finie,
  « Sans suite » sans réponse, deux fins différentes dans « En attente » et
  dans « Sans suite », OP027 du rangement.
- L'oracle `parite-cas-validation` refigé par
  `npm run essais-sql -- --figer parite-cas-validation` (64 → 106 → 112).

### `scripts/verifier-devis.mjs`

- La section « 2c-5a » (a à h), qui FAIT TOURNER :
  a. les textes, mot pour mot ; a bis. le vocabulaire (§6.3) — jamais
  « preuve », « horodaté », « signé électroniquement », « valeur probante »,
  « certifié », « coffre-fort » ; « ranger » seulement d'un document ;
  b. les jours, dans trois fuseaux (le processus `--fuseau-2c5a`, 48 cas :
  `finDeValidite` sur des paires littérales — dont le 31/12/2025 à 23 h 30
  UTC, les deux changements d'heure de 2026, le 29/02/2028 —, chaque règle
  de `zoneDe`, les bornes, `rangementDe` et l'accord tardif à la veille, au
  jour et au lendemain de la fin, les mises en forme) ;
  c. OP035 contre le schéma ; d. les lecteurs et l'issue d'une écriture ;
  e. les trois écrivains et la lecture du rangement sur un faux client
  Supabase ; e bis. les seuls écrivains de `devis_suites` dans `src/`,
  jamais d'`upsert`, aucune note par `new Date(` ; f. le jumeau à la
  microseconde ; g. aucun recalcul de la case hors de la base et du jumeau ;
  h. la liste du jumeau au-delà de la parité (31 devis « En attente » : 28
  cartes, fin croissante ; « Sans suite », fin décroissante).
- La rejoue de la parité apprend les gestes nouveaux (`poser_passe`,
  `noter`, `changer`, `retirer`, `rangement`, et la liste en cases).
- EN LE DISANT : les formes de `mesDevis`, la règle des `rpc`
  (`rangement_du_devis`), le compte de `fonctionAbsente` (5), OP035 parmi
  les refus définitifs, F.9 (les devis du passé), et `reponse-devis.js` dans
  `FICHIERS_DU_MODULE` (`verifier-apercu`, I.1, le cherchait : il entre dans
  la fermeture des imports de l'aperçu par `api.js`).

## Le banc des sabotages

Dans un `git clone` sous `/dev/shm` (lien `node_modules`), effacé ensuite.
Sur `8feb5a0` : **31 sabotages, 28 refusés par la vérification visée, 3
verts** — trois trous du JUMEAU que la parité ne portait pas : S22
(« En attente » rangée à l'envers), S23 (29 cartes par case), S29 (un accord
le jour de la fin compté tardif). Fermés par `6aa6651` (2c-5a.h, trois cas
de `--fuseau-2c5a`, six gestes et trois gardes de la parité), puis rejoués
sur `6aa6651` avec trois sabotages de plus : **les 6 refusés**.

| | sabotage | refusé par |
|---|---|---|
| S01 | un mot retiré d'un texte | 2c-5a.a |
| S02 | « horodatée » dans un texte ET sa copie | 2c-5a.a bis (et b) |
| S03 | « rangé » sans « document », texte ET copie | 2c-5a.a bis |
| S04 | `finDeValidite` au jour du téléphone | 2c-5a.b |
| S05 | une phrase d'OP035 changée | 2c-5a.c, et la parité |
| S06 | OP035 réessayable | 2c-5a.c, d, et les refus définitifs |
| S07 | la date d'accord gardée hors « accepté » (lecteur) | 2c-5a.d |
| S08 | « changée entre-temps » devenu une erreur muette | 2c-5a.d, e |
| S09 | les nombres des cases sans garde | 2c-5a.d |
| S10 | noter envoie `note_le` | 2c-5a.e |
| S11 | changer avec `.single()` | 2c-5a.e |
| S12 | changer sans la condition sur `note_le` | 2c-5a.e |
| S13 | retirer : la note passée par `new Date()` | 2c-5a.e, e bis |
| S14 | noter par `upsert` | 2c-5a.e, e bis |
| S15 | un quatrième écrivain de `devis_suites` | 2c-5a.e bis |
| S16 | le jumeau compare à la milliseconde | 2c-5a.f |
| S17 | la note sans ses zéros de fin retirés | 2c-5a.f |
| S18 | un fichier de `src/` importe `zoneDe` | 2c-5a.g |
| S19 | `reponse-devis.js` importe un troisième fichier | 2c-5a.g |
| S20 | un rangement illisible lu quand même | 2c-5a.e |
| S21 | changer sans la garde de la chaîne | 2c-5a.e |
| S22 | jumeau : « En attente » à l'envers | **vert sur `8feb5a0`** ; sur `6aa6651` : la parité, 2c-5a.h |
| S23 | jumeau : 29 cartes par case | **vert sur `8feb5a0`** ; sur `6aa6651` : 2c-5a.h |
| S24 | jumeau : « à modifier » finie → « sans suite » sans version plus récente | la parité, 2c-5a.b |
| S25 | `jourDecale` aux heures du téléphone | 2c-5a.b |
| S26 | `jourDeLaNote` au jour d'UTC | 2c-5a.b |
| S27 | jumeau : la date d'accord gardée hors « accepté » | la parité |
| S28 | jumeau : la borne « avant » oubliée | la parité |
| S29 | jumeau : tardif dès le jour de fin | **vert sur `8feb5a0`** ; sur `6aa6651` : la parité, 2c-5a.b |
| S30 | générateur : les dates absolues | les gardes de couverture (le fichier n'est pas écrit) |
| S30 bis | générateur : seul le jour du rangement absolu | la garde des dates (« le fichier porterait une date AAAA-MM-JJ ») |
| S31 | générateur : le geste « futur » retiré | la garde « OP035 futur » |
| S32 | jumeau : la fin ignorée, l'identifiant seul | la parité, D.4, 2c-5a.h |
| S33 | générateur : l'accord du jour de fin retiré | la garde « PAS tardif » |
| S34 | générateur : P7 retiré | la garde « deux fins dans Sans suite » |

Pas joué : les neutralisations (une vérification retirée avec le défaut
qu'elle garde) ; le générateur en mode `--verifier` (son bloc est figé par
`verifier-juge-sql`).

## Les écarts au cahier, et pourquoi

1. **La fiche lit le rangement par une LECTURE À PART**,
   `api.rangementDuDevis(id)`, et `unDevisValide` ne change pas : la tâche
   le permettait (« ou une lecture à part »), et `relireLeBloc` (l'envoi) et
   `relireLeDevisValide` (la validation) reçoivent exactement ce qu'ils
   recevaient. **La fiche n'appelle encore rien** : l'y brancher est au
   constructeur 3, et c'est une retouche de la fiche FIGÉE par 4b.19 et
   4b.17 (`api.rangementDuDevis` entre dans la liste de ses `api.<nom>`,
   EN LE DISANT, la forme recopiée dans le contrôle).
2. **Les objets gardent les noms de la base** (`zone`, `fin_validite`,
   `note_le`…), pas des noms en camelCase : ils viennent de la base et y
   retournent (`note_le` renvoyée telle quelle dans la condition) ; les
   renommer aurait été une seconde écriture.
3. **`reponseDansLeRangement` ne devine pas la case** : elle garde l'ancienne
   et pose `zone_a_relire: true`. La case dépend de la fin et de la version
   plus récente, que seule la base décide (T15).
4. **Trois textes du constructeur** (`partielUn`, `partielUnAttente`,
   `bandePlusieurs`) : le cahier ne disait que le pluriel. À montrer au
   propriétaire.
5. **Le crochet `figerUnDevisPasse`** du jumeau : la seule façon de poser un
   devis remis DANS LE PASSÉ sans `session_replication_role` ; hors
   compteur (rangs 700+ dans 2c-5a.h, 901+ dans la parité).
6. **`cas_tente` du générateur rend aussi `detail`** (`pg_exception_detail`)
   pour juger le détail d'OP035 ; les nombres des cases sont écrits dans
   l'ordre FIXE des sept cases (`jsonb` range ses clés par longueur).
7. **La vérification b de la parité** (« supprimer ») compte désormais
   trois suppressions (deux de `D…`, une de `P4`), EN LE DISANT.

## Ce qui reste (pour les constructeurs 3 et 4)

- **L'écran** (cahier §5) : « Mes devis » en cases (la grille, la bande
  « à ranger », `nomDeLaCase`, `phraseDeLaCase` quand des cartes ne sont pas
  affichées, `zoneParDefaut` à la première ouverture, T35 au retour d'un
  devis), la fiche (`rangementDuDevis`, `ligneDeValidite`,
  `ligneDeLaReponse`, `boutonDeLaReponse`, et la retouche de 4b.19 / 4b.17
  dite ci-dessus), la feuille de la réponse (`etatInitialDeLaReponse`,
  `bornesDuCalendrier`, `hierPermis`, `jourDeLAccord`, `manqueDeLaReponse`,
  `phraseTardif`, `confirmationDuChangement`, `confirmationDuRetrait` ;
  écrire par `noterLaReponse` / `changerLaReponse` / `retirerLaReponse`
  avec la `note_le` RENDUE, jamais recomposée), `phraseDeLaSuppression`
  dans la suppression d'un devis accepté (Q4 = A), les exemples en pied de
  liste et l'oracle des exemples de `mesure-devis` dans le même commit.
- **Les graines de la démonstration (§5.8)** : des devis dans chaque case
  pour que l'écran se voie sans `.env` (le jumeau sait tout ranger ;
  `figerUnDevisPasse` pose un devis du passé).
- **`mesure-devis`** : les sections de l'écran.
- **`legal.js`** : la phrase des CGU approuvée le 27/12, « Ce que nous
  collectons », la `VERSION` — rien n'est touché par cette étape.
- **La documentation** (CLAUDE.md, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`).
- **La migration**, pour l'orchestrateur (voir `passation-1.md`).

## Le poids

Le `.hbc` iOS publié (`npx expo export --platform ios --clear`, `TMPDIR`
sous `/dev/shm`) : **8 234 887 octets**, 92 846 sous l'alarme de 8 327 733
(décision Q7 du 27/12). `reponse-devis.js` entre dans le paquet publié (par
`api.js`) ; le jumeau, non (`__DEV__`).

## Ce qui n'est PAS vérifié

- **rien sur l'iPhone ni sous Hermes** : les mises en forme et la
  comparaison à la microseconde n'ont tourné que sous `node` 22 ;
- **rien sur la vraie base** : la migration n'est pas appliquée ; les
  écritures conditionnées n'ont été jouées que par la parité (PostgreSQL 16,
  grappe privée) et sur un faux client Supabase ; la forme réelle de la
  réponse de PostgREST (`note_le` rendue dans la même forme que par `psql`)
  est DÉDUITE de la forme JSON de PostgreSQL, pas mesurée par PostgREST ;
- **l'écran** : il n'existe pas encore ; aucune mesure au navigateur ;
- **au-delà de 28 devis par case**, l'ordre et la coupe de la VRAIE base ne
  sont tenus que par l'essai 57 du constructeur 1 ; la parité n'y monte pas
  (2c-5a.h ne juge que le jumeau, contre la règle recopiée du cahier) ;
- **les neutralisations** des vérifications nouvelles n'ont pas été jouées.
