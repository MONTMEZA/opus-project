# 2c-4a — passation du premier constructeur au second (22/12/2026)

Branche : `claude/vibrant-heisenberg-gfibrv`. Cahier suivi :
`docs/travail-2c-4/6-cahier-v2.md` (§4.2.1, §4.2.2, §6.1) ; la v3
(`6-cahier-v3.md`, écrite en même temps par un autre agent, PAS commitée par
moi) dit que Q3 et Q4 ne touchent pas 2c-4a.

## Ce qui est fait — trois commits, poussés un par un

| commit | quoi |
|---|---|
| `b1f8bd0` | **2c-4a (1/3)** : `src/lib/envoi-devis.js` réduit (n'importe RIEN) — `DOSSIER_DES_ENVOIS`, `ACTIVITES_EXCLUES` (identifiants COMPLETS, T6 : `com.apple.UIKit.activity.SaveToCameraRoll`, `…AssignToContact` ; `MarkupAsPDF` exprès absent pour que la sonde voie « Annoter »), `estUnNomDeFichierPrepare`, `estUnDossierDEnvoi`, `urlsPourLaFeuille`, `optionsDuPartage`, `issueDuPartage` ; section « 2c-4a » de `verifier-devis` (4a.0 à 4a.5) qui les FAIT TOURNER |
| `5a03664` | **2c-4a (2/3)** : `src/lib/fichiers-envoi.js` (dossierDUnEnvoi, telecharger, tailleDe, empreinteDe, nomsDans, effacerLesEnvois, effacerLeDossier) et son jumeau `fichiers-envoi.web.js` ; `verifier-devis` 4a.6 à 4a.8 (le VRAI code, pris dans l'arbre, exécuté avec un faux disque et des minuteurs virtuels : `moduleExecute`) ; `verifier-imports` : jumeaux aux exports égaux, et chargés SANS extension |
| `e229c8f` | **2c-4a (3/3)** : `src/lib/partage-devis.js` (la sonde `partageDansLApplication`, `moduleDePartage` privé, `paquetCharge`, `erreurDuPaquet`, `ouvrirLaFeuille`) et son jumeau ; `verifier-imports` : l'enveloppe de `react-native-share` OUVERTE pour ce seul fichier, le paquet et `essai-du-partage.js` interdits au démarrage, la forme de l'enveloppe, les chemins détournés vers un module natif refusés par l'arbre (13 contre-épreuves écrites dans le contrôle), le jumeau qui ne charge rien ; `verifier-devis` 4a.9 et 4a.9 bis |

Rien de visible : aucun écran n'appelle encore ces fonctions. Aucune
migration, aucun paquet nouveau, aucun module natif (`react-native-share`
12.3.1 est dans Opus Dev depuis le 26/11). Rien de la sonde dans le paquet
publié : `partage-devis.js` n'est importé par personne aujourd'hui.

## Les formes à connaître (pour brancher la sonde)

- `ouvrirLaFeuille({ dossier, attendus, objet, message })` — `attendus` :
  les NOMS des fichiers (pas des adresses), dans l'ordre de la feuille ;
  `dossier` : ce que rend `dossierDUnEnvoi()` (une adresse `file:///…/
  Caches/devis-envois/<jeton>/`). Elle relit les noms du dossier
  (`nomsDans`), exige le même ensemble, vérifie `new File(url).exists`,
  charge le paquet (une fois), puis UN `Share.open(options)` avec
  `options = optionsDuPartage({ urls, objet, message })`. Elle ne lève jamais
  et rend : `{ genre: 'termine', activite }`, `{ genre: 'ferme', activite }`,
  `{ genre: 'erreur', erreur }` (l'erreur BRUTE, `null` si le module manque
  ou si les options sont refusées), ou `{ genre: 'fichiers_absents' }` ; tout
  est gelé. **Elle peut ne JAMAIS rendre la main** (le module natif sort
  sans répondre dans plusieurs cas, cahier T4/T22) : l'écran ne doit pas s'y
  bloquer — la sonde doit relâcher son verrou autrement (un « Revenir », ou un
  retour au premier plan), à décider en la construisant.
- `issueDuPartage` rend `activite` AUSSI pour `ferme` (l'identifiant d'une
  application abandonnée, pour la ligne de résultat de la sonde) — une
  extension de la forme du cahier, voulue.
- `partageDansLApplication()` : `false` hors iOS AVANT la sonde ; sur iOS,
  `requireOptionalNativeModule('RNShare') != null`. `paquetCharge()` charge
  le paquet (une fois). `erreurDuPaquet()` rend l'erreur BRUTE du `require`
  (ou `null`) : **elle n'existe que pour la ligne « Paquet chargé : non — % »
  de la sonde** ; à retirer avec la sonde (ou à garder en le décidant).
- `telecharger(url, dossier, nom, { signal, delai, onProgress })` : `url` en
  `http(s)://`, `nom` qui passe `estUnNomDeFichierPrepare` ; rend
  `{ ok: true, uri, octets }` ou `{ ok: false, erreur, raison }` (`raison` :
  `null`, `'delai'`, `'abandon'`, ou la raison CHAÎNE passée à
  `controller.abort('arriere_plan')`). Le polyfill d'`AbortController` de
  React Native ne porte peut-être pas `signal.reason` : DÉDUIT, pas mesuré —
  sans lui, la raison vaut `'abandon'`. Pour l'essai F (une image servie par
  Metro), l'adresse est `http://…` : acceptée.

## Ce qui reste au second constructeur (cahier §4.8, §6.1, §6.7)

1. `src/lib/essai-du-partage.js` (Opus Dev seulement) : les deux lignes
   d'état, les six essais A à F sous un verrou, la ligne de résultat (brute),
   les fichiers INVENTÉS écrits par `new File(dossier, nom).write(base64,
   { encoding: 'base64' })` (le PDF témoin, le logo de démonstration, des
   photos de SA Photothèque pour D et E, `telecharger` pour F). Ses textes
   dans `TEXTES_D_OPUS_DEV` (`src/lib/empreintes-apercu.js:235`).
2. **Le charger DANS une fonction ou un composant**, par
   `__DEV__ ? require('../lib/essai-du-partage') : null` (la forme M0, comme
   `DevisScreen.js:232-234` le fait pour `empreintes-apercu`). La garde du
   démarrage de `verifier-imports` ne suit QUE les `require` du niveau du
   module : un `require` sous `__DEV__` écrit au niveau du module de
   `DevisScreen.js` ferait rougir « au démarrage … ni la sonde du partage »
   (`essai-du-partage.js` est déjà dans la liste des fichiers interdits au
   démarrage depuis l'étape 3). Je n'ai PAS ajouté d'exception `__DEV__` au
   parcours : décidez-le si vous en avez besoin, en le disant.
3. « Mes devis » (`DevisScreen.js`, la zone des exemples, sous
   `__DEV__ && STATUT === 'essai' && Platform.OS === 'ios'`) : deux lignes,
   six `BtnOutline` désactivés pendant un essai, la ligne de résultat.
   `essai-du-partage` importe `../lib/partage-devis` et `../lib/fichiers-envoi`
   SANS extension (sinon `verifier-imports` rougit).
4. `effacerLesEnvois()` branché (CTL-21, T23) : à la sortie de « Mes
   devis », dans `deconnexion` (`src/OpusApp.js:3246`, à côté
   d'`effacerLesDocumentsOuverts`), et à la purge du démarrage et de chaque
   connexion (montage d'`OpusApp` et `start()`, `OpusApp.js:606`) — lu dans
   l'arbre par un contrôle (la même place qu'en 2c-4b). `fichiers-envoi`
   s'importe dans `OpusApp` SANS extension ; il est sûr au démarrage (il
   n'importe qu'`expo-file-system`, déjà dans le paquet).
5. `scripts/lire-exports.mjs` : la marque du paquet (`To share to
   Instagram Stories you need to provide appId`, ABSENTE du `.hbc` iOS publié
   en 2c-4a) avec sa contre-épreuve sur `src/` ; une marque d'
   `essai-du-partage.js` absente des `.hbc` publiés, présente dans le paquet
   de développement.
6. `volet-exemples.js` (dans la liste des interdits au démarrage du cahier
   §6.1) : PAS ajouté — il naît en 2c-4b.
7. Les questions de l'iPhone : cahier §6.11.1.

## Pièges rencontrés

- **Deux fichiers de `docs/travail-2c-4/` appartiennent à un autre agent**
  (`LISEZ-MOI.md` modifié, `6-cahier-v3.md` non suivi) : ne JAMAIS les
  ajouter ; `git add` par chemins nommés.
- `npm run verifier` lit aussi les fichiers NON SUIVIS de `src/` : garder les
  brouillons d'une étape suivante HORS du dépôt tant que l'étape en cours
  n'est pas commitée.
- `verifier-adresse` appelle la vraie Base Adresse par le mandataire : un
  rouge isolé n'est pas un défaut (relancer seul).
- Un ancrage de sabotage qui apparaît deux fois (dans un commentaire) : le
  banc l'écrit « non posé » ; reposer avec un texte plus long.
- Le parcours du démarrage (`verifier-imports`) ne suit pas les `require`
  écrits dans une fonction : c'est voulu (ils ne s'exécutent qu'à l'appel),
  et c'est ce qui permet `__DEV__ ? require(…) : null` dans un composant.
- `moduleExecute` (verifier-devis, 2c-4a) exécute le VRAI code d'un fichier
  du téléphone : tout nom importé doit lui être passé en doublure, sinon il
  lève et la vérification rougit (c'est voulu). Il retire les `import` et les
  `export`, garde les `let` de module.
- Les bancs se jouent dans `git clone /home/user/opus-project` sous
  `/dev/shm/epreuve-2c4a/` (lien `node_modules`) ; chaque sabotage coûte
  30 à 45 s (verifier-devis + verifier-imports).

## Ce qui a été vérifié, avec les nombres

- `npm run verifier` : 60 contrôles, code 0, avant chacun des trois commits
  (160,3 s ; 148,2 s ; 146,9 s) ; le cliquet du linter (32) dans
  verifier-atelier, et eslint propre sur chaque fichier changé.
- Bancs de sabotages (clones sous `/dev/shm/epreuve-2c4a/`) : étape 1,
  29 sur 29 refusés par la vérification visée ; étape 2, 27 sur 27 ;
  étape 3, 37 sur 37, chacun par TOUTES ses vérifications visées. Scripts
  et journaux : `banc-etape1.py`, `banc-etape2.py`/`.log`/`.json`,
  `banc-etape3.py`/`.log`/`.json`, dans ce dossier.
- Export iOS après l'étape 3 (`TMPDIR=/dev/shm/tmp-2c4a`, `--clear`) : un
  « Exported », aucun « Import stack » ; `.hbc` publié 8 074 231 octets
  (8 074 219 sur GitHub à `3ed50ac` : rien d'ajouté) ; ni la marque du
  paquet, ni « RNShare », ni aucune chaîne d'envoi-devis, fichiers-envoi ou
  partage-devis dedans (cherchées en UTF-8 et en UTF-16).

## Ce qui n'est PAS vérifié

- Rien sur l'iPhone ; `react-native-share` n'a JAMAIS été appelé.
- La sonde `requireOptionalNativeModule('RNShare')` sous la nouvelle
  architecture, `File.downloadFileAsync` (arrêt, avancement, session
  d'arrière-plan), le MD5 natif, la forme des adresses de `Paths.join`, et
  ce que rend `Share.open` : LUS dans les paquets, pas mesurés.
- La contre-épreuve de PRÉSENCE de la marque du paquet dans un `.hbc`
  (cahier §6.7 : « à MESURER ») : à faire avec `lire-exports`.
- Les neutralisations (une vérification retirée EN MÊME TEMPS que le défaut
  qu'elle garde) : non jouées.

## GitHub

- `b1f8bd0` : les deux jobs verts.
- `5a03664` : `verifier` ROUGE au premier passage — `verifier-adresse` « N'A
  PAS PU SE LANCER » (il appelle la vraie Base Adresse par le réseau ; sans
  rapport avec les fichiers du commit) ; le job relancé une fois : vert. Le
  propriétaire a pu recevoir un e-mail « Run failed » pour ce commit.
- `e229c8f` : les deux jobs verts ; `lire-exports` y mesure le `.hbc` iOS
  publié à 8 074 218 octets, 153 515 sous le plafond.

Les clones de banc sous `/dev/shm/epreuve-2c4a/` sont retirés : refaire
`git clone /home/user/opus-project` et le lien `node_modules` pour un banc.
