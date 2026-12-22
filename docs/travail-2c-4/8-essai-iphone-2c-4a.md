# 2c-4a — l'essai de la sonde sur l'iPhone du propriétaire (22/12/2026)

Dans Opus Dev, après `git pull` (jusqu'à `dd75eb3`) et `npx expo start -c`,
par le propriétaire. Ses réponses, mot pour mot, aux treize questions
(passation-2 et passation-3 du dossier de travail de la session) :

> « 1 oui / 2 oui / 3 oui il arive est il y a ecris essai du partage opus
> fichier inventer / 4 oui / 5 oui / 6 oui / 7 le fichier c ne souvre pas /
> 8 oui / 9 oui / 10 oui / 11 essaie d succes false activite ( aucune
> activité rendue ) fichier encore la : oui poid envoyé 3030183 octet en 2
> fichier / 12 oui / 13 je t'envois la photo »

Puis, à la question « y avait-il « Annoter » (ou « Balisage ») dans la
liste ? » : « Annoter ».

## Ce que ces réponses établissent

- **`react-native-share` tourne dans Opus Dev** (question 1) : le module
  natif est dans l'application, le paquet se charge sous Hermes, et la
  feuille de partage s'ouvre avec plusieurs fichiers (2). C'était le premier
  risque de 2c-4 : il est levé.
- **Les fichiers arrivent par Mail sous le nom qu'ils ont sur le disque**
  (3) : « Essai du partage Opus - fichier invente… ».
- **« Annoter » est dans la feuille** : c'est la condition prévue par T6 du
  cahier pour exclure `com.apple.UIKit.activity.MarkupAsPDF` en 2c-4b.
- **Messages et WhatsApp gardent les fichiers quand un objet et un message
  les accompagnent** (6 : « oui ») : la réponse Q5 = A (un message simple)
  tient.
- **Une photo de la Photothèque part** (8, 9), et Mail propose bien ses
  choix de taille (8 : « oui ») ; plusieurs photos de plus de 20 Mo aussi
  (9 : « oui »).
- **Question 11** : après 30 secondes sur l'écran d'accueil, la ligne dit
  « success false, aucune activité rendue », fichiers encore là, 3 030 183
  octets en 2 fichiers : la feuille s'est terminée sans activité.
- **Question 12** : quitter puis rouvrir « Mes devis » efface les fichiers
  préparés.

## Ce qui restait à éclaircir

- **Question 7, éclaircie par une capture (17 h 39)** : « Essai C : la
  feuille ne s’est pas ouverte — un fichier attendu manquait dans le dossier
  de l’envoi » ; « Fichiers encore là : non · poids envoyé : 40211 octets, en
  2 fichier(s) ». Le seul écart avec l'essai A est le nom ACCENTUÉ
  (« fichier inventé 2.png ») : `urlsPourLaFeuille` n'a pas retrouvé ce nom
  parmi ceux que relit `nomsDans`. La cause la plus probable (DÉDUIT, pas
  mesuré) : iOS rend les noms d'un dossier sous leur forme DÉCOMPOSÉE (le é
  écrit e + accent, NFD) — `contentsOfDirectory(at:)` rend des URL, et
  `File.name` est `basename(decodeURIComponent(…))` (LU
  `node_modules/expo-file-system/ios/FileSystemDirectory.swift:68`,
  `src/File.ts:172-174`, `src/pathUtilities/index.ts:95-101`) ; MESURÉ sous
  node : la forme décomposée n'est pas égale au nom attendu (46 caractères
  contre 45). **Conséquence pour 2c-4b** : T10 du cahier (des noms en
  ASCII, avec le numéro du devis) n'est pas un confort, c'est ce qui fait
  marcher la comparaison ; un nom accentué n'ouvrirait jamais la feuille.
  Et la règle d'effacement T13 (quitter juste après l'envoi) n'a donc PAS
  été jouée par cet essai.
- **Questions 10 (suite) et 13, répondues par deux captures (17 h 41 et
  17 h 44)** : voir la section suivante.

## Les questions 10 et 13 — ce que l'iPhone a MESURÉ

