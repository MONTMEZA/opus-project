# 2c-4 — Lecture 1 : le module de partage et les fichiers sur le téléphone

Lecture faite le 22/12/2026 sur `52e4ee9`, sans rien changer au dépôt. Les
mesures ont tourné dans un clone (`/dev/shm/2c4p/opus`, `node_modules`
copié pour de vrai, `TMPDIR=/dev/shm/2c4p/tmp`) ; leurs scripts et leurs
journaux sont dans `/tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-module/`.
Une seule lecture de la vraie base, par le connecteur de lecture, par la
FORME (types, tailles, forme des eTags ; aucun contenu).

Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande ou script nommé),
**DÉDUIT** (raisonnement ; à vérifier sur l'iPhone quand c'est dit).

---

## En bref

1. `Share.open({ urls: [...] })` de react-native-share 12.3.1 partage
   PLUSIEURS fichiers locaux `file://` dans UNE feuille de partage iOS
   (`UIActivityViewController`). **Le nom que reçoit le client est le nom du
   fichier SUR LE DISQUE** : l'option `filename(s)` ne sert qu'aux données
   `data:` (base64). Il faut donc télécharger chaque pièce sous un nom
   lisible, dans un dossier à nous.
2. **`failOnCancel` vaut `true` par défaut** : fermer la feuille, ou ouvrir
   Mail puis annuler, fait LEVER `Error('User did not share')`. Avec
   `failOnCancel: false`, la promesse rend `{ success, message,
   dismissedAction? }`. `success: true` veut dire « une activité s'est
   terminée » (Mail envoyé, Messages envoyé, AirDrop fini… mais aussi
   « Copier », « Enregistrer dans Fichiers », « Imprimer ») — **jamais « le
   client l'a reçu »**.
3. **L'import du paquet charge le natif sur-le-champ et LÈVE s'il manque**
   (MESURÉ) ; au navigateur il lève aussi (react-native-web n'a pas de
   `TurboModuleRegistry`, MESURÉ). D'où : un `require` au geste, après une
   sonde `TurboModuleRegistry.get('RNShare')`, et un jumeau `.web.js`.
