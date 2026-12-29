# 2c-5b — passation 1 (étape 1 : LA BASE)

Constructeur 1 sur 7, le 29/12/2026. Commit : `0b4429a` (TOUT l'étape 1, en un
seul commit vert). Avant lui, `0e9b7d2` ne portait qu'un patch de sauvegarde
(`en-cours/etape-1.patch`), retiré par `0b4429a`.

En cas de désaccord avec le plan, `supabase/schema.sql` et les contrôles disent
vrai.

## 1. Ce qui est fait

- **`supabase/schema.sql`**
  - 49.4 nonies : `devis.remplace_id`, `remplace_numero`, `remplace_jour`, vides,
    sans défaut, sans clé étrangère, commentées ;
  - 49.5 : `devis_remplace_check` (les trois vides, ou les trois remplies et
    `remplace_id <> id`) ; 49.7 : `remplace_id` dans le `grant insert` SEUL ;
    49.8 : l'index unique PARTIEL `idx_devis_remplace` ;
  - 57.5 et 57.6 : `rangement_du_devis` et `mes_devis_en_liste` recréées avec les
    quatre retouches du plan (les deux liens ; `zone_de` à six arguments ; la clé
    `ancien` dans `rangement_du_devis` seulement) ;
  - 58.1 `tient_la_version_du_devis()` et son déclencheur ; 58.2
    `refaire_devis(p_devis uuid, p_nouveau uuid)`, qui rend
    `{ id, statut, existante }`. Aucune ligne de la section 58 ne commence par
    `drop`, `delete` ou `truncate` ; aucune barre oblique inverse.
- **Le JavaScript minimal** : `rowToDevis` lit les trois colonnes (`remplaceId`,
  `remplaceNumero`, `remplaceJour`, HORS de `CHAMPS_DEVIS` : l'application ne les
  écrit jamais) ; `CONTRAINTES_DEVIS` et `MESSAGES_CONTRAINTE` connaissent
  `devis_remplace_check`.
- **Les deux fichiers de cas** régénérés par la vraie base, comparés par script :
  les seuls écarts sont les trois clés vides (36 × 3 et 237 × 3).
- **Les essais 49, 49-conditions et 51d** : l'attendu écrit, puis l'oracle figé.
- **Les contrôles** : la liste complète des formes figées changées est dans le
  message de `0b4429a`. Trois vérifications neuves : 5b.c, 5b.d, 5b.e.

## 2. Ce que l'étape 2 et les suivantes doivent savoir

1. **Étape 2 (les essais SQL)** : l'essai 58, les deux procédures et
   `FIGES { essais: 39, procedures: 12, parites: 3 }` restent à faire. L'essai
   51d (L1 bis) DIT déjà que l'essai 58 appelle `refaire_devis` par un compte
   connecté : il faut que ce soit vrai. Un décor qui marche : celui de l'essai 57
   jusqu'à ses documents rangés, un devis enrichi sous
   `session_replication_role = replica` (deux lignes au même `ordre`, « Oui » au
   bâtiment neuf, « À la signature », une réparation urgente). Un `remis_le`
   déplacé sur une autre année demande aussi `annee` et `numero`
   (`devis_remis_check`).
2. **Étape 3** : `OP036` est levé par la base DEPUIS ce commit, mais
   `estUnRefusDefinitif` le range encore parmi les codes « réessayables ». C'est
   voulu (le plan le met à l'étape 3 avec `REFUS_NOUVELLE_VERSION` et 5b.j) ; le
   commentaire d'`erreurs.js` (vers la ligne 652, « réservé à 2c-5b … tant que
   rien ne le lève ») et trois endroits de `verifier-devis` (vers 10792-10802 et
   25607) changent alors.
3. **Étape 3, l'issue** : `p_nouveau` déjà pris par un AUTRE devis rend un 23505
   brut de `devis_pkey` (MESURÉ). Sans danger (un identifiant neuf par geste),
   mais l'écran ne doit pas le lire comme « existe déjà ».
4. **Étape 5** : `remplaceId`, `remplaceNumero`, `remplaceJour` n'ont encore
   aucun lecteur à l'écran.
