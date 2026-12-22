# 2c-4 — Critique adverse du cahier v1, angle TECHNIQUE (le module de partage, iOS, les fichiers)

Critique faite le 22/12/2026 sur `52e4ee9`, contre
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/4-cahier-v1.md` et les trois
lectures. Rien n'a été changé dans le dépôt ni sur la vraie base.

**Méthode.** Chaque affirmation technique du cahier sur `react-native-share`
12.3.1 et `expo-file-system` 57.0.7 a été relue dans leur code
(`/home/user/opus-project/node_modules`). Les mesures ont tourné dans un
clone (`/dev/shm/crit2c4/opus`, `node_modules` en lien), leurs scripts et
leurs journaux sont dans
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/critique-technique/` :

- `m1-rejets-download.mjs` / `.log` — la VRAIE `estUnProblemeDeReseau` et la
  VRAIE `messageClair` (`src/lib/erreurs.js`) sur les messages de rejet de
  `File.downloadFileAsync`, construits d'après les modèles lus dans le Swift ;
- `m2-noms.cjs` / `.log` — le VRAI `PathUtilities.join` d'expo-file-system
  (transpilé par Babel) sur les noms de T10 et de la sonde ;
- `m3-fichiers-sonde.log` — le poids et la taille des deux fichiers
  inventés de la sonde.

Deux lectures de la vraie base, par le connecteur `SupabaseLecture`, par la
FORME seulement (aucun nom, aucun contenu) : les huit objets de `documents`
(type, taille, longueur et forme de l'eTag, `cacheControl`) et les limites
des espaces `documents`, `devis`, `logos`.

Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande et résultat),
**DÉDUIT**. Seuls les défauts sont rapportés ; ce qui est juste n'est pas
répété (l'API de `Share.open`, `failOnCancel`, les quatre promesses qui ne
reviennent jamais, l'import qui charge le natif, le jumeau web, le
greffon, `anchor`, `saveToFiles`, les identifiants complets d'iOS, le nom
reçu = nom sur le disque, `new File(uri).md5` : tout cela a été revérifié et
tient).

---

## G1 — grave — « absent » ne peut PAS se lire dans un échec de téléchargement : la promesse de T12 et la branche `documentAbsent` de l'envoi sont impossibles telles qu'écrites, et l'écran dirait « Pas de connexion » à tort

**Constat.** Le cahier fonde la distinction « absent / réseau » sur un statut
404 rendu au téléchargement :

- `telecharger` : « une réponse hors 2xx rejette […] ; rend `{ ok: false,
  raison: 'absent' }` (404), `{ ok: false, raison: 'reseau' }` » (cahier §4.2,
  l.531) ;
- `preparerLEnvoi`, étape 7 : « 404 : `refus` (`documentAbsent`) » (l.467-470) ;
- T12 : « Rouvrir le document […] distingue « absent » de « réseau » »
  (l.117) ; §4.4 : « une 404 rend `raison: 'absent'` (la fiche dit alors
  `documentAbsent`) » (l.562-565) ;
- §6.2 : le scénario « une 404 sur le document » joué avec de faux outils
  (l.911-912).

Or :

1. **le stockage ne rend pas 404 pour un objet absent : il rend HTTP 400,
   avec `"statusCode":"404"` dans le CORPS** — MESURÉ sur la vraie base le
   17/12 (essai de 2c-3b-4b) : « Téléchargement → 400 avec
   {"statusCode":"404",…"NoSuchKey"}, cf-cache-status BYPASS, aucun PDF » (LU
   `docs/CAHIER-LOT-2C-3B.md:4243`) ; même forme le 14/12 (« télécharger […]
   400 · 404 », LU `CLAUDE.md:18001`) et le 07/12 (LU `CLAUDE.md:16543`). Le
   code d'Opus le sait déjà : « le stockage répond « Object not found » (un
   404 dans le corps, `statusCode`) » (LU `src/lib/storage.js:272-278`) ;
2. **`File.downloadFileAsync` jette le corps** : sur un statut hors 2xx il
   rejette « response has status \(code) », sans rien écrire ni lire de la
   réponse (LU `node_modules/expo-file-system/ios/FileSystemDownload.swift:140-141`
   et `:256-258`) ; et le code d'erreur est le même pour un statut HTTP et
   pour une coupure : `ERR_UNABLE_TO_DOWNLOAD` (LU
   `ios/FileSystemExceptions.swift:10-13` ; dérivation du code, LU
   `node_modules/expo-modules-core/ios/Core/Exceptions/CodedError.swift:45-55`) ;
