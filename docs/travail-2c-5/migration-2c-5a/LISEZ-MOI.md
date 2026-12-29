# La migration A de 2c-5a — la réponse du client, la fin de validité, « Mes devis » en cases

Construite et simulée dans la nuit du 27 au 28/12/2026, sur HEAD `42323ad`.
**APPLIQUÉE le 28/12/2026 à 18 h 25 (heure de Paris)** — migration
`lot_2c_5a_reponse_du_client`, version `20261228172548` en UTC —, avec
l'accord du propriétaire (« Oui, Opus est fermé »), en un envoi, la garde
acceptant le md5. Relevé avant : 55 lignes justes sur 55 ; relevé après :
55 sur 55 (empreinte `5e2e6afefd03914d17c3ac0751824bd6`), aucune ligne
existante réécrite. Ce qui suit a été écrit AVANT.

 Elle passe AVANT le `git pull` des commits
« NE PAS FAIRE git pull AVANT LA MIGRATION 2c-5a ».

| fichier | ce que c'est |
|---|---|
| `migration-gardee.sql` | **ce qu'on envoie** : UN bloc `do`, qui compare md5(texte) et n'exécute rien s'il diffère. 36 474 octets, 680 lignes, md5 `bdc3664888134e1aa132fc7d593480bf` |
| `migration-envoyee.sql` | le texte qu'il exécute, à lire. 36 138 octets, 670 lignes, md5 `979801fd2be83d0db6393734a0bd30d4` (la valeur que la garde attend) |
| `releve-avant.sql`, `releve-apres.sql` | les deux relevés, par `SupabaseLecture.execute_sql` : une requête, 55 lignes (n, objet, valeur, attendu, juste), **les fausses en tête** |
| `releve-avant.md` | le relevé d'avant, joué le 28/12 à 0 h 36 (Paris) : 55 justes sur 55 |
| `construire.py` | prend chaque morceau dans `schema.sql` ; `--verifier` dit si les deux fichiers sont encore ceux de `schema.sql` |
| `releves.py`, `attendus/` | fabriquent les deux relevés (`refaire`) |

## L'ordre exact des gestes de l'orchestrateur

1. **L'accord du propriétaire, et Opus fermé sur les DEUX iPhone.** Une
   écriture de devis en cours ferait renoncer la migration.
2. `python3 docs/travail-2c-5/migration-2c-5a/construire.py --verifier` → « ✔ ».
   S'il refuse, `schema.sql` a bougé : tout est à resimuler.
3. **`releve-avant.sql`** par `SupabaseLecture.execute_sql`. Les 55 lignes
   justes. Sinon :
   - lignes 2 à 5 (sessions, verrous) : attendre, rejouer ;
   - lignes 110 à 118 (les données) : quelqu'un s'est servi d'Opus depuis le
     28/12 à 0 h 36, c'est permis. Recopier les nouvelles valeurs dans
     `attendus/donnees-avant.json`, puis `python3 releves.py refaire` : les
     DEUX relevés se refont. Sans cela, `releve-apres.sql` accuserait la
     migration de ce que quelqu'un d'autre a écrit ;
   - toute autre ligne : **on n'envoie pas**. Le terrain n'est plus celui qui a
     été simulé.
4. **`migration-gardee.sql`**, entier, par `apply_migration` du connecteur
   principal, sous le nom **`lot_2c_5a_reponse_du_client`**.
   - « Migration 2c-5a REFUSÉE : le texte reçu n’est pas celui qui a été
     simulé » : une faute de recopie, rien n'est appliqué ; recommencer ;
   - `55P03` (verrou) ou `40P01` : rien n'est appliqué ; renvoyer le même
     texte (il est rejouable) ;
   - une expiration sans réponse : NE PAS renvoyer avant d'avoir joué
     `releve-apres.sql` (ou `releve-avant.sql`), qui dit si elle est passée.
