# Passation 3 — 2c-4b, après les commits 5 et 6 et le retrait de la sonde (constructeur 3 → constructeur 4)

Écrite le 22/12/2026. Branche `claude/vibrant-heisenberg-gfibrv`, tout est
ENVOYÉ (le dernier commit, `e412827`, est sur `origin`).

| commit | ce qu'il fait |
|---|---|
| `823b03f` (5/8) | l'écran : « Envoyer à votre client » sur la fiche d'un devis validé (`FicheDevisValide.js` + `VoletEnvoi.js`), « Rouvrir » à la même preuve (T12), la fenêtre de l'agent jamais sur la fiche (T2), les 30 états d'exemple du volet (Opus Dev) |
| `7fb7342` (6/8) | les textes de l'application : quatre textes de `devis.js`, les quatre phrases des pièces de l'aperçu (`etapes-apercu.js`), E20 dans `verifier-devis` |
| `e412827` | la sonde du partage RETIRÉE (E23) : `essai-du-partage.js` supprimé ; la purge, l'effacement à la déconnexion et leurs contrôles GARDÉS |

Aucune migration, aucun changement de `schema.sql`, aucun paquet, aucun
module natif, aucune lecture ni écriture sur la vraie base. Aucune page de
devis n'a bougé : B.15, les références et les onze empreintes de « Détails
de la fabrication » sont inchangés, aucune version n'a monté.

**Il reste au constructeur 4 : le commit 7 (les textes légaux, §8 du
cahier v3, et la `VERSION`) et le commit 8 (les contrôles restants), puis la
relecture unique, l'essai sur la vraie base (§6.10) et les questions de
§6.11.2 au propriétaire.**

## 1. Ce que l'utilisateur a dit, et ce qui en est fait

Relayé : « dans les deux cas il y a un fichier pdf qui est ecris effacement
1 est une photo ». Par Mail comme par Messages, les deux fichiers arrivent :
le PDF sous son nom, l'image montrée comme une photo, sans son nom. Déjà dans
`docs/travail-2c-4/8-essai-iphone-2c-4a.md`. Conséquences tenues dans le
code : des noms de fichier en ASCII seulement (commit 3), et le message
d'accompagnement qui NOMME les pièces (commit 3). Rien de plus à faire.

Les deux phrases des CGU sont APPROUVÉES (contexte du coordinateur, réponses
« Oui, cette phrase (Recommandé) ») — à écrire MOT POUR MOT au commit 7 :

- dans « Bloquer quelqu’un » : « Envoyer un devis déjà validé passe par les
  applications de votre téléphone, hors d’Opus : le blocage ne l’arrête
  pas. »
- à la fin de « Vos devis » : « Avec « Envoyer à votre client », c’est vous
  qui transmettez, sous votre responsabilité, le document d’un devis validé
  et ses pièces, par l’application de votre téléphone que vous choisissez —
  y compris quand Opus vous signale qu’une pièce manque ou qu’une attestation
  a pris fin ; Opus ne l’envoie pas lui-même, ne sait pas s’il est arrivé, et
  n’en garde aucune trace. »