3. **les contrats de l'API perdent la cause avant même le téléchargement** :
   `adresseDuDocument` rend `{ ok: false }` pour TOUT échec de
   `createSignedUrl`, « Object not found » compris (LU
   `src/lib/api.js:4289-4299`) ; `adresseDUnePiece` est écrite sur le même
   modèle (cahier §4.3, l.549).

Conséquences : la branche `documentAbsent` de l'envoi et le `raison:
'absent'` de « Rouvrir » ne sont **jamais atteints** ; un document ou une
pièce absents tombent dans `refusReseau` — « Pas de connexion : […] Vérifiez
votre réseau » — alors que le réseau va bien (un affichage faux). Le cas réel
existe : le devis supprimé depuis un AUTRE téléphone pendant que la fiche est
ouverte (décision Q2), puis « Envoyer à votre client ». Et le test de §6.2
« une 404 sur le document » passerait au vert avec un faux outil qui rend
`'absent'`, que le vrai ne rend jamais (« un contrôle vert pour la mauvaise
raison »). SECURITE-3 (`docs/A-FAIRE.md:8950-8951`) ne serait pas corrigé.

MESURÉ (`critique-technique/m1-rejets-download.log`) : la vraie
`estUnProblemeDeReseau` rend `false` pour « Unable to download a file:
response has status 400 » comme pour « … response has status 404 » — elle ne
peut pas trancher non plus.

**Correction.**
- Ne JAMAIS décider « absent » d'après un échec de téléchargement. Décider
  par la LISTE, qui est déjà dans la chaîne : sur un échec de
  `createSignedUrl` ou de `telecharger`, relire l'objet (`relireLeDocument`
  pour le PDF, `lireUnePiece` pour une pièce) ; `objet: null` → `documentAbsent`
  / `refusPieceAbsente` ; objet présent → `refusTelechargement` (une phrase
  qui ne nomme PAS le réseau) ; la relecture elle-même échoue avec une forme
  réseau (`estUnProblemeDeReseau` vrai, la forme `fetch failed:` de la liste)
  → `refusReseau`.
- Faire rendre à `adresseDuDocument` et `adresseDUnePiece` `{ ok: false,
  introuvable: true }` quand l'erreur est « Object not found » (la règle
  existe : `logoIntrouvable`, LU `src/lib/storage.js:321-327` — l'écrire UNE
  fois et la partager), `{ ok: false, coupure: true }` pour une forme réseau,
  `{ ok: false }` sinon.
- `telecharger` rend `{ ok: false, raison: 'telechargement' }` pour tout
  rejet (plus de `'absent'`), et garde le `code` brut pour Opus Dev seulement.
- T12, §4.4, l'étape 7 et le scénario de §6.2 réécrits en conséquence : le
  faux outil de téléchargement rend la forme RÉELLE (`{ code:
  'ERR_UNABLE_TO_DOWNLOAD', message: 'Unable to download a file: response has
  status 400' }`).
- L'essai sur la vraie base (§6.10) MESURE le cas : une adresse signée créée
  pour le document d'un devis, puis le devis supprimé par le chemin de
  l'application, puis le GET de l'adresse par `curl` → statut et corps
  relevés (attendu : 400, `statusCode` 404 dans le corps).

---

## M1 — moyen — `refusReseau` affirme une coupure pour TOUT rejet de téléchargement, et la règle des formes réseau ne reconnaît pas ces rejets

**Constat.** « Un échec réseau à une étape (forme d'Expo `fetch failed:`
reconnue par `estUnProblemeDeReseau`, et les rejets de
`File.downloadFileAsync`) → `refus` (`refusReseau`) » (cahier l.480-482). Les
deux moitiés ne sont pas de même nature :

- `File.downloadFileAsync` n'est pas le `fetch` d'Expo : ses rejets sont
  « Unable to download a file: <message natif traduit> » (LU
  `ios/FileSystemDownload.swift:135, 296` ; `ios/FileSystemExceptions.swift:10-13`),
  jamais « fetch failed: » ; `erreurs.js` le dit lui-même : « CE QUE CETTE
  LIGNE NE COUVRE PAS […] un envoi de fichier par `expo-file-system` » (LU
  `src/lib/erreurs.js:858-862`) ;
- MESURÉ (`m1-rejets-download.log`) : sur un iPhone en français, une coupure
  (« La connexion Internet semble interrompue. ») et un délai (« La requête a
  expiré. ») donnent `reseau: false` ; seul « The request timed out. » (un
  iPhone en anglais) donne `true` ; et `messageClair` recopie alors le texte
  ANGLAIS brut (« Le document : Unable to download a file: … ») ;
- d'autres rejets ne sont pas une coupure : un statut 400 (G1), « Destination
  already exists » (LU `:156-162`), un dossier effacé pendant le
  téléchargement (le `moveItem` échoue, LU `:163`, `:277`), un disque plein.

Si le code suit la première moitié (classer par `estUnProblemeDeReseau`), une
vraie coupure tombe dans `refusInattendu` ; s'il suit la seconde (tout rejet
= réseau), un refus qui n'est pas une coupure dit « Pas de connexion ».

