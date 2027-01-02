# La migration B de 2c-5b — « Faire une nouvelle version »

Construite et simulée le 01/01/2027, sur le `schema.sql` du dernier commit ; resimulée
en entier le 02/01 (99 verdicts, tous justes), sans qu'un octet de ce qu'on envoie ait bougé.
**APPLIQUÉE le 02/01/2027 à 13 h 56 (heure de Paris)** — migration
`lot_2c_5b_nouvelle_version`, version `20270102125648` en UTC —, avec l'accord du
propriétaire (« Oui, Opus est fermé »), en UN appel, la garde acceptant le texte reçu.
`releve-avant.sql` juste avant : **137 justes sur 137** ; `releve-apres.sql` aussitôt
après : **137 justes sur 137** (la première fois qu'il tourne sur la vraie base) ;
PostgREST, avec la seule clé publiable : **401 · 42501** « permission denied for
function refaire_devis ». **L'essai (geste 7) est joué le même jour**, de 14 h 00 à 14 h 08 : 224
vérifications justes sur 224, le ménage prouvé (44 et 13), les journaux du serveur lus
aussitôt. **Le `git pull` est permis depuis (geste 8)** ; les titres « NE PAS FAIRE
git pull AVANT LA MIGRATION B » ne valent plus. Ce qui suit est resté tel qu'écrit AVANT l'envoi.

| fichier | ce que c'est |
|---|---|
| `migration-gardee.sql` | **ce qu'on envoie** : UN bloc `do`, qui compare md5(texte) et n'exécute rien s'il diffère. 20 549 octets, 383 lignes, md5 `9eeccb77412b1a10fec8c50e08294ce6` |
| `migration-envoyee.sql` | le texte qu'il exécute, à lire. 20 213 octets, 373 lignes, md5 `2e6eca3fd91d91b90c94fce22d9a879b` (la valeur que la garde attend) |
| `releve-avant.sql` (33 175 octets), `releve-apres.sql` (34 628 octets) | les deux relevés, par `SupabaseLecture.execute_sql` : une requête, un **BILAN** en tête puis 137 lignes (n, objet, valeur, attendu, juste), **les fausses en premier** |
| `releve-avant.md` | le relevé d'avant, joué le 01/01/2027 à 23 h 44 (Paris) : **137 justes sur 137** |
| `construire.py` | prend chaque morceau dans `schema.sql` ; `--verifier` dit si les deux fichiers sont encore ceux de `schema.sql` |
| `releves.py`, `attendus/` | fabriquent les deux relevés (`refaire`) |
| `simulation/` | `grappe.py` et `simuler.py` (la migration, la garde, les verrous, les lectures courtes, les gestes) ; `essais.py` (les essais SQL du dépôt sur l'imitation migrée) ; `ancienne_application.py` |

## Les gestes de l'orchestrateur, dans cet ordre

1. **L'accord du propriétaire, et Opus FERMÉ sur les DEUX iPhone** (le sien,
   celui de son frère), jusqu'à la fin de l'essai. Pas à cause des verrous — une
   lecture de l'application ne gêne pas la migration (plus bas) — mais des RELEVÉS :
   une ouverture peut écrire (une vue, une visite), et les lignes 110 à 251 accuseraient
   la migration, ou l'essai. **Aucun autre agent ne lit la base pendant les gestes 3 à 5.**
   Dans le même message, lui dire pour son **attestation décennale** (geste 8).
2. `python3 -B docs/travail-2c-5/migration-2c-5b/construire.py --verifier` → « ✔ ».
   S'il refuse, `schema.sql` a bougé : tout est à resimuler.
   **Lire `date`, puis jouer les gestes 3, 4 et 5 D'UN TRAIT** (quelques minutes). Cette
   machine s'endort parfois des heures sans redémarrer : si l'heure a sauté entre le 3
   et le 4, rejouer le 3 ; entre le 4 et le 5, jouer le 5 quand même — ses lignes 110 à
   251 diront si quelqu'un a écrit entre-temps.
3. **`releve-avant.sql`**, entier, par `SupabaseLecture.execute_sql`.
   `BILAN 137 justes sur 137`. Sinon, les lignes fausses sont en tête :
   - **1 à 5** (sessions, verrous) : quelqu'un est connecté ; attendre, rejouer.
     La ligne 1 à `false` : ce rôle ne voit pas les autres, 2 à 5 ne prouvent rien ;
   - **110 à 251** (les données), et seulement elles : quelqu'un s'est servi
     d'Opus depuis le 01/01 à 23 h 37, c'est permis. Recopier les nouvelles valeurs
     dans `attendus/donnees-avant.json`, puis `python3 -B releves.py refaire` : les
     DEUX relevés se refont (les commiter). Rejouer. Sans cela, `releve-apres.sql` accuserait la
     migration de ce que quelqu'un d'autre a écrit ;
   - **une ligne de 10 à 104 : on n'envoie pas.** Le terrain n'est plus celui qui a
     été simulé.
4. **`migration-gardee.sql`**, ENTIER et tel quel, par `apply_migration` du
   connecteur principal, sous le nom **`lot_2c_5b_nouvelle_version`**.
   - « Migration 2c-5b REFUSÉE : le texte reçu n’est pas celui qui a été simulé » :
     une faute de recopie, rien n'est appliqué ; recommencer depuis le fichier ;
   - « Migration 2c-5b REFUSÉE : autre chose porte déjà le nom idx_devis_remplace » :
     s'arrêter, rien n'est appliqué, le terrain n'est pas celui qui a été simulé ;
   - `55P03` (verrou) ou `40P01` : rien n'est appliqué. Une transaction est restée
     OUVERTE près de cinq secondes : rejouer `releve-avant.sql`, dont les lignes 2 à 5 la
     comptent (un relevé, un éditeur SQL, un autre agent), attendre qu'elle finisse, puis
     renvoyer le même texte (il est rejouable) ;
   - une expiration sans réponse : NE PAS renvoyer avant d'avoir rejoué
     `releve-apres.sql`, qui dit si elle est passée.
5. **`releve-apres.sql`**, aussitôt. `BILAN 137 justes sur 137` : les trois
   colonnes, leurs droits, la contrainte, l'index, le déclencheur ; les quatre
   fonctions, corps ET commentaire ; tout 2c-5a intact ; aucune porte ouverte ;
   aucun voisin touché ; **aucune ligne réécrite**, table par table. Il ne se
   saute JAMAIS (la garde, plus bas). Une ligne fausse se comprend AVANT la suite.
6. Avec la seule clé publiable, `POST /rest/v1/rpc/refaire_devis`
   (`{"p_devis": "<un uuid inventé>", "p_nouveau": "<un autre>"}`) :
   **401 · 42501**, la fonction est connue de PostgREST et refusée à un visiteur.
   Un 404 · PGRST202 : son cache n'est pas rechargé ; attendre une minute.
7. **L'essai sur la vraie base**, `../essai-vraie-base-2c-5b/MODE-D-EMPLOI.md`
   (son propre relevé de départ, ses comptes jetables, pas à cheval sur minuit).
8. **SEULEMENT ENSUITE**, le propriétaire fait `git pull` puis `npx expo start -c`.
   Aucun module natif, aucune reconstruction. 2c-5a et 2c-5b s'essaient alors
   ensemble sur son iPhone (sa décision du 29/12). Lui dire, sans attendre ce geste :
   **l'attestation décennale rangée dans « Mon entreprise » n'est plus valable** (relu par la
   forme le 02/01/2027 à 0 h 55, à Paris : une attestation, jointe, finie). Un devis ne se
   valide plus que si l'on répond « Non » à la question décennale ; or, de ses trois
   brouillons, un répond « Oui » et deux ne répondent pas. C'est à demander à son assureur
   dès maintenant. Le devis de l'essai, lui, répond « Non »
   (`../construction-2c-5b/questions-iphone.md`) : il se valide dans les deux cas.

À noter ensuite ici et dans la documentation : l'heure de Paris, la version rendue
par le connecteur, le bilan des deux relevés ; et que les avertissements des
commits ne valent plus.

## Ce qu'elle porte — 24 ordres

Ceux de `../construction-2c-5b/relecture-base.md` (§5), dans leur ordre :

1 `set local lock_timeout = '5s'` · 2 à 4 les colonnes `remplace_id`,
`remplace_numero`, `remplace_jour` de `devis`, vides et SANS défaut · 5 à 7 leurs
commentaires · 8 `devis_remplace_check`, sous condition · 9 la garde d'un index (ou
d'une table) homonyme · 10 `idx_devis_remplace`, unique et PARTIEL · 11
`grant insert (remplace_id)` à `authenticated`, et rien d'autre · 12-13
`rangement_du_devis` et son commentaire · 14-15 `mes_devis_en_liste` et son
commentaire · 16 à 18 `tient_la_version_du_devis`, son déclencheur, son
commentaire · 19 à 22 `refaire_devis`, son `revoke`, son `grant`, son commentaire ·
23 le balayage des portes (section 43) · 24 le `revoke` de `recalcule_chantier`.

`construire.py` compare `schema.sql` à celui de `42323ad`, ordre par ordre
(1 425 → 1 441) : 21 ajoutés, 5 anciennes versions retirées, aucun déplacé, et la
migration les porte tous. **141 → 143 fonctions : deux changées, deux neuves, les
139 autres identiques octet pour octet**, dont `instantane_du_devis`,
`tient_le_devis`, `valider_devis`, `apercu_du_devis`, `fige_le_devis`,
`motifs_refus_remise` et `mes_donnees()` (l'export rend des lignes entières : les
trois colonnes y entrent toutes seules).

Ce qu'il change au texte du schéma, et rien d'autre : les commentaires partent,
HORS des corps (eux restent octet pour octet) ; `drop constraint` + `add
constraint` devient un `add` sous condition ; le `grant insert` de 39 colonnes
devient sa seule différence avec l'ancien. Mesuré : aucune barre oblique inverse
(texte envoyé = texte reçu), aucun caractère invisible, les mots `drop`, `delete`
et `truncate` NULLE PART, aucune écriture dans une table, aucun rattrapage.

## Ce qui a été simulé

PostgreSQL 16.15, grappes privées (une socket, aucun port), arrêtées et effacées.
Comme sur la vraie base, `postgres` n'y est PAS superutilisateur pendant la
migration, `auth` et `storage` appartiennent à un autre rôle, et le relevé est lu
par `supabase_read_only_user`. L'imitation : `schema.sql` de `42323ad`, rejoué deux
fois ; avec ses données, 3 comptes, 9 devis dont 6 validés, 19 lignes, 6 blocs
figés, 5 documents rangés, 3 réponses notées, 23 tables non vides.

| | résultat |
|---|---|
| la forme gardée, deux fois de suite, avec et sans données | 0 erreur, 15 à 23 ms ; le second passage émet quatre NOTICE « already exists, skipping » |
| `pg_dump --schema-only`, contre une base neuve au schéma du jour | **identique** (16 353 lignes) ; et de même pour `migration-envoyee.sql` en une transaction |
| `ctid`, `xmin`, `xmax`, contenu et `relfilenode` des 55 tables de public, auth et storage | **aucune ligne réécrite** |
| `releve-avant.sql` avant, `releve-apres.sql` après | 137 et 137 justes ; joués à l'envers, 21 fausses |
| la même chose sur une imitation PROCHE (collation ICU en-US, les restes connus de la vraie base) | pareil ; et les neuf nombres (80 à 88) y sont ceux de la vraie base |
| les gestes : listes, fiches, instantané, « Pour le remettre », export | inchangés ; `refaire_devis` fait sa version, la rend au second appel, refuse un particulier, un autre artisan (OP027), un visiteur (42501), un devis noté accepté (OP036) ; le compte part avec ses versions |

### Les essais SQL du dépôt, sur l'imitation migrée

Le modèle de `npm run essais-sql` est remplacé, dans des copies, par l'imitation
MIGRÉE (`essais.py`) ; les essais et leur juge ne changent pas.

| les essais | sur quoi | résultat |
|---|---|---|
| les **54 entrées** d'aujourd'hui (39 essais, 12 procédures à deux sessions, 3 parités), dont 58, 57, 49, 51d, 55, 56 et 43 | l'imitation migrée | **54 sur 54** |
| les mêmes | l'imitation migrée QUI A DES DONNÉES | 44 sur 54. Les dix autres comptent des tables entières (celui de la section 56, les documents de tout l'espace `devis`) : **ce sont les données, pas la migration** — sur une base NEUVE qui porte les mêmes données, les dix mêmes, pour les mêmes raisons ; et les sorties entières de 43, 49, 49-instantané, 51d, 55, 56, 57 et 58 y sont identiques, ligne à ligne |
| les 51 entrées de `42323ad`, l'application d'avant | l'imitation migrée | **47 sur 51**, et les quatre attendues (`relecture-base.md` §6) : 49, 49-conditions, 51d et la parité de l'instantané. Comparées à la même base SANS la migration, elles ne diffèrent que par une LISTE : trois colonnes vides de plus et le droit d'insérer le lien, une contrainte, un déclencheur et sa fonction, `refaire_devis`. Aucun montant, aucun refus |
| les 54 entrées d'aujourd'hui | l'imitation NON migrée (la contre-épreuve) | 8 rouges, tout ce qui éprouve 2c-5b : 58, 49, 49-conditions, 51d, les deux procédures « refaire », les parités de l'instantané et de la validation. Ces essais VOIENT donc si la migration est passée |

