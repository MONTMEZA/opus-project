# Second regard sur la migration B de 2c-5b

Fait le 02/01/2027, de 0 h 34 à 0 h 52 environ (heure de Paris), sur `b9ef9ab` (`supabase/`, `src/` et `scripts/`
inchangés depuis `63ce763`), par un agent qui n'a pas écrit la migration. **Rien n'est appliqué.** Mon
découpeur, mon empreinte du catalogue, mes données et mes sabotages sont à moi (`second-regard/`) ; les
scripts de l'auteur n'ont servi à aucune preuve : `construire.py --verifier` et `releves.py refaire` ont
seulement été essayés dans une copie, parce que le LISEZ-MOI demande à l'orchestrateur de s'en servir.

## Verdict : CONFORME

Rien de bloquant. Trois remarques mineures, dont aucune ne demande de toucher au texte à envoyer.

| fichier jugé | octets | md5 |
|---|---|---|
| `migration-gardee.sql` | 20 549 | `9eeccb77412b1a10fec8c50e08294ce6` |
| `migration-envoyee.sql` (le texte entre les deux bornes de la garde, au caractère près) | 20 213 | `2e6eca3fd91d91b90c94fce22d9a879b` |
| `releve-avant.sql` | 33 175 | `fa459a06646bed41015fe40ebd0100c5` |
| `releve-apres.sql` | 34 628 | `ef6faa113b6b81aaca09a0c6cbf02f82` |

Si l'un des deux premiers change, ce second regard ne vaut plus.

## Les remarques

### SR-1 — mineur — ce que `releve-apres.sql` ne voit pas

Posés à la main sur l'imitation migrée, ceux-ci ne font rougir aucune ligne : le commentaire d'une
contrainte, d'un index ou d'un déclencheur ; une fonction `leakproof` ou son coût ; l'identité de
réplication et les réglages de stockage de `devis` ; une séquence, un type ou une règle (`create rule`)
de plus ; un rôle qui contournerait la RLS ; un droit sur le schéma `public` ; un déclencheur sur
`auth.users` ou `storage.objects` ; les droits de `storage.objects` ; une ligne d'`auth.users` réécrite.

**Le texte ne peut produire aucun d'eux** : la garde md5 tient le transport, mon découpage tient la
construction, et mon empreinte (qui voit les commentaires, les rôles, `auth` et `storage`) comme
`pg_dump` rendent le catalogue attendu. À savoir pour la prochaine migration.

### SR-2 — mineur — la ligne 19 tombe en erreur au lieu de rougir

Si UNE ou DEUX des trois colonnes existaient déjà, `releve-avant.sql` rendrait une erreur SQL (« column
"remplace_numero" does not exist ») et pas un bilan. Une erreur arrête aussi bien qu'une ligne fausse, et
rien de tel n'est sur la vraie base. Avec les trois colonnes, les lignes 10 à 14, 19 et 87 rougissent.

### SR-3 — mineur — une contrainte homonyme serait gardée telle quelle

Une contrainte `devis_remplace_check` plus large, déjà posée, passe la migration sans un mot (elle ne
cherche que le nom). `releve-avant.sql` (10, 15, 84) et `releve-apres.sql` (15) la voient ; elle
n'existe pas sur la vraie base.

## 1. Les ordres, un par un

Mon découpeur (un automate : commentaires, chaînes, `E'…'`, guillemets, corps `$…$`), sur
`42323ad` et `HEAD` :

| | |
|---|---|
| ordres avant · après | 1 425 · 1 441 |
| ajoutés · retirés · déplacés | **21 · 5 · 0** |
| ordres de la migration | **24** |
| ajoutés portés tels quels | 18 |
| ajoutés portés sous une autre forme | 3 : la paire `drop constraint` + `add constraint`, devenue un `add` sous condition (le même texte) ; le `grant insert` de 39 colonnes, devenu sa seule différence avec l'ancien de 38, `remplace_id` |
| ajoutés OUBLIÉS · étrangers au schéma | **aucun · aucun**, sauf `lock_timeout` et la garde de l'index homonyme |
| inchangés au schéma, rejoués | 2 : le balayage de la section 43, `recalcule_chantier` |
| ordre des ordres | celui du schéma |

Les quatre corps sont ceux de `schema.sql`, au caractère près. 141 → 143 fonctions : deux changées, deux
neuves, aucune autre. Le droit de MODIFIER ne contient toujours rien du lien.

## 2. Le texte et le connecteur

- 0 barre oblique inverse, 0 retour chariot, 0 tabulation, 0 caractère invisible, NFC ;
- aucune ligne ne commence par `drop`, `delete` ou `truncate`, et ces trois mots n'y sont nulle part ;
- 20 549 octets, pour un plus gros envoi déjà passé de 60 068 ;
- chaque tournure est déjà passée par le connecteur dans une des 15 migrations gardées (relevé par la
  présence des motifs) : `grant insert (…)` 9 fois, `create or replace trigger` 9, `before insert or
  update on` 6, `insert into public.` dans un corps 4, `for key share`, un `exception … when` et
  `create unique index if not exists` une fois chacun.