4. Quatre cas où la promesse **ne rend jamais la main** (lu dans le natif) :
   aucun fichier valable, une présentation refusée par iOS (une autre
   fenêtre en cours d'animation), l'app en extension, `saveToFiles` mal
   employé. Le verrou du geste ne peut pas compter sur un délai.
5. Le greffon de configuration du paquet n'est **pas** nécessaire, et il ne
   se charge même pas (il importe `expo-build-properties`, absent :
   MESURÉ). `Share.open` n'utilise aucun `LSApplicationQueriesSchemes`.
6. **Le MD5 d'un fichier se calcule sur le téléphone sans module nouveau** :
   `new File(uri).md5` (expo-file-system 57, en morceaux de 64 Ko, hexa
   minuscule). `expo-crypto` n'est pas nécessaire.
7. La vraie base (forme) : `documents` porte 6 PDF et 2 JPEG, **dont un
   certificat de signe de qualité en JPEG de 8 132 170 octets** ; tous les
   eTags ont la forme d'un MD5, aucun n'a de tiret ; `devis` et `logos` sont
   vides (MESURÉ).
8. **Poids** : brancher le paquet au geste ajoute **+18 654 octets** au
   `.hbc` iOS (le JS du paquet : +10 123 octets minifiés). Appeler le module
   natif directement, sans le JS du paquet, ajoute **+1 045 octets** — mais
   la garde `verifier-imports` d'aujourd'hui **ne voit pas** cette forme
   (MESURÉ). Marge actuelle ≈ 153 500 octets : les deux tiennent.

---

## 1. react-native-share 12.3.1

### 1.1 L'API de `Share.open` sur iOS, ce qui est lu et ce qui est ignoré

Le chemin : `src/index.tsx:48-69` (`open`) → `normalizeShareOpenOptions`
(`src/helpers/options.ts:4-21`) → `NativeRNShare.open(options)`
(`src/codegenSpec/NativeRNShare.ts:30`) → `RNShare.mm:190-303` (`open`) →
`_presentShareController` (`RNShare.mm:343-405`).

| option | sur iOS | où |
|---|---|---|
| `urls: string[]` | **lue** : chaque chaîne passe par `RCTConvert NSURL` ; une adresse `data:` est décodée (et peut devenir un fichier temporaire), **toute autre adresse est ajoutée TELLE QUELLE** (`[items addObject:URL]`) | LU `RNShare.mm:208-254` |
| `url` (seule) | recopiée en `urls: [url]` (et `filename` en `filenames`) | LU `options.ts:5-16` ; MESURÉ `mesures-module/simulacre.cjs` cas 3 |
| `filename`, `filenames` | **seulement pour `data:`** (`RNShare.mm:223-248`) ; ignorées pour un `file://` | LU |
| `message` | ajouté EN PREMIER élément, comme une chaîne (corps du Mail, texte de Messages…) | LU `RNShare.mm:199-203` |
| `subject` | posé par `setValue:forKey:@"subject"` sur le contrôleur (Mail s'en sert) — la même astuce que le `Share` de React Native lui-même | LU `RNShare.mm:358-361` ; `react-native/React/CoreModules/RCTActionSheetManager.mm:281-282` |
| `excludedActivityTypes` | passé tel quel à `excludedActivityTypes` — il faut donc les identifiants COMPLETS d'Apple (`com.apple.UIKit.activity.Print`…), pas les noms courts du type TypeScript (`'print'`, `'mail'`) | LU `RNShare.mm:363-366`, `src/types.ts:106,120-137` ; DÉDUIT que `'print'` ne correspond à rien |
| `saveToFiles` | ouvre « Enregistrer dans Fichiers » au lieu de la feuille ; **annuler REJETTE** (`CANCELLED`), même avec `failOnCancel: false` | LU `RNShare.mm:266-288, 325-330` ; MESURÉ simulacre cas 4 |
| `failOnCancel` | lu en JS seulement ; **défaut `true`** | LU `options.ts:18`, `index.tsx:55-58` |
| `title`, `type` | **ignorés sur iOS** par `open` (aucune lecture dans `RNShare.mm:190-405`) | LU |
| `anchor` | non déclaré dans le type, mais lu : il appelle `self.bridge.uiManager` — or `RNShare` ne fait pas `@synthesize bridge` | LU `RNShare.mm:63-72, 395-401` ; `react-native/React/Base/RCTBridgeModule.h:158-163` ; DÉDUIT : risque de plantage (sélecteur inconnu) ; **ne jamais le passer** |
| `tintColor`, `disableOverlay` | lus (couleur des boutons ; voile de la feuille sur iOS 15+) | LU `RNShare.mm:351-356, 404` |
| `activityItemSources` | une autre porte (métadonnées par activité, aperçu LinkPresentation) ; inutile ici, et elle va chercher des métadonnées avant d'ouvrir | LU `RNShare.mm:256-301, 407-433` |

Sur iPad (`app.json` : `supportsTablet: true`), la feuille s'ouvre en bulle
centrée sur la vue, sans flèche, quand `anchor` est absent — c'est ce qu'il
faut (LU `RNShare.mm:394-401`).

**Le nom reçu.** Pour un `file://`, iOS reçoit un `NSURL` ; Mail, Messages,
AirDrop et les extensions nomment la pièce par son **dernier composant de
chemin** (DÉDUIT du fonctionnement d'`UIActivityViewController` ; rien ne le
mesure ici). D'où la règle de 2c-4 : **le fichier se télécharge sous le nom
que le client doit lire**, dans un dossier à nous (§2.2).

Les espaces et les accents passent : `RCTConvert NSURL` ré-encode une
adresse mal encodée avant de l'abandonner (LU
`react-native/React/Base/RCTConvert.mm:79-119`). Un nom en ASCII
(`Devis-DEV-2026-0001.pdf`) reste le plus sûr pour un client sous Windows
(DÉDUIT : l'encodage d'un nom de pièce jointe non ASCII dépend du logiciel
de messagerie du client).

### 1.2 Ce que rend la promesse — MESURÉ sous `node`, avec un faux natif

Script : `mesures-module/simulacre.cjs` (le JS publié `lib/commonjs`, un faux
`react-native` et un faux module natif qui rend ce que rend `RNShare.mm`,
c'est-à-dire `{ success: completed, message: activityType ?: '' }`, LU
`RNShare.mm:369-392`).

| situation (le natif rend…) | `failOnCancel` par défaut | `failOnCancel: false` |
|---|---|---|
| Mail envoyé (`true`, `com.apple.UIKit.activity.Mail`) | `{ success: true, message: 'com.apple.UIKit.activity.Mail' }` | idem |
| feuille fermée sans choisir (`false`, `''`) | **lève `User did not share`** | `{ dismissedAction: true, success: false, message: '' }` |
| Mail ouvert PUIS annulé (`false`, `…Mail`) | **lève** | `{ dismissedAction: true, success: false, message: 'com.apple.UIKit.activity.Mail' }` |
| « Copier » (`true`, `…CopyToPasteboard`) | — | `{ success: true, message: '…CopyToPasteboard' }` |
| le natif rejette (`activityError`, ou `saveToFiles` annulé) | lève | **lève aussi** |

Ce que ça veut dire pour l'écran (DÉDUIT) :

- passer **toujours `failOnCancel: false`**, et entourer l'appel d'un
  `try/catch` quand même (le rejet natif) ;
- `success: true` ne prouve pas que le client a reçu quoi que ce soit : un
  « Copier », « Enregistrer dans Fichiers », « Imprimer » ou un brouillon
  Mail (selon les versions d'iOS) rendent aussi `true`. La décision du
  plan — « remis » veut dire « PDF produit et rangé », jamais « envoyé » —
  est la seule tenable ;
- `message` est l'IDENTIFIANT de l'activité (`com.apple.UIKit.activity.Mail`,
  `…Message`, `…AirDrop`, `net.whatsapp.WhatsApp.ShareExtension`…, ces
  valeurs-là DÉDUITES de la documentation d'Apple, pas mesurées). Il ne dit
  rien de personnel ; le garder ou non est une décision (§fin).

### 1.3 Les cas où la promesse ne rend JAMAIS la main

LU dans `RNShare.mm` :

1. **aucun élément valable** (`urls` vide ou toutes illisibles, pas de
   `message`) : `RCTLogError(@"No \`url\` or \`message\` to share"); return;`
   sans `resolve` ni `reject` — en développement, un écran rouge ; en
   version publiée, rien (`RNShare.mm:259-262`) ;
2. `saveToFiles` sans aucune adresse : même forme (`RNShare.mm:271-274`) ;
3. l'app tourne en extension (`RNShare.mm:194-197`) — jamais pour Opus ;
4. **une présentation refusée par iOS** : `presentViewController` sur un
   contrôleur qui présente déjà, ou pendant l'animation de fermeture d'une
   `Modal` de React Native, ne présente rien et n'appelle jamais le bloc de
   fin (DÉDUIT du fonctionnement d'UIKit ; `RNShare.mm:264, 403`). Une
   `FeuilleBas` (une `Modal`) fermée dans le même geste que l'ouverture de
   la feuille de partage est le cas à craindre.

Conséquence (DÉDUIT) : le verrou du geste (`VERROU_DES_DEVIS`,
`src/lib/validation-devis.js:295`) ne peut pas être relâché par un délai —
une feuille de partage peut rester ouverte légitimement plusieurs minutes
(un Mail qu'on rédige). Il faut **ne jamais appeler `open` sans au moins un
fichier qui existe**, **ne jamais l'appeler pendant qu'une `Modal` se
ferme** (attendre son `onDismiss`, ou présenter par-dessus une `Modal`
restée ouverte), et relâcher le verrou au démontage de l'écran.

### 1.4 React Native 0.86, la nouvelle architecture, le greffon

- **TurboModule par codegen** : `package.json` porte `codegenConfig`
  (`name: RNShareSpec`, `jsSrcsDir: ./src/codegenSpec`) ; le JS appelle
  `TurboModuleRegistry.getEnforcing('RNShare')`
  (`src/codegenSpec/NativeRNShare.ts:36`) ; le natif fournit
  `getTurboModule` sous `RCT_NEW_ARCH_ENABLED` (`ios/RNShare.mm:437-445`).
  RN 0.86 pose `RCT_NEW_ARCH_ENABLED=1` pour tous les pods
  (`react-native/scripts/react_native_pods.rb:118`) et le podspec appelle
  `install_modules_dependencies` (`RNShare.podspec:19-23`). LU.
- **Ce qui a été compilé le 26/11** : la construction d'Opus Dev a réussi
  avec `react-native-share` 12.3.1 dans `package.json` et le verrou
  (`package-lock.json:9426-9433` ; CLAUDE.md, « La reconstruction de
  l'application — étape 2c-0 »). C'est un fait rapporté par le
  propriétaire ; **qu'iOS enregistre bien le module `RNShare` au lancement
  n'est PAS mesuré** — rien ne l'a jamais appelé. Expo ne le valide pas
  pour le SDK 57 : il est absent de `node_modules/expo/bundledNativeModules.json`
  (`expo-sharing` y est, ligne 83). LU.
- **Le greffon de configuration** (`app.plugin.js` → `plugin/build`) ne sert
  qu'à ajouter des `LSApplicationQueriesSchemes` (iOS) et des requêtes de
  paquets (Android) pour `shareSingle` vers une application nommée
  (`plugin/src/index.ts:28-86`). **`Share.open` n'en a pas besoin** (il ne
  fait aucun `canOpenURL`, LU `RNShare.mm:190-303`). Il n'est pas dans
  `app.json` (LU `app.json:42-57`), et il ne se charge même pas :
  `require('react-native-share/app.plugin.js')` → `Cannot find module
  'expo-build-properties'` (MESURÉ). **Ne pas l'ajouter** : il casserait la
  prochaine construction (DÉDUIT).

### 1.5 Au navigateur et sur Android

- **Navigateur** : aucune implémentation web. `react-native-web` 0.21.2
  n'exporte pas `TurboModuleRegistry` (LU : `react-native-web/dist/exports/`),
  donc **l'import lève** : `TypeError: Cannot read properties of undefined
  (reading 'getEnforcing')` (MESURÉ, `mesures-module/web-import.cjs`). L'export web
  d'une variante qui l'appelle au geste se construit (code 0) et contient le
  JS du paquet (« User did not share » trouvé dans le paquet web, MESURÉ,
  `mesures-module/web-a.log`) : il n'y entre que parce que le `require` est écrit.
  **Un jumeau `partage-…web.js` qui ne l'importe pas** le garde hors du
  paquet web, comme `devis-pdf.web.js` (LU `src/lib/devis-pdf.web.js:1-16`).
- **Android** : `Share.open` appelle d'abord `isBase64File` pour CHAQUE
  adresse (MESURÉ : 2 appels pour 2 fichiers, simulacre cas 5 ;
  `src/helpers/android.ts:6-11`). Les `file://` du cache sont convertis en
  `content://` par le `FileProvider` du paquet, qui déclare
  `<cache-path path="/">` (LU
  `android/src/main/res/xml/share_download_paths.xml`,
  `AndroidManifest.xml:5-13`). Opus n'est construit que pour l'iPhone, et
  l'aperçu ne s'y ouvre pas : DÉDUIT, rien à faire en 2c-4 sinon cacher le
  bouton hors d'iOS.

### 1.6 Ce que fait l'import au chargement — ce que garde `verifier-imports`

`src/index.tsx:1` importe le spec, qui fait `getEnforcing` au chargement ;
puis `src/index.tsx:27-46` appelle `NativeRNShare.getConstants()` dix-huit
fois, toujours au chargement. Sans le module natif :
`TurboModuleRegistry.getEnforcing(...): 'RNShare' could not be found` dès
l'import (MESURÉ, simulacre cas 1 ; le message est celui de
`react-native/Libraries/TurboModule/TurboModuleRegistry.js:39-46`).

La forme sûre, celle de `AfficheurPdf.js` (LU `src/components/AfficheurPdf.js:37-51`) :
sonde d'abord, `require` ensuite, dans une fonction appelée au geste :

```js
import { Platform, TurboModuleRegistry } from 'react-native';
let cache = null;
function moduleDePartage() {
  if (cache) return cache;
  if (Platform.OS !== 'ios') return null;
  if (!TurboModuleRegistry.get('RNShare')) return null;   // ne lève jamais
  try {
    cache = require('react-native-share').default;        // 1re instruction du try
  } catch (e) {
    return null;
  }
  return cache;
}
```

`TurboModuleRegistry.get` rend `null` au lieu de lever (LU
`TurboModuleRegistry.js:35-37`). Ce prototype est `mesures-module/variante-a.js` ;
il construit l'export iOS et l'export web (code 0, aucune « Import stack »,
MESURÉ). `verifier-imports` le refuse aujourd'hui, comme il doit
(« src/lib/partage-devis.js:10 → require(…) 'react-native-share' », code 1,
MESURÉ `mesures-module/vi-a.log`) : l'enveloppe est vide
(`scripts/verifier-imports.mjs:297-306`). L'ouvrir pour UN fichier (son
jumeau `.web.js` ne charge pas le paquet, il n'a pas à y figurer) est une
décision écrite dans le commit de 2c-4. La règle « l'enveloppe ne s'ouvre
qu'après la réinstallation » est déjà tenue : le module est dans Opus Dev
depuis le 26/11, aucune reconstruction n'est due — à condition que la sonde
du point 2 de la fin le confirme sur l'iPhone.

### 1.7 Une autre forme, plus légère : le module natif sans le JS du paquet

Le spec codegen expose `open: (options: Object) => Promise<{ success,
message }>` (LU `NativeRNShare.ts:30`). Opus peut appeler
`TurboModuleRegistry.get('RNShare').open({ urls, … })` directement
(prototype `mesures-module/variante-c.js`) et refaire lui-même les deux lignes de
`normalizeShareOpenOptions` qui comptent sur iOS (aucune, si l'on passe
toujours `urls`) et le sens de `failOnCancel` (le natif rend
`{ success, message }`, c'est Opus qui l'interprète).

| | variante A : `require('react-native-share')` au geste | variante C : `TurboModuleRegistry.get('RNShare').open` |
|---|---|---|
| `.hbc` iOS publié (MESURÉ, même clone) | 8 092 885 (**+18 654**) | 8 075 276 (**+1 045**) |
| JS iOS sans bytecode (MESURÉ) | 5 176 085 (+10 123) | 5 166 507 (+545) |
| API | celle, documentée, du paquet | le spec codegen ; si une version future change le spec, Opus ne le voit pas |
| garde `verifier-imports` d'aujourd'hui | refuse (MESURÉ) | **passe sans rien voir** (code 0, MESURÉ `mesures-module/vi-c.log`) : la garde regarde le NOM DU PAQUET, pas le nom du module natif. Il faudrait une garde nouvelle sur la chaîne `'RNShare'` |
| paquet web | entre dans le paquet web sans jumeau (MESURÉ) | n'entre nulle part |

Base des mesures : `.hbc` 8 074 231 octets et JS 5 165 962 octets sans
rien (`52e4ee9`, même clone, MESURÉ ; GitHub mesurait 8 074 219 sur
`3ed50ac`). **La taille du `.hbc` n'est pas additive** (CLAUDE.md,
TECHNIQUE-1) : ces écarts valent pour ce clone, ce jour ; ils disent l'ordre
de grandeur (≈ 18 Ko contre ≈ 1 Ko), pas le coût final de 2c-4.

---

## 2. Les fichiers sur le téléphone

### 2.1 Ce qui existe déjà

- **`ouvrirLeDocumentRange`** (LU `src/lib/devis-pdf.js:374-397`) :
  télécharge le PDF rangé par une adresse signée neuve
  (`api.adresseDuDocument`, 60 s, LU `src/lib/api.js:4289-4298`) dans
  `Paths.cache/devis-ouverts/<devis>-<n>.pdf`, par
  `File.downloadFileAsync(url, cible)`, compare **la TAILLE seulement** à
  celle du bloc (`octetsAttendus`), efface sinon. Le nom (un UUID suivi d'un
  rang) n'est pas lisible : il ne peut pas servir tel quel au partage.
- **`effacerLesDocumentsOuverts`**, **`effacerLeDocumentOuvert`**
  (LU `devis-pdf.js:404-414, 428-440`) : tout `devis-ouverts/`, ou un seul
  fichier de la forme du nom, appelés à la fermeture de l'afficheur et à la
  déconnexion (`src/OpusApp.js:3271-3275`).
- **`generationDesFichiers`** (LU `devis-pdf.js:262-264`) : un compteur monté
  par `effacerLesDevisValides` (la déconnexion) ; une chaîne le lit avant et
  le relit après, pour savoir qu'une déconnexion a vidé le dossier entre
  temps (TEL-7).
- **`purgerLesDevisValides(garder)`** (LU `devis-pdf.js:281-293`) : la purge
  du début de geste dans `devis-valides/`.
- **`adresseTemporaire(chemin, secondes, espace)`** (LU
  `src/lib/storage.js:238-245`) : une adresse signée dans un espace privé
  NOMMÉ (`documents`, `pieces-jointes`, `logos`, `devis`), 1 h par défaut.
- **`lireLeLogo`** (LU `storage.js:265-306`) : adresse signée de 60 s,
  `fetch`, taille jugée AVANT d'encoder, « introuvable » distingué du réseau
  (`logoIntrouvable`, `storage.js:321-327`). Le modèle à suivre pour les
  refus d'une pièce.
- **Le dossier `Paths.cache`** = `Library/Caches`, invisible dans l'app
  Fichiers (LU `devis-pdf.js:29-32`) ; iOS peut le vider lui-même (DÉDUIT de
  la documentation d'Apple, déjà écrit `devis-pdf.js:57-58`).

### 2.2 Télécharger le PDF et les pièces sous des noms lisibles

Ce que l'API d'expo-file-system 57.0.7 permet (LU) :

- `File.downloadFileAsync(url, destination, options)` :
  `destination` peut être un **`File` nommé** (le nom est alors exactement le
  nôtre) ou un `Directory` (le nom vient alors de la réponse,
  `suggestedFilename` — à éviter) (LU `ios/FileSystemDownload.swift:148-156`) ;
- un fichier déjà là fait rejeter `DestinationAlreadyExists`, sauf
  `idempotent: true` qui le remplace (LU `src/File.ts:52`,
  `FileSystemDownload.swift:155-160`) ;
- **une réponse hors 2xx est REJETÉE** (« response has status 400 ») : un
  corps d'erreur du stockage n'est jamais écrit à la place du fichier (LU
  `FileSystemDownload.swift:139-141, 243-249`) ;
- `signal` (un `AbortController`) annule le téléchargement et fait passer
  par une session de délégué de configuration `.default` (premier plan) ;
  sans `signal`, `URLSession.shared` (premier plan aussi) (LU
  `src/File.ts:316-370`, `FileSystemDownload.swift:51-52, 133`). Pas de
  session d'arrière-plan : une coupure réseau rend la main (DÉDUIT ; c'est
  la différence avec l'ENVOI, S63 quater) ;
- `headers` acceptés (inutiles avec une adresse signée).

La forme proposée (DÉDUIT ; à mesurer sur l'iPhone) :

1. un dossier PAR PARTAGE, `Paths.cache/devis-partages/<jeton>/` (un jeton
   neuf, `nouvelIdentifiant()`), créé
   `{ intermediates: true, idempotent: true }` — deux pièces au même nom
   (deux certificats) ne se marchent pas dessus, et tout le partage s'efface
   d'un coup ;
2. le PDF : `api.adresseDuDocument` (signée NEUVE, 60 s) →
   `File.downloadFileAsync(url, new File(dossier, 'Devis-DEV-2026-0001.pdf'),
   { signal })` → taille ET MD5 comparés au bloc (§2.3) ;
3. chaque pièce de `documents` : `adresseTemporaire(chemin, 60, 'documents')`
   → téléchargée sous son nom lisible (`Attestation-decennale.pdf`,
   `Certificat-RGE-1.jpg`, `Justificatif-RGE-<raison sociale nettoyée>.pdf`…),
   **l'extension venant du TYPE rangé** (`metadata.mimetype` du stockage, ou
   l'extension du chemin, qui en vient : `envoyerFichier` la tire de
   `typeDeFichier`, LU `storage.js:93-130`) ;
4. puis `Share.open({ urls: [pdf, ...pieces], failOnCancel: false, subject? })`
   avec les `File.uri` ;
5. la génération des fichiers relue avant d'ouvrir la feuille : si une
   déconnexion est passée, on efface et on n'ouvre rien (TEL-7).

**Quelles pièces.** Le bloc figé porte leurs chemins :
`assurances[].attestation_chemin`, `labels[].justificatif_chemin`,
`sous_traitants[].label_justificatif_chemin` (LU
`supabase/champs-instantane.json`, « 2c-4 le joint »). Mais la liste
« ce que la page dit à joindre » n'est écrite nulle part en CHEMINS : la
page décide par `etatDeLAttestation` (LU `src/lib/devis.js:5095-5106` :
« valable » dès qu'UNE décennale a un chemin et une fin ≥ jour — elle ne dit
pas LAQUELLE), par les phrases « son justificatif est à annexer » des signes
et des sous-traitants (LU `src/data/mentions-devis.js:211-221`,
`src/lib/document-devis.js:985-1017`), et l'écran ne compte que leur NOMBRE
(`faitsDeLaPage`, LU `src/lib/etapes-apercu.js:433-439` ;
`phraseDesPiecesAJoindre`, `:410-419`, qui promet déjà « ils partiront avec
le devis quand vous l’enverrez »). DÉDUIT : il faut que la composition
expose la liste des pièces (genre, chemin, nom lisible) **une seule fois**,
lue par la page, par « Ce que montre cet aperçu » et par le partage.
Attention à un cas : la phrase d'un sous-traitant dit « justificatif à
annexer » même `sans_certificat` (LU `document-devis.js:999-1003`) — sur un
devis remissible ce chemin existe (P13), mais le partage doit savoir quoi
faire d'un chemin vide.

### 2.3 Le MD5 sur le téléphone, et l'eTag

- **`new File(uri).md5`** : une propriété SYNCHRONE du module natif, `string |
  null` (LU `node_modules/expo-file-system/build/internal/NativeFileSystem.types.d.ts:223-226`) ;
  sur iOS, MD5 par CryptoKit lu en morceaux de 65 536 octets, rendu en
  hexadécimal MINUSCULE (LU `ios/FileSystemFile.swift:53-69`,
  `ios/FileSystemModule.swift:198-200`) ; aussi `file.info({ md5: true })`
  (LU `FileSystemFile.swift:150-173`). Android l'a aussi
  (`android/.../FileSystemModule.kt:235-237`). **Aucun module nouveau,
  aucune enveloppe à ouvrir.**
- `expo-crypto` (dans Opus Dev depuis le 26/11, enveloppe vide) sait faire
  un MD5 (`CryptoDigestAlgorithm.MD5`, LU `node_modules/expo-crypto/src/Crypto.ts:188`)
  mais sur un TABLEAU d'octets en mémoire (`digest`, `:218`) : lire 10 Mo
  dans Hermes pour ça serait pire que `File.md5`. Inutile (DÉDUIT).
- **La comparaison** : `document_etag` du bloc est de la forme
  `^"?[0-9A-Za-z-]{8,64}"?$` (LU `supabase/schema.sql:19655`), avec des
  guillemets possibles ; MESURÉ le 14/12 (CLAUDE.md) : l'eTag d'un fichier
  envoyé d'une seule pièce = son MD5. Comparer
  `file.md5 === etag.replace(/"/g, '').toLowerCase()`. Un eTag qui porte un
  **tiret** est celui d'un envoi en plusieurs morceaux : il n'est PAS un MD5
  (DÉDUIT). Aujourd'hui aucun n'en porte, ni dans `documents`, ni dans
  `devis` (vide) — **MESURÉ** sur la vraie base, par la forme :

  | espace | type | nombre | eTag de forme MD5 | eTag avec tiret | plus gros |
  |---|---|---|---|---|---|
  | documents | application/pdf | 6 | 6 | 0 | 660 624 |
  | documents | image/jpeg | 2 | 2 | 0 | 8 132 170 |
  | devis, logos | — | 0 | — | — | — |

- **Pour les pièces de `documents`**, le bloc ne garde pas d'eTag. Mais
  depuis le lot S-a, aucun compte ne remplace un fichier (règle `update`
  à `false`) ni n'en retire un de `documents` (la règle de suppression ne
  vise que `avatars`, `bannieres`, `publications`) — LU
  `schema.sql:1606-1615` ; seuls la fonction `compte` (clé de service) et
  le tableau de bord le peuvent. Un chemin y désigne donc pour toujours le
  même contenu (DÉDUIT). La taille et l'eTag rangés se relisent par la LISTE du dossier
  (la forme de `relireLeDocument`, LU `api.js:4257-4271` : `list(dossier,
  { search: nom })`, jamais un téléchargement), puis se comparent au fichier
  téléchargé (`size`, `md5`). Coût : une requête de liste par pièce.
- **Coût du calcul** : un MD5 de 10 Mo sur un iPhone récent ≈ quelques
  dizaines de millisecondes, sur le fil JavaScript (propriété synchrone) —
  DÉDUIT, non mesuré.

### 2.4 Effacer

DÉDUIT, à trancher : la feuille de partage lit les fichiers APRÈS l'appui
de l'artisan (Mail les joint à la rédaction ; une extension comme WhatsApp
les charge à son ouverture ; AirDrop pendant le transfert). Le bloc de fin
n'est appelé qu'une fois l'activité finie (LU `RNShare.mm:369-392`), donc
effacer à la résolution de la promesse est en principe sûr. Plus prudent :
effacer `devis-partages/` **au début du partage suivant, à la fermeture de
la fiche et à la déconnexion** (à ajouter à côté de
`effacerLesDocumentsOuverts`, `OpusApp.js:3271-3275`), et, au plus tard, à
la résolution. Un dossier resté après une fermeture forcée d'Opus est purgé
au geste suivant ou à la déconnexion ; il contient le nom et l'adresse d'un
client.

---

## 3. Les pièces en JPEG ou PNG (une attestation photographiée)

**Ce qui est en base** (MESURÉ, forme) : sur les deux pièces que cite
aujourd'hui « Mon entreprise » du seul artisan réel, l'attestation est un PDF
de 76 514 octets, **le certificat d'un signe de qualité un JPEG de 8 132 170
octets**.

**Ce qui peut arriver** (LU) : `choisirPieceJointe` (`src/lib/media.js:338-363`)
prend une photo à `quality: 0.8` sans redessin ; `expo-image-picker` rend
alors un **HEIC brut** si la photo est en HEIC, un PNG, un TIFF, un AVIF ou
un JPEG ré-encodé selon le premier type de l'image
(`node_modules/expo-image-picker/ios/ImageUtils.swift:120-158`) ; depuis
Fichiers, tout PDF ou toute image (`media.js:273-280`). L'espace
`documents` n'a **aucune liste de types** et 20 Mo par fichier (LU
`schema.sql:1502-1522`). Une pièce en HEIC est donc possible demain, même
si aucune n'existe aujourd'hui.

**Les partager telles quelles** : la feuille de partage accepte des images
comme des PDF (DÉDUIT). Trois risques, tous DÉDUITS, à juger sur l'iPhone :

- **Mail propose de RÉDUIRE les images** (« Petite / Moyenne / Grande /
  Taille réelle ») quand le message en porte : un artisan pressé qui touche
  « Petite » envoie une attestation illisible ;
- **HEIC** : un client sous Windows peut ne pas l'ouvrir ;
- **le poids** : 8 Mo de JPEG plus le PDF passent, mais plusieurs pièces de
  20 Mo font passer Mail à Mail Drop (iCloud), que le client reçoit comme un
  lien ;
- une image dans la feuille fait apparaître « Enregistrer l'image », qui
  demande l'autorisation « Enregistrer dans Photos » (texte français déjà
  dans `app.json:28` ; A-FAIRE : « 2c-4 décidera ») — l'exclure par
  `excludedActivityTypes: ['com.apple.UIKit.activity.SaveToCameraRoll']`
  (identifiant DÉDUIT de la documentation d'Apple).

**Les convertir en PDF** (DÉDUIT) : tout est déjà dans l'application —
`expo-image-manipulator` (redessiner, lire le HEIC, enregistrer en JPEG ;
dans Opus Dev depuis le 25/10) puis `@cantoo/pdf-lib` (`embedJpg`,
`embedPng` : une page par image, sans WebKit ; `pdf-lib` tourne sous Hermes,
mesuré par les empreintes de 2c-1 et 2c-2). Coût : un module de plus à
écrire et à éprouver, quelques secondes sur une photo de 8 Mo, une copie qui
n'est plus le fichier rangé (l'empreinte se vérifie AVANT la conversion), et
une lisibilité à garder (≈ 2 000 à 2 500 pixels de large suffisent pour un
A4 lisible, DÉDUIT). Plus simple et plus sûr pour la suite : **normaliser à
l'ENVOI** dans « Mon entreprise » (une photo devient un JPEG redessiné, ou
un PDF) — mais les pièces déjà rangées restent ce qu'elles sont.

