# Second regard sur la migration A de 2c-5a

Fait dans la nuit du 27 au 28/12/2026 (heure de Paris), sur HEAD `42323ad`,
par un agent qui n'a pas écrit la migration. **Rien n'est appliqué, rien n'est
commité.** Mon découpeur, mon empreinte du catalogue, mes données et mes
sabotages sont à moi ; les scripts de l'auteur n'ont servi à aucune preuve
(`releves.py refaire` a seulement été essayé dans une copie, parce que le
LISEZ-MOI demande à l'orchestrateur de s'en servir).

## Verdict : CONFORME

Rien de bloquant. Trois remarques mineures, dont aucune ne demande de toucher
au texte à envoyer.

| fichier jugé | octets | md5 |
|---|---|---|
| `migration-gardee.sql` | 36 474 | `bdc3664888134e1aa132fc7d593480bf` |
| `migration-envoyee.sql` (le texte entre les deux bornes de la garde, au caractère près) | 36 138 | `979801fd2be83d0db6393734a0bd30d4` |

Si l'un de ces md5 change, ce second regard ne vaut plus.

## Les remarques

### SR-1 — mineur — la ligne 4 des relevés (« sessions illisibles ») ne peut pas rougir

PostgreSQL cache aussi `backend_type` d'une session qu'on n'a pas le droit de
lire (il le rend vide). Or la mesure ne garde que
`a.backend_type = 'client backend'` : la session illisible est écartée avant
d'être comptée. **Mesuré** : un rôle sans `pg_read_all_stats`, une autre session
en pleine requête ; la ligne 4 rend `0`, la même mesure sans le filtre rend `1`.

Sans conséquence : la ligne 1 (« ce rôle voit les autres sessions ») rougit
dans ce cas, mesuré aussi, et elle vaut `true` sur la vraie base. À corriger
pour la migration de 2c-5b (`backend_type is null or backend_type = 'client
backend'`), pas maintenant.

### SR-2 — mineur — ce que `releve-apres.sql` ne voit pas

Posés à la main sur l'imitation migrée, ces changements ne font rougir aucune
ligne :

- la valeur par défaut de `p_limite`, le nom d'un paramètre
  (`rangement_du_devis(p_id)`), une fonction devenue `strict` ;
- `devis_suites` ajoutée au temps réel ;
- la RLS de `storage.objects` éteinte, l'espace `devis` rendu public ;
- une réécriture des lignes d'une table hors des huit suivies (`clients`).

**Le texte ne peut produire aucun d'eux** : la garde md5 tient le transport, mon
découpage tient la construction, et mon empreinte complète (qui voit les
arguments, les défauts, `strict`, les publications, et toutes les lignes) est
égale. À savoir pour la prochaine migration.

### SR-3 — mineur — `revoke maintain` voyage pour la première fois DANS une migration

Le balayage 42 bis porte la branche PostgreSQL 17 (`revoke maintain …`). Le
commentaire de `schema.sql` (42 bis) dit qu'elle « part dans un appel À PART de
la migration, pour qu'un refus n'annule rien d'autre ». Relevé dans
l'historique de la vraie base : aucune des 21 migrations relues depuis le 22/10
ne l'avait embarquée, sauf l'appel à part du 02/11 — **qui a exécuté exactement
ces deux ordres, sur PostgreSQL 17, sans refus**. S'ils échouaient quand même,
tout serait annulé d'un bloc et rien ne resterait à moitié. Le LISEZ-MOI devrait
le dire ; le texte n'a pas à changer.

## 1. Les ordres, un par un

Mon découpeur (un automate : commentaires, chaînes, `E'…'`, guillemets, corps
`$…$`), sur `git show 9f5122d:` et `git show HEAD:supabase/schema.sql` :

| | |
|---|---|
| ordres avant · après | 1 387 · 1 425 |
| ajoutés · retirés | **41 · 3** |
| ordres de la migration | 46 |
| ajoutés portés tels quels | 35 |
| ajoutés portés sous une autre forme | 6 : les trois paires `drop constraint` + `add constraint`, devenues trois `add` sous condition |
| ajoutés OUBLIÉS | **aucun** |
| en plus des ajoutés | `set local lock_timeout`, et 7 ordres inchangés au schéma (droits des deux fonctions remplacées, balayages 42 bis et 43, `recalcule_chantier`) |
| étrangers au schéma | **aucun**, `lock_timeout` et les trois formes sous condition mis à part |
| ordre des ordres | celui du schéma |

