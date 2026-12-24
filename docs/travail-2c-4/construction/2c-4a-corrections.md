# 2c-4a — les corrections du banc et de la relecture (22/12/2026)

Branche `claude/vibrant-heisenberg-gfibrv`, commit **`dd75eb3`** (poussé), sur
`97c7f1c`. Rapports corrigés : `banc.md` et `relecture.md` (même dossier).
Aucune migration, aucun paquet nouveau, aucune reconstruction : sur le PC,
`git pull` puis `npx expo start -c`. Rien n'a été écrit ni lu sur la vraie
base.

## Les constats moyens, vérifiés puis corrigés

| constat | vérifié d'abord | correction |
|---|---|---|
| **CODE-1** (relecture) | LU `metro-runtime/src/polyfills/require.js` (`guardedLoadModule`) ; MESURÉ sous `node` avec le vrai polyfill du dépôt (la mesure de la relecture, refaite DANS `verifier-devis`) : au rendu, `reportFatalError` une fois et le `require` rend `undefined` | `partage-devis.js` : `chargementAttrape = charge === undefined;` juste après le `require` (qui reste la PREMIÈRE instruction du bloc du `try`, la forme de `verifier-imports`) ; export `paquetAttrapeParMetro()` (et son jumeau web, `false`) ; le commentaire dit que le `try` n'attrape que l'absence. La sonde : `lignesDEtat` dit « Paquet chargé : non — le paquet a levé en se chargeant, et Metro l’a attrapé : son message est sur l’écran rouge d’Opus Dev — recopiez-le » ; `partageNon` adouci (« absent de cette application, ou il ne se lit pas » + l'avertissement jaune « An error occurred while requiring » à recopier). 4a.10 change EN LE DISANT (un commentaire dans le cas « attrapé ») |
| **TEL-1** (relecture, DÉDUIT) | LU `expo-image-picker` (copie avant `dismiss(animated:)`) et la sonde (copie puis `ouvrirLaFeuille` sans attente) | essais D et E : `await pause(800)` après les copies, avant `partager` ; `aideEnCours` demande aussi de dire si la feuille s'est jamais ouverte |
| **MES-1** (relecture) | LU : F téléchargeait 60 383 octets ; aucun `AppState`. MESURÉ sur un serveur Expo du conteneur (port 8199, arrêté par son groupe) : `/index.bundle?platform=ios&dev=true&minify=false` = **17 580 238 octets**, 12 à 20 s de transformation à la première demande, 0,13 s ensuite | essai F en TROIS appuis : (1) image servie + adresse inconnue ; (2) mode avion ; (3) revenu au Wi-Fi, le paquet de développement EN BOUCLE (délai 120 s chacun, 30 au plus, 90 s au plus, chaque fichier effacé aussitôt) pendant que le propriétaire va à l'écran d'accueil ; `AppState` daté ; arrêt au retour (`active` après un départ) ou au premier refus ; la ligne dit le téléchargement en cours au départ (le premier qui finit après lui), brut — ou « la mesure n'est pas faite ». Pendant F, l'aide en cours est propre à F |
| **C3** (banc, S18) | — | 4a.10 : une doublure `dossierDUnEnvoi` qui lève, et le scénario « un essai qui lève » (verrou libre, `resultatLeve` brut) |
| **C4** (banc, S26-S28) | — | 4a.10 : le setter de la doublure compte les rendus ; scénario « l’écran prévenu » : avant < début < fin, et AUCUN rendu après le démontage (ferme aussi `abonnes.delete` oublié, S27b) |
| **C6** (banc, O08) | — | `verifier-imports` : liste FERMÉE des chargeurs de `partage-devis` (ou de son jumeau), toutes formes, résolue par le chemin : `['src/lib/essai-du-partage.js']` ; 2c-4b y ajoutera la fiche EN LE DISANT |

Textes (H.2, `TEXTES_D_OPUS_DEV` = son oracle) : **11 nouveaux**
(`paquetAttrape`, `aideTelechargement`, `aideLong`, `attendreLong`,
`longTaches`, `longEtats`, `etatA`, `etatsVides`, `longMesure`,
`longSansArrierePlan`, `nomTelechargementLong`) et **4 changés**
(`partageNon`, `essaiF` → « Essai F : des téléchargements, en trois appuis »,
`aideEnCours`, `attendreAvion` sans « Ensuite, quittez le mode avion. »).

Les **mineurs** sont dans `docs/A-FAIRE.md`, « Après l'étape 2c-4a — ce qui
reste (22/12/2026) » : C1, C2, C5, C7, O1, MES-2, LIG-1, LIG-2, Q-1, DON-1 à
DON-4, SEC-1, et (d) ce que les corrections laissent à l'iPhone.

## L'épreuve des corrections

Trois `git clone` sous `/dev/shm/epreuve-corr/` (lien `node_modules`), les
corrections appliquées et commitées localement, puis chaque sabotage posé
sur un clone remis à zéro et le contrôle visé lancé : **29 sabotages, 29
refusés, chacun pour la bonne raison** (le message relevé). Fichiers :
`corrections/sabotages_corr.py`, `corrections/banc_corr.py`,
`corrections/banc-corr.log`, `corrections/banc-corr-resultats.json`.

| id | défaut remis | refusé par (message) |
|---|---|---|
| K1 | repère « attrapé » jamais posé | 4a.9 (CODE-1, vrai polyfill) et « le paquet attrapé par Metro » |
| K2 | la sonde ne lit plus le repère | 4a.10 lignes d’état `attrape: true` → « s’est chargé, mais sans… » |
| K3 | le jumeau web perd l’export | verifier-imports, exports des jumeaux |
| K4 | `paquetAttrapeParMetro` toujours vrai | 4a.9 (vrai polyfill, « hors de l’iPhone ») |
| K5 | « attrapé » posé sur une LEVÉE | 4a.9 (vrai polyfill sous la garde ; « le paquet lève ») |
| T1–T4 | pause retirée, non attendue, 100 ms, avant les copies | 4a.10 essais D et E (ordre, `pauses`) |
| M1–M12 | écoute, retour, retrait de l’écouteur, mesuré = dernier, effacement, adresse, aide, ligne d’annonce, délai, arrêt au refus, ligne « non faite », troisième appui | 4a.10 (essai F, arrière-plan, retour) |
| S18 | `throw e` (banc, forme exacte) | 4a.10 « un essai qui lève (banc C3) » |
| S26, S27, S28, S27b | annonces et abonnement (banc, formes exactes) | 4a.10 « l’écran prévenu (banc C4) » |
| O08, O08b, O08c | OpusApp importe l’enveloppe ; `require` dans DevisScreen ; `export … from` du jumeau | verifier-imports C6 (« chargé par : … ») |

Un trou trouvé AVANT l'épreuve et fermé : M4 (mesuré = dernier) était une
mutation équivalente dans le scénario « retour » (deux téléchargements de
même taille) ; le second rend désormais 5 678 octets.

## Vérification d'ensemble

- `npm run verifier` : **60 sur 60**, code 0 (158,5 s puis 123,2 s) ; le
  linter sous son cliquet ; `verifier-devis` 870 vérifications vertes,
  `verifier-apercu` code 0, `verifier-imports` code 0.
- Les quatre exports comme le job GitHub (`TMPDIR=/dev/shm/exp/tmp`,
  `--clear`, le vrai `node_modules`) : un « Exported », zéro « Import
  stack » chacun ; `lire-exports --dans /dev/shm/exp` code 0, 66
  vérifications ; **`.hbc` iOS publié 8 084 938 octets, marge 142 795**.
  L'adresse de la boucle longue et la marque du paquet du partage : 0 dans
  le `.hbc` publié, 1 dans le paquet de développement.
- GitHub, sur `dd75eb3` : les deux jobs verts (`verifier` : 60 sur 60 en
  122,3 s, `.hbc` iOS 8 084 926 octets, marge 142 807 ; `essais-sql` vert).

## Ce qui n'est PAS vérifié

- rien sur l'iPhone (la pause de 800 ms est DÉDUITE ; la boucle longue et
  ce qu'iOS fait d'elle ; l'écran rouge d'un paquet qui lève) ;
- la variante « constantes natives qui lèvent » de CODE-1 : LUE ;
- le navigateur n'a pas été relancé (la sonde n'y est jamais rendue ;
  `DevisScreen` et `OpusApp` inchangés) ;
- les neutralisations du banc ;
- dans une version PUBLIÉE, un rapport fatal ferme Opus (DÉDUIT) : à
  trancher avant le vrai geste de 2c-4b (A-FAIRE, (d)).
