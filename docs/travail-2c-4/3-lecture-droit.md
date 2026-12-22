# 2c-4 — Donner le devis au client : lecture « droit et textes »

Lecture faite les 21 et 22/12/2026 sur `52e4ee9` (branche
`claude/vibrant-heisenberg-gfibrv`), sans rien modifier dans le dépôt.
Étiquettes : **LU** (fichier:ligne), **MESURÉ** (avec la commande),
**DÉDUIT** (raisonnement, non vérifié). Les articles « LU (Tricoteuses) » ont
été lus dans la conversion git de LEGI par le projet Tricoteuses
(`git.tricoteuses.fr/codes/…`, clones dans
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/sources/`), dont l'avertissement
dit « Il peut contenir des erreurs » : **jamais comparés à Légifrance**
(Légifrance répond 403 au conteneur — MESURÉ :
`curl -s -o /dev/null -w "%{http_code}" https://www.legifrance.gouv.fr/codes/article_lc/LEGIARTI000032226884`
→ `403`). Là où le texte Tricoteuses recoupe une source du dépôt (L. 243-2,
L. 221-9), il est identique au caractère près (MESURÉ à l'œil sur les deux
sorties).

La vraie base n'a été lue que par sa FORME (connecteur `SupabaseLecture`, le
22/12) : 1 entreprise a des devis (le compte administrateur), 3 devis,
**0 devis validé, 0 bloc figé, 0 document dans l'espace `devis`**, 0 client et
0 devis sur un compte qui n'est pas administrateur, 1 signe de qualité,
0 sous-traitant (MESURÉ, une requête `count(*)` par table, aucun contenu lu).
Le frère n'a donc aucun devis aujourd'hui.

---

## 0. En bref

1. **Le PDF lui-même, transmis par e-mail, message ou AirDrop, est très
   probablement un « support durable »** (article liminaire 8°, LU) ;
   **une adresse (un lien) ne l'est pas** — PLAN-DEVIS.md le disait déjà
   (LU PLAN-DEVIS.md:2926). 2c-4 ne doit jamais donner un lien au client.
2. **Hors établissement — le cas qu'Opus suppose par défaut —, ce support
   n'est permis qu'« avec l'accord du consommateur »** (L. 221-8, L. 221-9,
   LU) ; sinon, le papier. Opus ne peut pas savoir si l'accord existe : il
   doit le dire à l'artisan (décision P2).
3. **2c-4 donne le devis (une offre), pas « l'exemplaire du contrat »** de
   L. 221-9 : celui-ci est daté et « signé par les parties », il vient APRÈS
   la signature, et Opus ne le fait pas encore (J-V6, lot de la signature).
4. **La page d'un devis validé est FIGÉE et dit « à joindre » / « à
   annexer »** (LU `mentions-devis.js:212,220,259`) : 2c-4 ne peut pas
   écrire « jointe » sur une page fabriquée avant l'envoi. La jonction se
   fait par le message (même envoi, noms de fichiers qui portent le numéro du
   devis) ; le reste est la question C10, déjà au juriste.
5. **Trois pièces sont des obligations, pas des politesses** : l'attestation
   décennale (L. 243-2), le justificatif du label de l'entreprise (L. 224-114
   II, « avant la signature », sinon **nullité**, L. 242-51 II) et ceux des
   sous-traitants (L. 224-115). Une pièce citée qui manque doit **arrêter**
   le partage (P7).
6. **`legal.js` a trois phrases qui deviennent fausses ou trompeuses** et
   cinq sections à compléter (§2.2) ; aucune donnée nouvelle n'est collectée
   si Opus ne trace pas le partage (P4, recommandé). `VERSION` monte à la
   date du commit des textes ; deux contrôles de 4b (N24, et la règle de
   vocabulaire) sont à réécrire EN LE DISANT.
7. **Le nom du bouton est décidé** : « Envoyer à votre client » (Q1 du
   10/12, LU CLAUDE.md:17440). 42 textes proposés passent une règle de
   vocabulaire 2c-4 proposée, contre-épreuves comprises (MESURÉ, §3.2).
8. **Pendant l'essai : laisser partager, avec un avertissement fort** (P1) —
   bloquer rendrait `react-native-share`, jamais exécuté, inéprouvable sur
   l'iPhone. J-V1 ne change rien au mécanisme de 2c-4 ; il reste une
   condition du premier VRAI envoi.

---

## 1. Ce que la loi demande pour DONNER un devis

### 1.1 Les sources