5. **`releve-apres.sql`**, aussitôt. Les 55 lignes justes : la table, ses
   droits et sa politique ; les huit fonctions ; aucune porte ouverte ; aucun
   objet voisin touché ; **aucune ligne réécrite** (mêmes `id:xmin`, mêmes
   `relfilenode`). Une ligne fausse se lit AVANT de dire `git pull`.
6. Avec la seule clé publiable, `rpc/rangement_du_devis` : **401 · 42501**
   (la fonction est connue de PostgREST, et refusée à un visiteur). Un
   404 · PGRST202 voudrait dire que son cache n'est pas rechargé.
7. *(Note du 29/12/2026 : PAS fait ainsi, et plus à faire. Le propriétaire a
   choisi un seul essai pour 2c-5a et 2c-5b : pas de `git pull` tant que la
   migration de 2c-5b n'est pas appliquée, `../8-reponses.md`.)*
   Puis le propriétaire fait `git pull` et `npx expo start -c`, aussitôt :
   l'ancienne application lit la nouvelle liste (mêmes `etat`), dans un autre
   ordre, et ne dirait jamais qu'une case est coupée (relecture BASE-R4).
   Aucun module natif, aucune reconstruction. Enfin, l'essai du cahier (§9.1).

## Ce qu'elle porte — 46 ordres

- `set local lock_timeout = '5s'` ;
- **la section 57** : quatre fonctions pures, la table `devis_suites` et son
  index, trois contraintes, la RLS et sa politique, les droits de table et de
  colonne, le déclencheur, `rangement_du_devis`, `mes_devis_en_liste` remplacée ;
- **`mes_donnees()`** et ses droits : la clé `reponses_a_mes_devis` ;
- **les balayages 42 bis et 43**, et le `revoke` de `recalcule_chantier` : sans
  celui des portes, la fonction du déclencheur resterait appelable par tous.

`construire.py` compare `schema.sql` à celui de `9f5122d` : les **41 ordres que
2c-5a ajoute** sont tous portés ; 7 sont rejoués par convention (des droits et
les deux balayages, inchangés) ; les 3 retirés sont les anciennes versions des
deux fonctions et d'un commentaire. Il change deux choses au texte du schéma :
les commentaires partent, HORS des corps (eux restent octet pour octet) ; et
chaque paire `drop constraint` + `add constraint` devient un `add` sous
condition dans un bloc `do` (cahier §4.12).

Mesuré sur le texte : **aucune barre oblique inverse** (le transport du
connecteur ne change donc rien : texte envoyé = texte reçu), aucun caractère
invisible, aucune ligne qui commence par `drop`, `delete` ou `truncate` (même
dans un corps, même derrière un `--`), et le mot `drop` nulle part ; aucune
écriture dans une table d'avant, donc aucun rattrapage. Six sabotages du
schéma (un ordre oublié, une borne en double, une barre, une ligne « delete »,
un `update` d'une table d'avant, une contrainte sans son ajout) sont tous
refusés par `construire.py`.

## Ce qui a été simulé

PostgreSQL 16.15, grappe privée (socket privée, aucun port), arrêtée et effacée.
L'imitation : `local-prelude.sql` et `schema.sql` de `9f5122d` rejoué deux fois,
avec le décor de l'essai 57 : 3 comptes, 6 devis validés, 1 brouillon,
7 lignes, 6 blocs figés, 5 documents rangés.

| | résultat |
|---|---|
| la forme gardée, deux fois de suite | code 0, 0 erreur, 31 à 36 ms ; le second passage émet deux NOTICE « already exists, skipping » |
| `pg_dump --schema-only`, contre une base neuve au schéma de HEAD | **identique** (16 030 lignes, les deux jetons aléatoires mis à part), avec et sans données ; et de même pour `migration-envoyee.sql` en une transaction |
| les lignes : `ctid`, `xmin`, `xmax` et `relfilenode` des 54 tables, avant et après deux passages | **aucune réécrite** ; la seule différence est `devis_suites`, vide |
| `releve-avant.sql` sur l'imitation, `releve-apres.sql` sur l'imitation migrée | 55 et 55 justes ; et le relevé d'avant joué APRÈS en rend 24 fausses |
| la même chose dans une base à la collation de la vraie (ICU en-US) | 55 et 55 justes |
| les essais 57, 43, 51d, 56 sur l'imitation migrée, jugés par leurs oracles | justes ; et les **37 essais** d'un seul fichier le sont tous. L'essai 57 rougit sur l'imitation NON migrée |
| un geste sur l'imitation migrée avec ses données | A lit ses cases, note « accepté », la fiche et l'export le disent ; B n'en voit rien |

Sur l'imitation migrée QUI A DES DONNÉES, l'essai 56 rend une valeur de travers
(`metadonnees_attendu_2` vaut 7) : il compte les documents de tout l'espace
`devis`, et le décor en porte 5 de plus. C'est l'essai qui suppose une base
vide, pas la migration ; les trois autres y sont justes.

### La garde

| le texte reçu | résultat |
|---|---|
| une espace de trop ; un `>` devenu `>=` dans un corps ; un `revoke` retiré ; le md5 attendu faux | **refusé ×4**, `pg_dump` identique à l'avant : rien n'est appliqué |
| fautif, mais au md5 RECALCULÉ (la construction fausse, que la garde ne peut pas voir) | appliqué, et **le relevé d'après le voit ×6** : `anon` garde ses droits (16), `note_le` inscriptible (17), la clé étrangère sans cascade (12), le balayage des portes oublié (44 et 70), l'export oublié (47), la politique ouverte à tous (15) |

**La garde protège le transport, pas la construction : le relevé d'après ne se
saute jamais.**

### Les verrous (`lock_timeout` de 5 s, une autre session tenant le verrou 8 s)

| ce que tient l'autre session | la migration |
|---|---|
| une écriture de devis | **renonce en 5,02 s (55P03), rien d'appliqué** |
| ACCESS EXCLUSIVE sur `devis_lignes`, ou sur `storage.objects` (une autre migration) | **renonce en 5,03 s, rien d'appliqué** |
| une lecture de devis ; un `select … for update` ; une écriture d'une ligne de devis, d'une fiche pro, d'un bloc figé, un envoi dans le stockage | passe, 31 à 35 ms |

Elle tient jusqu'à son `commit` SHARE ROW EXCLUSIVE sur `devis` (la clé
étrangère : les écritures de devis attendent, pas les lectures), ACCESS
EXCLUSIVE sur `devis_suites` seule, et ACCESS SHARE sur les tables que nomment
`mes_donnees()` et `mes_devis_en_liste`.

