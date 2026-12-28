# Le relevé d'AVANT, joué sur la vraie base

Joué **le 28/12/2026 à 0 h 36, heure de Paris** (27/12, 23 h 36 UTC), par
`SupabaseLecture.execute_sql` (rôle de lecture seule) : `releve-avant.sql`,
tel qu'il est ici. **55 lignes, 55 justes.** Rien que la forme : des comptes,
des définitions, des md5 — aucun nom, aucun texte, aucun prix, aucun
identifiant. Une première lecture de la même mesure, sans attendus, quelques
minutes plus tôt, a donné les valeurs 80 à 118 (`attendus/donnees-avant.json`) ;
la seconde les a retrouvées toutes. Les lignes 10 à 79 sont jugées contre
l'imitation locale (`schema.sql` de `9f5122d`), pas contre la vraie base.

Ce que ça dit :

- **le terrain est celui qui a été simulé** : `devis_suites` et ses six
  fonctions absentes ; `mes_devis_en_liste` et `mes_donnees` identiques au
  dépôt d'avant (corps, réglages, droits, commentaire) ; l'index
  `idx_devis_id_pro` présent et valide ; les quatre fonctions que la migration
  appelle ou révoque, identiques à l'imitation (90) ; toutes les tables et
  fonctions de `public` à `postgres` ; les 123 index et les 84 déclencheurs,
  identiques à l'imitation (96, 98) ;
