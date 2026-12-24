# 2c-4a — le banc de sabotages (22/12/2026)

Branche `claude/vibrant-heisenberg-gfibrv`, commits jugés : `78a9cf1..f2f3849`
(`b1f8bd0`, `5a03664`, `e229c8f`, `7add9b5`, `f2f3849`). Cahier : `docs/travail-2c-4/6-cahier-v2.md`
(§3.1, §4.2, §4.8, §6.1, §6.7, §6.11.1, §7). Rien n'a été écrit dans le dépôt, ni sur la vraie base.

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
| …verts partout | **8** |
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
- les sabotages du cahier qui visent 2c-4b (S1 à S20, S25, S33 à S67, S69 à S99 hors ceux joués ici sous
  une autre forme) : leur code n'existe pas encore ;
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

