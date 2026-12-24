# 2c-4a — la sonde du partage : passation du second constructeur (22/12/2026)

Branche `claude/vibrant-heisenberg-gfibrv`. Le premier constructeur a fait les
étapes 1 à 3 (`passation-1.md`, même dossier) ; celle-ci couvre les étapes 4
à 6. Aucune migration, aucun paquet nouveau, aucun module natif nouveau :
`react-native-share` 12.3.1 est dans Opus Dev depuis la reconstruction du
26/11 (`git diff 3ed50ac HEAD -- package.json package-lock.json app.json
app.config.js` est vide). Sur le PC du propriétaire : `git pull`, puis
`npx expo start -c` — PAS de `npm ci` (aucun paquet n'a changé), PAS de
reconstruction.

## Les commits

| commit | étape | ce qu'il fait |
|---|---|---|
| `7add9b5` | 4/6 | `src/lib/essai-du-partage.js` (la sonde), 45 textes de plus dans `TEXTES_D_OPUS_DEV` (`empreintes-apercu.js`) et dans `ORACLE_OPUS_DEV` (`verifier-apercu`), `BtnOutline` accepte `disabled` (`ui.js`), la vérification 4a.10 (`verifier-devis`) |
| `f2f3849` | 5/6 | « Mes devis » charge la sonde (Opus Dev, essai, iPhone) ; `effacerLesEnvois()` à la sortie de « Mes devis », dans la déconnexion, au montage d'OpusApp et en tête de `start()` (avec `devis-ouverts/`, jamais `devis-valides/`) ; F.7 mise à jour et 4a.11 (`verifier-devis`) ; deux marques dans `lire-exports` |
| — | 6/6 | aucun commit : la vérification d'ensemble n'a rien changé |

**Deux nombres faux dans le message de `7add9b5`** (poussé, il ne se récrit
pas) : « 49 textes » — ce sont **45** textes de plus ; « 19 scénarios » —
4a.10 en joue **21**. Le message de `f2f3849` le dit.

GitHub : « Vérifier » vert sur `7add9b5` et sur `f2f3849`, les deux jobs
(relevé par `gh api`).

## Ce qui est construit

- **`src/lib/essai-du-partage.js`** — Opus Dev seulement. Deux lignes d'état
  (« Partage dans l’application : oui/non… », « Paquet chargé : oui/non… ») ;
  six essais, A à F, un seul à la fois (un VERROU, et « Essai X en cours… »
  avec une aide si la feuille ne rend jamais la main) ; des fichiers
  INVENTÉS, aux noms « Essai du partage Opus - … » (jamais « DEV-2026-… »,
  T26), dans `devis-envois/<jeton>/` :
  - A : le PDF témoin et le logo de démonstration (chargés par
    `__DEV__ ? require(…) : null`) ;
  - B : la même chose, avec un objet et un message ;
  - C : le second nom accentué (« inventé »), et la phrase qui demande de
    toucher « ‹ » aussitôt après ;
  - D : le PDF témoin et UNE photo de la Photothèque, copiée telle quelle
    (`preferredAssetRepresentationMode: 'current'`, `quality: 1`, sans
    retouche : un HEIC reste un HEIC) ;
  - E : plusieurs photos, et une ligne si le tout fait moins de 20 Mo ;
  - F : trois téléchargements par `telecharger` — une image de
    `assets/demo/` servie par le serveur de développement, une adresse
    inconnue du même serveur, puis, au second appui, la même image en mode
    avion ; chaque refus recopié brut (code, message, raison).
  La ligne du résultat est BRUTE : « success true/false · activité … »,
  ou la promesse rejetée (code et message), ou ce qui a empêché l'essai ;
  puis « Fichiers encore là : oui/non », RELU au moment de l'affichage, et le
  poids envoyé. La règle d'effacement (T13) : rien à la résolution de la
  feuille ; effacé au début de l'essai suivant et à la sortie de « Mes
  devis ». Le résultat survit à la sortie de « Mes devis » (il vit au niveau
  du module), le verrou non (quitter « Mes devis » le libère, et le résultat
  dit alors que la feuille n'avait pas rendu la main). L'écran est écrit en
  `React.createElement` (sans JSX) pour que `node` fasse tourner son vrai
  code.
- **« Mes devis »** (`DevisScreen.js`) : sous les exemples, la sonde, et
  seulement sous `__DEV__ && STATUT === 'essai' && Platform.OS === 'ios'` ;
  les six boutons grisés pendant un essai.
- **`OpusApp.js`** : `effacerLesEnvois()` à la sortie de « Mes devis » (un
  effet sur `[screen]`), dans `deconnexion` (juste après
  `effacerLesDocumentsOuverts()`), et `purgerLesFichiersPrepares()` (les
  envois ET `devis-ouverts/`, jamais `devis-valides/`) au montage d'OpusApp
  et en première instruction de `start()` (T23).
- **Les contrôles** : 4a.10 (le vrai code de la sonde, exécuté avec ses
  doublures, 21 scénarios), 4a.11 (lue dans l'arbre : la sortie de « Mes
  devis », la déconnexion, la purge, la condition et le ternaire de « Mes
  devis », la sonde rendue une fois, aucun autre chargeur sous aucune forme
  d'import), F.7 ; H.2 (les 45 textes nouveaux sont dans
  `TEXTES_D_OPUS_DEV`, que H.2 refuse dans un fichier publié) ; `lire-exports`
  (la marque de la sonde, « /essai-du-partage-opus/adresse-inconnue.jpg », et
  celle du paquet du partage, « To share to Instagram Stories you need to
  provide appId », prises dans une CHAÎNE du code : absentes des `.hbc` iOS et
  Android publiés, présentes dans le paquet de développement).

## Ce qui est vérifié

- `npm run verifier` : 60 sur 60, code 0, sur l'arbre de `7add9b5` (dans le
  dépôt et dans un clone) et sur celui de `f2f3849` (135,6 s) ; GitHub vert
  sur les deux (143,0 s sur `f2f3849`).
- Le linter : 32 alertes, le cliquet (aucune nouvelle).
- `verifier-devis` : 869 vérifications vertes sur `f2f3849`.
- Les quatre exports comme le job GitHub (`TMPDIR=/dev/shm/tmp-exp`,
  `--clear`, le vrai `node_modules`), un « Exported » et zéro « Import
  stack » chacun, puis `node scripts/lire-exports.mjs --dans …` : code 0,
  66 vérifications vertes.
- Le poids du `.hbc` iOS publié : **8 084 939 octets** dans le dépôt,
  **8 084 926** sur GitHub (`f2f3849`), soit **142 807 sous l'alarme** de
  8 227 733 (153 514 sur `3ed50ac`).
- Les marques, comptées à la main : 0 dans les `.hbc` iOS et Android
  publiés, 1 chacune dans le paquet de développement, aucun `asyncRequire`.
  La contre-épreuve, MESURÉE dans un clone : `partage-devis.js` et
  `essai-du-partage.js` importés en haut d'`App.js`, le `.hbc` iOS publié
  porte les deux marques (1 fois chacune) — la recherche n'est pas aveugle.
- Le navigateur, en démonstration (Playwright, port 8193, `npx expo start
  --web -c`, arrêté par son numéro de groupe) : l'accueil en 12 s, le
  compte pro, « Mes devis » s'ouvre, ses 7 exemples sont là, **rien de la
  sonde ne s'affiche** (aucun bouton « Essai … », aucun texte de la sonde),
  quitter puis rouvrir « Mes devis » ne casse rien, **0 erreur de console,
  0 erreur de page**.
- Les bancs de sabotages, dans des `git clone` sous `/dev/shm` :
  - étape 4 : 24 sabotages ; 22 refusés par la vérification visée, S24
    aussi (le banc tronquait la ligne), S12 (une réponse tardive qui
    remplaçait le résultat le plus récent) vert, fermé dans 4a.10 puis
    rejoué et refusé ;
  - étape 5 : 14 sabotages ; 13 refusés par la vérification visée ; T9 (un
    import NU de la sonde dans `App.js`) n'était refusé que par « au
    démarrage » de `verifier-imports` : 4a.11 voit désormais l'import nu,
    rejoué et refusé par elle.

## Ce qui n'est PAS vérifié

- **Rien sur l'iPhone** : la feuille de partage elle-même, `react-native-share`
  sous Hermes (jamais appelé jusqu'ici), ce qu'il rend (success, activité,
  les codes d'erreur), la Photothèque (le chemin rapide qui garde le HEIC),
  `File.copy`, `File.downloadFileAsync` (et sa forme d'erreur en mode
  avion), l'effacement RÉEL des fichiers, le comportement en arrière-plan.
  C'est le but de la sonde : ce sont les douze questions ci-dessous.
- L'écran de la sonde n'a tourné que sous `node`, avec des doublures
  (4a.10, scénario « l'écran ») : il ne s'affiche jamais au navigateur
  (`Platform.OS` vaut `web`). Sa mise en page, ses boutons au pouce et
  VoiceOver ne sont vus nulle part.
- L'adresse de l'image servie (essai F) : DÉDUITE d'`Image.resolveAssetSource`
  dans Opus Dev, pas vue.
- Le paquet de développement du NAVIGATEUR (`dev=true`) contient le module
  de la sonde (6 mentions, ses commentaires gardés) : chargé, jamais
  exécuté (le `require` est sous `Platform.OS === 'ios'`). Le paquet web
  PUBLIÉ, lui, ne le contient pas (lire-exports).
- Android : exporté seulement ; la sonde n'y existe pas.
- Les neutralisations (un défaut posé ET la vérification qui le garde
  retirée) n'ont pas été jouées.
- La documentation du projet (`CLAUDE.md`, `docs/A-FAIRE.md`,
  `docs/PLAN-DEVIS.md`) n'est pas mise à jour : ce n'était pas dans la
  tâche. Les deux fichiers d'un autre agent (`docs/travail-2c-4/LISEZ-MOI.md`
  modifié, `docs/travail-2c-4/6-cahier-v3.md` non suivi) n'ont pas été
  touchés ni ajoutés.

## Les douze questions pour l'iPhone (cahier 2c-4 v2 §6.11.1, adaptées)

À poser au propriétaire telles quelles. Avant : sur le PC, dans
`C:\dev\opus`, `git pull` puis `npx expo start -c` ; ouvrir **Opus Dev**
(l'icône noire « DEV »), le même Wi-Fi que le PC, se connecter à son compte,
puis Profil → « Mes devis ». Tout en bas des exemples : « Essais du partage
(Opus Dev seulement) ». Ces essais n'envoient que des fichiers INVENTÉS
(un PDF et une image d'essai), jamais un devis ni un client, et n'écrivent
rien dans la base. Pour les essais D et E, choisissez des photos à vous qui
ne montrent rien de privé (un paysage, un mur) — jamais le document d'un
client. Envoyez toujours à VOUS-MÊME.

1. Dans « Mes devis », sous les exemples : lisez-vous « Partage dans
   l’application : oui » et « Paquet chargé : oui » ? Si une ligne dit
   « non », recopiez-la en entier.
2. Touchez « Essai A : deux fichiers inventés ». La feuille de partage
   d'iPhone s'ouvre-t-elle ? Quelles actions propose-t-elle ? Recopiez la
   liste, celle du bas aussi (faites défiler). « Enregistrer l’image » et
   « Attribuer à un contact » sont-ils absents ? « Imprimer » et « Annoter »
   (ou « Balisage ») sont-ils là ?
3. Toujours « Essai A », choisissez Mail et envoyez à VOTRE adresse : les
   deux fichiers arrivent-ils ? Sous quels noms, sur votre PC et sur
   l'iPhone ? (Ils devraient s'appeler « Essai du partage Opus - fichier
   invente 1.pdf » et « … 2.png ».)
4. Recommencez « Essai A » avec Messages (à vous-même), puis WhatsApp (si
   vous l'avez), puis AirDrop, « Enregistrer dans Fichiers », « Imprimer »
   et « Copier » : après CHACUN, recopiez la ligne du résultat qui apparaît
   sous les boutons (elle commence par « Essai A : success … »), et la ligne
   « Fichiers encore là … ».
5. Recopiez aussi la ligne du résultat après : « Essai A », Mail ouvert puis
   annulé sans envoyer ; et « Essai A », la feuille fermée sans rien choisir.
6. Touchez « Essai B : avec un objet et un message ». Par Mail : voyez-vous
   l'objet « Essai du partage Opus : un objet inventé » et le message ? Par
   Messages, puis par WhatsApp : les deux fichiers sont-ils toujours là, ou
   seulement le texte ?
7. Touchez « Essai C : un nom accentué, puis « ‹ » aussitôt ». Envoyez par
   Mail, et JUSTE après, touchez la flèche « ‹ » en haut à gauche de « Mes
   devis » (quitter « Mes devis » efface les fichiers). Refaites-le avec
   Messages, puis avec WhatsApp. Un envoi est-il arrivé SANS pièce jointe ?
   Le nom accentué (« fichier inventé 2.png ») arrive-t-il intact sur votre
   PC ?
8. Touchez « Essai D : une de vos photos », choisissez UNE photo, puis Mail.
   Mail propose-t-il de réduire l'image (« Petite », « Moyenne »…) ? Envoyez
   en « Taille réelle » : le poids reçu égale-t-il le « poids envoyé »
   affiché par la ligne du résultat ?
9. Touchez « Essai E : plusieurs photos, plus de 20 Mo », choisissez
   plusieurs photos (si la ligne dit « Moins de 20 Mo en tout », recommencez
   avec plus de photos), puis Mail. Mail propose-t-il « Mail Drop » ou un
   lien ?
10. Touchez « Essai F : trois téléchargements » (Wi-Fi allumé, le PC qui
    tourne) : recopiez les lignes « Téléchargement 1 », « Téléchargement 2 »
    et « Adresse de l’image ». Puis passez l'iPhone en mode avion, touchez de
    nouveau « Essai F », recopiez la ligne « Téléchargement 3 », et quittez
    le mode avion. (En mode avion, une bande « Disconnected » ou un message
    des outils de développement peut apparaître : ce n'est pas Opus.)
11. Touchez « Essai D », choisissez une photo ; quand la feuille de partage
    est ouverte, revenez à l'écran d'accueil de l'iPhone pendant 30
    secondes, puis rouvrez Opus Dev : que disent les lignes sous les boutons
    (« Essai D en cours… » ? une ligne de résultat ?) Fermez ensuite la
    feuille, et recopiez la ligne.
12. Quittez « Mes devis » (la flèche « ‹ »), puis rouvrez-le (Profil →
    « Mes devis ») SANS toucher à un essai : la ligne du dernier résultat
    dit-elle « Fichiers encore là : non » ? Puis touchez « Essai A » : la
    nouvelle ligne dit-elle « Fichiers encore là : oui » une fois la feuille
    fermée ?

Rappel pour qui lira les réponses : « success true » veut dire qu'une action
s'est TERMINÉE (« Copier » et « Enregistrer dans Fichiers » comptent aussi),
jamais « envoyé » ni « reçu » ; iOS ne dit ni le destinataire ni l'arrivée.
