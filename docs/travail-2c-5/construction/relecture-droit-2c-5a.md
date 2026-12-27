# Relecture unique de 2c-5a — angle DROIT et TEXTES (27/12/2026)

Relu : `git diff 9f5122d..HEAD` (la construction de 2c-5a, poussée), les
passations `passation-1.md` à `passation-4.md`, `notes-c4.md`,
`questions-iphone-2c-5a.md`, le cahier `6-cahier-v2.md` (§5.6 surtout), la
critique `5-critique-droit.md`, les réponses du propriétaire `8-reponses.md`.

Textes confrontés : `src/lib/reponse-devis.js` (`TEXTES_DE_LA_REPONSE` et ses
mises en forme), `src/components/ReponseDuDevis.js`, `src/lib/erreurs.js`
(`REFUS_REPONSE`), `src/data/legal.js` (la CGU « Vos devis » et les phrases
de la politique de confidentialité), `supabase/schema.sql` section 57 (les
phrases d'OP035), `supabase/functions/compte/index.ts`.

Sources de droit lues dans les clones LEGI de la session (jamais
Légifrance) : C. civ. 1113, 1116, 1117, 1118, 1120, 1121 (clone du
25/12/2026) ; C. conso. L. 221-9, L. 223-1, L. 223-2, L. 242-1, L. 213-1
(clone du 19/12/2026). Pour 1193, 1363-1366 et RGPD 28 : la lecture de la
critique (`5-critique-droit.md`), recoupée sur ce que disent les textes
d'Opus, sans nouvelle extraction.

**Aucune écriture dans le dépôt** (ce rapport n'est pas commité), **aucune
écriture sur la vraie base**. Une lecture par la FORME, par `SupabaseLecture`
(plus bas, « Ce qui tient », point 12).

Gravité, comme demandé : *grave* = perte de données, affichage faux,
sécurité, ou Opus ne démarre plus. **Aucun constat grave n'a survécu à la
contradiction.** Un moyen, six mineurs.

---

## Les constats retenus

### DROIT-A1 — moyen — trois textes affirment le contrat quand l'accord est tardif

**Constat.** Pour une réponse notée « accepté » APRÈS la fin de validité (le
cas que Q3 A laisse noter, avec un rappel), trois textes de l'écran disent
encore le contraire du rappel :

- `changerAccepte` (`reponse-devis.js` l. 141) : « Vous l’aviez noté accepté
  (accord du %). Le noter autrement ? **S’il l’a vraiment accepté, le contrat
  existe** : changer la note ne le défait pas. »
- `retirerAccepte` (l. 145) : « Retirer la réponse notée ? **S’il l’a
  vraiment accepté, le contrat existe** : retirer la note ne le défait pas. »
- `suppressionAccepte` (l. 154) : « Vous l’avez noté accepté : **si votre
  client l’a accepté, c’est un contrat**, que la loi peut vous obliger à
  conserver plusieurs années… »

Or le rappel `tardif` (l. 133), montré juste avant d'écrire cette même note,
dit : « …la réponse de votre client peut valoir une nouvelle proposition de
sa part… **Le contrat ne se forme que si vous l’acceptez à votre tour** ». Et
c'est le droit : une offre à durée fixée est caduque à son terme (1117), une
acceptation tardive ne forme pas le contrat (1118 al. 3 : elle vaut, au plus,
une nouvelle offre), et le contrat ne se forme que par la rencontre d'une
offre ET d'une acceptation (1113, 1121). Sur un accord tardif, « s'il l'a
vraiment accepté, le contrat existe » est faux : il faut en plus que
l'artisan ait accepté à son tour.

**Preuve.**
- `confirmationDuChangement` (l. 545-550), `confirmationDuRetrait` (l. 562,
  `if (s.suite === 'accepte') return T.retirerAccepte;`) et
  `phraseDeLaSuppression` (l. 581-585, `if (s && s.suite === 'accepte')`) ne
  lisent JAMAIS `accord_tardif`, que pourtant `rangement_de` rend (calculé
  par la base, `accord_le > fin`) et que la ligne de la fiche affiche.
- Joué sous `node` sur un rangement où `fin_validite = 2027-01-09`,
  `accord_le = 2027-01-15`, `accord_tardif = true` : la ligne de la fiche dit
  bien « …après la fin de validité (le 09/01/2027) » ; mais
  `confirmationDuChangement` rend « …S’il l’a vraiment accepté, le contrat
  existe… », `confirmationDuRetrait` la même chose, et `phraseDeLaSuppression`
  « …si votre client l’a accepté, c’est un contrat… ». Le même écran dit donc
  les deux.

**Contradiction, et pourquoi il tient.**
- *« La direction est protectrice : pousser à garder un document n'expose
  personne. »* Vrai pour `suppressionAccepte` (garder une copie ne nuit
  jamais), d'où *moyen* et pas *grave*. Mais `changerAccepte` et
  `retirerAccepte` ne poussent pas seulement à garder : ils affirment un fait
  de droit faux, qui peut faire croire à l'artisan qu'il est déjà lié — et
  donc l'empêcher de faire le geste que le rappel lui demande (accepter à son
  tour, par écrit), ou lui faire croire qu'un client tardif est engagé alors
  qu'il ne l'est pas. C'est « dire plus que la loi », exactement ce que la
  consigne de relecture interdit.
- *« Ce sont les textes du cahier §5.6, approuvés. »* Approuvés pour le cas
  général (un accord dans la validité), où ils sont justes. Le cas tardif est
  né de Q3 A (27/12), APRÈS l'écriture de ces textes : personne n'a relu ces
  trois phrases contre lui. Ce n'est pas un défaut de code au sens
  « affichage faux » au regard de ce que le code calcule, mais un affichage
  juridiquement faux dans un cas que le code connaît.
- *« Ce n'est pas un affichage faux, donc pas grave. »* Retenu : moyen.

**Correction proposée.** Une variante quand `accord_tardif` est vrai (un
texte NOUVEAU : à faire approuver par le propriétaire, et à ajouter aux
questions du juriste avec J-C15) :
- changer / retirer : « S’il l’a vraiment accepté et que vous avez accepté
  sa réponse à votre tour, le contrat existe : changer (retirer) la note ne
  le défait pas. » ;
- supprimer : « Vous l’avez noté accepté après la fin de validité : si vous
  avez accepté sa réponse à votre tour, c’est un contrat, que la loi peut
  vous obliger à conserver… ».
Les trois fonctions lisent `s.accord_tardif` (le champ de la base, jamais un
calcul du téléphone) ; une vérification de `verifier-devis` qui les fait
tourner sur un rangement tardif.

---

### DROIT-A2 — mineur — le jour « Aujourd’hui » vient d'une lecture qui peut dater de la veille

**Constat.** La note du jour de l'accord prend le jour de la BASE tel qu'il
était à la dernière lecture du rangement (`rangement.jour`). Le mode
« Noter la réponse » ne relit pas le rangement en s'ouvrant. Une fiche
ouverte avant minuit (heure de Paris) et notée après garde la date de la
veille : « Aujourd’hui » écrit le jour d'avant, le calendrier s'arrête à la
veille, et — le cas qui compte — si la veille était le dernier jour de
validité, `accordTardif` répond « non » et le rappel `tardif` ne s'affiche
pas. On note alors un accord « dans la validité », à une date fausse d'un
jour, pour une acceptation qui, en réalité, était tardive. C'est le risque
que la critique appelait DROIT-1 (une date de contrat fausse).

**Preuve.**
- `jourDeLAccord(rangement, { quand: 'aujourdhui' })` (l. 503) rend la borne
  `maximum` tirée de `rangement.jour` ; `accordTardif` (l. 528) compare à
  `rangement.fin_validite`.
- `OpusApp.js` : `lireLeRangementDeLaFiche` n'est appelée qu'à l'ouverture de
  la fiche (l. 4840), après une écriture (l. 4825, 4827) et après un
  document rangé (l. 4904) ; jamais à l'ouverture du mode, ni au retour de
  l'application au premier plan.
- Joué sous `node` : un rangement lu avec `jour = 2027-01-09` (= la fin de
  validité), « Aujourd’hui » → `2027-01-09`, `accordTardif` → `false` ; écrit
  le 10/01, la base l'accepte (le 10 n'est pas « futur » pour la base, et le
  09 non plus) : rien ne refuse la date fausse.

