# 2c-5b — passation 2 (étape 2 : LES ESSAIS SQL)

Constructeur 2 sur 7, le 29/12/2026. Commit : `b2aab15`. Rien n'a changé dans
`supabase/schema.sql` ni dans `src/` : c'est ce qui PROUVE la base de l'étape 1.

En cas de désaccord avec le plan, l'essai et les contrôles disent vrai.

## 1. Ce qui est fait

- **`supabase/essais-section-58.sql`** : 177 valeurs jugées, 4 refus attendus
  (les droits seulement, voir §3), onze groupes :

  | groupe | ce qu'il prouve |
  |---|---|
  | 0 | la donnée EXISTE (le décor de A, de B et d'un particulier, par le vrai chemin : validés, rangés) |
  | 1 | deux anciens dont CHAQUE colonne de `devis` et de `devis_lignes` est remplie, lue dans le CATALOGUE ; la copie, colonne par colonne ; l'ordre de la page ; les totaux ; l'ancien pas écrit (jusqu'à son `xmin`) et TENU ; l'horloge ; les neuf états des deux réponses remises ; 500 lignes |
  | 2 | le jour de l'ancien à l'heure de Paris, l'hiver et l'été, une seconde avant et à minuit |
  | 3 | un visiteur, OP027 (une seule phrase), les six détails d'OP036 sans aucune ligne laissée, et ce qui n'est PAS refusé |
  | 4 | l'appel direct, sans `refaire_devis` : les droits, le numéro et le jour posés par la base, le lien qui ne bouge plus |
  | 5 | une seule version à la fois ; l'identifiant déjà pris ; la version qui existe passe avant tout refus |
  | 6 | la seconde garde, à la validation — et ce qu'elle ne refuse pas |
  | 7 | la vie d'une version : l'ancien supprimé, la chaîne de trois, le client parti, le compte supprimé, l'export |
  | 8 | un téléphone en retard d'une heure |
  | 9 | « Mes devis » et la fiche : les cases, la liste = la fiche − `ancien`, les totaux et l'ordre, les deux liens |
  | 10 | sans la RLS, sous des enveloppes `security definer` créées et annulées ; des copies DÉRIVÉES par `pg_get_functiondef` |
  | 11 | le catalogue : `invoker`, `anon`, le déclencheur fermé, la contrainte, l'index partiel, l'export |

- **Deux procédures à deux sessions**, sur le décor de la validation :
  - `refaire-deux-fois` : a) sur une demande à DIX-NEUF devis, la seconde attend
    puis rend la même version (jamais OP017) ; b) sur un devis libre ; c) la
    première ANNULÉE, la seconde crée la sienne ;
  - `refaire-contre-suppression` : a) l'ancien supprimé PENDANT la copie ; b) le
    compte supprimé pendant la copie ; c) le compte supprimé d'abord. Le témoin
    (un sommeil de 3 s) est posé AVANT l'insertion, comme le plan le demande.
- **Les listes fermées et les formes figées**, changées exprès : une entrée dans
  `ESSAIS`, deux dans `PROCEDURES_A_DEUX`, `FIGES = { essais: 39, procedures: 12,
  parites: 3 }` (54 entrées), la forme entière de `jouerProcedure` et les douze
  noms dans `verifier-juge-sql`, un oracle neuf (par `--figer`).

## 2. Ce que les étapes suivantes doivent savoir

1. **Une colonne ajoutée à `devis` ou à `devis_lignes` rougit au cas 1 a ou
   1 c** tant qu'aucun des deux anciens ne la remplit. C'est voulu : elle se range
   (copiée, remise, jamais, posée par la base), ici et dans 5b.e.
2. **La seconde garde ne regarde QUE « accepté ».** Un ancien noté « à modifier »
   ou refusé laisse valider sa nouvelle version (6 b). L'écran de l'étape 5 ne
   doit donc promettre aucun autre refus à la validation.
3. **La version qui existe passe avant tout refus** (5 d) : un ancien noté accepté
   APRÈS, ou un blocage posé après, rend quand même « existante ». C'est ce que
   suppose `boutonDeLaVersion` (« ouvrir »).
4. **`existante: true` peut rendre une version dont l'ancien n'existe plus**, et
   une version déjà VALIDÉE (`statut: 'remis'`) : 7 b. L'écran lit `statut` avant
   d'ouvrir la saisie.
5. **L'identifiant proposé, déjà pris** (l'ancien, un autre devis, celui de B) :
   refusé, aucune ligne laissée (5 c).
6. Une retouche de `refaire_devis`, du déclencheur, de la fiche ou de la liste se
   joue par `npm run essais-sql -- essais-section-58 refaire-deux-fois
   refaire-contre-suppression` (environ 25 s).

