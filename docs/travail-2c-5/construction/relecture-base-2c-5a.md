# 2c-5a — relecture unique, angle BASE et SÉCURITÉ

Écrite le 27/12/2026 au soir (heure de Paris). **Non commitée** (consigne).
Ce qui est relu : `git diff 9f5122d..HEAD -- supabase scripts` (la section 57
de `schema.sql`, l'export, l'essai 57, la procédure `reponse-tardive`, les
essais refigés), les passations 1 à 4, le cahier v2 §4.

**Méthode.** Chaque affirmation ci-dessous vient d'une MESURE sur une grappe
PostgreSQL 16 privée (socket privée, aucun port, lancée puis arrêtée par
`pg_ctl` sur son dossier ; le dossier est effacé), ou d'une lecture de la
vraie base par le connecteur `SupabaseLecture`, **par sa forme seulement**
(index, comptes, md5 de corps, réglages — aucun contenu). Les rôles se posent
par `set local role` puis `set local request.jwt.claim.sub`, chacun dans son
ordre, **jamais dans un bloc `do`**. Le décor est celui de l'essai 57 (ses
lignes 1 à 262 : A, B, P, cinq devis validés de A dont quatre rangés, un
brouillon, un devis de B). Les fichiers des sondes sont gardés hors du dépôt,
dans le dossier de travail de la session (`sondes-relecture-base/`).

Et, en plus : `npm run essais-sql` sur HEAD (`af2efa4`) → **« ✔ Les 51
essais rendent ce qu'ils rendaient »**, code 0.

## En une phrase

**Aucun constat grave ni moyen.** La base de 2c-5a tient sur chaque point
demandé ; quatre constats MINEURS (un coût qui croît avec les devis, un piège
pour 2c-5b, une fragilité de la CI à minuit, la fenêtre de l'ancienne
application), puis ce que la migration devra porter, avec ses verrous
mesurés.

---

## Les constats

### BASE-R1 — mineur — « Mes devis » écrit des fichiers temporaires à grand nombre de devis

**Ce qui est.** `mes_devis_en_liste` (57.6) porte la ligne ENTIÈRE de chaque
devis (`d`) dans la CTE `b`, qui est matérialisée (lue deux fois : `t` et
`c`), puis TRIE toutes ces lignes pour les rangs par case. L'ancienne (56.4)
ne faisait qu'un tri borné (`limit 201`, un tas de 201 lignes en mémoire).

**La preuve (mesurée).** Sous la RLS, comme A, avec le `work_mem` RELEVÉ sur
la vraie base (**2 184 kB**, `pg_settings`), `explain (analyze, buffers)` :

| devis de A | ancienne liste | nouvelle liste | fichiers temporaires (nouvelle) |
|---|---|---|---|
| 1 000, lignes « larges » (objet de ~990 car. incompressibles) | 29,6 ms | 37 à 40 ms | **aucun** |
| 20 000, lignes de ~340 o | 516 ms | 294 à 353 ms | 3 137 blocs ≈ **25 Mo** |
| 20 000, lignes de ~1 790 o | 538 ms | 497 à 535 ms | 18 366 blocs ≈ **143 Mo** |

L'ancienne n'écrit AUCUN fichier temporaire dans les trois cas.

**La contradiction.** Le temps reste 15 fois sous les 8 s ; à 1 000 devis,
rien n'est écrit ; la vraie base compte **3 devis** (3 brouillons, 1 pro,
relevé par la forme). Ce qui n'est pas mesuré : le débit disque d'une petite
instance Supabase, qui pourrait rendre 143 Mo d'écriture plus lents qu'ici.
D'où « mineur ».

**Une correction possible, pour plus tard** (prototype mesuré, non proposé
pour 2c-5a) : ne porter dans `b` que les colonnes qui décident (`d.id`,
`statut`, `remis_le`, `modifie_le`, `validite_jours`…), et rejoindre `devis`
à la fin pour les ≤ 196 lignes gardées : à 20 000 lignes larges, 18 366 →
6 557 blocs, et **les mêmes lignes** (`array_agg` égal, mesuré). À remesurer
le jour où un artisan dépasse quelques milliers de devis.

