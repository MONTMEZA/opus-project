# Banc de sabotages de 2c-4b — « Envoyer à votre client »

Écrit le 23/12/2026 (vers 05 h, heure de Paris), sur `5da8223`, le dernier
commit de 2c-4b (`git log d3a64ff..HEAD` : dix commits). Le dépôt n'a PAS été
modifié : chaque sabotage a été posé dans un `git clone` neuf sous `/dev/shm`,
avec un lien vers `node_modules`, puis effacé. Aucune base, aucun téléphone.

## 1. En une page

| | |
|---|---|
| sabotages posés, UN par clone | **180** (série B : 116 ; série C : 61 ; série 3 : 3) |
| refusés par `npm run verifier` (code 1) | **156** |
| verts à `npm run verifier` (code 0) | **24** |
| dont : refusé par `lire-exports` (le job `verifier` de GitHub) | 1 (B112b) |
| dont : sans effet ou ÉQUIVALENT, prouvé | 3 (B112, C08, C26) |
| **constats** (un défaut réel que rien ne refuse) | **20 verts + 2 refusés par le seul cliquet du linter = 22** |
| … graves | **4** : B42, B72, B77, C01 |
| … moyens | **11** : B35, B37, B39, B73, B73b, B81, B85, B128, B128b, B129, C52 |
| … mineurs | **7** : B09, B40, B45b, B105, C17, C47, C62 |

**Les quatre graves ont la même forme** : un défaut de la FICHE ou du
VOLET (l'écran), là où `verifier-devis` ne fait pas tourner le code mais lit
l'arbre ; la chaîne pure (`envoi-devis.js`), elle, est très bien gardée —
des 96 sabotages qui ne touchent qu'elle, trois seulement passent (C17,
C47, C62), tous mineurs, plus deux mutations équivalentes (C08, C26).

- **B77** : l'alerte de l'attestation finie (Q4 = B) calculée au jour de la
  VALIDATION au lieu d'aujourd'hui — elle ne se déclenche alors JAMAIS ;
- **B72** : le volet ne rend plus les alertes (pièce manquante, attestation
  finie), le reste est intact ;
- **B42** : la feuille de partage ouverte par un effet dès « prêt », sans le
  second appui — par-dessus les alertes, qu'on ne voit plus ;
- **C01** : la fiche glisse les assurances de « Mon entreprise » dans le
  bloc relu : l'envoi part avec une attestation que la page ne cite pas
  (contraire à Q4 = B et à T7).

**Chaque constat a sa fermeture, ÉPROUVÉE dans un clone** : rouge sur le
sabotage, verte sur le dépôt propre (`5da8223`, relancée au début de la
reprise : code 0). Deux familles, qui ne sont PAS dans le dépôt (ce banc ne
modifie rien) :

- **K1 à K12** (`banc-4b/fermetures.mjs`, `formes.mjs`,
  `formes-attendues.json`) : la méthode de 4b.16 et de F.8 quater — figer
  ENTIÈRE, imprimée par TypeScript sans commentaires, la forme d'une
  fonction de la fiche ou du volet. Elles ferment les 19 constats de
  l'écran ; leur prix : toute retouche légitime de ces fonctions demande de
  refiger la forme EN LE DISANT ;
- **KC1 à KC3** (`banc-4b/fermetures2.mjs`) : elles FONT TOURNER
  `preparerLEnvoi` et `contenuDuVolet` avec de faux outils sur un bloc
  minimal fabriqué ici (un témoin, KC0, prouve d'abord que ce bloc se
  prépare). Elles ferment les trois constats de la chaîne et du volet pur.

## 2. La méthode, et la reprise

**Un sabotage** = une liste de remplacements (un texte ancien, présent
EXACTEMENT une fois dans son fichier, par un texte nouveau), posés dans
`/dev/shm/b4b-<id>`, un clone neuf de `/home/user/opus-project` avec
`node_modules` en lien. Puis `npm run --silent verifier` (les 60 contrôles),
`TMPDIR` propre au clone, trois clones à la fois. Le code de sortie et les
lignes « ✘ » de chaque contrôle sont relevés (`banc-4b/sorties/<id>.json`,
la sortie entière dans `<id>.log`). Pour six sabotages qui touchent le
paquet (B64, B67, B69, B112, B112b, C44), les quatre exports (iOS publié
avec `--clear`, Android, navigateur avec les cartes, iOS de développement)
puis `lire-exports` (`sorties/<id>-lire-exports.log`).

**La reprise.** Une première passe (cette nuit, jusqu'à 02 h 15) avait posé
les 116 sabotages de la série B, joué `npm run verifier` sur chacun, et
éprouvé les fermetures K ; le conteneur a redémarré à 02 h 15 (`/dev/shm`
vidé), avant ce rapport. Cette reprise a relu ses sorties (toutes
présentes), ajouté la série C (61 sabotages : les S-ids du cahier v3 §7 que
la série B n'avait pas posés, et d'autres que le diff suggère), la série 3
(trois de plus : deux formes de S25 mieux posées que C26, et B112b), éprouvé
KC1 à KC3, prouvé deux équivalences, puis écrit ce rapport. Rien n'a été
joué deux fois, sauf B81 (son premier passage, gardé sous `B81-premier`,
n'avait rougi que par `verifier-adresse`, qui appelle le réseau) et B112b
(interrompu par le redémarrage).

**Trois bruits, écartés exprès :**

- **`lire-exports` rougit TOUJOURS d'une ligne dans un clone** : « ni le
  chemin du dépôt (« /dev/shm/… »), ni un fichier joint servi depuis hors du
  dépôt ». C'est le lien symbolique `node_modules` (CLAUDE.md, M0 :
  Metro grave `/assets/_________…` dans le `.hbc`). Mesuré sur un clone
  PROPRE (`banc-4b/exports-controle.log`, `sorties/propre-lire-exports.log`) :
  cette ligne, et elle seule. Elle n'entre dans aucun verdict ;
- **`verifier-adresse`** appelle la vraie Base Adresse : un échec de lui seul
  se rejoue (B81) ;
- **la ligne « Relire » de `verifier-devis`** mesure de vraies
  millisecondes et rougit parfois sous la charge (CLAUDE.md, 2c-3b-4b) :
  vue dans B67 et B120, jamais seule.

**Un refus du seul cliquet du linter n'est pas une garde** (« une garde de
linter se consomme », CLAUDE.md 2c-3a) : B128 et B129 n'ont été refusés que
par « 33 alerte(s) (plafond 32) » ; ils sont comptés parmi les constats.

## 3. Les constats

Pour chacun : ce qui est posé ; ce qu'il fait (LU dans le code, DÉDUIT —
rien n'a tourné sur un téléphone) ; la PREUVE (le verdict, puis la
fermeture éprouvée) ; la fermeture proposée.

### 3.1 Les graves

