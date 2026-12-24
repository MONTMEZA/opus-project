# 2c-4a (la sonde du partage) — relecture unique, angles CODE et TÉLÉPHONE, SÉCURITÉ et DONNÉES

22/12/2026. Diff relu : `git diff 78a9cf1..HEAD` (5 commits, `b1f8bd0` à
`f2f3849`), les deux passations (`construction-2c-4a/passation-1.md`,
`passation-2.md`), le cahier v2 §3.1, §4.2, §4.6, §4.8, §6.1, §6.11.1, §9.2,
T13, T23. Règle « Accélérer » : une seule relecture. Rien n'a été écrit dans
le dépôt ; aucune écriture ni lecture de contenu sur la vraie base.

Les mesures sont dans `epreuve-2c-4a/mesures/` :
`metro-require.mjs` (le VRAI polyfill `require` de Metro du dépôt),
`sonde-simu.mjs` (le VRAI code de `essai-du-partage.js`, exécuté avec des
doublures, comme `moduleExecute` de 4a.10), `verifier-head.log`,
`verifier-adresse.log`.

## Verdict

**Aucun constat grave.** Opus Dev démarre (rien de nouveau ne peut planter
au démarrage), rien de la sonde ni de `react-native-share` n'est dans les
paquets publiés (MESURÉ par GitHub), aucun effacement ne sort de
`devis-envois/` hors de ce que T23 veut (`devis-ouverts/`), aucune photo ne
part sans avoir été choisie.

**Trois moyens**, dont **deux à corriger AVANT l'essai sur l'iPhone** parce
qu'ils peuvent rendre une manche de l'essai inconclusive ou fausse (CODE-1,
TEL-1 ; deux à dix lignes chacun) ; le troisième est un écart de mesure avec
le cahier (MES-1). Le reste est mineur.

`npm run verifier` sur HEAD (`f2f3849`) : 59 sur 60, le soixantième
`verifier-adresse` « N'A PAS PU SE LANCER » (la vraie Base Adresse, par le
réseau) ; relancé seul : code 0, « Tout est bon. » GitHub : les deux jobs
verts sur `f2f3849`.

---

## Les constats qui tiennent

### CODE-1 (moyen) — un paquet qui LÈVE en se chargeant n'est pas attrapé : écran rouge sur « Mes devis », et la ligne « Paquet chargé » ment

**Ce que le code promet** (`src/lib/partage-devis.js:25-36`, et le cahier
§3.1, M7) : le `require('react-native-share')` est dans un `try` ; si le
paquet lève, `erreurDuPaquet()` rend l'erreur brute et la sonde affiche
« Paquet chargé : non — % ».

**Ce que fait Metro.** Le `try` n'attrape qu'un paquet ABSENT (dépendance
facultative : `metroRequire(null)` lève AVANT tout, LU
`node_modules/metro-runtime/src/polyfills/require.js:62-67`). Pour un paquet
PRÉSENT dont la fabrique lève, un `require` fait APRÈS le chargement initial
(ici : au RENDU de « Mes devis », `lignesDEtat` → `paquetCharge()`,
`essai-du-partage.js:337-342`) passe par `guardedLoadModule`
(`require.js:177-191`) : l'erreur va à `ErrorUtils.reportFatalError`, et le
`require` RENVOIE `undefined` sans lever.

**MESURÉ** (`mesures/metro-require.mjs`, le vrai polyfill, la forme exacte de
`moduleDePartage`) :

```
paquet = null · erreurDuPaquet() = null · reportFatalError appelée : ["paquet qui lève à son chargement"]
```

Puis, avec le vrai code de la sonde (`mesures/sonde-simu.mjs`, cas P :
module natif présent, `paquetCharge()` faux, `erreurDuPaquet()` nul) :

```
["Partage dans l’application : oui","Paquet chargé : non — le paquet s’est chargé, mais sans sa fonction « open »"]
```