**Correction.** Écrire la règle sans ambiguïté : « Pas de connexion » ne se
dit QUE sur une preuve — une étape `fetch` (liste, signature) dont l'erreur
passe `estUnProblemeDeReseau`, ou la relecture de G1 qui échoue ainsi. Un
rejet de `File.downloadFileAsync` seul donne `refusTelechargement` (« Le
document ou une pièce n'a pas pu être téléchargé : rien n'est parti.
Réessayez. »), sans affirmer la cause. Ajouter à `verifier-etats` les formes
de `m1-rejets-download.mjs` (avec leur source Swift) et exiger qu'aucune
n'arrive à l'écran telle quelle. Garde : le rejet natif brut n'apparaît
qu'en Opus Dev.

---

## M2 — moyen — Rien n'arrête un téléchargement : « ‹ Devis » abandonne sans annuler, le verrou du devis reste tenu, et des fichiers naissent APRÈS la sortie du volet

**Constat.**
- `telecharger` appelle `File.downloadFileAsync(url, new File(dossier,
  nom))` sans `signal` (cahier §4.2, l.531 ; aucun « signal », « délai » ni
  « AbortController » dans le cahier, MESURÉ par `grep -n
  "signal\|AbortController\|délai" 4-cahier-v1.md`). Sans `signal`,
  expo-file-system passe par `URLSession.shared` (LU
  `ios/FileSystemDownload.swift:133`), qui n'a qu'un délai d'INACTIVITÉ de
  60 s (`timeoutIntervalForRequest` par défaut — DÉDUIT de la documentation
  d'Apple) : un téléchargement lent mais continu (20 Mo sur un réseau de
  chantier) ne s'arrête jamais de lui-même, et rien ne peut l'annuler
  (l'annulation n'existe que par `signal`, LU `src/File.ts:321, 342-347`).
- « ‹ Devis » pendant `preparation` « abandonne (un jeton ; le résultat
  arrivé ensuite est ignoré ; le dossier est effacé) » (l.596) : la chaîne,
  elle, CONTINUE — elle demande ses adresses signées, télécharge, et garde
  `VERROU_DES_DEVIS` jusqu'à son `finally` (étape 9, l.474). L'artisan revenu
  sur la fiche lit « Un autre geste est en cours sur ce devis » en touchant
  « Supprimer ce devis », pendant des minutes, sans rien voir bouger. C'est
  exactement l'argument de T4 (l.109) contre le verrou tenu pendant la
  feuille — il vaut aussi pour la préparation.
- Si l'abandon tombe entre l'étape 6 et l'étape 7, `dossierDUnEnvoi()` crée
  APRÈS l'abandon un dossier neuf, les téléchargements y réussissent, et ce
  dossier (le nom et l'adresse d'un client) reste jusqu'à l'étape 10 au
  mieux — la garantie 11 (« le dossier de l'envoi est effacé en quittant le
  volet », l.814-817) est fausse dans cet intervalle ; et si l'écran
  « ignore » un résultat `pret` arrivé après l'abandon sans effacer
  `r.dossier`, il reste jusqu'au démontage de la fiche.
- `VERROU_DES_DEVIS` est un singleton du MODULE (LU
  `src/lib/validation-devis.js:280-295`) : il survit au remontage
  d'`OpusApp` d'une déconnexion.