**B77 — le jour de l'alerte de la décennale est celui de la VALIDATION
(grave).** Posé dans la fiche, `lancerLaPreparation` : `jour: () =>
jourAParis(new Date(lu.devis.remisLe || Date.now()))` au lieu de
`jourAParis(new Date())`. Effet (DÉDUIT) : la page ne cite que les
décennales valables au jour de l'instantané (`piecesCiteesParLaPage`), qui
EST le jour de la validation ; `alerteDecennale` juge « finie » une fin
AVANT le jour qu'on lui donne : elle ne rend donc plus jamais rien. Q4 = B
(le volet signale qu'une attestation a pris fin, le bouton devient « … quand
même ») et la phrase des CGU (« y compris quand Opus vous signale … qu'une
attestation a pris fin ») ne sont plus tenues, en silence.
Preuve : `sorties/B77.json`, code 0 ; `fermetures-eprouvees.json` : K4
rouge. Fermeture : **K4** (`lancerLaPreparation` figé entier, chaque outil
et sa valeur). Plus robuste, et à décider : sortir la construction des
outils de la fiche dans une fonction pure que `verifier-devis` fasse
tourner avec une horloge fixée.

**B72 — le volet ne rend plus les alertes (grave).** Posé dans
`VoletEnvoi.js` : le groupe `alerte` rend `null`. Effet (DÉDUIT) :
`contenuDuVolet` produit bien les alertes (une pièce manque, sa raison, le
coût, l'attestation finie) — l'écran ne les montre plus ; seul le bouton dit
encore « … quand même ». C'est l'affichage même que Q3 = B et Q4 = B ont
décidé (garantie 30, T31). Preuve : `sorties/B72.json`, code 0 ; K10 rouge.
Fermeture : **K10** (`VoletEnvoi` figé entier). À savoir : `mesure-devis`
(au navigateur, hors de `npm run verifier` et de GitHub) vérifie « aucune
boîte d'alerte » sur les états d'exemple qui en portent (LU dans sa section
2c-4b, `scripts/mesure-devis.mjs`) : il le verrait probablement — NON JOUÉ.

**B42 — la feuille ouverte par un effet, sans le second appui (grave).**
Posé dans la fiche : un `useEffect` qui appelle `toucherUnBouton({ evenement:
'ouvrir' })` dès que l'étape vaut `pret` (la forme indirecte de S20). Effet
(DÉDUIT) : la feuille de partage s'ouvre d'elle-même à la fin de la
préparation, par-dessus le volet ; au retour, le volet est en `fini`, qui ne
montre plus les alertes. L'artisan n'a donc jamais devant les yeux la pièce
qui manque ni l'attestation finie avant de choisir l'application —
exactement ce que la garantie 5 (« jamais la feuille sans un appui ») et
Q3 = B / Q4 = B protègent. Preuve : `sorties/B42.json`, code 0 ; K2 et K7
rouges. Fermeture : **K2** (les effets de la fiche figés, en nombre et en
forme) et **K7** (`ouvrirLaFeuille`, `ouvrirDepuisLeBouton` et
`toucherUnBouton` nommés à leurs quatre places, et nulle part ailleurs).
La lecture transitive actuelle (4b.17) voit l'appel direct d'`ouvrirLaFeuille`
dans un effet (B41, refusé), pas un appel par `toucherUnBouton`.

**C01 — les assurances de « Mon entreprise » glissées dans le bloc relu
(grave).** Posé dans la fiche : `relireLeBloc` appelle `api.relireLeBloc`,
puis `api.monEmetteur()`, et remplace `bloc.instantane.assurances` par
celles d'aujourd'hui. Effet (DÉDUIT, `monEmetteurSupabase` rend bien
`assurances`, l.2313 d'`api.js`, LU) : `piecesCiteesParLaPage` juge alors les
attestations ACTUELLES au jour de l'instantané — une attestation renouvelée
depuis part à la place de (ou avec) celle que la page cite, une attestation
retirée depuis disparaît. C'est la règle que Q4 = B a écartée (T7 : jamais
« Mon entreprise »), et la liste fermée `OUTILS_DE_L_ENVOI` ne la voit pas :
la lecture passe par un outil AUTORISÉ. Preuve : `sorties/C01.json`, code 0 ;
`fermetures-eprouvees-2.json` : K4 et K8 rouges. Fermeture : **K4**, et
**K8** (la liste FERMÉE des `api.<nom>` de la fiche : `monEmetteur` n'y est
pas). Le même trou, en mineur : B09 et B85 ci-dessous.

### 3.2 Les moyens

**B35 — la fiche n'exécute pas « rendreVerrouLocal » (moyen).** Le verrou
local reste tenu après la préparation : « Envoyer » (`verrouLocalPris`),
« Rouvrir », « Supprimer ce devis », « Ranger le document » ne font plus
RIEN jusqu'à la réouverture de la fiche — des boutons actifs et muets
(DÉDUIT). Preuve : `B35.json` code 0 ; K1 rouge. Fermeture : **K1**
(`executerUnOrdre` figé entier : chaque ordre ET son corps).

**B37 — « ‹ Devis » en préparation n'arrête pas les téléchargements
(moyen).** L'ordre `abandonner` n'appelle plus `abort()` : les
téléchargements continuent, le verrou du devis n'est rendu qu'à leur fin
(T4 : « ‹ Devis » le rend aussitôt) — une suppression juste après dit
« Un autre geste est en cours » ; le démontage non plus n'arrête plus rien
(DÉDUIT ; la machine efface ensuite le dossier du résultat tardif).
Preuve : `B37.json` code 0 ; K1 rouge. Fermeture : **K1**.

**B39 — la fiche n'exécute pas « effacerDossier » (moyen).** Les fichiers
préparés (le PDF, qui porte le nom et l'adresse du client) restent dans
`Paths.cache/devis-envois/` après le démontage de la fiche, jusqu'à la
prochaine purge : sortie de « Mes devis », préparation suivante,
déconnexion, démarrage. Quitter la fiche par la barre du bas ne passe pas
par la sortie de « Mes devis » (garantie 11, DÉDUIT). Preuve : `B39.json`
code 0 ; K1 rouge. Fermeture : **K1**.

**B73 — le volet n'affiche que la première ligne de la liste des fichiers
(moyen).** « Fichiers préparés » ne montre que le devis ; les pièces qui
partiront aussi ne sont pas dites (la feuille de partage les montre
ensuite). Preuve : `B73.json` code 0 ; K10 rouge. Fermeture : **K10**.

**B73b — le volet n'affiche que la première alerte (moyen).** « Une pièce
que cite ce devis n'a pas pu être préparée… » reste ; la pièce, sa raison,
le coût, et — s'il y en a — l'alerte de l'attestation finie qui suit,
disparaissent (DÉDUIT de l'ordre de `alertesDuPret`). Preuve : `B73b.json`
code 0 ; K10 rouge. Fermeture : **K10**.

**B81 — l'adresse signée d'une pièce gardée d'une préparation à l'autre
(moyen, S17).** Une adresse d'une minute réutilisée : au-delà, le
téléchargement est refusé (400), la liste dit la pièce présente, et la
préparation s'arrête sur « téléchargement impossible » à chaque nouvel
essai ; en deçà, le réseau de diffusion peut servir un fichier périmé (la
comparaison taille et empreinte le refuserait). Preuve : `B81.json` code 0
(et `B81-premier.json`, rouge par le seul réseau) ; K4 rouge. Fermeture :
**K4**. (Les faux outils de 4b.10 attendent une adresse neuve à chaque
appel DE LA CHAÎNE ; la mise en cache est dans la fiche, qu'ils ne voient
pas.)

**B85 — le bloc de la fiche pas relu à la préparation (moyen, S84).**
`relireLeBloc` rend le bloc gardé par la fiche : après un second rangement
(un bloc récrit), la préparation compare le document à l'ancienne empreinte
et s'arrête sur « document différent » jusqu'à la réouverture (CTL-17,
DÉDUIT). Preuve : `B85.json` code 0 ; K4 et K8 rouges. Fermeture : **K4**.

**B128 — « ‹ Devis » du volet inerte (moyen ; refusé par le SEUL cliquet du
linter).** `onPress={() => {}}` : plus aucune sortie du volet pendant la
préparation (l'abandon) ni pendant une feuille qui ne répond pas (le module
natif peut ne jamais rendre la main, T4) — sinon quitter la fiche. Le seul
refus : `verifier-atelier`, « 33 alerte(s) (plafond 32) » (le paramètre
`onRetour` devenu inutilisé), une garde qui se consomme. Preuve :
`B128.json` ; K10 rouge. Fermeture : **K10**.

**B128b — « ‹ Devis » sur un appui LONG seulement (moyen).** La même
impasse, sans même l'alerte du linter. Preuve : `B128b.json` code 0 ; K10
rouge. Fermeture : **K10**.

**B129 — le second appui lit l'état du RENDU, pas la référence (moyen ;
refusé par le seul cliquet).** `voletApres(envoi, …)` au lieu de
`envoiRef.current` : un double appui rapide, avant le rendu suivant, voit
encore `pret` et `feuilleEnCours: false` — deux `ouvrirLaFeuille` pour le
même jeton (garantie 5, DÉDUIT). Le seul refus : l'alerte de
`react-hooks` comptée par le cliquet. Preuve : `B129.json` ; K3 rouge.
Fermeture : **K3** (`ouvrirDepuisLeBouton` figé entier).

**C52 — la fiche n'exécute pas « annoncer » (moyen).** VoiceOver ne dit
plus rien : ni la première alerte en arrivant sur le volet prêt (une pièce
manque), ni l'issue de la feuille (E12, DÉDUIT). Preuve : `C52.json` code 0 ;
K1 rouge. Fermeture : **K1**.

### 3.3 Les mineurs

**B09 — la fiche relit « Mon entreprise » « pour information » avant la
préparation (mineur, S113).** Un `api.monEmetteur()` dont le résultat est
ignoré : rien ne change aux pièces, une lecture de trop — mais c'est la
porte de C01. Preuve : `B09.json` code 0 ; K4 et K8 rouges. Fermeture : **K8**.

**B40 — la génération pas relue au second appui (mineur, S62).** La
génération ne monte qu'à la déconnexion (`effacerLesDevisValides`), qui
démonte OpusApp ; et l'enveloppe recompte les fichiers avant d'ouvrir
(`nomsDans`, « fichiers absents ») : une troisième garde tient (DÉDUIT).
Preuve : `B40.json` code 0 ; K3 rouge. Fermeture : **K3**.

**B45b — après une suppression qui a retiré le document, « Envoyer » reste
affiché (mineur).** `etatDuGeste` oublie `aRangerForce` ; la chaîne refuse
proprement (`documentAbsentEnvoi`) et la fiche se relit (DÉDUIT). Un bouton
qui ne devrait pas être là, sans dommage. Preuve : `B45b.json` code 0 ; K6
rouge. Fermeture : **K6** (`etatDuGeste` figé).

**B105 — `BtnOutline` ignore `disabled` (mineur, S96).** Quatre usages avec
`disabled` (« Rouvrir » et son « Réessayer », les deux flèches de l'écran
des exemples) ; « Rouvrir » regarde de toute façon `verrou.current`, les
flèches bornent leur rang : aucun effet visible, mais VoiceOver ne dit plus
« estompé » (LU). Preuve : `B105.json` code 0 ; K12 bis rouge. Fermeture :
**K12 bis**.

**C17 — le bloc d'un AUTRE devis accepté par la préparation (mineur).** La
garde `devis_id` / `pro_id` de `preparerSousLeVerrou` retirée : une seconde
garde, la première vivant dans `api.relireLeBloc` (l.4369, qui compare
l'identifiant du devis lu) — que rien ne fait tourner non plus. Preuve :
`C17.json` code 0 ; `fermetures-eprouvees-2.json` : KC1 rouge. Fermeture :
**KC1** (un bloc relu d'un autre devis, ou d'une autre entreprise, même
cohérent avec lui-même : `refusBlocIllisible`).

**C47 — le verrou du devis rendu DÈS LE DÉBUT de la préparation (mineur).**
`rendreUneFois()` appelé juste après `prendre`. Le verrou LOCAL de la fiche
bloque déjà la suppression et le rangement de cette fiche, et un devis
validé n'a qu'une fiche : aucun effet visible aujourd'hui (DÉDUIT). Les
faux outils comptent « pris une fois, rendu une fois », pas le MOMENT.
Preuve : `C47.json` code 0 ; KC2 rouge. Fermeture : **KC2** (le verrou TENU
pendant chaque téléchargement).

**C62 — le volet afficherait la valeur d'un `refusInattendu` (mineur,
S25).** Aucune issue de la chaîne ne porte aujourd'hui de valeur sur ce
refus : défaut latent. Dès qu'une étape la remplit d'un `e.message` (C63),
4a.0 bis refuse (une seule lecture de `.message`, CTL-5). Preuve :
`C62.json` code 0 ; KC3 rouge. Fermeture : **KC3** (chaque refus dit la
phrase de sa clé, jamais sa valeur).

### 3.4 Ce qui est vert sans être un défaut

- **B112** — le `require` de l'écran des exemples du volet sous
  `STATUT === 'essai'` au lieu de `__DEV__` : le rendu `{__DEV__ && …}`
  tient, et le minificateur retire l'écran. Mesuré : la marque
  `DEV-2026-0742` absente du `.hbc` iOS publié du sabotage
  (`exports-controle.log`), `lire-exports` réduit à la ligne du clone.
- **B112b** — les DEUX gardes retirées : `npm run verifier` vert, mais
  **`lire-exports` refuse** (job `verifier` de GitHub) : « aucune des 18
  marques n'est dans le .hbc » (iOS et Android) et « ni … ni l'exemple du
  volet d'envoi » (navigateur). La garde existe, en CI seulement ;
  `verifier-apercu` H.4 (qui a refusé B111) ne voit pas ce `require`-là.
- **C08** — l'unicité des noms jugée avec les majuscules : ÉQUIVALENTE.
  Aucun nom fabriqué par `nomDuFichier` n'en égale un autre à la casse
  près (des mots fixes) : sur 59 448 listes d'entrées (jusqu'à six pièces,
  trois genres, sept extensions, essai ou non), 0 différence
  (`equivalences.log`).
- **C26** — la dernière ligne de `phraseDuRefus` changée : ÉQUIVALENTE pour
  toute issue de la chaîne (la branche des refus connus attrape
  `refusInattendu` avant) — 32 états, 0 différence (`equivalences.log`). S25
  a été reposé là où il mord : C62 (vert, plus haut) et C63 (refusé).

## 4. Ce que les contrôles refusent bien

- **`verifier-devis`** refuse 141 des 156 (113 à lui seul) : la section 2c-4b
  fait tourner la chaîne sur des dizaines de préparations et compare à des
  oracles écrits à part. Toute la règle des PIÈCES (S1, S3 à S6, S55 à S57,
  S7 par la page), la COMPARAISON (S12, S13, S14, S16, S65, la taille), les
  ABSENCES et les MANQUANTES (S15 dans ses deux formes, S109, S110, S114
  voisin), les ÉCHECS (S80 à S82, `classerUnEchec`), les NOMS (S8 à S11,
  S76, T10 en ASCII, S83, S108), le MESSAGE (S49, S67, S78, S100), la FEUILLE
  (T6 « Annoter », S21 à S24, S98, S50, S111, S88), la MACHINE (garanties
  5, 12, 13, S34 à S37, S52, S89, S91 à S93, T21), le VOLET pur (S41, S42,
  S48, S59, S66, S74, S86, S99, S101 à S107, S112), et dans la fiche ce que
  4b.17 lit (S39, S40, S53, S61, S77, S85, S96 f2, le signal).
- **`verifier-legal`** : les deux phrases des CGU changées d'un mot (B59,
  B60), la `VERSION` restée ou montée sans son bloc (B61, B62), une phrase
  de §8.2 qui fait transmettre Opus (B122), « Ce que nous collectons » qui
  garderait la date d'un envoi (C60, contraire à Q2 = A), un texte de
  l'envoi changé ou ajouté (B57 « Devis envoyé », B58, C37, C38).