Donc, dans ce cas : un écran rouge d'erreur fatale du mode développement à
la première ouverture de « Mes devis » de la séance, PUIS une ligne fausse
(« le paquet s'est chargé ») — le cas même que M7 voulait rendre lisible. Et
le contrôle **fige** cette ligne comme juste : `scripts/verifier-devis.mjs:22643`
(`{ partage: true, charge: false, erreurPaquet: null } → paquetSansOpen`).

Variante, même famille (LU, pas mesuré) : `requireOptionalNativeModule`
(`node_modules/expo-modules-core/src/requireNativeModule.ts:36-47`) appelle
`createTurboModuleToExpoProxy`, qui appelle `turboModule.getConstants()`
(`TurboModuleToExpoModuleProxy.native.ts:15-19`) DANS son `try` : s'il lève,
elle rend `null` (avec un avertissement jaune), et la PREMIÈRE ligne dit
« le module natif du partage manque à cette application (il faut
reconstruire Opus Dev) » — or le cahier §3.1 dit : « Si la sonde dit « pas
dans l'application » … 2c-4b s'arrête ; un cahier du plan B est écrit. »

**Contradiction essayée.** (1) « Le `require` dans un `try` est la forme
éprouvée de `devis-pdf.js` » → éprouvée pour un paquet ABSENT du PC, jamais
pour un paquet présent qui lève (CLAUDE.md, 2c-1, ne mesure que l'absence).
(2) « `inGuard` est vrai au rendu » → non : il ne l'est que pendant un `__r`
(`require.js:178-188`) ; un rendu déclenché par un appui ou un état n'est
dans aucun. (3) « Le paquet ne lève pas si le module natif est là » → il
appelle `NativeRNShare.getConstants()` dix-huit fois à son chargement (LU
`node_modules/react-native-share/src/index.tsx:24-43`), implémenté côté
natif (`RNShare.mm:108`) : le cas est CONDITIONNEL, d'où « moyen » et pas
« grave » — la vérité reste à l'écran (l'écran rouge en dit le message) et
Opus Dev continue une fois l'écran fermé. Le constat tient.

**Correction proposée** (avant l'essai sur l'iPhone) : dans
`moduleDePartage`, un `require` qui rend `undefined` (et non un objet sans
`open`) est un chargement qui a LEVÉ sous la garde de Metro : poser un
repère et un texte à part (« le paquet a levé en se chargeant : voyez
l'écran rouge d'Opus Dev ») ; ne plus dire « s'est chargé » ; adoucir la
première ligne (« absent, ou illisible : voyez les avertissements ») ;
corriger le commentaire de `partage-devis.js:25-36` (le `try` n'attrape QUE
l'absence) ; changer 4a.10 (`verifier-devis.mjs:22643`) EN LE DISANT.

### TEL-1 (moyen, DÉDUIT) — essais D et E : la feuille est demandée pendant que le sélecteur de photos se ferme, et peut ne jamais s'afficher

**LU.** `expo-image-picker` 57.0.22 appelle `handlePickedMedia` AVANT
`picker.dismiss(animated: true)` (`ios/ImagePickerHandler.swift:66-74`), et
la promesse se tient quand les fichiers sont copiés, dans une tâche
asynchrone indépendante de l'animation (`ios/MediaHandler.swift:124-180`,
le chemin rapide `loadFileRepresentation` + `copyItem`). La sonde enchaîne
SANS attendre : copie (`essai-du-partage.js:229-233`), puis `ouvrirLaFeuille`
→ `Share.open` → `[controller presentViewController:…]`
(`RNShare.mm:403`), où `controller = RCTPresentedViewController()` saute un
contrôleur en cours de fermeture (`node_modules/react-native/React/Base/RCTUtils.mm:670-675`)
et rend la racine — qui, elle, PRÉSENTE ENCORE le sélecteur jusqu'à la fin
de l'animation. UIKit refuse alors la présentation sans erreur (« already
presenting », DÉDUIT : le comportement d'UIKit ne se lit pas ici) : la
complétion ne vient jamais, `ouvrirLaFeuille` ne rend jamais la main.

**Conséquence sur l'essai.** Pour une photo stockée sur l'iPhone (copie de
quelques dizaines à quelques centaines de millisecondes), la course contre
une animation d'environ 0,3 s est plausible : « Essai D en cours… » reste,
le propriétaire quitte « Mes devis », et la ligne dit « vous avez quitté
« Mes devis » avant que la feuille de partage rende la main » — elle ne
s'est même pas ouverte. Les questions 8, 9 et 11 deviennent sans réponse,
et l'échec serait mis au compte de `react-native-share`.

**Contradiction essayée.** « RN saute le contrôleur qui se ferme » → oui,
mais il présente alors sur un contrôleur qui présente encore (lu ci-dessus).
« Une photo iCloud se télécharge en plusieurs secondes » → vrai, et alors la
course est gagnée : le défaut est INTERMITTENT selon la photo, ce qui est
pire pour une sonde. L'essai A (aucun sélecteur avant) n'est pas touché. Le
constat tient, DÉDUIT.

**Correction proposée** (avant l'essai) : attendre que le sélecteur soit
fermé avant `ouvrirLaFeuille` (une pause de 700 à 800 ms après le retour du
sélecteur, ou deux appuis : « Choisir les photos », puis « Ouvrir la
feuille ») ; et une ligne qui le dit si la feuille ne s'ouvre pas.

### MES-1 (moyen) — « l'arrière-plan pendant un téléchargement » n'est mesuré par aucun essai

Le cahier §3.1 compte parmi les buts : « ce qui se passe si Opus passe en
arrière-plan pendant un téléchargement » ; §9.2 : « si la sonde montre qu'un
téléchargement de premier plan survit 30 s en arrière-plan, la règle peut
s'assouplir » (la règle `refusArrierePlan` de T21). Or :

- l'essai F télécharge une image de 60 383 octets
  (`ls -la assets/demo/peinture-mur.jpg`) servie par l'ordinateur sur le
  Wi-Fi : fini en quelques millisecondes, on ne peut pas passer en
  arrière-plan PENDANT ;
- la question 11 se joue avec l'essai D (une photo, puis la feuille) — aucun
  téléchargement (`essai-du-partage.js:201-238`) ;
- la sonde ne branche aucun `AppState` ni `signal` d'arrière-plan sur
  `telecharger`.

**Contradiction essayée.** « La question 11 est celle du cahier §6.11.1 » →
oui : l'écart est entre §3.1/§9.2 et §6.11.1 du cahier lui-même, et la
construction a suivi §6.11.1. Il reste que 2c-4b décidera `refusArrierePlan`
sans mesure. Tient.

**Correction proposée** : un quatrième téléchargement LONG dans l'essai F
(par exemple le paquet de développement que sert le même serveur,
`/index.bundle?platform=ios&dev=true`, plusieurs Mo), pendant lequel le
propriétaire passe 30 s sur l'écran d'accueil, puis la ligne brute ; ou
écrire dans le cahier et dans la passation que cette mesure n'est pas faite.

### MES-2 (mineur) — la question 2 ne peut pas prouver que les actions retirées le sont

`envoi-devis.js:66-68` : « Les identifiants sont DÉDUITS de la documentation
d'Apple … la sonde les mesure (les actions vues dans la feuille). » Mais
AUCUN essai n'ouvre la feuille SANS exclusions : l'absence de « Enregistrer
l'image » ou d'« Attribuer à un contact » dans l'essai A (un PDF et un PNG)
peut venir d'iOS (ces actions dépendent des éléments partagés) aussi bien
que d'Opus. Sans contre-épreuve, la question 2 ne conclut rien sur les
identifiants. Mineur : ce sont les constantes connues d'Apple
(`UIActivityTypeSaveToCameraRoll`, `UIActivityTypeAssignToContact`), et elles
sont très probablement justes. Correction : corriger la phrase du
commentaire, ou ajouter dans Opus Dev une contre-épreuve (le même essai sans
`excludedActivityTypes`, ou l'essai E avec UNE seule photo).

### LIG-1 (mineur) — essai F : « Fichiers encore là : non » alors que le troisième fichier EST là, et « poids envoyé » pour un téléchargement

MESURÉ (`mesures/sonde-simu.mjs`, cas F2) : au second appui, l'essai efface
d'abord les fichiers du premier (`lancerUnEssai`, `effacerLesEnvois()`), puis
la ligne cherche les fichiers RÉUSSIS des deux appuis dans le NOUVEAU dossier
(`essai-du-partage.js:400-403`) :

```
F2 (t3 en échec) = … "Fichiers encore là : non · poids envoyé : 123456 octets, en 1 fichier(s)"
F2 (t3 réussi, mode avion oublié) = ["Fichiers encore là : non · poids envoyé : 246912 octets, en 2 fichier(s)"]
```

Le second cas dit « non » alors que le troisième fichier est sur le disque ;
et rien n'a été « envoyé ». La question 10 ne lit pas cette ligne : mineur.
Correction : pour F, une ligne par téléchargement, cherchée dans SON dossier,
et « poids téléchargé ».

### LIG-2 (mineur) — l'abandon d'un essai F parle d'une feuille qu'il n'ouvre pas ; un essai F abandonné écrase l'état du suivant

MESURÉ (cas FA) : quitter « Mes devis » pendant un téléchargement lent de
l'essai F donne « Essai F : vous avez quitté « Mes devis » avant que la
feuille de partage rende la main. » — F n'ouvre aucune feuille.

MESURÉ (cas FS) : un essai F abandonné qui finit APRÈS un nouvel essai F
écrit `ETAT.phaseF` sans regarder son jeton (`essai-du-partage.js:270`) : le
troisième téléchargement du nouvel essai s'affiche avec les deux premiers de
l'ANCIEN (« phaseF … après la fin du vieux = [111, …] · ligne 1 = …
téléchargé, 111 octets »). Il faut un ordinateur lent, une sortie et un
nouvel appui : mineur. Correction : un texte d'abandon par sorte d'essai ;
`phaseF` écrit seulement si `ETAT.dernierJeton === jeton`.

### Q-1 (mineur) — trois questions de la passation se lisent mal

- **Question 8** : « le poids reçu égale-t-il le « poids envoyé » affiché » —
  pour l'essai D, ce poids est la SOMME du PDF témoin (39 553 octets) et de la
  photo (`partager` → `poidsDe(dossier, attendus)`, attendus =
  `[nomPdf, photo]`, `essai-du-partage.js:173-175, 225-232`), en octets,
  alors que Mail montre la taille de CHAQUE pièce, arrondie. La réponse
  « non » ne voudrait rien dire. Correction : une ligne par fichier (la photo
  seule), et la question qui le dit.
- **Question 11** : « que disent les lignes sous les boutons » pendant que la
  feuille est ouverte — la feuille couvre le bas de l'écran, et la sonde est
  en bas d'un long en-tête (sous sept exemples) : ces lignes sont
  probablement cachées (DÉDUIT de la mise en page ; jamais vu). La seconde
  moitié (après fermeture) suffit ; le dire.
- **Question 4** : « Enregistrer dans Fichiers » laisse les deux fichiers
  inventés dans Fichiers (et iCloud Drive), « Copier » les met dans le
  presse-papiers (et le presse-papiers universel du Mac) : sans danger
  (inventés), mais à faire supprimer ensuite.

### DON-1 (mineur) — les photos d'origine des essais D et E RESTENT sur le téléphone, avec leur position

LU : le chemin rapide d'`expo-image-picker` copie l'ORIGINAL dans le cache de
l'application (`ios/MediaHandler.swift:135-143`, `generateUrl`, `:501-510` :
`Library/Caches/ImagePicker/<uuid>.<ext>` — ou `Library/Caches/` lui-même si
le chemin du cache finit par « / », par la priorité de `?:`), et rien dans
Opus ne l'efface jamais (`grep -rn "ImagePicker/\|cachesDirectory" src` : rien).
La sonde n'efface que SA copie dans `devis-envois/`. Les essais D et E
laissent donc les originaux (plusieurs Mo chacun, plus de 20 Mo pour E) dans
le cache, à la déconnexion, au passage à un autre compte, après une fermeture
par iOS — jusqu'à ce qu'iOS vide son cache. Et ce sont les ORIGINAUX :
`exif: false` empêche seulement de RENDRE l'EXIF au JavaScript
(`MediaHandler.swift:158-168`) ; le fichier envoyé garde sa position GPS. La
passation demande « des photos qui ne montrent rien de privé » sans dire que
la position part avec elles (à soi-même : sans danger).

Contradiction : « tous les sélecteurs d'Opus font déjà ainsi » → vrai
(`media.js:164-220`), d'où mineur ; mais ici ce sont des originaux en pleine
résolution, pas des images réduites. Correction : après la copie, effacer la
copie du sélecteur (`new File(photos[i].uri).delete()`, gardé à `Paths.cache`),
et une phrase dans la question (« la photo part avec sa position »).

### DON-2 (mineur ; à reprendre pour 2c-4b) — la purge de `start()` ne tourne pas qu'« au démarrage et à chaque connexion »

T23 et le commentaire d'`OpusApp.js:219-231` disent « `start()` (le démarrage
avec une session, et chaque connexion) ». `start()` est aussi appelée par
« Réessayer » de la bande hors ligne (`OpusApp.js:5194-5198`, montée sur TOUS
les écrans dès qu'un chargement a échoué), par le passage en compte pro
(`:2740`, `:2904`, `:5617`) et par la vérification du type en arrière-plan
(`:803`). Effets : (a) dès aujourd'hui, dans la VERSION PUBLIÉE aussi, un
document rouvert affiché par la fiche d'un devis validé (`devis-ouverts/`,
`FicheDevisValide.js:324-340`) est effacé sous l'afficheur si « Réessayer »
est touché (la `WebView` garde probablement ce qu'elle a chargé : DÉDUIT) ;
(b) en 2c-4b, les fichiers d'un volet `pret`/`fini` seraient effacés, et
« Rouvrir la feuille » tomberait sur « fichiers absents ». Pour 2c-4a, seuls
des fichiers inventés : mineur. Correction : dire vrai dans T23 et le
commentaire ; en 2c-4b, ne purger qu'à l'entrée d'un compte (ou si le compte
change).

