# Passation du constructeur 1 de 2c-4b (commits 1 et 2 du cahier v3, §3.2)

Le 22/12/2026. Branche `claude/vibrant-heisenberg-gfibrv`, envoyée.

| commit | ce qu'il fait |
|---|---|
| `5eaf377` | (1/8) le corpus adverse : 14 variantes des pièces dans `CAS_A` de B.15 (chemins DISTINCTS), les références des pages (sans logo 294 → 308 cas ; validées 304 → 318), et l'oracle des chemins dans `verifier-devis` (4b.1 a, 4b.1 b), jugé sur la composition d'AVANT. Ne touche pas `src/`. |
| `cfcba2b` | (2/8) l'extraction : `piecesCiteesParLaPage(instantane)` exportée de `src/lib/document-devis.js` ; la composition et l'export lisent la MÊME décision (`piecesDeLaComposition`, privée). B.15, les trois références et H.6 IDENTIQUES, sans `--figer`. Vérifications 4b.1 c, d, e ; « i bis » et la LISTE FERMÉE de CTL6-3 changées en le disant. |

## 1. Ce que le constructeur suivant doit savoir de `piecesCiteesParLaPage`

```
piecesCiteesParLaPage(instantane) → gelée jusqu'au fond
{ decennale:     [{ chemin, fin }],                                       // ordre de l'instantané
  signes:        [{ id, intitule, organisme, chemin, fin, travaux }],     // ordre de la page
  sousTraitants: [{ id, raisonSociale, siret, chemin | null, fin, travaux }] }  // ordre de l'instantané
```

- Elle **LÈVE** sur un instantané absent (`null`, `undefined`, `{}`, sans
  `devis`) : `piecesADonner(bloc)` (commit 3) doit l'attraper et rendre
  `{ ok: false, raison: 'illisible' }`.
- `decennale` : vide si la page ne pose pas `LIGNE_DECENNALE` ; sinon CHAQUE
  décennale valable au jour de l'instantané (T9). Les assurances de
  l'instantané n'ont PAS d'`id` : le rang (« attestation 1 », « 2 ») est à
  calculer par l'envoi, dans cet ordre. `fin` = `valide_jusquau` figé : c'est
  elle que T30 (`alerteDecennale`) compare au jour (`fin < jour`).
- `signes` : `intitule` et `organisme` passés par `texteNet` (donc `null`
  quand vides) ; `chemin` = `justificatif_chemin` (toujours écrit : un signe
  n'est retenu que « couvert »).
- `sousTraitants` : seulement ceux dont la page dit « son justificatif à
  annexer » (label dit, valable pour ≥ 1 travail coché, et seulement sous
  « Sous-traitance : Oui ») ; `chemin` vaut **`null`** quand aucun
  justificatif n'est joint (état `sans_certificat`) → une « manquante »
  (`sansFichier`, T29) ; `siret` brut (`?? null`) ; `raisonSociale` par
  `texteNet`.
- Le jour vient de l'instantané, jamais du téléphone (prouvé : la décennale
  de V02, valable jusqu'au 26/11/2026, part).
- **Les préfixes de chemins** : dans les variantes, `pro-1/…`
  (`ENTREPRISE_DES_VARIANTES` de `scripts/donnees/variantes-des-pieces.mjs`) ;
  dans les 36 situations de `supabase/cas-instantane.json`,
  `a3c00000-0000-4000-8000-00000000000a/…`. La garde des chemins de
  `piecesADonner` (`^<bloc.pro_id>/[^/]+$`) doit recevoir le BON `pro_id`
  dans ses essais, sinon tout sera « illisible ».

## 2. Les vérifications posées (à garder vertes, à étendre)

- `verifier-apercu` **A.9** : les variantes sont les derniers cas de `CAS_A`,
  leur instantané porte leurs réponses, chemins distincts et en `pro-1/`.
  `CAS_DE_B15_AVEC_UNE_PAGE` vaut 317 (330 cas, 13 refus).
- `verifier-devis`, à la fin du fichier, bloc « 2c-4b — l’oracle des
  chemins » : **4b.1 a** (l'oracle = les variantes), **4b.1 b** (vrai de la
  composition), **4b.1 c** (l'export = l'oracle sans les phrases, gelé,
  instantané intact, lève sur absent), **4b.1 d** (la page et l'export, sur
  les 36 situations + 14 variantes : 40 décennales, 35 signes, 31
  sous-traitants ; `faitsDeLApercu.justificatifs` = signes + sous-traitants
  → c'est la base de la vérification E20 du commit 6), **4b.1 e** (la règle
  écrite une fois).
- **Ajouter une variante** : une entrée dans `variantes-des-pieces.mjs`
  (elle entre seule à la fin de `CAS_A`), son entrée dans
  `ORACLE_DES_CHEMINS` (même ordre), `CAS_DE_B15_AVEC_UNE_PAGE` + 1 et le
  message de K.1, puis `verifier-apercu -- --figer` (n'ajoute que des cas),
  puis les deux références : constante à `null`, `--figer-reference` /
  `--figer-reference-validees`, empreinte recopiée (je n'ai PAS supprimé les
  fichiers : `--figer-reference` refuse alors toute page déjà là qui
  changerait).

## 3. Ce qui reste, et ce qui n'est pas vérifié

- Le banc (`banc-c1.py`, `banc-c2.py` dans ce dossier ; clone
  `/dev/shm/banc-4b-c1`, à remettre par `git fetch /home/user/opus-project
  HEAD && git reset --hard FETCH_HEAD`) : commit 1, 18 + 15 sabotages ;
  commit 2, 21, tous refusés (N3 l'était d'abord VERT : « i bis » compte
  désormais les appels de `document-devis.js`). S4 du commit 1 (un
  sous-traitant cité sous « Non ») n'est vu que par l'oracle, pas par
  `verifier-apercu` (le miroir filtre les sous-traitants) : voulu.
- Une seconde écriture identique de la recherche d'un signe, 4b.1 e
  neutralisée, n'est vue que par 4b.1 e (aucune page ne change).
- Poids : `.hbc` iOS 8 087 545 octets après le commit 2 (TMPDIR sous
  /dev/shm, `--clear`), 140 188 sous l'alarme ; Android et `lire-exports`
  non relancés.
- GitHub : « Vérifier » vert (les deux jobs, `verifier` et `essais-sql`)
  sur `5eaf377` et sur `cfcba2b` (relevé par `gh api`).
- Rien sur l'iPhone, rien sur la vraie base.
- **Message du propriétaire reçu pendant ce travail, non traité ici** (il
  concerne la sonde, donc T10 / Q5 / le nom des fichiers, avant le commit de
  l'écran) : « dans les deux cas il y a un fichier pdf qui est ecris
  effacement 1 est une photo » — après ses messages précédents : par e-mail
  et par Messages, il reçoit tous les deux « effacement 1 » (il s'était
  d'abord trompé en disant « effacement 2 » pour Messages). À relire avec le
  compte rendu de la sonde de 2c-4a avant de décider des noms de fichiers.