### BASE-R2 — mineur — la case est calculée DEUX fois dans la liste (un piège pour 2c-5b)

**Ce qui est.** Dans 57.6, la case qui COUPE, ORDONNE et COMPTE vient de
`b.zone = zone_de(…, null)` ; la case qui S'AFFICHE vient de
`rangement_de(…, p_plus_recente)`. En 2c-5a, les deux reçoivent vide : elles
sont égales.

**La preuve.**
- en 2c-5a, égales : à 20 000 devis, sur les 196 lignes rendues, **0** écart
  entre `rangement.zone` de la liste et `rangement_du_devis` ; les `totaux`
  égaux à un comptage écrit à part, sans `zone_de` (voir « Contredits ») ;
- le piège, mesuré sur une copie DÉRIVÉE (`pg_get_functiondef` + `replace`,
  annulée par `rollback`) où **seul** `rangement_de` reçoit
  `{"statut": "remis"}` (un 2c-5b à moitié fait) : 28 cartes affichées
  « sans_suite » sont rangées aux places 85 à 112, celles des « à modifier »,
  et `totaux` dit toujours `a_modifier 1777 · sans_suite 9944`.

**La contradiction.** Ce n'est pas un défaut de 2c-5a. Et l'essai 57 lit les
suites EXACTES par `rangement.zone` (6 a, 6 c) : un tel 2c-5b serait vu si un
cas y met un « à modifier » à la validité finie AVEC une version validée.
À écrire dans le cahier de 2c-5b : **le lien de version entre dans `b.zone`
ET dans `rangement_de`, ensemble.**

### BASE-R3 — mineur — la CI peut rougir à minuit de Paris, sans défaut