5. **Étape 6** : `NOMMEES_AVEC_LA_VERSION` (`verifier-legal`, section 2b-2) se
   VIDE, et ses deux clés passent dans `NOMMEES_DEVIS`. Le contrôle rougit tout
   seul le jour où la phrase « le numéro et la date du devis auquel elle fait
   suite » entre dans la collecte (éprouvé).

## 3. Les écarts au plan, et pourquoi

| écart | pourquoi |
|---|---|
| une vérification que le plan ne nommait pas a dû changer : « ce que l'application ENVOIE est exactement ce que les droits laissent écrire » (`verifier-devis`) | `remplace_id` est ouvert à l'insertion sans que l'application l'envoie : c'est `refaire_devis`, `security invoker`, qui s'en sert. Une exception NOMMÉE (`DROITS_D_UNE_FONCTION`), qui rougit si l'application se met à l'envoyer (éprouvé) |
| deux empreintes d'ordres de l'essai 49-conditions (n° 333-334) recopiées dans `verifier-devis` | le cas 18 nomme les trois colonnes ; aucun ordre ajouté ni retiré |
| `tient_la_version_du_devis` entre aussi dans la liste `devis_suites` de `verifier-legal` | elle lit la réponse notée sur l'ancien |
| la phrase de `devis_remplace_check` commence par une minuscule | comme toutes celles de `MESSAGES_CONTRAINTE` : `phrase()` met la majuscule |

Aucun texte du §3 n'a été changé.

## 4. Vérifié

- `npm run verifier` : 60, code 0 ; `verifier-devis` 928 vérifications ; le
  linter à 32, aucune alerte `no-undef` ; `npm run essais-sql` : 51 sur 51, puis
  `--comme-github` sur le commit : code 0 ;
- **à la main, sur une grappe PostgreSQL 16 privée** (le décor de l'essai 57,
  puis `refaire_devis`) :

| | relevé |
|---|---|
| un devis rempli, recopié | seules changent les colonnes attendues ; les totaux recalculés |
| « Oui » au bâtiment neuf, « À la signature », la marque « urgente » | pas repris ; « Non » et « Dès le 8e jour » CHOISIS, repris |
| deux lignes au même `ordre` | dans l'ordre de la page, renumérotées 1000, 2000, 3000 |
| un second appel, avec un autre identifiant ou aucun | la même version, `existante: true` |
| OP036 : `non_valide`, `accepte`, `ancien_accepte`, `lien_autre`, `demande_pleine`, `blocage` | les six, avec leur phrase ; aucune ligne laissée |
| le devis d'un autre · un devis inventé · un visiteur | OP027 · OP027, la même phrase · refusé |
| `remplace_numero` écrit, `remplace_id` modifié, par un artisan | 42501 ×2 |
| l'ancien accepté puis la réponse retirée | la nouvelle version se valide de nouveau |
| l'ancien supprimé | le numéro et le jour restent ; `fait_suite_a.existe` vaut `false` |
| `remis_le` à 23 h 30 UTC l'hiver, 22 h 30 UTC l'été | le lendemain, à l'heure de Paris |

  (`lien_autre`, `demande_pleine`, `blocage` et le jour de Paris ont été joués
  APRÈS le commit : son message les dit « pas vérifiés ».)
- **45 sabotages** dans des clones effacés depuis : 43 refusés par la vérification
  visée. Deux verts : J1 (l'application qui enverrait `remplace_id`) était mal
  posé, rejoué avec `CHAMPS_DEVIS` il est refusé ; N3 (« Oui » au bâtiment neuf
  recopié) avait été écrit À LA FOIS dans le schéma et dans les trois formes du
  contrôle — une décision, que seul l'essai 58 verra. Deux défauts où la forme
  entière est recopiée avec lui (un `dechets_lieux` oublié, l'adresse et la ville
  échangées) restent refusés par 5b.e ;
- **le `.hbc` iOS** : 8 270 243 octets (+127), 57 500 sous l'alarme.

## 5. Pas vérifié

- la concurrence sur cet arbre (deux appuis, l'ancien ou le compte supprimés
  pendant la copie) : mesurée par la préparation 1 sur son prototype, à rejouer
  par les deux procédures de l'étape 2 ;
- PostgreSQL 17, PostgREST, la vraie base : aucune migration construite ;
- aucun écran, rien sur l'iPhone.