**Correction.**
- Un `AbortController` par séance d'envoi, passé à CHAQUE
  `File.downloadFileAsync` (`{ signal }`) et à chaque lecture de l'API ;
  « ‹ Devis », le démontage de la fiche et la déconnexion appellent
  `abort()`. L'annulation rend `DownloadCancelledException` →
  `AbortError` (LU `ios/FileSystemDownload.swift:293-294`, `src/File.ts:361-363`),
  à traiter comme `interrompu`, jamais comme un refus affiché.
- La chaîne reçoit un outil `annule()` et le consulte après CHAQUE `await` :
  annulée → efface ce qu'elle a créé, rend le verrou, rend `{ genre:
  'interrompu' }` — sans créer de dossier après l'abandon.
- L'écran efface `r.dossier` de TOUT résultat ignoré (jeton périmé).
- Un délai par fichier proportionné à sa taille (par exemple 30 s + 1 s par
  100 ko attendus, la taille étant connue par la liste avant le
  téléchargement), plutôt qu'aucun délai.
- Scénarios de §6.2 : « abandon pendant un téléchargement » (le faux
  téléchargement ne revient qu'après `abort` → verrou libre, aucun dossier),
  « abandon entre l'étape 6 et l'étape 7 » (aucun dossier créé).
- Sabotages : S55 « le `signal` retiré de `telecharger` », S56 « `annule()`
  pas consulté après la liste ».

---

## M3 — moyen — La portée du verrou LOCAL de la fiche pendant la feuille n'est pas écrite : une promesse qui ne revient jamais peut rendre la fiche muette, et un double appui ouvre deux feuilles

**Constat.**
- Le cahier dit « un seul geste à la fois : le `verrou` local de la fiche
  (une référence, LU `FicheDevisValide.js:114`) » (l.607-609), sans dire s'il
  est tenu pendant `feuille`, ni qui le rend. Or la fiche d'aujourd'hui
  garde TOUS ses gestes par cette même référence, en silence :
  `ouvrirFeuille` (la suppression) fait `if (verrou.current) return;` sans
  un mot (LU `src/screens/FicheDevisValide.js:179-183`), comme `rouvrir` et
  `ranger` (LU `:246`, `:285`). Tenu pendant `feuille` et rendu à la
  résolution, le verrou reste pris POUR TOUJOURS dans les cas où la promesse
  ne revient jamais (LU `RNShare.mm:194-197, 259-262, 271-274`, et la
  présentation refusée, que le cahier cite lui-même en T4) : après
  « ‹ Devis », « Supprimer ce devis » et « Rouvrir le document » ne font plus
  RIEN jusqu'au démontage de la fiche — un bouton qui ne répond pas.
- Rendu au contraire dès l'appel, il laisse passer un second appui avant le
  rendu suivant : `Share.open` n'a aucune garde de concurrence (LU
  `node_modules/react-native-share/src/index.tsx:48-69`), et le natif
  présente sur `RCTPresentedViewController()`, qui rend la PREMIÈRE feuille
  si elle est déjà en présentation (LU
  `node_modules/react-native/React/Base/RCTUtils.mm:664-678`) : la seconde
  présentation est refusée par UIKit et sa promesse ne revient jamais
  (DÉDUIT), ou deux feuilles s'empilent.

**Correction.** Écrire trois règles, et les faire tenir par §6.2 :
1. une référence `feuilleEnCours` prise au PREMIER instant du gestionnaire
   de « Ouvrir / Rouvrir la feuille de partage » (avant tout `setState`),
   rendue par l'issue OU par « ‹ Devis » (et par le démontage) ;
2. le verrou local de la fiche (`verrou`) n'est JAMAIS tenu pendant
   `feuille` ; pendant `preparation`, il est rendu par « ‹ Devis » (M2) ;
3. la référence est vérifiée AVANT de créer un jeton de séance : un second
   appui sur « Envoyer à votre client » ne doit pas afficher `gesteEnCours`
   par-dessus la préparation que l'artisan vient de lancer.
Scénarios : « promesse pendante, puis ‹ Devis, puis Supprimer → la feuille
de suppression s'ouvre » ; « deux appuis sur Ouvrir → un seul `open` ».

---

## M4 — moyen — Copier le modèle de `rangerDepuisLaFiche` recopie le défaut du 21/12 : `preparerLEnvoi` peut LEVER, et la fiche appelle ses chaînes sans `catch`

**Constat.** `preparerLEnvoi` est « sur le modèle de `rangerDepuisLaFiche` »
(l.449-450) ; or celle-ci LÈVE quand un outil manque (« rangerDepuisLaFiche :
il manque … », LU `src/lib/validation-devis.js:765-770`), et la fiche
l'appelle dans un `try … finally` SANS `catch` (LU
`src/screens/FicheDevisValide.js:290-312`) — exactement la forme qui a
produit l'écran rouge « il manque devisId » le 21/12 (CLAUDE.md, « 2c-3b-4b »,
« il manque devisId ») et la règle F.6 sexies bis (« chaque appel de la chaîne
est dans le bloc `try` d'une instruction qui a un `catch` ») — qui ne vise
que `SaisieDevisScreen`. Le cahier dit « une exception d'un outil ne sort
jamais » (l.483-484) mais rien sur une exception de la chaîne elle-même, et
§6.2 (« l'écran, lu dans l'arbre », l.918-924) ne demande pas le `catch`.

**Correction.** Le gestionnaire de « Envoyer à votre client » appelle
`preparerLEnvoi` dans un `try … catch … finally` ; le `catch` rend
`refusInattendu` et efface le dossier connu. Étendre F.6 sexies bis à
`FicheDevisValide.js` (les appels de `preparerLEnvoi`, d'`ouvrirLaFeuille`
et — défaut existant, à corriger dans le même lot — de `rangerDepuisLaFiche`).
Un scénario de §6.2 lance la VRAIE fonction du gestionnaire (pris dans
l'arbre, comme F.6 quinquies) avec un outil manquant.

---

## M5 — moyen — Un eTag qui n'est pas un MD5 bloque un devis validé POUR TOUJOURS (l'argument que le cahier oppose à Q8 C), le cas du PDF n'a pas de phrase, et l'égalité eTag = MD5 n'est mesurée que sur de petits fichiers

**Constat.**
- Une pièce dont l'eTag n'est pas un MD5 arrête l'envoi
  (`refusPieceIncontrolable`, l.468, l.668 ; garantie 1, l.782-785). Une
  pièce d'un devis validé ne change plus (le bloc cite son chemin, et aucun
  compte ne remplace un fichier de `documents`) : ce devis ne pourra JAMAIS
  partir. C'est l'objection que le cahier fait lui-même à Q8 C : « C
  bloquerait pour toujours un devis déjà validé (sa pièce ne peut plus
  changer) » (l.241-242).
- Pour le PDF du devis, `empreinteAttendue` « vaut `null` si l'eTag n'a pas
  la forme d'un MD5 » (l.399-402), et l'étape 7 compare « taille et md5 » —
  ce qui arrive avec `null` n'est écrit nulle part, ni dans l'envoi ni dans
  « Rouvrir » (T12) : aucune phrase n'existe (`refusPieceIncontrolable` parle
  d'« une pièce »).
- L'égalité eTag = MD5 du contenu est MESURÉE pour de petits fichiers
  seulement (14/12, « l'eTag d'un fichier est son MD5 (D1, D4) », LU
  CLAUDE.md, section 2c-3b-3). MESURÉ par la forme (connecteur de lecture,
  22/12) : les huit objets de `documents` ont un eTag de 34 caractères, MD5
  entre guillemets, sans tiret, jusqu'à 8 132 170 octets — mais rien ne dit
  qu'au-dessus (jusqu'à 20 971 520 octets pour `documents`, 10 485 760 pour
  `devis`, MESURÉ dans `storage.buckets`) le stockage n'envoie pas en
  plusieurs morceaux (eTag à tiret), ni que la valeur de 8 Mo est bien le
  MD5 du contenu. Si elle ne l'était pas, le SEUL cas réel (le certificat
  JPEG de 8 132 170 octets) serait refusé à chaque envoi avec « n'a pas pu
  être téléchargée en entier : […] Réessayez » — faux, pour toujours.

**Correction.**
- Décider le cas plutôt que le subir : pour un eTag qui n'est pas un MD5,
  comparer la TAILLE seule et le DIRE à l'artisan (un avis, pas un refus),
  ou bien refuser à la VALIDATION (une migration de `valider_devis`, hors
  2c-4 — à poser au propriétaire, avec l'option D de la lecture « code »).
  Écrire la même règle pour le PDF, l'envoi et « Rouvrir ».
- L'essai sur la vraie base (§6.10) envoie par le chemin de l'APPLICATION
  (le POST binaire de `File.upload`, comme `envoiTelephone`) trois pièces de
  8 Mo, 10 485 760 octets et 19,9 Mo, et un PDF de 9,9 Mo dans `devis`, puis
  relève la forme de chaque eTag ET `md5sum` du fichier téléchargé ; les deux
  côtés au journal.
- Sabotage : un eTag à tiret donné à une pièce → le devis doit rester
  envoyable (taille seule et avis), pas bloqué.

---

## M6 — moyen — Les fichiers de l'envoi survivent à une fermeture d'Opus par iOS : la garantie 11 et la phrase « Cookies et traceurs » disent plus que le code

**Constat.** Les fichiers de `devis-envois/` sont effacés « en quittant le
volet, au démontage de la fiche, à l'ouverture de toute fiche d'un devis
validé, au début de chaque envoi, et à la déconnexion » (T13, l.118 ;
garantie 11, l.814-817). Aucun de ces moments n'a lieu quand iOS TERMINE
l'application en arrière-plan — le chemin ordinaire : l'artisan envoie, passe
à une autre application, iOS reprend la mémoire (DÉDUIT du fonctionnement
d'iOS ; aucun nettoyage React ne tourne à la terminaison). Le dossier du
dernier envoi (le PDF avec le nom et l'adresse du client, l'attestation, les
justificatifs) reste alors dans `Library/Caches` jusqu'au prochain envoi, à
la prochaine fiche de devis validé, ou à une déconnexion qui peut ne jamais
venir (Opus garde la session). La phrase proposée « Opus les efface quand
vous quittez la fiche du devis, au prochain envoi, et au plus tard à votre
déconnexion » (l.1206-1210) est fausse dans ce cas pour « quand vous quittez
la fiche ». Aucun nettoyage au lancement n'existe aujourd'hui (LU : la purge
des fichiers est dans `deconnexion`, `src/OpusApp.js:3271-3275`, nulle part
ailleurs) — le même trou vaut pour `devis-ouverts/` depuis 4b. Et un
téléchargement interrompu par la terminaison peut laisser un fichier partiel
dans `tmp/` (`CFNetworkDownload_*.tmp`, DÉDUIT du fonctionnement de
`URLSession`).

**Correction.** Purger `devis-envois/` (et `devis-ouverts/`) au DÉMARRAGE
d'Opus, une fois la session lue (rien n'y est à reprendre : un envoi se
refait). Réécrire la phrase : « … Opus les efface quand vous quittez la fiche
du devis, au prochain envoi, et au plus tard à la prochaine ouverture d'Opus
ou à votre déconnexion. » Ajouter la purge du démarrage à F.7 (N18) et un
sabotage « purge du démarrage retirée ».

---

## M7 — moyen — La sonde (2c-4a) ne mesure pas ce qui décide de 2c-4b : ses fichiers sont minuscules, elle ne télécharge rien, et elle confond deux pannes

**Constat.**
- MESURÉ (`m3-fichiers-sonde.log`) : l'image d'essai `LOGO_DEMO` pèse **658
  octets** (PNG à palette, 480 × 180), le PDF témoin **39 553 octets**. Le cas
  réel est un JPEG de **8 132 170 octets** (MESURÉ par la forme). Avec 658
  octets, la sonde ne peut rien dire de la réduction proposée par Mail
  (question 9, l.1071), ni d'une recompression silencieuse par WhatsApp ou
  par Messages (le mode « image de basse qualité »), ni du Mail Drop — tous
  DÉDUITS par le cahier (`avisImage`, `avisPoids`, §9.2).
- La sonde écrit ses fichiers (`File.write`, §4.8, l.732) : elle n'exerce
  JAMAIS le chemin de 2c-4b — `File.downloadFileAsync` vers un fichier au nom
  espacé, l'adresse `file://` que rend le natif (`destination.absoluteString`,
  LU `ios/FileSystemDownload.swift:164`, `:278`) passée à
  `urlsPourLaFeuille`, `new File(uri).md5` sur plusieurs mégaoctets (propriété
  SYNCHRONE, sur le fil JavaScript, LU `ios/FileSystemModule.swift:198-200`) —
  ni les formes RÉELLES des rejets (coupure, statut hors 2xx), que le cahier
  renvoie « à mesurer » (§9.3, l.1305) sans dire quand.