**Ce qui est (LU).** `scripts/generer-cas-validation.mjs:798` lève « la suite
a traversé minuit à Paris : relancez le script » ; la parité
`parite-cas-validation` passe par lui dans `npm run essais-sql`. Et l'essai 57
juge des fins de validité (« aujourd'hui + 30 ») dans une autre transaction
que le décor qui a validé les devis (passation-1, « Ce qui n'est PAS
vérifié »). Un passage à cheval sur minuit de Paris rougit donc sur GitHub,
et le propriétaire reçoit « Run failed ». Avant 2c-5a, seul le changement
d'ANNÉE (ligne 789) le faisait.

**La contradiction.** La fenêtre est de quelques secondes par jour (la parité
dure 2,0 s, mesuré dans `npm run essais-sql`) ; les procédures à deux
sessions attendent déjà minuit (`apresMinuitDeParis`) : la même parade
servirait. Non provoqué ici (il faudrait une horloge fausse côté serveur ET
client). Mineur.

### BASE-R4 — mineur — l'ancienne application, entre la migration et le `git pull`

**Ce qui est.** Après la migration, l'application d'avant reçoit au plus
28 devis par case, sans jamais dire « tronqué » (elle ne le dit qu'à 201
lignes ; mesuré : 196 au plus, `p_limite` défaut). Un artisan de plus de
28 brouillons en verrait disparaître sans un mot. Déjà écrit, DÉDUIT, au
cahier §4.12.

**La contradiction (mesurée).** La vraie base compte 3 devis, tous
brouillons, pour un seul pro : **aucun effet aujourd'hui**. Les valeurs
d'`etat` sont les MÊMES qu'avant (0 écart mesuré sur les lignes communes à
20 000 devis ; les deux expressions sont identiques au caractère près).
Mineur, et réglé par le `git pull` aussitôt après la migration.

---

## Ce que j'ai cherché et qui TIENT (constats contredits, avec leur preuve)

Toutes les sondes en `set local role` hors d'un bloc `do`.

| sonde | mesuré |
|---|---|
| B lit la réponse de A | `count = 0` |
| B la modifie, la retire | `UPDATE 0`, `DELETE 0` |
| B note D2 de A (pro_id A, puis pro_id B) | OP035 `non_valide` ×2 |
| B note D1, où A a DÉJÀ une réponse (l'oracle d'une clé primaire prise ?) | OP035 `non_valide` — le déclencheur `before` passe avant la clé primaire : **aucun 23505**, la même réponse qu'un devis inventé |
| B, `insert … on conflict do nothing`, sur D1 puis sur un devis inventé | OP035 `non_valide` ×2 (le déclencheur `before insert` part avant la recherche du conflit) |
| B, `rangement_du_devis(D1 de A)` | OP027 |
| B, la liste | 1 ligne, la sienne ; `totaux` les siens |
| P (particulier) : liste, `devis_suites`, fiche, écriture | 0, 0, OP027, OP035 |
| un visiteur (`anon`) : table, écriture, liste, fiche, `zone_de`, `rangement_de` | 42501 ×6 |
| la date posée par le client : `note_le` en insertion, en modification ; `devis_id`, `pro_id` en modification | 42501 ×4 (la requête entière) |
| l'éditeur SQL pose `note_le = 2001` et `devis_id` d'un autre devis | la base REPOSE `note_le` et GARDE `devis_id` |
| TRUNCATE par l'artisan | 42501 |
| bornes : « accepté » sans date ; `infinity` ; `-infinity` ; demain (Paris) ; aujourd'hui ; la veille du devis | `devis_suite_accord_check` ; OP035 `futur` ; OP035 `avant` ; `futur` ; accepté ; `avant` |
| une façon inconnue, une réponse `expire`, « accepté » sans façon | `devis_suite_moyen_check`, `devis_suite_check`, `devis_suite_accord_check` |
| un brouillon, un devis non rangé | OP035 `non_valide`, OP035 `non_range` |
| « refusé » envoyé avec une date et une façon | rangé avec les deux VIDES |
| un `upsert … do update set accord_le = '2001-01-01'` (une valeur littérale, pas `excluded`) | OP035 `avant` : le déclencheur `before update` juge la ligne FINALE |
| la clé de service (`service_role`) note « accepté » | passe (elle garde son droit sur `borne_de_l_accord`, comme sur la vraie base pour les fonctions d'avant : `{…service_role=X…}`, relevé) |
| minuit de Paris, sur une copie dérivée de la liste à quatre instants écrits : remis le 26/12 23 h 30 Paris + 1 jour | à 22:59:59 UTC le 27/12 : `en_attente` ; à 23:00:00 UTC : `sans_suite`. En été (remis le 13/07 23 h 30, + 1 jour) : `en_attente` à 21:59:59 UTC le 14/07, `sans_suite` à 22:00:00 |
| la coupe à 20 006 devis (90 % validés, 10 % sans fichier, un tiers répondus) | 7 cases × 28 = 196 lignes, dans l'ordre des cases ; `totaux` identiques dans chaque ligne et **égaux à un comptage écrit à part** (sans `zone_de`) ; « en attente » par fin croissante, « sans suite » par fin décroissante ; la fiche = la liste pour les 196 lignes (0 écart) ; `p_limite` 5 → 5, 0 → 1, `null` → 196, −3 → 1 |
| A supprime D1 (validé, répondu) ; B tente | la réponse part ; B : `DELETE 0` |
| `preparer_suppression_compte()` ; `delete from auth.users` | 0 réponse restante ×2 |
| **la course** : une réponse en cours d'écriture, puis la suppression du compte (deux sessions) | la suppression attend 2,09 s, puis passe ; aucun interblocage ; 0 réponse |
| l'ordre inverse | la réponse attend 2,14 s, puis 23503 (`devis_suites_devis_id_pro_id_fkey`) — que `erreurs.js` (l. 1210) dit en français : « … désigne quelque chose qui n'existe plus … rechargez l'écran ». Pas un constat |
| l'export | 54 clés ; A : sa réponse ; B et P : `[]`. La clé seule coûte 36 ms et 1,2 Mo à 5 334 réponses |
| le catalogue, base neuve contre base d'avant (`9f5122d`) | les fonctions `security definer` : **les 65 mêmes** ; 6 fonctions nouvelles, toutes `invoker`, `search_path` posé, exécutables par `authenticated` et jamais par `anon` ni PUBLIC (sauf la fonction du déclencheur, par personne) ; **0 fonction de déclencheur sur 66** appelable par `anon` ou `authenticated` ; `devis_suites` : `{postgres=arwdDxt, service_role=arwdDxt, authenticated=rd}`, droits de colonne `a` sur cinq colonnes et `w` sur trois, **jamais `note_le`** ; une seule politique, `{authenticated}`, `ALL` |
| le rejeu | `schema.sql` joué DEUX fois sur une base neuve : 0 erreur ; joué une troisième fois sur une base PEUPLÉE (40 007 devis, 10 667 réponses) : 0 erreur, rien perdu |
| la migration sur la base d'avant, deux fois | 0 erreur ; `pg_dump -s` **identique** à une base neuve au schéma du jour |

---

## Ce que la MIGRATION devra porter

### Le texte, constructible depuis `schema.sql`

Mesuré en l'assemblant par numéros de ligne du `schema.sql` de `af2efa4` :

1. la section 57 entière (lignes **20365 à 20901**) — le renvoi de 56.4 n'est
   qu'un commentaire ;
2. `mes_donnees()` réécrite et ses droits (lignes **20948 à 21230**) ;
3. les balayages 42 bis (`$droits$`) et 43 (`$portes$`), et le `revoke` de
   `recalcule_chantier` (lignes **21232 à 21353**).

| | mesuré |
|---|---|
| taille | 945 lignes, **56 157 octets** avec commentaires, **≈ 26 065 sans** |
| lignes qui commencent par `drop`, `delete`, `truncate` (en tête, ou après `--`) | **aucune** |
| barres obliques inverses | **aucune** : le transport du connecteur ne change rien |
| ces mots au MILIEU d'une ligne | 7, toutes des formes déjà passées par le connecteur : `on delete cascade`, `alter table … drop constraint if exists` ×3 (03/10), `grant select, delete`, deux `revoke truncate` dans des chaînes de blocs `do` |
| écritures sur des tables existantes | **aucune** (ni `update`, ni `insert`, ni `alter` d'une table d'avant) : aucune ligne réécrite |
| joué deux fois sur la base d'avant | 0 erreur ; `pg_dump -s` identique à une base neuve |

**Deux morceaux qu'il ne faut pas oublier, et la preuve :** la section 57
SEULE, jouée sur la base d'avant (mesuré) laisse
`tient_la_suite_du_devis()` **exécutable par PUBLIC, `anon` et
`authenticated`** (`{=X/postgres, …, anon=X, authenticated=X, …}`), et
l'export **sans** la clé `reponses_a_mes_devis` (`? 'reponses_a_mes_devis'` →
faux). C'est l'incident du 07/10 (une migration qui emporte la table mais pas
`mes_donnees`). Le balayage `$portes$` et `mes_donnees()` font partie de la
migration.

### Les préconditions sur la vraie base (relevées par la FORME, le 27/12)

- `devis_suites` et `rangement_du_devis` **absentes** (`to_regclass`,
  `to_regprocedure` vides) ;
- les md5 des corps de `mes_devis_en_liste` (`47dcd223…`), `mes_donnees`
  (`e6461e7d…`), `est_mon_entreprise` (`502cd1a6…`), `mes_entreprises`
  (`cd062baa…`) et `ranger_le_document` (`32303e54…`) **égaux** à ceux de la
  base d'avant (`9f5122d`) rejouée ici ; `tient_le_devis` diffère (`d980c2a5…`
  sur la vraie base, `827c22d3…` ici) — **connu** (le transport, 2c-3b-3), et
  la migration ne le touche pas (0 occurrence dans son texte) ;
