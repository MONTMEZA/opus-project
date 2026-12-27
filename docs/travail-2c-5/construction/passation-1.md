# 2c-5a — passation du constructeur 1 (la BASE)

Écrite le 27/12/2026 par le constructeur 1 sur 4 de 2c-5a, pour le suivant.
Le cahier qui fait foi : `docs/travail-2c-5/6-cahier-v2.md` ; les réponses
du propriétaire : `docs/travail-2c-5/8-reponses.md` (toutes « Recommandé » :
les branches « [si Qn = B/C] » sont SANS OBJET).

**La migration n'est PAS appliquée.** Aucune écriture sur la vraie base. Les
titres des commits commencent par « NE PAS FAIRE git pull AVANT LA MIGRATION
2c-5a — » : seul l'orchestrateur appliquera la migration, avec l'accord du
propriétaire. Tant qu'elle ne l'est pas, une application qui appelle
`devis_suites`, `rangement_du_devis` ou qui lit `rangement`/`totaux` dans la
liste tomberait sur une table ou une fonction absente.

## Ce qui est fait (commit `f46e30d`, et le commit de cette note)

### `supabase/schema.sql`

- **La section 57**, rangée AVANT l'export (section 42) et le balayage de la
  section 43 :
  - **57.1 — quatre fonctions PURES** (`language sql immutable`,
    `set search_path = public`, aucune table, aucune horloge : le jour est un
    PARAMÈTRE) :
    - `fin_de_validite(p_remis timestamptz, p_jours integer) returns date` :
      `(p_remis at time zone 'Europe/Paris')::date + p_jours` ; vide si l'un
      est vide ;
    - `borne_de_l_accord(p_jour_du_devis date, p_accord date, p_jour date)
      returns text` : `'avant'` (avant le jour du devis), `'futur'` (après
      le jour de l'écriture), sinon vide ;
    - `zone_de(p_statut, p_a_ranger, p_suite, p_fin, p_jour, p_plus_recente)
      returns text` : la règle des cases, telle que §4.4 (brouillon ;
      `a_ranger is true` ; accepte ; refuse ; a_modifier → sans_suite
      seulement si fin passée ET une version plus récente validée ; fin
      passée → sans_suite ; sinon en_attente) ;
    - `rangement_de(… 11 paramètres …) returns jsonb` (`set timezone =
      'UTC'`) : l'objet « rangement » de la liste ET de la fiche, huit clés —
      `zone`, `jour`, `jour_du_devis`, `fin_validite`, `zone_sans_reponse`,
      `suite` (vide, ou `{suite, accord_le, accord_moyen, note_le,
      accord_tardif}`), `version_plus_recente`, `fait_suite_a` (les deux
      derniers vides en 2c-5a).
  - **57.2 — la table `devis_suites`** : `devis_id` clé primaire, `pro_id`,
    `suite` (`accepte` / `refuse` / `a_modifier`), `accord_le`,
    `accord_moyen` (`message` / `papier` / `oral` / `autre`), `note_le` ;
    clé étrangère composée `(devis_id, pro_id)` vers `devis (id, pro_id)`
    `on delete cascade` ; un index sur `pro_id` ; trois contraintes en
    `_check` (`devis_suite_check`, `devis_suite_accord_check`,
    `devis_suite_moyen_check`).
  - **57.3 — qui écrit** : RLS, UNE politique « mes reponses de devis »
    `for all to authenticated`, `using` et `with check` par
    `pro_id in (select public.mes_entreprises())`, créée SOUS CONDITION
    (`pg_policies`) dans un bloc `do` ; `revoke all` à `anon` et à
    `authenticated`, puis `grant select, delete`, `grant insert (devis_id,
    pro_id, suite, accord_le, accord_moyen)`, `grant update (suite,
    accord_le, accord_moyen)` à `authenticated`. **`note_le` n'est dans aucun
    droit** : un client qui l'envoie fait refuser la requête ENTIÈRE (42501).
  - **57.4 — le déclencheur `tient_la_suite_du_devis()`** (`security
    invoker`, `before insert or update`, `create or replace trigger`) :
    en modification, `devis_id` et `pro_id` reprennent leur ancienne valeur ;
    OP035 `non_valide` (le devis n'est pas à l'appelant, n'existe pas, n'est
    pas validé — une seule réponse, aucun oracle), OP035 `non_range` (le
    document n'a jamais été rangé), pour « accepté » les bornes de
    `borne_de_l_accord` (OP035 `avant`, la date du devis dite dans la
    phrase ; OP035 `futur`) ; hors « accepté », la date et la façon de
    l'accord VIDÉES ; `note_le := clock_timestamp()` à l'insertion ET à
    chaque modification (S41). **Un accord après la fin de validité est
    NOTÉ, jamais refusé** (Q3 = A).
  - **57.5 — `rangement_du_devis(p_devis uuid) returns jsonb`** (`plpgsql
    stable security invoker`) : l'objet « rangement » d'UN devis, pour sa
    fiche ; sa garde `est_mon_entreprise(d.pro_id)` est écrite dans sa
    lecture ; OP027 sinon (la phrase de `REFUS_REMISE.OP027`). `now()` y est
    écrit UNE fois.
  - **57.6 — `mes_devis_en_liste(p_limite integer default 201)`**, DÉMÉNAGÉE
    de 56.4 EN ENTIER (56.4 ne garde qu'un renvoi), une seule définition,
    MÊME signature et même type de retour : les cases par `zone_de` sur des
    JOINTURES, les vrais nombres de chaque case comptés AVANT la coupe
    (`totaux`, les sept cases, le même objet dans chaque ligne — BASE-1), la
    coupe PAR CASE à 28 cartes, l'ordre des cases (à ranger, brouillons, en
    attente, à modifier, acceptés, refusés, sans suite) et dans chaque case
    (en attente : la fin la plus PROCHE ; sans suite : la fin la plus
    RÉCENTE ; à modifier, acceptés, refusés : la note la plus récente ; à
    ranger et brouillons : comme avant ; puis l'identifiant). La ligne est
    `to_jsonb(d)` d'avant **plus deux clés**, `rangement` et `totaux` ; les
    MÊMES valeurs d'`etat` qu'avant (S19). `now()` écrit UNE fois.
- **L'export** `mes_donnees()` : la clé `reponses_a_mes_devis` (après
  `numerotation_de_mes_devis`, triée `note_le, devis_id`, filtrée sur
  l'artisan) : 53 → 54 clés.
- Vérifié par lecture : la section 57 n'a aucune barre oblique inverse, et
  aucune ligne qui commence par `drop`, `delete` ou `truncate`.
  **`tient_le_devis` n'a pas changé.** Aucune version de la page ne monte.

### Les essais

- **`supabase/essais-section-57.sql`** (nouveau ; liste fermée de
  `scripts/jouer-essais-sql.mjs` ; oracle figé par `--figer`) : 8 refus
  annoncés (et vus), 145 valeurs jugées. Cas 0 (la donnée existe), 1 (les
  fonctions pures à des jours ÉCRITS, tous passés : le 31/12/2025 à 23 h 30
  UTC, les deux changements d'heure, un 29 février, les bords de minuit de
  Paris en hiver et en été ; `note_le` dans une session à Kiritimati),
  2 (qui écrit, qui lit : `set local role` hors de tout bloc `do`), 3 (le
  déclencheur : chaque détail d'OP035 avec son code, son détail et sa
  phrase, jugés EN SQL par `essai_57_tente` ; deux devis « du passé » posés
  par le chemin de l'éditeur, `session_replication_role = replica`), 4
  (l'écriture tardive, et l'AJOUT tardif qui revient — non couvert, joué),
  5 (la fiche ; une enveloppe `security definer` et une copie DÉRIVÉE sans
  la garde), 6 (« Mes devis » : ordre, `etat`, `totaux`, la même case que la
  fiche pour CHAQUE devis, 40 jours plus tard par des copies DÉRIVÉES où
  `now()` change, une case COUPÉE, `p_limite`), 7 (la cascade), 8 (l'export),
  9 (le catalogue).
- **Une procédure à deux sessions, `reponse-tardive`** (dans
  `jouer-essais-sql.mjs`, sur le décor des procédures de la validation) :
  deux écritures conditionnées sur le MÊME `note_le` ; la seconde attend le
  verrou de la ligne, puis ne touche rien (a : UPDATE 0 ; b : DELETE 0).
  Sans la date reposée à chaque écriture, la seconde gagne.
- **Refigés EN LE DISANT** : essai 43 (`borne_de_l_accord`, appelée par un
  déclencheur invoker, garde son droit pour `authenticated`) ; essai 49
  (27a : `rangement_du_devis` et `tient_la_suite_du_devis` nomment `devis`)
  ; essai 51d (J1 et J1 quater : 54 clés ; **J1 quinquies, le contrôle T39**
  — chaque table de `public` est lue par l'export ou dans une liste FERMÉE
  d'exceptions écrite dans l'essai, avec sa raison : `administrateurs`,
  `metiers_catalogue`, `metiers_categories`, `preuves_siret`,
  `professional_profiles` (lue par `ma_fiche_pro()`), `sirens_reserves`,
  `siret_limites`) ; essai 56 (6 b : la ligne entière, sans les deux clés ;
  **6 d CHANGE EXPRÈS** : 205 brouillons ne poussent plus le validé hors de
  la liste — 31 lignes, 206 dans `totaux`) ; suppression-compte (une réponse
  posée, puis 0 après la suppression).

### Les contrôles fermés, mis à jour EN LE DISANT

- `verifier-atelier` : `FIGES` `{ essais: 38, procedures: 10, parites: 3 }`
  (51 entrées) ;
- `verifier-juge-sql` : la forme figée de `jouerProcedure` RECOPIÉE (la
  condition `p.nom.startsWith('validation-') || p.nom === 'reponse-tardive'`
  et la branche), dix noms dans `NOMS_DES_PROCEDURES` ;
- `verifier-devis` : `FERMEE` (+ `rangement_du_devis`,
  `tient_la_suite_du_devis`), la forme ENTIÈRE de `mes_devis_en_liste`
  RECOPIÉE, OP027 levé CINQ fois (+ `rangement_du_devis`) ;
- `verifier-lectures` : l'empreinte de `mes_donnees`
  (`ae4e72c4…`), et la forme de la clé `reponses_a_mes_devis` ;
- `verifier-legal` : les listes « devis » et « blocs figés » (+2), une
  NEUVIÈME liste (`devis_suites` : `rangement_du_devis`,
  `mes_devis_en_liste`, `mes_donnees`), et `devis_suites` classée « soi »
  dans `CLASSEMENT`.

## Les écarts au cahier, et pourquoi

1. **`borne_de_l_accord` n'a que trois paramètres** (le cahier, §4.1, en
   prévoyait un de plus, la validité) : la validité ne servait qu'au détail
   `caduc`, SANS OBJET depuis Q3 = A (un accord tardif est NOTÉ). Une
   fonction qui ne lit pas un paramètre l'aurait porté pour rien ; et le
   déclencheur ne lit plus `validite_jours`.
2. **`rangement_de` porte DÉJÀ les deux liens de version de 2c-5b**, en
   `jsonb`, passés vides en 2c-5a : changer la signature plus tard SURCHARGE
   la fonction au lieu de la remplacer (section 34), et le connecteur refuse
   de retirer l'ancienne. `{"statut": "remis", …}` dans `p_plus_recente`
   dira « une version plus récente validée » (déjà lu par `zone_de`).
3. **`note_le` est rendu « à la microseconde », mais PAS toujours à six
   décimales** : PostgreSQL retire les zéros de fin d'un horodatage
   (`…03.12+00:00` pour `.120000`). Ce qui compte, et que l'essai prouve
   (cas 1 e, 4 a) : la chaîne REVIENT ÉGALE quand on la renvoie dans le
   filtre d'une écriture conditionnée. **L'écran doit renvoyer la chaîne
   telle quelle**, jamais la reformater ni la comparer à six décimales.
4. **La politique est créée SOUS CONDITION dans un bloc `do`** (et pas par
   `drop policy if exists` + `create policy`) : la règle de cette étape —
   aucune ligne qui commence par `drop` dans la section 57 — vaut pour le
   fichier comme pour la migration. Les contraintes, elles, gardent
   `alter table … drop constraint if exists` (une ligne qui commence par
   `alter`).
5. **La borne de 201 ne mord plus** : sept cases de 28 font 196 lignes au
   plus. Elle reste une garde, et `p_limite` coupe ENCORE après les cases
   (essai 57, 6 h ; essai 56, 6 d).
6. **Le déclencheur remet `devis_id` et `pro_id` à leur ancienne valeur pour
   TOUS les rôles** : un client est déjà refusé par les droits de colonne ;
   l'éditeur SQL, lui, ne fait pas glisser une réponse vers un autre devis
   (essai 57, 3 m).

## La mesure du coût de la liste (CONTROLES-7, cahier §4.5 et §7.7)

Sur PostgreSQL 16, sous la RLS, un artisan avec N devis (90 % validés, un
tiers avec une réponse, 10 % sans fichier), hors de l'oracle :

| devis | nouvelle liste | ancienne liste (56.4) | la fiche |
|---|---|---|---|
| 1 000 | 32-35 ms | 34 ms | 3 ms |
| 5 000 | 84-87 ms | 128 ms | 2,5 ms |
| 20 000 | 340-450 ms | 347 ms | 2 ms |

**Avec un index `(bucket_id, name collate "C")` sur `storage.objects`,
comme sur la vraie base** (relevé par sa FORME par le connecteur de lecture :
`idx_objects_bucket_id_name`, entre autres). Le prélude local n'a qu'un
index `(bucket_id, name)` à la collation par défaut : le test « à ranger »
(`o.name collate "C" = …`) y parcourt la table — 1,1 s à 5 000 devis pour
la nouvelle liste, 0,8 s pour l'ancienne. Un coût qui existait déjà (le
test « à ranger » de 56.4 est inchangé) ; 2c-5 n'en ajoute pas. Le script
de mesure est hors du dépôt (dossier de travail de la session).

## Le banc des sabotages

Joué sur `f46e30d` dans un `git clone` sous `/dev/shm`, chaque sabotage
posé puis retiré (`git checkout` + `git clean -fd -e node_modules`), le
clone effacé à la fin. **21 sabotages, les 21 refusés par la vérification
visée** (la commande lancée rend 1) :

| sabotage | refusé par |
|---|---|
| S-a « avant » retiré du déclencheur | essai 57 |
| S-b `note_le` posée à l'insertion seulement (S41) | essai 57 ET la procédure `reponse-tardive` |
| S-c « tardif » dès le dernier jour (`>=`) | essai 57 |
| S-d fin de validité au jour d'UTC | essai 57 |
| S-e « accepté » avant la bande « à ranger » | essai 57 |
| S-f coupe à 30 | essais 57 et 56 |
| S-g `totaux` des brouillons comptés après la coupe | essais 57 et 56 |
| S-h l'export sans `reponses_a_mes_devis` | essais 57 et 51d (T39), `verifier-lectures` |
| S-i « refusé » ne vide plus l'accord | essai 57 |
| S-j la garde de `rangement_du_devis` retirée | essai 57 (l'enveloppe `definer`) |
| S-k la cascade retirée | essai 57 |
| S-l le déclencheur en `security definer` | essai 57 |
| S-m `note_le` dans le droit d'insertion | essai 57 |
| S-n une table nouvelle, non exportée | essai 51d (T39), `verifier-legal` (classement) |
| S-o une fonction de plus lit `devis_suites` | `verifier-legal` (neuvième liste) |
| S-p la phrase d'OP027 de la fiche changée | `verifier-devis`, essai 57 |
| S-q `reponse-tardive` retirée de `PROCEDURES_A_DEUX` | `verifier-atelier`, `verifier-juge-sql` |
| S-r l'oracle de la procédure neutralisé | `verifier-juge-sql` (forme figée) |
| S-s la politique `to public` | essai 57 (9 a) — `verifier-legal` reste vert : il compare la clause `using`, pas les rôles (son dessin d'avant) |
| S-t « futur » retiré | essai 57 |
| S-u « non rangé » retiré | essai 57 |

Le script du banc est hors du dépôt (dossier de travail de la session).

## Ce qui reste (pour les constructeurs 2 à 4)

- **L'écran** (cahier §5) : `api.js` (la lecture de `rangement` et `totaux`
  dans la liste, `rangement_du_devis` pour la fiche, l'écriture et le
  retrait d'une réponse dans `devis_suites`, conditionnés sur la chaîne
  `note_le` rendue par la base), « Mes devis » en cases, la fiche, la
  feuille de la réponse, le déménagement des exemples en pied de liste (et
  l'oracle des exemples de `mesure-devis` dans le même commit).
- **`src/lib/erreurs.js`** : OP035 et ses quatre détails (les phrases sont
  dans la section 57.4, au caractère près), refus DÉFINITIFS (jamais
  « Réessayer »). **OP036 est réservé à 2c-5b** (la nouvelle version) : le
  prochain code libre, après 2c-5, sera OP037.
- **La démonstration** : le jumeau de `mes_devis_en_liste` dans
  `src/data/devis-demo.js` doit porter `rangement` et `totaux`. La parité
  `parite-cas-validation` est VERTE telle quelle (elle ne range que `{id,
  etat}` par ligne, et l'ordre de ses gestes ne change pas) ; si l'écran en
  a besoin, l'étendre se décide.
- **`verifier-devis`, « seul écrivain » et « jamais d'upsert »** : à étendre
  à `devis_suites` le jour où `src/` l'écrit (cahier §7.3) — rien ne l'écrit
  encore.
- **Les textes légaux** (cahier §6) : la phrase approuvée des CGU, « Ce que
  nous collectons », la `VERSION`, la règle de vocabulaire. Rien n'est
  touché dans `legal.js` par cette étape.
- **La documentation** (CLAUDE.md, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`)
  : 51 entrées d'essais (FIGES 38/10/3), OP035 pris, la section 57.
- **La migration**, pour l'orchestrateur : la section 57, le renvoi de 56.4
  (un commentaire), `mes_donnees()` réécrite, le balayage de la section 43 ;
  `create or replace function` suffit pour `mes_devis_en_liste` (même
  signature, même type de retour). Le transport du connecteur : la section
  57 n'a aucune barre oblique inverse.

## Ce qui n'est PAS vérifié

- PostgreSQL 17 et la vraie base : rien n'est appliqué ;
- la mesure du coût sur la vraie base (seulement simulée, avec l'index
  `collate "C"` posé à la main dans la grappe privée) ;
- l'écran, Hermes, l'iPhone : rien de `src/` ne change dans cette étape ;
- un défaut de minuit : l'essai 57 lit « le jour de Paris » dans deux
  transactions (le décor, puis le cas) ; un passage pile à minuit de Paris
  entre les deux ferait rougir 3 g (rare, et pas un défaut de la base).