ATTENTION : `verifier-legal` compare la CGU « Vos devis » MOT POUR MOT
(la constante `CGU_VOS_DEVIS`, l. 4542 environ, avec sa place entre
« Votre logo » et « Ce qui est interdit ») : l'ajout de la phrase demande de
changer cette copie figée EN LE DISANT. Et `VERSION` monte
(la règle du 24/10 : deux textes ne portent jamais la même version ;
`VERSION` vaut aujourd'hui `'2026-12-17'`).

## 2. Ce qui est construit — les points qu'il faut connaître

### 2.1 La fiche (`src/screens/FicheDevisValide.js`)

- Le volet tient un état `envoi` (plus `envoiRef`), changé UNIQUEMENT par
  `evenement(ev)` = `voletApres(envoiRef.current, ev)`, puis
  `executerUnOrdre` pour chaque ordre, dans l'ordre. **`ouvrirLaFeuille`
  n'est JAMAIS exécuté par `executerUnOrdre`** : seul `ouvrirDepuisLeBouton`
  (le second appui, garantie 5, CTL-9) l'exécute, une fois, dans un `try`
  avec `catch`. 4b.17 le fige.
- `preparerLEnvoi` reçoit EXACTEMENT `OUTILS_DE_L_ENVOI` (4b.17 compare).
- AppState : `arriere_plan` quand l'application quitte le premier plan
  (T21) ; le seul `remove()` permis est `abonnement.remove()` (D.2 quater).
- Démontage : `demontage`, l'arrêt de « Rouvrir » en cours, l'effacement des
  documents ouverts (T13 : à la sortie de la fiche, jamais à la réponse de
  la feuille).
- Le bloc de décision E15 dans la branche `range` est figé mot pour mot par
  4b.17 (`CLES_DE_LA_FICHE` : `bouton`, `surIphone`, `demonstration`,
  `documentEnDemonstration`, `moduleAbsent`, `essaiAilleurs`,
  `rouvrirEnCours` — toutes LUES par la fiche).
- `if (envoi.etape !== 'repos') return <View style={s.ecran}><VoletEnvoi …/></View>` :
  pendant l'envoi, le volet REMPLACE la fiche (son « ‹ Devis » à lui, et
  l'en-tête d'`OpusApp` qui reste : les deux mènent à `demontage`).
- « Rouvrir » (T12) : `adresseDuDocument` (raison `absent` → relire, avec
  `TX.documentAbsent`) ; `ouvrirLeDocumentRange({ url, devisId,
  octetsAttendus, empreinteAttendue, delai, signal })` compare la taille ET
  le MD5 ; `different` → `refusDocumentDifferent` + « Réessayer » ; un échec
  de téléchargement fait décider l'absence par la LISTE
  (`relireLeDocument`). Quand l'empreinte n'a pas pu être comparée,
  `avisOuvert` (`TE.avisEmpreinte`) s'affiche au-dessus du document.
- Toute la chaîne est dans des `try … catch` (M4), `rangerDepuisLaFiche`
  compris.

### 2.2 `src/components/VoletEnvoi.js`

Présentation PURE : aucun texte écrit en dur (tout vient de
`contenuDuVolet`), le pied (les boutons) HORS du `ScrollView`, une roue
pendant `busy`. 4b.17 bis le fige (aucune chaîne JSX sauf
`accessibilityRole`, imports exactement `../lib/etapes-apercu`, `../theme`,
`./ui`, `react`, `react-native`).

### 2.3 `OpusApp.js`

- `proposerLeNomAgent = !demarrage && !renommerAgent && screen !== 'devisValide' && doitProposerLeNom(...)`
  (T2 ; `verifier-agent-nom` changé EN LE DISANT).
- Écran `voletExemple` (Opus Dev) : `EcranDesExemplesDuVolet`, qui passe
  `textes={textesDuVoletDev()}` ; les textes d'Opus Dev viennent de
  `empreintes-apercu.js`, chargé sous `if (__DEV__)` (règle M0, H.4).

### 2.4 Les exemples du volet (Opus Dev)

`src/data/volet-exemples.js` (30 états, numéro `DEV-2026-0742`, client
« Mme Exemple ») et `src/components/ExemplesDuVolet.js`. Un bouton
« Exemple : volet d’envoi » dans « Mes devis ». `lire-exports` exige que la
marque `DEV-2026-0742` soit ABSENTE des `.hbc` iOS et Android publiés.

### 2.5 Les textes de l'application (commit 6)

`listeVide`, `ficheFige` (« Ce devis est validé : il ne se modifie plus.
Opus ne garde aucune trace de ce que vous envoyez à votre client. »),
`ficheARanger` (« … Pour l’envoyer à votre client, rangez-le d’abord. »),
`suppressionCorps` (« … S’il est déjà parti chez votre client, sa copie y
reste. … ») ; et les quatre phrases de `phraseDesPiecesAJoindre`
(« … : sur iPhone, la fiche du devis validé {les|la|le} préparera avec lui
pour l’envoi. »). Leurs copies changées : B.1 de `verifier-devis`,
`mesure-devis` (FIGE_4A, A_RANGER_4A, CORPS_4A), `verifier-apercu` (DEC,
J1, J2, DJ1, DJ2). **Les clés de `verifier-legal` (CLES_4A, N28bis 83,
TEXTES_2C4) n'ont PAS été touchées : c'est le commit 8** (la règle de
vocabulaire §8.3 sur la liste fermée des textes de 2c-4b).