## 3. La simulation

PostgreSQL 16.15, grappe privée sous `/dev/shm` (socket privée, aucun port), arrêtée par `pg_ctl` et
effacée. Collation ICU `en-US`, `jit` éteint, **`postgres` n'est pas superutilisateur**, `auth` et
`storage` à d'autres rôles, trois des restes connus de la vraie base.

Mes données : trois artisans, deux particuliers, douze devis dont **neuf validés en 2026** (l'horloge du
SERVEUR posée au 2 novembre puis au 30 décembre), sept rangés dont un au fichier remplacé depuis, quatre
réponses notées, 52 lignes ; 24 tables non vides.

| | résultat |
|---|---|
| la forme gardée, deux fois de suite, en 2027 | code 0, ~30 ms ; le second passage ne change ni une ligne, ni le catalogue (quatre NOTICE) |
| mon empreinte du catalogue (1 819 lignes avant), contre une base NEUVE au schéma de HEAD joué deux fois | **identique**, aux trois restes que j'ai posés près ; `pg_dump --schema-only` aussi |
| avant → après | 9 lignes ajoutées (3 colonnes, contrainte, index, déclencheur, 2 fonctions… et leurs commentaires), 2 changées ; rien d'autre |
| `ctid`, `xmin`, `xmax`, `cmin`, contenu et `relfilenode` des 55 tables | **aucune ligne réécrite** |
| `migration-envoyee.sql` en une transaction | le même catalogue |
| neuf essais du dépôt (43, 49, 49-remise, 49-instantané, 51d, 55, 56, 57, 58), sur ma base migrée et sur une base neuve | les mêmes sorties, aux durées et à mon reste `admin_basculer_metier` près |

### La garde

Dix textes abîmés (une espace, une apostrophe, 28 → 29, le `revoke` perdu, la contrainte rognée, la
dernière ligne perdue, des fins de ligne Windows, des accents décomposés, une insécable, une espace en
fin de texte) : **dix refus, catalogue et lignes inchangés**. Huit terrains différents : six refusés sans
rien appliquer ; le bon index déjà là passe, et c'est juste ; SR-3.

### Les verrous (`lock_timeout` 5 s)

| l'autre session tient | la migration |
|---|---|
| une LECTURE de `devis` ou de « Mes devis », un brouillon, une ligne de devis ou une réponse en cours, ACCESS EXCLUSIVE sur `devis_suites` | renonce en 5,03 s (55P03), rien d'appliqué ; le même texte renvoyé passe |
| une lecture de `devis_suites` ou de `devis_lignes`, une fiche pro, un client, un envoi de fichier | passe, 0,03 s |

## 4. Les relevés

### Chaque verdict est juste

Joués par un rôle de lecture, en lecture seule : `releve-avant.sql` et `releve-apres.sql` rendent sur mon
imitation les mêmes 72 lignes « fausses », avec les MÊMES valeurs avant et après : mes données (110 à
251), PostgreSQL 16, et les restes connus. `releve-apres.sql` joué sur une base NEUVE au schéma de HEAD :
les lignes 10 à 58 justes — les attendus de la migration sont donc ceux de `schema.sql`. Joués à l'envers,
10 à 19, 30 à 34, 81, 82 et 84 à 87 rougissent.

Deux attendus que l'auteur tirait de la vraie base, refaits à part : la ligne 92 (`3dc1131c…`) avec la
vraie signature d'`admin_basculer_metier` ; la ligne 63 (`d980c2a5…`), le corps du dépôt passé par le
transport du connecteur.

### Chaque verdict rougit quand on casse ce qu'il vérifie

**240 sabotages, un par transaction : chacun fait rougir toutes les lignes qu'il vise**, et les 132 lignes
10 à 251 ont toutes rougi au moins une fois, jusqu'à UNE ligne réécrite à l'identique dans une table. Les
lignes 1 à 5, avec de vraies sessions à côté : une requête active (2, 3), une transaction oisive (3), un
verrou sur chacune des cinq tables (5), un rôle qui ne voit pas les autres (1, 4). **La ligne 4 rougit
maintenant : le défaut SR-1 de la migration A est corrigé.**

(Mon premier passage disait « aucune ligne ne rougit » : je comparais le libellé au lieu de la valeur.)

### Trente constructions au md5 RECALCULÉ, que la garde laisse passer

Le témoin ne fait rien rougir. 26 sont vues par le relevé d'après (le `revoke` oublié 33 et 75, le lien ou le
numéro inscriptibles 12 et 13, le balayage 32 et 70, l'index 16, la contrainte 15, le déclencheur 17, la
seconde garde 32, la case 31, une fiche client réécrite 207, le temps réel 102…) ; deux sont refusées par
la base. La dernière, le `grant execute` oublié, **n'a aucun effet** : les droits par défaut de la base le
donnent déjà, le catalogue est identique. **Le relevé d'après ne se saute pas.**

