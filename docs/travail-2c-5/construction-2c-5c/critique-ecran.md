# 2c-5c — critique adverse du plan v1 : l'écran et les contrôles (02/01/2027)

Le plan critiqué : `PLAN-2C-5C.md`, au commit `776e0e8`. L'angle : l'alerte se voit-elle
vraiment avant le geste ? un autre chemin bloque-t-il encore ? quels contrôles annoncés ne
verraient pas leur sabotage ? le poids ? qu'oublie le plan parmi les écrans qui parlent
d'assurance ?

**MESURÉ** : le plan a été CONSTRUIT en prototype (neuf fichiers de `src/`, dans une copie
sous `/dev/shm`, effacée ensuite), puis joué par les vraies fonctions sous `node` et par la
vraie application au navigateur, en démonstration, à 393 × 852, 375 × 667 et 320 × 568.
**LU** : dans le code ou le plan. **DÉDUIT** : ni l'un ni l'autre. Rien n'a été vu sur un
iPhone.

## 0. En bref

**La décision est tenue : plus aucun chemin ne bloque une attestation finie, et l'alerte se
voit avant le geste.** C'est ce qu'il y a AUTOUR d'elle qui ne tient pas : deux phrases qui
disent le contraire, une ligne orange qui ne dit pas pourquoi, deux boutons perdus, et un
fichier neuf qui peut garder l'ancienne date — pour toujours, sur un devis validé.

| n° | gravité | en une ligne |
|---|---|---|
| ECRAN-1 | grave | la nouvelle attestation rangée sans changer la date : le devis validé dira une date fausse, pour toujours |
| ECRAN-2 | moyen | « rien ne manque », en gras et en VERT, juste sous l'alerte rouge |
| ECRAN-3 | moyen | la ligne orange dit « aucun point · aucun point » : rien ne dit pourquoi elle n'est pas verte |
| ECRAN-4 | moyen | les deux boutons du point disparaissent : l'alerte dit quoi faire, sans y mener |
| ECRAN-5 | moyen | assurances pas lues : la ligne passe au VERT, et l'alerte de la carte disparaît |
| CONTROLE-1 | moyen | « la ligne n'est pas verte » (§6.3) ne peut pas échouer en démonstration |
| CONTROLE-2 | moyen | « la base ne demande rien ⇔ la page n'a pas de crochet » : sur plus de la moitié des 42 cas, ce n'est pas la base |
| CONTROLE-3 | mineur | la feuille tient à 320 × 568, avec DEUX points de marge |
| CODE-1 | mineur | l'état « finie » est un fourre-tout : une date illisible y tombe, et passe sans alerte |
| ECRAN-6 | mineur | le bloc B : treize lignes rouges d'un seul tenant |
| ENVOI-1 | mineur | l'autre phrase de l'envoi garde « faites un nouveau devis » |
| DEMO-1 | mineur | ni la démonstration ni les exemples d'Opus Dev ne montrent l'alerte |
| TEXTES-1 | mineur | quatre commentaires et une phrase d'écran deviennent faux, et aucune étape ne les nomme |

`critique-droit.md`, poussée avant celle-ci, voit aussi ECRAN-2 (DROIT-8), ECRAN-5 et une
part d'ECRAN-3 (DROIT-9). Deux lectures séparées, le même constat : ils sont gardés ici
avec leurs mesures d'écran.

## 1. Ce qui tient, mesuré

- **Aucun blocage ne reste.** 45 cas (quinze situations d'assurance × « Oui » / « Non » /
  rien) joués par la vraie séance, `composerLApercu` et `peutValider` : une attestation finie
  jointe donne le bouton dans tous les cas prévus par le §2.2 du plan, la RC professionnelle
  finie aussi ; « Non » donne le bouton sans alerte ; « aucune », « non jointe » et « sans
  date » continuent de bloquer, comme décidé.