E20 (4b.1 d de `verifier-devis`) : la phrase des pièces de l'aperçu annonce
exactement les pièces de `piecesCiteesParLaPage` (40 décennales, 35 signes,
31 sous-traitants mesurés sur le corpus, 45 phrases).

### 2.6 Le retrait de la sonde (`e412827`)

- `src/lib/essai-du-partage.js` supprimé (`git rm`) ; « Mes devis » ne le
  charge plus et ne nomme plus `EssaiDuPartage`.
- Les textes de la sonde quittent `TEXTES_D_OPUS_DEV` et l'oracle H.2.
- `verifier-devis` : 4a.10 (ses trois vérifications) part avec elle, un
  commentaire le dit ; 4a.11 vérifie qu'elle ne revient pas (fichier
  absent ; aucun chargeur dans `src/`, `App.js`, `index.js`, sous toutes les
  formes, import nu compris ; « Mes devis » sans `EssaiDuPartage`) — et
  garde la purge (`purgerLesFichiersPrepares`, `devis-ouverts/` oui,
  `devis-valides/` jamais) et `effacerLesEnvois()` à la sortie de « Mes
  devis ».
- `verifier-imports` : l'enveloppe du partage n'est chargée QUE par
  `src/screens/FicheDevisValide.js` (C6).
- `lire-exports` : la marque de la sonde retirée ; le `.hbc` Android publié
  doit porter le paquet du partage ET aucune des 18 marques de
  développement ; les sources du navigateur ne portent ni `volet-exemples`
  ni `ExemplesDuVolet`.

## 3. Les écarts au cahier v3 — chacun est dit dans le message de son commit

1. **Le cahier rangeait l'écran au commit 5 et les textes au commit 6** :
   fait ainsi. `BtnOutline` avait DÉJÀ `disabled` (`ui.js`, l.530) : rien à
   ajouter.
2. **`textesDuVoletDev()` passe les textes en prop** à `ExemplesDuVolet`
   (au lieu d'un import en haut de `empreintes-apercu.js`, refusé par H.4) ;
   les comptes sous garde de H.4 sont montés à 3 pour `OpusApp.js` et
   `DevisScreen.js`, EN LE DISANT.
3. **E20 compte la décennale comme « au moins une »** : une variante avec
   DEUX décennales valables fait imprimer UNE ligne par la page, dire
   « L’attestation décennale » par la phrase, et préparer DEUX fichiers par
   la fiche. Pas corrigé ; à juger à la relecture (est-ce un défaut de la
   phrase, ou de ce que la fiche prépare ?).
4. **`partage-devis.js` garde trois exports de diagnostic** (`paquetCharge`,
   `erreurDuPaquet`, `paquetAttrapeParMetro`) qui n'ont plus d'appelant dans
   `src/` (seulement `verifier-devis`) ; **`telecharger` accepte encore
   `http://`** (la sonde téléchargeait en `http://` ; la chaîne n'utilise que
   des adresses signées `https://`). Laissés ; à trancher au commit 8 ou à
   la relecture (le cahier v3 ne les nomme pas).
5. **`docs/A-FAIRE.md` (l. 9868, 9894) parle encore de la sonde** : la
   documentation de fin le mettra à jour (pas fait ici : le cahier range la
   documentation après la relecture).

## 4. Le commit 8 — ce qui manque, d'après ce que j'ai vu

- **`mesure-devis` n'a pas de section pour le volet** (au navigateur, en
  démonstration, il n'y a qu'un exemple d'Opus Dev ; le vrai volet ne
  s'ouvre que sur l'iPhone). Mon script de vérification du navigateur, à
  réutiliser : `outils/nav-c7.mjs` (16 vérifications).