- l'index unique `idx_devis_id_pro (id, pro_id)`, que demande la clé
  étrangère composée : **présent** ;
- PostgreSQL **17.12** ; `work_mem` 2 184 kB ; `lock_timeout` 0 (la
  migration pose le sien).

### Ce qui verrouille quoi (mesuré sur PostgreSQL 16, `lock_timeout = 5s`)

Une seconde session tient un verrou pendant 7 s ; la migration part 1 s
après, sur une copie de la base d'avant :

| ce que tient l'autre session | la migration |
|---|---|
| une écriture de devis en cours (ROW EXCLUSIVE sur `devis`) | **renonce en 5,06 s, rien d'appliqué** (la table n'existe pas après) |
| une lecture de devis (ACCESS SHARE) | passe, 0,12 s |
| `select … for update` sur une ligne de devis (ROW SHARE) | passe, 0,08 s |
| une ligne de devis écrite (ROW EXCLUSIVE sur `devis_lignes`) | passe, 0,13 s |
| ACCESS EXCLUSIVE sur `devis_lignes` (une autre migration) | **renonce en 5,12 s, rien d'appliqué** (l'analyse de `mes_donnees()`) |
| un envoi dans le stockage (ROW EXCLUSIVE sur `storage.objects`) | passe, 0,11 s |
| ACCESS EXCLUSIVE sur `storage.objects` | **renonce en 5,08 s, rien d'appliqué** (l'analyse de `mes_devis_en_liste`) |
| un rangement (ROW EXCLUSIVE sur `devis_figes`) | passe, 0,11 s |
| une écriture de fiche pro (ROW EXCLUSIVE) | passe, 0,17 s |