### La garde

| le texte reçu | résultat |
|---|---|
| une espace, une apostrophe, un nombre changés ; un `revoke` ou la dernière ligne perdus ; des fins de ligne Windows ; des accents décomposés ; le md5 attendu faux | **refusé ×8**, catalogue et lignes inchangés |
| déjà là : un index non unique du même nom, une table du même nom, une colonne `remplace_id` d'un autre type | **refusé ×3**, rien d'appliqué |
| fautif, mais au md5 RECALCULÉ (la construction fausse, que la garde ne peut pas voir), ×16 | **14 appliqués, et le relevé d'après les voit tous** : le `revoke` oublié (33, 75), la copie du numéro ou le lien inscriptibles (12, 13), l'index non unique (16), le balayage oublié (32, 70), un commentaire oublié (31), la case jugée sans la version (31), la seconde garde retirée (32), un déclencheur « after » (17), une ligne réécrite (111, 213 ou 207), le temps réel (102), `security definer` (33, 88, 92)… ; 2 refusés par la base elle-même (une valeur par défaut, une ligne de devis validé réécrite) |

**La garde protège le transport, pas la construction : le relevé d'après ne se
saute jamais.**

### Les verrous (`lock_timeout` de 5 s)

| ce que tient l'autre session | la migration |
|---|---|
| une lecture de `devis` ou de « Mes devis », un devis, une ligne de devis ou une réponse en cours d'écriture, **dans une transaction laissée OUVERTE plus de cinq secondes** ; ACCESS EXCLUSIVE sur `devis_figes`, `devis_suites` ou `storage.objects` | **renonce en 5,0 s (55P03), rien d'appliqué** ; le même texte renvoyé passe |
| la même lecture, ouverte 0,5 s, 2 s, 4 s | attend sa fin, puis passe (0,52 s, 2,02 s, 4,02 s) ; ouverte 6 s, elle renonce |
| **seize sessions qui lisent « Mes devis » et une fiche, et notent une réponse, sans arrêt** (environ 800 tours par seconde), trois fois | **passe en 28 à 42 ms** ; le tour le plus gêné a pris 94 ms ; aucun échec |
| une lecture de `devis_lignes`, `devis_suites` ou `emetteur` ; une écriture de fiche pro ou de client ; un envoi dans le stockage | passe, 18 à 44 ms |