Les trois ordres retirés sont les anciennes versions de `mes_devis_en_liste`,
de son commentaire, et de `mes_donnees()`. **La table et l'export partent
ensemble** : ce n'est pas l'incident du 07/10.

## 2. Le texte et le connecteur

- 0 barre oblique inverse, 0 retour chariot, 0 tabulation, 0 caractère
  invisible, texte en NFC, aucune espace en fin de ligne ;
- aucune ligne ne commence par `drop`, `delete`, `truncate` (ni `update`, ni
  `insert`), même derrière un commentaire ; `drop` n'y est nulle part ;
- les mots qui restent au milieu d'une ligne — `on delete cascade`, `grant
  select, delete on`, `'revoke truncate, references, trigger on …'`, `grant
  update (…)`, `before insert or update on`, `tg_op = 'UPDATE'` — sont **tous
  déjà passés** par le connecteur dans des migrations gardées (relevé dans
  `supabase_migrations.schema_migrations`, par la présence des motifs ; 2b-5
  les portait tous, à 50 097 octets) ;
- la taille est sous le plus gros envoi déjà passé (60 068 octets, 2b-2).

## 3. La simulation

PostgreSQL 16.15, grappe privée sous `/dev/shm` (socket privée, aucun port),
arrêtée par `pg_ctl` et effacée. Plus proche de la vraie base que celle de
l'auteur sur trois points : la collation ICU `en-US` ; **`postgres` n'est PAS
superutilisateur** (`auth` et `storage` appartiennent à un autre rôle, comme
relevé sur la vraie base) ; les trois restes connus y sont
(`admin_basculer_metier`, « lecture demandes visiteur », la colonne `gele`).

Mes données : trois artisans, deux particuliers ; sept devis, dont six validés
(cinq rangés, dont un au fichier remplacé depuis), un brouillon, une réduction,
un acompte, un devis né d'une demande ; des clients, publications, « j'aime »,
notifications, chantier, poste.

| | résultat |
|---|---|
| la forme gardée, deux fois de suite | code 0, 0 erreur, ~20 ms ; le second passage ne change ni une ligne, ni le catalogue |
| mon empreinte du catalogue (1 956 lignes avant, 1 983 après), contre une base NEUVE au schéma de HEAD joué deux fois | **identique**, aux trois restes que j'ai posés près |
| `pg_dump --schema-only` | identique, aux mêmes restes près |
| avant → après | 27 lignes ajoutées (la table et ses objets, les six fonctions, et les deux déclencheurs internes que la clé étrangère pose sur `devis`), 2 changées (`mes_devis_en_liste`, `mes_donnees`) ; rien d'autre |
| `ctid`, `xmin`, `xmax`, contenu et `relfilenode` des 54 tables | **aucune ligne réécrite** ; seule différence, `devis_suites`, vide |
| `migration-envoyee.sql` en une transaction | le même catalogue |
| les gestes sur la base migrée | mêmes `etat` qu'avant pour les six devis de A ; la case de la liste égale celle de la fiche ; « accepté » et « refusé » notés, dans l'export (54 clés) ; B, un visiteur : rien ; un devis non rangé : refusé ; le compte supprimé emporte ses réponses |

### La garde

Huit textes abîmés (une espace, une apostrophe droite, 28 → 29, un `revoke`
perdu, `mes_donnees` perdue, la dernière ligne perdue, des fins de ligne
Windows, des accents décomposés) : **huit refus, catalogue inchangé**. Un échec
à mi-chemin (une table `devis_suites` d'une autre forme déjà là) : rien
d'appliqué.

### Les verrous (`lock_timeout` 5 s)

| l'autre session tient | la migration |
|---|---|
| une écriture d'un brouillon | renonce en 5,03 s (55P03), rien d'appliqué |
| ACCESS EXCLUSIVE sur `devis_figes`, ou sur `storage.objects` | renonce en 5,03 s, rien d'appliqué |
| une lecture de devis, l'écriture d'un client, d'une fiche pro | passe, ~0,04 s |

## 4. Les relevés

### Chaque verdict est juste

Joués par un rôle de lecture seule fait comme celui du connecteur, dans des
transactions en lecture seule :

- `releve-avant.sql` sur mon imitation : 39 justes ; les 16 fausses sont celles
  qui portent les données de la vraie base (110 à 118), PostgreSQL 17 (93, 99,
  100), l'extension `pgcrypto` rangée dans `public` (81, 91), et les écarts
  connus (91, 94, 95) ;
- `releve-apres.sql` sur mon imitation migrée : 39 justes, **les mêmes 16**,
  avec les mêmes valeurs qu'avant la migration (81 mis à part : + 6) ;
- `releve-apres.sql` sur une base NEUVE au schéma de HEAD : les lignes 10 à 48
  toutes justes. Les attendus de la table et des huit fonctions sont donc ceux
  de `schema.sql`, pas ceux de la migration ;
- l'avant joué après, et l'après joué avant : les lignes 10 à 20, 40 à 48 et
  80 à 83 rougissent.

L'attendu de PostgreSQL 17 pour la ligne 16 (`arwdDxtm` pour `postgres` et
`service_role`) était DÉDUIT ; il est maintenant appuyé par cinq tables nées
sur la vraie base depuis le 02/11, qui portent exactement cette forme.

### Chaque verdict rougit quand on casse ce qu'il vérifie

111 sabotages posés un à un sur l'imitation migrée, 9 sur l'imitation d'avant,
5 sessions concurrentes. **Tous vus par la ligne visée**, sauf la ligne 4
(SR-1). Les plus parlants : `note_le` devenue inscriptible (17), la clé
étrangère sans cascade (12), la politique ouverte (15), le déclencheur éteint
(18), une surcharge de `zone_de` (48), UN caractère de chacun des huit corps
(40 à 47), UNE seule ligne de devis réécrite (111).

Et cinq constructions fautives au md5 RECALCULÉ, que la garde laisse passer :
toutes vues par le relevé d'après — `mes_donnees` oubliée (47), le balayage des
portes oublié (44, 70), le `revoke` d'`authenticated` oublié (16), `note_le`
sans `not null` (11), 28 devenu 29 (46). **Le relevé d'après ne se saute pas.**

## 5. La vraie base, en lecture seule

`releve-avant.sql` rejoué par `SupabaseLecture` le 28/12 vers 0 h 50 (heure de
Paris), relu ensuite identique au fichier : **55 lignes, 55 justes**. Aucune
autre session active ni en transaction, aucun verrou ; 3 devis, 11 lignes,
100 objets du stockage, rien n'a bougé depuis le relevé de l'auteur.

Et un relevé à moi, objet par objet (des signatures et des md5, aucun contenu),
contre mon imitation :

- les 51 tables : colonnes et droits de colonne, politiques, RLS, droits de
  table (le « m » de PostgreSQL 17 mis à part) : **identiques**. Une seule
  différence de contraintes, sur `emetteur` : l'espace insécable de
  `emetteur_denomination_ei_check`, connue ;
- les 136 fonctions : mêmes signatures, réglages, droits, propriétaires (mon
  imitation d'`admin_basculer_metier` n'est qu'une coquille, mise à part). 37
  corps diffèrent de ceux du dépôt ; la cause écrite dans CLAUDE.md
  (commentaires retirés, transport, fins de ligne Windows de
  `preparer_suppression_compte`) n'a pas été remesurée ici. **Aucun n'est
  réécrit par la migration** ; celles qu'elle remplace ou révoque
  (`mes_devis_en_liste`, `mes_donnees`, `recalcule_chantier`) et celles
  qu'elle appelle (`est_mon_entreprise`, `mes_entreprises`,
  `mes_donnees_sans_masquage`, `ma_fiche_pro`) ont le corps du dépôt. Seule
  exception : `mon_compte`, que l'export appelait déjà avant 2c-5a ;
- `query_to_xml`, dont dépend la ligne 20 de l'après et que l'avant n'exécute
  pas (la table est absente), marche pour le rôle de lecture.

## 6. Avant l'envoi

Le LISEZ-MOI est juste, et son ordre aussi. Deux points à garder en tête :

- quelqu'un se sert d'Opus : si les lignes 110 à 118 ont bougé, la procédure
  `releves.py refaire` marche (essayée dans une copie : sans rien changer, elle
  rend les deux fichiers à l'identique ; une valeur changée se retrouve dans
  les deux relevés) ;
- **Opus fermé sur les deux iPhone** : une écriture de devis en cours fait
  renoncer la migration, sans rien appliquer.

## Ce qui n'est PAS vérifié

- **PostgreSQL 17** : tout est joué sur la 16, verrous compris. Le rendu des
  contraintes, des politiques, des index et des déclencheurs est, lui, le même
  sur les deux versions pour tous les objets existants (section 5) ;
- le texte tel que le connecteur le recevra : la garde md5 en décidera ;
- le cache de PostgREST après la migration (étape 6 du LISEZ-MOI) ;
- les essais SQL du dépôt n'ont pas été rejoués sur ma base migrée : son
  catalogue est celui de la base neuve où ils tournent.
