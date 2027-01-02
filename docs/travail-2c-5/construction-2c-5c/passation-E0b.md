# 2c-5c — étape E0b : passation (02/01/2027)

Le corpus des pages, et un devis d'avant. **Aucune règle ne change** :
`git diff 7b6254c HEAD -- src supabase` est vide, aucune page, aucune version et aucun fichier figé
ne bouge, rien n'est écrit dans Supabase.

| commit | ce qu'il porte |
|---|---|
| `f79509b` | K.5 exact, K.2 en numéros relatifs, le bloc en photo 3, les deux cas à attestation finie |

## 1. Ce qui est fait

- **Les 43 cas dans B.15 et les références** : déjà faits par E0a (`c9885a3`). Reprouvé ici par
  script, `3e899e9` contre aujourd'hui : 330 → 373, 308 → 351, 318 → 361, 9 → 9 ; **0 entrée
  changée, 0 retirée, l'ordre gardé**. E0b n'en ajoute aucune, et `--figer` rejoué dans un clone ne
  change aucun fichier.
- **K.5 exact** (`verifier-apercu`) : `rendus_acceptes()` vaut EXACTEMENT le triplet de
  l'application, et chaque triplet porte la photo que `instantane_du_devis` écrit dans le même
  `schema.sql`. Un triplet de plus se nomme dans `TRIPLETS_EN_PLUS` (vide), avec sa raison. Une
  contre-épreuve : treize listes fausses refusées, deux justes acceptées. La lecture de la version
  de la photo est celle de J.5, partagée.
- **K.2** : les exemples « plus ancien » et « plus récent » se calculent (`VERSION_… - 1`, `+ 1`).
- **`scripts/donnees/bloc-photo-3.json`** : un devis validé en photo 3, composition 5, gabarit 6. La
  photo est la situation 1 de `cas-instantane.json` au commit `7b6254c` (un PostgreSQL d'essai) ; le
  numéro, les dates, l'empreinte, la taille et l'eTag sont inventés. **Rien ne vient de la vraie
  base.** Son SHA-256 est en dur ; aucun script ne l'écrit. `verifier-devis`, section « 2c-5c
  (E0b) » :
  - 5c.a le fichier, au caractère près ;
  - 5c.b les pièces à donner, en toutes lettres, puis la chaîne d'envoi entière avec de faux outils ;
  - 5c.c la carte (par la projection écrite dans `api.js`), la fiche, et son PDF encore sur le
    téléphone, qui se reconnaît ;
  - 5c.d sa page : aujourd'hui elle se compose ; **dès qu'une version monte, le contrôle exige de
    lui-même le refus**, avec `PHRASE_DES_VERSIONS` mot pour mot.
- **`verifier-mentions`** : deux cas nommés, une attestation décennale finie la veille, à « Oui » et
  à « Non ». Et un oracle, `ATTESTATION_ATTENDUE`, qui dit en toutes lettres ce que la page écrit de
  l'attestation sur les 949 cas du plan (onze branches, toutes vues).

## 2. Mesuré

| | relevé |
|---|---|
| `npm run verifier` | 60, code 0 (117 s) ; `verifier-apercu` 33 s, `verifier-mentions` 1,1 s |
| le linter | 32 |
| GitHub sur `f79509b` | les deux jobs verts |
| `faketime` à +40 jours et au 31/12/2028 à 23 h 59 | `verifier-mentions` et `verifier-devis` verts |

### Le banc (clones, chaque défaut posé puis défait) : 32 défauts refusés

Les mêmes défauts, rejoués contre les contrôles d'avant (`7b6254c`) :

| le défaut | avant | après |
|---|---|---|
| {3, 5, 5} devant le bon triplet ; {3, 6, 6} ajouté | **verts** | K.5 |
| photo 4 : {3, 5, 6} laissé devant (S30) ; {4, 5, 6} gardé | K.5 muet | K.5 |
| {4, 6, 6} oublié ; la liste vide ; la fonction définie deux fois ; la photo montée dans la base seule | pas rejoué | K.5 |
| l'état juste de E1, puis de E2 | K.2 rougissait à tort | K.2 et K.5 verts |
| photo 4 : une garde de version dans `piecesADonner` (S34), ou plus loin dans la chaîne | **muets** | 5c.b |
| photo 4 : la page d'une photo 3 refaite quand même ; un sous-traitant oublié ; le PDF du téléphone plus reconnu | **muets** | 5c.d, 5c.b, 5c.c |
| attestation finie : plus rien sur la page ; « à joindre » à « Non » (S14) ; les deux marqueurs ensemble | **verts** | `verifier-mentions` |
| sans date, ou sans réponse : le marqueur d'un autre cas | **verts** | `verifier-mentions` |

Refusés aussi : le juge de K.5 neutralisé, un triplet nommé sans raison, les deux cas finis retirés
du plan, le bloc retouché d'un caractère, la phrase « plus récente » dite à un vieux bloc, la fiche
ou le résumé qui n'accepteraient que la photo du jour. Un 33e est resté vert : il était sans effet
(« un signe expiré retenu » : la ligne d'après l'écarte), ce n'est pas un trou.

## 3. Écarts au plan, et ce qui n'est pas fait

1. Le plan ne nommait pour `verifier-mentions` que « deux cas ». **Deux cas seuls n'auraient presque
   rien vu** : « à joindre » et le marqueur tiennent tous les deux la mention. D'où l'oracle.
2. Ajoutés au bloc en photo 3, dans la même section : la chaîne entière et le PDF du téléphone.
3. K.5 demande que le triplet de l'application soit le PREMIER : les essais 55 à 58 lisent celui-là
   depuis E0a.
4. Pas vérifié : PostgreSQL 17 ; `npm run essais-sql` n'a pas été relancé ici (`supabase/` ne change
   pas ; GitHub l'a joué, vert) ; les exports et les mesures au navigateur (`src/` ne change pas).

## 4. Ce que la suite doit savoir

- **E1** : avec la seule photo montée (les deux clés neuves pas encore posées), rougissent A.6, J.2
  (il écrit « version 4 » en dur comme exemple « en retard »), B.15 (l'empreinte « instantane ») et,
  dans `verifier-devis`, la forme entière de `instantane_du_devis`. K.2, K.5 et 5c n'ont rien à
  changer.
- **E2** : dans `verifier-mentions`, `ATTESTATION_ATTENDUE.finie` dit la règle d'AUJOURD'HUI. Il
  devient `{ oui: [A_JOINDRE_ICI], non: [] }` ; c'est la ligne à changer en le disant. Cet oracle ne
  lit PAS la date posée au bout de la ligne de l'assurance : c'est B.7 et la vérification n° 3.
- **Les pièces du bloc en photo 3 ne changent pas en E2** : il porte une décennale en cours, jointe,
  et une finie, sans fichier.
- **E4** : 5c.c ne lit pas la pastille.