**Contradiction.** *« La base refuse le futur (OP035) : rien de grave ne
passe. »* Elle refuse le futur, pas le passé : une date d'un jour trop tôt
passe. *« Fenêtre étroite (une fiche ouverte à cheval sur minuit). »* Vrai :
d'où *mineur*. Mais elle est réelle sur un téléphone laissé ouvert sur une
fiche, et l'effet est précisément de taire le rappel de Q3 A.

**Correction proposée.** Relire le rangement à l'ouverture du mode « Noter la
réponse » (ou juste avant d'écrire), comme la fiche le fait déjà après une
écriture ; ou faire porter le jour de l'accord « Aujourd’hui » par la base au
moment d'écrire (un défaut `jour de Paris` quand le téléphone envoie
`aujourdhui`) — la seconde demande une migration.

---

### DROIT-A3 — mineur — l'avertissement de Q4 A disparaît sans rangement lu

**Constat.** La phrase forte de Q4 A (`suppressionAccepte`) n'apparaît que si
le rangement de la fiche a été LU. Quand sa lecture est en cours ou a échoué
(par exemple une fiche ouverte depuis « Ses devis » d'un client, l'appel au
rangement coupé), la suppression d'un devis noté accepté se fait avec la
seule confirmation d'avant 2c-5a, sans un mot sur le contrat ni sur la
conservation.