- L'essai B (un objet et un message) n'est demandé que pour Mail, Messages et
  WhatsApp (question 6, l.1064-1066). Or le message est le PREMIER élément
  partagé (LU `RNShare.mm:199-203`) : « Enregistrer dans Fichiers », AirDrop,
  « Imprimer » et « Copier », que T6 GARDE (l.111), en feront quelque chose
  (un fichier texte de plus, une page de plus — DÉDUIT).
- « Module de partage : présent / absent » repose sur `partageDisponible()`,
  qui fait la sonde ET le `require` (§4.2, l.507-517) : « absent » peut
  vouloir dire « `RNShare` pas dans le binaire » (il faut le plan B, une
  reconstruction) ou « le JS du paquet a levé au chargement » (une
  correction de JS, par exemple la variante C, suffit). La sonde ne les
  distingue pas, alors que la décision de §3.1 en dépend.

**Correction.**
- Une image d'essai réaliste, fabriquée sur le téléphone (une photo
  existante passée par `expo-image-manipulator`, ou un JPEG de 3 000 × 4 000
  écrit par le script d'Opus Dev, 3 à 8 Mo) ; la question 9 et une question
  nouvelle : « le fichier reçu (Mail, Messages, WhatsApp) a-t-il le même
  poids que celui envoyé ? » (la ligne de la sonde affiche le poids envoyé).
