# La relecture unique de 2c-3b-4b reconstruite — et ses corrections (17/12/2026)

La relecture adverse de 4b (règle « Accélérer » : UNE relecture ; seul un
défaut qui perd des données, affiche du faux ou touche à la sécurité relance
un tour), jouée le 17/12 sur `dac72a0` en quatre angles — le code et l'écran,
la sécurité et le stockage, le droit et les textes, les contrôles —, chacun
dans sa copie (`git clone` sous `/dev/shm`). Les trois angles qui avaient
rendu un MOYEN ont eu leur contradicteur ; l'angle « code », sans moyen, n'en
a pas eu. Quand un contradicteur donne une correction, c'est la SIENNE qui a
été retenue.

Puis les corrections, dans le dépôt (le commit qui porte ce fichier, après
`fa4b05e`). **Aucune migration** : `supabase/schema.sql` ne change pas d'un
octet. **Aucune écriture sur Supabase** : une seule lecture, par la FORME
(plus bas, « La pièce de l'éditeur SQL »).

**Comment les preuves sont marquées** — MESURÉ : fait tourner ou compté ;
LU : lu dans le code ; DÉDUIT : raisonné, non éprouvé.

## 0. Le bilan

| angle | constats | graves | moyens (relecteur → retenu) | corrigés ici | reportés |
|---|---|---|---|---|---|
| code et écran | 6 | 0 | 0 | CODE-6 ; le commentaire de CODE-2 | CODE-1, -3, -4, -5 |
| sécurité, stockage | 6 | 0 | SECURITE-1 (moyen → moyen) | SECURITE-1 ; le commentaire de SECURITE-6 | SECURITE-2, -3, -4, -5 |
| droit et textes | 9 | 0 | DROIT-1, DROIT-2 (moyen → mineur) | DROIT-1, -2 (et -6 avec lui), -8, -9 | DROIT-3, -4, -5, -7 |
| contrôles | 6 | 0 | CONTROLES-1 (moyen → mineur), -2, -3, -4 (moyen → moyen) | CONTROLES-1 à -4 | CONTROLES-5, -6 |

Aucun constat grave ; aucun tour de plus.

## 1. Chaque constat

### L'angle « code et écran » (`code.md`, sans contradiction)

| id | gravité | ce qui a été fait |
|---|---|---|
| CODE-1 | mineur (MESURÉ) | **reporté** — après deux coupures, la relecture du devis ne compare pas l'empreinte : un devis validé AILLEURS est annoncé en vert « Devis validé : … » par ce geste. Le même que SECURITE-4 |
| CODE-2 | mineur (MESURÉ) | **le commentaire corrigé** (`OpusApp.js`, au-dessus de `devisARanger`) : il disait « la purge n'efface alors que ce qui n'est à personne » ; il dit maintenant que, « Mes devis » jamais lu, la purge ne garde que le devis du geste, et que les pages des autres devis se refabriquent depuis leur bloc tant que leurs versions sont celles de l'application. Le comportement ne change pas |
| CODE-3 | mineur (LU) | **reporté** — après un échec de suppression « sans document », la fiche ne se relit pas, et « Rouvrir » accuse le réseau. Le même que SECURITE-2 et SECURITE-3 |
| CODE-4 | mineur (DÉDUIT) | **reporté** — la confirmation ouverte quand l'affichage échoue : l'appui ferme la feuille et ne fait rien |
| CODE-5 | mineur (LU) | **reporté** — quitter la fiche pendant « Ranger le document » : l'issue se perd |
| CODE-6 | mineur (MESURÉ) | **corrigé** — voir §2.6 |

### L'angle « sécurité, stockage » (`securite.md`, `securite-contradiction.md`)

| id | gravité donnée | retenue | ce qui a été fait |
|---|---|---|---|
| SECURITE-1 | moyen | **confirmé, moyen** (la fenêtre dangereuse est la FABRICATION, pas l'envoi ; « Rouvrir », plus étroit) | **corrigé** — §2.1 |
| SECURITE-2 | mineur | (pas contredit) | **reporté** (= CODE-3) |
| SECURITE-3 | mineur | (pas contredit) | **reporté** — un objet absent pris pour une panne de réseau par « Rouvrir » |
| SECURITE-4 | mineur | (pas contredit) | **reporté** (= CODE-1) |
| SECURITE-5 | mineur (latent) | (pas contredit) | **reporté** — la suppression nomme le document par l'identifiant de la SESSION ; à faire avec CON-3 (le compagnon) |
| SECURITE-6 | mineur | (pas contredit) | **le commentaire corrigé** (= CODE-2) |

### L'angle « droit et textes » (`droit.md`, `droit-contradiction.md`)

| id | gravité donnée | retenue | ce qui a été fait |
|---|---|---|---|
| DROIT-1 | moyen | **en partie, mineur** (« envoi » veut déjà dire « vers le serveur » ailleurs ; et la correction du relecteur, « La connexion s'est coupée », est fausse pour deux des trois causes) | **corrigé** avec le texte du contradicteur — §2.7 |
| DROIT-2 | moyen | **en partie, mineur** (la politique, prise entière, le dit déjà ; la correction du relecteur, avec « label RGE », fait rougir deux règles de 2b-4/2b-6) | **corrigé** avec les textes du contradicteur, sans « RGE » — §2.8 |
| DROIT-3 | mineur | — | **reporté** — la phrase de la copie figée : les tiers absents, « la version de l'application », deux « dont » |
| DROIT-4 | mineur | — | **reporté** — trois phrases qui renvoient à un geste qui n'est pas à l'écran |
| DROIT-5 | mineur | — | **reporté** — « vos prochains devis » (les brouillons suivent « Mon entreprise ») |
| DROIT-6 | mineur | — | **corrigé AVEC DROIT-2** : le texte retenu dit « Un devis validé qui nomme ce sous-traitant… » (l'antécédent n'est plus ambigu) |
| DROIT-7 | mineur | — | **reporté** — `fabricationRefusee` composée (majuscule après deux-points, étiquette entre crochets, « validé » deux fois) |
| DROIT-8 | mineur | — | **corrigé** — §2.9 |
| DROIT-9 | mineur (trou de contrôle) | — | **corrigé** — §2.10 |

### L'angle « contrôles » (`controles.md`, `controles-contradiction.md`)

| id | gravité donnée | retenue | ce qui a été fait |
|---|---|---|---|
| CONTROLES-1 | moyen | **en partie, mineur** (la perte est déjà acceptée plus largement par le plan §C.3 ; les variantes `.slice(1)` retirent aussi le devis du GESTE) | **corrigé** — §2.5 |
| CONTROLES-2 | moyen | **confirmé, moyen** (18 clés, pas 17 ; le visiteur de F.6 ne peut pas porter la correction) | **corrigé** — §2.2 |
| CONTROLES-3 | moyen | **confirmé, moyen** (l'extraction seule ne suffit pas : il faut figer les POINTS D'APPEL) | **corrigé** — §2.3 |
| CONTROLES-4 | moyen | **en partie, moyen** (AD05 est le sérieux ; AD04 et A07 bornés ; figer le corps ne voit pas la même faute posée dans la CONSTANTE de dossier) | **corrigé** — §2.4 |
| CONTROLES-5 | mineur | — | **reporté** — la fiche après un rangement (`setRelire`), et la taille avant d'ouvrir (`octetsDuBloc(lu.bloc)`) |
| CONTROLES-6 | mineur | — | **reporté** — `logoIntrouvable` et `idsDesBlocsALire` jamais éprouvés |

Les reportés vont dans `docs/A-FAIRE.md` à la fin de la reconstruction.

## 2. Les corrections

### 2.1 SECURITE-1 — la génération relue QUEL QUE SOIT le résultat de l'envoi

- `src/lib/validation-devis.js` : dans `apresLeNumero` (la chaîne) et
  `rangerSousLeVerrou` (« Ranger le document »), la relecture de la
  génération passe JUSTE APRÈS l'envoi, AVANT le test `e.ok !== true` ; si
  elle a changé, la paire est effacée et rien n'est rangé. La garantie 5 est
  celle du plan (« relue après `envoyer` ») ; la garantie 9 (« déjà là »
  passe au rangement) cède devant elle, dit dans le code.
- « Rouvrir le document » : un export nouveau, `effacerLeDocumentOuvert(uri)`,
  dans les DEUX enveloppes (`devis-pdf.js`, `devis-pdf.web.js`). Il ne lit que
  le NOM du fichier (`<devis>-<n>.pdf`) et n'efface que le fichier de ce nom
  DANS `devis-ouverts/`. `FicheDevisValide.rouvrir` : `if (monte.current)
  setOuvert(o.uri); else effacerLeDocumentOuvert(o.uri);`.
  `ouvrirLeDocumentRange` n'est PAS changée (F.8 bis intact).
- Contrôles : F.4 gagne quatre scénarios (une déconnexion pendant la
  fabrication, l'envoi sans session, refusé par la règle du compte suivant,
  coupé, « déjà là »), F.5 les quatre mêmes ; la garantie 5 est jugée sur
  TOUT scénario qui envoie (la génération JUSTE APRÈS l'envoi), en F.4 et
  en F.5 ; une vérification F.8 exige, en toutes lettres, l'effacement
  quand la fiche n'est plus montée.

### 2.2 CONTROLES-2 — les outils des deux écrans, figés ENTIERS

- F.6 quater : le corps de `outilsDeLaValidation` (la saisie), instruction
  par instruction — `let proIdRelu = d.proId ?? null;` compris — et ses
  DIX-HUIT clés de premier niveau, dans l'ordre (`etat`, abrégée, comprise).
- F.6 ter : l'objet passé à `rangerDepuisLaFiche` a EXACTEMENT ses quinze
  propriétés de premier niveau, dans l'ordre, chacune en toutes lettres.
- **En plus du gel, l'option du contradicteur** : la chaîne envoie le
  document avec l'entreprise du devis RELU (`devis.proId`), à défaut celle
  reçue (`src/lib/validation-devis.js`, `proIdDuDevis`). Trois scénarios F.4
  la font tourner : l'entreprise reçue vide (un brouillon neuf), une autre
  que celle du devis relu, et un devis relu sans entreprise.

### 2.3 CONTROLES-3 — la couche d'`api.js` propre à la vraie base

- `estUneCoupure` et `refusDeLaValidation` ont DÉMÉNAGÉ d'`api.js` dans
  `src/lib/erreurs.js` (exportées, inchangées) ; la lecture d'un objet listé
  est devenue `objetDuDocumentListe(liste, nom)` dans `src/lib/devis.js`.
  `api.js` les importe.
- F.8 ter : les corps de `validerDevisSupabase`, `rangerLeDocumentSupabase`,
  `relireLeDocumentSupabase`, `estUneCoupure`, `refusDeLaValidation` et
  `objetDuDocumentListe` figés ENTIERS (l'arbre, sans commentaires), une
  seule déclaration chacun, et les trois exports branchés sur la vraie base.
- F.8 ter, FAITE TOURNER : les 25 refus que la VRAIE base a rendus
  (`cas-validation.json`) ne sont jamais des coupures, gardent leur code,
  OP003 est une passation et lui seul, `definitif` comme
  `estUnRefusDefinitif` ; le réseau (navigateur, React Native, Expo), le
  délai d'`avecDelai`, une erreur sans code sont des coupures ; PGRST202,
  42501, 57014, 40P01 non ; un objet listé se lit sous `size` et `eTag` (les
  clés de la vraie base, MESURÉES par la relecture), le nom EXACT seulement,
  et donne « rangé » face à son bloc.

### 2.4 CONTROLES-4 — la colle des fichiers de `devis-pdf.js`

F.8 quater : figés ENTIERS les corps d'`effacerLaPaire`,
`effacerLesDocumentsOuverts`, `purgerLesDevisValides`, `documentDejaFabrique`,
`effacerLeDocumentOuvert` (nouvelle), ceux de leurs cinq jumeaux du
navigateur, et les CONSTANTES `dossierDesValides`, `dossierDesOuverts`,
`sansBarreFinale`, `nomDe`, `dansLeDossierValide`,
`NOM_D_UN_DOCUMENT_OUVERT`. Et la fiche efface les documents rouverts à la
FERMETURE (`fermerLeDocument`, ses deux instructions en toutes lettres) ET au
DÉMONTAGE (le retour de son `useEffect(…, [])`).

### 2.5 CONTROLES-1 — le branchement de la purge

F.8 quinquies : le `useMemo` `devisARanger` d'`OpusApp` en toutes lettres, et
`aRanger={devisARanger}` EXIGÉE sur `<SaisieDevisScreen>` comme sur
`<FicheDevisValide>`, une fois chacune. Les outils `aRanger` et `purger` des
deux écrans sont tenus par F.6 ter et F.6 quater, le corps de la purge par
F.8 quater.

### 2.6 CODE-6 — piste B : A9 et la zone de validation

**Ce qui était mesuré** : un logo illisible posait la phrase A9 AU-DESSUS du
document, et la zone de validation parlait aussi ; ensemble, ils ne laissaient
au document que **42 %** de la hauteur utile à 320 × 568 (décision 7 du
propriétaire : 60 % dans CHAQUE état).

**La règle retenue, plus large que « quand la zone dit une phrase du logo »**
— et c'est un choix à montrer au propriétaire : **quand la zone de validation
parle** (une phrase, un bouton, ou la chaîne), A9 ne se pose plus au-dessus du
document ; elle reste dans « Ce que montre cet aperçu », où elle était déjà,
et dans l'annonce de VoiceOver (« Aperçu prêt, N pages, sans votre logo »).
Pourquoi plus large : à 320 × 568, avec la zone, il ne reste la place
d'AUCUNE ligne de plus ; et dans l'état le plus courant d'un logo illisible,
c'est une règle ANTÉRIEURE à celle du logo qui parle (« Pour valider ce
devis, complétez d'abord ce qui manque dans « Pour le remettre ». ») — la
règle étroite y aurait laissé 42 %. La validation reste de toute façon
refusée tant que le logo n'est pas lu (règle 8), et la zone le dit dès que
c'est lui qui bloque.

- `src/components/ApercuDevis.js` : `zoneParle` (les conditions MÊMES du
  rendu de la zone), et `{logoIllisible(etat.faits) && !zoneParle && …}`.
- `verifier-apercu` H.2 : changé EN LE DISANT (la forme exacte d'A9, et la
  définition de `zoneParle`).
- `mesure-apercu` : II.11 mesure l'état « logo illisible » (posé par le
  crochet de développement, la VRAIE mise en page) à 393 × 852 et
  320 × 568 ; II.10 changé EN LE DISANT (A9 n'est plus au-dessus du document
  quand la zone parle).

| état « logo illisible », la zone dit « Pour le remettre » | avant (le code de `dac72a0`) | après |
|---|---|---|
| 393 × 852 | 70 % | **80 %** |
| 320 × 568 | **42 %** | **64 %** |

MESURÉ par la même mesure II.11 : « après » sur le dépôt, « avant » sur un
clone où la ligne A9 est remise (trois vérifications rouges : les deux tailles
et II.10).

### 2.7 DROIT-1 — `envoiCoupe`

« Devis validé : %. Le rangement de son document s’est interrompu : touchez
« Ranger le document ». » (le texte du contradicteur : vrai pour les trois
causes d'une coupure), sa copie dans `verifier-devis` ; et `['envoi', …]` en
FIN de `MOTS_INTERDITS_4B` (`verifier-legal`), avec deux témoins (« L’envoi
de son document » refusé, « un envoyeur » non). Aucun texte de 4b ne porte
plus le nom « envoi » ; « enverrez » n'est pas visé.

### 2.8 DROIT-2 (et DROIT-6) — les trois textes des sous-traitants

Les textes du contradicteur, mot pour mot, sans « RGE » :

- branche affichée : « … Un devis validé qui nomme cette entreprise garde son
  nom, son numéro SIRET et ce qui est dit de son label, tels qu’ils étaient
  le jour de sa validation, même si vous la retirez de « Mon entreprise » :
  seule la suppression du devis, ou de votre compte, les efface. »
- branche du contrat : « … Un devis validé qui la nomme garde son nom, son
  numéro SIRET et ce qui est dit de son label, tels qu’ils étaient le jour de
  sa validation ; seule la suppression du devis, ou du compte de l’artisan,
  les efface. »
- `TEXTES_SOUS_TRAITANTS.tiers` : « … il part avec votre compte. Un devis
  validé qui nomme ce sous-traitant garde son nom, son numéro SIRET et ce
  qui est dit de son label. »

Leurs copies figées (`verifier-legal`, `verifier-emetteur`) suivent, changées
en le disant. **`VERSION` ne change pas** (`'2026-12-16'`) : aucun contrôle ne
l'exige, et aucune version de ces textes n'a encore atteint un téléphone (« NE
PAS FAIRE git pull ») ; la convention DROIT-R6 (la date de Paris du commit des
textes) donnerait `'2026-12-17'` — à décider avec le propriétaire avant le
`git pull`.

### 2.9 DROIT-8 — `pasSurCetAppareil`

« La validation d’un devis ne se fait pas sur cet appareil : faites-la sur
iPhone. », et sa copie dans `verifier-devis`. Affichée sur Android seulement.

### 2.10 DROIT-9 — la liste FERMÉE de la règle de vocabulaire

`TEXTES_4B` (`verifier-legal`) gagne les dix textes nommés par le relecteur :
`AIDE_VALIDITE`, `TEXTES_DE_L_ECRAN.numeroEtDate`,
`CE_QUE_GARDE_UN_DEVIS_VALIDE`, les cinq textes de la présentation
(`coutDuRetrait`, `coutDuRetraitDemo`, `logoEnregistre`,
`lesDeuxEnregistres`, `logoRetire`), `TEXTES_SOUS_TRAITANTS.tiers`, et le
fragment de « Ce que les autres voient de vous » (« le logo de vos devis et
les documents de vos devis validés, eux, sont rangés dans des espaces
privés. », cherché DANS la section : absent, il n'a pas de texte et N28
rougit). Le compte devient `41 + 3 + 1 + 12 + 10` (67).

## 3. Le banc des corrections

Trente sabotages, chacun posé SEUL dans un clone du dépôt corrigé
(`/dev/shm`), le contrôle visé lancé, puis le clone remis à zéro. MESURÉ :
**30 refusés sur 30**, chacun par la vérification nouvelle qui le vise.

| id | sabotage | refusé par |
|---|---|---|
| S1 | la chaîne : la génération relue après le test de l'envoi (le défaut SECURITE-1 remis) | F.4 (scénarios et garantie 5) |
| S2 | la fiche : la même chose | F.5 |
| S3 | « Rouvrir » sans le `else` | F.8 (SECURITE-1) |
| S3b | `effacerLeDocumentOuvert` inerte | F.8 quater |
| S4 | A01 : `envoyer` sans `proIdRelu` | F.6 quater |
| S5 | AE03 : la relecture branchée sur `unDevisValide` | F.6 quater |
| S6 | E02 : la fiche passe `lu.devis.pro_id` | F.6 ter |
| S7 | la chaîne envoie l'entreprise reçue au lieu de celle du devis relu | F.4 |
| S8 | A11 : toute erreur de `valider_devis` est une coupure | F.8 ter |
| S9 | `estUneCoupure` rend toujours vrai | F.8 ter (corps et lecture faite tourner) |
| S10 | A12b : `m.etag` au lieu de `m.eTag` | F.8 ter (corps et lecture) |
| S11 | AD04 : `effacerLaPaire` inerte | F.8 quater |
| S12 | AD05 : les ouverts → le dossier des pages validées | F.8 quater |
| S13 | AD05 bis : la CONSTANTE `dossierDesOuverts` vise `devis-valides` | F.8 quater |
| S14 | A07 : `fermerLeDocument` n'efface plus | F.8 quater |
| S14b | le démontage n'efface plus | F.8 quater |
| S15 | A02 : la saisie passe `aRanger` vide | F.6 quater |
| S16 | A03b : la fiche passe `aRanger` vide | F.6 ter |
| S17 | A04 : `devisARanger` filtre « valide » | F.8 quinquies |
| S18 | AE05 : la prop retirée de la saisie | F.8 quinquies |
| S19 | A05 : la fiche purge `garder.slice(1)` | F.6 ter |
| S19b | A06 : la saisie purge `garder.slice(1)` | F.6 quater |
| S20 | AD03 : `purgerLesDevisValides` passe `garder.slice(1)` | F.8 quater |
| S21 | CODE-6 : A9 remise au-dessus quoi qu'il arrive | `verifier-apercu` H.2 ; et au navigateur, `mesure-apercu` II.11 et II.10 (trois rouges, MESURÉ sur un serveur du clone) |
| S22 | `zoneParle` sans `decision.phrase` | `verifier-apercu` H.2 |
| S23 | DROIT-1 : l'ancien `envoiCoupe` remis AVEC sa copie | `verifier-legal` (le vocabulaire) |
| S24 | DROIT-9 : « Un devis déjà remis et envoyé garde… » AVEC sa copie | `verifier-legal` (le vocabulaire) |
| S25 | DROIT-9 : « …dès leur envoi » dans un texte de la présentation | `verifier-legal` (le vocabulaire) |
| S26 | le jumeau du navigateur d'`effacerLeDocumentOuvert` rend 1 | F.8 quater |
| S27 | `refusDeLaValidation` : OP003 sans passation | F.8 ter (corps et lecture) |

Pas jouées : les NEUTRALISATIONS (un défaut ET la vérification nouvelle qui
le garde, retirés ensemble) ; et le banc complet de `9-banc.md` n'a pas été
rejoué.

## 4. La vérification d'ensemble

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0 |
| le linter | 32 alertes (le cliquet), 0 `no-undef` |
| `npm run essais-sql` | « ✔ Les 49 essais rendent ce qu’ils rendaient » |
| `mesure-apercu`, en entier, au navigateur (démonstration) | code 0, 565 vérifications vertes |
| `mesure-devis`, sections `^2c-3b-4`, au navigateur | code 0, 70 vérifications vertes |
| les quatre exports (comme le job GitHub) et `lire-exports` | code 0 ; un « Exported » et zéro « Import stack » chacun ; le `.hbc` iOS à 8 073 548 octets, **154 185 de marge** sous l'alarme de 8 227 733 |

## 5. La pièce de l'éditeur SQL

Relue le 17/12 par sa FORME, par le connecteur de lecture (aucune ligne de
données) : `preparer_suppression_compte` porte des retours chariot de Windows
(md5 du corps `4ec0a271e2241511755adb7d57882080`) ; SANS eux, son md5 est
`771f8a4335f8ace3f8f189ea65127f2b`, celui de la pièce attendue
(`m1-editeur.sql`) ; ses droits sont inchangés (`postgres`, `authenticated`,
`service_role`). **La pièce est donc collée sur la vraie base** — le rappel
« à coller avant que le bouton serve sur la vraie base » est tenu.

## 6. Ce qui n'a pas été vérifié

- **Rien sur l'iPhone** : ni la chaîne, ni « Ranger », ni « Rouvrir », ni
  l'effacement du document rouvert après une déconnexion. `devis-pdf.js` ne
  s'ouvre pas sous `node` : `effacerLeDocumentOuvert` est tenue par son corps
  figé et par la forme de son appel dans la fiche, JAMAIS fait tourner. Que
  le chemin rendu par `File.downloadFileAsync` finisse par le nom
  `<devis>-<n>.pdf` est DÉDUIT du code (la cible est créée sous ce nom).
- La chaîne et « Ranger » ne tournent qu'avec de FAUX outils (F.4, F.5) ; la
  course « déconnexion pendant la fabrication » n'a été jouée ni au
  navigateur ni sur l'iPhone.
- La vraie base : aucune écriture ; la lecture d'une erreur n'est éprouvée que
  sur la FORME des refus que la vraie base a rendus (`cas-validation.json`).
- `mesure-devis` n'a pas été rejoué en passage complet (ses sections 2c-3b-4
  seulement). **Fait depuis, le 17/12, sur `db51972` : 1 332 justes, 0 en
  échec (section 9).**
- La règle large de CODE-6 n'a été montrée à personne : le propriétaire voit
  désormais, dans l'état le plus courant d'un logo illisible, la phrase
  « Pour le remettre » dans la zone et le document sans logo — la phrase A9
  ne se lit qu'en ouvrant « Ce que montre cet aperçu ».

## 7. Les textes changés, à montrer au propriétaire

| texte | ce qu'il dit maintenant | où il s'affiche |
|---|---|---|
| `TEXTES_DE_LA_VALIDATION.envoiCoupe` | « Devis validé : DEV-…. Le rangement de son document s’est interrompu : touchez « Ranger le document ». » | en bandeau rouge après la validation, quand l'envoi du document s'est interrompu ; et, depuis la fiche d'un devis validé, sous « Ranger le document » |
| `TEXTES_DE_LA_VALIDATION.pasSurCetAppareil` | « La validation d’un devis ne se fait pas sur cet appareil : faites-la sur iPhone. » | dans la rangée sous le document de l'aperçu, sur Android seulement |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` (sa dernière phrase) | « Un devis validé qui nomme cette entreprise garde son nom, son numéro SIRET et ce qui est dit de son label, tels qu’ils étaient le jour de sa validation, même si vous la retirez de « Mon entreprise » : seule la suppression du devis, ou de votre compte, les efface. » | politique de confidentialité, « Les clients que vous enregistrez » (la branche affichée) |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT` (sa dernière phrase) | « Un devis validé qui la nomme garde son nom, son numéro SIRET et ce qui est dit de son label, tels qu’ils étaient le jour de sa validation ; seule la suppression du devis, ou du compte de l’artisan, les efface. » | la branche du futur contrat de sous-traitance (pas affichée aujourd'hui) |
| `TEXTES_SOUS_TRAITANTS.tiers` (sa dernière phrase) | « Un devis validé qui nomme ce sous-traitant garde son nom, son numéro SIRET et ce qui est dit de son label. » | « Mon entreprise », le formulaire d'un sous-traitant |
| la phrase A9 (texte inchangé) | « Votre logo n’a pas pu être lu : cet aperçu est fait sans lui. Fermez cet aperçu et rouvrez-le ; s’il manque encore, renvoyez-le dans « Mon entreprise ». » | ne se pose plus au-dessus du document quand la zone de validation parle : seulement dans « Ce que montre cet aperçu » (CODE-6) |

## 8. Épreuve des corrections

L'épreuve des corrections de `ad233f5` (le commit des sections 2 à 7) a été
jouée le 17/12, de 20 h 09 à 21 h 30 environ (heure du conteneur), par un
agent à part, dans deux `git clone` sous `/dev/shm` (`node_modules` en lien,
`TMPDIR` sous `/dev/shm`) : chaque sabotage est un remplacement exact, compté
une fois contre `git show HEAD`, posé SEUL ; le contrôle visé est lancé, son
code et sa ligne « ✘ » gardés, puis la copie remise à zéro (`git checkout --
.`, `git status` vide hors `node_modules`). Quand le contrôle visé restait
vert, les 60 ont été rejoués (`node scripts/verifier.mjs --bref`). Aucune
lecture ni écriture sur Supabase.

Les témoins, sur la copie propre (code 0) : `verifier-devis` 841 ✔,
`verifier-apercu` 597, `verifier-legal` 337, `verifier-emetteur` 405. Au
navigateur, en démonstration (sans `.env`), `mesure-apercu` en entier sur un
serveur de la copie, pour trois variantes de CODE-6 :

| variante | `mesure-apercu` |
|---|---|
| A9 remise sans condition | code 1 : 562 justes, 3 en échec — II.11 à 393 × 852 (70 %), II.11 à 320 × 568 (42 %), II.10 (« la phrase A9 n’est PAS posée ») ; la zone y dit « Pour le remettre » |
| la règle étroite du relecteur | les mêmes trois ✘ |
| A9 posée seulement quand la zone dit une phrase du LOGO | code 0, 565 justes : II.10 et II.11 ne mesurent pas cet état ; seule H.2 (statique) le refuse |

**Le bilan, MESURÉ : 71 sabotages — 65 refusés par la vérification visée,
1 par une autre (C1-spread, par B.4 ter), 5 verts.** Trois verts étaient
attendus ; **deux étaient des trous**, jamais signalés jusque-là, passés par
les 60 contrôles (code 0). Les sorties brutes, les définitions et les
scripts de l'épreuve sont gardés hors du dépôt
(`/tmp/claude-0/s/356276643999/scratchpad/epreuve-ad233f5/` : `res/`,
`synthese.txt`, `sabotages*.json`).

### 8.1 Chaque sabotage

| id | sabotage | attendu | refusé par | verdict |
|---|---|---|---|---|
| SEC1-chaine-ordre | chaîne : la génération relue APRÈS le test de l’envoi (le défaut SECURITE-1 remis) | F.4 (scénarios + garantie 5) | F.4 (scénarios et garantie 5) | refusé |
| SEC1-fiche-ordre | fiche (« Ranger ») : la génération relue APRÈS le test de l’envoi | F.5 (cas + garantie 5 de la fiche) | F.5 | refusé |
| SEC1-chaine-session | chaîne : l’envoi « sans session » : la paire n’est pas effacée (la génération est relue, mais ignorée) | F.4 (le scénario SECURITE-1 correspondant) | F.4 | refusé |
| SEC1-fiche-session | fiche : l’envoi « sans session » : la paire n’est pas effacée (la génération est relue, mais ignorée) | F.5 (le cas SECURITE-1 correspondant) | F.5 | refusé |
| SEC1-chaine-refus403 | chaîne : l’envoi refusé par la règle du compte suivant (403) : la paire n’est pas effacée | F.4 (le scénario SECURITE-1 correspondant) | F.4 | refusé |
| SEC1-fiche-refus403 | fiche : l’envoi refusé par la règle du compte suivant (403) : la paire n’est pas effacée | F.5 (le cas SECURITE-1 correspondant) | F.5 | refusé |
| SEC1-chaine-coupure | chaîne : l’envoi coupé : la paire n’est pas effacée | F.4 (le scénario SECURITE-1 correspondant) | F.4 | refusé |
| SEC1-fiche-coupure | fiche : l’envoi coupé : la paire n’est pas effacée | F.5 (le cas SECURITE-1 correspondant) | F.5 | refusé |
| SEC1-chaine-dejala | chaîne : l’envoi « déjà là » avec la génération changée passe au rangement (paire gardée) | F.4 (scénario « déjà là » + garantie 9) | F.4 (scénario et garantie 9) | refusé |
| SEC1-fiche-dejala | fiche : l’envoi « déjà là » avec la génération changée passe au rangement | F.5 (cas « déjà là ») | F.5 | refusé |
| SEC1-chaine-sans-effacer | chaîne : génération changée → rien n’est rangé, mais la paire n’est plus effacée | F.4 (oui: effacer) | F.4 | refusé |
| SEC1-rouvrir-sans-else | « Rouvrir » : la branche « sinon effacer » retirée (le fichier arrivé après le démontage reste) | F.8 (SECURITE-1) | F.8 (SECURITE-1) | refusé |
| SEC1-rouvrir-mauvais-arg | « Rouvrir » : l’effacement reçoit l’adresse signée au lieu du chemin local (n’efface rien) | F.8 (SECURITE-1) | F.8 (SECURITE-1) | refusé |
| SEC1-nom-ouvert-regex | `NOM_D_UN_DOCUMENT_OUVERT` sans le rang `-<n>` : `effacerLeDocumentOuvert` ne reconnaît plus aucun fichier rouvert (inerte) | F.8 quater (constantes) | F.8 quater (constantes) | refusé |
| SEC1-efface-hors-dossier | `effacerLeDocumentOuvert` efface le chemin reçu tel quel (n’importe quelle adresse, plus seulement dans devis-ouverts/) | F.8 quater (corps) | F.8 quater (corps) | refusé |
| A01 | saisie : `envoyer` sans `proIdRelu` | F.6 quater | F.6 quater | refusé |
| AE03 | saisie : la relecture branchée sur `api.unDevisValide` | F.6 quater | F.6 quater | refusé |
| E02 | fiche : `proId: lu.devis.pro_id` (undefined) | F.6 ter | F.6 ter | refusé |
| C2-proid-inverse | chaîne : l’entreprise REÇUE d’abord, celle du devis relu à défaut (l’option du contradicteur inversée) | F.4 (scénario « entreprise reçue autre ») | F.4 | refusé |
| C2-saisie-sans-logo | saisie : `lireLeLogo` neutralisé (le document se fabriquerait sans le logo du bloc) | F.6 quater | F.6 quater | refusé |
| C2-fiche-sans-logo | fiche : `lireLeLogo` neutralisé | F.6 ter | F.6 ter | refusé |
| A11 | `validerDevisSupabase` : toute erreur est une coupure | F.8 ter | F.8 ter (corps) | refusé |
| A12b | `objetDuDocumentListe` : `m.etag` au lieu de `m.eTag` | F.8 ter (corps + lecture faite tourner) | F.8 ter (corps et lecture faite tourner) | refusé |
| C3-coupure-toujours | `estUneCoupure` rend toujours vrai | F.8 ter (corps + formes faites tourner) | F.8 ter (corps et lecture) | refusé |
| C3-ranger-coupure | `rangerLeDocumentSupabase` : toute erreur est une coupure (A11 côté rangement) | F.8 ter | F.8 ter (corps) | refusé |
| C3-nom-sous-chaine | `objetDuDocumentListe` accepte un nom qui CONTIENT `<devis>.pdf` (la recherche du stockage est une sous-chaîne) | F.8 ter (le nom EXACT) | F.8 ter (corps et lecture) | refusé |
| C3-relire-erreur-vide | `relireLeDocumentSupabase` : une erreur de lecture rend « aucun fichier » (le document passerait « à ranger ») | F.8 ter (corps) | F.8 ter (corps) | refusé |
| C3-57014-coupure | `estUneCoupure` : 57014 (requête arrêtée par la base) pris pour une coupure | F.8 ter (formes) | F.8 ter (corps et lecture) | refusé |
| C3-definitif-faux | `refusDeLaValidation` : `definitif` toujours faux | F.8 ter (corps + 25 refus) | F.8 ter (corps et lecture) | refusé |
| AD04 | `effacerLaPaire` : garde `…//` (n’efface plus rien) | F.8 quater | F.8 quater | refusé |
| AD05 | `effacerLesDocumentsOuverts` liste `dossierDesValides()` | F.8 quater | F.8 quater | refusé |
| AD05bis | la CONSTANTE `dossierDesOuverts` vise `devis-valides` | F.8 quater (constantes) | F.8 quater (constantes) | refusé |
| A07 | fiche : `fermerLeDocument` n’efface plus | F.8 quater (fermeture) | F.8 quater (fermeture) | refusé |
| C4-taille-ignoree | `documentDejaFabrique` reprend la paire sans comparer sa taille (un PDF tronqué serait renvoyé) | F.8 quater (corps) | F.8 quater (corps) | refusé |
| C4-sans-barre | la constante `sansBarreFinale` ne retire plus la barre finale (chemins en `//`) | F.8 quater (constantes) | F.8 quater (constantes) | refusé |
| C4-web-deja | jumeau web : `documentDejaFabrique` rend une paire | F.8 quater (jumeaux web) | F.8 quater (jumeaux du navigateur) | refusé |
| A04 | OpusApp : `devisARanger` filtre « valide » | F.8 quinquies | F.8 quinquies | refusé |
| AE05 | OpusApp : la prop `aRanger={devisARanger}` retirée de `<SaisieDevisScreen>` | F.8 quinquies | F.8 quinquies | refusé |
| A02 | saisie : `aRanger: … ? [] : []` | F.6 quater | F.6 quater | refusé |
| A05 | fiche : `purgerLesDevisValides(garder.slice(1))` | F.6 ter | F.6 ter | refusé |
| AD03 | `purgerLesDevisValides` passe `garder.slice(1)` | F.8 quater | F.8 quater | refusé |
| C1-deps-memo | OpusApp : `devisARanger` ne se recalcule plus quand la liste change (dépendances `[devisLus]`) | F.8 quinquies (le useMemo en toutes lettres) | F.8 quinquies | refusé |
| C1-fiche-null | OpusApp : `<FicheDevisValide aRanger={null}>` | F.8 quinquies | F.8 quinquies (et B.4 ter) | refusé |
| C6-A9-remise | A9 remise au-dessus du document quoi qu’il arrive, donc EN MÊME TEMPS que la phrase de la zone (logo ou « Pour le remettre ») | H.2 ; au navigateur II.11 | `verifier-apercu` H.2 ; au navigateur, `mesure-apercu` II.11 (393 × 852 et 320 × 568) et II.10 | refusé |
| C6-regle-etroite | la règle ÉTROITE du relecteur : A9 cachée seulement quand la zone dit une phrase du LOGO (elle reste quand la zone dit « Pour le remettre ») | H.2 ; au navigateur II.11 | `verifier-apercu` H.2 ; au navigateur, les mêmes trois rouges | refusé |
| C6-zone-sans-chaine | `zoneParle` sans `enChaine` (pendant la chaîne, A9 revient au-dessus du document) | H.2 | `verifier-apercu` H.2 | refusé |
| C6-zone-sans-refaire | `zoneParle` sans `boutonRefaire` | H.2 | `verifier-apercu` H.2 | refusé |
| D1-ancien-avec-copie | l’ancien `envoiCoupe` (« L’envoi de son document s’est coupé ») remis AVEC sa copie | verifier-legal (vocabulaire, « envoi ») | `verifier-legal` (le vocabulaire) | refusé |
| D1-sans-copie | `envoiCoupe` changé sans sa copie | verifier-devis (copie mot pour mot) | `verifier-devis` B.1 (la copie) | refusé |
| D1-envoi-ailleurs | « L’envoi » glissé dans `documentNonRange`, AVEC sa copie | verifier-legal (vocabulaire, « envoi ») | `verifier-legal` (le vocabulaire) | refusé |
| D2-label-retire-avec-copie | « et ce qui est dit de son label » retiré de la branche affichée ET de sa copie | vert attendu (famille B17/C2) | rien | vert attendu (B17/C2) |
| D2-tiers-retire-avec-copie | `TEXTES_SOUS_TRAITANTS.tiers` ramené à « son nom et son numéro SIRET » AVEC sa copie | vert attendu (famille B17/C2) | rien | vert attendu (B17/C2) |
| D2-sans-copie | le label retiré de la branche affichée SANS sa copie | verifier-legal (copie) | `verifier-legal` (la copie de §E.2) | refusé |
| D2-RGE-avec-copie | « label RGE » (la correction du relecteur) dans la branche affichée, AVEC sa copie | verifier-legal (règles RGE de 2b-4/2b-6) | `verifier-legal` (les règles « RGE » de 2b-4 et 2b-6) | refusé |
| D8-ancien-avec-copie | l’ancien `pasSurCetAppareil` (« se fait sur iPhone ») remis AVEC sa copie | vert attendu (aucune règle ne juge l’exactitude) | rien | vert attendu |
| D8-sans-copie | `pasSurCetAppareil` changé SANS sa copie | verifier-devis (copie) | `verifier-devis` B.1 (la copie) | refusé |
| D9-aide-validite | « certifié » glissé dans `AIDE_VALIDITE` AVEC sa copie | verifier-legal (vocabulaire) | `verifier-legal` (le vocabulaire) ; et `verifier-devis` (la copie de `mesure-devis`) | refusé |
| D9-cout-retrait | « remis » dans `TEXTES_DE_LA_PRESENTATION.coutDuRetrait` AVEC sa copie | verifier-legal (vocabulaire) | `verifier-legal` (le vocabulaire) | refusé |
| D9-fragment-autres-voient | le fragment de « Ce que les autres voient de vous » changé (avec « garantis ») : plus trouvé dans la section | verifier-legal N28 | `verifier-legal` (l’empreinte de la section, le fragment, N28) | refusé |
| C6-avec-phrase-logo | A9 remise au-dessus du document quand la zone dit une phrase du LOGO (logoAChoisir, logoNonLu, logoIncomplet) — l’état exact de CODE-6 | H.2 ; au navigateur : état non mesuré par II.10/II.11 (la zone y dit « Pour le remettre ») | `verifier-apercu` H.2 seul (au navigateur, `mesure-apercu` code 0 : II.10 et II.11 ne mesurent pas cet état) | refusé |
| SEC1-rouvrir-retour-avant | « Rouvrir » : `if (!monte.current) return;` glissé AVANT le `if … else` figé (la branche « sinon effacer » devient morte, la forme exacte reste) | F.8 (SECURITE-1) — sonde : la vérification cherche l’`if` parmi ceux de `rouvrir`, pas qu’il soit atteint | rien (les 60, code 0) | **TROU — fermé ici** |
| C4-fermer-ios | fiche : `fermerLeDocument` sort AVANT l’effacement sur iPhone (les deux instructions restent écrites) | F.8 quater (fermeture) | F.8 quater (fermeture) | refusé |
| C4-demontage-ios | fiche : le démontage n’efface plus les documents rouverts sur iPhone | F.8 quater (démontage) | F.8 quater (démontage) | refusé |
| C3-export-demo | `relireLeDocument` branché sur la démonstration même avec Supabase | F.8 ter (les trois exports) | F.8 ter (les trois exports) | refusé |
| SEC1-chaine-retour-avant-g1 | chaîne : un refus du stockage retourne AVANT la génération relue (le défaut SECURITE-1, pour les seuls refus) | F.4 (scénarios sans session / 403, garantie 5) | F.4 (scénarios et garantie 5) | refusé |
| C1-memo-cle | OpusApp : `devisARanger` rend les NUMÉROS au lieu des identifiants (la purge ne reconnaîtrait plus rien) | F.8 quinquies | F.8 quinquies | refusé |
| A03b | fiche : `aRanger: … ? [] : []` | F.6 ter | F.6 ter | refusé |
| A06 | saisie : `purgerLesDevisValides(garder.slice(1))` | F.6 quater | F.6 quater | refusé |
| D9-aide-validite-trois-copies | « certifié » dans `AIDE_VALIDITE` ET ses DEUX copies (verifier-devis, mesure-devis) | verifier-legal (vocabulaire) seul | `verifier-legal` (le vocabulaire) seul | refusé |
| C1-spread | OpusApp : `aRanger={devisARanger}` gardée sur la fiche, puis écrasée par un étalement `{...{ aRanger: null }}` | F.8 quinquies (sonde) | B.4 ter (pas la vérification visée) | refusé, par une autre |
| C1-spread-saisie | OpusApp : `aRanger={devisARanger}` gardée sur `<SaisieDevisScreen>`, puis écrasée par un étalement `{...{ aRanger: null }}` | F.8 quinquies (sonde) | rien (les 60, code 0) | **TROU — fermé ici** |

### 8.2 Les deux trous, et ce qui les ferme

Chacun a d'abord été REPRODUIT dans une copie à moi (`git clone` sous
`/dev/shm/combler`, la définition exacte de l'épreuve) : `verifier-devis`
code 0 pour les deux (MESURÉ). Puis fermé dans le dépôt, par la vérification
la plus petite, et rejoué dans la copie mise à jour.

- **SEC1-rouvrir-retour-avant** — « Rouvrir » (`FicheDevisValide.js`) :
  `if (!monte.current) return;` glissé juste AVANT le
  `if (monte.current) setOuvert(o.uri); else effacerLeDocumentOuvert(o.uri);`.
  La branche « sinon effacer » devient morte : le fichier téléchargé après le
  démontage de la fiche (une déconnexion) reste dans `devis-ouverts/` — le
  défaut SECURITE-1, revenu par la garde React la plus ordinaire. F.8
  cherchait l'`if … else` PARMI les `if` de `rouvrir`, sans regarder s'il est
  ATTEINT. **Fermé dans F.8 (SECURITE-1)**, `scripts/verifier-devis.mjs` :
  le bloc `try` de `rouvrir` — son SEUL `try`, instruction directe de son
  corps — est figé instruction par instruction, cinq, l'`if … else` en
  DERNIER (le commentaire de la vérification le dit). Rejoué : code 1, la
  ligne « F.8 « Rouvrir » (relecture SECURITE-1) » en échec, le bloc `try`
  imprimé à six instructions ; une variante, la garde écrite en bloc
  (`if (!monte.current) { return; }`), refusée de même.
- **C1-spread-saisie** — OpusApp : `{...{ aRanger: null }}` posé APRÈS
  `aRanger={devisARanger}` sur `<SaisieDevisScreen>`. L'étalement écrase la
  prop : la saisie ne reçoit plus la liste des devis « à ranger », et la
  purge peut effacer une paire qu'il fallait garder (la perte latente de
  CONTROLES-1). F.8 quinquies ne lisait que les attributs NOMMÉS ; sur la
  fiche, B.4 ter refusait déjà le même geste (C1-spread). **Fermé dans F.8
  quinquies** : tout étalement de `<SaisieDevisScreen>` et de
  `<FicheDevisValide>` entre dans la liste comme « …{…} », et la fait
  rougir (il n'y en a aucun aujourd'hui). Rejoué : code 1, la liste
  `"SaisieDevisScreen":["{devisARanger}","…{...{ aRanger: null }}"]` ;
  C1-spread (sur la fiche) est désormais refusé par F.8 quinquies EN PLUS de
  B.4 ter ; une variante, l'étalement posé AVANT la prop (sans effet sur la
  valeur), est refusée aussi — aucun étalement n'est permis sur ces deux
  balises.

Rejoués aussi dans la copie mise à jour : les trois verts attendus restent
verts (code 0 pour leurs contrôles) — rien de ce commit ne les vise.

### 8.3 Les trois verts attendus, notés seulement

- **D2-label-retire-avec-copie** et **D2-tiers-retire-avec-copie** : « et ce
  qui est dit de son label » retiré de `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`
  (`legal.js`) ET de sa copie (`verifier-legal`) ; ou
  `TEXTES_SOUS_TRAITANTS.tiers` ramené à « garde son nom et son numéro
  SIRET. » (`emetteur.js`) ET sa copie (`verifier-emetteur`). La famille
  B17/C2 : un texte changé EN MÊME TEMPS que sa copie figée n'est tenu que
  par le diff du contrôle ; seule une relecture (un juriste,
  `MENTIONS_RELUES_*`) le garde.
- **D8-ancien-avec-copie** : `pasSurCetAppareil` remis à « La validation
  d’un devis se fait sur iPhone. » AVEC sa copie. Aucune règle ne juge
  l'EXACTITUDE d'un texte (le navigateur valide aussi) ; la même famille.

### 8.4 Les autres constats de l'épreuve

- Tous les sabotages qui changent un texte ET sa copie sont refusés par la
  règle de vocabulaire de `verifier-legal`, et elle seule (D1, D9 ; D9 avec
  ses trois copies : `verifier-devis` code 0). Pour D9-aide-validite,
  `verifier-devis` rougit EN PLUS, par la copie de `mesure-devis`.
- L'option du contradicteur de CONTROLES-2 (l'entreprise du devis relu,
  jamais celle reçue) est faite tourner : son inverse (C2-proid-inverse)
  fait rougir F.4.