**Preuve.** `ReponseDuDevis.js` l. 68 : `leRangementDe(reponse)` ne rend le
rangement que si `reponse.etat === 'lu'` ; l. 122 :
`phraseDeLaSuppression(leRangementDe(reponse))` rend `null` sinon, et
`PhraseDeLaSuppression` ne rend rien. Le bouton « Supprimer ce devis » de la
fiche, lui, reste disponible (il ne dépend pas du rangement).

**Contradiction.** *« Rare : il faut une lecture ratée. »* D'où *mineur*.
*« Rien n'est perdu de plus qu'avant 2c-5a. »* Vrai ; mais Q4 A a décidé que
supprimer un devis noté accepté se fait AVEC l'avertissement renforcé : le
code le saute en silence dans un état qu'il connaît. Ce n'est pas un
affichage faux (rien n'est dit), c'est une promesse de Q4 A non tenue.

**Correction proposée.** Quand le rangement n'est pas lu, afficher une phrase
neutre au-dessus de la confirmation (« Opus n’a pas pu relire la réponse
notée sur ce devis : s’il a été accepté, gardez-en d’abord une copie hors
d’Opus. » — texte nouveau, au propriétaire), ou attendre la relecture avant
d'ouvrir la confirmation.

---

### DROIT-A4 — mineur — « Opus ne garde aucun devis au-delà de votre compte » n'est pas garanti par le code

**Constat.** La CGU « Vos devis », approuvée mot pour mot le 27/12, finit par
« Opus ne garde aucun devis au-delà de votre compte. » (`legal.js` l. 1815).
La fonction `compte` ne le garantit pas dans deux cas : elle supprime le
compte de connexion MÊME après un « Ménage incomplet » d'un espace de
stockage (le document PDF du devis peut donc rester dans l'espace `devis`,
sans plus aucun titulaire) ; et au-delà de 1 000 devis validés rangés, la
liste s'arrête à 1 000 (`LIMITE_LISTE`), le ménage est incomplet par
construction.

**Preuve.** `supabase/functions/compte/index.ts` l. 213-224 : la boucle des
sept espaces journalise « Ménage incomplet… » (l. 220) puis, sans condition,
`admin.auth.admin.deleteUser(user.id)` (l. 224) ; l. 55-62 et 106 : le
commentaire et `LIMITE_LISTE = 1000` (« la pagination par `offset` est à
faire avant qu'un compte approche ce nombre »).

**Contradiction.** *« Les lignes `devis` partent par la cascade : la
DONNÉE du devis ne reste pas. »* Vrai pour la base ; le document PDF, lui,
est « un devis » au sens du lecteur. *« Le ménage incomplet est DIT dans les
journaux, et 1 000 devis est loin. »* Vrai : d'où *mineur*, et aucun cas réel
aujourd'hui (MESURÉ : 0 devis remis sur la vraie base). Mais une phrase de
CGU est un engagement opposable, plus large que ce que le code tient ; c'est
la famille du « X est prévenu ».

**Correction proposée.** Ne PAS changer la phrase approuvée. Le dire au
propriétaire, et, avant l'ouverture au public : la pagination de `compte`
(au-delà de 1 000), et un ménage incomplet qui ne ferme pas le compte (ou qui
le retente), pour que l'engagement devienne vrai par construction.

---

### DROIT-A5 — mineur — la phrase de la case « En attente » vide oublie deux conditions

**Constat.** `vides.en_attente` (l. 161) : « Aucun devis en attente : un devis
validé vient ici tant que vous n’avez pas noté la réponse de votre client. »
Le code n'y range un devis validé que si sa validité COURT et que son document
est RANGÉ : un devis expiré sans réponse va dans « Sans suite », un devis au
document non rangé va dans la bande « à ranger ». La phrase est donc plus
large que la règle.

**Preuve.** `rangement_de` (section 57 de `schema.sql`) et `zone_de` : les
zones `sans_suite` (validité finie, aucune réponse) et la bande (document non
rangé) existent à côté d'`en_attente` ; la grille des six cases de
`DevisScreen.js` les sépare.

**Contradiction.** *« C'est le texte du cahier §5.6, approuvé. »* Oui ; et la
phrase ne s'affiche que quand la case est vide, où elle n'induit en erreur
que l'artisan qui cherche un devis expiré dans « En attente ». D'où
*mineur*.

**Correction proposée** (au propriétaire) : « Aucun devis en attente : un
devis validé vient ici tant que sa validité court et que vous n’avez pas noté
la réponse de votre client. »

---

### DROIT-A6 — mineur (préexistant, élargi par 2c-5a) — ce qui reste chez l'artisan, dit à moitié au particulier

**Constat.** Quand un particulier supprime son compte, la note que l'artisan
a prise de SA réponse (accepté, refusé, le jour, la façon) reste chez
l'artisan, avec le devis. `CE_QUI_EST_GARDE` et « Combien de temps », côté
particulier, ne parlent que de « ce qu’un artisan a repris de vos demandes
dans son carnet ou dans ses devis, validés compris » (`legal.js` l. 1257) ;
la note de sa réponse n'est pas « reprise de ses demandes ». La section
« Vos droits », elle, dit plus largement « ce qu’un artisan tient sur vous
dans son carnet ou ses devis » (l. 1285).

**Preuve.** `devis_suites` suit le devis de l'artisan (`on delete cascade`
depuis `devis`, aucune clé vers le compte du particulier) : la suppression du
compte du particulier ne la touche pas ; les deux formulations de `legal.js`
citées ci-dessus.

**Contradiction.** *« C'est l'artisan qui tient ces données, en responsable
de traitement : Opus n'a pas à les décrire au particulier. »* La branche
« Vos droits » le dit déjà, et c'est juste (RGPD 28 : la branche du contrat
de sous-traitance a bien gagné « la réponse de ses clients qu’il y note »).
Mais deux phrases du même texte décrivent différemment la même chose au même
lecteur. D'où *mineur*, et préexistant dans sa forme.