- **L'alerte se voit avant le geste.** Le texte A, en gras rouge, est la PREMIÈRE chose sous
  le titre de la feuille, sur deux lignes aux trois tailles, et les deux boutons restent
  entiers :

| fenêtre | lignes de l'alerte | bas de « Annuler » | à défiler |
|---|---|---|---|
| 393 × 852 | 2 | 820 | non |
| 375 × 667 | 2 | 635 | non |
| 320 × 568 | 2 | 536 | non |

- **Les contrôles existants rougissent là où le plan le dit** : `npm run verifier` sur le
  prototype rend 5 contrôles sur 60 : `verifier-apercu`, `-devis`, `-mentions` et `-postes`,
  tous au tableau 6.2, et `-atelier` pour quatre alertes du linter, un reste du prototype.
- **Le badge public « Assurance »** lit les pièces du PROFIL, pas celles de « Mon
  entreprise » : il ne bouge pas (LU).

## 2. Le grave

### ECRAN-1 — La nouvelle attestation garde l'ancienne date, et le devis le dit pour toujours

Le texte B dit : « rangez-la dans « Mon entreprise » **à la place de l'ancienne** ». Joué au
navigateur, exactement comme un artisan le ferait : « Mon entreprise » → la décennale finie →
« Fichiers » → `nouvelle.pdf` → « Enregistrer cette assurance ».

MESURÉ, avant puis après :

```
["decennale","2027-01-01","1/attestation-assurance-demo.pdf"]
["decennale","2027-01-01","1/attestation-assurance-demo-1798899553756.pdf"]
```

Le fichier est neuf, **la date est restée l'ancienne**, et aucun mot ne l'a signalé. L'écran
affiche même, sous une date déjà passée : « Jusqu'au 01/01/2027. Opus vous préviendra ici
quand la date sera passée. » (`FicheAssurance.js`, l. 265). La cause : `choisir()` (l. 156) ne
pose que le fichier.

**Aujourd'hui, c'est sans danger** : le point du rang 11 bloque tant que la date est passée, et
l'oblige à la corriger. **C'est 2c-5c qui retire ce filet.** Après :

- la page dira « Attestation valable jusqu'au 01/01/2027 » alors que le fichier joint est en
  cours — une phrase FAUSSE, lue par le client, figée dans un devis validé qui ne se modifie
  plus ;
- l'alerte, la feuille et l'envoi continueront de dire « demandez la nouvelle » à quelqu'un
  qui vient de la ranger ;
- la question 10 pour l'iPhone (« rangée À LA PLACE de l'ancienne, plus aucun
  avertissement ? ») échouera, et on cherchera un défaut ailleurs.

**Proposition** : (a) dans B, « … à la place de l'ancienne, **avec sa date de fin** », et la
même précision dans la question 10 ; (b) dans `FicheAssurance.js`, quand un fichier neuf est
choisi (ou repris du badge) et que la date affichée est déjà passée, une ligne rouge sous la
date : « Cette date est celle de l'ancienne attestation : choisissez celle de la nouvelle. » —
sans bloquer ; (c) sous une date passée, ne plus dire « Opus vous préviendra » mais « Cette
date est passée. » ; (d) un contrôle au navigateur : fichier changé, date laissée → la ligne
est là. Aucune migration.

## 3. Les moyens

### ECRAN-2 — « Rien ne manque », en vert, sous l'alerte

Le plan retire le vert de la ligne « parce qu'il rassurerait à tort » (T11). Deux écrans plus
loin, il reste. MESURÉ (captures) :

- la carte « Pour le remettre » : le bloc rouge, puis, en GRAS VERT (`C.okTexte`), « Ce
  devis : rien ne manque de ce qu'Opus vérifie aujourd'hui. » (`PourRemettre.js`, l. 438) ;
- le dépliant de l'aperçu : la phrase D, puis « Rien ne manque de ce qu'Opus vérifie
  aujourd'hui. » (`etapes-apercu.js`, l. 268 et 607).