La clé étrangère vers `devis` prend SHARE ROW EXCLUSIVE sur `devis` jusqu'au
`commit` : pendant ces ~0,1 s, une écriture de devis attend (une lecture,
non). D'où, comme le cahier le dit : Opus fermé sur les deux iPhone, et un
texte renvoyé tel quel s'il rend 55P03 ou 40P01 — il est idempotent et
atomique (mesuré : rien n'est créé quand il renonce).

---

## Observations ANTÉRIEURES à 2c-5a (hors de cette étape, dites pour ne pas les perdre)

- **L'export passe déjà les 8 s à 20 000 devis.** Sur la même donnée, l'export
  d'AVANT 2c-5a (son corps `e6461e7d…`, celui de la vraie base) prend
  **10,2 s**, celui de 2c-5a **11,2 s** ; l'essentiel vient de
  `mes_devis_valides` (79 Mo d'instantanés figés, 1,4 s pour cette seule clé)
  et de `devis_emis`. 2c-5a n'y ajoute que 36 ms. La vraie base en est très
  loin (3 devis). À noter avec les bornes de l'export.
- **`storage.objects` est VERSIONNÉ sur la vraie base** (relevé : les index
  `idx_objects_current_version … where archived_at is null`,
  `objects_bucket_id_name_version_key`…). Le test « à ranger » (56.4, recopié
  en 57.5 et 57.6) ne filtre pas `archived_at is null` : une version archivée
  au même nom, au même eTag et à la même taille dirait « rangé ». Relevé le
  27/12 : **0 ligne archivée, 0 marqueur de suppression, dans tous les
  espaces**. Pas de 2c-5a (le test est inchangé, et l'espace `devis` est sans
  versions).
- **Le prélude local n'a pas l'index `(bucket_id, name collate "C")`** de la
  vraie base : localement, le test « à ranger » se fait par un sous-plan
  haché sur toute la table. Déjà noté par la passation 1 ; mes temps sont donc
  pessimistes, pas optimistes.

## Ce qui n'est PAS vérifié

- PostgreSQL **17** : tout est mesuré sur la 16 (les verrous compris) ;
- le débit disque de la vraie instance (BASE-R1) ;
- BASE-R3 n'est pas provoqué (il faudrait fausser l'horloge du serveur et du
  client ensemble) ;
- l'écran, l'API, Hermes : hors de cet angle ;
- un 2c-5b réel (BASE-R2 n'est qu'une copie dérivée).
