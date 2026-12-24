# 2c-4a — le banc de sabotages (22/12/2026)

Branche `claude/vibrant-heisenberg-gfibrv`, commits jugés : `78a9cf1..f2f3849`
(`b1f8bd0`, `5a03664`, `e229c8f`, `7add9b5`, `f2f3849`). Cahier : `docs/travail-2c-4/6-cahier-v2.md`
(§3.1, §4.2, §4.8, §6.1, §6.7, §6.11.1, §7). Rien n'a été écrit dans le dépôt, ni sur la vraie base.
Pendant le banc, le dépôt est passé à `97c7f1c` (le cahier v3, d'un autre agent) : `git diff --stat f2f3849 97c7f1c`
ne touche que `docs/travail-2c-4/` — les verdicts valent pour le code de `97c7f1c`. Les clones sont effacés.

## La méthode

- Trois `git clone /home/user/opus-project` sous `/dev/shm/banc-2c4a/` (lien `node_modules` vers le dépôt),
  un par ouvrier, trois ouvriers en parallèle. Avant CHAQUE sabotage : `git checkout -- .` puis
  `git clean -fd -e node_modules`.
- Chaque sabotage est une liste de remplacements dont l'ancre doit apparaître EXACTEMENT une fois (sinon
  « non posé ») : **103 sabotages, 103 posés** (`sabotages.py`, `banc.py`).
- Pour CHAQUE sabotage, `npm run verifier -- --bref` COMPLET (les 60 contrôles), jugé sur son code de sortie ;
  les lignes « ✘ » de chaque contrôle en échec sont gardées (`banc-resultats.json`, `banc.log`). Durée par
  passage : 130 à 192 s (moyenne 165 s), sous la charge de trois passages en même temps.
- La base, dans le clone, avant le banc : **60 sur 60, code 0, 147 s**.
- Les sabotages « paquet » (D03, D04, D09, O08, W01) : les quatre exports comme le job GitHub
  (`--clear`, `TMPDIR` sous `/dev/shm`), puis `node scripts/lire-exports.mjs --dans …` (`paquet.sh`).
  **La base y rend UN ✘, connu** : « ni le chemin du dépôt … ni un fichier joint servi depuis hors du dépôt
  (« /assets/_ ») » — c'est le lien symbolique `node_modules` du clone (CLAUDE.md, M0 : Metro grave
  `/assets/_________home/…`). Un sabotage « paquet » est jugé sur les ✘ EN PLUS de celui-là.
- Deux contrôles ont donné des rouges de charge, jamais seuls : la ligne « « Relire » touché pendant qu’une
  ligne s’écrit » de `verifier-devis` (4 fois : F10, F13, O01, S24) et `verifier-adresse` (4 fois : F05,
  P14, W03, W06 ; il appelle la vraie Base Adresse). Ils sont retirés du tableau : chacun de ces sabotages
  est aussi refusé par la vérification visée.

## Le bilan

| | nombre |
|---|---|
| sabotages posés | **103** sur 103 |
| refusés par `npm run verifier` | **94** |
| VERTS dans `npm run verifier` | **9** : E14, S01, S18, S21, S26, S27, S28, U01, O08 |
| …dont refusé par `lire-exports` (le job `verifier` de GitHub, pas `npm run verifier`) | 1 : O08 |
| …les 8 autres | non rejoués à `lire-exports` : aucun ne change ce qui entre dans un paquet publié (DÉDUIT : ils touchent la sonde, retirée du paquet publié, ou une règle que `lire-exports` ne lit pas) |
| contrôles qui refusent | `verifier-devis` 92 fois, `verifier-imports` 21, `verifier-atelier` (le cliquet du linter) 12, `verifier-apercu` 3, `verifier-sortie` 1 |

**Chaque vert a sa fermeture ÉCRITE ET ÉPROUVÉE** dans le clone : verte sur le code de `f2f3849`, rouge sur
le sabotage, et rouge pour la BONNE raison (le message relevé) — `fermetures.py` (dans `verifier-devis`) et
`fermetures-hors-devis.mjs` (à part). Aucune n'est posée dans le dépôt : c'est à la construction de décider.

## Les constats (les trous)

### C1 — E14 : `estUnDossierDEnvoi` peut accepter un autre niveau sans que 4a.2 bis le voie