**Un téléchargement en mode avion** (« Téléchargement 3 ») : « refusé — code
ERR_UNABLE_TO_DOWNLOAD · message UnableToDownloadException: Unable to
download a file: La connexion Internet semble interrompue. (at
ExpoFileSystem/FileSystemDownload.swift:296) · raison (non fournie) ».
C'est la forme RÉELLE d'une coupure sur un iPhone réglé en français : le
code ne distingue pas une coupure d'un refus HTTP, et le message est
traduit par iOS. T20 du cahier (ne jamais classer un téléchargement échoué
par son texte ; relire la LISTE pour savoir si l'objet est absent) est
donc confirmé sur l'appareil.

**Un téléchargement en cours quand Opus passe en arrière-plan**
(« Téléchargement 4 », le paquet de développement d'environ 17,5 Mo servi
par le PC) : « 1 téléchargement(s) en 72746 ms » ; « États d’Opus pendant
ce temps : inactive à +6008 ms, background à +6762 ms » ; « Celui qui était
en cours quand Opus a quitté l’écran : commencé à +2 ms, fini à +72746 ms —
refusé — code ERR_UNABLE_TO_DOWNLOAD · message UnableToDownloadException:
Unable to download a file: La requête a expiré. (at
ExpoFileSystem/FileSystemDownload.swift:296) ». Autrement dit : en
arrière-plan, le téléchargement s'est arrêté, ne s'est pas repris au retour
du propriétaire dans Opus Dev, et a fini en « La requête a expiré » plus
d'une minute après. Aucun état « active » n'est noté : le retour n'a pas
été reçu par le JavaScript avant la fin de la boucle (la cause n'est pas
établie). **Conséquence pour 2c-4b** : T21 du cahier (si Opus passe en
arrière-plan pendant la préparation, elle s'arrête et le dit, plutôt que de
tenir le verrou du devis pendant une minute) est confirmé sur l'appareil.

## Ce que la photo de la question 10 a montré, et ce qu'on en a MESURÉ

« Téléchargement 1, une image servie par votre ordinateur : téléchargé,
60 383 octets » ; « Téléchargement 2, une adresse inconnue du même serveur :
téléchargé, 1 252 octets ».

Le second n'est PAS une erreur, et ce n'est pas un défaut d'Expo : MESURÉ le
22/12 sur un serveur `npx expo start` du conteneur, le serveur de
développement répond **HTTP 200 et la page HTML de l'application web
(1 252 octets, `text/html`)** à une adresse inconnue, quand la requête ne
porte pas l'en-tête `expo-platform: ios` ; avec cet en-tête, il répond 404
(181 octets). Et `File.downloadFileAsync` rejette bien tout statut hors de
200-299, dans ses deux chemins (LU
`node_modules/expo-file-system/ios/FileSystemDownload.swift`, la fermeture
de `URLSession.shared` et `DownloadDelegate.didFinishDownloadingTo`).

Deux conséquences :

1. l'essai F n'a donc **pas mesuré la forme d'un refus HTTP** sur
   l'iPhone : elle reste LUE (« response has status N ») ;
2. **une réponse d'erreur peut arriver comme un fichier** quand un serveur
   répond 200 avec autre chose que le fichier : la comparaison de la taille
   et de l'empreinte de chaque fichier à ce qui est rangé (T11 du cahier)
   n'est pas une précaution de trop, c'est la seule garde de ce cas.

## L'essai C corrigé (22/12)

Le commit « 2c-4a : l'essai C de la sonde sous des noms en ASCII » (celui
qui ajoute ce paragraphe) garde le but de l'essai C — envoyer par Mail,
Messages, WhatsApp, puis toucher « ‹ » aussitôt, pour jouer la règle
d'effacement de T13 — et change seulement ses noms : ses deux fichiers
s'appellent désormais « Essai du partage Opus - effacement 1.pdf » et
« Essai du partage Opus - effacement 2.png » (ASCII, distincts de ceux de
A et B : un envoi de C se reconnaît à l'arrivée). Le bouton dit « Essai C :
envoyer, puis « ‹ » aussitôt » ; la ligne qui suit l'envoi (« touchez
maintenant « ‹ » ») ne change pas. **Aucun essai accentué n'est gardé** :
qu'un nom accentué empêche la feuille de s'ouvrir est acquis (plus haut).
Changés avec lui : `TEXTES_D_OPUS_DEV` (`essaiC`, `nomPdfEffacement` et
`nomPngEffacement` à la place de `nomPngAccentue`), l'oracle H.2 de
`verifier-apercu`, et les scénarios de 4a.10 de `verifier-devis`, qui
gagne une vérification : AUCUN nom non ASCII parmi les fichiers que la
sonde écrit, copie ou télécharge, ni parmi ceux qu'une feuille attend, dans
tous ses scénarios — les doublures rendent les noms tels qu'écrits, et le
scénario C passait au vert sur un nom accentué. Éprouvée dans un clone :
un nom accentué glissé dans un texte ET son oracle (C, une photo, un
téléchargement long) est refusé par elle seule, et la retirer de la
collecte la rend rouge (elle n'est pas aveugle). Le commentaire
d'`estUnNomDeFichierPrepare` (`envoi-devis.js`, « la sonde mesure ce que
les applications font d'un nom accentué ») n'est pas touché : c'est 2c-4b,
avec T10, qui en décidera. **L'essai C reste à rejouer sur l'iPhone**,
après `git pull` et `npx expo start -c`.

## L'essai C rejoué (22/12/2026, après `17380cf`)

Sa réponse, mot pour mot : « par email jai que effacement 1 est par message
jai effacement un est effacement deux ».

- **Par Mail, en quittant « Mes devis » juste après l'envoi, seul le PDF
  (« effacement 1 ») est arrivé : l'image (« effacement 2.png ») manque.**
  Dans l'essai A (question 3), SANS quitter « Mes devis », les deux fichiers
  étaient arrivés par Mail. La seule différence est l'effacement des fichiers
  préparés à la sortie de « Mes devis » : Mail lit donc au moins l'image
  APRÈS que la feuille a rendu la main (DÉDUIT ; probablement pour proposer
  ses tailles d'image au moment d'envoyer — non établi).
- ~~Par Messages, les deux fichiers sont arrivés.~~ **Corrigé par lui juste
  après** : « non escuse je te dit des betise cest tous les deux effacement 1
  je me suis tromper ». Compris ainsi (et redit au propriétaire) : **par
  Mail ET par Messages, seul le PDF (« effacement 1 ») est arrivé** ; l'image
  manque dans les deux. Dans l'essai A (questions 3 et 4), sans quitter
  « Mes devis », les deux fichiers étaient arrivés par Mail comme par
  Messages.
- WhatsApp : pas de réponse.

**Ce que ça change, et c'est le cas prévu par le cahier** (§3.1 : « si elle
montre qu'un effacement fait partir un message sans pièce même avec la règle
de T13 : 2c-4b s'arrête sur ce point, et la règle est revue avec lui ») :
la règle T13 du cahier v3 efface les fichiers préparés au démontage de la
fiche et à l'ouverture d'une autre fiche. Un artisan qui envoie par Mail puis
quitte la fiche aussitôt enverrait un message SANS l'attestation, si
l'attestation est une photo (le cas du seul signe de qualité de la vraie
base, un JPEG). La règle doit être revue AVANT 2c-4b, avec le propriétaire.