- **`verifier-imports`** : `react-native-share` hors de son enveloppe (B64 à
  B67, S26 à S30), la sonde remise (B68), un `require` sorti du `try`
  (B115), le paquet jamais chargé (C44).
- **`verifier-stockage`** : un `download()` authentifié (C57), un `list` de
  plus sur `documents` (C58), le chemin `object/authenticated` (C59), une
  adresse d'une heure (B80).
- **`verifier-apercu`** : `envoi-devis` importé par l'aperçu (B70, H.2), la
  page changée par l'extraction (C02 : B.15, C.11, K.1, H.6), un autre
  nombre de pièces annoncé (C56), le libellé de l'exemple du volet lu hors
  du ternaire `__DEV__` (B111, H.4) ; **`verifier-etats`** : un rejet de
  téléchargement pris pour une coupure (B19) ; **`verifier-pieces`** :
  « assurance décennale » écrit à la main (B96) ; **`verifier-agent-nom`** :
  la fenêtre du nom de l'agent sur la fiche (B86).
- **`lire-exports`** (GitHub) : le paquet du partage absent du `.hbc` (C44),
  l'écran des exemples du volet dans le paquet publié (B112b), le jumeau web
  qui charge le paquet (B67), `react-native-share` importé en haut (B64).

## 5. La couverture du cahier v3 §7

