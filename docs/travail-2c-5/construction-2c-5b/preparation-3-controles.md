# 2c-5b — préparation 3 : les contrôles, les textes légaux, les parités, le poids, l'essai sur la vraie base

Écrit le 29/12/2026, avant la construction de 2c-5b (« Faire une nouvelle
version »). Ce fichier ne construit rien : aucun fichier de `src/`,
`scripts/` ou `supabase/` n'a changé dans le dépôt. Le cahier relu :
`../6-cahier-v2.md` (§6 à §9.2, §10.2, §11) ; les réponses :
`../8-reponses.md` ; l'état d'aujourd'hui : le dépôt à `bef30c6` (2c-5a
construite, corrigée, migrée le 28/12).

**Comment lire** : MESURÉ (joué ici, la commande est dite), LU
(`fichier:ligne` d'aujourd'hui), DÉDUIT.

**La méthode** : au lieu de deviner quels contrôles rougiront, un PROTOTYPE
de la base de 2c-5b a été posé dans un `git clone` sous `/dev/shm` (les trois
colonnes, la contrainte, l'index, le droit, le déclencheur
`tient_la_version_du_devis`, `refaire_devis`, `rangement_du_devis` et la
liste avec leurs jointures), puis les 60 contrôles et les 51 essais y ont
tourné. C'est un prototype de mesure, pas la construction.

## 1. Ce qui rougit dès que la BASE de 2c-5b est posée (MESURÉ)

`node scripts/verifier.mjs` : **2 contrôles rouges sur 60**
(`verifier-devis`, 17 vérifications ; `verifier-legal`, 2). Attention :
`verifier.mjs` ne montre que les six premiers « ✘ » d'un contrôle ; il faut
lancer `node scripts/verifier-devis.mjs` seul pour les voir tous.
`npm run essais-sql` : **3 entrées rouges sur 51**.

| ce qui rougit | dans le cahier §7.3 ? | à faire, EN LE DISANT dans le commit |
|---|---|---|
| `verifier-devis` 12 : « `devis` : exactement ses 52 colonnes » (`FERMEE`, l. 3576) | oui | + `remplace_id uuid`, `remplace_numero text`, `remplace_jour date` : 55 |
| `verifier-devis` 12 : les `add column` permis (`AJOUTS_PERMIS`, l. 3568) | oui (« 12 bis ») | une liste `AJOUTS_2C5B` de trois, et le libellé |
| `verifier-devis` 12 bis : chaque `alter table` (l. 3657) | oui | la même liste, plus la contrainte |
| `verifier-devis` 12 bis et 14 : **46 contraintes → 47, 30 sur les devis → 31** (l. 3755, l. 4114, l. 4263) | **NON** | `devis_remplace_check` dans `CONTRAINTES_ATTENDUES`, dans la forme entière (l. 4208), et les comptes |
| `verifier-devis` : « chacune a sa phrase dans `MESSAGES_CONTRAINTE` », et « exactement les trente de `devis` » (`CONTRAINTES_DEVIS`, `devis.js:262`) | **NON** | une phrase pour `devis_remplace_check` dans `erreurs.js`, et son nom dans `CONTRAINTES_DEVIS` |
| `verifier-devis` 12 ter : qui ÉCRIT les tables du devis (l. 3829) | oui | `refaire_devis`, ses DEUX `insert` comparés ENTIERS |
| `verifier-devis` 22 : les six `grant` exacts (`DROITS_DE_COLONNE`, l. 3422) | oui | `remplace_id` dans `insert devis` seulement |
| `verifier-devis` : la liste fermée des `grant`/`revoke` (`DROITS_DU_DEVIS`, l. 5041) | oui | suit `DROITS_DE_COLONNE`, plus rien |
| `verifier-devis` : les déclencheurs de `devis`, « EXACTEMENT les cinq de la section 49 et les trois du figeage » | **NON** | + `trg_tient_la_version_du_devis` |
| `verifier-devis` : les fonctions qui nomment les tables du devis (`FERMEE`, l. 5182) | oui | + `refaire_devis`, `tient_la_version_du_devis` |
| `verifier-devis` : la forme de `mes_devis_en_liste` (l. 6224) | oui | recopiée |
| `verifier-devis` 2c-5a.t (`FORMES_57`, l. 26147) : `rangement_du_devis` | **NON** (née du banc de 2c-5a) | recopiée ; et y ajouter les deux fonctions neuves (§4) |
| `verifier-devis` 23 : chaque colonne a un ÉCRIVAIN et un LECTEUR (79 → 82) | **NON** | `remplace_id` écrit par `refaire_devis`, les deux copies par le déclencheur ; lecteur : `rowToDevis` |
| `verifier-devis` : `rowToDevis` lit CHAQUE colonne de `devis` | **NON** | trois champs de plus dans `rowToDevis` (`devis.js`) |
| `verifier-devis` : OP027 « levé CINQ fois » | **NON** | SIX (+ `refaire_devis`) — ou la fonction ne le lève pas, mais alors un devis d'un autre rendrait OP036 : le cahier §4.6 veut OP027 |
| `verifier-legal` : la liste fermée des fonctions qui lisent les tables du devis | oui | + `refaire_devis`, `tient_la_version_du_devis` |
| `verifier-legal` : « Ce que nous collectons » nomme chaque colonne de `devis` (55) | oui | voir §2 |
| essai 49 : 55 colonnes, 47 contraintes, la liste 27 a, les déclencheurs exacts | **NON** (le cahier ne cite que l'essai 49-refaire) | l'attendu ÉCRIT dans l'essai change (`check_attendu_46`, la liste 27 a, la liste des déclencheurs), PUIS `--figer` |
| essai 49-conditions : `droits_sans_ecart` (le catalogue des droits de colonne) | **NON** | + `remplace_id ins=t upd=f` dans sa liste, puis `--figer` |
| **`parite-cas-instantane`** | **NON** : le cahier la croit intacte jusqu'à 2c-5c | `cas-instantane.json` range `to_jsonb` de la ligne `devis` : trois clés vides de plus dans chacun des 36 cas. Régénérer (MESURÉ : 0 autre écart ; `verifier-apercu` vert dessus, aucune page ne bouge) |

**Restent VERTS sur le prototype (MESURÉ)** : les essais 55, 56, 57, 51d,
suppression-compte, les dix procédures, `parite-cas-remise` (237),
`parite-cas-validation` (115), `verifier-apercu`, `verifier-lectures`,
`verifier-portes`. Donc : l'export ne change pas (les trois colonnes sortent
par `devis_emis`), aucune fonction `security definer` ne naît, la règle des
déclencheurs fermés à tous est tenue par le balayage de la section 43.

