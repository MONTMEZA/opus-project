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
  seulement).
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