- Un « Essai D — téléchargement » : `File.downloadFileAsync` d'un fichier
  servi par le serveur de développement (Metro sert les fichiers d'`assets/`)
  vers `devis-envois/<jeton>/Devis DEV-2026-0001 (essai).jpg`, puis
  `urlsPourLaFeuille`, `md5` chronométré, et le partage ; une adresse
  inconnue du serveur (le statut d'erreur) et le mode avion → le `code` et
  le `message` BRUTS recopiés à l'écran d'Opus Dev. Ce sont les formes dont
  M1 et G1 ont besoin.
- L'essai B joué aussi par AirDrop, « Enregistrer dans Fichiers », « Imprimer »
  et « Copier ».
- Deux lignes au lieu d'une : « `RNShare` dans le binaire : oui / non »
  (`TurboModuleRegistry.get`) et « paquet chargé : oui / non (+ le message
  brut) » (le `require`).

---

## m1 — mineur — `File.write` sait écrire du base64 : la forme de la sonde n'est pas à « déduire »

**Constat.** « `File.write` de l'octet décodé — la forme exacte de l'API,
DÉDUITE » (l.732-733). LU : `write(content: string | Uint8Array, options?:
FileWriteOptions)` (`node_modules/expo-file-system/src/internal/NativeFileSystem.types.ts:208`),
`encoding?: … | 'base64'` (`src/File.types.ts:38-49`), décodé par le natif
(`ios/FileSystemModule.swift:178-184`).

**Correction.** Écrire `new File(dossier, nom).write(base64, { encoding:
'base64' })` — aucun décodage dans Hermes — et passer l'étiquette à LU.

---

## m2 — mineur — « Annoter » reste dans la feuille : l'artisan peut modifier le PDF d'un devis validé juste avant de l'envoyer

**Constat.** T6 n'exclut que deux activités (l.111). Pour un PDF ou une
image, la feuille d'iOS propose aussi « Annoter » (DÉDUIT de l'usage d'iOS ;
`markupAsPDF` figure dans le type du paquet, LU
`node_modules/react-native-share/src/types.ts:120-137`) : un prix, une date
réécrits sur le document, puis envoyés — le fichier qui part n'est plus le
fichier figé que la garantie 1 vient de comparer. Opus ne peut pas empêcher
une modification hors de lui, mais il n'a pas à l'offrir dans sa propre
feuille.

**Correction.** Faire relever par la sonde la liste des activités proposées
(question 2) ; si « Annoter » y est, ajouter son identifiant complet à
`ACTIVITES_EXCLUES` (à confirmer par la sonde, comme les deux autres), et le
dire au propriétaire.

---

## m3 — mineur — Le natif saute en silence une adresse qu'il ne sait pas convertir, et la comparaison « dans le dossier » se fait entre deux fabricants d'adresses

**Constat.** `RNShare` ajoute chaque adresse convertie par `RCTConvert
NSURL`, et SAUTE sans erreur celle qui rend `nil` (`if (URL)`, LU
`RNShare.mm:210-212`) : un fichier de moins, et le message (Q6) qui le nomme
quand même. `urlsPourLaFeuille` (l.428-430) compare un préfixe : l'adresse du
dossier (`Directory.uri`, natif) et celle du fichier (rendue par
`downloadFileAsync`, native aussi, mais standardisée par
`standardizedFileURL`, LU `ios/FileSystemModule.swift:136, 282`). MESURÉ
(`m2-noms.log`) : en JS, les noms de T10 s'encodent proprement et restent
« dans le dossier » ; le côté natif n'est mesuré nulle part (M7).

**Correction.** `urlsPourLaFeuille` compare le NOM du fichier (comme
`effacerLeDocumentOuvert`, LU `src/lib/devis-pdf.js:428-440`) et reconstruit
l'adresse depuis le dossier connu ; `ouvrirLaFeuille` refuse si le nombre
d'adresses rendues diffère du nombre de fichiers attendus. L'essai D de M7
l'exerce sur le téléphone.

---

## m4 — mineur — Après le partage, le natif peut fermer autre chose que sa feuille

**Constat.** Dans le bloc de fin, si la feuille n'existe plus
(`weakShareController` nul), `RNShare` appelle
`[controller dismissViewControllerAnimated:…]` sur le contrôleur PRÉSENTANT
capturé à l'ouverture (LU `RNShare.mm:372-377`, `:264`). Si une `Modal` de
React Native a été présentée entre-temps sur ce contrôleur (la fenêtre de
l'agent, `FenetreAgent`, est une `FeuilleBas`, donc une `Modal` — LU
`src/components/FenetreAgent.js:44, 99`), elle serait fermée par UIKit dans
le dos de React Native (DÉDUIT). T2 (l.107) ne traite que la `Modal` d'AVANT
la feuille.

**Correction.** Une ligne de plus à T2 : aucune `Modal` ne s'ouvre pendant
`feuille` — `proposerLeNomAgent` (LU `src/OpusApp.js:3934-3945`) ajoute
`screen !== 'devisValide' || envoi === null` à sa condition, ou plus
simplement attend que l'écran change. Rare ; à dire plutôt qu'à mesurer.

---

## m5 — mineur — Deux adresses signées demandées dans la même seconde peuvent être IDENTIQUES

**Constat.** La garantie 2 (« une adresse de LECTURE signée NEUVE », l.786-788)
et l'étape 5 de l'essai sur la vraie base (« deux adresses signées
successives pour le même fichier : deux adresses différentes », l.1029-1031)
supposent qu'une nouvelle demande donne une nouvelle adresse. Le jeton d'une
adresse signée porte le chemin et des dates à la seconde ; signé de façon
déterministe, il est le même pour deux demandes dans la même seconde
(DÉDUIT). Or les pièces de `documents` sont rangées avec `cacheControl:
max-age=3600` (MESURÉ par la forme, les huit objets).

**Correction.** Espacer les deux demandes de l'étape 5 d'au moins 2 s (et le
noter), et ne pas écrire « neuve » comme une propriété qu'Opus garantit à la
seconde : la vraie garde reste la comparaison MD5 (garantie 1).

---

## Ce que cette critique n'a pas pu vérifier ici

- tout ce qui se passe sur l'iPhone : l'enregistrement de `RNShare` dans
  Opus Dev, la feuille elle-même, le nom reçu, ce que rend `success`, le
  temps d'un MD5 de 8 à 20 Mo sur le fil JavaScript, la réduction d'image
  par Mail, la recompression par WhatsApp et Messages, « Annoter » dans la
  feuille ;
- le statut HTTP d'un GET d'adresse SIGNÉE pour un objet absent : MESURÉ
  pour un téléchargement authentifié (400, `statusCode` 404), DÉDUIT pour
  l'adresse signée (même chemin de code du stockage) — d'où la mesure
  demandée en G1 ;
- l'égalité eTag = MD5 au-dessus de quelques centaines de ko (M5) ;
- la terminaison d'Opus par iOS en arrière-plan et les fichiers `tmp/` (M6).
