# Passation 2 — 2c-4b, après les commits 3 et 4 (constructeur 2 → constructeur 3)

Écrite le 22/12/2026. Branche `claude/vibrant-heisenberg-gfibrv`.

| commit | ce qu'il fait |
|---|---|
| `2a5ba23` (3/8) | `src/lib/envoi-devis.js` complet : la chaîne `preparerLEnvoi`, le volet (`contenuDuVolet`, `voletApres`), et les décisions pures. Tout tourne sous `node`. |
| `8349c47` (4/8) | le stockage et l'API : `adresseDUnePiece`, `lireUnePiece`, `relireLeBloc`. `adresseDuDocument` dit sa raison, `relireLeDocument` rend son erreur, `storage.js` passe par `objetIntrouvable`. |

**Aucun écran ne se sert encore de rien de tout ça.** La fiche
(`FicheDevisValide`) et le volet (`VoletEnvoi`) viennent au commit 6 du
cahier v3 (§3.2). Ces deux commits n'ont ni migration, ni changement de
`schema.sql`, ni paquet, ni module natif. Aucune page de devis n'a bougé :
B.15, les références et les empreintes sont inchangés, et aucune version n'a
monté.

## 1. Ce que l'utilisateur a dit, et qui reste à traiter

Relayé : « dans les deux cas il y a un fichier pdf qui est ecris effacement
1 est une photo ». Il veut dire que, par Mail comme par Messages, les deux
fichiers sont arrivés : le PDF sous le nom « effacement 1 », et l'image
montrée comme une photo, sans son nom. C'est déjà noté dans
`docs/travail-2c-4/8-essai-iphone-2c-4a.md`.

Dans les commits 3 et 4, cela a donné une seule règle : **des noms de
fichier en ASCII seulement** (le point 2.2). Le fait qu'une image arrive
comme une photo, sans son nom, n'est pas corrigé, parce qu'iOS ne le permet
pas. Le volet le dit dans ses avis (`avisDesFichiers`, `images`).

## 2. Les écarts au cahier v3 — chacun est dit dans le message de son commit

1. **`objetIntrouvable` vit dans `erreurs.js`, et non dans `storage.js`.**
   La raison : `classerUnEchec`, qui est pur, s'en sert, et `storage.js`
   charge React Native et Supabase. Au commit 4, `storage.js` l'importe, et
   sa copie locale, `logoIntrouvable`, est retirée.
2. **Les noms de fichier sont en ASCII seulement.** Ce n'est pas un écart :
   c'est ce que la sonde a montré (question 7, le 22/12) — sous un nom
   accentué, la feuille ne s'ouvre pas. On écrit donc « Attestation
   decennale », sans accent. `estUnNomDeFichierPrepare` refuse tout caractère
   de code supérieur à 126. La section 2c-4a de `verifier-devis` a été mise à
   jour en le disant.
3. **`ACTIVITES_EXCLUES` contient aussi « Annoter »**
   (`com.apple.UIKit.activity.MarkupAsPDF`) : la sonde l'a vu dans la feuille
   (T6).
4. **Le nom de l'entreprise, dans le message, est sa seule dénomination**
   (la fonction privée `nomDeLEntreprise`). On la garde quand la première
   ligne de l'en-tête commence par elle. La raison : pour une société, cette
   ligne porte « … au capital de 1 000,00 € », et le message ne doit porter
   aucun montant (garantie 21, vérifiée par 4b.14).
5. **L'issue `interrompu` ne dit rien, comme `abandonne`** (E14) : la fiche
   va de toute façon se démonter.
