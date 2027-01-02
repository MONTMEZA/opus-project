# 2c-5c — critique adverse du plan v1 : le droit et les mots (02/01/2027)

Le plan critiqué : `PLAN-2C-5C.md`, au commit `776e0e8`. L'angle : chaque texte est-il
vrai, compréhensible, loyal envers le client ? contredit-il un texte déjà approuvé ? la
décision « Prévenir sans bloquer » est-elle tenue exactement ? que faut-il demander au
propriétaire, et qui ne l'est pas ?

**MESURÉ** : joué ici, dans une copie sous `/dev/shm` effacée ensuite (la règle, la page et
les pièces du plan, sur la photo du cas 1 de `cas-instantane.json`, par les vraies
`composerLApercu` et `piecesCiteesParLaPage` ; les largeurs sous Chromium, en Inter gras de
12 points, la taille de la feuille). **LU** : dans le code, un texte du dépôt, ou la copie
LEGI de la session. **DÉDUIT** : ni l'un ni l'autre. Ce n'est pas un avis d'avocat.

## 0. En bref

Le fond tient : la règle du rang 11, l'alerte qui n'est jamais un blocage, « fait suite »
plutôt que « remplace », la date imprimée. **Ce sont les mots qui ne tiennent pas encore.**

- **Deux graves.** « Vous pouvez valider ce devis » s'affichera alors que le bouton n'est
  pas là. Et une page peut nommer le NOUVEL assureur juste au-dessus de « attestation à
  joindre » pendant que le client reçoit l'ANCIENNE.
- **Onze moyens.** L'alerte ne dit ni de demander si l'on est toujours assuré, ni que le
  devis validé gardera l'ancienne attestation pour toujours. La responsabilité civile
  professionnelle est débloquée SANS prévenir, et cela se cache dans une demi-phrase de la
  question 2. La phrase décidée le 27/12 pour la feuille « Faire une nouvelle version » a
  disparu sans un mot.
- **Sept mineurs.**

| n° | gravité | en une ligne |
|---|---|---|
| DROIT-1 | grave | « Vous pouvez valider ce devis » est faux dès qu'un autre point manque |
| DROIT-2 | grave | la même page pour deux attestations différentes : le client lit la nouvelle, reçoit l'ancienne |
| DROIT-3 | moyen | rien ne dit que le devis validé garde l'ancienne attestation |
| DROIT-4 | moyen | « suis-je toujours assuré ? » a disparu ; les conditions interdisent déjà ce devis si la réponse est non |
| DROIT-5 | moyen | la feuille, dernier écran avant le numéro, ne dit pas le risque — il tient pourtant |
| DROIT-6 | moyen | B affirme un délit pour un simple dépannage ; et « elle » y désigne la page |
| DROIT-7 | moyen | D : « demandez la nouvelle avant d'ouvrir » — il faut l'AVOIR donnée |
| DROIT-8 | moyen | « Rien ne manque de ce qu'Opus vérifie » juste sous l'alerte |
| DROIT-9 | moyen | la ligne verte revient quand les assurances n'ont pas été lues |
| DROIT-10 | moyen | RC professionnelle : « sans bloquer », mais pas « prévenir », et pas demandé clairement |
| DROIT-11 | moyen | aucune limite d'ancienneté : il ne l'a pas entendu |
| DROIT-12 | moyen | l'ancienne assurance s'imprime pour toujours à côté de la nouvelle : pas montré |
| DROIT-13 | moyen | « la page dira qu'elle fait suite » : décidé, reporté à 2c-5c, oublié |
| DROIT-14 | mineur | E : « sinon, donnez-la » ne se comprend pas ; la troisième phrase est oubliée |
| DROIT-15 | mineur | C pousse vers « Non » sans le « dans le doute, gardez « Oui » » approuvé |
| DROIT-16 | mineur | « valable jusqu'au 01/01 », puis « Expirée le 01/01 » sur l'écran où l'on envoie |
| DROIT-17 | mineur | ajouter la nouvelle sans sa date rebloque : ni dit, ni clair |
| DROIT-18 | mineur | la place de « fait suite » : une troisième réponse existe, et n'est pas offerte |
| DROIT-19 | mineur | quatre textes jamais montrés ; trois commentaires deviennent faux |
| DROIT-20 | mineur | il a DÉJÀ effacé la date : le §9 du plan est dépassé, et la page se tait à « Non » |