Elle tient ACCESS EXCLUSIVE sur `devis` jusqu'à son `commit`, et **elle gêne en
attendant** : derrière une transaction restée ouverte, une lecture de devis arrivée
ensuite a attendu 4,3 s. Plus stricte que la migration A, qu'une lecture tenue ouverte ne
gênait pas ; ce verrou est celui d'`alter table … add column`, rien à changer dans le texte.

**« Une simple lecture fait renoncer », écrit ici le 01/01 et dans `second-regard.md`, était
trop fort** : les deux mesures tenaient la lecture ouverte huit secondes. Par PostgREST,
chaque requête d'Opus ouvre et ferme SA transaction, en quelques millisecondes.

## L'application d'avant, sur la base migrée

Entre la migration et le `git pull`, l'iPhone porte encore une version d'avant. SES
fonctions ont lu, comme l'artisan, les lignes de la même base avant puis après
(`ancienne_application.py`) : celles de `42323ad` et celles de `470e96e` (son
dernier `git pull` connu, le 27/12 — DÉDUIT).

| | `42323ad` | `470e96e` |
|---|---|---|
| les lignes brutes | trois colonnes vides de plus, rien d'autre | pareil |
| la liste, les cases et leurs nombres, la fiche, la saisie (lignes et totaux) | **le même objet, au caractère près** | pareil (il n'a que trois états) |
| une nouvelle version qui existerait quand même | un brouillon ordinaire, rien ne casse | pareil |
| OP036 | la bonne phrase, mais dite « réessayable » (sans danger) | pareil |

## Ce que les relectures de la migration A reprochaient, et qui est corrigé

- **SR-1** : la ligne des « sessions illisibles » ne pouvait pas rougir (le
  `backend_type` d'une session qu'on n'a pas le droit de lire est vide aussi). Elle
  rougit : mesuré avec une session concurrente, et avec un rôle qui ne voit pas les
  autres ;
- **SR-2** : les fonctions se comparent avec leurs arguments et valeurs par défaut,
  `strict`, le propriétaire et le commentaire ; le temps réel, les réglages des
  espaces, la RLS de `storage.objects` et les commentaires sont relevés ; CHAQUE
  table de public a son empreinte, plus seulement huit.

## Ce qui n'est PAS vérifié

- **PostgreSQL 17** : tout est simulé sur la 16, verrous compris ; les relevés ont
  l'attendu de la 17 (le « m » de MAINTAIN), égal à ce que la vraie base rend avant ;
- **`releve-apres.sql` n'a jamais tourné sur la vraie base** : il partage sa mesure
  mot pour mot avec `releve-avant.sql`, qui y a tourné ; seuls ses attendus changent ;
- **le connecteur et PostgREST** : l'envoi, le rechargement du cache, un appel par
  l'API (gestes 4 et 6) ;
- l'ancienne application n'a pas été OUVERTE sur la base migrée : ses fonctions de
  lecture et ses essais SQL, oui ; ni écran, ni réseau ;
- l'imitation n'a que 9 devis ; les temps de la liste sont dans
  `../construction-2c-5b/relecture-base.md` (§4).