- La règle de vocabulaire §8.3 sur la liste fermée des textes de 2c-4b
  (`TEXTES_2C4`, À CRÉER dans `verifier-legal` : le commentaire de N28bis, l. 4652-4658, l'annonce) : jamais « envoyé », « reçu »,
  « remis » dit par Opus de lui-même ; « Validé » à l'écran.
- Les clés figées de `verifier-legal` qui devront suivre les textes du
  commit 6 (CLES_4A, N28bis).

## 5. Les mesures

| | commit 5 | commit 6 | retrait de la sonde |
|---|---|---|---|
| `npm run verifier` | 60 sur 60, code 0 (180 s) | 60 sur 60, code 0 (150 s) | 60 sur 60, code 0 (150,5 s) |
| cliquet du linter | 32 | 32 | 32 |
| `.hbc` iOS (les quatre exports, `lire-exports` code 0) | 8 193 709, marge 34 024 | 8 194 273, marge 33 460 | 8 194 269, marge 33 464 |
| banc des sabotages (clone sous `/dev/shm/banc-c5`) | 32 sur 32 refusés (visée), + le sabotage de `lire-exports` (fiche sans partage) refusé sur l'export iOS | 8 sur 8 refusés (visée) | 5 sur 5 refusés (visée) : `banc-c7.py`, `banc-c7.log` |

La marge du poids est sous l'alarme de 8 227 733 octets ; la règle « sous
15 000 octets, prévenir AVANT » ne mord pas encore (33 464).

**Au navigateur, en démonstration, sur l'état final** (`e412827`, port
8193, `outils/nav-c7.mjs`, captures dans `captures-c7/`) : 16 justes, 0 en
échec — « Mes devis » sans la sonde ; la fiche d'un devis validé : « Ce
devis est validé : il ne se modifie plus. Opus ne garde aucune trace de ce
que vous envoyez à votre client. », puis « Le document de ce devis s’ouvre
sur iPhone. » et « Pour l’envoyer à votre client, ouvrez ce devis dans Opus
sur votre iPhone. », aucun bouton d'envoi ni « Rouvrir », pas de fenêtre de
l'agent ; la confirmation de suppression avec « S’il est déjà parti chez
votre client, sa copie y reste. » ; la fiche « à ranger » avec « Pour
l’envoyer à votre client, rangez-le d’abord. » ; l'exemple du volet et ses
30 états ; 0 erreur de page ni de console. Serveur arrêté par son groupe
(`kill -TERM -26633`).

## 6. Ce qui n'a PAS été vérifié

- **rien sur l'iPhone** : la feuille de partage ouverte par la fiche, le
  MD5 de « Rouvrir » par `expo-file-system`, l'arrière-plan pendant la
  préparation, VoiceOver sur le volet, la hauteur du pied du volet ;
- **rien sur la vraie base** (c'est §6.10, après la relecture) ;
- le volet RÉEL au navigateur : la fiche du navigateur ne l'ouvre jamais
  (« sur iPhone ») ; seuls les 30 états d'exemple ont été vus ;
- `npm run essais-sql` n'a pas été relancé (aucun changement de
  `supabase/`) ; `mesure-devis` et `mesure-apercu` n'ont pas été rejoués en
  passage complet.

## 7. Outils et fichiers de travail

Dans `/tmp/claude-0/s/356276643999/scratchpad/2c-4/construction-2c-4b/` :
`msg-c5.txt`, `msg-c6.txt`, `msg-c7.txt` (les messages des commits) ;
`banc-c5.log`, `banc-c6.log`, `banc-c7.py`, `banc-c7.log` ;
`outils/nav-c5.mjs`, `outils/nav-c7.mjs` ; `captures-c5/`, `captures-c7/`.
Le clone de banc `/dev/shm/banc-c5` (lien `node_modules`) : à rafraîchir par
`git fetch /home/user/opus-project claude/vibrant-heisenberg-gfibrv` puis
`git checkout -B … FETCH_HEAD`, et `git clean -fd -e node_modules`.