## 3. Les écarts au plan, et pourquoi

| écart | pourquoi |
|---|---|
| le compte annoncé n'est que de 4 refus | seuls ceux que la base refuse AVANT toute fonction (les droits) sortent en `ERROR` ; les refus d'Opus se jugent en SQL, par une petite fonction de l'essai (`essai_58_tente`) qui rend le code, le détail ET la phrase : une cellule fausse vaut mieux qu'un message à comparer |
| le verrou de l'ancien se juge AUSSI à une seule session (1 h) | son `xmax` porte l'identifiant de la transaction qui le tient ; l'essai le voit donc en 2 s, la procédure en 10 |
| `refaire-contre-suppression` a TROIS ordres, le plan en disait deux | le compte supprimé D'ABORD, la nouvelle version demandée ensuite, est l'autre sens de l'interblocage |
| `ancien_accepte` se juge avec le compteur, pas avec un numéro écrit | aucun numéro de l'année en cours en dur |
| les deux réponses remises se jugent dans leurs NEUF états (1 l), en plus de « `true`, puis `false` » | deux anciens ne donnent que deux des neuf |

Aucun texte du §3 du plan n'est écrit ici, sauf les phrases de la base, comparées.

## 4. Vérifié

- `npm run verifier` : 60, code 0 ; le linter à 32, aucune alerte `no-undef` ;
  `npm run essais-sql -- --comme-github` sur `b2aab15` : 54 sur 54, code 0.
- **57 défauts remis un à un dans `schema.sql`, dans des clones effacés : 57
  refusés.** Les SEIZE que la parité laisse verts (préparation 3, §6.1) :

  | défaut | ce qui rougit ici |
  |---|---|
  | B1, B2 — `true` et `false` échangés, ou tout remis à vide | 1 d, 1 i, 1 l |
  | S32a, S32b, S32h — une colonne oubliée, deux colonnes échangées | 1 d, 1 i |
  | S32g — une colonne de ligne oubliée | 1 f |
  | S36 — le numéro ou le jour pris à l'appelant | 4 g |
  | S37 — l'index retiré | 4 e, 11, et `refaire-deux-fois` |
  | S44 — l'horloge de la copie | 1 j (sans effet pour le téléphone : une mutation équivalente à l'écran, que l'essai voit quand même) |
  | B3 — l'ordre sans l'identifiant | 1 f, 1 k |
  | B7 — le jour en UTC | 2 a, 1 e |
  | B8 — le lien modifiable | 4 g |
  | B9 — la fiche pro pas tenue d'abord | `refaire-contre-suppression`, b et c (40P01) |
  | B10 — l'ancien pas tenu | 1 h, et `refaire-contre-suppression` a |
  | B11 — `security definer` | 11 |
  | B12 — `anon` peut appeler | 3 a, 11 |

- **Trois défauts étaient restés VERTS au premier passage du banc**, et ont donné
  trois cas : le filtre `suite = 'accepte'` retiré de la seconde garde — la
  nouvelle version d'un devis « à modifier », LE cas ordinaire, ne se validait
  plus jamais (6 b) ; la case de la liste calculée sur une version encore en
  brouillon : les totaux et l'ordre faux (9 b) ; le filtre par entreprise de
  l'ancien, dans la liste (10 d) — sans clé étrangère, ce n'était pas une mutation
  équivalente. Et S32g, d'abord refusé par la seule comparaison de la sortie (un
  `--figer` l'aurait effacé), l'est par une valeur JUGÉE.
- Le banc des contrôles : 23 défauts (chaque « ✘ » des procédures retiré, un nom,
  un nombre, un fichier, l'oracle, le compte annoncé), 23 refusés.
- **L'horloge du SERVEUR déplacée** (un clone) : 01/01/2027, 29/02/2028,
  15/06/2036, et à cheval sur un minuit de Paris en été : juste.

## 5. Pas vérifié

- **À cheval sur le 1er janvier, minuit de PARIS, l'essai 58 ROUGIT** (vu) : le
  décor est validé en 2026 et la version en 2027, sur un autre compteur. Une
  fenêtre de deux secondes par an, où il suffit de relancer. (Le reste du temps,
  minuit compris, il passe.)
- PostgreSQL 17, PostgREST, la vraie base : aucune migration construite.
- Une fenêtre de blocage plus fine que le témoin de 3 s ; trois sessions à la fois.
- Un sabotage de l'essai LUI-MÊME (une valeur jugée vidée de son sens, puis
  refigée) : seule une relecture le verrait, comme pour les autres essais.
- Aucun écran, rien sur l'iPhone.