- **Un incident, dit par l'agent de l'épreuve** : son premier lancement en
  arrière-plan a écrit, par une erreur de dossier courant, un fichier non
  suivi `banc.pid` (contenu : son numéro de processus) à la racine du dépôt,
  vers 20 h 09 ; il l'a effacé dès qu'il l'a vu. `git status --short` est
  ensuite vide, HEAD inchangé à `ad233f5`, aucune commande git n'a touché le
  dépôt.

### 8.5 Ce que l'épreuve n'a pas fait

- Les NEUTRALISATIONS (un défaut ET la vérification qui le garde, retirés
  ensemble) ne sont toujours pas jouées ; les deux fermetures de 8.2 ne sont
  éprouvées que par leurs sabotages et deux variantes.
- La garde nouvelle de F.8 fige la FORME du bloc `try` de `rouvrir` : elle
  ne prouve pas que `effacerLeDocumentOuvert` efface sur l'iPhone
  (`devis-pdf.js` ne tourne pas sous `node` ; son corps est figé par F.8
  quater). Rien n'est vu sur l'iPhone.

## 9. Vérification d'ensemble

Jouée le 17/12, de 20 h 57 à 22 h 00 environ (heure du conteneur, UTC), sur
`db51972` (le dernier commit poussé : les corrections, puis leur épreuve),
DANS le dépôt, avec le vrai `node_modules`, `TMPDIR` sous `/dev/shm`. Aucun
fichier de `src/` ni de `scripts/` n'a changé pendant la vérification
(`git status` vide à la fin) ; aucune lecture ni écriture sur Supabase. Les
journaux bruts sont gardés hors du dépôt (`/dev/shm/fin/journaux/`, perdus au
prochain redémarrage du conteneur). Tout est MESURÉ.