### DON-3 (mineur) — l'état de la sonde survit à la déconnexion

`ETAT` vit au niveau du module (`essai-du-partage.js:135`) ; la déconnexion
remonte `OpusApp` (« Se déconnecter, c'est REPARTIR DE ZÉRO », CLAUDE.md)
mais pas les modules : le dernier résultat (activité, dossier, noms) et
`phaseF` passent au compte suivant. Données inventées, Opus Dev seulement :
mineur. Correction : une remise à zéro appelée par `deconnexion`, ou le dire.

### DON-4 (mineur) — un refus de préparation n'efface pas ce qu'il a préparé

T13 : « **un refus efface ce qu'il a préparé** ». Un échec au milieu des copies
de l'essai D ou E rend `{ genre: 'preparation' }` sans effacer le dossier
(`essai-du-partage.js:234-236`) : les photos déjà copiées restent jusqu'à
l'essai suivant ou la sortie de « Mes devis ». Mineur (effacées quand même).
Correction : `effacerLeDossier(dossier)` dans ce `catch`.

### SEC-1 (mineur, pour 2c-4b) — `telecharger` accepte `http://` pour toujours

`fichiers-envoi.js:131` accepte `https?://`, pour la sonde ; la fonction est
dans la version publiée et sera celle de 2c-4b. Les adresses signées de 2c-4b
sont en HTTPS, donc rien ne part en clair aujourd'hui. Correction (2c-4b) :
`http://` seulement sous `__DEV__`.

---

## Ce qui a été cherché et qui ne tient PAS (constats réfutés)

- **« La sonde dirait toujours « module natif manque » »** (soupçon : la
  version `.ts` de `createTurboModuleToExpoProxy` rend toujours `null`,
  `TurboModuleToExpoModuleProxy.ts:4-6`) → RÉFUTÉ : sur le téléphone c'est la
  variante `TurboModuleToExpoModuleProxy.native.ts:4-31`, qui construit le
  mandataire ; RNShare 12.3.1 a sa forme « nouvelle architecture »
  (`RNShare.mm:29`, `:437-439`).
- **« Opus Dev ne démarre plus »** → RÉFUTÉ : `fichiers-envoi.js` n'importe
  qu'`expo-file-system` (déjà chargé au démarrage par `devis-pdf.js:72`),
  `envoi-devis.js` et `identifiant.js` (purs) ; la purge du montage est dans
  un `useEffect`, chaque appel dans un `try` (`OpusApp.js:228-231`, `:784`).
  Au navigateur, la passation a mesuré l'accueil et « Mes devis » sans
  erreur.
- **« La sonde ou le paquet entrent dans la version publiée »** → RÉFUTÉ,
  MESURÉ par GitHub sur `f2f3849` (journal du job `verifier`, lignes 524-598) :
  la marque de la sonde absente des `.hbc` iOS et Android, « To share to
  Instagram Stories you need to provide appId » absente des deux, ni
  `react-native-share` ni la sonde dans les sources du navigateur ; présents
  dans le paquet de développement. `.hbc` iOS : 8 084 926 octets, 142 807 sous
  l'alarme.
- **« Un effacement touche autre chose que `devis-envois/` »** → RÉFUTÉ pour
  `effacerLesEnvois` (`fichiers-envoi.js:233-245` : les seules entrées de
  `Caches/devis-envois/`) et `effacerLeDossier` (forme exacte + même cache) ;
  la purge efface AUSSI `devis-ouverts/`, ce que T23 veut ; jamais
  `devis-valides/` (`OpusApp.js:228-231`). Un `%252e%252e` dans une adresse ne
  sort pas de `devis-envois/` (un seul décodage côté natif).
- **« Un téléchargement fini après l'effacement réécrit un fichier »** →
  RÉFUTÉ : le natif déplace le fichier vers sa destination
  (`FileSystemDownload.swift:269-276`), et le dossier effacé n'existe plus :
  `moveItem` échoue, rien n'est créé.
- **« Une photo part sans avoir été choisie »** → RÉFUTÉ : chaque essai efface
  d'abord tout (`lancerUnEssai`), prépare un dossier NEUF, et la feuille
  n'ouvre que si les noms du dossier sont EXACTEMENT les noms attendus
  (`urlsPourLaFeuille`, `envoi-devis.js:167-178`).
- **« Un verrou reste tenu »** → RÉFUTÉ : relâché à la fin de l'essai, et au
  démontage de la sonde (`quitterLEssai`) ; un double appui est refusé
  (`ETAT.enCours` posé avant le premier `await`). Une feuille qui ne rend
  jamais la main ne bloque que les six boutons, et l'aide le dit.
- **« La sonde est démontée par un rechargement de « Mes devis » »** → presque
  réfuté : seul un compte SANS devis passe par l'écran d'attente
  (`DevisScreen.js:173-180`), et `chargerDevis` ne part qu'aux retours d'un
  devis (`OpusApp.js:4442, 4578, 4677, 4696, 4705`), pas pendant un essai.
- **« Le nom accentué est en NFD »** → la source est en NFC (`od -c` : « t
  303 251 ») ; la façon dont iOS relit le nom est justement ce que l'essai C
  mesure. Pas un constat.
- Chaque texte lu par la sonde existe dans `TEXTES_D_OPUS_DEV` (45 sur 45,
  vérifié par un script).

## Ce que les douze questions permettent de conclure, et ce qu'elles ne permettent pas

| question | conclut | ne conclut pas |
|---|---|---|
| 1 | module natif et paquet, dans le cas normal | un paquet qui lève (CODE-1 : écran rouge, ligne fausse) |
| 2 | les actions proposées | que les identifiants exclus sont justes (MES-2) |
| 3 à 7 | noms, activités, objet/message, règle de T13 | — |
| 8 | la proposition de réduction de Mail | l'égalité des poids (Q-1) ; et peut-être rien si la feuille ne s'ouvre pas (TEL-1) |
| 9 | Mail Drop | idem TEL-1 |
| 10 | les formes d'erreur (404, hors ligne) | un délai dépassé ; l'arrière-plan pendant un téléchargement (MES-1) |
| 11 | ce que rend une feuille après 30 s d'arrière-plan | l'arrière-plan pendant un TÉLÉCHARGEMENT (MES-1) ; les lignes sont probablement sous la feuille (Q-1) ; TEL-1 |
| 12 | l'effacement à la sortie (CTL-21) | — |

## Ce que cette relecture n'a pas fait

Aucun banc de sabotages (la relecture cherche des défauts, elle ne remet pas
les contrôles à l'épreuve) ; rien sur l'iPhone ni dans Opus Dev ; pas de
serveur Expo ni de navigateur (la passation les a joués) ; TEL-1 et les
effets d'UIKit sont DÉDUITS, pas mesurés ; la variante `getConstants` de
CODE-1 est LUE, pas mesurée.