## Ce qui n'est PAS vérifié

- **PostgreSQL 17** : tout est simulé sur la 16 (les verrous compris). Les deux
  relevés, eux, ont l'attendu de la 17 : le « m » de MAINTAIN pour `postgres`
  et `service_role` dans les droits de table (16). C'est DÉDUIT des droits par
  défaut relevés sur la vraie base, et des migrations passées ;
- **`releve-apres.sql` n'a pas pu être joué sur la vraie base** : il partage
  sa mesure mot pour mot avec `releve-avant.sql`, qui y a tourné ; seuls ses
  attendus diffèrent ;
- l'imitation n'a pas les restes connus de la vraie base (`admin_basculer_metier`,
  « lecture demandes visiteur », la colonne `gele`, les corps changés par le
  transport) ; la migration ne nomme aucun d'eux. Les balayages 42 bis et 43
  passent sur TOUTES les tables et fonctions de `public` : sur la vraie base,
  ils n'ont rien à retirer (lignes 70 et 73 à 0 avant la migration) ;
- la migration a été jouée en superutilisateur ; sur la vraie base, `postgres`
  ne l'est pas, mais il possède chaque table et chaque fonction de `public`
  (lignes 72 et 74 à 0) ;
- les procédures à deux sessions et les parités (`npm run essais-sql`) n'ont
  pas été rejouées sur l'imitation migrée : son catalogue est identique à celui
  de la base neuve où elles tournent.