C'est faux : Opus vérifie cette date, et vient de dire qu'elle est passée. Le plan ne nomme
aucune de ces deux phrases ; son sabotage S34 défend seulement leur ORDRE, c'est-à-dire qu'il
garde la contradiction.

**Proposition** : avec l'alerte, la carte dit, en encre ordinaire, « Ce devis : aucun point ne
l'arrête. Lisez l'avertissement ci-dessus. », et le dépliant ne dit plus « Rien ne manque ».
Un contrôle fait tourner les deux, et refuse « rien ne manque » quand une alerte est là.

### ECRAN-3 — Une ligne orange qui dit que tout va bien

MESURÉ, aux trois largeurs : la ligne reste orange et dit « ce devis — aucun point · votre
entreprise — aucun point » ; son étiquette pour VoiceOver dit la même chose. Ni mot, ni
pictogramme, ni voix ne disent pourquoi elle n'est pas verte. C'est ce qui l'avait fait
réagir le 25/11, et la règle du projet est que la couleur ne porte jamais l'information seule.
Le plan le sait à moitié : il en fait la question 2 de l'iPhone (« comprend-il pourquoi ? »).

La place existe. MESURÉ dans la vraie ligne (les deux, en haut et en bas) :

| le texte | 393 | 375 | 320 |
|---|---|---|---|
| celui du plan | 2 lignes, 74 points | 2, 74 | 2, 74 |
| « … · votre entreprise — aucun point **· à lire avant de valider** » | **2, 74** | **2, 74** | **2, 74** |
| « … · attestation décennale finie » | 2, 74 | 2, 74 | 3, **92** |

**Proposition** : ajouter « · à lire avant de valider » (le titre H, déjà au plan) à la ligne
ET à son étiquette parlée quand l'alerte est là. Aucune ligne de plus, aucun saut. Ses
gabarits cachés (`garderLaPlace`) sont à revérifier avec ce texte.

### ECRAN-4 — L'alerte dit quoi faire, et les boutons qui y menaient disparaissent

Aujourd'hui, le point du rang 11 porte un bouton vers « Mon entreprise », à la section
Assurances (`devis.js`, l. 5390-5391), et, sans réponse, un second vers la question du
chantier (`QUESTION_DU_CHANTIER`, l. 6865). En devenant un AVIS, il perd les deux : les avis
n'ont pas de bouton (LU, et vu sur les captures). Or B dit « rangez-la dans « Mon
entreprise » » et C « répondez « Non » dans « Le chantier » ». Le plan n'annonce pas cette
perte.

**Proposition** : le bloc « À lire avant de valider » garde les deux mêmes boutons, par les
mêmes fonctions (`actionDuPoint`, `secondeActionDuPoint`) : « Compléter dans « Mon
entreprise » » toujours, « Répondre dans « Le chantier » » seulement avec C. À inscrire dans
E3, et à compter dans la hauteur du bloc (ECRAN-6).

### ECRAN-5 — Assurances pas lues : la ligne passe au VERT

L'avis B vient des assurances que le TÉLÉPHONE a lues, plus de la liste de la base. Un échec de
cette lecture les oublie (`OpusApp.js`, `setMesAssurances(undefined)`). MESURÉ, la même
attestation finie :

```
assurances lues      | avis : avis_attestation_echue | VERT : non
pas lues (undefined) | avis : aucun                  | VERT : oui
null                 | avis : aucun                  | VERT : oui
```

Le plan écrit « il se tait — la feuille, elle, ne se trompe pas ». C'est vrai de la feuille ;
mais se taire, ici, c'est afficher une coche verte. Avant 2c-5c, la base comptait le point et
la ligne restait orange, même sans réseau pour « Mon entreprise » : c'est un recul.

**Proposition** : quand la question n'est pas « Non » et que les assurances ne sont pas une
liste LUE, pas de vert (un troisième état de `alerte`, « inconnu »). Un sabotage de plus, et un
contrôle qui fait tourner les trois lignes ci-dessus.