**Correction proposée** (au propriétaire, en sachant que `CE_QUI_EST_GARDE`
est comparé mot pour mot par `verifier-legal`) : aligner sur la formule de
« Vos droits » — « …et ce qu’un artisan tient sur vous dans son carnet ou ses
devis, validés compris, qui relève de lui. »

---

### DROIT-A7 — mineur — le rappel « De vive voix » dit moins que L. 221-9

**Constat.** `oral` (l. 128) : « De vive voix : pour un particulier, la loi
demande souvent un contrat écrit, signé par lui ou qu’il accepte d’avoir par
message. Demandez-lui de vous confirmer son accord par écrit. » L. 221-9 (hors
établissement) demande au professionnel de FOURNIR un exemplaire daté « sur
papier signé par les parties ou, avec l'accord du consommateur, sur un autre
support durable, confirmant l'engagement exprès des parties », sous peine de
nullité (L. 242-1). « Signé par lui » oublie la signature de l'artisan ; et
« demandez-lui de vous confirmer son accord » renverse la charge : c'est
l'artisan qui doit fournir la confirmation, pas le client qui doit l'écrire.

**Preuve.** Texte de L. 221-9 et L. 242-1 dans le clone LEGI du 19/12/2026 ;
`TEXTES_DE_LA_REPONSE.oral`.