| | relevé |
|---|---|
| `npm run verifier` | 60 sur 60, code 0, en 112,0 s, au premier passage (aucun contrôle réseau n'a rougi) |
| le linter (`npx eslint .`) | 32 alertes, le cliquet (29 erreurs, 3 avertissements) ; 0 `no-undef` |
| `npm run essais-sql -- --comme-github` | code 0, « ✔ Les 49 essais rendent ce qu’ils rendaient » : 37 essais, 9 procédures à deux sessions, 3 parités (237, 36 et 64 cas) ; un clone propre de `db51972`, sans `node_modules`, `CI=true` ; PostgreSQL 16.15, ICU des collations 153.121, glibc 2.39 |
| les quatre exports, comme le job GitHub | iOS, Android, navigateur (`--source-maps`), iOS de développement (`--dev`), chacun avec `--clear`, sous `bash -o pipefail` : code 0, un « Exported » et zéro « Import stack » chacun |
| `node scripts/lire-exports.mjs` sur ces quatre dossiers | code 0, « ✔ Les quatre paquets se lisent comme il faut » ; le `.hbc` iOS publié à **8 073 542 octets, 154 191 de marge** sous l'alarme de 8 227 733 |
| `mesure-apercu`, en entier, au navigateur (démonstration, sans `.env`) | code 0 : **565 justes, 0 en échec** |
| `mesure-devis`, passage COMPLET, au navigateur (démonstration, sans `.env`) | code 0 : **1 332 justes, 0 en échec**, en 47 minutes environ (21 h 08 → 21 h 55) ; aucun échec, donc rien à rejouer |
| `supabase/schema.sql` | `git diff 4306de9 HEAD` vide : pas un octet changé depuis le début de 4b |
| les caractères invisibles | 0 caractère invisible brut (espace insécable ou fine, largeur nulle, caractère de format, de contrôle hors tabulation, sélecteur de variante) dans les 8 052 lignes ajoutées par `git diff 4306de9 HEAD` ; 0 retour chariot |
| les données personnelles et les identifiants de modèle | les quatre fichiers ajoutés depuis `4306de9` (`10-relecture.md`, `9-banc.md`, `m1-editeur.sql`, `src/lib/validation-devis.js`) et toutes les lignes ajoutées : aucune adresse e-mail, aucun numéro de téléphone, aucun numéro à 14 chiffres, aucun identifiant de modèle ; la seule chaîne « claude- » est le chemin du dossier de travail de la session, cité en section 8 |
| GitHub, sur `db51972` | les deux jobs de « Vérifier » réussis : `essais-sql` (20:56:19 → 20:59:17 UTC) et `verifier` (20:56:23 → 21:01:22 UTC) ; dans le journal de `verifier`, « ✔ Les 60 contrôles passent, en 117.2 s. » et le `.hbc` iOS à 8 073 532 octets, 154 201 de marge |

Trois remarques.

- **La taille du `.hbc` iOS change d'une mesure à l'autre, sur le même
  `src/`** (`git diff ad233f5 db51972 -- src` est vide) : 8 073 548 octets en
  section 4, 8 073 542 ici, 8 073 532 sur GitHub — 16 octets d'écart au plus.
  La cause n'est pas établie (les conditions de l'export : la machine, le
  dossier, `TMPDIR` ; la leçon TECHNIQUE-1 de M1). Les trois mesures restent
  à plus de 154 000 octets sous l'alarme.
- **Le serveur Expo a écrit une ligne « ERROR An unknown error occurred while
  installing React Native DevTools »** : ce sont les outils de débogage, pas
  Opus ; aucune mesure n'en dépend, et `mesure-devis` relève « aucune erreur
  de page ni de console ». Le serveur a été arrêté par son groupe de
  processus.
- **`mesure-devis` est rejoué en passage complet pour la première fois
  depuis le début de 4b** : la section 6 le disait encore ouvert.

Ce que cette vérification ne dit pas : rien de l'iPhone (ni la chaîne, ni
« Ranger le document », ni « Rouvrir », ni le clavier, ni VoiceOver) ; rien
de la vraie base au-delà de ce qui est écrit en section 5 ; les
neutralisations ne sont toujours pas jouées (section 8.5) ; et l'exécution
GitHub du commit qui porte cette section n'était pas encore lue quand elle a
été écrite.
