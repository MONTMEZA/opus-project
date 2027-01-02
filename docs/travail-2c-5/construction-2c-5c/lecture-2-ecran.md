# 2c-5c — lecture 2 : la page, l'écran et l'envoi (02/01/2027)

Deux morceaux : valider un devis dont la seule attestation décennale JOINTE a une date
passée (« Prévenir sans bloquer », 02/01/2027), et la page « Ce devis fait suite au devis
n° … du … » (Q5, 27/12/2026). Rien n'est changé dans le code : ceci prépare le cahier.

Les mots de preuve : **MESURÉ** (joué le 02/01/2027, sur `dcb755c` ; `src/` n'a pas bougé
depuis), **LU** (dans le code), **DÉDUIT**, **PAS VÉRIFIÉ**. Les essais de code ont été
faits dans un clone jeté ensuite. Les mots de l'alerte et le droit sont dans
`lecture-3-droit.md` (M1 à M5).

## 0. En bref

1. **Deux choses bloquent.** À « Non », la page seule : le crochet D8, que la règle 9 de
   `peutValider` refuse. À « Oui » ou sans réponse, les DEUX : le rang 11 de « Pour le
   remettre » (la base et son miroir) et le crochet de la page. En lever une seule laisse
   le devis bloqué (MESURÉ).
2. **Sur 42 cases jouées, 13 ne sont bloquées QUE par D8** : la liste est vide, sa ligne
   devient VERTE si rien d'autre ne manque, l'écran dit « Rien ne manque de ce qu’Opus vérifie aujourd’hui. », et le
   bouton n'est pas là. C'est ce qu'il a vu. Après la décision : 28 passent, 14 bloquent
   encore.
3. **Le vrai piège est le SILENCE.** Quand le rang 11 se taira, plus rien ne parlera :
   l'avis d'échéance est muet sur une date passée, et la ligne deviendra verte. Il faut
   un avis neuf, et l'alerte dans la feuille de confirmation.
