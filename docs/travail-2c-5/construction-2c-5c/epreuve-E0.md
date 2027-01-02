# 2c-5c — l'épreuve de E0a et E0b (relecture adverse, 02/01/2027)

Faite par quelqu'un qui n'a écrit ni l'une ni l'autre, sur `8d942eb`, d'après
`PLAN-2C-5C.md` (v2) §4. Rien n'est écrit dans Supabase.

**Verdict : E0a et E0b tiennent. Deux trous trouvés, petits, fermés ici.** E1 peut partir, une
fois ses réponses reçues.

## 1. Rien n'a changé pour l'application — mesuré

| | relevé |
|---|---|
| `git diff 3e899e9 HEAD -- src supabase/schema.sql App.js index.js package.json` | vide |
| les 237 premiers cas de `cas-remise.json` | identiques, un par un (script à part) |
| `apercu-empreintes` · `sans-logo` · `validees` · `avec-logo` | 330 → 373 · 308 → 351 · 318 → 361 · 9 → 9 ; **0 entrée changée, 0 retirée**, ordre gardé ; seuls 238 à 280 entrent ; hors des cas, seul l'en-tête des deux références a changé |
| `cas-validation`, `cas-instantane`, `champs-instantane`, `cas-devis` | identiques à l'octet |
| le bloc en photo 3 | sa photo = la situation 1 de `cas-instantane.json` ; tout le reste inventé, aucune donnée réelle |
| versions (photo 3, composition 5, gabarit 6), onze codes de « Détails » | inchangés |

## 2. Ce que le plan demandait

Tout y est : la paire lue (essais 55 à 58, `validerV`, `generer-cas-validation`) ; le 21 b à deux
lignes ; les 42 combinaisons engendrées à la fin et le 280, avec leur garde ; les 43 cas dans B.15
et les références ; K.5 exact ; K.2 relatif ; le bloc figé ; les deux cas de `verifier-mentions`.
Les écarts dits par les deux passations sont justes, et le premier (la première puce de E0b faite
en E0a) était inévitable.

## 3. Le banc : une cinquantaine de défauts, dans des clones

Soixante-sept passages, témoins compris ; chaque défaut posé, puis défait. Les témoins (rien de posé)
sont verts. « Règle à venir » : un prototype du §1.2, dans le clone.

| le défaut | qui le refuse |
|---|---|
| S3, `>` au lieu de `>=` : règle d'aujourd'hui, à venir | 49-remise, 21 et 21 b |
| S4, `current_date`, à 5 h et à 15 h UTC : règle d'aujourd'hui ; à venir, dans « valable » ET « finie » | 49-remise, 21 b |
| S2, la « sans date » passe aussi | le générateur (cas 262), 49-remise |
| S5, la RC pro compte : aujourd'hui · à venir | la parité (114, 277, 278), 49-remise · le générateur (274) |
| S7, le fichier plus exigé : aujourd'hui · à venir | le générateur (253), 49-remise · le générateur (250) |
| S8, sans réponse, finie bloque encore | la parité : 6 cas changent au lieu de 10 |
| S11 côté base, rien de joint passe | le générateur |
| S14, « à joindre » absente ; posée à « Non » | `verifier-mentions` (et 4b.1) |
| S30, {3, 5, 6} en tête, photo 4 | K.5 ; 55, 56 et une procédure : plus rien ne se valide |
| S34, photo 4, `cas-instantane.json` régénéré en 4 | **5c.b seul** : tous les contrôles plus anciens de l'envoi sont muets |
| un triplet en double ; une paire de plus par `\|\|` | K.5 |
| `valider_devis` ne compare plus la paire | l'essai 55, la parité `cas-validation` |
| K.2 : la photo plus comparée ; « plus récent » sans elle ; les trois exigées | K.2 |
| application en (6, 6), composition et gabarit du bloc échangés | **5c.d seul** (K.2 est muet) |
| photo 4 : la page d'une photo 3 refaite ; son PDF du téléphone plus reconnu | 5c.d ; 5c.c |
| le miroir seul : finie = en cours ; RC comptée ; sans fichier ; sans date oubliée | la parité, « d. » |
| le titre du 111 retouché ; une page du 262 changée, constante recalculée ; le 280 retiré, idem | B.15 ; C.11 a ; K.1 bis |
| le bloc retouché, son SHA recalculé | 5c.b ; 5c.a pour une clé de la photo 4 |
| le générateur : deux finies le même jour ; la RC du 14 sans fichier ; le régime réel ; le 280 sans signature ; l'ordre de la boucle ; un 281e cas | la garde de couverture, ou `--verifier` |
| la paire inversée dans le générateur ; `validerV` au second triplet ; `RENDU` mal lu ; le 21 b sans son filtre | l'erreur du générateur ; `verifier-juge-sql` ; l'essai 55 ; 49-remise |