Chaque S1 à S114 a au moins un sabotage, sauf quatre, avec leur raison :
**S47 et S75** sont retirés par le cahier (Q4 = B) ; **S31**
(`essai-du-partage.js` importé dans « Mes devis ») n'a plus d'objet depuis
le retrait de la sonde — sa forme de 2c-4b est **B68** (la sonde restaurée,
refusée par 4a.11 et `verifier-imports`) ; **S70** (« l'ouverture d'une
fiche n'efface pas ») : la fiche s'ouvre depuis « Mes devis », et c'est la
sortie de « Mes devis » qui efface — sa forme est **B49**, refusée (4a.11).
Les formes doubles du cahier (CTL-14) ont été jouées toutes les deux pour
S15, S16, S21, S66, S74, S90, S102, S104 et S106 ; S25 l'a été sous trois
formes (C26, équivalente ; C62 ; C63), S58 sous trois (B08, B09 — c'est
S113 —, et C01, par un outil autorisé), S18 sous deux formes voisines (C57,
C59). Pour S20, S23, S24, S28, S99, S100 et S108, une seule des deux
formes a été posée (la liste en §6).

## 6. Ce qui n'a PAS été fait

- **les NEUTRALISATIONS** que le cahier demande en plus (§7, fin : le défaut
  ET la vérification qui le garde, retirés ensemble — S12, S15, S20, S24,
  S35, S44, S52, S55 à S57, S60, S80, S48, S100, S101, S105, S108, S114) :
  pas jouées. Elles diraient quelles vérifications sont la SEULE garde de
  leur défaut ;
- **`mesure-devis`** (au navigateur) n'a tourné sur aucun sabotage ; il
  verrait probablement B72 (« aucune boîte d'alerte », LU), et peut-être
  B73b et B128b — non établi ;
- les formes qui manquent : S20 f1 (`ouvrirLaFeuille` appelée directement
  dans un effet ; sa voisine B41, à la fin de la préparation, est refusée),
  S23 f1 (les noms courts dans `optionsDuPartage`), S24 f2 (l'adresse signée
  passée directement à `ouvrirLaFeuille`), S28 f1 et f3
  (`TurboModuleRegistry`, `` get(`RNShare`) ``), S99 f1, S100 f2 (la
  manquante passée dans `fichiers` avec un drapeau), S108 f2 (l'extension du
  chemin), S18 en `downloadFileAsync` avec un en-tête `Authorization` : pas
  posées ;
- **les fermetures ne sont PAS dans le dépôt** : ce banc ne modifie rien.
  Les mettre dans `verifier-devis` est une décision (le prix des formes
  figées, plus haut) ;
- rien sur l'iPhone, rien sur la vraie base ; tous les effets décrits sont
  DÉDUITS du code, sauf ce que disent les exports (B112, B112b, C44).

## 7. Les fichiers

Tout est sous `/tmp/claude-0/s/356276643999/scratchpad/2c-4/construction-2c-4b/banc-4b/` :

| fichier | ce qu'il est |
|---|---|
| `sabotages.py`, `sabotages2.py`, `sabotages3.py` | les 180 sabotages (id, nom, référence, remplacements) |
| `banc.py`, `banc2.py`, `banc3.py` | le banc (un clone, le sabotage, `npm run verifier`, les exports) |
| `sorties/<id>.json`, `sorties/<id>.log` | le verdict et la sortie entière de chacun ; `<id>-lire-exports.log` pour les six du paquet |
| `principal.log`, `suite.log`, `suite2.log`, `suite3.log` | les journaux des passes |
| `fermetures.mjs`, `formes.mjs`, `formes-attendues.json` | K1 à K12 ; `eprouver-fermetures.py` et `fermetures-eprouvees.json` (série B) |
| `fermetures2.mjs` | KC0 à KC3 ; `eprouver2.py` et `fermetures-eprouvees-2.json` (C01, C08, C17, C26, C47, C52, C62) |
| `equivalences.mjs`, `equivalences.log` | les preuves de C08 et C26 |
| `exports-controle.sh`, `exports-controle.log`, `sorties/propre-lire-exports.log` | le témoin des exports (un clone propre) et B112 |
| `tableau.py`, `tableau.md` | le tableau ci-dessous |

Les clones (`/dev/shm/b4b-*`, `ferm*-b4b-*`, `eq-*`, `exp*`) sont effacés.

## 8. Le tableau complet

Une ligne par sabotage : l'id, la référence au cahier, ce qui est posé, et
les vérifications qui le refusent (`<contrôle> <vérification>`), ou VERT.

| id | réf. | sabotage | refusé par |
|---|---|---|---|
| B01 | S1 | S1 la décennale oubliée quand engage_decennale est vide (export seul) | devis 4b.1 c, devis 4b.1 d, devis 4b.3, devis 4b.3 bis, devis 4b.10 a, devis 4b.10 b |
| B02 | S3 | S3 une décennale échue (ou toute décennale jointe) donnée avec la valable | devis 4b.1 c, devis 4b.1 d, devis 4b.3, devis 4b.10 c, devis 4b.10 d |
| B03 | S4 | S4 une pièce que la page ne cite pas : tous les signes rangés donnés, même sans travail couvert | devis 4b.1 c, devis 4b.1 d, devis 4b.3 |
| B04 | S55 | S55 la décennale prend le chemin du premier signe | devis 4b.1 c, devis 4b.1 d, devis 4b.3, devis 4b.3 bis, devis 4b.10 a, devis 4b.10 b |
| B05 | S57 | S57 le chemin d’un sous-traitant échangé avec celui d’un signe | devis 4b.1 c, devis 4b.3, devis 4b.3 bis, devis 4b.10 a, devis 4b.10 b, devis 4b.10 c |
| B06 | S5 | S5 un sous-traitant sans justificatif sauté en silence (ni fichier, ni manquante) | devis 4b.3, devis 4b.10 c |
| B07 | S6 | S6 l’ordre des pièces inversé | devis 4b.3, devis 4b.10 a, devis 4b.10 e |
| B08 | S58 | S58 f1 un outil qui lit « Mon entreprise » ajouté à la préparation (liste et fiche) | devis 4b.10 d |
| B09 | S113 | S113 la fiche relit « Mon entreprise » « pour information » avant la préparation | **VERT** |
| B10 | S12 | S12 l’empreinte calculée mais jamais comparée (dit « comparée ») | devis 4b.10 b |
| B11 | S13 | S13 l’eTag gardé avec ses guillemets | devis 4b.3, devis 4b.3 bis, devis 4b.10 a, devis 4b.10 b, devis 4b.10 e |
| B12 | S16 | S16 f1 une pièce trouvée mais différente, acceptée | devis 4b.10 b |
| B13 | S16 | S16 f2 une pièce trouvée mais différente, rangée parmi les manquantes | devis 4b.10 b |
| B14 | S65 | S65 une pièce comparée à l’empreinte du document (une autre pièce) | devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d, devis 4b.10 e |
| B114 | S12 bis | un fichier relu dont la TAILLE n’est pas comparée | devis 4b.10 b |
| B15 | S15 | S15 f2 une pièce absente de la liste ARRÊTE l’envoi (contraire à Q3 = B) | devis 4b.10 c, devis 4b.10 e |
| B16 | S15 | S15 f1 une pièce absente de la liste sautée en silence | devis 4b.10 c |
| B17 | S110 | S110 l’absence vue à la signature d’une pièce arrête l’envoi | devis 4b.10 c |
| B18 | S109 | S109 « absent » décidé par un téléchargement échoué (sans relire la liste) | devis 4b.10 b |
| B113 | S109 (PDF) | « absent » décidé par un téléchargement échoué du PDF (sans relire la liste) | devis 4b.10 b |
| B19 | S81 | S81 un rejet de téléchargement classé « réseau » | devis 4b.7, etats 6 rejets d’un téléchargement (dont les deux formes RELEVÉES sur l’iPho, etats …même la forme anglaise du délai, qu’`estUnProblemeDeReseau` prend pou, etats …et dans `classerUnEchec`, `estUnProblemeDeReseau` n’est appelé qu’UNE |
| B20 | S114 voisin | le PDF absent à la signature dit « pas de connexion » et la fiche ne se relit pas | devis 4b.10 b |
| B21 | S100 | S100 f1 le message nomme aussi les manquantes | devis 4b.10 c |
| B22 | S49 | S49 le message porte le total TTC (par le nom de l’entreprise) | devis 4b.10 a, devis 4b.14 |
| B23 | S67 | S67 le message porte une adresse https | devis 4b.9, devis 4b.14, legal 2c-4 |
| B126 | Q5 | le message (objet, corps) perdu au second appui | devis 4b.12 |
| B127 | garantie 16 | le message d’un devis d’essai sans sa ligne d’essai | devis 4b.9, devis 4b.10 e, devis 4b.13 |
| B24 | S76 | S76 le nom du fichier porte le nom du client | devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d, devis 4b.10 e |
| B25 | T10 | un nom non ASCII : « décennale » accentué dans le nom de l’attestation | devis 4b.5, devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d, devis 4b.10 e |
| B26 | T10 | un nom non ASCII accepté par estUnNomDeFichierPrepare | devis 4a.2 |
| B98 | S11 | S11 deux décennales au même nom | atelier 33 alerte(s) (plafond 32), devis 4b.5, devis 4b.10 d |
| B99 | S10 | S10 « (essai) » et l’essai d’après STATUT au lieu du bloc | devis 4a.0, devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d, devis 4b.10 e |
| B27 | T6 | MarkupAsPDF (« Annoter ») non exclu | devis 4a.1, devis 4a.4, devis 4a.4 ter |
| B28 | S21 | failOnCancel vrai | devis 4a.0 bis, devis 4a.4, devis 4a.9 |
| B29 | S21 | S21 f2 failOnCancel: true ajouté dans l’enveloppe par propagation | devis 4a.9, imports l’enveloppe `partage-devis.js` (CTL-4, S26, S27) : le paquet chargé UN |
| B30 | S22 | S22 saveToFiles passé dans les options | devis 4a.0 bis, devis 4a.4 |
| B31 | S23 | S23 f2 les actions exclues redéfinies en noms courts dans l’enveloppe | devis 4a.9, imports l’enveloppe `partage-devis.js` (CTL-4, S26, S27) : le paquet chargé UN |
| B32 | S98 | S98 l’enveloppe ne recompte plus les fichiers présents | devis 4a.9 |
| B120 | S50 | S50 optionsDuPartage accepte des adresses hors d’un même envoi | devis « Relire » touché pendant qu’une ligne s’écrit : la relecture lue AVAN, devis 4a.4 bis |
| B121 | garantie 11 | estUnDossierDEnvoi accepte un dossier de devis-valides | devis 4a.2 bis, devis 4a.3 bis |
| B115 | S27 | S27 le require du paquet hors du try | devis 4a.9, imports l’enveloppe `partage-devis.js` (CTL-4, S26, S27) : le paquet chargé UN |
| B69 | S88 | S88 « User did not share » remis dans issueDuPartage | devis 4a.0 bis, devis 4a.5 |
| B33 | garantie 5 | deux feuilles à la fois : « Ouvrir » laisse le volet en « prêt » | devis 4b.12 |
| B34 | S35 | S35 le verrou local tenu après la préparation, pendant la feuille (machine) | devis 4b.12 |
| B36a | T21 | la préparation continue en arrière-plan (machine : l’événement ignoré) | devis 4b.12 |
| B102 | S52 | S52 un résultat de feuille arrivé après « ‹ Devis » change l’écran | devis 4b.12 |
| B103 | S89 | S89 « fini » efface les fichiers | devis 4b.12 |
| B74 | S103 | S103 les alertes après la liste | devis 4b.11 a |
| B75 | S101 | S101 le bouton reste « Ouvrir la feuille » alors qu’une pièce manque | devis 4b.11 a |
| B76 | S48 | S48 l’alerte de l’attestation finie retirée (chaîne) | devis 4b.10 d |
| B78 | S99 | S99 f2 la phrase du coût d’une manquante pour un bloc d’essai | atelier 33 alerte(s) (plafond 32), devis 4b.11 a |
| B100 | S41 | S41 l’accord absent pour un client « pour son entreprise » | devis 4b.11 a |
| B87 | S37 | S37 le verrou du devis pas rendu sur un refus | devis 4b.10 b |
| B88 | S36 | S36 le verrou du devis pas pris pendant la préparation | devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d |
| B89 | S92 | S92 le verrou du devis rendu deux fois | devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d |
| B118 | S34 | S34 la génération pas relue avant « prêt » (chaîne) | devis 4b.10 b |
| B123 | S73 | S73 le délai d’un téléchargement pas passé (chaîne) | devis 4b.10 a |
| B43c | garantie 16 | l’essai jamais reconnu dans le bloc (statut mal écrit) | devis 4b.10 b, devis 4b.10 e |
| B44a | S39 | la préparation permise sur Android (garde de la chaîne) | devis 4b.10 b |
| B35 | S60 | le verrou local tenu après la préparation (la fiche n’exécute pas « rendreVerrouLocal ») | **VERT** |
| B36b | T21 | la préparation continue en arrière-plan (fiche : mauvais événement AppState) | devis D.2 quater |
| B37 | S71 | S71 « ‹ Devis » en préparation n’arrête pas les téléchargements (l’ordre « abandonner » sans effet) | **VERT** |
| B38 | S33 | S33 le démontage de la fiche n’envoie pas « demontage » (fichiers gardés) | devis F.8 quater |
| B39 | S69 voisin | la fiche n’exécute pas l’ordre « effacerDossier » | **VERT** |
| B40 | S62 | S62 la génération pas relue au second appui (celle de la préparation) | **VERT** |
| B41 | S61 | S61 la feuille ouverte à la fin de la préparation, dans le même appui | devis 4b.17 |
| B42 | S20 | S20 f2 la feuille ouverte par un useEffect, par une fonction intermédiaire | **VERT** |
| B43a | Q1 = A | le bouton d’un devis d’essai hors d’Opus Dev (la condition inversée) | devis 4b.17 |
| B43b | Q1 = A | l’essai permis à la chaîne partout (essaiPermis: true) | devis 4b.17 |
| B44c | S39 | le bouton rendu au navigateur (surIphone ≠ android) | devis D.3 ter, devis 4b.17 |
| B45b | S38 voisin | après une suppression qui a retiré le document, « Envoyer » reste affiché | **VERT** |
| B54 | S79 | S79 « Rouvrir » : l’absence relue dans la liste inversée | devis F.8 |
| B56 | SECURITE-1 | « Rouvrir » : un fichier arrivé après le démontage n’est plus effacé | devis F.8 |
| B77 | S48 f3 | le jour de l’alerte = le jour de la validation (l’attestation finie depuis ne déclenche rien) | **VERT** |
| B81 | S17 | S17 l’adresse signée d’une pièce gardée d’une préparation à l’autre | **VERT** (un premier passage, `B81-premier`, n’avait rougi que par `verifier-adresse`, le réseau) |
| B84 | S77 | S77 la préparation écrite en base | devis aucune écriture sur `devis` ni `devis_lignes` hors de la file : `ecrir |
| B85 | S84 | S84 le bloc de la fiche pas relu à la préparation | **VERT** |
| B93 | S85 | S85 rangerDepuisLaFiche dans un try … finally sans catch | devis 4b.17 |
| B104 | S53 | S53 l’envoi ouvert dans une FeuilleBas | devis 4b.17 |
| B71 | S97 | S97 les boutons du volet dans le défilement | devis 4b.17 bis |
| B72 | T31 | le volet n’affiche plus les ALERTES (manquantes, attestation finie) | **VERT** |
| B73 | garantie 31 | le volet n’affiche que la première ligne de la liste des fichiers | **VERT** |
| B73b | T31 | le volet n’affiche que la première alerte (pas la pièce qui manque) | **VERT** |
| B128 | T4, E9 | « ‹ Devis » du volet inerte (bloqué en « feuille » si la feuille ne répond pas) | atelier 33 alerte(s) (plafond 32) |
| B105 | S96 | S96 BtnOutline ignore disabled | **VERT** |
| B48 | S90 | S90 f2 la purge efface tout le cache (devis-valides compris) | devis 4a.8 |
| B50 | T21 | un téléchargement échoué laisse son fichier partiel | devis 4a.7 |
| B51 | CTL-15 | un téléchargement qui écrase un fichier déjà là (idempotent: true) | devis 4a.7 |
| B52 | S72 | S72 effacerLeDossier sans la garde du dossier d’envoi | devis 4a.8 |
| B92 | S73 | S73 un téléchargement sans délai (fichiers-envoi) | devis 4a.7 |
| B46 | S32 | S32 la déconnexion n’efface pas les envois | devis F.7, devis 4a.11 |
| B47a | S90 | S90 la purge du démarrage (montage) absente | devis 4a.11 |
| B47b | T23 | la purge de chaque connexion (start) absente | devis 4a.11 |
| B49 | CTL-21 | quitter « Mes devis » n’efface plus les envois | devis 4a.11 |
| B86 | S95 | S95 la fenêtre du nom de l’agent par-dessus la fiche d’un devis validé | agent-nom elle ne s’ouvre pas pendant le démarrage, ni sur la fiche d’un devis v |
| B112 | M0 | l’écran des exemples du volet chargé hors de __DEV__ (dans le paquet publié) | **VERT** — sans effet sur le paquet publié : le rendu `__DEV__ && …` tient (marque `DEV-2026-0742` absente du .hbc iOS, mesuré) : mutation sans effet |
| B111 | M0 | le libellé de l’exemple du volet lu hors du ternaire __DEV__ (Mes devis) | apercu H.4 |
| B80 | S63 | S63 l’adresse signée d’une pièce vaut une heure | devis 4b.16, stockage appels à adresseTemporaire hors de la liste fermée — manquent : src/li |
| B53 | S51 | S51 « Rouvrir » ne compare plus l’empreinte (seulement qu’elle se calcule) | devis F.8 bis |
| B57 | S44 | S44 « termine » dit que le devis a été envoyé | devis 4b.2, legal 2c-4 |
| B58 | S43 | S43 ficheFige redit « Rien n’a été envoyé à votre client. » | devis B.1, legal 2c-4 |
| B96 | S87 | S87 « assurance décennale » écrit en dur dans un texte de l’envoi (même rendu) | devis 4b.2, pieces aucun « extrait Kbis » ni « assurance décennale » écrit à la main |
| B59 | S45 | la CGU « Vos devis » changée d’un mot (transmettez → envoyez) | legal la CGU « Vos devis », MOT POUR MOT (approuvée le 16/12, et sa dernière, legal chaque phrase de §8.2 (13), en toutes lettres, une fois, JUSTE APRÈS s |
| B60 | S45 | la CGU « Bloquer quelqu’un » changée d’un mot (arrête → empêche) | legal « Bloquer quelqu’un » a EXACTEMENT le texte relu contre la base (28/10, legal chaque phrase de §8.2 (13), en toutes lettres, une fois, JUSTE APRÈS s |
| B61 | S46 voisin | la VERSION inchangée (2026-12-17) | legal S64, legal N24 |
| B62 | S46 | S46 la VERSION montée (2026-12-23) sans bloc d’historique à sa date | legal N24 |
| B122 | §8.3 | une phrase de §8.2 qui dit qu’Opus transmet | legal chaque phrase de §8.2 (13), en toutes lettres, une fois, JUSTE APRÈS s, legal « Les clients que vous enregistrez » (2c-4) : mot pour mot le texte re |
| B64 | S26 | S26 react-native-share importé en haut de la fiche | atelier 33 alerte(s) (plafond 32), imports expo-print, react-native-webview, @cantoo/pdf-lib, react-native-share,, imports au démarrage (211 fichiers chargés par les imports statiques depuis Ap |
| B65 | S28 | S28 f2 NativeModules.RNShare appelé depuis la fiche | imports aucun chemin détourné vers un module natif : ni `TurboModuleRegistry`, |
| B66 | S29 | S29 l’enveloppe importée avec .js (Metro la prendrait partout) | imports devis-pdf, AfficheurPdf, fichiers-envoi, partage-devis : jamais chargé |
| B67 | S30 | S30 le jumeau web charge le paquet | devis « Relire » touché pendant qu’une ligne s’écrit : la relecture lue AVAN, devis 4a.9 bis, imports expo-print, react-native-webview, @cantoo/pdf-lib, react-native-share,, imports le jumeau `partage-devis.web.js` ne charge RIEN (ni `import`, ni `requ |
| B68 | E23 | la sonde encore présente (essai-du-partage.js restauré) | devis 4a.11, imports 2c-4a |
| B70 | S54 | S54 envoi-devis importé par l’aperçu | apercu H.2, apercu I.1, atelier 33 alerte(s) (plafond 32) |
| B44b | S39 | la sonde du partage dit oui sur Android | devis 4a.9, imports l’enveloppe `partage-devis.js` (CTL-4, S26, S27) : le paquet chargé UN |
| B128b | T4, E9 | « ‹ Devis » du volet seulement sur un appui LONG (bloqué en « feuille » si elle ne répond pas) | **VERT** |
| B129 | garantie 5 | deux feuilles par un double appui : le second appui lit l’état du RENDU (pas la référence) | atelier 33 alerte(s) (plafond 32) |
| C01 | S2 | S2 l’envoi prend les assurances de « Mon entreprise » au lieu du bloc (la fiche les glisse dans le bloc relu) | **VERT** |
| C02 | S7 | S7 l’extraction change la page : les signes retenus rangés à l’envers (piecesDeLaComposition, commune à la page et à l’envoi) | apercu C.11 a, apercu H.6, apercu K.1 bis, apercu B.15, devis 4b.1 b, devis 4b.1 c, devis 4b.3, devis 4b.10 a, devis 4b.10 c, devis 4b.10 e |
| C03 | S56 | S56 tous les signes prennent le chemin du premier | devis 4b.1 c, devis 4b.3, devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 e |
| C04 | S8 | S8 le nom d’une pièce garde le nom du fichier rangé (le chemin) | devis 4b.10 a, devis 4b.10 e |
| C05 | S9 | S9 l’extension tirée du chemin même quand le type relu est connu | devis 4b.4, devis 4b.10 c, devis 4b.10 e, devis 4b.13 |
| C06 | S83 | S83 un type inconnu devient jpg (le défaut de typeDeFichier) | devis 4b.4, devis 4b.10 c |
| C07 | S108 | S108 f1 une pièce d’un type hors liste téléchargée quand même (donnée en PDF) | devis 4b.10 c |
| C08 | CTL-15 | l’unicité des noms jugée avec les majuscules (DestinationAlreadyExists possible) | **VERT** — mutation ÉQUIVALENTE (59 448 listes de noms : 0 différence) |
| C09 | T10 | un nom de fichier préparé accepte la barre oblique (un niveau de dossier de plus) | devis 4a.2, devis 4a.4 bis |
| C10 | S14 | S14 un eTag à tiret comparé comme un MD5 (refus à tort) | atelier 33 alerte(s) (plafond 32), devis 4b.3 bis, devis 4b.10 e |
| C11 | T11 | l’avis « seule la taille a pu être comparée » jamais montré | devis 4b.8 |
| C12 | S64 | S64 l’adresse d’AVANT (celle du devis) passée au téléchargement de la première pièce | devis 4b.10 a, devis 4b.10 b, devis 4b.10 c, devis 4b.10 d, devis 4b.10 e |
| C13 | S80 | S80 un rejet « status 400 » d’un téléchargement classé absent | devis 4b.7 |
| C14 | S82 | S82 DestinationAlreadyExists classé réseau | devis 4b.7, devis 4b.10 b |
| C15 | CTL-17 | le devis disparu (OP027 dans une lecture rendue) dit « refusBloc » | devis 4b.10 b |
| C16 | T20 | « pas de connexion » dit sans preuve après une relecture du bloc ratée | devis 4b.10 b |
| C17 | garantie 3 | le bloc d’un AUTRE devis accepté par la préparation | **VERT** |
| C18 | CTL-1 | une pièce hors du dossier de l’entreprise acceptée (CTL-1) | atelier 33 alerte(s) (plafond 32), devis 4b.3 bis |
| C19 | garantie 1 | le chemin du document du bloc pas vérifié | devis 4b.3 bis |
| C20 | S59 | S59 une attestation finie arrête l’envoi (un refus au lieu de l’alerte) | devis 4b.10 d |
| C21 | S105 | S105 l’alerte calculée sur les pièces du BLOC (une attestation finie ET introuvable dite préparée) | devis 4b.10 c |
| C22 | S104 | S104 f1 une fin ÉGALE au jour jugée finie | devis 4b.6, devis 4b.10 d |
| C23 | S104 | S104 f2 l’alerte jugée au MOIS (la veille, dans le même mois, jugée en cours) | devis 4b.6 |
| C24 | S102 | S102 f2 « … quand même » pour des décennales en PARTIE finies (quandMeme vrai) | devis 4b.6, devis 4b.10 d |
| C25 | S102 | S102 f1 « … quand même » sans alerte (dès qu’un avis s’affiche) | devis 4b.11 a |
| C26 | S25 | S25 le détail technique d’un refus affiché dans le volet | **VERT** — mutation ÉQUIVALENTE (la ligne changée n’est atteinte par aucune issue de la chaîne : 32 états, 0 différence) ; S25 reposé en C62 et C63 |
| C27 | S42 | S42 l’avertissement d’essai du volet d’après STATUT | devis 4a.0, devis 4b.11 a, devis 4b.13 |
| C28 | S66 | S66 f2 la raison d’une manquante remplacée (sans fichier dit « introuvable ») | devis 4b.11 a, devis 4b.13 |
| C29 | S66 | S66 f1 le volet nomme une autre pièce (un signe dit « sous-traitant ») | devis 4b.13 |
| C30 | S74 | S74 f1 l’accord présent pour un bloc d’essai | devis 4b.11 a |
| C31 | S74 | S74 f2 l’accord absent pour une réponse « à quel titre » VIDE hors essai | devis 4b.11 a |
| C32 | S86 | S86 « Réessayez » sans le bouton (pour un refus réseau) | devis 4b.11 b |
| C33 | S106 | S106 f1 la phrase du coût de la DÉCENNALE pour un justificatif de label manquant | devis 4b.11 a |
| C34 | S106 | S106 f2 les deux phrases du coût, toujours | devis 4b.11 a |
| C35 | S107 | S107 labelAvantSignature ET coutLabelManquant ensemble | atelier 33 alerte(s) (plafond 32), devis 4b.11 a |
| C36 | garantie 5 | « Annuler » du volet ouvre la feuille (le mauvais événement) | devis 4b.11 a |
| C37 | T22 | « terminé » et « fermé » échangés dans le volet | devis 4b.11 b, devis 4b.13, legal 2c-4 |
| C38 | S112 | S112 une clé que la v3 retire (refusPieceAbsente) laissée dans TEXTES_DE_L_ENVOI | devis 4b.2, legal 2c-4 |
| C39 | S111 | S111 urlsPourLaFeuille reçoit le nom d’une manquante | devis 4b.12 |
| C40 | S78 | S78 une phrase de droit (un délai chiffré) dans le message | devis 4b.9 |
| C41 | S24 | S24 f1 une adresse https acceptée dans urls (optionsDuPartage) | devis 4a.4 bis |
| C42 | S68 | S68 la sonde du module appelée et sa réponse ignorée | devis 4b.10 b |
| C43 | 4a | issueDuPartage : une feuille fermée (success: false) prise pour une action terminée | devis 4a.5, devis 4a.9 |
| C44 | T1 | le paquet du partage jamais chargé (require retiré) : la feuille ne s’ouvre plus | devis 4a.9, imports l’enveloppe `partage-devis.js` (CTL-4, S26, S27) : le paquet chargé UN |
| C45 | garantie 6 | telecharger accepte n’importe quel schéma d’adresse (file://) | devis 4a.7 |
| C46 | S91 | S91 « ‹ Devis » ne rend le verrou du devis qu’à la fin (l’écouteur d’abandon retiré) | devis 4b.10 b |
| C47 | S36 voisin | le verrou du devis rendu DÈS LE DÉBUT (une suppression concurrente passe) | **VERT** |
| C48 | S93 | S93 un abandon pendant la création du dossier le laisse sur le disque | devis 4b.10 b |
| C49 | T21 | le délai d’un téléchargement ne grandit plus avec la taille (30 s toujours) | atelier 33 alerte(s) (plafond 32), devis 4b.8, devis 4b.10 a |
| C50 | S40 | S40 le bouton rendu en démonstration | atelier 33 alerte(s) (plafond 32), devis 4b.17 |
| C51 | S96 | « Rouvrir » actif pendant la préparation (S96 f2 : occupee oublie l’envoi) | devis 4b.17 |
| C52 | E12 | la fiche n’exécute pas l’ordre « annoncer » (VoiceOver muet) | **VERT** |
| C53 | S40 | la préparation lancée en démonstration (demonstration: false passé à la chaîne) | devis 4b.17 |
| C54 | S71 | le signal de la préparation pas passé à la chaîne (« ‹ Devis » n’arrête rien) | devis 4b.17 |
| C55 | garantie 5 | « Ouvrir » passé par l’aiguillage ordinaire (l’ordre ouvrirLaFeuille jamais exécuté) | atelier 33 alerte(s) (plafond 32), devis 4b.17 |
| C56 | S94 | S94 l’aperçu compte les justificatifs des SIGNES seulement (un autre nombre que la page) | apercu H.2, atelier 34 alerte(s) (plafond 32), devis 4b.1 d |
| C57 | S18 | S18 f1 une pièce téléchargée par download() authentifié (au lieu d’une adresse signée) | devis 4b.16, stockage src/lib/api.js : storage.download() n'est pas dans la liste permise |
| C58 | S19 | S19 list sur `documents` dans une autre fonction | stockage `list` du stockage : 3 appel(s) — permis une fois par permission nommé |
| C59 | S18 | S18 f2 l’adresse d’une pièce : le chemin « authenticated » du stockage au lieu d’une adresse signée | devis 4b.16, stockage /storage/v1 dans src/ hors de ses deux places de storage.js — trouvé :, stockage téléchargement authentifié (object/authenticated) : src/lib/api.js › a, stockage appels à adresseTemporaire hors de la liste fermée — manquent : src/li |
| C60 | Q2 = A | « Ce que nous collectons » dit qu’Opus garde la date de chaque envoi (contraire à Q2 = A) | legal « CONFIDENTIALITE:Ce que nous collectons » : mot pour mot le texte rel, legal « Ce que nous collectons » ne change pas (Q2 = A) : il ne nomme ni l’e |
| C61 | §4.1.3 | poidsLisible arrondi au Mo entier (« 3 Mo » pour 2,6 Mo) | devis 4b.8, devis 4b.11 b |
| C62 | S25 | S25 f1 le volet affiche la valeur d’un refusInattendu (un texte venu d’ailleurs) | **VERT** |
| C63 | S25 | S25 f2 e.message d’une étape qui lève porté jusqu’au volet (la chaîne et le volet) | devis 4a.0 bis |
| B112b | M0 | M0 l’écran des exemples du volet sans AUCUNE de ses deux gardes __DEV__ (le require ET le rendu) | **VERT** pour `npm run verifier` ; refusé par `lire-exports` (job `verifier` de GitHub) : « aucune des 18 marques n’est dans le .hbc » (iOS et Android) et « ni … ni l’exemple du volet d’envoi » (web) |