**Contradiction.** *« "Souvent" et "par exemple" désarment : la phrase ne
prétend pas citer la loi. »* Vrai ; elle est déjà prudente, et le cas est
dans la liste du juriste (J-C16). D'où *mineur*. Mais un artisan qui suit le
conseil à la lettre (un SMS de son client) ne satisfait pas L. 221-9 pour un
contrat hors établissement.

**Correction proposée** (au propriétaire, après le juriste) : « De vive voix :
pour un particulier, la loi demande souvent de lui remettre un contrat écrit,
signé par vous deux, ou, s’il l’accepte, un écrit qui confirme votre
engagement à tous les deux. Envoyez-lui le devis et demandez-lui de vous
confirmer son accord par écrit. »

---

## Ce qui a été examiné et n'a PAS été retenu

- **La fin de validité = jour de remise + N jours** (lecture « la plus
  tardive ») : décision T7, déjà dite au propriétaire, question J-C2 au
  juriste. Pas un défaut de cette étape.
- **« Accord du … » sur la CARTE de « Mes devis », sans la mention
  « tardif »** : le cahier et Q3 A ne demandent la mention que sur la fiche ;
  la carte ne prétend rien de plus qu'une date. Rien de faux.
- **`suppressionOffre` sur un devis « à modifier »** (« …jusqu’au %, il peut
  encore l’accepter ») : protecteur, et une demande de modification ne vaut
  pas forcément refus de l'offre (1118, J-C19 au juriste). Pas faux.
- **`ficheFinie` sur un devis « à modifier »** : formulé au conditionnel,
  sans effet trompeur.
- **La base légale « exécution du contrat »** pour la note de la réponse :
  cohérente avec le reste de la politique (le devis, le logo, la base de
  postes). Rien à redire à ce niveau de lecture.
- **Les sauvegardes de Supabase** (une copie au-delà du compte) : sujet
  préexistant, non vérifiable depuis ici ; DROIT-A4 vise le code d'Opus.

---

## Ce qui tient (relu, et juste)

1. **La phrase de la CGU « Vos devis » est mot pour mot celle de
   `8-reponses.md`** (comparaison à la machine : `dans la CGU : true`,
   apostrophes U+2019), placée juste après « …page, et le garde. » et juste
   avant « Avec « Envoyer à votre client »… », la CGU finissant toujours par
   « …n’en garde aucune trace. ».
2. **`VERSION = '2026-12-27'`**, date du commit qui change le texte
   (`6394c49`, 27/12/2026 à 19 h 19, heure de Paris) ; l'historique le dit.