---

## 4. Comparaison rapide

| | react-native-share 12.3.1 | `expo-sharing` | `Share` de React Native |
|---|---|---|---|
| plusieurs fichiers d'un coup | **oui** (`urls`) | non (une adresse) — DÉDUIT, le paquet n'est pas installé, son code n'a pas été lu | **non** : une seule `url` (LU `react-native/Libraries/Share/Share.js:124-160`, `RCTActionSheetManager.mm:247`) |
| dans Opus Dev | **oui** (construction du 26/11) | **non** (absent de `package.json` et de `node_modules`, LU) : une reconstruction | oui (cœur de RN) |
| validé par Expo pour le SDK 57 | non (absent de `bundledNativeModules.json`) | oui (`~57.0.27`, LU ligne 83) | — |
| issue rendue | `{ success, message = activité }` | (non lu) | `sharedAction` / `dismissedAction` + `activityType` |

**Le choix tient** : la décision du 25/11 (« plusieurs fichiers, un seul
envoi ») ne se fait qu'avec react-native-share sans reconstruction. Les deux
autres obligeraient à envoyer le PDF et les pièces en plusieurs feuilles
(une par fichier), ou à tout fondre en UN PDF (le devis suivi des pièces :
faisable avec `pdf-lib`, mais une pièce n'est plus le fichier rangé, et
c'est une autre décision de produit).

---

## 5. Ce qui se vérifie ici, et ce qui ne se vérifie pas

**Ne se vérifie PAS dans ce conteneur** (aucun iPhone, aucun simulateur) :

- que le module `RNShare` est bien enregistré dans Opus Dev
  (`TurboModuleRegistry.get('RNShare')` non nul) ;
- la feuille de partage elle-même, son en-tête, son ordre ;
- **le nom reçu** par Mail, Messages, AirDrop, WhatsApp ;
- ce que fait chaque activité d'un texte (`message`) mêlé à des fichiers ;
- le `subject` dans Mail ;
- ce que rend `completed` pour chaque activité (Mail annulé, brouillon,
  AirDrop refusé…) ;
- la réduction des images par Mail ; un HEIC chez un client ;
- le temps de téléchargement et de MD5 de 10 Mo ;
- qu'effacer à la résolution ne coupe pas une extension ;
- VoiceOver sur la feuille (elle est d'iOS).

**Se vérifie ici** :

- le JS d'Opus sous `node` avec des simulacres (le module natif faux, qui
  rend exactement les formes de `RNShare.mm`) — fait pour le paquet
  (`mesures-module/simulacre.cjs`), à refaire pour le code d'Opus ;
- le paquet web : un jumeau `.web.js`, et `lire-exports` qui exige « User
  did not share » (une chaîne du JS du paquet, MESURÉ présente dans le
  `.hbc` iOS de la variante A et absente sans elle) **absente du paquet web**
  et **présente dans le `.hbc` iOS** (variante A) — ou, en variante C, une
  marque d'Opus ;
- `verifier-imports` : l'enveloppe ouverte pour un seul fichier ; et, si
  l'on choisit la variante C, une garde NOUVELLE sur `'RNShare'` (MESURÉ
  qu'elle manque) ;
- le poids : variante A **+18 654** octets de `.hbc` iOS, variante C
  **+1 045** (MESURÉ, exports de 43 s chacun, `mesures-module/tailles.txt`) ; marge
  d'environ 153 500 octets sous l'alarme 8 227 733 : il resterait environ
  135 000 octets (A) ou 152 000 (C), avant le reste de 2c-4.

---

## Ce que le cahier doit trancher

1. **Variante A ou C** : le JS du paquet chargé au geste (API documentée,
   +≈ 18 Ko) ou le module natif appelé directement (+≈ 1 Ko, mais une garde
   nouvelle sur `'RNShare'` à écrire, et le spec codegen comme seul
   contrat). Recommandation de cette lecture : **A**, la forme
   d'`AfficheurPdf.js`, enveloppe ouverte pour un seul fichier et son
   jumeau `.web.js` ; la marge le permet.
2. **Une première étape de sonde** : dans Opus Dev, une ligne de
   « Détails de la fabrication » qui dit si `TurboModuleRegistry.get('RNShare')`
   est là, AVANT de construire l'écran — c'est le premier risque (« il a
   compilé, il n'a jamais tourné »). Si absent : un petit module Expo local
   et une reconstruction (`docs/PLAN-DEVIS.md` 10.27).
3. **Les noms reçus** : `Devis-DEV-2026-0001.pdf` ? avec `ESSAI` tant que
   `STATUT` vaut `'essai'` ? les pièces en ASCII (`Attestation-decennale.pdf`,
   `Certificat-RGE-1.jpg`, `Justificatif-RGE-<raison sociale>.pdf`) ? deux
   pièces du même genre numérotées ou nommées par l'organisme ?
4. **`message` et `subject`** : un texte prérempli (corps du Mail, texte de
   Messages) et un objet (« Devis DEV-2026-0001 — <entreprise> ») — ou rien.
   Un texte mêlé aux fichiers change ce que font certaines activités
   (à mesurer sur l'iPhone).
5. **Les activités exclues** : « Enregistrer l'image » (et la demande
   d'autorisation Photos), « Imprimer », « Attribuer à un contact »,
   « Copier »… avec les identifiants complets d'Apple.
6. **Le sens de `success`** : rien n'est écrit en base ? un « dernier
   partage le … via Mail » gardé (migration, et donnée à dire dans les
   textes) ? Jamais « envoyé au client » dans tous les cas.
7. **Quelles pièces, exactement** : une liste de pièces (genre, chemin, nom)
   écrite UNE fois par la composition, lue par la page, par « Ce que montre
   cet aperçu » et par le partage. Et LAQUELLE des décennales valables
   (`etatDeLAttestation` dit « une », pas « laquelle »).
8. **Une pièce absente ou illisible** (téléchargement refusé, taille ou MD5
   qui ne correspondent pas, chemin vide sous « à annexer ») : refuser tout
   le partage, ou partager sans elle en le disant ?
9. **Le PDF rangé qui ne correspond pas à l'eTag du bloc** (cache du réseau
   de diffusion, ou un fichier remplacé) : refuser, effacer, et dire quoi ?
   Et un eTag à tiret (pas un MD5) ?
10. **Les images** : partager telles quelles (et JPEG/PNG/HEIC), convertir
    en PDF au partage (manipulator + pdf-lib), ou normaliser à l'envoi dans
    « Mon entreprise » (et que faire du JPEG de 8 Mo déjà rangé) ?
11. **Le poids total** : prévenir au-delà d'un seuil (Mail Drop au-delà de
    ≈ 20 Mo, DÉDUIT) ?
12. **Quand effacer `devis-partages/`** : à la résolution, ou seulement au
    partage suivant, à la fermeture de la fiche et à la déconnexion ? Et
    l'ajout à `deconnexion` (`OpusApp.js:3271-3275`).
13. **Le verrou** : pas de délai (une feuille reste ouverte des minutes) ;
    relâché au démontage ; jamais d'ouverture pendant la fermeture d'une
    `Modal`. Où vit le bouton (la fiche d'un devis validé, sur iPhone
    seulement ; caché au navigateur et sur Android) ?
14. **L'essai** : tant que `STATUT` vaut `'essai'`, le bouton existe-t-il,
    et que dit-il avant d'ouvrir la feuille (« Document d’essai — ne
    l’envoyez pas à un vrai client ») ? Aucun vrai devis ne part avant J-V1
    et la ré-acceptation des conditions.
15. **Ne jamais passer `anchor`** (plantage DÉDUIT), ni `saveToFiles` (il
    rejette à l'annulation), ni le greffon du paquet dans `app.json` (il ne
    se charge pas, MESURÉ).

---

## Annexe — les fichiers de mesure

Tous dans `/tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-module/` :

- `simulacre.cjs` — `Share.open` du paquet publié, faux natif : import sans
  natif, les six issues, ce que reçoit le natif, le rejet de `saveToFiles`,
  les appels Android ;
- `web-import.cjs` — l'import sous react-native-web ;
- `variante-a.js`, `variante-c.js` — les deux prototypes d'enveloppe ;
- `tailles.txt` — les six tailles mesurées ;
- `export-avant.log`, `export-apres.log`, `export-c.log`, `js-*.log`,
  `web-a.log` — les exports (code 0, une ligne « Exported », zéro « Import
  stack » chacun) ;
- `vi-a.log`, `vi-c.log` — `verifier-imports` sur les deux variantes
  (code 1 et code 0).

Le clone `/dev/shm/2c4p/` a été effacé après la mesure.