| source | où | état |
|---|---|---|
| L. 243-2 (assurances) | `scripts/donnees/mentions-sources.json`, clé `assur_L243_2` | LU (LEGI, 29/11), et identique dans Tricoteuses `assur/partie_legislative/livre_ii/titre_iv/chapitre_iii/article_l243-2.md` |
| L. 224-114, L. 224-115 | idem, `conso_L224_114`, `conso_L224_115` | LU (vigueur depuis le 02/07/2025) |
| arrêté du 24/01/2017, art. 1, 2, 4, annexe 2 | idem, `arrete_2017_*` | LU |
| L. 221-5, L. 221-9, L. 221-10, L. 221-18, L. 221-25, L. 221-28, R. 221-1 et son annexe, C. civ. 1375 | idem | LU |
| **article liminaire** (définition du support durable) | **absent du dépôt** | LU (Tricoteuses) `conso/partie_legislative_nouvelle/article_liminaire.md`, LEGIARTI000049464063, vigueur 24/04/2024 |
| **L. 221-1, L. 221-2, L. 221-7, L. 221-8, L. 221-11, L. 221-13, L. 221-19, L. 221-20** | absents du dépôt | LU (Tricoteuses) `conso/partie_legislative_nouvelle/livre_ii/titre_ii/chapitre_ier/section_*/article_l221-*.md` (commit du 19/12/2026) |
| **L. 242-5 à L. 242-10, L. 242-51, L. 111-5** | absents du dépôt | LU (Tricoteuses), `…/livre_ii/titre_iv/chapitre_ii/…`, `…/livre_ier/titre_ier/chapitre_ier/article_l111-5.md` |
| **C. civ. 1126, 1127-3, 1127-4, 1174, 1176, 1177, 1366, 1367** | absents du dépôt (seul 1375 y est) | LU (Tricoteuses) `civil/…` (commit du 29/07/2026) |
| **A. 243-2, A. 243-3** (l'attestation décennale) | absents du dépôt | LU (Tricoteuses) `assur/partie_reglementaire_-_arretes/livre_ii/titre_iv/article_a243-{2,3}.md` |
| directive 2011/83, considérant 23 (l'e-mail comme support durable) | absent | **NON LU** : EUR-Lex a répondu `202` avec un corps vide (MESURÉ, `curl … CELEX:32011L0083`) |
| CJUE 05/07/2012, *Content Services*, C-49/11 (un lien n'est pas un support durable) ; CJUE 25/01/2017, *BAWAG*, C-375/15 | absents | **NON LUS** — connus seulement ; à faire confirmer par le juriste |

> **Les nouvelles sources lues ici devraient entrer dans
> `mentions-sources.json`** (par `scripts/extraire-mentions-sources.mjs`, qui
> lit LEGI) si une phrase de 2c-4 les cite dans un texte opposable : article
> liminaire, L. 221-8, L. 221-13, C. civ. 1126 et 1176, A. 243-3 (DÉDUIT de la
> règle de `verifier-mentions` : chaque mention citée a sa source
> empreintée).

### 1.2 Texte par texte, et ce que chacun demande à 2c-4

| texte | ce qu'il dit (LU) | ce que ça demande à 2c-4 (DÉDUIT sauf mention) |
|---|---|---|
| **arrêté 24/01/2017, art. 4 I** | « Préalablement à l'exécution de toute prestation visée à l'article 1er, conclue en établissement commercial, le professionnel **remet** au client un devis détaillé » (dépannage, réparation, entretien : art. 1) | « remet » n'impose aucune forme : un PDF transmis convient. Rien de plus pour 2c-4 |
| **arrêté, art. 4 II** | hors établissement, « le devis détaillé revêt la forme du contrat déterminée aux articles L. 221-5 et L. 221-9 » | le devis transmis EST le support des informations de L. 221-5 : il doit partir **entier**, formulaire compris |
| **L. 221-5** | les informations précontractuelles, dont 7° le formulaire type | déjà sur la page (2c-2) |
| **L. 221-7** | « La charge de la preuve du respect des obligations d'information … pèse sur le professionnel. » | Opus ne sait pas si le message est parti (§1.3) : **l'artisan doit garder sa preuve** (le message envoyé, la réponse du client) |
| **L. 221-8** | hors établissement, les informations sont fournies « sur papier ou, **sous réserve de l'accord du consommateur**, sur un autre support durable », lisibles et compréhensibles | l'e-mail ou le message demandent **l'accord du client** ; sinon le papier. Sanction : L. 242-10 (amende administrative jusqu'à 15 000 € / 75 000 €) |
| **L. 221-9** | « Le professionnel fournit au consommateur un exemplaire **daté** du contrat conclu hors établissement, sur papier **signé par les parties** ou, **avec l'accord du consommateur**, sur un autre support durable, confirmant l'engagement exprès des parties. […] Le contrat est accompagné du formulaire type de rétractation » | c'est l'exemplaire du contrat **conclu**, donc APRÈS la signature : **pas** ce que fait 2c-4 (§1.8). Sanction : L. 242-5 (deux ans, 150 000 €), L. 242-6 (formulaire : 150 000 €) |
| **L. 221-11, L. 221-13** (à distance) | à distance : les informations par « tout moyen adapté » ; puis la confirmation du contrat sur support durable, « **sauf si le professionnel les lui a déjà fournies, sur un support durable, avant la conclusion du contrat** » | le PDF transmis avant la conclusion **vaut** la confirmation de L. 221-13 (DÉDUIT de la lettre ; au juriste, J-E7) |
| **L. 221-20** | information sur la rétractation non fournie selon le 7° : délai prolongé de douze mois | le formulaire et l'avis doivent ARRIVER chez le client : une pièce perdue en route n'est pas neutre |
| **L. 243-2 al. 2** | les justifications « prennent la forme d'attestations d'assurance, **jointes aux devis** et factures » | l'attestation part avec le devis, dans le même envoi ; pour TOUT client (2b-3, LU CLAUDE.md « La réparation urgente, la décennale… ») |
| **A. 243-3** | l'attestation indique « la période de validité » ; les garanties s'appliquent « aux travaux ayant fait l'objet d'une **ouverture de chantier pendant la période de validité** » | une attestation périmée au jour de l'envoi ne prouve plus rien pour un chantier qui s'ouvrira après (§1.7 ; J2 de 2b-3 y est déjà) |
| **L. 224-114 I** | avant la conclusion, dire « sur un support durable » si l'entreprise détient le label | la page le dit (2c-2) ; elle doit arriver AVANT la signature |
| **L. 224-114 II** | « le professionnel fournit au consommateur, **avant la signature du contrat**, un justificatif délivré par un organisme agréé […] Ce justificatif est **annexé au contrat** » | le justificatif part avec le devis. **Sanction : nullité du contrat** (L. 242-51 II, LU) et amende (I) |
| **L. 224-115** | sous-traitance : identité, label de chaque sous-traitant ; « fournit les justificatifs prévus au II de l'article L. 224-114 pour ces sous-traitants » ; III : « dans le contrat » | les justificatifs des sous-traitants partent aussi. Nullité (L. 242-51 II) |
| **C. civ. 1126** | les informations « demandées en vue de la conclusion d'un contrat » peuvent être transmises par courrier électronique « si leur destinataire a accepté l'usage de ce moyen » | même idée que L. 221-8 : l'accord du destinataire |
| **C. civ. 1127-4** | « Hors les cas prévus aux articles 1125 et 1126, la remise d'un écrit électronique est effective lorsque le destinataire, après avoir pu en prendre connaissance, en a accusé réception. » | un accusé de réception compte (LU PLAN-DEVIS.md:2926 : « Garder l'accusé de réception ») ; l'articulation avec 1126 est au juriste (J-E6) |
| **C. civ. 1176 al. 2** | « L'exigence d'un formulaire détachable est satisfaite par un procédé électronique qui permet d'accéder au formulaire et de le renvoyer par la même voie. » | le formulaire en fichier à part, dans le même e-mail, permet de le renvoyer « par la même voie » (§1.6) |
| **C. civ. 1177 ; 1375 al. 4** | plusieurs exemplaires : satisfait par voie électronique « si l'écrit peut être imprimé par le destinataire » ; pluralité d'originaux satisfaite si « chaque partie [dispose] d'un exemplaire sur support durable » | un PDF imprimable : oui. « Fait en ……… exemplaires originaux » sur un PDF reste J-V7 |
| **L. 221-2 12°** | exclut du chapitre « la construction d'immeubles neufs, la transformation importante d'immeubles existants » | pour un devis « Oui » au bâtiment neuf, ni L. 221-8 ni L. 221-9 : la phrase de l'accord (E6) ne s'affiche pas (DÉDUIT) ; CCH L. 271-1 reste (2c-2) |
| **L. 221-3** | les sections 2, 3 et 6 sont étendues au professionnel hors de son activité principale, cinq salariés au plus | L. 221-8 et L. 221-9 (section 3, LU par le chemin du fichier) valent aussi pour la « petite entreprise hors de son activité » |

### 1.3 Ce que vaut un PDF transmis — le support durable

**La définition** (article liminaire, 8°, LU) : « tout instrument permettant
au consommateur ou au professionnel de stocker des informations qui lui sont
adressées personnellement afin de pouvoir s'y reporter ultérieurement pendant
un laps de temps adapté aux fins auxquelles les informations sont destinées et
qui permet la reproduction à l'identique des informations stockées ».

| canal (iOS, feuille de partage) | ce qui arrive chez le client | support durable ? |
|---|---|---|
| Mail | le PDF en pièce jointe, dans SA boîte | **très probablement oui** : le cas type (considérant 23 de la directive : NON LU ici) — DÉDUIT |
| Messages (SMS/iMessage) | le PDF dans la conversation | probablement oui ; dépend de ce que garde son téléphone — DÉDUIT |
| une messagerie tierce | le PDF dans la conversation | probablement oui, **sauf messages éphémères** (une conversation qui s'efface d'elle-même ne permet pas de « s'y reporter ultérieurement ») — DÉDUIT, au juriste (J-E1) |
| AirDrop | le PDF enregistré sur son appareil | probablement oui — DÉDUIT |
| un **lien** (adresse signée, page web) | rien de stocké chez lui ; l'adresse expire (60 s pour les adresses de lecture du projet) | **non** — LU PLAN-DEVIS.md:2926 : « Le support durable est le fichier PDF, jamais l'adresse signée » ; CJUE *Content Services* (NON LU) |
| « Enregistrer dans Fichiers » | rien chez le client | **sans effet** : c'est le téléphone de l'artisan |
| « Imprimer » (si la feuille le propose) | du papier | papier : c'est la forme par défaut de L. 221-8 et L. 221-9 |

**Ce qu'Opus sait du partage** (LU
`node_modules/react-native-share/ios/RNShare.mm:369-387`) : iOS rend
seulement `completed` (vrai ou faux) et le nom technique de l'activité choisie
(`activityType`) ; **jamais le destinataire, jamais le texte du message, jamais
la remise**. `completed = true` dit qu'une application a pris les fichiers, pas
que le client les a reçus (DÉDUIT). Une fermeture sans partage lève, par
défaut, une erreur anglaise « User did not share »
(`src/index.tsx:48-67`, `helpers/options.ts:18`, `failOnCancel ?? true`, LU) :
elle ne doit jamais s'afficher telle quelle (la règle « messages en français »).

**Ce que le message peut perdre** (DÉDUIT, à MESURER sur l'iPhone) : selon
l'application choisie, une partie des éléments partagés peut être ignorée (le
texte, ou un fichier d'un type que l'application ne prend pas), ou partir en
plusieurs messages. « Plusieurs fichiers, un seul envoi » (décision du 25/11)
n'est vrai qu'autant que l'application le permet.

### 1.4 Ce que l'artisan doit faire, selon le parcours

N2 (« le parcours ordinaire : hors établissement, à distance, ni l'un ni
l'autre ») est toujours au juriste (LU A-FAIRE.md:5954). Opus imprime par
défaut ce que demande le hors établissement (LU PLAN-DEVIS.md:2928,
« `lieu_conclusion` … hors établissement, **par défaut** » — une colonne du
plan, pas encore construite : c'est la page de 2c-2 qui imprime la
rétractation pour tout client qui ne commande pas « pour son entreprise »,
hors bâtiment neuf).

| parcours | avant la signature (2c-4) | après la signature (hors 2c-4) |
|---|---|---|
| **hors établissement** (signé chez le client, ou par message juste après sa visite : L. 221-1 2° b, LU) | le PDF **avec l'accord du client**, sinon le papier ; toutes les pièces dans le même envoi ; garder la preuve (L. 221-7) | un exemplaire **daté, signé des deux**, ou, avec son accord, sur support durable ; formulaire joint (L. 221-9) — J-V6 |
| **en établissement / sans sollicitation le jour même** | « remettre » le devis détaillé avant l'exécution (arrêté, art. 4 I) ; aucune forme imposée | — |
| **à distance** (jamais rencontrés) | les informations par tout moyen (L. 221-11) ; le PDF sur support durable dispense de la confirmation (L. 221-13, J-E7) | — |
| **« pour son entreprise »** | ni L. 221-8 ni L. 221-9 ; L. 243-2 reste (attestation jointe) | — |
| **bâtiment neuf** (L. 221-2 12°) | ni L. 221-8 ni L. 221-9 ; L. 243-2 reste ; CCH L. 271-1 (notification par lettre recommandée de l'acte) est au juriste (J-D8) | — |

### 1.5 La page figée dit « à joindre » — une conséquence de l'architecture

- La page d'un devis validé est composée et figée **au moment de la
  validation** (CLAUDE.md, « Valider et numéroter un devis — étape 2c-3b »,
  LU) ; l'envoi vient après, et peut ne jamais venir.
- Elle imprime « Attestation d’{assuranceDecennale} de l’entreprise : à
  joindre à ce devis. » et « son justificatif est à annexer à ce devis » (LU
  `src/data/mentions-devis.js:259`, `:212`, `:220`). Le cahier de 2c-2
  promettait : « 2c-4, qui joint les fichiers, n'écrira « jointe » ou
  « annexé » que pour un fichier qui existe et part » (LU
  `docs/CAHIER-LOT-2C-2.md:250-253`, `:2195-2196`).
- **Cette promesse ne peut plus être tenue telle quelle** (DÉDUIT) : écrire
  « jointe » demanderait de recomposer la page APRÈS l'envoi, donc une
  `VERSION_COMPOSITION` montée, une migration de `rendus_acceptes()`, et un
  document qui ne serait plus celui qui a été validé et rangé. Et au moment
  où la page se fabrique, rien n'est encore parti.
- **Ce qui reste possible sans toucher la page** (DÉDUIT) : (a) les pièces
  partent dans le MÊME partage que le devis ; (b) chaque fichier porte le
  numéro du devis dans son nom (§3.5) ; (c) le message qui les accompagne les
  énumère (§3.3, M_corps). Que ces trois gestes valent « jointes » (L. 243-2)
  et « annexé au contrat » (L. 224-114 II) est exactement la question **C10**,
  déjà au juriste (LU A-FAIRE.md:5952) ; J-E4 la complète (la page ne pourra
  plus changer).

### 1.6 Le formulaire de rétractation « aussi en fichier à part »

Écrit pour 2c-4 par 2c-2 : « le formulaire part aussi en fichier à part (DR8,
DR10) » (LU `docs/CAHIER-LOT-2C-2.md:2195-2196`, `:355`, `:892`). Les raisons
LUES : C. civ. 1176 al. 2 (le renvoyer « par la même voie ») ; l'intégrité du
contrat (Cass. 1re civ., 20/12/2023, n° 21-16.491, citée par
PLAN-DEVIS.md:381-386 ; l'arrêt lui-même NON LU) — J-V3. Ce que je
recommande au cahier (DÉDUIT) : **extraire la page du formulaire du document
RANGÉ** (jamais la recomposer), pour que le fichier à part soit, à l'octet de
page près, ce que porte le devis ; seulement quand la page porte le
formulaire (pas « pour son entreprise », pas bâtiment neuf). Décision P5.

### 1.7 L'attestation qui a pris fin entre la validation et l'envoi

- Le bloc figé garde le CHEMIN de chaque pièce, pas son empreinte (LU
  `supabase/champs-instantane.json` : `assurances[].attestation_chemin`,
  `labels[].justificatif_chemin`, `sous_traitants[].label_justificatif_chemin`).
  Un fichier de `documents` ne se remplace pas et ne se retire pas par
  l'application (lot S-a, LU CLAUDE.md « Le stockage et le badge suspendu »),
  donc le chemin désigne en principe le même fichier (DÉDUIT ; la réserve
  STO-2 d'une adresse d'envoi signée « x-upsert » est technique, LU
  A-FAIRE.md:8630-8640).
- La validation a exigé une décennale valable **au jour de la validation**
  (rang 11) ; l'envoi peut venir des semaines plus tard. A. 243-3 (LU) : la
  garantie couvre les chantiers **ouverts** pendant la période de validité.
  Envoyer une attestation déjà périmée ne prouve rien au client (DÉDUIT).
- J2 (2b-3) est déjà au juriste : « la date qui compte est l'ouverture du
  chantier » (LU A-FAIRE.md:3798). Ce qui est NOUVEAU pour 2c-4 : **quel
  fichier joindre** — celui que cite le devis, l'attestation en cours, ou les
  deux (J-E3, décision P6).

### 1.8 Après la signature — hors de 2c-4, mais l'écran doit-il le dire ?

L. 221-9 (LU) vise l'exemplaire du contrat **conclu**, « signé par les
parties ». Le parcours par e-mail (le client signe le PDF imprimé, le renvoie
scanné) laisse le client sans exemplaire signé par l'entreprise — c'était DR11
de 2c-2 (LU `CAHIER-LOT-2C-2.md:1269-1276`) et J-V6 au juriste. Sanction de
L. 242-5 (LU) : deux ans, 150 000 €. 2c-4 n'a pas d'exemplaire signé à
transmettre ; une phrase de rappel est une décision (P10).

---

## 2. Les données personnelles

### 2.1 Qui transmet quoi

- **Opus ne transmet rien au client** : il télécharge sur le téléphone de
  l'artisan le document et ses pièces, puis ouvre la feuille de partage d'iOS ;
  c'est l'application choisie par l'artisan qui achemine (LU `RNShare.mm`
  `open`, l. 189-288, `_presentShareController`, l. 341-395).
- **Opus n'apprend ni le destinataire ni le message** (LU, §1.3) ; il apprend
  seulement le nom technique de l'application choisie, s'il le garde
  (recommandé : non, P4).
- Ce qui part : le PDF du devis (nom, adresse, SIRET du client, lieu des
  travaux ; l'identité de l'entreprise) ; l'attestation (l'assureur, le
  contrat de l'entreprise) ; les justificatifs de label, **dont ceux d'une
  AUTRE entreprise** (le sous-traitant) ; le formulaire. Responsable : l'artisan
  (art. 28 RGPD, déjà dit dans « Les clients que vous enregistrez », LU
  `legal.js:2450-2536`). Base légale pour lui : l'obligation légale
  (L. 243-2, L. 224-114, L. 224-115) et le contrat (DÉDUIT).
- Le téléchargement passe par Supabase, déjà nommé (« À qui vos données sont
  transmises », LU `legal.js:2540`) : **aucun destinataire nouveau** pour Opus
  (DÉDUIT).

### 2.2 Ce qui devient faux ou incomplet dans `src/data/legal.js` (et ailleurs)

| où | aujourd'hui (LU) | avec 2c-4 |
|---|---|---|
| `src/lib/devis.js:9065`, `listeVide` | « … Rien ne part chez un client : l’envoi viendra dans une prochaine version d’Opus. » | **FAUX** |
| `src/lib/devis.js:9089`, `ficheFige` | « Ce devis est validé : il ne se modifie plus. Rien n’a été envoyé à votre client. » | **FAUX** dès qu'un partage a eu lieu, et Opus ne peut pas le savoir |
| `legal.js:2508-2511` (« Les clients que vous enregistrez ») | « aucun écran d’Opus ne les montre à quelqu’un d’autre — ni à un autre artisan, ni à votre client, … » | vrai à la lettre (aucun ÉCRAN) mais **trompeur** : le document part chez le client, avec son nom et son adresse |
| `legal.js:2540-2584` (« À qui vos données sont transmises ») | Supabase, Cloudinary, les API de l'État, VIES, Anthropic | incomplet : rien ne dit que l'envoi d'un devis passe par les applications de l'artisan, pas par Opus |
| `legal.js:2735-2761` (« Cookies et traceurs ») | l'aperçu, le document fabriqué, le document rouvert | incomplet : les fichiers téléchargés pour le partage, et la copie que garde l'application choisie |
| `legal.js:2310-2350` (« Pourquoi, et sur quelle base ») | … « Valider et numéroter vos devis … » | incomplet : le téléchargement pour le partage |
| `legal.js:1655` (CGU « Vos devis », approuvée mot pour mot le 16/12) | rien sur l'envoi | incomplet : qui envoie, et ce qu'Opus ne sait pas — **un ajout demande l'accord du propriétaire** (P8) |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` (`legal.js:1853`) et sa branche du contrat (`:1862`) | le justificatif reste dans l'espace privé | incomplet : il part chez le client avec le devis |
| `legal.js:2269` (« Ce que nous ne collectons pas ») | — | utile : « Opus ne voit ni le destinataire ni le message » (vrai, LU §1.3) |
| `legal.js:33-103` (historique 17/12) | « RIEN D'AUTRE : … aucun texte ne parle d'envoyer un devis au client (2c-4) » | reste vrai comme HISTOIRE ; le bloc nouveau dira le contraire |
| « Ce que nous collectons » (`legal.js:1885`) | — | **inchangé si P4 = « ne rien garder »** ; sinon, nommer la donnée (date, application, accord) et monter les contrôles qui classent les colonnes |
| `src/lib/etapes-apercu.js:410-420`, `phraseDesPiecesAJoindre` | « … elle partira avec le devis quand vous l’enverrez. » | reste vrai ; peut nommer le bouton (facultatif) |

### 2.3 Les phrases à ajouter, mot pour mot (typographie du projet : apostrophe ’, « » avec espaces ordinaires)

Toutes éprouvées par la règle de vocabulaire proposée (§3.2, MESURÉ).

- **CGU « Vos devis », une phrase ajoutée à la fin** (P8) :
  « Avec « Envoyer à votre client », c’est vous qui transmettez le document
  d’un devis validé et ses pièces, par l’application de votre téléphone que
  vous choisissez ; Opus ne l’envoie pas lui-même, et ne sait pas s’il est
  arrivé. » — sources : §1.3 (LU `RNShare.mm`).
- **« À qui vos données sont transmises », après Anthropic, avant « Rien de
  tout cela… »** : « Quand vous envoyez un devis à votre client, Opus ne le
  transmet à personne : votre téléphone ouvre sa feuille de partage, et c’est
  l’application que vous choisissez qui l’achemine, selon ses propres
  conditions. »
- **« Les clients que vous enregistrez », branche affichée, après « … ils
  partent entièrement avec votre compte. »** : « Le document d’un devis validé
  porte le nom et l’adresse de votre client : quand vous le lui envoyez, c’est
  vous qui le faites, par l’application de votre téléphone que vous
  choisissez ; Opus ne l’envoie à personne. »
- **branche du contrat** (3e personne ; seule exception nommée au mot
  « artisan », comme en 4b) : « Le document d’un devis validé porte le nom et
  l’adresse du client ; c’est l’artisan qui le lui transmet, par l’application
  de son téléphone qu’il choisit : l’éditeur ne l’envoie à personne. »
- **`SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`, à la fin** : « Quand vous envoyez
  à votre client un devis qui la nomme, son justificatif part avec lui. »
  (et sa forme à la 3e personne dans la branche du contrat).
- **« Cookies et traceurs », après la phrase du document rouvert** : « Le
  document d’un devis que vous envoyez à votre client, et ses pièces, y sont
  téléchargés le temps de la feuille de partage : Opus les efface quand elle
  se ferme, au prochain envoi, et au plus tard à votre déconnexion.
  L’application que vous choisissez pour l’envoyer en garde sa propre copie,
  selon ses règles. » (311 caractères ; « Six éléments » ne change pas : comme
  l'aperçu, ce sont des fichiers de travail, dits hors du compte — la même
  décision que 4b, LU `legal.js:62-66`).
- **« Pourquoi, et sur quelle base »** : « Télécharger sur votre téléphone le
  document d’un devis validé et ses pièces, pour que vous les envoyiez à votre
  client : exécution du contrat. »
- **« Ce que nous ne collectons pas »** (facultatif, vrai) : « Quand vous
  envoyez un devis, Opus ne voit ni le destinataire ni le message. »

### 2.4 `VERSION`, et les contrôles qui le tiennent

- La règle du projet : `VERSION` = la date du commit des textes, jamais plus
  loin que le lendemain, et deux textes ne portent jamais la même version (LU
  `legal.js:97-103` ; `scripts/verifier-legal.mjs:4516-4519`). Donc
  `VERSION = '2026-12-2x'` (le jour du commit), suivie d'un bloc
  d'historique « DONNER UN DEVIS À SON CLIENT (étape 2c-4) … » puis
  `/* VERSION PRÉCÉDENTE : '2026-12-17'. */`.
- **N24 rougira** : il exige que le bloc qui suit IMMÉDIATEMENT `VERSION`
  commence par « /* 17/12/2026 — VALIDER ET NUMÉROTER UN DEVIS » et soit suivi
  de « VERSION PRÉCÉDENTE : '2026-12-05' » (LU `verifier-legal.mjs:4521-4534`).
  À réécrire EN LE DISANT (un N24 pour 2c-4, l'ancien gardé comme « le bloc
  du 17/12 existe, suivi de 12-05 »).
- **La CGU « Vos devis » est comparée mot pour mot** (LU
  `verifier-legal.mjs:4536-4547`) : tout ajout change cette copie.
- **Les fragments de §E.2** (`PHRASES_E2`, LU `verifier-legal.mjs:4555-4594`)
  ne rougissent pas si l'on AJOUTE après eux sans les toucher (DÉDUIT de
  `includes`).
- **La limite connue reste** : aucun écran ne fait ré-accepter les conditions
  (Q3 du 10/12) ; sans effet tant que `STATUT` vaut `'essai'`.

### 2.5 Combien de temps restent les fichiers du partage

Aujourd'hui, rien ne partage. Ce que je recommande (DÉDUIT, à MESURER) :

| fichier | où | effacé |
|---|---|---|
| le PDF du devis, renommé | un dossier de travail dédié (ex. `Paths.cache/devis-a-envoyer/`) | à la fermeture de la feuille (réussie, annulée ou en échec), au prochain partage (purge), à la déconnexion ; iOS peut aussi vider `Caches` (CLAUDE.md, règle 2 de 2c-3b, LU) |
| les pièces (PDF, JPEG, PNG), renommées | idem | idem |
| le formulaire extrait | idem | idem |
| la copie de l'application choisie (Mail envoyés, conversation, Fichiers) | hors d'Opus | **jamais par Opus** — le texte le dit |

**Le risque à mesurer** : une extension de partage tierce peut lire les
fichiers APRÈS avoir rendu la main (DÉDUIT) ; effacer à la fermeture pourrait
alors faire partir un message sans pièce. Sur l'iPhone : Mail, Messages,
AirDrop et une messagerie tierce, chacune avec un devis et deux pièces, puis
regarder ce qui est arrivé.

### 2.6 Les métadonnées du PDF (K-m9 de 2c-1)

Le PDF validé porte un titre posé par Opus (« Devis DEV-2026-0001 », LU
`src/lib/tampon-valide.js:22-24,186`) et les métadonnées d'origine
(Creator, Producer) écrites par iOS, que le tampon garde
(`updateMetadata: false`, LU `:135`, et lues `:141-142`). Le cahier de 2c-1
voulait qu'elles soient « décidées avant 2c-4 » (LU
`docs/CAHIER-LOT-2C-1.md:2003-2005,2202`). Elles ne portent probablement
aucune donnée du client (DÉDUIT) ; elles peuvent nommer l'application (« Opus
Dev ») et la version d'iOS. Elles se lisent dans « Détails de la fabrication »
(Opus Dev, LU `src/lib/empreintes-apercu.js:374`) : à relever sur l'iPhone,
puis décider (garder, ou réécrire Creator/Producer).

---

## 3. Le vocabulaire

### 3.1 Ce qui existe

- **Le nom du bouton est décidé** : « plus tard, l'envoi s'appellera
  « Envoyer à votre client » » (Q1 du 10/12, réponse « Valider et numéroter
  (Recommandé) », LU CLAUDE.md:17440). « Mes devis » dit « Validé » ; le nom
  interne reste `remis`, qui ne s'écrit jamais à l'écran ; « remis » /
  « validé » veut dire « PDF produit et rangé », jamais « envoyé au client »
  (LU PLAN-DEVIS.md:3050, §10.4 : « `remis` signifie « PDF produit et
  archivé », **jamais** « envoyé au client » »).
- **La règle de 4b** (LU `verifier-legal.mjs:4725-4762`) : sur la liste
  FERMÉE des textes de 4b, aucun « remis », « envoyé », « engage »,
  « vérifi » (sauf « vérifiez votre réseau »), « certifi », « agréé »,
  « garanti », « artisan » (sauf la branche du contrat), ni le NOM « envoi »
  (relecture DROIT-1 du 17/12 : il disait un envoi qui n'existait pas).
- **N28bis** classe chaque clé de `TEXTES_DE_LA_VALIDATION` en « 4a » ou
  « 4b » (41 + 42, LU `:4654-4680`) : **une clé nouvelle dans cet objet fait
  rougir N28bis**. Les textes de 2c-4 vivront mieux dans un objet à eux
  (ex. `TEXTES_DE_L_ENVOI`) avec leur liste fermée.
- **La page** a ses propres mots interdits (B.14 : « joint(e) à ce devis »,
  « annexé », etc., LU `CAHIER-LOT-2C-2.md:1329`) : 2c-4 ne touche pas la
  page, la règle reste.
- **Les marques réelles** : la démonstration et la publicité n'en prêtent
  aucune, et « Leboncoin » a été retiré d'une aide d'écran pour cette raison
  (LU CLAUDE.md, « Les défauts relevés au tournage… », seconde relecture). Je
  propose donc « e-mail, messages ou autre », jamais le nom d'une messagerie.

### 3.2 La règle de vocabulaire proposée pour 2c-4 — MESURÉE

La règle de 4b **sauf** « envoi » (le geste existe désormais, et il est fait
par l'artisan), **plus** : une réception affirmée (« a reçu », « a été reçu »,
« est bien arrivé »), « Opus envoie / enverra / a envoyé / transmet » (sans
négation), « livré / délivré », « joint(e)(s) / annexé(e)(s) / ci-joint »
(aucun texte d'écran ne doit dire qu'une pièce EST jointe : Opus ne le sait
pas). Exceptions nommées : « vérifiez votre réseau », et « l’artisan » dans la
branche du contrat.

MESURÉ (`cd /tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-droit && node eprouver.mjs`,
textes dans `textes.mjs`, même frontière de mot que 4b) :

```
Textes : 42
Règle 4b (telle quelle) : C_ficheFige : « envoi » · L_clientsContrat : « artisan » · L_cookies : « envoi »
Règle 2c-4 proposée : aucun mot interdit
Contre-épreuves : 10 justes
```

Les trois « fautes » de la règle 4b sont voulues : « envoi » est le nom du
geste nouveau ; « l’artisan » est l'exception déjà nommée de la branche du
contrat. Le premier jet de la règle de réception rougissait sur « Opus ne sait
pas s’il est arrivé » (une négation) : corrigé, et cette phrase est devenue
une contre-épreuve.

### 3.3 Les textes de l'écran, mot pour mot, et d'où vient chaque affirmation

`%` = une place remplie par une fonction (comme `remplirTexte`, LU
`devis.js:9184-9187`).

| clé | texte | d'où vient ce qu'il affirme |
|---|---|---|
| E1 bouton (fiche, document rangé, iPhone) | « Envoyer à votre client » | Q1 du 10/12 (LU CLAUDE.md:17440) |
| E2 sous le bouton | « Le devis et ses pièces partent de votre téléphone, par l’application que vous choisissez : e-mail, messages ou autre. Opus ne les envoie pas lui-même. » | LU `RNShare.mm:341-395` (feuille de partage d'iOS) |
| E3 titre de la feuille | « Envoyer ce devis à votre client ? » | — |
| E4 corps | « Opus prépare le document de ce devis et les pièces à lui joindre, puis ouvre la feuille de partage de votre iPhone : vous choisissez l’application et le destinataire. Opus ne saura pas si le message est parti, ni s’il est arrivé. » | LU `RNShare.mm:369-387` (seuls `completed` et `activityType` reviennent) |
| E5 en-tête de liste | « Ce qui partira avec ce message : » | DÉDUIT de la construction de la liste |
| E5 lignes | « Devis % (PDF) » · « Attestation d’assurance décennale de l’entreprise » · « Justificatif du label « % » » · « Justificatif du label de % » · « Formulaire de rétractation, en fichier à part » | L. 243-2, L. 224-114 II, L. 224-115 (LU) ; C. civ. 1176 al. 2 (LU) ; le nom de l'assurance passe par `DECENNALE.nom` (la seule porte des noms de pièces, LU `mentions-devis.js:253-259`) |
| E6 l'accord (hors « pour son entreprise » et hors bâtiment neuf) | « Par e-mail ou par message, seulement si votre client a accepté de le recevoir ainsi. Sinon, remettez-le-lui sur papier. » | L. 221-8, L. 221-9, C. civ. 1126 (LU) ; « par prudence » pour un parcours à distance (N2) ; ajouter « « Imprimer » est dans la feuille de partage. » **seulement après l'avoir MESURÉ** sur l'iPhone |
| E7 essai (quand le BLOC porte `essai`) | « Opus est en essai : chaque page de ce devis porte « Document d’essai — sans valeur ». Ne l’envoyez pas à un vrai client : pour essayer, envoyez-le à vous-même. » | le statut figé du bloc (55.2, LU CLAUDE.md 2c-3b) ; décision P1 |
| E8 boutons | « Ouvrir la feuille de partage » · « Annuler » | ce que fait réellement l'appui (DÉDUIT) |
| E9 état | « Préparation du document et des pièces… » | — |
| E10 après une feuille terminée | « Le devis est passé à l’application que vous avez choisie. Opus ne sait pas s’il est arrivé chez votre client. » | `completed = true` (LU `RNShare.mm:383`) ≠ remise (DÉDUIT) |
| E11 feuille fermée sans partage | « Partage annulé. » | `completed = false` → « User did not share » à traduire (LU `index.tsx:55-58`) |
| E12 erreur de la feuille | « Le partage n’a pas pu se faire. Réessayez. » | `reject(@"error",@"activityError",…)` (LU `RNShare.mm:379-381`), jamais le texte anglais |
| E13 document absent | « Le document de ce devis n’est pas dans votre espace privé : touchez « Ranger le document ». » | **existe** (`documentAbsent`, LU `devis.js:9175`) |
| E14 document différent (empreinte ≠ eTag du bloc) | « Le document téléchargé n’est pas celui qui a été rangé pour ce devis : rien n’est parti. Réessayez dans quelques minutes. » | le cache du réseau de diffusion (MESURÉ en 2c-3b-3, LU A-FAIRE.md:8710-8716) |
| E15a pièce absente (féminin) | « L’attestation décennale que cite ce devis n’a pas pu être lue dans votre espace privé : rien n’est parti. Sans elle, Opus n’ouvre pas la feuille de partage. » | L. 243-2 (LU) ; décision P7 |
| E15b pièce absente (masculin) | « Le justificatif du label « % » que cite ce devis n’a pas pu être lu dans votre espace privé : rien n’est parti. Sans lui, Opus n’ouvre pas la feuille de partage. » | L. 224-114 II, L. 242-51 II (nullité, LU) |
| E16 attestation citée finie, une en cours existe (si P6 = A) | « L’attestation décennale que cite ce devis a pris fin le % : votre attestation en cours partira avec elle. » | A. 243-3 (LU) |
| E16b finie, aucune en cours | « L’attestation décennale que cite ce devis a pris fin le %, et aucune attestation en cours n’est dans « Mon entreprise » : joignez la nouvelle avant d’envoyer ce devis. » | idem |
| E17 réseau | « Pas de connexion : le document et ses pièces n’ont pas pu être téléchargés, rien n’est parti. Vérifiez votre réseau, puis réessayez. » | la forme d'Expo (`fetch failed:`) est reconnue par `estUnProblemeDeReseau` (LU CLAUDE.md, « Une coupure réseau s'affichait en anglais ») ; le téléchargement passe par `expo-file-system` : ses erreurs sont à MESURER |
| E18 navigateur | « Pour envoyer ce devis à votre client, ouvrez-le dans Opus sur votre iPhone. » | le modèle de `ouvrirSurIphone` (LU `devis.js:9172`) |
| E19 Android | « Pour envoyer ce devis à votre client, ouvrez-le dans Opus sur un iPhone. » | Android ne valide pas (LU CLAUDE.md 2c-3b-4b) |
| E20 module absent (vieille application installée) | « Cette version d’Opus ne sait pas encore envoyer un devis : mettez Opus à jour. » | la règle des enveloppes (LU `verifier-imports.mjs:285,301`) |
| E21 geste en cours | **existe** (`gesteEnCours`, LU `devis.js:9177`) | — |
| E22 document à ranger | « Pour envoyer ce devis, rangez d’abord son document : touchez « Ranger le document ». » | « Ranger le document » (LU `devis.js:9171`) |

**Le message qui accompagne les fichiers** (si P3 = A ; modifiable par
l'artisan dans l'application choisie) :

- objet (e-mail) : « Devis % — % » (le numéro, puis le nom de l'entreprise
  tel que l'en-tête du BLOC l'imprime — jamais celui d'aujourd'hui) ;
- corps : « Bonjour,\n\nVoici le devis n° % du %, au format PDF, avec %.\n\n% »
  (le numéro, la date de validation, la liste des pièces en toutes lettres,
  le nom de l'entreprise) ; sans pièce : « … au format PDF. » ;
- en essai, en tête du corps : « Document d’essai, sans valeur : ce devis a
  été préparé pendant l’essai d’Opus. »
- **aucune phrase de droit** (délai, formulaire, prix) dans le message : il
  serait une seconde écriture d'un texte relu nulle part (J-E5).

### 3.4 Les textes existants à changer (et ce qui les tient)

| clé | proposition | tenue par (LU) |
|---|---|---|
| `listeVide` | « Vos devis restent ici, en brouillon ou validés. Un devis validé s’envoie à votre client depuis sa fiche, sur iPhone. » | `verifier-devis.mjs:18241` (mot pour mot), N28bis (clé « 4a ») |
| `ficheFige` | « Ce devis est validé : il ne se modifie plus. Opus ne garde pas trace de vos envois à votre client. » (si P4 = « rien ») | `verifier-devis.mjs:18263`, `mesure-devis.mjs:11389` (`FIGE_4A`) |
| `ENVOI_PAS_ENCORE` | la mesure « l'envoi n'existe nulle part (2c-4) » perd sa raison ; au navigateur le bouton reste absent (E18), mais la vérification est à réécrire EN LE DISANT | `mesure-devis.mjs:11396-11408,11522,11544` |
| `phraseDesPiecesAJoindre` | inchangé (« … quand vous l’enverrez » reste vrai) ; ou nommer le bouton | `verifier-apercu.mjs:10227-10228,10306` |

### 3.5 Les noms des fichiers

Un fichier rangé s'appelle `<pro_id>/<devis_id>.pdf` (LU CLAUDE.md 2c-3b-3) :
téléchargé tel quel, le client recevrait un identifiant illisible
(LU PLAN-DEVIS.md:1346, §3.6 : « Il faut copier et renommer »). Proposé
(DÉDUIT) :

- « Devis DEV-2026-0002.pdf » ; en essai, « Devis DEV-2026-0002 (essai).pdf »
  (P9) ;
- « Devis DEV-2026-0002 - attestation décennale.pdf », « Devis DEV-2026-0002 -
  justificatif label 1.pdf », « … - formulaire de rétractation.pdf » :
  **chaque pièce porte le numéro du devis auquel elle est jointe**, ce qui
  rattache le fichier au devis (C10, au juriste) ;
- jamais le nom du client dans un nom de fichier (un fichier se transfère et
  se perd ; DÉDUIT) ; l'extension selon le type relu (PDF, JPEG, PNG), jamais
  par `split('.')` (`types-fichiers.js`, leçon du 04/10, LU CLAUDE.md).

---

## 4. L'essai

- Chaque page d'un devis validé pendant l'essai porte « Document d’essai —
  sans valeur », **pour toujours** (statut figé dans le bloc, 55.2) ; `STATUT`
  vaut `'essai'` (LU `legal.js:798`) ; aucun vrai devis avant J-V1 et l'écran
  de ré-acceptation (LU A-FAIRE.md, « Après l'étape 2c-3b-4b », (h)).
- **Ce que je recommande (P1, option A)** : laisser partager, avec
  l'avertissement E7 dans la feuille, un nom de fichier « (essai) » (P9) et la
  ligne d'essai en tête du message. Raisons : `react-native-share` n'a jamais
  tourné (LU A-FAIRE.md:5339-5342) et ne s'éprouve QUE sur l'iPhone ; la page
  porte déjà la mention ; rien de réel n'est perdu.
- **Le risque réel** : le compte du frère est une vraie entreprise, avec son
  SIRET, son badge et ses pièces (LU CLAUDE.md, « Le compte pro au vrai SIRET
  est l'entreprise du FRÈRE ») ; il « s'en servira lui-même ». Un devis d'essai
  envoyé par lui à un vrai client porterait de vrais prix d'une vraie
  entreprise, marqués « sans valeur ». Que la mention suffise à ôter la valeur
  d'offre n'est pas établi (J-E8). D'où la phrase E7 (« Ne l’envoyez pas à un
  vrai client ») et une question au propriétaire : prévenir le frère.
  Aujourd'hui son compte n'a aucun devis (MESURÉ par la forme).
- **Fonder l'avertissement sur le BLOC, pas sur `STATUT`** (DÉDUIT) : un devis
  validé pendant l'essai garde la mention même après l'ouverture d'Opus ;
  l'avertissement doit le suivre.
- **J-V1 (fourniture et pose : vente ou service ?)** ne change **rien au
  mécanisme** de 2c-4 : il change ce que la page dit du délai de rétractation
  et de la demande de commencer (LU `CAHIER-LOT-2C-2.md:2375-2380`), et la
  page est figée à la validation. Ce que 2c-4 ajoute, c'est qu'une page
  peut-être fausse **arrive chez quelqu'un** : J-V1 reste une condition du
  premier VRAI devis, validé comme envoyé (DÉDUIT).

---

## 5. Les questions

### 5.1 Au propriétaire (courtes, chacune avec une option recommandée)

Les cinq qui comptent d'abord : P1, P2, P4, P6, P8.

| n° | question | options | recommandée, et pourquoi |
|---|---|---|---|
| **P1** | Pendant l'essai, peut-on envoyer un devis ? | **A. Oui, avec un avertissement** (« Ne l’envoyez pas à un vrai client : pour essayer, envoyez-le à vous-même. ») · B. Non, bloqué tant qu'Opus est en essai · C. Seulement « Enregistrer dans Fichiers » | **A** : sans elle, vous ne pourrez pas essayer l'envoi sur votre iPhone, et la page dit déjà « Document d’essai — sans valeur » |
| **P2** | Envoyer un devis par e-mail ou message demande l'accord de votre client (sinon, le papier). Comment Opus le gère ? | **A. Une phrase dans la fenêtre avant l'envoi, rien d'enregistré** · B. Une case « mon client est d'accord », enregistrée avec la date · C. Rien | **A** : Opus ne peut pas savoir si votre client a dit oui ; une case cochée par vous ne le prouve pas. Gardez plutôt le message où il vous l'a dit |
| P3 | Un court message accompagne les fichiers ? | **A. Oui** (« Bonjour, voici le devis n° … avec … »), modifiable avant l'envoi · B. Non, les fichiers seuls | **A** : il dit à votre client quelles pièces doivent être là, et vous voyez si une application en a oublié une |
| **P4** | Opus garde-t-il la trace d'un envoi (« partagé le … ») ? | **A. Non** · B. Oui, la date et l'application choisie | **A** : Opus ne sait pas si le message est parti ni s'il est arrivé ; une date « envoyé » serait un faux souvenir. Et rien de nouveau n'est collecté |
| P5 | Le formulaire de rétractation part-il aussi en fichier à part ? | **A. Oui, la page du devis rangé, extraite** · B. Non, il est déjà dans le devis | **A** : c'était promis en 2c-2 ; votre client peut le renvoyer par e-mail sans abîmer le devis |
| **P6** | L'attestation décennale citée par le devis a pris fin le jour où vous l'envoyez : | **A. Joindre aussi votre attestation en cours** (et prévenir s'il n'y en a pas) · B. Prévenir seulement · C. Refuser l'envoi | **A** : votre assurance couvre les chantiers ouverts pendant sa validité ; votre client doit avoir celle qui sera valable |
| P7 | Une pièce citée par le devis est introuvable : | **A. Refuser l'envoi, en disant laquelle** · B. Envoyer sans, avec un avertissement | **A** : sans le justificatif du label, le contrat est nul ; sans l'attestation, c'est une infraction |
| **P8** | On ajoute une phrase à la condition « Vos devis » que vous avez approuvée le 16/12 : « Avec « Envoyer à votre client », c’est vous qui transmettez le document d’un devis validé et ses pièces, par l’application de votre téléphone que vous choisissez ; Opus ne l’envoie pas lui-même, et ne sait pas s’il est arrivé. » | **A. Oui, cette phrase** · B. Autre texte · C. Non | **A** : elle dit qui envoie, et ce qu'Opus ne peut pas savoir |
| P9 | En essai, le nom du fichier dit-il « (essai) » ? | **A. Oui** (« Devis DEV-2026-0002 (essai).pdf ») · B. Non | **A** : une protection de plus, qui ne coûte rien |
| P10 | Rappeler à l'écran, après l'envoi, qu'une fois signé votre client doit recevoir un exemplaire daté signé par vous deux ? | **A. Oui, après relecture du juriste** · B. Non | **A** : l'oubli est puni lourdement (deux ans, 150 000 €) ; la phrase doit d'abord être relue |
| P11 | Dans la feuille de partage, retirer « Enregistrer dans Photos » ? | **A. Oui** · B. Non | **A** : elle n'enregistrerait que la photo d'une attestation, pas le devis, et demanderait une autorisation (A-FAIRE.md:5322-5325 : « 2c-4 décidera ») |
| P12 | Prévenir votre frère que son compte ne doit pas envoyer de devis d'essai à un vrai client ? | **A. Oui, avant que 2c-4 arrive sur son téléphone** · B. Non | **A** : son compte est une vraie entreprise |

### 5.2 Au juriste — à ajouter à « Après l'étape 2c-2 », (c), sans doublon

Déjà dans la liste et **directement concernés** par 2c-4 (à relire avec lui,
pas à réécrire) : **C10** (des fichiers envoyés ensemble valent-ils
« jointes », « annexé » ?) ; **J-V3** (l'intégrité du contrat, le fichier à
part) ; **J-V6** (qui signe en premier ; « signé par les parties » par
e-mail) ; **J-V7** (« Fait en … exemplaires » sur un PDF) ; **N2** (le
parcours) ; **J2** de 2b-3 (l'ouverture du chantier) ; **J-D8** (CCH
L. 271-1) ; **J-V1**.

Nouveaux (préfixe J-E, « envoi » ; aucun J-E dans les docs — MESURÉ,
`grep -rno "J-E[0-9]" docs CLAUDE.md` vide) :

- **J-E1** — Un PDF transmis par e-mail, par SMS/iMessage, par une messagerie
  (messages éphémères compris) ou par AirDrop est-il un « support durable »
  (article liminaire 8°) ? Lequel ne l'est pas ?
- **J-E2** — L'« accord du consommateur » de L. 221-8 et L. 221-9 (et
  C. civ. 1126) : quelle forme, quelle preuve (L. 221-7) ? Suffit-il que le
  client ait demandé le devis par e-mail ou donné son adresse ? Opus doit-il
  le recueillir et le dater ?
- **J-E3** (complète J2) — L'attestation citée par un devis validé a pris fin
  entre la validation et l'envoi : laquelle joindre (A. 243-3) ?
- **J-E4** (complète C10) — La page d'un devis validé, figée avant l'envoi,
  dit « à joindre à ce devis » et « à annexer à ce devis » ; elle ne peut plus
  changer. Envoyée dans le même message que les pièces, dont le nom porte le
  numéro du devis, est-ce suffisant ? Faut-il un autre mot pour les devis à
  venir ?
- **J-E5** — Le message d'accompagnement pré-rempli par Opus (« Voici le devis
  n° … avec … ») : doit-il dire autre chose (le formulaire, le délai) ou
  surtout rien ? Engage-t-il l'artisan ?
- **J-E6** — La preuve de la remise : C. civ. 1127-4 (accusé de réception)
  s'applique-t-il, vu son « hors les cas prévus aux articles 1125 et 1126 » ?
  Que doit garder l'artisan ? Opus doit-il garder quelque chose ?
- **J-E7** — À distance : le PDF fourni sur support durable AVANT la
  conclusion dispense-t-il de la confirmation de L. 221-13 (« sauf si … déjà
  fournies, sur un support durable, avant la conclusion ») ?
- **J-E8** — Un devis marqué « Document d’essai — sans valeur » envoyé à un
  vrai client : vaut-il offre ? (le compte du frère est une vraie entreprise)
- **J-E9** — RGPD : l'artisan choisit une messagerie hors de l'Union pour
  transmettre les données de son client ; Opus, sous-traitant (art. 28),
  doit-il l'en avertir, ou nommer ces applications dans ses textes ? Le
  justificatif d'un sous-traitant (une autre entreprise, peut-être une
  personne physique) transmis au client : rien de plus à dire ?
- **J-E10** — Le formulaire envoyé AUSSI en fichier à part (C. civ. 1176
  al. 2) : deux exemplaires du formulaire posent-ils un problème si l'un est
  rempli et pas l'autre ? (avec J-V3)

---

## 6. Ce que le cahier doit trancher

1. **P1 à P12** (§5.1), d'abord P1, P2, P4, P6, P8.
2. **La promesse de 2c-2 sur « jointe » / « annexé »** (§1.5) : l'écrire
   caduque pour les pages figées, ou la tenir autrement (le message, les noms
   de fichiers) — et le dire dans le cahier et dans CLAUDE.md.
3. **Le formulaire en fichier à part** (P5) : extrait du document rangé (pas
   recomposé), et seulement quand la page le porte ; comment le reconnaître
   dans le PDF (la page qui commence par « MODÈLE DE FORMULAIRE DE
   RÉTRACTATION » — le cahier de 2c-2 voulait que 2c-3 refuse une remise où
   il ne commence pas une page, LU `CAHIER-LOT-2C-2.md:880-884` : est-ce fait ?
   à vérifier par la lecture technique).
4. **Quelles pièces partent** : celles que cite le BLOC (jamais « Mon
   entreprise » d'aujourd'hui), plus, selon P6, l'attestation en cours ;
   leur vérification (lisibles, non vides) avant d'ouvrir la feuille ; aucune
   empreinte des pièces dans le bloc (§1.7).
5. **Le document envoyé = le document rangé** : son empreinte comparée à
   l'eTag du bloc avant la feuille (A-FAIRE.md:8710-8716), sinon E14.
6. **La phrase de l'accord (E6)** : sa condition (pas « pour son
   entreprise », pas bâtiment neuf ; « par prudence » pour un parcours à
   distance), et la mention « Imprimer » seulement si MESURÉE.
7. **Les textes** : un objet à eux (pas `TEXTES_DE_LA_VALIDATION`, sinon
   N28bis), leur liste fermée et la règle de vocabulaire 2c-4 (§3.2) ; les
   textes des §2.3, §3.3, §3.4 relus et approuvés par le propriétaire (la CGU
   surtout) ; aucun nom de marque.
8. **`legal.js`** : la nouvelle `VERSION` (date du commit), son bloc
   d'historique, et la réécriture de N24 et de la copie de la CGU dans
   `verifier-legal` EN LE DISANT ; « Ce que nous collectons » inchangé si
   P4 = A.
9. **Les fichiers du partage** : leur dossier, leur effacement (fermeture,
   prochain partage, déconnexion) et la mesure, sur l'iPhone, qu'aucune
   application ne perd une pièce si on efface tôt (§2.5).
10. **Les erreurs de `react-native-share`** traduites (« User did not share »,
    « activityError »), jamais affichées en anglais ; `failOnCancel` réglé en
    connaissance de cause.
11. **Les métadonnées du PDF** (K-m9) : relevées sur l'iPhone, puis
    décidées.
12. **Les noms des fichiers** (§3.5) et le message (§3.3), dont l'objet et le
    corps en essai.
13. **Ce qui reste HORS de 2c-4, à écrire comme tel** : l'exemplaire signé de
    L. 221-9 (J-V6, le lot de la signature) ; la ré-acceptation des
    conditions (Q3) ; la réponse à J-V1 ; les drapeaux `MENTIONS_RELUES_*` ;
    aucun lien envoyé au client, jamais.
14. **Les sources nouvelles** (article liminaire, L. 221-8, L. 221-13,
    C. civ. 1126, 1176, A. 243-3) : les extraire dans `mentions-sources.json`
    si un texte opposable les cite.

---

## Annexe — ce qui a été fait, et comment le refaire

- Sources : `git clone --depth 1 https://git.tricoteuses.fr/codes/{code_de_la_consommation,code_civil,code_des_assurances}.git`
  dans `/tmp/claude-0/s/356276643999/scratchpad/2c-4/sources/` (commits du
  19/12/2026 pour la consommation et les assurances, du 29/07/2026 pour le
  code civil).
- Vocabulaire : `/tmp/claude-0/s/356276643999/scratchpad/2c-4/mesures-droit/textes.mjs`
  (les 42 textes) et `eprouver.mjs` (la règle 4b recopiée de
  `verifier-legal.mjs:4725-4741`, la règle 2c-4 proposée, dix
  contre-épreuves) ; `node eprouver.mjs`.
- Vraie base : une requête de comptage par la FORME (connecteur de lecture),
  le 22/12.
- Rien n'a été écrit dans le dépôt ni sur la vraie base.