4. **Une seule source pour les trois endroits** (la page, la feuille, l'envoi) : un
   4e état, « échue », rendu par `etatDeLAttestation`. La page doit CITER l'attestation
   finie : sinon l'envoi partirait sans elle, et sans alerte.
5. **Retirer D8 ne change que 3 documents sur 317** du corpus de B.15, et 6 avec
   l'attestation finie citée (MESURÉ) ; aucune des onze empreintes de « Détails ».
6. **La phrase « fait suite » ne tient pas sur une ligne** dans la colonne du numéro
   (MESURÉ) : deux lignes, 9,2 mm, et **une page de plus** pour « 5 postes » en
   « Compact » avec un logo. « Fait suite au n° … du … » tient sur une ligne, sans page
   de plus. C'est une question pour lui, pas un détail.
   De même, l'alerte de la feuille doit être COURTE : à 320 × 568, au-delà de deux lignes,
   le bouton « Annuler » sort de l'écran (MESURÉ, §3.1).
7. Cette phrase « sous le numéro » change le code du gabarit : `VERSION_GABARIT` monte
   aussi. Le cahier v2 laissait le choix entre {4, 6, 6} et {4, 6, 7} : c'est **{4, 6, 7}**.

## 1. Tout ce qui parle d'une attestation ou d'une assurance échue, dans `src/`

« Après » = une fois la décision construite.

### 1.1 La page

| où | ce qu'il dit ou fait | après |
|---|---|---|
| `document-devis.js` l.1005-1019 (D8) | après CHAQUE assurance à date passée : « [à compléter : la nouvelle attestation de votre …, la précédente était valable jusqu’au …] » — toutes natures, jointe ou non, même à « Non » | **à retirer** : c'est lui qui bloque même à « Non » |
| l.965-979 | le marqueur du rang 11, quand aucune n'est valable | reste pour « rien de joint » (et « sans date » : à trancher) ; plus pour « échue » |
| l.580-583 (`piecesDeLaComposition`) | la ligne « à joindre » et les pièces : les seules « valables » | **à élargir** : « échue » quand il n'y a rien de mieux |
| l.640-675 (`piecesCiteesParLaPage`) | l'envoi lit la même décision, sur le bloc figé, avec le code d'AUJOURD'HUI | suit tout seul. Aucun effet sur un devis déjà validé : il ne l'a été qu'avec une valable, ou « Non » (DÉDUIT) |
| l.1259 | l'avis d'échéance de « Mon entreprise » n'arrive JAMAIS à l'aperçu (`assurances: []`) | vrai ; c'est pourquoi l'aperçu se tait |
| l.43-48, 541-583 (commentaires) | racontent D8 et « valable » | à récrire |
| `emetteur.js` l.1843-1852 | l'en-tête imprime chaque assurance, **sans date** : « Assurance décennale — …. Couverture : … » | **à moitié faux pour le client** : la page affirme une assurance sans dire que son attestation est finie. Aujourd'hui D8 le disait ; D8 parti, plus personne (M4 de la lecture 3 le répare) |
| `mentions-devis.js` l.253-259 | « Attestation d’assurance décennale de l’entreprise : à joindre à ce devis. » | vrai ; sans date (M3 l'ajoute) |
| l.300-307 | les trois marqueurs du rang 11 | vrais pour les cas qui bloquent encore |

### 1.2 « Pour le remettre » et la saisie (`devis.js`)

| où | ce qu'il dit | après |
|---|---|---|
| l.4386-4390, 4535-4559 (rang 11) | `devis_attestation` : « Joignez […] : la loi demande de la joindre à ce devis […] » | la PHRASE reste vraie quand rien n'est joint ; le commentaire (« ou seulement des dates passées ») devient **faux** |
| l.5164-5190 (`etatDeLAttestation`) | « absente » = aucune jointe **ou** seulement des dates passées | **faux** : un 4e état |
| l.5276-5285 (`motifsDeRemise`) | le rang 11 du miroir | à changer AVEC la base |
| l.5756-5767 | « Aucune attestation valable : on se tait, le rang 11 parle déjà » | **faux**, et c'est le silence |
| l.5936-5957 (`finDeLAttestation`) | ne rend une fin que si elle est à venir | vrai, mais une échue n'a alors plus AUCUN avis |
| l.5594-5644 (`avis_attestation_echeance`) | « … finit avant … » | vrai (dates à venir seulement) |
| l.6588-6640 (`ligneRemisePrete`) | la ligne passe au VERT à 0 point ; les avis ne l'éteignent pas | vrai à la lettre, **trompeur** : voir 3.2 |
| l.7250-7261 (`LE_CHANTIER.q3`) | « la loi demande alors de joindre votre attestation décennale au devis… » | vrai |
| l.9250 (`completer`), l.9256 (`marqueursSurLaPage`) | les deux phrases sous l'aperçu | vraies pour les autres cas |

### 1.3 L'aperçu (`etapes-apercu.js`, `validation-devis.js`)

| où | ce qu'il dit | après |
|---|---|---|
| l.600 et suivantes | « Rien ne manque de ce qu’Opus vérifie aujourd’hui. » | s'affiche DÉJÀ au-dessus d'un refus (13 cases) ; deviendra juste |
| l.403-420 | « L’attestation décennale n’est pas encore jointe : sur iPhone, la fiche du devis validé la préparera… » | vraie **seulement si la page cite l'attestation finie** |
| l.430-448 (`faitsDeLaPage`, forme fermée à 6 clés) et `pourLaValidation` | ce que la feuille de confirmation reçoit | un fait de plus à y faire passer (3.1) |
| `validation-devis.js`, règles 6 et 9 | la liste vide, puis aucun crochet | inchangées : **l'alerte n'est ni un motif, ni une règle** |
| `confirmationDeLaValidation` | titre, corps, essai, deux boutons | aucune place pour une alerte aujourd'hui |

À savoir : `composition-apercu.js` l.115 reconnaît la ligne de la décennale par **égalité**
avec `LIGNE_DECENNALE`. Si la ligne porte une date (M3), cette égalité ne marche plus : le
fait doit venir de la décision (`piecesDeLaComposition`), pas du texte.

### 1.4 L'envoi (`envoi-devis.js`)

| où | ce qu'il dit | après |
|---|---|---|
| l.122-133 (`avisDecennaleFinie` et ses deux sœurs) | « L’attestation […] que cite ce devis a pris fin le … : c’est elle qu’Opus a préparée […] faites un nouveau devis ; vous pouvez aussi ouvrir la feuille de partage quand même. » | vraies si la page la cite ; « faites un nouveau devis » est devenu un mauvais conseil (M5) |
| l.711-733 (`alerteDecennale`) | sonne quand la fin figée est passée, au jour du téléphone | sonnera dès le PREMIER envoi : voulu |
| l.542-590 (`piecesADonner`) | ne donne que ce que la page cite | **si la page ne la cite pas : ni pièce, ni alerte. Silence** |
| le message au client | nomme « l’attestation d’assurance décennale de l’entreprise » | vrai ; ne dit pas qu'elle est finie — la page le dira (M3) |

### 1.5 « Mon entreprise » et les textes légaux

- `emetteur.js` l.1991-1999 (« Expirée le … »), l.2297-2345 (« … était valable jusqu’au … :
  mettez-la à jour avec votre nouvelle attestation. », « … ne se remettra qu’avec son
  attestation… ») ; `FicheAssurance.js` l.170-181 et 264-269 ; `FicheEmetteur.js`
  l.973-983 (le texte affiché) : **vrais**, tant que « sans date » bloque.
- `FicheEmetteur.js` l.973 et `ChantierDevis.js` l.16-20 : deux COMMENTAIRES à corriger.
- `legal.js` : **aucune phrase ne promet qu'Opus refuse une attestation échue**. La CGU
  « Vos devis » (l.1868-1891) dit « sous votre responsabilité », et « y compris quand Opus
  vous signale […] qu’une attestation a pris fin » — de l'ENVOI. Rien d'obligatoire à
  changer ; une phrase de plus serait une décision, avec `VERSION`.

## 2. La matrice : réponse × assurances (MESURÉ)

Jouée avec la vraie séance, la vraie `composerLApercu`, le vrai `motifsDeRemise` et le vrai
`peutValider`, sur un instantané rendu par la vraie base (`cas-instantane.json`, cas 1)
ramené à zéro autre crochet, au 02/01/2027. « liste » = refusé par « Pour le remettre »
(le marqueur est aussi sur la page) ; « **D8** » = refusé par le crochet seul, liste vide ;
« bouton » = on peut valider.

| les assurances de « Mon entreprise » | « Oui » | sans réponse | « Non » | après la décision (Oui / rien / Non) |
|---|---|---|---|---|
| aucune | liste | liste | bouton | inchangé |
| décennale en cours, jointe | bouton | bouton | bouton | inchangé |
| **décennale finie, jointe** (SON cas) | liste | liste | **D8** | **bouton** × 3 |
| décennale sans date, jointe | liste | liste | bouton | à trancher |
| décennale en cours, NON jointe | liste | liste | bouton | inchangé |
| décennale finie, NON jointe | liste | liste | **D8** | liste / liste / **bouton** |
| finie jointe + en cours jointe | **D8** | **D8** | **D8** | **bouton** × 3 |
| finie jointe + sans date jointe | liste | liste | **D8** | à trancher / à trancher / **bouton** |
| finie jointe + en cours NON jointe | liste | liste | **D8** | **bouton** × 3 |
| deux finies, jointes | liste | liste | **D8** (2 crochets) | **bouton** × 3 |
| en cours jointe + RC pro finie | **D8** | **D8** | **D8** | **bouton** × 3 |
| RC pro finie, seule | liste (2 crochets) | liste (2) | **D8** | liste / liste / **bouton** |
| « autre » finie, seule | liste (2 crochets) | liste (2) | **D8** | liste / liste / **bouton** |
| finie le jour même | bouton | bouton | bouton | inchangé |

42 cases : 9 boutons, 20 refus de la liste, **13 refus de D8 seul**. Après (« sans date »
bloquant toujours) : **28 boutons, 14 refus** — rejoué avec un prototype, c'est bien ce que
rendent les vraies fonctions.

Ce que la page imprime aujourd'hui dans ces cases, après la ligne de l'assurance :

- « Oui » : « [à compléter : l’attestation de votre assurance décennale] » ; sans réponse :
  « […, ou « Non » dans « Le chantier »] » ; sans date : « [à compléter : la date de fin de
  votre attestation décennale] » ;
- D8 : « [à compléter : la nouvelle attestation de votre assurance décennale, la précédente
  était valable jusqu’au 31/12/2026] » (ou « responsabilité civile professionnelle », ou
  « assurance « … » ») ;
- finie + en cours : les DEUX lignes d'assurance, D8, puis « … : à joindre à ce devis. ».

**Le paradoxe à trancher.** Si « sans date » continue de bloquer et passe avant « échue »,
celui qui ajoute sa NOUVELLE attestation sans en écrire la date à côté de l'ancienne
**rebloque** un devis que l'ancienne seule laissait passer. La lecture 3 conseille de
garder « sans date » bloquant (l'alerte a besoin d'une date, et l'écrire est un appui) ;
alors « échue » doit passer AVANT « sans date », ou le point doit dire quoi faire. À
trancher dans le cahier, pour la base ET le miroir.

**Deux finies jointes.** Le prototype citait les deux, donc l'envoi joindrait deux papiers
finis. Mieux vaut ne citer que celle qui finit le plus tard : une seule date à dire, sur la
page, dans la feuille et à l'envoi. Les attestations EN COURS, elles, partent toutes, comme
aujourd'hui.

**Un cas voisin, à prévenir plus fort** : finie jointe + en cours NON jointe. Le devis se
validera en citant l'ANCIENNE, alors qu'il a déjà écrit la nouvelle et oublié le fichier.
L'avis doit le dire (« la nouvelle est dans « Mon entreprise », mais sans son fichier »).

## 3. Où l'alerte a sa place, avant le geste qui ne se défait pas

### 3.1 La feuille « Valider et numéroter ce devis ? » — l'endroit principal

C'est le dernier écran avant le numéro, et il ne touche ni les gabarits de « Pour le
remettre », ni les 60 % du document (c'est une fenêtre par-dessus). L'alerte y va **en
tête**, avant le paragraphe du numéro, en texte fort et avec son icône, jamais par la
couleur seule. Elle doit venir d'un FAIT de la page composée (la date figée de
l'attestation citée), pas d'une relecture de « Mon entreprise » :
`piecesDeLaComposition` → `faitsDeLApercu` → `faitsDeLaPage` (7e clé) →
`pourLaValidation` → `confirmationDeLaValidation` (`alerte`, nul sinon). Ainsi la feuille
dit ce qui sera figé, avec la même date.

**La place, mesurée** au navigateur, sur la vraie feuille (démonstration, « Muret de
clôture »), l'alerte en tête, en gras, `C.bad` sur blanc :

| | sans alerte | deux lignes (84 caractères) | M1 de la lecture 3 (281 caractères) |
|---|---|---|---|
| 393 × 852 (son iPhone) | « Annuler » finit à 820 | 820 : rien ne bouge en bas | 820 ; tout se voit, l'alerte tient sur 5 lignes |
| 320 × 568 | « Annuler » finit à 536 | 536 : tout se voit encore | **« Valider » coupé en bas, « Annuler » caché** ; il faut défiler (454 points pour 384) |

La feuille atteint sa hauteur maximale à 320 × 568 avec deux lignes d'alerte. Trois voies :
une alerte courte dans la feuille et le texte long dans « Pour le remettre » (recommandé) ;
raccourcir le paragraphe du numéro, qui prend huit lignes ; ou sortir les boutons du
défilement de `FeuilleBas` — partagée par une quinzaine de feuilles, donc à éviter ici.
VoiceOver lira le titre, puis l'alerte : c'est le bon ordre.

Pas ailleurs dans l'aperçu : la rangée du bouton fait 45 points (un filet et 44), sans
place ; une phrase au-dessus du document prendrait sur les 64 % que le document garde à
320 × 568 (80 % à 393 × 852), pour un plancher de 60.

### 3.2 « Pour le remettre » — l'endroit où il travaille

- **Un avis neuf** (`avis_attestation_echue`), en tête de « À vérifier ». Mais « À
  vérifier » est au pied de la carte, en petit et en gris (`PourRemettre.js` l.468-475,
  584-585) : ce n'est pas « bien visible ». L'avis neuf demande un style à lui.
- **La ligne verte** — il l'a demandée lui-même, le 25/11 (`PourRemettre.js` l.169-182).
  Après la décision, elle dira « ce devis — aucun point · votre entreprise —
  aucun point », en vert, avec une attestation finie. Trois voies :
  (a) la laisser verte ; (b) ne pas l'allumer tant que l'avis est là (elle garde ses mots,
  sans le vert) ; (c) ajouter des mots à la ligne. **Recommandé : (b)** — rien n'est
  affirmé de faux, aucune hauteur ne change, et le code est court (un paramètre de plus à
  `ligneRemisePrete`). (c) touche `GABARITS_DE_LA_LIGNE`, donc la place réservée en haut et
  en bas.
- L'avis ne sort que si le devis répond « Oui » ou rien. À « Non », rien (décidé).

### 3.3 « Ce que montre cet aperçu »

Une phrase dans le dépliant, la même que l'avis. Elle ne coûte rien et ne suffit pas.

### 3.4 Ce que l'alerte ne doit jamais être

- **un motif de la base** : `valider_devis` refuse (OP030) dès qu'il en reste un ;
- **une règle de `peutValider`** : elle retirerait le bouton ;
- une case à cocher avant de valider : ce serait bloquer autrement. Il a demandé une
  alerte, pas un aveu.

## 4. Morceau 2 : la page « fait suite à »

### 4.1 Ce qui existe déjà (2c-5b)

La base porte `devis.remplace_id`, `remplace_numero`, `remplace_jour` ; le déclencheur
`tient_la_version_du_devis` **copie lui-même** le numéro et le jour de Paris de l'ancien,
et les garde si l'ancien est supprimé. `rowToDevis` les lit (`devis.js` l.2135-2137), la
démonstration a ses jumeaux. Rien de tout cela n'entre dans l'instantané ni sur la page.

### 4.2 Ce que l'instantané doit porter

Deux chemins : `devis.remplace_numero` et `devis.remplace_jour` (148 → 150 ; version 4).
**Pas `remplace_id`** : il passe à vide quand l'ancien est supprimé, et la page ne
l'imprime pas. À toucher ensemble : `instantane_du_devis` (`'version', 4`),
`instantane-devis.js` (l.58, la table des colonnes, `CLES_IMBRIQUEES`),
`champs-instantane.json`, `cas-instantane.json` régénéré avec au moins un cas à version.

### 4.3 Où vit le numéro

L'en-tête est **le même dans les trois présentations** (`devis-html.js` l.963-980) : une
colonne de droite de 74 mm, alignée à droite, avec « DEVIS », le numéro, la date, la
validité, le prix du devis. En « Compact », le logo s'y ajoute au-dessus. Le gabarit
n'écrit que ces clés-là, nommées une par une : une ligne de plus change son code, donc
`VERSION_GABARIT` 7, et une entrée 7 dans `CODES_DU_GABARIT` **et** dans
`CODES_DU_TAMPON_VALIDE`.

### 4.4 La phrase, posée pour de vrai (MESURÉ, Chromium à l'échelle de l'iPhone)

Six exemples × trois présentations ; la colonne fait 78,9 mm sur le papier.

| la phrase, juste sous le numéro | lignes | pages |
|---|---|---|
| « Ce devis fait suite au devis n° DEV-2026-0003 du 12/12/2026. » | **2** (la seconde : la date seule) | « 5 postes » avec logo en « Compact » : **4 → 5** ; les 17 autres inchangées |
| la même sans « Ce devis », ou en 8,5 pt | 2 | 4 → 5 aussi |
| la phrase entière, sur toute la largeur, juste au-dessus de « Client » | **1** (99 mm) | aucune de plus, dans les 18 cas |
| « Fait suite au n° DEV-2026-0003 du 12/12/2026 » (les mots de la fiche, 2c-5b) | **1** (74,9 mm ; 76,2 avec un rang à cinq chiffres) | aucune de plus |

Sans logo, l'en-tête ne grandit jamais : la colonne de gauche est plus haute. Une phrase sur
une ligne ajoute 4,6 mm en « Compact » avec logo, sur deux lignes 9,2 mm. L'iPhone n'a pas
été mesuré ; la marge d'une ligne est de 4 mm (2,7 avec cinq chiffres).

**À lui demander** : il a approuvé « Ce devis fait suite au devis n° … du … » (Q5). Les
mots courts disent la même chose, sont déjà ceux de la fiche, et ne coûtent pas de page.
Ou bien ses mots entiers, au-dessus de « Client » : une ligne aussi, mais plus « sous son
numéro ». Les deux changent le gabarit de la même façon.

## 5. Les commits et les triplets

- **C1** : l'instantané seul en version 4, aucun document ne change (le procédé de M2 et
  2c-2, prouvé par un script). Triplet {4, 5, 6}.
- **C2** : la composition en 6 et le gabarit en 7. Triplet **{4, 6, 7}**.
- **D8 ne peut pas être dans C1** : il change des documents. Et la preuve de C2 n'est plus
  « aucun cas existant ne change », mais « **seuls changent les cas à assurance finie**,
  nommés un par un » (§6.1). Deux raisons de changer dans le même commit se confondent :
  mieux vaut prouver en deux temps, composition d'abord (D8, l'attestation citée), puis le
  gabarit (la phrase). Si l'on veut trois commits, il faut trois triplets, et les
  **décider avant la migration**.
- **Le rang 11 (base et miroir), l'état « échue » et le marqueur de la page vont dans le
  MÊME commit**, donc pas dans C1 : B.4 compare les marqueurs de la page à la liste rendue
  par la base (`cas-remise.json`), et rougit dès que l'un change sans l'autre (MESURÉ dans
  un sens). La migration se construit donc depuis le `schema.sql` du DERNIER commit.
- Une seule migration porte tout. Entre elle et le `git pull`, l'ancienne application
  refuse l'aperçu (`version_base`), rien ne se perd (déjà dit au cahier v2). Dans l'autre
  ordre, l'application nouvelle dirait que la base n'est pas à jour (`base_en_retard`).
- Compter les devis « à ranger » avant, et {3, 5, 6} reste dans la liste sans servir
  (BASE-20).

## 6. Ce qui rougira

### 6.1 MESURÉ, dans un clone

**D8 retiré seul** : 6 vérifications de `verifier-apercu` — B.7 (×2), C.11 a, K.1 bis, B.15
(×2) — et rien dans `verifier-devis`, `-mentions`, `-emetteur`, `-legal`, `-stockage`.
Changent : **3 documents** (« une assurance échue (D8) » ; la variante « une décennale échue
la veille, une valable jusqu’au jour même » ; `cas-remise` 115, la finie à « Non »), donc 9
pages dans chacune des deux références. H.6 reste vert : aucun exemple d'Opus Dev
n'a d'assurance finie. Une fonction devient morte (`natureDansLaPhrase`) : le linter le dit.

**Avec l'attestation finie citée et l'état « échue »** :

| contrôle | ce qui rougit |
|---|---|
| `verifier-apercu` | les mêmes, plus B.4. **6 documents** changent : les 3 ci-dessus, la variante « échue, seule », et `cas-remise` 111 et 121 |
| `verifier-devis` | la parité du miroir (cas 111 et 121), « d. » et les trois fuseaux (« absente » écrit en dur), et l'oracle des pièces : 4b.1 b, c, d et 4b.3 (la variante « échue, seule » attend « aucune pièce ») |
| `verifier-mentions`, `-emetteur`, `-legal`, `-postes`, `-stockage`, `-etats` | **verts** |

Deux leçons : `verifier-mentions` ne voit rien, parce qu'**aucun de ses cas n'a
d'attestation finie jointe** — il en faut un ; et le corpus n'a aucun cas « finie jointe +
en cours non jointe », ni « RC pro finie + Non ».

### 6.2 LU, pas joué

- `verifier-apercu` : A.6 (3, 5, 6 écrits en dur) ; J.2, J.3, J.5 (150 chemins) ; K.1, K.5
  (la page validée et la liste des triplets) ; C.11 (une classe de plus) ; les deux tables
  de codes ; les références (constantes à `null`, puis `--figer-reference`).
- `verifier-devis` : `CONTRAT_B2` et la forme entière de `motifs_refus_remise` et
  d'`instantane_du_devis` ; F.1, F.2 (la feuille, mot pour mot) ; 5b.a, 5b.g, 5b.g bis, qui
  **interdisent** aujourd'hui d'annoncer la phrase sur la page.
- `verifier-legal` : le bloc « nouvelle version » refuse toute phrase qui dit que la page
  nomme l'ancien devis. À rouvrir en le disant.
- La base : les essais 49-remise, 49-instantane, 55, les deux parités ; `cas-remise.json`
  (111, 121, et des cas neufs).
- `mesure-apercu` (la rangée, les exemples), `mesure-devis` (la feuille 4b, « Pour le
  remettre », et la liste des exemples si l'on ajoute « Exemple : nouvelle version » : dans
  le MÊME commit, leçon de `5da8223`).
- `lire-exports` : environ 24 800 octets sous l'alarme au dernier relevé. Un avis long,
  une alerte et une phrase coûtent quelques kilo-octets ; à mesurer à chaque commit, et le
  prévenir avant de passer sous 15 000.

## 7. Questions à lui poser

1. **Les mots de l'alerte** (M1, M2, M5 de la lecture 3), à voir sur une image de la feuille.
2. **Une attestation jointe SANS date** : bloque toujours ? Recommandé : oui, et « finie »
   passe avant (§2).
3. **Une assurance finie sur la page** : écrire sa date (M4) — recommandé — ou la retirer.
4. **La ligne verte** : ne pas l'allumer tant que l'attestation est finie — recommandé.
5. **La phrase de la nouvelle version** : les mots courts, sur une ligne ? (§4.4)