### CONTROLE-1 — Une mesure qui ne peut pas échouer

§6.3 : « la ligne n'est pas verte ». L'entreprise de la démonstration a TOUJOURS cinq points
(`verifier-emetteur` l'exige) : sa ligne n'est donc jamais verte, alerte ou pas. MESURÉ : sans
compléter « Mon entreprise » d'abord, il n'y a ni ligne verte possible, ni bouton « Valider et
numéroter » dans l'aperçu — la suite de la section (le dépliant, la feuille, « valider rend un
numéro ») ne se joue pas non plus. Le sabotage S31 compte sur cette mesure.

**Proposition** : écrire dans §6.3 que la section commence par compléter l'entreprise (comme
celle de 4b) et par une CONTRE-ÉPREUVE : attestation en cours → la ligne est VERTE ; puis la
date à la veille → elle ne l'est plus. Sans la première moitié, la seconde ne prouve rien.

### CONTROLE-2 — « La base » de la vérification n° 2 n'est pas la base

La vérification n° 2 est la plus importante du plan : « la base ne demande rien ⇔ la page n'a
pas de crochet du rang 11 », sur les 42 combinaisons. C'est son absence qui a laissé passer le
blocage du 02/01. Mais elle tourne sous `node` : elle n'a que les réponses de la VRAIE fonction
qui sont dans `cas-remise.json`. MESURÉ : ce fichier porte aujourd'hui 14 combinaisons
différentes d'assurances et de réponse ; les sept cas de E0 en ajoutent six. Une vingtaine au
plus sur 42. Pour les autres, « la base » sera le MIROIR — et le miroir et la page lisent la
même fonction, `etatDeLAttestation` : ils ne peuvent pas se contredire.

Parmi les absentes : finie + une en cours sans réponse, une RC professionnelle finie à côté
d'une décennale en cours, deux finies sans réponse. Ce sont justement des cas que la règle
débloque.

**Proposition** : ajouter à E0 toutes les combinaisons qui manquent (une vingtaine de cas
courts, engendrés par une boucle), et faire lire à la n° 2 l'attendu de `cas-remise.json`,
jamais le miroir. Ou dire dans son titre qu'elle compare le miroir à la page.

## 4. Les mineurs

- **CONTROLE-3 — deux points de marge à 320 × 568.** La feuille y fait 382 points pour 384
  visibles (454 au plus, moins l'en-tête). Une seule ligne de plus (18 points) coupe « Annuler » :
  le découpage de WebKit, un texte agrandi, ou le texte plus long que propose
  `critique-droit.md` — mesuré sur deux lignes, il tient, mais sans rien en réserve. La
  feuille défile, donc rien n'est perdu. *Proposition* : la mesure de §6.3 écrit les deux
  nombres, pas seulement « entiers sans défiler », et la question 4 de l'iPhone se pose aussi
  avec le texte agrandi.
- **CODE-1 — « finie » attrape tout le reste.** `return jointes.length ? 'echue' : 'absente'` :
  une date que l'écran ne sait pas lire (`'infinity'`, que seul un client modifié écrit) devient
  « finie ». MESURÉ : bouton présent, aucune alerte, aucune pièce citée, aucune date sur la
  page. Une règle qui débloque ne doit pas débloquer dans le doute. *Proposition* : « finie »
  exige une date LUE et passée ; sinon `'sans_date'`, qui demande la date. Une ligne, et un cas.
- **ECRAN-6 — treize lignes rouges.** Avec C, le bloc B fait 258 points à 393 et 375, 330 à 320
  (son bas à 515 sur 568) : à 320, il occupe tout l'écran, et la liste ne se voit plus. Un pavé
  qu'on ne lit pas ne prévient pas. *Proposition* : la première phrase en gras rouge, la suite en
  encre ordinaire, C à part.
- **ENVOI-1 — « faites un nouveau devis » reste à côté.** T14 le retire des deux textes de la
  décennale, parce que c'est un mauvais conseil pour un devis déjà validé. `suiteManquantes`
  (`envoi-devis.js`, l. 130) le garde, et peut s'afficher dans le MÊME volet (un justificatif de
  label manquant et une décennale finie). *Proposition* : le changer aussi, ou écrire pourquoi
  non.