## 1. Les deux graves

### DROIT-1 — « Vous pouvez valider ce devis » s'affiche quand on ne peut pas

B (en haut de « Pour le remettre ») et D (en premier dans l'aperçu) le disent. Or leur
seule condition est « attestation finie, et pas « Non » » (plan §2.1 et E3). Rien ne
regarde le reste.

- Un brouillon neuf, sans client ni délai : la carte commencera par « Vous pouvez valider ce
  devis », suivie des points à régler (DÉDUIT du plan).
- Dans l'aperçu, D dira « … Vous pouvez valider ce devis ; demandez la nouvelle… », et la
  phrase suivante (MESURÉ, la vraie fonction, quatre points) : « 3 points se voient dans la
  page, entre crochets ; 1 se règle dans Opus et ne s'imprime pas : la liste « Pour le
  remettre » le dit. »
- Même sans aucun point, le bouton manque pour d'autres raisons : une autre présentation que
  la sienne (« Pour valider, revenez à « Classique » »), un logo illisible (LU, règles 7 et 8
  de `peutValider`).

C'est exactement ce qu'il a vécu le 02/01 : un écran qui dit oui, et pas de bouton.

**Proposition** : ne parler que de l'attestation — « Opus ne bloque pas ce devis **pour
cela** ». Et un contrôle : ni B ni D ne contiennent « vous pouvez valider ».

### DROIT-2 — Le client lit la nouvelle assurance, et reçoit l'ancienne attestation

Le cas « finie jointe + la nouvelle écrite, sans son fichier » (§2.2, « Accepté »).
MESURÉ, la page du plan :

> Assurance décennale — ANCIEN ASSUREUR… Attestation valable jusqu'au 01/01/2026
> Assurance décennale — NOUVEL ASSUREUR… Contrat n° N2
> Attestation d'assurance décennale de l'entreprise : à joindre à ce devis.

Fichier préparé pour l'envoi : **l'ancien**. Avec la nouvelle jointe, la page est **la même,
mot pour mot**, et le fichier préparé est **le nouveau**. Le client ne peut pas savoir, et il
lira l'inverse : la ligne « à joindre » suit le nouvel assureur.

- La raison de T4 (« la ligne « à joindre » suit l'assurance sur la page, MESURÉ ») n'est
  vraie qu'avec UNE assurance. Avec une RC professionnelle après la décennale, la ligne
  tombe sous la RC (MESURÉ) : la date et « à joindre » ne se touchent plus.
- A et B disent à cet artisan « demandez la nouvelle » : il l'a déjà écrite, il a oublié le
  fichier. La lecture 2 (§2, « à prévenir plus fort ») donnait la phrase ; le plan répond
  « l'alerte dit de ranger la nouvelle ». A ne le dit pas.

**Proposition** : (a) dans l'état « finie » seulement, poser la ligne « à joindre » **juste
sous l'assurance qu'elle cite**, pas après la dernière (le texte reste la constante, l'égalité
de `composition-apercu.js` tient, et aucune page d'attestation en cours ne change) ; (b) une
variante de A et de B quand une décennale en cours est écrite sans fichier : « La nouvelle est
dans « Mon entreprise », mais sans son fichier : joignez-le. » ; (c) une vérification : la
ligne « à joindre » suit immédiatement l'assurance dont le chemin part.

## 2. Les onze moyens

### DROIT-3 — Le devis validé garde l'ancienne attestation : aucun texte ne le dit

Le plan le sait (§2.3 : « un devis validé garde l'ANCIENNE attestation **pour toujours** »).
Aucun des textes A, B, C, D, H ne le dit à l'artisan. Pire, B conseille « rangez-la dans
« Mon entreprise » », et l'aperçu ajoute sous D (LU, `phraseDesPiecesAJoindre`, inchangée) :
« L'attestation décennale n'est pas encore jointe : sur iPhone, la fiche du devis validé la
préparera avec lui pour l'envoi. » Il comprendra : je valide, je range la nouvelle, Opus
l'enverra. C'est faux : Opus enverra l'ancienne. Il l'apprendra à l'envoi (E), une fois le
numéro pris.

C'est LA chose à savoir avant un geste qui ne se défait pas : valider maintenant avec
l'ancienne, ou attendre la nouvelle.

**Proposition** : dans B, « Une fois validé, ce devis gardera l'ancienne attestation, même si
vous rangez la nouvelle ensuite : si vous pouvez l'attendre, attendez-la. » Et, dans l'état
« finie », la phrase de l'aperçu devient : « C'est cette attestation, valable jusqu'au {fin},
que la fiche du devis validé préparera pour l'envoi. »

### DROIT-4 — « Êtes-vous toujours assuré ? » a disparu

La lecture 3 en faisait son point 3 et sa première consigne (« le premier geste utile est
d'appeler l'assureur : suis-je toujours couvert ? ») ; son texte M1 disait « soyez sûr d'être
toujours assuré ». Ni A, ni B, ni D, ni E ne le disent, et le plan n'annonce pas ce retrait.
B parle seulement du jour où le chantier s'ouvre. Or, pour celui qui n'est plus assuré, le
problème commence **au devis** :

- la page lui fait dire « Assurance décennale — … Contrat n° … » : une présentation qui peut
  tromper sur « les qualités, les aptitudes et les droits du professionnel » (LU, code de la
  consommation, L. 121-2, 2°, f) ;
- **les conditions d'Opus l'interdisent déjà** : « Ce qui est interdit : […] **Proposer des
  travaux sans assurance** ni facture. » (LU, `legal.js`, l. 1912). Le plan dit « aucun texte
  légal » et ne cite pas cette phrase ; la lecture 3 (§4.4) ne l'avait pas vue non plus. Un
  écran qui dit « vous pouvez valider » à côté d'une condition qui l'interdit se contredit.

**Proposition** : dans B, AVANT tout le reste : « Demandez d'abord à votre assureur si vous
êtes toujours assuré : si vous ne l'êtes plus, ne donnez pas ce devis. » Aucun texte légal à
changer.

### DROIT-5 — La feuille ne dit pas le risque, alors que la place existe

La question qu'il a lue promettait « une alerte bien visible », et disait pourquoi :
« l'ancienne peut ne plus couvrir le chantier : ce serait sous votre responsabilité »
(`8-reponses.md`). A, le seul texte du dernier écran, dit une date et « demandez la
nouvelle » : une corvée de papier, pas un risque. T9 invoque la place. MESURÉ, en gras de
12 points :

| le texte | caractères | 288 points | 361 points (son iPhone) |
|---|---|---|---|
| A du plan | 85 | 2 lignes | 2 lignes |
| « Votre attestation décennale a pris fin le 01/01/2027 : elle peut ne pas couvrir ce chantier. » | 92 | **2 lignes** | **2 lignes** |

Le même coût, et il dit la conséquence. « A pris fin » est le mot déjà approuvé dans les
conditions (22/12), sans l'erreur d'un jour d'« expirée ».

**Proposition** : lui montrer les deux, celui-ci recommandé. Ce qu'il faut faire est dans B.

### DROIT-6 — B affirme un délit qui n'existe pas pour un dépannage

« Ouvrir **ce chantier** sans être assuré est en principe un délit ». B s'affiche aussi quand
la question décennale n'a PAS de réponse — et C ajoute aussitôt « si ces travaux ne peuvent
pas engager votre décennale… ». Pour un robinet remplacé, la phrase est fausse : L. 243-3 ne
punit que les manquements à L. 241-1 à L. 242-1, donc ceux dont la responsabilité décennale
peut être engagée (LU). La réserve « pour des travaux qui peuvent engager votre décennale »
porte sur la phrase d'avant, pas sur celle-là : c'est le défaut DROIT-1 de 2c-4b, refait.

Et, dans la même phrase : « **la page** dira cette date. Mais **elle** ne couvre en
principe… » : « elle » est la page. Le plan a remplacé « il la citera » (M2) par « la page
dira », et a perdu le nom de l'attestation.

**Proposition** : « Si ces travaux peuvent engager votre décennale, la loi demande de joindre
au devis une attestation de cette assurance, et ouvrir le chantier sans être assuré est un
délit (code des assurances, L. 243-2 et L. 243-3). » ; et « cette attestation ne couvre… ».

### DROIT-7 — D : demander ne suffit pas

« … **demandez** la nouvelle avant d'ouvrir ce chantier. » La loi veut qu'à l'ouverture on
**justifie** de l'assurance (LU, L. 241-1, al. 2), et la fiche publique F2034 que l'attestation
soit **remise** avant (lecture 3). Celui qui l'a demandée le matin et commence l'après-midi a
suivi D à la lettre, et il est en faute. B, lui, dit « donnez-la à votre client avant d'ouvrir
son chantier » : deux écrans, deux consignes.

**Proposition** : « Votre attestation décennale était valable jusqu'au {fin}, et cette page le
dit. Votre client doit avoir la nouvelle avant l'ouverture de son chantier. »

### DROIT-8 — « Rien ne manque », juste sous l'alerte

Deux textes restent tels quels et suivront l'alerte quand aucun autre point ne reste (LU,
MESURÉ) : dans l'aperçu, « **Rien ne manque de ce qu'Opus vérifie aujourd'hui.** » ; dans la
carte, « **Ce devis : rien ne manque de ce qu'Opus vérifie aujourd'hui.** ». Or Opus vient de
vérifier cette date, et de dire que la loi demande une attestation que ce devis n'a pas.
S34 défend seulement l'ORDRE des deux phrases. Le code le disait déjà d'un autre cas : « Sans
cette phrase, « rien ne manque » mentirait ».

**Proposition** : avec l'alerte, « Rien **d'autre** ne manque… » et « Ce devis : rien
**d'autre** ne manque… ». Deux mots, et c'est vrai.

### DROIT-9 — La ligne verte revient quand Opus n'a rien pu lire

T11 : pas de vert tant que l'attestation est finie. Mais l'alerte vient des assurances lues
par le téléphone, et un échec de cette lecture les **oublie** (LU, `OpusApp.js`, l. 4502).
L'avis se tait, `alerte` vaut `false` par défaut, la base ne compte plus rien : la ligne
passe au VERT (MESURÉ : `ligneRemisePrete({ etat: 'liste', lue: { total: 0 } })` rend
`true`). Avant 2c-5c, la base comptait le point : elle restait orange. Le plan voit le silence
(E3 : « il se tait — la feuille, elle, ne se trompe pas »), pas le vert. La règle écrite de
cette ligne est l'inverse : « une valeur douteuse ÉTEINT le vert ».

Et quand elle reste orange, elle dit « aucun point » avec les mêmes mots qu'en vert : seules
la couleur et l'absence d'une coche portent l'alerte, ce que le projet refuse ; rien ne dit
POURQUOI, à l'œil comme à VoiceOver.

**Proposition** : si la réponse n'est pas « Non » et que les assurances ne sont pas une liste
lue, pas de vert. Et le libellé parlé des deux lignes dit l'alerte (« à lire avant de
valider ») ; à l'écran, le dire au propriétaire avec une image.

### DROIT-10 — La RC professionnelle : « sans bloquer », mais pas « prévenir »

T3 la débloque et ajoute « **aucune alerte** ». Sa réponse est « **Prévenir** sans bloquer »,
et la question ne parlait que de la décennale : `8-reponses.md` range la RC dans « ce qu'elle
ne tranche PAS, à lui montrer avant de l'écrire ».

- Le plan écrit que la décision du 15/12 « ne bouge pas ». Le cas mesuré qui l'a fait naître
  est précisément « une RC professionnelle échue » (LU, `A-FAIRE.md`, CONTRE-SEC-1) : pour ce
  cas, elle est annulée.
- Au §10, c'est une fin de phrase dans la question sur la DATE : « … et aussi pour une RC
  professionnelle finie, qui ne bloquera plus non plus ». Il peut dire oui sans l'avoir vu.
- « Mon entreprise prévient déjà » : seulement en lecture, sur un autre écran. Et Opus écrit
  lui-même que, pour un particulier, « la loi demande de lui communiquer l'assurance de
  responsabilité professionnelle » (`emetteur.js` ; LU, R. 111-2, 9°).

**Proposition** : une question à part (ci-dessous, n° 2), recommandée « ne bloque plus, et
une phrase dans l'aperçu » : « Votre assurance « … » : son attestation était valable jusqu'au
{fin}, et cette page le dit. » Pas dans la feuille.

### DROIT-11 — Finie depuis trois ans, elle passe aussi : il ne le sait pas

La question lui disait : « C'est utile **en janvier, quand l'assureur tarde** à envoyer la
nouvelle. » Le plan (§2.2, « aucune ancienneté ») laisse passer une attestation finie depuis
un an ou cinq. « Il n'a pas demandé de borne » : on ne lui a pas dit qu'il n'y en avait pas.
Or le sens change : au bout d'un mois, le papier tarde ; au bout de quinze, il n'est
probablement plus assuré (DÉDUIT). Le §10 n'en parle pas.

**Proposition** : le lui dire, avec un choix simple : pas de limite (recommandé : « prévenir
sans bloquer », et DROIT-4 pose la bonne question), ou bloquer de nouveau après un délai.

### DROIT-12 — L'ancienne assurance s'imprime pour toujours à côté de la nouvelle

« Une ancienne attestation rangée à côté de la nouvelle ne bloque plus » : vrai. Mais la page
montrera LES DEUX au client, à chaque devis, à « Non » aussi (MESURÉ, DROIT-2) ; et avec deux
finies, « valable jusqu'au 31/12/2024 » puis « … 31/12/2025 ». T12 dit qu'« envoyer trois
vieilles attestations n'aide personne » ; les imprimer non plus.

Le §10 ne montre pas cette page, et n'offre qu'un faux contraire (« ne rien imprimer
laisserait croire que tout est à jour »). La lecture 3 (§3.3, B) avait une vraie troisième
réponse : ne plus imprimer l'ancienne quand une autre de même nature est en cours.

**Proposition** : lui montrer l'image de cette page et les deux choix. Recommandé : la laisser
(Opus ne retire pas seul ce qu'il a déclaré) et le dire dans B : « à la place de l'ancienne :
à côté, l'ancienne continuerait de s'imprimer ».

### DROIT-13 — La feuille « Faire une nouvelle version » devait l'annoncer

Décidé avec Q5 = A (LU, cahier v2 §5.5) : la fin du corps ajoute « **La page de la nouvelle
version dira qu'elle fait suite à celui-ci.** ». 2c-5b l'a retirée exprès, parce que la page
ne le disait pas encore : « elle naît avec 2c-5c » (LU, `preparation-2-ecran.md`, E4). Le
plan n'en dit pas un mot — ni aux textes, ni aux contrôles, ni dans « ce qui se contredit ».

Et c'est l'endroit où dire les deux risques de la lecture 3 (§5), absents du §10 : un client
peut croire que les deux devis **s'ajoutent** ; et si l'ancien n'est **jamais parti** (une
faute vue avant l'envoi), il lira un numéro qu'il ne connaît pas. Seul l'artisan peut
l'expliquer, encore faut-il qu'il le sache.

**Proposition** : ajouter la phrase décidée, suivie de « Dites-lui lequel des deux vous lui
proposez. », la lui montrer, et l'ajouter à `mesure-devis` et à `verifier-devis` 5b.

## 3. Les sept mineurs

- **DROIT-14 — E.** « Si vous avez la nouvelle, ajoutez-la… ; **sinon, donnez-la** à votre
  client » : donner ce qu'on n'a pas. → « sinon, donnez-la à votre client **dès que vous
  l'aurez**, et avant d'ouvrir son chantier ». Et `A-FAIRE.md` (ED-4) nomme TROIS phrases à
  revoir avec 2c-5c ; le plan en change deux. La troisième, `suiteManquantes` (« … puis
  faites un nouveau devis »), peut s'afficher dans le même volet que E (un justificatif de
  label manquant et une décennale finie, LU) : deux conseils opposés. La changer, ou dire
  pourquoi non.
- **DROIT-15 — C.** Répondre « Non » éteint l'alerte d'un appui : la tentation est réelle.
  L'aide approuvée de la question finit par « Dans le doute, gardez « Oui » : c'est le cas le
  plus sûr. » ; C l'oublie. Et « ce devis ne demandera plus d'attestation » est inexact : il
  n'en demande déjà plus. → « Si vous êtes sûr que ces travaux ne peuvent pas engager votre
  décennale, répondez « Non » dans « Le chantier ». Dans le doute, gardez « Oui ». »
- **DROIT-16 — un jour d'écart.** B dit « valable jusqu'au 01/01/2027 » et envoie dans « Mon
  entreprise », où la même date se lit « **Expirée le 01/01/2027** » (LU,
  `etatDeLAssurance`). Le plan le met en « facultatif ». Il devient visible à chaque alerte :
  le corriger dans E3 (« Fin de validité dépassée (valable jusqu'au …) », la forme déjà
  choisie pour les labels).
- **DROIT-17 — le paradoxe de T1.** Ajouter la nouvelle SANS sa date rebloque un devis que
  l'ancienne laissait passer. Le choix est bon, mais le §10.3 ne le dit pas, et le point dira
  « Écrivez la date de fin de **votre attestation décennale** » à quelqu'un qui en a deux,
  dont une datée. La fonction est remplacée de toute façon : « … de votre nouvelle
  attestation » quand une autre est datée, ou le dire dans `A-FAIRE`.
- **DROIT-18 — la place de « fait suite ».** Il a lu en Q5 : « **Sous son numéro** ». Le
  §10.4 oppose sa place (« deux lignes, et parfois une page ») à celle du plan. La lecture 2
  (§4.4, MESURÉ) a une troisième réponse : « Fait suite au n° DEV-… du … », sous le numéro,
  sur UNE ligne, aucune page de plus — sa place, des mots plus courts. Et « parfois », c'est 1
  cas sur 18. Lui montrer les trois.
- **DROIT-19 — ce qui n'est pas montré, ce qui devient faux.** Le §10 lui montre A, B et E ;
  C, D, E bis et H n'y sont pas. Et trois commentaires diront le contraire du code :
  `legal.js` l. 65 et l. 1867 (« la page du nouveau devis […] ne nomme pas l'ancien »),
  `reponse-devis.js` l. 54. E4 ne nomme que les contrôles. (Toucher un commentaire de
  `legal.js` ne change pas `VERSION`.)
- **DROIT-20 — la date est déjà effacée.** Depuis la reprise de l'essai (LU,
  `essai-iphone-2c-5.md`, `40b6378`, 15 h 05), il a touché « Effacer la date » et validé un
  devis d'essai « Non ». Le §9 (« qu'il n'y touche pas avant ») ne vaut donc plus : la question
  1 de l'iPhone échouerait, puisque sans date un devis « Oui » bloque. À lui dire : remettre la
  vraie date, mais **APRÈS le `git pull`** (avant, elle rebloque tout), jamais en laissant
  croire que l'effacer est une façon de faire. Et le trou qui reste : à « Non », une
  attestation sans date s'imprime sans aucune réserve ni alerte ; effacer la date devient le
  moyen de faire taire Opus ET la page. Le dire avec la question 4.

## 4. Ce qu'il faut lui demander : la liste du §10, récrite

1. **Les mots de l'alerte** — les images de la feuille, de la carte et de l'aperçu, avec A, B,
   C, D et E. La ligne reste orange, et pourquoi.
2. **Une RC professionnelle (ou une autre assurance) finie** : ne bloque plus, avec une phrase
   dans l'aperçu (recommandé) ; ou continue de bloquer. C'est un changement de sa réponse du
   15/12.
3. **La page** — deux images : une seule assurance finie ; l'ancienne À CÔTÉ de la nouvelle.
   Garder l'ancienne (recommandé), ou ne plus l'imprimer quand une autre est en cours.
4. **Une attestation sans date** : Opus la demande toujours — et, ajoutée à côté de l'ancienne,
   elle rebloque le devis tant que sa date n'est pas écrite. Il a effacé la sienne le 02/01 :
   il faudra la remettre après la mise à jour (DROIT-20).
5. **La place de « fait suite »** : trois images.

Et, hors du plan mais du même ordre (« Validé » lu « accepté », son retour de 15 h 13) : si le
mot change, c'est à décider AVANT d'écrire A et B, qui disent « valider ».

À lui dire, sans question : aucune limite d'ancienneté (DROIT-11, ou en faire une question) ;
un devis validé garde l'ancienne attestation ; ses deux offres, et le client qui peut croire
qu'elles s'ajoutent.

**B récrite, pour discussion** (deux paragraphes ; les mots en gras sont ceux qui manquent) :

> Votre attestation décennale était valable jusqu'au {fin}. Opus ne bloque pas ce devis **pour
> cela**, et sa page dira cette date ; mais **cette attestation** ne couvre en principe que
> les chantiers ouverts jusqu'à ce jour-là. **Demandez d'abord à votre assureur si vous êtes
> toujours assuré : si vous ne l'êtes plus, ne donnez pas ce devis.** Si ces travaux peuvent
> engager votre décennale, la loi demande de joindre au devis une attestation de cette
> assurance, et ouvrir le chantier sans être assuré est un délit (code des assurances,
> L. 243-2 et L. 243-3).
>
> **Une fois validé, ce devis gardera l'ancienne attestation, même si vous rangez la nouvelle
> ensuite : si vous pouvez l'attendre, attendez-la.** Sinon, donnez-la à votre client avant
> d'ouvrir son chantier.

Elle est plus longue que celle du plan (574 caractères) : sa hauteur dans la carte est à
mesurer. Aucun de ces textes n'a été vu par lui, ni par un juriste.

## 5. Ce qui tient

- La règle du §2.1, et l'alerte qui n'est ni un point, ni une règle, ni une case à cocher :
  c'est « sans bloquer », exactement. Aucune attestation jointe bloque toujours : tenu.
- « Attestation valable jusqu'au » plutôt qu'« assurance » ou « expirée » : juste (LU, le
  champ demande « le dernier jour de validité de votre attestation »).
- « Ce devis fait suite au devis n° … du … » : il ne retire ni ne promet rien, et s'accorde
  avec la phrase des conditions approuvée le 29/12.
- L. 243-2, L. 243-3, L. 241-1, A. 243-3 et l'annexe I, relus dans la copie LEGI : la lecture
  3 les rapporte fidèlement.
- E ne conseille plus un nouveau devis pour un papier : c'est mieux pour le client.
- Aucune phrase des conditions n'est OBLIGATOIRE ; J-F7 au juriste suffit.

## 6. Pas vérifié

L'iPhone ; la hauteur réelle de la feuille et de la carte avec les textes proposés (leur
largeur, oui, pour A) ; VoiceOver ; ce qu'un juge dirait d'un devis accompagné d'une
attestation finie ; la fiche F2034, citée d'après la lecture 3.