La règle à venir, juste, change **exactement** les dix cas annoncés (111, 121, 244, 245, 259, 260,
265, 266, 277, 278), et deux lignes du cas 21 de 49-remise. Sous {4, 5, 6} comme sous {4, 6, 6},
photo 4, seules deux valeurs de l'essai 55 rougissent : la liste, et « version 3 ».

Une seconde définition de `rendus_acceptes()` écrite sans « public. » échappe à K.5, qui dit
pourtant « défini UNE fois » ; `verifier-moderation` la refuse. Pas un trou.

## 4. Les deux trous, fermés

1. **(6, 6) rendait les essais aveugles à une paire INVERSÉE.** La paire de 2c-5c a deux nombres
   égaux. Mesuré : avec elle, `valider_devis` qui range le gabarit à la place de la composition, ou
   qui les compare à l'envers, rend sur les essais 55 à 58 et la parité exactement ce que rend le
   témoin ; avec (5, 6), l'essai 55 le voyait. Seule restait la forme figée de `verifier-legal`, qui dit que
   rien n'a bougé, pas que c'est juste. → Essai 55, **cas 6 bis c** : le temps d'une transaction, la
   base n'accepte que (41, 42), à la photo du jour ; (42, 41) est refusée (OP028), (41, 42) valide,
   et le bloc garde 41 puis 42. Les deux inversions rougissent ; le cas ne demandera rien en E1 ni
   en E2. Oracle : 294 → 297 valeurs, 44 refus inchangés, rien d'autre.
2. **L'oracle de `verifier-mentions` disait « et rien d'autre » sans le tenir.** Il ne lisait que
   deux formes. « Attestation d'assurance décennale de l'entreprise : jointe. », écrit à côté du
   marqueur, passait. → Il lit désormais TOUT texte des informations qui parle d'attestation, sauf
   la ligne de l'assurance elle-même (elle commence par « Assurance »). Une seconde tournure, à
   « Non », est refusée aussi. En E2, la date au bout de la ligne de l'assurance ne le gênera pas.

Et trois commentaires de `verifier-apercu` (237 → 280 cas, 947 → 949) remis d'accord.

## 5. Vérifié après les corrections

| | |
|---|---|
| `npm run verifier` | 60, code 0 (132 s) ; au départ, sur `8d942eb` : 60, code 0 (111 s) |
| le linter | 32 |
| `npm run essais-sql` | les 54 entrées, code 0, avant et après |
| `verifier-devis` et `verifier-mentions` à l'heure de la Martinique, à +40 et à +400 jours | verts |

## 6. Ce qui reste

- **E0b dit « plus aucun contrôle ne lirait une photo 3 »** : juste seulement une fois
  `cas-instantane.json` régénéré. Avant, 4b.3 et 4b.10 voient encore S34.
- **Le seul vrai devis en photo 3 est une NOUVELLE VERSION, et le bloc figé n'en est pas une.** Ce
  qui en dépend se lit sur la ligne du devis, pas dans la photo ; à garder en tête en E2 et E4 :
  rien ne doit y chercher `remplace_numero` dans la photo d'un devis validé avant.
- **Deux attestations finies le MÊME jour** (plan §2 : « sous la dernière des deux ») : aucun cas
  n'en porte, la garde du générateur l'interdit même. E2 devra l'éprouver à part.
- `verifier-devis` rougit sous `TZ=Pacific/Kiritimati` (deux vérifications sur la date d'une
  suggestion) : DÉJÀ au commit `3e899e9`, sans rapport avec E0.
- « Relire » (`verifier-devis`), une mesure de vraies millisecondes, a rougi une fois sous la charge
  du banc ; verte seule.
- **Pas vérifié** : PostgreSQL 17, les exports, les mesures au navigateur (`src/` ne change pas).