- **DEMO-1 — l'alerte n'existe nulle part sans un script.** « La démonstration suit toute
  seule ; ses données ne changent pas » : aucune donnée n'a d'assurance finie, aucun exemple
  d'Opus Dev non plus (sauf un état du « volet d'envoi », qui ne montre que l'envoi). Sans
  `.env`, personne ne verra jamais ni B, ni A, ni la date sur la page.
  *Proposition* : une seconde assurance de démonstration ne convient pas (elle changerait tous
  les devis) ; un exemple d'Opus Dev « attestation finie », hors du paquet publié, montrerait la
  page et le dépliant sur l'iPhone sans toucher à ses vraies données.
- **TEXTES-1 — ce qui devient faux, et qu'aucune étape ne nomme** : les commentaires de
  `ChantierDevis.js` (l. 16-20 : « sans attestation valable […] empêchera de remettre le
  devis ») et de `FicheEmetteur.js` (l. 971-975 : « ne se remettra qu'avec son attestation ») ;
  ceux de `ligneRemisePrete` (« les avis ne l'éteignent pas ») et d'`avisDuDevis` (« le rang 11
  parle déjà ») ; et, sous D, la phrase « … n'est pas encore jointe : sur iPhone, la fiche du
  devis validé la préparera… », qui ne dit pas que c'est l'ANCIENNE. *Proposition* : les ajouter
  à E2 et E3.

## 5. Les sabotages à ajouter au §7

| le défaut remis | ce qui doit le refuser |
|---|---|
| « rien ne manque » gardé avec l'alerte, dans la carte ou le dépliant | un contrôle qui fait tourner les deux |
| la ligne sans « à lire avant de valider », à l'œil ou pour VoiceOver | `verifier-devis`, sur le texte et l'étiquette |
| assurances pas lues → vert | `ligneRemisePrete` jouée sur les trois états |
| les boutons du bloc retirés, ou menant ailleurs | n° 10, et `mesure-devis` |
| fichier neuf, ancienne date, aucun mot | `mesure-devis`, section « Mon entreprise » |
| une date illisible devient « finie » | « d. » de `verifier-devis` |
| la contre-épreuve verte retirée de la section neuve | la forme figée de la section |

## 6. Le poids

MESURÉ, dans la même copie, le même dossier temporaire, `--clear` : 8 303 432 octets avant,
**8 308 423 avec le prototype, soit +4 991** (le plan : +2 875 avec le sien). Les deux sont dans
la fourchette annoncée, 3 à 6 Ko ; la taille n'est pas additive. Il resterait environ 19 à 20 Ko
sous l'alarme de 8 327 733. **Le poids ne bloque pas 2c-5c**, même avec les propositions d'ici et
de la critique du droit (des textes et deux boutons : DÉDUIT, un ou deux Ko) — mais le seuil des
15 000, où l'on prévient le propriétaire, n'est plus loin : le remesurer à E3, pas seulement à E2
et E4. (Mesuré avec un `node_modules` en lien : ne comparer que ces deux nombres entre eux.)

## 7. Ce qui n'a pas été vérifié

Tout WebKit, et donc l'iPhone : les lignes de l'alerte, la hauteur de la feuille, VoiceOver, le
texte agrandi. La vraie base : rien n'y a été lu ni écrit pour cette critique. La règle SQL du
plan (la lecture 1 l'a jouée). La page imprimée. Le volet d'envoi à l'écran (il ne s'ouvre que
sur iPhone). Les dix vérifications neuves, qui ne sont pas écrites : CONTROLE-1 et -2 jugent leur
énoncé, pas leur code. Le droit : `critique-droit.md`.