3. **Les phrases nouvelles de la politique de confidentialité disent ce que
   fait le code** : ce qui est collecté (la réponse, le jour, la façon, la
   date posée par la base), pourquoi, ce qui n'est pas collecté (« Opus ne
   recueille pas la signature de votre client : quand vous notez qu’il a
   accepté un devis, c’est votre déclaration. »), combien de temps (« Une
   réponse que vous notez suit son devis. » — vrai : `on delete cascade`),
   l'export (`reponses_a_mes_devis`).
4. **RGPD 28** : la branche du contrat de sous-traitance nomme la réponse
   que l'artisan note pour ses clients.
5. **Aucun « X est prévenu »** : rien n'écrit au client, rien ne lui est
   notifié, aucun texte ne parle de relance, d'appel ou d'envoi.
6. **Aucune preuve prétendue** : `aide` et la CGU disent que la note ne
   prouve pas l'accord et renvoient à ce que le client a signé ou écrit
   (conforme à 1358, 1363 : nul ne se constitue de titre à soi-même) ; aucun
   mot « horodaté », « certifié », « preuve », « signé » au sens d'une
   signature recueillie.
7. **Aucune acceptation tacite** (1120) : rien ne range un devis en
   « accepté » sans un geste de l'artisan ; le silence du client laisse le
   devis « En attente » puis « Sans suite ».
8. **L. 223-1 / L. 223-2** : aucun texte n'incite à démarcher par téléphone.
9. **Q3 A est construit** : la base ne refuse pas un accord tardif (le
   déclencheur ne refuse que `avant` et `futur`), le rappel `tardif` s'affiche
   AVANT d'écrire (y compris d'un « refusé » vers « accepté »), et la fiche
   garde la mention « après la fin de validité » ; le rappel lui-même dit le
   droit (1117, 1118 al. 3, 1121) sans en dire plus. Seuls les trois textes
   de DROIT-A1 le contredisent.
10. **Q4 A est construit** : la suppression d'un devis noté accepté est
    permise, avec la phrase renforcée, et rien n'est gardé en base ; la
    suppression du compte d'un artisan le dit (`suppressionCompte`). Sauf le
    cas de DROIT-A3.
11. **Les quatre phrases d'OP035** (`REFUS_REPONSE`) sont vraies : elles
    répètent ce que vérifie le déclencheur (non validé, non rangé, avant la
    validation, dans le futur), et OP035 est un refus définitif (pas de
    « Réessayer »).
12. **« Le seul artisan qui y tient un carnet ou y prépare des devis… est
    l’auteur de l’application » reste vrai** — MESURÉ par la forme le
    27/12 : une entreprise avec des devis, une avec un carnet, 3 devis,
    0 remis ; `devis_suites` absente de la vraie base (migration non
    appliquée).
13. **La règle de vocabulaire** est tenue : relevé sur tous les textes de la
    réponse et d'OP035, les seuls mots sensibles sont permis (« ranger » pour
    un document, « prouv » dans une négation, « contrat existe » — voir
    DROIT-A1, « Annuler »).
14. **Tous les textes de `TEXTES_DE_LA_REPONSE` sont ceux du cahier §5.6, au
    caractère près** (comparés un par un). Ceux écrits par la construction
    (`partielUn`, `partielUnAttente`, `bandePlusieurs`, `confirmerTardif`,
    `confirmerChangement`, `confirmerRetrait`, `nonLue`, `cibleCachee`,
    `nonClasse(s)`) restent à montrer au propriétaire ; aucun ne dit plus que
    le code.
15. **Aucun texte de 2c-5b** (la purge, Q6 A) n'est arrivé dans l'écran.

## Ce qui n'a pas été vérifié

- rien à l'écran : la relecture a lu le code et fait tourner les fonctions
  pures sous `node` ; ni le navigateur, ni l'iPhone ;
- 1193, 1363-1366 et RGPD 28 : relus à travers la critique, pas réextraits ;
- la lecture qu'un juriste ferait de chaque texte (J-C2, J-C15, J-C16,
  J-C19 restent ouverts).