## 5. Le geste entier, sur l'imitation migrée

**59 justes sur 59**, serveur à l'heure réelle (2027), devis validés en 2026 :

- avant et après la migration, la liste, chaque fiche, chaque aperçu (empreinte comprise) et l'export
  rendent la même chose ; les trois colonnes sont vides ;
- **refaire** : seules treize colonnes changent (l'identité, l'état, le numéro, les dates, le lien) ; les
  lignes dans l'ordre de la page, à égalité d'`ordre` ; les totaux et la ventilation égaux ; l'ancien pas
  écrit (`xmin`) ; « Oui » au neuf, « À la signature » et l'urgence non repris, et dits par la fiche ; le
  second appel rend la même version ;
- **modifier** : une ligne et un prix acceptés, une écriture en retard refusée (OP015), le lien fermé
  (42501 ×3) ;
- **valider** : `DEV-2027-0001`, l'ancien `DEV-2026-0001` reste « en attente » avec sa version ; la liste
  dit ce que dit la fiche, pour chaque devis ; validée, elle ne se modifie plus (OP003) ;
- **noter l'ancien** : accepté avant → OP036 `accepte` ; accepté entre-temps → OP036 `ancien_accepte`,
  aucun numéro pris ; accepté après la validation de la version → permis ;
- **supprimer** l'ancien : la version n'est pas touchée et garde son numéro et son jour ; supprimer la
  version : l'ancien se refait ; le compte part avec ses versions ;
- un autre artisan, un particulier, un devis inventé (OP027), un visiteur (42501), un lien vers le devis
  d'un autre (OP036 `non_valide`) : rien n'est écrit.

**À cheval sur deux années, 14 justes sur 14**, l'horloge du serveur posée au 31/12/2026, 23 h 59 min 40 à
Paris : l'ancien validé `DEV-2026-0008`, sa version préparée avant minuit ; son aperçu d'AVANT minuit,
validé après : OP029 ; relu : `DEV-2027-0001`, alors que le serveur est encore le 31/12 en UTC ;
`remplace_jour` vaut le 31/12/2026, et le 01/01/2027 pour un ancien validé à 0 h 00 passée ; deux
compteurs, 2026 à 8 et 2027 à 2. Puis, serveur au 10/05/2027 : « à modifier », validité finie et version
validée → « sans suite » ; la version supprimée, il redevient « à modifier ».

## 6. La vraie base, en lecture seule

`releve-avant.sql` rejoué par `SupabaseLecture` **le 02/01/2027 à 0 h 46 (heure de Paris)**, la requête
relue dans le journal, égale au fichier : **137 justes sur 137**. Aucune autre session active ni en
transaction, aucun verrou ; 14 comptes, 3 devis dont 0 validé, 11 lignes, 100 objets ; rien n'a bougé
depuis le relevé de l'auteur.

Et un relevé à moi, objet par objet (des noms et des md5, aucun contenu), contre mon imitation :

- les 52 tables : index, politiques, déclencheurs, RLS, propriétaire et droits **identiques** ; les
  colonnes et leurs droits aussi, sauf la colonne morte `gele` et l'ordre des colonnes de quatre à cinq
  tables (l'histoire de leurs ajouts ; ni `devis`, ni ses lignes) ; une contrainte, celle d'`emetteur` à
  l'espace insécable, connue ;
- les 142 fonctions : mêmes arguments, réglages, droits et propriétaires. 37 corps diffèrent de ceux du
  dépôt, le même nombre qu'à la migration A (transport, commentaires retirés, fins de ligne Windows) ;
  **aucun n'est réécrit, ni appelé par les deux fonctions neuves**, sauf `tient_le_devis`, expliqué
  ci-dessus ;
- `devis` : 52 colonnes, aucune retirée : les trois neuves prendront bien les rangs 53 à 55 ;
- `postgres` a le droit d'usage de `storage` et lit `storage.objects` ; aucune migration « 2c_5b » dans
  l'historique.

## 7. Avant l'envoi

Le LISEZ-MOI est juste, et son ordre aussi. Essayé dans une copie : `construire.py --verifier` dit « ✔ » ;
`releves.py refaire` rend les deux fichiers à l'identique, et une valeur changée dans
`donnees-avant.json` se retrouve dans les DEUX relevés.

**Opus fermé sur les deux iPhone**, plus que pour la migration A : ici, une simple LECTURE de « Mes
devis » fait renoncer la migration.

## Ce qui n'est PAS vérifié

- **PostgreSQL 17** : tout est joué sur la 16, verrous compris ; le rendu des contraintes, index,
  politiques et déclencheurs est, lui, le même sur les deux versions pour tous les objets existants ;
- le texte tel que le connecteur le recevra : la garde md5 en décidera ;
- `releve-apres.sql` sur la vraie base, et le cache de PostgREST après la migration (geste 6) ;
- deux appuis au même instant : les procédures à deux sessions du dépôt les tiennent, je ne les ai pas
  rejouées ; ni l'application d'avant, ni aucun écran.