- **aucune autre session** active, en transaction, ou illisible ; aucun verrou ;
- **les écarts avec l'imitation sont les restes connus**, et la migration n'y
  touche pas : une fonction `security definer` de plus
  (`admin_basculer_metier`, d'où 66 au lieu de 65), une politique de plus
  (« lecture demandes visiteur », `using (false)`, d'où 86 au lieu de 85) — les
  deux présentes, relevées à part. Les md5 91, 93, 94, 95 et 97, qui portent
  TOUT le reste, diffèrent donc de l'imitation (ces deux restes, le « m » de
  PostgreSQL 17, la colonne `gele`, des corps changés par le transport : écarts
  écrits dans CLAUDE.md, pas redétaillés ici). Ils ne servent qu'à dire
  « rien n'a bougé » entre l'avant et l'après ;
- **100 objets dans le stockage** : quatre fichiers de l'espace `publications`
  sont arrivés depuis le relevé de l'essai du 27/12 à midi (96). Quelqu'un se
  sert d'Opus : ce relevé se rejoue juste avant l'envoi, Opus fermé.

| n | ce qui est mesuré | valeur | juste |
|---|---|---|---|
| 1 | ce rôle voit les autres sessions (sinon 2 à 4 ne prouvent rien) | `true` | oui |
| 2 | requêtes actives des autres sessions | `0` | oui |
| 3 | transactions ouvertes des autres sessions | `0` | oui |
| 4 | sessions illisibles | `0` | oui |
| 5 | verrous des autres sessions sur devis, devis_figes, devis_lignes, storage.objects | `0` | oui |
| 10 | devis_suites | `absente` | oui |
| 11 | colonnes : nom, type, non vide, défaut | `vide` | oui |
| 12 | contraintes : nom, validée, définition | `vide` | oui |
| 13 | index : valide, définition | `vide` | oui |
| 14 | RLS posée, RLS forcée, propriétaire | `vide` | oui |
| 15 | politique : nom, permissive, rôles, commande, using, with check | `vide` | oui |
| 16 | droits de TABLE, en valeur absolue | `vide` | oui |
| 17 | droits de COLONNE, en valeur absolue | `vide` | oui |
| 18 | déclencheur : actif, définition | `vide` | oui |
| 19 | commentaire de la table (md5) | `vide` | oui |
| 20 | lignes de devis_suites | `vide` | oui |
| 21 | l’index que demande la clé étrangère | `t CREATE UNIQUE INDEX idx_devis_id_pro ON devis USING btree (id, pro_id)` | oui |
| 40 | fin_de_validite : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `vide` | oui |
| 41 | borne_de_l_accord : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `vide` | oui |
| 42 | zone_de : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `vide` | oui |
| 43 | rangement_de : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `vide` | oui |
| 44 | tient_la_suite_du_devis : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `vide` | oui |
| 45 | rangement_du_devis : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `vide` | oui |
| 46 | mes_devis_en_liste : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `47dcd2234bdb9e3bb7750d940dba96e6 sql s f {search_path=public} TABLE(devis jsonb, etat text) {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} 959fbfbccba5fabf29a65cd80ae79d46` | oui |
| 47 | mes_donnees : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5) | `e6461e7d204bdbfdabb27e13a5dbc60e sql s f {search_path=public} jsonb {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres}` | oui |
| 48 | définitions portant l’un de ces huit noms (aucune surcharge) | `2` | oui |
| 70 | fonctions de déclencheur appelables par anon ou authenticated | `0` | oui |
| 71 | fonctions security definer appelables par anon | `0` | oui |
| 72 | fonctions de public qui n’appartiennent pas à postgres | `0` | oui |
| 73 | TRUNCATE, REFERENCES, TRIGGER, MAINTAIN d’anon ou authenticated sur les tables de public | `0` | oui |
| 74 | tables de public qui n’appartiennent pas à postgres | `0` | oui |
| 80 | tables de public | `51` | oui |
| 81 | fonctions de public | `136` | oui |
| 82 | fonctions de déclencheur de public | `65` | oui |
| 83 | politiques de public | `86` | oui |
| 90 | les fonctions appelées par la migration (md5 de tout) | `est_mon_entreprise 8e0247167a7538393955b060110430f6 ; mes_donnees_sans_masquage 17f770e968b7ce7d238a906d2eb92e42 ; mes_entreprises 3e2e22db4b9205c88b3eba208c3c3ba2 ; recalcule_chantier f3248650b23b80b3252672ab3e8a841f` | oui |
| 91 | les AUTRES fonctions de public (md5 : corps, réglages, droits) | `8be329aaa36773604849f8ff06574e4e` | oui |
| 92 | les fonctions security definer (nombre, md5 des signatures) | `66 3dc1131c2a7c7b4a11da18d21ef88ede` | oui |
| 93 | les AUTRES tables : RLS et droits de table (md5) | `2450599ae4e0498e248259ae0614537b` | oui |
| 94 | les AUTRES tables : colonnes et leurs droits (md5) | `112fb6e6f4bceecb9f0e5bcd236fbb92` | oui |
| 95 | les AUTRES tables : contraintes (nombre, md5) | `318 7e7d3a8dc5b93297229b3a85aad687e9` | oui |
| 96 | les AUTRES tables : index (nombre, md5) | `123 9161915478baf209cb19029a28865c2e` | oui |
| 97 | les AUTRES politiques, public et stockage (nombre, md5) | `99 2a7c8c6a9b5c299fa63bdc788a1dc5cc` | oui |
| 98 | les AUTRES déclencheurs de public (nombre, md5) | `84 ec0cf6e5d68a6cb52cf7f9461fe28c5e` | oui |
| 99 | les droits par défaut de postgres dans public | `f {anon=X/postgres,authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; r {anon=arwd/postgres,authenticated=arwd/postgres,postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres} ; S {anon=rwU/postgres,authenticated=rwU/postgres,postgres=rwU/postgres,service_role=rwU/postgres}` | oui |
| 100 | PostgreSQL ; espaces du stockage | `170012 ; 7` | oui |
| 110 | comptes ; devis validés ; documents rangés ; objets de l’espace devis | `14 ; 0 ; 0 ; 0` | oui |
| 111 | devis : lignes, empreinte id:xmin, relfilenode | `3 c4876ff6202bea7506d5d82dcb402ff7 26689` | oui |
| 112 | devis_lignes : lignes, empreinte id:xmin, relfilenode | `11 af6fede84b0d49e3503954b371222140 26725` | oui |
| 113 | devis_tva : lignes, empreinte id:xmin, relfilenode | `4 af73d80015f4dd5d599fcc7bddfb25c3 26744` | oui |
| 114 | devis_figes : lignes, empreinte id:xmin, relfilenode | `0 aucune 28200` | oui |
| 115 | devis_compteurs : lignes, empreinte id:xmin, relfilenode | `1 424aa9a07b22f70a25347c95e3eb5f07 28183` | oui |
| 116 | emetteur : lignes, empreinte id:xmin, relfilenode | `1 73363617110591ce3ab0fbe8cdc19d40 26451` | oui |
| 117 | fiches pro : lignes, empreinte id:xmin, relfilenode | `8 38a204458721c56cb08b1d2ee77f0029 17505` | oui |
| 118 | objets du stockage : lignes, empreinte id:xmin, relfilenode | `100 39f4c2d04e6d7bd778534cb5a1f3e9ae 17328` | oui |