Posé : `segments.includes(DOSSIER_DES_ENVOIS)` au lieu de `segments[segments.length - 2] === …`. Avec lui,
`…/devis-envois/<jeton>/<jeton>/` (un sous-dossier nommé comme un jeton) et `…/devis-envois/sous/<jeton>/`
passent la garde — donc `effacerLeDossier` et la feuille. 4a.2 bis n'a aucun cas où le DERNIER segment est
un jeton valable sous un mauvais niveau (son « sous-dossier » se termine par `sous/`, que la forme du jeton
refuse déjà).
**Fermeture éprouvée** — deux lignes de plus dans `DOSSIERS_REFUSES` de 4a.2 bis :
`` ['un sous-dossier d’un envoi, nommé comme un jeton', `${DOSSIER}${JETON}/`] `` et
`` ['un niveau entre `devis-envois` et le jeton', `${CACHES}/devis-envois/sous/${JETON}/`] `` — propre : 0 ;
E14 : « accepté à tort » ×2.

### C2 — S01 : un texte de la sonde écrit en dur, hors de `TEXTES_D_OPUS_DEV`, passe tout

Rien ne tient la règle « les textes de la sonde vivent dans `TEXTES_D_OPUS_DEV` » : H.2 compare
`TEXTES_D_OPUS_DEV` à son oracle et refuse ces textes dans un fichier PUBLIÉ ; 4a.10 lit les imports et
exécute le code avec `TX`. Un `'Essais du partage (Opus Dev seulement)'` écrit dans `essai-du-partage.js`
n'est vu par personne. (Sans effet sur la version publiée tant que la sonde n'y entre pas.)
**Fermeture éprouvée** — dans 4a.10 : la liste des littéraux de `essai-du-partage.js` (hors chemins
d'`import` et de `require`) ; aucun ne contient une espace ni une lettre hors de `[\w:./?-]`.
**Elle a besoin d'une exception, et c'est une observation** : la sonde affiche DÉJÀ un texte écrit en dur,
`` `${nom} : contenu absent` `` (le `throw` d'`ecrireInvente`, montré brut par `resultatPreparation`). Le
prototype l'autorise nommément ; mieux vaut le déplacer dans `TEXTES_D_OPUS_DEV`. Propre : 0 ; S01 :
« textes écrits en dur dans la sonde : ["Essais du partage (Opus Dev seulement)"] ».

### C3 — S18 : le filet de `lancerUnEssai` n'est jamais exercé

Posé : `throw e;` à la place de `resultat = { lettre, genre: 'leve', erreur: e };`. Un essai qui lève
laisse alors le verrou PRIS (les six boutons gris jusqu'à la sortie de « Mes devis », qui dira à tort
« la feuille n’avait pas rendu la main »), et l'appui rend une promesse rejetée que personne n'attrape.
Aucun scénario de 4a.10 ne fait lever une doublure : la ligne `resultatLeve` n'est jamais vue.
**Fermeture éprouvée** — une doublure qui lève (`dossierDUnEnvoi` lève `'boum $& dossier'`), et un scénario :
`lancerUnEssai('A')` rend `true`, le verrou est libre, la première ligne est `resultatLeve` avec le message
BRUT. Propre : 0 ; S18 : « un essai qui lève : lève (boum $& dossier) ».

### C4 — S26, S27, S28 : rien ne vérifie que l'écran de la sonde est PRÉVENU (le plus utile)

La doublure de React de 4a.10 ignore le rendu (`useState: (v) => [v, () => {}]`). Donc :

- S26 : la fin d'un essai n'est plus annoncée → l'écran reste sur « Essai A en cours… », boutons gris ;
- S27 : l'écran ne s'abonne plus → il ne se redessine JAMAIS ;
- S28 : le début n'est plus annoncé → les boutons restent actifs pendant l'essai.

Les trois passent `npm run verifier`, et le navigateur ne peut pas les voir (la sonde n'y est pas rendue :
`Platform.OS` vaut `web`). **Sur l'iPhone, la sonde aurait l'air bloquée, et les réponses du propriétaire
aux douze questions seraient fausses** — sans aucun défaut du partage lui-même.
**Fermeture éprouvée** — le setter de la doublure compte les rendus demandés (`j.rendus.push(1)`), et un
scénario : la sonde montée (donc abonnée), un appui, puis la feuille résolue ; il faut
« avant < début < fin ». Propre : 0 ; S26 : « 0 → 1 (début) → 1 (fin) » ; S27 : « 0 → 0 → 0 » ; S28 :
« 0 → 0 → 1 ».

### C5 — U01 : `BtnOutline` peut ignorer `disabled` sans que rien rougisse

Posé : `disabled={disabled}` retiré du `Pressable` de `BtnOutline` (`aria-disabled` et l'opacité restent).
4a.10 vérifie que la sonde PASSE `disabled: true`, jamais que `BtnOutline` l'honore ; `verifier-cibles` ne
lit pas `disabled` du tout (le cahier lui attribuait S96). En 2c-4a, le verrou de la sonde rattrape l'appui ;
mais VoiceOver annoncerait « désactivé » un bouton qui répond — et en 2c-4b, « Rouvrir le document »
pendant la préparation (S96) reposera sur lui.
**Fermeture éprouvée** — lire l'arbre de `ui.js` : dans `BtnOutline`, le `Pressable` porte
`disabled={disabled}` (dans `verifier-cibles`, ou dans 4a.10). Propre : ✔ ; U01 : « Pressable sans
disabled={disabled} ».

### C6 — O08 : un fichier PUBLIÉ qui importe l'enveloppe passe `npm run verifier`

Posé : `import { partageDansLApplication } from './lib/partage-devis';` en haut d'`OpusApp.js`, lu au rendu.
`verifier-imports` ne suit, au démarrage, que les chargements du NIVEAU DU MODULE : le `require` du paquet
est dans `moduleDePartage`, donc invisible ; 4a.11 ne compte que les chargeurs de la SONDE. **Seul
`lire-exports` (le job GitHub) le refuse** : la marque du paquet est dans les `.hbc` iOS ET Android publiés.
Un `npm run verifier` vert ne dit donc pas, en 2c-4a, que `react-native-share` reste hors de la version
publiée.
**Fermeture éprouvée** — dans `verifier-imports` : une liste FERMÉE des fichiers qui chargent
`partage-devis` (sous toutes les formes), en 2c-4a `['src/lib/essai-du-partage.js']` ; 2c-4b y ajoute la
fiche EN LE DISANT (la condition de `lire-exports` s'inverse au même commit). Propre : ✔ ; O08 : « chargé
par : src/OpusApp.js, src/lib/essai-du-partage.js ».

### C7 — S21 : un nom fabriqué atteint le module natif (la limite DITE de `verifier-imports`)

Posé : `globalThis['__turbo' + 'ModuleProxy']('RN' + 'Share')` dans la sonde. `verifier-imports` le dit
lui-même : « un nom FABRIQUÉ en morceaux ne se voit pas — c'est un geste délibéré, que la relecture tient ».
**Fermeture proposée, et éprouvée** — refuser tout accès CALCULÉ à un objet global (`globalThis[…]`,
`global[…]`, `window[…]`, `self[…]` dont l'index n'est pas un littéral) dans `src/`, `App.js`, `index.js` :
c'est la seule route d'un nom fabriqué vers un module natif. **Zéro faux positif aujourd'hui** (aucun accès
de cette forme dans le paquet). Propre : ✔ ; S21 : « src/lib/essai-du-partage.js:338
globalThis['__turbo' + 'ModuleProxy'] ».

## Les paquets (lire-exports)

| sabotage | ✘ en plus de la base | ce que ça dit |
|---|---|---|
| D03 (sortie anticipée sous `__DEV__` dans `DevisScreen`) | 5 | la sonde et ses données dans les `.hbc` publiés, le paquet du partage dans les `.hbc` iOS et Android, la sonde et `react-native-share` dans les sources web : la règle M0 se vérifie encore |
| D09 (la sonde sans `__DEV__` du tout) | 5 | les mêmes |
| O08 (OpusApp importe l'enveloppe) | 2 | le paquet du partage dans les `.hbc` iOS et Android — le seul gardien (C6) |
| D04 (le `require` de la sonde sans le ternaire, dans le `if (__DEV__ && …)`) | 0 | Metro plie `false && …` : le paquet publié est le même. 4a.11 le refuse quand même (la forme) : plus strict que Metro, par la décision M0 (« une seule forme acceptée ») |
| W01 (le jumeau web charge le paquet) | 0 | en 2c-4a, rien de publié n'atteint le jumeau (seule la sonde, retirée du paquet publié, l'importe) : **la garde web de `lire-exports` est inerte jusqu'à 2c-4b** ; W01 est tenu par `verifier-imports` (le jumeau ne charge rien) et 4a.9 bis |

## Les observations (pas des trous)

1. **La garde pure accepte un `devis-envois` posé ailleurs** : `estUnDossierDEnvoi` ne lit que les deux
   derniers segments, donc `…/Caches/devis-valides/devis-envois/<jeton>/` et
   `…/Documents/devis-envois/<jeton>/` passent, et `optionsDuPartage` (pure) accepte une adresse sous
   `devis-valides/devis-envois/…` (MESURÉ sous `node`). Sans effet aujourd'hui : `dansLesEnvois`
   (`fichiers-envoi.js`) exige le cache de l'application, et `ouvrirLaFeuille` relit les noms par
   `nomsDans`, qui rend `[]` hors de lui. Mais le commentaire de la garde (« un dossier de `devis-valides/`
   … rend `false` ») en dit plus que la garde : à corriger dans le commentaire, ou à fermer (le cas de
   `devis-valides/devis-envois/<jeton>/` dans 4a.2 bis rougirait AUJOURD'HUI).
2. **92 des 94 refus passent par `verifier-devis`** (section 2c-4a, 4a.0 à 4a.11) : les neutralisations
   (le défaut ET sa vérification retirés ensemble) n'ont pas été jouées ; pour la plupart des sabotages de
   la sonde, 4a.10 est la seule garde.
3. **D03 et D09 (la sonde dans le paquet publié) ne sont refusés dans `npm run verifier` que par 4a.11**,
   qui lit la forme EXACTE de « Mes devis » (et le cliquet du linter pour D03). C'est assez : toute autre
   forme rougit ; `lire-exports` les voit aussi.
4. Le message de `7add9b5` (« 49 textes », « 19 scénarios ») est déjà corrigé par la passation (45, 21).

## Ce qui n'a PAS été joué

- les neutralisations (§7 du cahier : surtout des sabotages de 2c-4b) ;
- `mesure-devis` et le navigateur (la sonde n'y est pas rendue) ; rien sur l'iPhone ;
- les sabotages du cahier qui visent le code de 2c-4b (les pièces citées, les noms des fichiers, le volet,
  la chaîne, les textes : S1 à S20, S25, S33 à S49, S51 à S67, S74 à S87, S91, S92, S94, S95, S97, S99) :
  leur code n'existe pas encore. Ceux qui touchent 2c-4a sont joués, parfois sous une autre forme (S21,
  S22 → E01 à E03, P08 à P10 ; S23 → E04, E05 ; S24, S50, S98 → E06, E07, E11, P11 ; S26 à S29 → P01 à
  P04, P14, O07 ; S30 → W01 ; S31 → D05 ; S32 → O05, O06 ; S68 → P05, P06 ; S71 → F11, F12 ; S72 → F01,
  E13, E14 ; S73 → F10 ; S88 → E08 ; S89 → S05 ; S90 → O03, F02, F03 ; S93 → F06 ; S96 → U01, S09).
  S23 sous sa forme 2 exacte (`ACTIVITES_EXCLUES` redéfinie dans l'enveloppe) n'est pas jouée : toute
  réécriture de l'argument de `open` y est déjà refusée par la forme de l'enveloppe (P08 à P10) ;
- `lire-exports` pour D05, P01, P02 (un import de la sonde ou du paquet en haut de fichier) : refusés par
  `verifier-imports` dans `npm run verifier` ; la contre-épreuve « App.js importe la sonde » a été mesurée
  par la construction (passation 2).

## Les fichiers

Tout est dans `/tmp/claude-0/s/356276643999/scratchpad/2c-4/epreuve-2c-4a/` : `sabotages.py` (les 103,
avec leurs ancres), `banc.py` (le harnais), `banc-resultats.json` et `banc.log` (les verdicts et les lignes
« ✘ »), `paquet.sh` et `poser.py` (les exports), `fermetures.py` et `fermetures-hors-devis.mjs` (les
fermetures prototypes), `tableau.md`.

## Le tableau complet

« Ce qui le refuse » : la vérification nommée (les six premières lignes « ✘ » de chaque contrôle, sans les
deux rouges de charge). Pour `verifier-atelier`, c'est le cliquet du linter (une alerte de plus : une
variable devenue inutile).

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