6. **Ce que rend `relireLeDocument` en cas d'échec : `{ ok: false, erreur }`**
   (l'erreur brute). F.8 ter a été changé en le disant.
7. **La règle qui lit l'objet d'une pièce et celle qui donne la raison d'une
   signature vivent dans `envoi-devis.js`**, sous les noms
   `objetDUnePieceListee` et `raisonDUneSignature`, qui sont purs et tournent
   sous `node` (4b.15). Le cahier les écrivait dans `api.js`, que `node` ne
   peut pas ouvrir. `api.js` les importe, et ses corps sont figés par 4b.16.
8. **`relireLeBloc` n'a pas de délai à lui** : il passe par `unDevisValide`,
   dont chaque lecture a déjà un délai (`lectureDevis`, `DELAI_ECRITURE`).
9. **`lireUnePieceSupabase` n'arrête pas sa requête quand le délai d'Opus
   expire.** Seul le `signal` de la préparation l'arrête. À regarder à la
   relecture, si l'on veut le même schéma que `relireLeDocumentSupabase`.

## 3. Textes nouveaux à montrer au propriétaire

Ils sont dans `TEXTES_DE_L_ENVOI`, recopiés tels quels dans 4b.2
(`TEXTES_ECRITS`). Ceux qui s'ajoutent au tableau du cahier :

- `pieceDecennale`, `piecesDecennales`, `pieceSigne`, `pieceSousTraitant` :
  le nom des pièces quand il apparaît dans une phrase ;
- les textes du message d'accompagnement (§4.5.5) ;
- `avancementSansTaille` : « Fichier % sur % ».

## 4. Les contrats dont le constructeur 3 a besoin

### 4.1 La forme du bloc

C'est ce que lisent `piecesADonner` et `relireLeBloc` : la ligne de
`devis_figes` (`devis_id`, `instantane`, `statut_document`,
`document_chemin`, `document_octets`, `document_etag`…), à laquelle
`relireLeBloc` ajoute `pro_id` et `numero`, lus dans le devis. La chaîne
refuse (`refusBlocIllisible`) un bloc dont `devis_id` ou `pro_id` ne
correspond pas au devis ou à l'entreprise passés en outils.

### 4.2 `relireLeBloc(devisId)`

Il ne lève jamais. Ce qu'il rend :

| cas | valeur rendue |
|---|---|
| le bloc est lu | `{ ok: true, bloc }` |
| le devis n'existe plus | `{ ok: false, absent: true }` |
| pas de bloc, ou un autre identifiant | `{ ok: false, erreur: null }` |
| la lecture a échoué | `{ ok: false, erreur }` |

### 4.3 Les fonctions de stockage

- `adresseDUnePiece(chemin)` et `adresseDuDocument(proId, devisId)` rendent
  `{ ok: true, url }` ou `{ ok: false, raison }`, où `raison` vaut `absent`,
  `reseau` ou `autre`. Chaque appel donne une adresse signée neuve, valable
  une minute.
- `lireUnePiece(chemin, { signal })` rend
  `{ ok: true, objet: { octets, etag, type } | null }`. Quand la liste
  elle-même échoue, il rend `{ ok: false, erreur }`, jamais « absente ».
  - C'est la liste qui décide qu'une pièce est absente (T20).
  - En démonstration : `{ ok: false, erreur: null }`.

### 4.4 Les outils de `preparerLEnvoi`

C'est une liste fermée, `OUTILS_DE_L_ENVOI` : un outil en plus ou en moins
donne `refusInattendu`.

- `plateforme`, `demonstration`, `essaiPermis`, `devisId`, `proId` ;
- `partageDansLApplication()` et `verrou` (`{ prendre(id), rendre(id) }`) ;
- `relireLeBloc()` (sans argument : la fiche lie `devisId`) ;
- `effacerLesEnvois()`, `generation()`, `jour()` ;
- `lireUnePiece(chemin, { signal })`, `relireLeDocument(proId, devisId)`,
  `adresseDuDocument(proId, devisId)`, `adresseDUnePiece(chemin)` — les
  fonctions du commit 4, telles quelles ;
- `dossierDUnEnvoi()` ;
- `telecharger(url, dossier, nom, { signal, delai, onProgress })` — la
  forme de `telecharger` de `fichiers-envoi.js` (2c-4a) ;
- `tailleDe(uri)`, `empreinteDe(uri)`, `effacerLeDossier(dossier)` ;
- `signal`, `surAvancement`.

**Aucun de ces outils ne lit « Mon entreprise »** (Q4 = B).

Pour les arguments exacts de chaque outil, il faut lire `preparerSousLeVerrou`
dans `envoi-devis.js`, et les faux outils de 4b.10, la fonction `monde` de
`verifier-devis` : ils sont l'exemple qui marche.

### 4.5 `voletApres(etat, evenement)`, qui rend `{ etat, ordres }`

Son en-tête, dans `envoi-devis.js`, fait foi.

**Les événements :**
- `envoyer`, `reessayer` (avec `verrouLocalPris`) ;
- `avancement` (avec `jeton` et `avancement`) ;
- `preparation_rendue` (avec `jeton` et `resultat`) ;
- `ouvrir`, `rouvrir` (avec la `generation` lue au moment de l'appui) ;
- `feuille_rendue` (avec `jeton` et `issue`) ;
- `retour`, `arriere_plan`, `demontage`.

**Les ordres** sont exécutés par la fiche dans l'ordre où ils arrivent ;
elle ne décide rien elle-même :
- `prendreVerrouLocal`, `rendreVerrouLocal`, `effacerLesEchecs` ;
- `lancerPreparation { jeton }`, `abandonner`, `effacerDossier { dossier }` ;
- `relireLaFiche`, `prendreFeuille`, `rendreFeuille` ;
- `ouvrirLaFeuille { jeton, argument }`, où `argument` vaut
  `{ dossier, attendus, objet, message }` ;
- `annoncer { texte }`, `vibrer { genre }`.

4b.12 l'a joué sur 346 176 suites de deux à quatre événements.

### 4.6 Les clés de la fiche

`CLES_DE_LA_FICHE` est une liste fermée, dans 4b.13 : `bouton`,
`surIphone`, `demonstration`, `documentEnDemonstration`, `moduleAbsent`,
`essaiAilleurs`, `rouvrirEnCours`. Ces clés ne sont pas encore rendues par
un cas de 4b.9 à 4b.11. **Le commit 6 doit les afficher, sinon ce sont des
clés mortes.** Si une clé quitte la liste, il faut le dire.

## 5. Les contrôles changés

### 5.1 `verifier-devis`

- La section 2c-4a, mise à jour en le disant.
- La section 2c-4b, de 4b.2 à 4b.16 :
  - 4b.15 fait tourner `raisonDUneSignature` et `objetDUnePieceListee` ;
  - 4b.16 fige les corps de l'API.
- F.8 ter, avec `erreur` dans `relireLeDocumentSupabase`.

### 5.2 `verifier-stockage` (§6.3)

- `LISTES_PERMISES` : deux permissions nommées, chacune utilisée une fois.
- « B bis » est étendu à tout `src/` et lu dans l'arbre syntaxique :
  - `/storage/v1/object` n'apparaît qu'à deux endroits de `storage.js`, dans
    `envoiTelephone` et dans `envoyerLeDocumentDuDevis` ;
  - `object/authenticated` est refusé ;
  - aucun en-tête n'est permis dans un `downloadFileAsync` ;
  - la liste des appels à `adresseTemporaire` est fermée : il y en a quatre,
    dans `adresseDuLogoSupabase`, `documentDuDevisEncoreLa`,
    `adresseDuDocument` et `adresseDUnePiece`.
- **Si une fonction de la fiche appelle `adresseTemporaire` directement, ce
  contrôle rougit.** Il faut passer par `adresseDuDocument` et
  `adresseDUnePiece`.

## 6. Les mesures

| | commit 3 | commit 4 |
|---|---|---|
| `npm run verifier` | 60 sur 60, code 0 | 60 sur 60, code 0 (153 s) |
| cliquet du linter | 32 | 32 |
| `.hbc` iOS | 8 152 949 octets, marge de 74 784 | 8 158 513 octets, marge de 69 220 (les quatre exports et `lire-exports`, code 0) |
| banc des sabotages | 40 sur 40 refusés par la vérification visée (`banc-c3.py`) | 29 sur 29 refusés par la vérification visée (`banc-c4.py`) |

Pour le banc du commit 4, `verifier-devis` et `verifier-stockage` ont été
lancés pour chaque sabotage, et on a lu stdout et stderr.

## 7. Ce qui reste

- **Retirer la sonde de 2c-4a**, dans un commit plus tard (cahier §3.2).
- **Le commit 5** : `fichiers-envoi.js` / `devis-pdf.js`, « Rouvrir » avec
  la comparaison du MD5 (T12, §4.4).
- **Le commit 6** : la fiche et le volet. C'est là que la chaîne reçoit ses
  vrais outils : les fonctions de l'API du commit 4, les fichiers de
  `fichiers-envoi.js` et le partage de `partage-devis.js`.
- **Les règles à garder :**
  - `react-native-share` ne se charge que dans `partage-devis.js` ;
  - aucun `await import()` ;
  - ce qui ne sert qu'à Opus Dev se charge sous `__DEV__`.
- **Rien n'a tourné contre la vraie base, ni sur l'iPhone.** La forme
  `metadata.size` / `eTag` / `mimetype` d'une liste a été mesurée le 14/12
  sur l'espace `devis`, pas sur `documents`.
