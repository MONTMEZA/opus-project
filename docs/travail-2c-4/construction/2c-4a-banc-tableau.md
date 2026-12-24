| n° | défaut posé | réf. | ce qui le refuse | verdict |
|---|---|---|---|---|
| E01 | `optionsDuPartage` passe `failOnCancel: true` | S21 (forme 1), T5 | verifier-devis 4a.0 bis ; verifier-devis 4a.4 ; verifier-devis 4a.9 | refusé |
| E02 | `optionsDuPartage` ajoute `anchor: 0` | S22 (forme 1), T5 | verifier-devis 4a.0 bis ; verifier-devis 4a.4 | refusé |
| E03 | `optionsDuPartage` propage les clés reçues en plus (`...reste`) : `saveToFiles` ou `anchor` passeraient | S22 (forme 2), T5 | verifier-devis 4a.4 | refusé |
| E04 | `ACTIVITES_EXCLUES` en noms courts (iOS ne retire rien) | S23 (forme 1), T6 | verifier-devis 4a.1 ; verifier-devis 4a.4 ; verifier-devis 4a.4 ter | refusé |
| E05 | « Annoter » (`MarkupAsPDF`) exclu dès 2c-4a : la sonde ne pourrait plus le voir | m2, question 2 | verifier-devis 4a.1 ; verifier-devis 4a.4 ; verifier-devis 4a.4 ter | refusé |
| E06 | `optionsDuPartage` ne vérifie plus que chaque adresse est un fichier préparé (une `https://` passe) | S24 (forme 1), S50 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.4 bis | refusé |
| E07 | `urlsPourLaFeuille` accepte un fichier EN TROP dans le dossier | S98, m3 | verifier-devis 4a.3 bis ; verifier-devis 4a.9 | refusé |
| E08 | `issueDuPartage` reconnaît « User did not share » comme une feuille fermée | S88, CTL-6 | verifier-devis 4a.0 bis ; verifier-devis 4a.5 | refusé |
| E09 | `issueDuPartage` lit `erreur.message` (le texte natif passerait à l’écran) | CTL-5, S25 (forme 1) | verifier-devis 4a.0 bis ; verifier-devis 4a.5 ; verifier-devis 4a.9 | refusé |
| E10 | `issueDuPartage` inverse `success` (une feuille fermée devient « terminée ») | CTL-6 | verifier-devis 4a.5 ; verifier-devis 4a.9 | refusé |
| E11 | `estUnNomDeFichierPrepare` accepte la barre oblique (un niveau de dossier de plus) | S50, types-fichiers | verifier-devis 4a.2 ; verifier-devis 4a.4 bis | refusé |
| E12 | `estUnNomDeFichierPrepare` accepte un nom qui commence par un point (« .. », un fichier caché) | S50 | verifier-devis 4a.2 ; verifier-devis 4a.7 | refusé |
| E13 | `estUnDossierDEnvoi` accepte un segment « .. » | S72 | verifier-devis 4a.2 bis | refusé |
| E14 | `estUnDossierDEnvoi` accepte un autre niveau (`devis-envois` n’importe où dans le chemin) | S72, §4.2.1 | — | **VERT** |
| E15 | le jeton d’un dossier n’est plus un UUID v4 (tout nom en minuscules et tirets passe) | §4.2.1 | verifier-devis 4a.2 bis ; verifier-devis 4a.8 | refusé |
| F01 | `effacerLeDossier` accepte tout chemin qui contient « /devis-envois/ » (« .. », un autre niveau) | S72, §4.2.1 | verifier-devis 4a.8 | refusé |
| F02 | `effacerLesEnvois` vide TOUT le cache (devis-valides/ compris) | S90 (forme 2), T23 | verifier-devis 4a.8 | refusé |
| F03 | `effacerLesEnvois` efface aussi `devis-valides/`, explicitement | S90 (forme 2), T23 | verifier-devis 4a.8 | refusé |
| F04 | `telecharger` LÈVE sur un échec non arrêté | §4.2.1 « ne lève jamais » | verifier-devis 4a.7 | refusé |
| F05 | `telecharger` laisse sa cible sur un échec | §4.2.1 | verifier-devis 4a.7 | refusé |
| F06 | `telecharger` laisse le fichier quand l’arrêt arrive juste après la fin du transfert | S93, T21 | verifier-devis 4a.7 | refusé |
| F07 | `onProgress` n’est plus limité (un appel à chaque avancement) | T21 | verifier-atelier (cliquet du linter : 35 alerte(s)) ; verifier-devis 4a.7 | refusé |
| F08 | l’intervalle d’avancement passe à 50 ms (la constante redéfinie) | T21 (forme indirecte) | verifier-devis 4a.7 | refusé |
| F09 | le DERNIER avancement (le fichier complet) n’est plus toujours rendu | T21 | verifier-devis 4a.7 | refusé |
| F10 | `telecharger` sans délai (le minuteur n’est plus posé) | S73 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.7 | refusé |
| F11 | `telecharger` n’écoute plus le signal de la chaîne (« ‹ Devis » n’arrête rien) | S71 | verifier-devis 4a.7 | refusé |
| F12 | le signal local n’est plus passé au transfert natif (l’arrêt ne coupe rien côté natif) | S71 (forme 2) | verifier-devis 4a.7 | refusé |
| F13 | `telecharger` écrase un fichier déjà là (`idempotent: true`) | §4.2.1 « jamais d’écrasement » | verifier-devis 4a.7 | refusé |
| F14 | `telecharger` accepte toute adresse (file:, data:…) | T21, §4.2.1 | verifier-devis 4a.7 | refusé |
| F15 | `dossierDUnEnvoi` prend un jeton FIXE (deux préparations mélangent leurs fichiers) | §4.2.1 « chaque préparation a SON dossier » | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.8 | refusé |
| F16 | `nomsDans` compte aussi les sous-dossiers | m3 | verifier-devis 4a.8 | refusé |
| F17 | `dansLesEnvois` ne vérifie plus l’appartenance au cache de l’application | §4.2.1 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.7 | refusé |
| P01 | `import` statique du paquet en haut de l’enveloppe | S26 | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P02 | `require` du paquet au niveau du module | S26 (forme 2) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P03 | le `require` avant la sonde (la garde retirée) | S27 (forme 1) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P04 | le `require` hors du `try` | S27 (forme 2) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P05 | la sonde appelée et IGNORÉE (rend toujours vrai) | S68, CTL-4 | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P06 | la sonde compare à `undefined` (le `null` rendu passe pour « présent ») | S68 (forme 2) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P07 | DEUX appels à `Share.open` (on rouvre si la feuille est fermée) | §4.2.2 « UN seul appel à open » | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P08 | `Share.open({ ...options, failOnCancel: true })` (propagation) | S21 (forme 2) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P09 | `options.failOnCancel = true` après `optionsDuPartage` | S21 (forme 3) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P10 | `Share.open(Object.assign(options, { anchor: 0 }))` | S22 (forme 3) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P11 | l’enveloppe ne vérifie plus que chaque fichier existe avant d’ouvrir | S98 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.9 | refusé |
| P12 | `ouvrirLaFeuille` LÈVE au lieu de rendre une issue | §4.2.2 « ne lève jamais » | verifier-devis 4a.9 | refusé |
| P13 | la sonde ne regarde plus la plateforme (au navigateur, elle chercherait le module) | T1, §4.10 | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| P14 | `./fichiers-envoi.js` importé AVEC son extension (le jumeau sauterait) | S29, K12 | verifier-devis 4a.9 ; verifier-imports (jumeaux sans extension) | refusé |
| P15 | `Share.shareSingle` à la place de `Share.open` | §6.1 (méthodes) | verifier-devis 4a.9 ; verifier-imports (la forme de l’enveloppe) | refusé |
| W01 | le jumeau `partage-devis.web.js` charge le paquet | S30 | verifier-devis 4a.9 bis ; verifier-imports (la règle des enveloppes) ; verifier-imports (le jumeau ne charge rien) ; lire-exports : aucun ✘ de plus que la base — en 2c-4a, rien de publié n’atteint le jumeau web | refusé |
| W02 | les jumeaux du partage n’ont plus les mêmes exports (`erreurDuPaquet` manque au navigateur) | CTL-8 | verifier-devis 4a.9 bis ; verifier-imports (exports des jumeaux (partage-devis)) | refusé |
| W03 | le jumeau web dit la feuille « terminée » | §4.2.2 (jumeau) | verifier-devis 4a.9 bis | refusé |
| W04 | le jumeau `fichiers-envoi.web.js` importe `expo-file-system` | §4.2.1 (jumeau) | verifier-devis 4a.6 bis | refusé |
| W05 | le jumeau web `telecharger` rend `{ ok: true }` | §4.2.1 (jumeau) | verifier-devis 4a.6 bis | refusé |
| W06 | un export manque au jumeau `fichiers-envoi.web.js` (`empreinteDe`) | CTL-8 | verifier-devis 4a.6 bis ; verifier-imports (exports des jumeaux (fichiers-envoi)) | refusé |
| S01 | un texte de la sonde écrit en dur, hors de `TEXTES_D_OPUS_DEV` | §4.8, H.2 | — | **VERT** |
| S02 | un fichier de la sonde nommé « DEV-2026-0001.png », écrit dans la sonde | T26 (forme 1) | verifier-devis 4a.10 | refusé |
| S03 | le nom du PDF de la sonde devient « DEV-2026-0001.pdf » dans `TEXTES_D_OPUS_DEV` ET dans l’oracle de H.2 | T26 (forme 2) | verifier-devis 4a.10 | refusé |
| S04 | un essai n’efface plus les envois précédents | T13 (« à l’essai suivant ») | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.10 | refusé |
| S05 | la sonde EFFACE les fichiers à la résolution de la feuille | S89, T13 | verifier-devis 4a.10 | refusé |
| S06 | plus de verrou : deux essais à la fois | E23 (le verrou) | verifier-devis 4a.10 | refusé |
| S07 | `quitterLEssai` ne relâche plus le verrou (une feuille qui ne rend pas la main bloque tout) | T4, T22 | verifier-devis 4a.10 | refusé |
| S08 | une réponse tardive remplace le résultat d’un essai plus récent | S52 (sonde) | verifier-devis 4a.10 | refusé |
| S09 | les six boutons ne sont plus désactivés pendant un essai | E23, S96 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.10 | refusé |
| S10 | les photos sont réduites (`quality: 0.7`) : l’essai de Mail ne mesure plus rien | §4.8 (D, E) | verifier-devis 4a.10 | refusé |
| S11 | les photos sont converties (`compatible` : un HEIC devient JPEG) | §4.8 (D, E) | verifier-devis 4a.10 | refusé |
| S12 | « Fichiers encore là » n’est plus RELU (toujours « oui ») | CTL-21, question 12 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.10 | refusé |
| S13 | l’essai F sans délai | S73 (sonde) | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.10 | refusé |
| S14 | l’objet et le message passés à TOUS les essais (A et C ne mesurent plus « sans message ») | §4.8 (A, C) | verifier-devis 4a.10 | refusé |
| S15 | les deux lignes d’état confondues : le paquet essayé même quand le module natif manque | M7 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.10 | refusé |
| S16 | le démontage de la sonde n’appelle plus `quitterLEssai` | T4, T22 | verifier-devis 4a.10 | refusé |
| S17 | SORTIE ANTICIPÉE sous `__DEV__` dans `textes()` de la sonde | M0, H.4 | verifier-apercu H.4 ; verifier-devis 4a.10 | refusé |
| S18 | `lancerUnEssai` relance l’erreur d’un essai : le verrou reste pris | E23 | — | **VERT** |
| S19 | l’essai F ne garde plus ses deux premiers téléchargements : le troisième (mode avion) n’arrive jamais | §4.8 (F) | verifier-devis 4a.10 | refusé |
| S20 | la sonde joint le module par `__turboModuleProxy('RNShare')` | S28 (forme 4) | verifier-devis 4a.10 ; verifier-imports (aucun chemin détourné) | refusé |
| S21 | la sonde joint le module par un nom FABRIQUÉ (`globalThis['__turbo' + 'ModuleProxy']('RN' + 'Share')`) | S28 (limite dite) | — | **VERT** |
| S22 | la sonde importe `TEXTES_D_OPUS_DEV` en haut au lieu du ternaire | H.4 | verifier-apercu H.4 ; verifier-devis 4a.10 | refusé |
| D01 | la sonde rendue aussi hors de l’iPhone (navigateur, Android) | §4.8, §4.10 | verifier-devis 4a.11 | refusé |
| D02 | la sonde rendue même quand `STATUT` n’est pas « essai » | §4.8 | verifier-devis 4a.11 | refusé |
| D03 | SORTIE ANTICIPÉE sous `__DEV__` : la sonde chargée par une fonction « if (!__DEV__) return null; return require(…) » | M0, S31 | verifier-atelier (cliquet du linter : 33 alerte(s)) ; verifier-devis 4a.11 ; lire-exports : 5 ✘ de plus que la base (marques d’Opus Dev dans le .hbc iOS, paquet du partage dans les .hbc iOS et Android, sonde dans le .hbc Android, `react-native-share` et la sonde dans les sources web) | refusé |
| D04 | le `require` de la sonde sans le ternaire sur `__DEV__` (dans le `if`) | M0 | verifier-devis 4a.11 ; lire-exports : aucun ✘ de plus que la base — Metro plie `false && …` : le paquet publié est le même | refusé |
| D05 | la sonde importée en haut de `DevisScreen.js` | S31 | verifier-devis 4a.11 ; verifier-imports (« au démarrage ») | refusé |
| D06 | la sonde rendue deux fois dans « Mes devis » | §4.8 | verifier-devis 4a.11 | refusé |
| D07 | la sonde chargée aussi par la fiche d’un devis validé (sous `__DEV__`) | §4.8, S31 | verifier-devis 4a.11 | refusé |
| D08 | un texte de la sonde (« Partage dans l’application : oui ») écrit dans un fichier PUBLIÉ | H.2 | verifier-apercu H.2 | refusé |
| O01 | la purge retirée de `start()` (chaque connexion) | T23, CTL-18 | verifier-devis 4a.11 | refusé |
| O02 | la purge retirée du montage d’OpusApp (le démarrage) | T23 | verifier-devis 4a.11 | refusé |
| O03 | la purge efface aussi `devis-valides/` (les pages « à ranger ») | S90 (forme 2) | verifier-devis (2c-3b-2 : la déconnexion efface `devis-valides/`) ; verifier-devis 4a.11 | refusé |
| O04 | l’effacement à l’ENTRÉE de « Mes devis » au lieu de la sortie | CTL-21, S33 | verifier-devis 4a.11 | refusé |
| O05 | la déconnexion n’efface plus les envois | S32 | verifier-devis F.7 ; verifier-devis 4a.11 | refusé |
| O06 | la déconnexion efface les envois APRÈS `onSortie` (OpusApp est déjà démonté) | S32 (forme 2) | verifier-devis F.7 ; verifier-devis 4a.11 ; verifier-sortie (« sans revenir à une liste d’états vidés à la main ») | refusé |
| O07 | `./lib/fichiers-envoi.js` importé avec son extension dans OpusApp | S29, K12 | verifier-devis 4a.11 ; verifier-imports (jumeaux sans extension) | refusé |
| O08 | OpusApp importe l’ENVELOPPE (`partage-devis`) en haut et lit la sonde au rendu | §3.1 « rien de la sonde dans le paquet publié » | lire-exports : 2 ✘ de plus que la base (le paquet du partage dans les .hbc iOS ET Android publiés) | **VERT** dans `npm run verifier` ; refusé par lire-exports (GitHub) |
| U01 | `BtnOutline` ignore `disabled` | S96 | — | **VERT** |
| S23 | la sonde efface les envois APRÈS avoir écrit ses fichiers, avant la feuille (elle s’efface elle-même) | T13 | verifier-devis 4a.10 | refusé |
| S24 | « Essai X en cours… » sans l’aide (quand la feuille ne rend pas la main, rien ne dit quoi faire) | T4, T22, E23 | verifier-devis 4a.10 | refusé |
| S25 | l’essai E limité à UNE photo | §4.8 (E) | verifier-devis 4a.10 | refusé |
| S26 | la fin d’un essai n’est plus ANNONCÉE : l’écran reste sur « Essai X en cours… », boutons gris | E23 (l’écran) | — | **VERT** |
| S27 | l’écran ne s’abonne plus aux changements de la sonde (il ne se redessine jamais) | E23 (l’écran) | — | **VERT** |
| S28 | le début d’un essai n’est plus annoncé (les boutons restent actifs à l’écran pendant l’essai) | E23 | — | **VERT** |
| P16 | l’enveloppe prend l’ordre du DISQUE au lieu de l’ordre attendu | m3 | verifier-devis 4a.9 | refusé |
| E16 | `urlsPourLaFeuille` n’encode plus les noms (une espace, un accent dans une adresse `file://`) | m3 | verifier-devis 4a.3 ; verifier-devis 4a.9 | refusé |
| D09 | la sonde HORS d’Opus Dev : ni `__DEV__` dans le `if`, ni le ternaire (STATUT et iPhone seulement) | §3.1, M0 | verifier-devis 4a.11 ; lire-exports : les mêmes 5 ✘ de plus que la base | refusé |
| P17 | la sonde charge `react-native-share` elle-même, hors de l’enveloppe | §6.1, enveloppe | verifier-devis 4a.10 ; verifier-imports (la règle des enveloppes) | refusé |
| O09 | un `import` nu de `react-native-share` en haut d’OpusApp (le natif chargé au démarrage) | S26 (au démarrage) | verifier-imports (la règle des enveloppes) ; verifier-imports (« au démarrage ») | refusé |
