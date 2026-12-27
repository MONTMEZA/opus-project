# 2c-5 — Critique adverse du cahier v1 : DROIT et TEXTES

Faite le 27/12/2026 sur `5d44ce4`, contre `docs/travail-2c-5/4-cahier-v1.md`
(cité « cahier:ligne ») et la lecture « droit » (`3-lecture-droit.md`, citée
« lecture 3:ligne »). Rien n'a été écrit dans le dépôt hors de ce fichier, rien
sur la vraie base. Étiquettes : **LU** (fichier:ligne, ou texte daté),
**MESURÉ** (commande et résultat), **DÉDUIT** (raisonnement, à faire relire).

**Les textes de loi** sont lus dans les clones Tricoteuses de la lecture « droit »
(code civil `1c181d6` du 25/12/2026 ; consommation `d27cc8e` du 19/12/2026 ;
commerce `dbf58a9`), sous `/tmp/claude-0/s/356276643999/scratchpad/2c-5/sources/`
et `…/2c-4/sources/` — **jamais comparés à Légifrance** (403 au conteneur, mesuré
par la lecture 3). Lus en plus pour cette critique : C. conso. L. 221-1, L. 221-9,
L. 221-10, L. 221-13, L. 221-28, **L. 223-1 (version en vigueur depuis le
11/08/2026)**, L. 242-1, D. 213-2 ; C. com. L. 123-22. Et les lignes directrices
07/2020 du Comité européen de la protection des données (CEPD), version 2.1
(adoptée le 07/07/2021, corrigée le 20/09/2022), téléchargées sur edpb.europa.eu
(`…/system/files/documents/2023-10/EDPB_guidelines_202007_controllerprocessor_final_en.pdf`,
859 797 octets), lues par `pdftotext` : §40 et §110. Une recherche web sur
l'acceptation tardive (doctrine) n'a rien rendu de citable : ce point reste DÉDUIT.

**La vraie base**, par le connecteur de lecture, par sa FORME seulement (MESURÉ le
27/12) : 0 devis `remis`, 0 bloc figé, 3 brouillons, 0 devis payant
(`cout_devis_centimes > 0`), **1 ligne marquée « réparation urgente »**, ni
`pg_cron` ni `pg_net`, pas de table `devis_suites`.

**Les mesures**, dans `/tmp/claude-0/s/356276643999/scratchpad/2c-5/critique-droit/` :
`extraire.py` recopie mot pour mot du cahier 101 textes (§4.10, §5.2, §5.3,
§5.5, §5.6, §6.1, §6.2) dans `textes-cahier.json` ; `eprouver-cahier.mjs` les juge
contre la règle de 4b (`scripts/verifier-legal.mjs:4775-4789`), les racines de
2c-4 (`:5023-5034`) et la règle de 2c-5 telle que le cahier §6.3 la décrit
(`eprouver-cahier.log`) ; `eprouver-propositions.mjs` fait de même pour les
16 textes proposés ici (`eprouver-propositions.log`) ; et la règle « aucune durée
de conservation d'un devis » (`scripts/verifier-legal.mjs:1544`) jouée sur trois
phrases.

Ce qui est juste n'est rapporté qu'à la fin.

## En bref

- **2 graves**, deux décisions recommandées qui ne tiennent pas :
  - **DROIT-1** — Q3 = A fait refuser par la base (OP035 `caduc`) un accord arrivé
    après la fin de validité. Le cahier dit « le contrat ne se forme pas sur ce
    devis-là » : c'est faux dès que l'artisan accepte la réponse tardive, ce que la
    lecture 3 dit elle-même. La garde ne refuse que l'artisan honnête (la date est
    déclarée), pousse à déclarer une fausse date du contrat, et laisse un vrai
    contrat classé « Sans suite » — que la purge à un an effacera.
  - **DROIT-2** — Q5 = A imprime d'office « Ce devis remplace le devis n° … » sur
    toute nouvelle version, et la confirmation de « Refaire » dit à l'artisan
    « dites-lui que la nouvelle version le remplace ». Avant la fin de validité de
    l'ancien, c'est une rétractation de l'offre (C. civ. 1116) : elle empêche le
    contrat et engage la responsabilité de l'artisan. La raison donnée pour A
    (« sinon le client peut accepter l'ancienne, moins chère ») est le droit même
    que 1116 donne au client.
- **10 moyens** : « Remplacé par » affiché quand Opus ne le sait pas (DROIT-3) ;
  « ce qui le prouve, c'est ce qu'il vous a signé ou écrit » dit plus que la loi
  (DROIT-4) ; la CGU promet une durée que la purge décidée contredira (DROIT-5) ;
  « c'est un contrat » affirmé par Opus, et « travaux différents » renvoyés à un
  nouveau devis (DROIT-6) ; la copie à garder n'est pas « l'écrit qui le
  constate » (DROIT-7) ; « de vive voix » n'est pas qu'une affaire de preuve
  (L. 221-9, L. 242-1 : nullité) (DROIT-8) ; **« pour relancer, vous l'appelez »,
  alors que L. 223-1 interdit depuis le 11/08/2026 le démarchage téléphonique sans
  consentement, et déclare nul le contrat qui en résulte** (DROIT-9) ; « Refaire »
  recopie la « réparation urgente », qui retire au client ses quatorze jours sans
  que l'artisan l'ait revue (DROIT-10) ; « votre client peut encore l'accepter »
  affirmé sans savoir s'il a le devis (DROIT-11) ; sans « rétracté » ni
  historique, la purge future ne distinguera pas un contrat rétracté d'une offre
  refusée (DROIT-12).
- **7 mineurs** (DROIT-13 à DROIT-19).

---

## Constats graves

### DROIT-1 — Un accord arrivé après la fin de validité : la base refuserait un geste légitime

- **Gravité : grave** (une décision recommandée qui ne tient pas ; perte de données
  future).
- **Ce que dit le cahier.** §0 : Opus « refuse de noter « accepté » un accord arrivé
  après cette fin » (cahier:63). Q3, réponse A recommandée : « Opus refuse de le
  noter « accepté », dit pourquoi, et vous propose de faire une nouvelle version » ;
  « *Pourquoi A :* le code civil dit que l'offre tombe à la fin du délai fixé
  (article 1117) ; le contrat ne se forme pas sur ce devis-là » (cahier:278-292,
  :289). T6 (cahier:154) et §4.3 (cahier:641) : `accord_le > jour_validation +
  validite_jours` → OP035 `caduc`. La phrase d'OP035 `caduc` (cahier:847) : « votre
  client ne peut plus l’accepter tel quel. Si vous êtes d’accord pour faire ces
  travaux à ce prix, faites une nouvelle version avec « Refaire » ».
- **Ce qui est faux, ou manque.**
  1. **Le droit est dit à moitié.** 1117 rend l'offre caduque (LU). Mais le contrat
     « est formé par la rencontre d'une offre et d'une acceptation », et la volonté
     « peut résulter d'une déclaration ou d'un comportement non équivoque » (1113,
     LU) ; une acceptation qui ne rencontre plus l'offre est « dépourvue d'effet,
     sauf à constituer une offre nouvelle » (1118 al. 3, LU, appliqué ici par
     analogie — DÉDUIT). La réponse tardive du client vaut donc, très
     probablement, une offre nouvelle **aux conditions du devis**, que l'artisan
     accepte par un message (« je maintiens mon prix ») ou en commençant les
     travaux. **Le contrat se forme alors sur les termes de ce devis-là**, à la date
     où l'acceptation de l'artisan parvient au client (1121, LU, lu dans l'autre
     sens). La lecture 3 le disait : « l'artisan aurait de toute façon pu accepter
     l'offre tardive du client » (lecture 3:390), et elle laissait l'autre voie au
     propriétaire (lecture 3:416-424). Le cahier ne la présente que comme la
     réponse B, sans dire que c'est le geste ordinaire de la vie réelle.
  2. **La garde ne refuse que l'artisan qui dit vrai.** `accord_le` est une date
     DÉCLARÉE (T5, cahier:153) : la base ne peut pas savoir quand l'accord est
     arrivé. Un artisan qui a accepté la réponse tardive (le cas ordinaire)
     choisira le dernier jour valable pour passer la garde. Opus range alors une
     **fausse date de conclusion** — la date dont la lecture 3 dit qu'elle fait
     courir la rétractation et les sept jours sans paiement (L. 221-18, L. 221-10,
     LU). Une règle qui pousse à déclarer faux est pire que pas de règle (DÉDUIT).
  3. **Un vrai contrat ne peut pas être noté « accepté »** s'il n'y a pas de
     fausse date : il reste en « Sans suite » (règle de la case, ligne 6,
     cahier:708). Or le cahier dit que la note « accepté » servira « plus tard, à
     empêcher qu'un devis accepté soit effacé au bout d'un an » (cahier:198) : la
     purge effacerait ce contrat — un écrit que l'artisan peut devoir garder dix ans
     après l'exécution (L. 213-1, D. 213-2, LU). C'est la perte de données que le
     cahier redoute lui-même (cahier:341).
  4. **Incohérent avec T3** : « refusé → accepté » passe sans garde (cahier:601),
     alors qu'une acceptation après un refus pose la même question de droit (le
     refus a-t-il mis fin à l'offre ? J-C11, lecture 3:132-134). Deux situations
     de même nature, deux traitements opposés.
  5. **Elle durcit une question ouverte.** T7 calcule la fin « sans prorogation au
     jour ouvrable » (cahier:155) ; jointe à un refus de la base, elle applique la
     lecture la plus étroite un dimanche, contre la règle de la lecture 3 « en cas
     de doute, la borne la plus tardive » (lecture 3:389-394). J-C2 n'est pas
     tranché (cahier, §6.5).
  6. **Le remède proposé coûte cher et ne règle rien.** « Refaire » produit une
     nouvelle offre (nouveau numéro, nouvelle date, nouvelle validité), que le
     client doit accepter de nouveau — pendant que le contrat déjà formé, lui,
     reste introuvable dans Opus.
- **Preuve.** LU : C. civ. 1113, 1117, 1118, 1121 (clone `1c181d6`) ; cahier:63,
  :153-155, :289, :601, :641, :708, :847 ; lecture 3:389-394, :416-424. DÉDUIT : la
  qualification de la réponse tardive (aucune source de doctrine trouvée par la
  recherche web) — au juriste.
- **À la place.**
  - Réécrire Q3 en disant le droit entier, et **recommander de PERMETTRE la note** :
    Opus note « accepté » aussi après la fin, après une confirmation dans la
    feuille (aucune colonne de plus : `accord_le > fin_validite` se calcule) :
    > « Ce devis n’était plus valable le % (il l’était jusqu’au %) : la réponse de
    > votre client peut valoir une nouvelle proposition de sa part, aux conditions
    > de ce devis. Le contrat ne se forme que si vous l’acceptez à votre tour :
    > dites-le-lui par écrit. Le noter accepté ? »
    
    et une mention sur la carte et la fiche : « Noté accepté — accord du %
    (après la fin de validité) ». MESURÉ : ces deux textes ne portent aucun mot des
    règles de 4b, de 2c-4 ni de 2c-5 (`eprouver-propositions.log`).
  - OP035 `caduc` disparaît (la base garde `avant` et `futur`) ; `horsDelai` et
    `bornesDeLAccord` perdent leur borne haute de validité.
  - Au juriste, une question nouvelle (J-C15, DROIT-19) : la date de conclusion
    dans ce cas, et la forme de l'acceptation de l'artisan.
  - Si le propriétaire garde A malgré tout : la phrase d'OP035 ne doit plus dire
    que « Refaire » est la seule voie ; et la borne haute doit au moins être la
    plus tardive (prorogation au jour ouvrable comprise), pour ne jamais refuser un
    accord arrivé à temps selon une lecture plus large.

### DROIT-2 — « Ce devis remplace… » d'office : une rétractation de l'offre mise dans la bouche de l'artisan

- **Gravité : grave** (une décision recommandée qui ne tient pas ; un texte qui
  expose l'artisan).
- **Ce que dit le cahier.** Q5, réponse A recommandée : la page de la nouvelle
  version « imprime, sous son numéro, « Ce devis remplace le devis n° DEV-… du … »,
  d'office » ; « *Pourquoi A :* sans cette phrase, votre client a deux offres
  valables en main, et peut accepter l'ancienne, peut-être moins chère ; avec elle,
  il sait laquelle signer » (cahier:311-324, :318-320). La confirmation de
  « Refaire » : « Ce devis-ci ne change pas, et votre client peut encore l’accepter
  tant qu’il est valable : dites-lui que la nouvelle version le remplace »
  (cahier:1029). Au propriétaire : « Deux offres peuvent courir en même temps :
  dites à votre client laquelle vaut » (cahier:203-205).
- **Ce qui est faux.** L'offre « ne peut être rétractée avant l'expiration du délai
  fixé par son auteur » ; la rétractation faite malgré tout « empêche la conclusion
  du contrat » et « engage la responsabilité extracontractuelle de son auteur »
  (1116, LU). Une page qui dit « remplace le devis n° … » est une déclaration de
  l'artisan qui retire l'ancienne offre, effective quand elle parvient au client
  (DÉDUIT de 1115-1116 ; la lecture 3 le dit, §6.1, et pose J-C5). Trois choses ne
  tiennent pas :
  1. la raison donnée pour A est exactement le droit que 1116 laisse au client
     (accepter l'offre qui court, même moins chère) : la phrase est recommandée
     **pour le lui retirer** ;
  2. elle est imprimée **d'office**, sur toute nouvelle version, y compris celle
     que l'artisan refait de lui-même (une erreur de prix, une hausse) pendant que
     l'ancienne est encore valable — le cas fautif ; Opus mettrait ces mots dans
     un document que l'artisan signe, sans qu'il les ait choisis ;
  3. le cahier envoie J-C5 au juriste (« une nouvelle version qui « remplace »
     l'ancienne avant sa fin est-elle une rétractation fautive ? quels mots sur la
     page ? ») **et recommande A avant sa réponse**. Rien ne presse : aucun vrai
     devis avant J-V1 (cahier §0).
  Le risque est faible seulement dans deux cas : le client a demandé les
  changements (une contre-proposition, 1118 al. 3 ; qu'elle mette fin à l'offre
  d'origine n'est pas tranché — J-C19) ; ou l'ancienne n'est plus valable quand la
  nouvelle est validée.
- **Preuve.** LU : C. civ. 1115, 1116, 1118 ; cahier:203-205, :311-324, :1029,
  §6.5 (J-C5) ; lecture 3, §6.1 et §6.2.
- **À la place.**
  - Q5, trois réponses : **A′ (recommandée tant que J-C5 n'a pas de réponse) :
    « Ce devis fait suite au devis n° % du %. »** — il informe le client, il ne
    retire rien ; A″ : « remplace » seulement quand l'ancienne est notée « à
    modifier » ou n'est plus valable le jour de la validation (il faut alors ces
    deux faits dans l'instantané : plus cher) ; B : rien.
  - La confirmation de « Refaire » :
    > « Opus prépare un nouveau brouillon avec les mêmes lignes et les mêmes
    > conditions. Vous le modifiez, puis vous le validez : il prendra un nouveau
    > numéro et la date de ce jour-là. Ce devis-ci ne change pas : tant qu’il est
    > valable, votre client peut encore l’accepter, et vous restez tenu par lui
    > jusqu’au %. »
  - Au propriétaire (§1.3), à la place de « dites à votre client laquelle vaut » :
    « Tant que l'ancien devis est valable, vous restez tenu par lui : si votre
    client l'accepte, le contrat se forme sur lui. Pour ne pas rester engagé
    longtemps, choisissez une validité courte. »
  - 2c-5c peut attendre la réponse à J-C5 sans rien coûter de plus : la vraie base
    n'a aucun devis validé (MESURÉ).

---

## Constats moyens

### DROIT-3 — « Remplacé par DEV-… » et la case « Sans suite » : un fait qu'Opus ne connaît pas

- **Gravité : moyen** (affiche un fait non établi ; une offre valable peut être
  ignorée, puis purgée).
- **Ce que dit le cahier.** T27 : l'ancienne version « quitte la case « À
  modifier » pour « Sans suite » quand sa nouvelle version est VALIDÉE »
  (cahier:175) ; règle de la case, ligne 4 (cahier:706) ; la carte « Remplacé par
  DEV-2027-0001 » (cahier:950) ; la fiche « Remplacé par DEV-2027-0001, validé le
  15/01/2027 » (cahier:982).
- **Ce qui est faux.** Valider une nouvelle version ne retire rien : elle « ne
  retire pas d'elle-même l'ancienne », dit le cahier lui-même (cahier:203). Opus ne
  sait ni si la nouvelle est parvenue au client (décision Q2 du 22/12 ; la CGU :
  « ne sait pas s’il est arrivé », `src/data/legal.js:1744`, LU), ni si elle dit
  « remplace » (DROIT-2). Tant que l'ancienne est valable, le client peut
  l'accepter (1116, LU). L'afficher « Remplacé » et la ranger en « Sans suite »
  pousse l'artisan à ignorer un accord valable ; et la purge future (un an, « jamais
  accepté ») effacerait l'ancienne alors qu'elle a peut-être été acceptée (DÉDUIT).
- **Preuve.** LU : cahier:175, :203, :706, :950, :982 ; C. civ. 1116 ;
  `src/data/legal.js:1744`.
- **À la place.** La mention de la lecture 3 (§6.2) : « Une version plus récente
  existe : %, validée le % — l’ouvrir » ; l'ancienne garde sa case (En attente, À
  modifier) jusqu'à la fin de SA validité, puis « Sans suite » avec la raison
  `validite` et la mention de la version plus récente. La raison `remplace` ne
  sert plus qu'à la mention.

### DROIT-4 — « Ce qui le prouve, c'est ce qu'il vous a signé ou écrit » : plus que la loi, dans les deux sens

- **Gravité : moyen** (un texte opposable qui dit plus que la loi).
- **Ce que dit le cahier.** CGU (§6.2, cahier:1146-1148) : « Cette note est la
  vôtre : Opus ne la contrôle pas, et elle ne prouve rien à l’égard de votre
  client ; ce qui le prouve, c’est ce qu’il vous a lui-même signé ou écrit, que
  vous devez garder. » ; l'aide de la feuille (`aide`, cahier:1061) : « ce qui le
  prouve, c’est ce qu’il vous a lui-même signé ou écrit. Gardez-le. »
- **Ce qui est faux.**
  - **Trop étroit** : hors des cas de 1359, « la preuve peut être apportée par
    tout moyen » (1358, LU) ; contre un commerçant, « par tous moyens » (C. com.
    L. 110-3, LU) ; l'acceptation peut résulter d'un « comportement non équivoque »
    (1113 al. 2, LU) — un acompte versé, des travaux laissés commencer. Dire que
    seul l'écrit du client prouve est faux pour un client professionnel et pour un
    devis sous le seuil.
  - **Trop large** : un écrit signé peut être désavoué (1373, LU), un courriel ne
    vaut écrit que si son auteur peut être « dûment identifié » (1366, LU), une
    copie scannée est appréciée par le juge (1379, LU). « Le prouve » est absolu.
  - « que vous devez garder » met une obligation dans un contrat entre Opus et
    l'artisan ; c'est un conseil (l'obligation, quand elle existe, vient de
    L. 213-1).
  - « Opus ne la contrôle pas » : la base contrôle pourtant la date (OP035
    `avant`, `futur`, T6). La phrase veut dire « Opus ne sait pas si elle est
    exacte » ; elle évitait « vérifie », interdit par la règle de 4b.
- **Preuve.** LU : C. civ. 1113, 1358, 1359, 1366, 1373, 1379 ; C. com. L. 110-3 ;
  cahier:1061, :1146-1148. MESURÉ : « ce qui le prouve » est dans les deux textes
  (`eprouver-cahier.log`, famille (d)).
- **À la place.** CGU :
  > « Vous pouvez noter la réponse de votre client à un devis validé : accepté,
  > refusé, ou des modifications demandées, et le jour où vous avez eu son accord.
  > Cette note est la vôtre : Opus ne sait pas si elle est exacte, et elle ne prouve
  > pas l’accord de votre client ; ce qui peut le prouver, c’est d’abord ce qu’il
  > vous a lui-même signé ou écrit : gardez-le. Opus ne garde aucun devis au-delà de
  > votre compte. »

  Et `aide` : « … Elle ne prouve pas l’accord de votre client : ce qui peut le
  prouver, c’est d’abord ce qu’il vous a lui-même signé ou écrit. Gardez-le. »
  MESURÉ : aucun mot des règles de 4b ni de 2c-4 ; « prouve » et « prouver » n'y
  sont que dans des phrases à permettre en toutes lettres (une négation, « ce qui
  peut le prouver »). La dernière phrase de la CGU : DROIT-5.

### DROIT-5 — La CGU promet de garder tout devis « tant que vous ne le supprimez pas » : une durée que la purge décidée contredira

- **Gravité : moyen** (un texte opposable qui fige une promesse contraire à une
  décision prise, et rend sa modification plus lourde).
- **Ce que dit le cahier.** CGU (§6.2, cahier:1148) : « Opus garde un devis, accepté
  ou non, tant que vous ne le supprimez pas et que votre compte existe, pas
  au-delà. »
- **Ce qui manque.** Le propriétaire a décidé « Un an, puis effacé » pour un devis
  jamais accepté (cahier:119). « Combien de temps » dit aujourd'hui la règle de
  fait (`src/data/legal.js:2806-2815`) ; la CGU, elle, est un **engagement
  contractuel** accepté par chaque artisan. L'y écrire, c'est promettre de garder
  sans limite les devis jamais acceptés (« accepté ou non »), puis devoir la
  modifier à la purge. Or la durée de conservation est un « moyen essentiel » qui
  revient au responsable du traitement (CEPD, lignes directrices 07/2020, §40 :
  « the duration of the processing », LU), et une modification par le
  sous-traitant de conditions types « should be directly notified to and approved
  by the controller … The mere publication of these modifications on the
  processor’s website is not compliant with Article 28 » (§110, LU). Chaque mot de
  durée écrit maintenant dans la CGU devra donc être renégocié avec chaque artisan.
  « Pas au-delà » est la seule partie utile : elle dit la limite qui compte pour
  L. 213-1 (Opus ne garde rien après le compte).
- **Preuve.** LU : cahier:119, :1148 ; `src/data/legal.js:2806-2815` ; CEPD 07/2020
  §40, §110 (PDF v2.1, `pdftotext`).
- **À la place.** Ne garder que la limite : « Opus ne garde aucun devis au-delà de
  votre compte. » (proposée en DROIT-4, MESURÉ sans mot interdit) ; la durée de
  fait reste dans « Combien de temps », qui est une information, pas un engagement.

### DROIT-6 — « C'est un contrat », affirmé par Opus ; et « des travaux différents » renvoyés à un nouveau devis

- **Gravité : moyen** (Opus affirme un fait qu'il ne sait pas ; un conseil qui
  expose l'artisan).
- **Ce que dit le cahier.** OP036 `accepte` (cahier:849) : « Vous avez noté ce
  devis accepté : c’est un contrat, il ne se refait pas. Pour des travaux en plus
  ou différents, faites un nouveau devis. » ; `suppressionAccepte` (cahier:1070) :
  « Vous l’avez noté accepté : c’est un contrat, que la loi peut vous obliger à
  conserver plusieurs années. »
- **Ce qui est faux, ou manque.**
  - « c’est un contrat » se déduit d'une note de l'artisan, dont le cahier dit
    lui-même qu'elle ne prouve rien (cahier:196-197, 1363). La règle de vocabulaire du
    cahier interdit « contrat signé », « contrat conclu » dits par Opus comme un
    fait (§6.3), mais ne voit pas « c’est un contrat » (MESURÉ :
    `eprouver-cahier.log`, famille (d), deux textes).
  - « des travaux … différents » : un contrat « ne [peut] être modifié … que du
    consentement mutuel des parties » (1193, LU). Un nouveau devis accepté pour des
    travaux qui remplacent une partie de ceux du contrat ne le modifie pas : le
    client serait tenu par les deux, et l'artisan aussi (DÉDUIT). C'est
    l'avenant, que le cahier renvoie à un lot à part (§13, J-C6).
- **Preuve.** LU : C. civ. 1193, 1363 ; cahier:849, :1070, §6.3. MESURÉ : la
  règle de 2c-5 décrite ne rougit pas sur ces deux phrases.
- **À la place.** OP036 `accepte` : « Vous avez noté ce devis accepté : si votre
  client l’a accepté, c’est un contrat, qui ne se change qu’avec son accord. Pour
  des travaux en plus, faites un nouveau devis : il ne remplace pas celui-ci. Rien
  n’a été préparé. » ; `suppressionAccepte` : DROIT-7. Et ajouter
  « c[’']est un contrat » aux racines de la règle de 2c-5, la forme conditionnelle
  (« si votre client l’a accepté, c’est un contrat ») étant une phrase permise.
  MESURÉ : aucun mot des règles de 4b ni de 2c-4.

### DROIT-7 — « Gardez-en une copie » : la copie d'Opus n'est pas « l'écrit qui constate » le contrat

- **Gravité : moyen** (un conseil qui laisse croire l'obligation remplie).
- **Ce que dit le cahier.** `suppressionAccepte` (cahier:1070) : « Gardez-en
  d’abord une copie : « Envoyer à votre client », puis « Enregistrer dans
  Fichiers ». » ; l'écran de suppression du compte (§6.1) : « gardez d’abord une
  copie de ceux que vous devez conserver. »
- **Ce qui manque.** L. 213-1 oblige le professionnel à conserver « l'écrit qui
  [le] constate » et à en garantir « à tout moment l'accès à son cocontractant »
  (LU) ; D. 213-2 : dix ans, comptés après l'exécution quand elle n'est pas
  immédiate (LU). Le contrat, c'est l'offre ET l'acceptation : la copie que le
  client a signée, ou son courriel — qu'Opus ne range pas (T33, cahier:181).
  Garder le seul PDF d'Opus ne garde pas l'acceptation. (Et passer par un geste
  nommé « Envoyer à votre client » pour archiver est un détour : à l'angle
  « écran ».)
- **Preuve.** LU : C. conso. L. 213-1, D. 213-2 ; cahier:181, :1070, §6.1.
- **À la place.** `suppressionAccepte` : « Vous l’avez noté accepté : si votre
  client l’a accepté, c’est un contrat, que la loi peut vous obliger à conserver
  plusieurs années, avec ce que votre client vous a signé ou écrit. Gardez-en
  d’abord une copie hors d’Opus. » ; suppression du compte : « Vos devis partent
  avec votre compte, ceux que vous avez notés acceptés aussi : gardez d’abord, hors
  d’Opus, une copie de ceux que vous devez conserver, avec ce que vos clients vous
  ont signé ou écrit. » MESURÉ : aucun mot interdit ; « plusieurs années » ne fait
  pas rougir la règle des durées (`verifier-legal.mjs:1544`, jouée : `false`).

### DROIT-8 — « De vive voix » : pour un particulier, ce n'est pas qu'une affaire de preuve

- **Gravité : moyen** (une aide qui dit moins que la loi, dans le sens qui expose
  l'artisan).
- **Ce que dit le cahier.** Les façons : « Par écrit, par message » · « Par écrit,
  sur papier » · « De vive voix » ; sous la dernière : « Un accord de vive voix se
  prouve mal : demandez à votre client de vous le confirmer par écrit. »
  (cahier:1005-1008, `oral` cahier:1060).
- **Ce qui manque.** Pour un contrat conclu hors établissement, le professionnel
  « fournit au consommateur un exemplaire daté du contrat … sur papier signé par
  les parties ou, avec l'accord du consommateur, sur un autre support durable »
  (L. 221-9, LU), **à peine de nullité** (L. 242-1, LU) ; à distance, la
  confirmation sur support durable avant l'exécution (L. 221-13, LU). Un « oui »
  au téléphone ou sur le chantier n'est donc pas seulement mal prouvé : le contrat
  peut être nul faute de cet écrit (DÉDUIT ; le régime exact dépend de N2 et de
  J-V1). La lecture 3 proposait aussi « sur place » et « autre » (lecture 3, §2.2) :
  un acompte versé, des travaux laissés commencer (1113 al. 2) n'ont pas de case.
- **Preuve.** LU : C. conso. L. 221-1, L. 221-9, L. 221-13, L. 242-1 ; C. civ.
  1113 ; cahier:1005-1008, :1060.
- **À la place.** « De vive voix : pour un particulier, la loi demande souvent un
  contrat écrit, signé par lui ou qu’il accepte d’avoir par message. Demandez-lui
  de vous confirmer son accord par écrit. » (MESURÉ : aucun mot interdit ; « avoir »
  au lieu de « recevoir », qui n'est pas interdit mais frôle la racine « recevr » de
  2c-4). Et une question au juriste (J-C16, DROIT-19).

### DROIT-9 — « Pour relancer, vous l'appelez » : le démarchage téléphonique est interdit sans consentement depuis le 11/08/2026

- **Gravité : moyen** (un conseil qui peut rendre le contrat nul ; aucune source
  dans le cahier).
- **Ce que dit le cahier.** §0 : « Opus n'écrit jamais à votre client. Pour
  relancer, vous l'appelez, ou vous renvoyez le devis par « Envoyer à votre
  client » » (cahier:77). T18 : « Relancer, c'est l'artisan (un appel, ou « Envoyer
  à votre client » de nouveau…) » (cahier:166).
- **Ce qui manque.** L. 223-1, dans sa rédaction en vigueur depuis le 11/08/2026
  (loi n° 2025-594 du 30/06/2025, art. 13 III) : « Il est interdit de démarcher par
  téléphone … un consommateur qui n'a pas exprimé préalablement son consentement à
  faire l'objet de prospections commerciales par ce moyen » ; l'exception :
  « l'exécution d'un contrat en cours » — un devis en attente n'est pas un contrat
  en cours ; la prospection téléphonique pour « la réalisation d'économies
  d'énergie ou de la production d'énergies renouvelables est interdite », sauf
  contrat en cours ; et « Tout contrat conclu avec un consommateur à la suite d'un
  démarchage téléphonique réalisé en violation des dispositions du présent article
  est nul » (LU, clone `d27cc8e`, LEGIARTI000051830285). Qu'un appel de suivi d'un
  devis **demandé** par le client soit une « prospection commerciale » n'est pas
  établi (DÉDUIT) ; mais le cahier en fait la méthode de relance, et 2b-6 range
  précisément des travaux d'économies d'énergie. Pour le courriel, l'article L. 34-5
  du code des postes et des communications électroniques n'a pas été lu.
- **Preuve.** LU : C. conso. L. 223-1 (vigueur 11/08/2026) ; cahier:77, :166.
- **À la place.** Retirer « un appel » de §0 et de T18 ; aucun texte d'Opus
  n'incite à appeler le client à côté de « Plus que N jours de validité » ; la
  mention reste une information. Au juriste : J-C18 (DROIT-19). Et noter dans
  `docs/A-FAIRE.md` que le bouton « Appeler » existe déjà sur la fiche d'un client
  (`src/components/FicheClient.js:493`, `src/screens/ClientsScreen.js:116`, LU) :
  hors de 2c-5, à relire avec la même question.

### DROIT-10 — « Refaire » recopie la « réparation urgente » : il retire au client ses droits sans que l'artisan l'ait revue

- **Gravité : moyen** (une copie qui retire une protection du client sans
  reconfirmation — la raison même pour laquelle le cahier ne recopie pas
  `chantier_neuf_conso`).
- **Ce que dit le cahier.** T22 : Refaire recopie les lignes, « Offert »,
  « réparation urgente », et l'acompte « et son échéance » ; il laisse vide
  `chantier_neuf_conso` parce que le recopier « retire au client ses 14 jours »
  sans que l'artisan l'ait relu (cahier:170 ; lecture 2:366-371).
- **Ce qui manque.** L'exception vise des « travaux d'entretien ou de réparation à
  réaliser en urgence … expressément sollicités par lui, dans la limite des pièces
  de rechange et travaux strictement nécessaires pour répondre à l'urgence »
  (L. 221-28 8° pour la rétractation, L. 221-10 4° pour les sept jours, LU). Sur un
  devis tout urgent, la page n'imprime plus l'information de rétractation ni les
  sept jours, et « À la signature » devient permis (`droitsDuClient`,
  `src/lib/devis.js:5030-5060` : `avis` et `septJours` faux ; `signaturePermise`,
  `:4891`, LU). Une nouvelle version faite après une demande de modifications —
  donc après un temps de discussion — n'est très probablement plus une urgence
  (DÉDUIT). La recopier, c'est le même défaut que `chantier_neuf_conso`, et la vraie
  base porte déjà une ligne marquée (MESURÉ : `lignes_urgentes = 1`).
- **Preuve.** LU : C. conso. L. 221-10 4°, L. 221-28 8° ; `src/lib/devis.js:4891`,
  `:5030-5060` ; cahier:170. MESURÉ : 1 ligne urgente sur la vraie base.
- **À la place.** `refaire_devis` remet `urgence` à faux sur chaque ligne et
  `acompte_a_la_signature` à vide (le cas le plus protecteur, comme
  `chantier_neuf_conso`), et la saisie de la nouvelle version le dit : « Les lignes
  « réparation urgente » ne sont pas reprises : marquez-les de nouveau si l’urgence
  demeure. » (à montrer au propriétaire, ou une question de plus). Au juriste :
  J-C17.

### DROIT-11 — « Votre client peut encore l'accepter » : affirmé, sans savoir s'il a le devis

- **Gravité : moyen** (affiche faux dans un cas ordinaire : un devis validé jamais
  envoyé).
- **Ce que dit le cahier.** T32 et `suppressionValide` : « Le supprimer d’Opus ne
  retire pas votre offre : jusqu’au %, votre client peut encore l’accepter. »
  (cahier:180, :1069).
- **Ce qui est faux.** L'offre « peut être librement rétractée tant qu'elle n'est
  pas parvenue à son destinataire » (1115, LU) ; Opus ne sait pas si le devis est
  parti (« ne sait pas s’il est arrivé », `src/data/legal.js:1744`, LU). Un devis
  validé puis supprimé sans avoir été envoyé n'est entre les mains de personne :
  la phrase est fausse. Pour un devis noté refusé, que le client puisse encore
  l'accepter n'est pas établi (J-C11).
- **Preuve.** LU : C. civ. 1115, 1116 ; `src/data/legal.js:1744` ; cahier:180,
  :1069.
- **À la place.** « Si votre client l’a déjà, le supprimer d’Opus ne retire pas
  votre offre : jusqu’au %, il peut encore l’accepter. » (MESURÉ : aucun mot
  interdit.)

### DROIT-12 — Sans « rétracté » ni trace d'un accord passé, la purge future effacera des contrats

- **Gravité : moyen** (une décision de 2c-5a qui fixe une perte de données de la
  purge, et qui ne se rattrape plus après coup).
- **Ce que dit le cahier.** T2 : aucune valeur `retracte` (cahier:150) ; T3 : la
  réponse se change ou se retire, « aucune ligne d'historique » (cahier:151) ; la
  purge épargnera ce qui est noté « accepté » (cahier:198).
- **Ce qui manque.** Un client particulier peut se rétracter après avoir accepté
  (L. 221-21, L. 221-27, LU) ; la lecture 3 recommande de garder un contrat
  accepté puis rétracté « comme « accepté » » (lecture 3:463 ; J-C12, L. 213-1 parle
  d'un contrat « conclu »). Sans valeur pour le dire, l'artisan notera « refusé »
  ou retirera la note : la purge ne distinguera pas ce contrat d'une offre
  refusée, et l'effacera (DÉDUIT). Et un « accepté » changé en « refusé » par
  erreur ne laisse aucune trace qu'un contrat a existé. Sans historique, rien ne
  pourra le retrouver le jour où la purge sera écrite.
- **Preuve.** LU : C. conso. L. 221-21, L. 221-27, L. 213-1 ; cahier:150-151,
  :198 ; lecture 3:463.
- **À la place.** Dès 2c-5a, une colonne posée par la BASE et jamais effacée par
  un changement de réponse — par exemple `accepte_une_fois_le` (posée au premier
  « accepté », `clock_timestamp()`) — que la purge lira ; ou une valeur `retracte`
  (après « accepté » seulement). À défaut, écrire en §3.5 que la purge ne pourra
  pas être construite sans l'une des deux.

---

## Constats mineurs

### DROIT-13 — Deux confirmations qui disent faux, ou trop peu

- **Gravité : mineur.** `retirer` (cahier:1065) : « Ce devis reviendra dans « En
  attente ». » — faux quand la validité est passée (ligne 6 de la règle, cahier:708)
  ou que l'ancienne est remplacée : il va en « Sans suite ». `changerAccepte`
  (cahier:1064) ne dit pas que changer la note ne défait pas un contrat formé
  (1193, LU).
- **À la place.** `retirer` : « Retirer la réponse notée ? Opus classera de nouveau
  ce devis d’après sa validité. » ; `changerAccepte` : « Vous l’aviez noté accepté
  le %. Le noter autrement ? S’il l’a vraiment accepté, le contrat existe : changer
  la note ne le défait pas. » (MESURÉ : aucun mot interdit ; « défait » plutôt
  qu'« annule », qui tomberait sous la racine « annul »).

### DROIT-14 — La règle de vocabulaire de 2c-5, telle que décrite, rougit sur les textes du cahier, ou ne voit pas ce qu'elle vise

- **Gravité : mineur.** MESURÉ (`eprouver-cahier.log`) sur les 101 textes :
  - **règle de 4b : 0 passage** — les textes de 2c-5 sont propres pour elle ;
  - la racine `arriv` de 2c-4, que la permission « le jour où l’accord vous est
    arrivé » suppose dans la règle de 2c-5 (cahier:1176), attrape **OP035
    `futur`** (« n’est pas encore arrivée ») et **`horsDelai`** (« s’il est arrivé
    avant », hors de la phrase permise) ;
  - « annulé » écrit en racine attraperait le bouton « Annuler » de la
    confirmation de « Refaire » ;
  - « c’est un contrat » n'est attrapé par rien (DROIT-6).
- **À la place.** OP035 `futur` : « Cette date est après aujourd’hui : choisissez
  une autre date. Rien n’a été enregistré. » ; `horsDelai` disparaît avec DROIT-1
  (sinon : « … choisissez le jour où vous avez eu son accord. ») ; « annulé » écrit
  en formes exactes (`annulé(e)(s)`), pas en racine ; « c’est un contrat » ajouté.
  MESURÉ : les 16 propositions de cette critique passent les règles de 4b et de
  2c-4 (`eprouver-propositions.log`).

### DROIT-15 — La place de la phrase dans la CGU : deux contrôles de 2c-4, et un voisinage trompeur

- **Gravité : mineur.** Le cahier ne nomme que la comparaison mot pour mot
  (`verifier-legal.mjs:4578`, `:4587`, cahier §6.2). Or 2c-4 exige que sa phrase
  approuvée soit **juste après** « page, et le garde. » (`:4892-4894`, `:4923-4927`)
  **et finisse** la CGU (`:4934-4936`, LU) : insérer avant ou après fait rougir
  l'un des deux — une décision à montrer au propriétaire, qui a approuvé la phrase
  de 2c-4 « à la fin » le 22/12. Après « n’en garde aucune trace », « Vous pouvez
  noter … le jour où vous avez eu son accord » peut se lire comme une trace après
  tout (DÉDUIT). Et « Ce que nous ne collectons pas », « Pourquoi, et sur quelle
  base », « Les clients que vous enregistrez » sont tenus par une empreinte de 2c-4
  (`:4947-4958`, LU) que §7.2 ne mentionne pas.
- **À la place.** Proposer la phrase de 2c-5 entre « page, et le garde. » et
  « Avec « Envoyer à votre client »… », et décider le contrôle d'adjacence de 2c-4
  en le disant ; nommer les trois empreintes dans §7.2.

### DROIT-16 — La purge (§3.5) : trois compléments

- **Gravité : mineur.**
  1. §3.5 renvoie aux « phrases de la lecture 3 §5.1 » (cahier:505), qui disent
     « conserver jusqu’à dix ans » (lecture 3:550, :556) : faux par défaut —
     D. 213-2 compte dix ans **après l'exécution** quand elle n'est pas immédiate
     (LU) ; et refusé par la règle des durées (MESURÉ : `true`). Écrire « plusieurs
     années » (MESURÉ : `false`).
  2. « Jamais accepté » n'est pas « aucun contrat » : un **devis payant**
     (`cout_devis_centimes > 0`, 2b-4) payé par le client est un contrat de service
     à lui seul (DÉDUIT ; MESURÉ : 0 aujourd'hui). La purge doit le savoir (J-C7).
  3. Citer le CEPD 07/2020 §40 et §110 (LU) à l'appui de « la règle doit être
     acceptée » : la durée est un moyen essentiel du responsable, et la seule
     publication d'une modification ne suffit pas — un écran de ré-acceptation, ou
     une notification directe approuvée, est donc NÉCESSAIRE, pas seulement commode.

### DROIT-17 — « Les clients que vous enregistrez » ne nomme pas la réponse notée

- **Gravité : mineur.** La note « accepté le …, par message » est une donnée sur le
  client (sa décision), traitée par Opus comme sous-traitant (art. 28, `legal.js`
  le dit, LU `src/data/legal.js:2580-2650`). Le contrat de l'article 28.3 doit en
  dire « le type de données » (RGPD 28.3, lecture 3 §1.6) ; les deux branches ne
  parlent que « du carnet » et « des devis ». Le cahier dit que cette section ne
  change pas (§6.1).
- **À la place.** Nommer la réponse notée dans la branche du contrat (« … les devis
  qu’il prépare et la réponse qu’il y note… »), en le décidant contre l'empreinte de
  2c-4 (DROIT-15) ; ou le noter pour le jour où le contrat sera publié.

### DROIT-18 — Un devis à la validité dépassée sans réponse : le dire avant que la purge n'existe

- **Gravité : mineur.** Le danger que le cahier nomme (un accord par courriel non
  noté, cahier:341) commence dès 2c-5a : un tel devis part en « Sans suite ». La
  parade 3 de la lecture 3 (§4.2) n'est pas reprise.
- **À la place.** Sur la fiche : « Validité dépassée : il était valable jusqu’au %.
  Si votre client vous avait donné son accord avant, notez-le. » (MESURÉ : aucun mot
  interdit.)

### DROIT-19 — Au juriste : cinq questions de plus, et J-C5 réécrite

- **Gravité : mineur.** À joindre à §6.5 :
  - **J-C15** — un accord arrivé après la fin de validité que l'artisan accepte :
    date de conclusion, forme de son acceptation (DROIT-1) ;
  - **J-C16** — un accord de vive voix hors établissement ou à distance : L. 221-9,
    L. 221-13, la nullité de L. 242-1 (DROIT-8) ;
  - **J-C17** — une nouvelle version qui recopie des lignes « réparation urgente » :
    l'exception de L. 221-28 8° et L. 221-10 4° vaut-elle encore ? (DROIT-10)
  - **J-C18** — relancer par téléphone le client qui a demandé un devis : est-ce une
    « prospection commerciale » au sens de L. 223-1 (vigueur 11/08/2026) ? et pour
    des travaux d'économies d'énergie ? et le courriel (L. 34-5 CPCE, non lu) ?
    (DROIT-9)
  - **J-C19** — une demande de modifications (« à modifier ») met-elle fin à l'offre
    d'origine (1118 al. 3) ? (DROIT-2, DROIT-3)
  - **J-C5**, réécrite : « fait suite au devis n° … » suffit-il, et quand
    « remplace » peut-il s'écrire sans faute (après une demande du client, après la
    fin de validité) ?

---

## Ce que j'ai vérifié et trouvé juste

- **T1, T5, T8, T9, T10, T28** : ranger la réponse hors de `devis.statut` suit le
  droit (deux actes, deux auteurs, 1113) ; deux dates de natures différentes (1121
  pour celle que l'artisan déclare, la base pour la note) ; aucune acceptation
  tacite (1120) ni partielle (1118 al. 3) ; aucun motif de refus (RGPD 5.1.c) ;
  aucune date de fin de rétractation ni de paiement affichée tant que J-V1 et N2
  sont ouverts (L. 221-18, L. 221-10, L. 242-1). LU.
- **Le calcul de la fin de validité** (T7) : « N jours à compter de la date du
  devis » → date + N, ce jour compris ; l'exemple du cahier est juste (MESURÉ :
  10/12/2026 + 30 jours = `2027-01-09`). Seule l'absence de prorogation pose
  question, et seulement si la base refuse (DROIT-1).
- **« Noter accepté ne prouve rien »** (§0, §1.3, `noteAccepte` « d’après vous »,
  « Ce que nous ne collectons pas ») : conforme à 1363 et aux mots de la
  lecture 3 ; la négation est juste, c'est la phrase positive qui va trop loin
  (DROIT-4).
- **T25** (pas de « Refaire » sur un devis noté accepté) : conforme à 1193 ; seul
  le texte d'OP036 est à reprendre (DROIT-6).
- **Q4 = A** (supprimer un devis accepté reste permis, avec un avertissement) :
  l'obligation de conserver pèse sur « le contractant professionnel » (L. 213-1,
  LU) ; supprimer est l'instruction du responsable (RGPD 28.3.a, LU) ; Opus ne peut
  pas tenir dix ans après l'exécution (D. 213-2, L. 123-22, LU). Seuls les textes
  de l'avertissement sont à reprendre (DROIT-6, DROIT-7).
- **Q6 = A** (reporter la purge) : la raison est juste et se renforce — la durée de
  conservation est un « moyen essentiel » du responsable (CEPD 07/2020 §40, LU) et
  une modification des conditions doit être notifiée directement et approuvée
  (§110, LU) ; rien à purger (MESURÉ : 0 devis `remis`, 0 bloc figé) ; aucun
  mécanisme (MESURÉ : ni `pg_cron` ni `pg_net`) ; « Combien de temps » reste vrai
  sans durée (la règle `verifier-legal.mjs:1544`, jouée).
- **Aucune durée** près du mot « devis » dans les textes du cahier : MESURÉ (la
  règle `DUREE` ne rougit pas sur « plusieurs années ») ; aucun « dix ans ».
- **Les phrases de « Ce que nous collectons », « Pourquoi », « Ce que nous ne
  collectons pas », « Combien de temps » et l'aide de la retenue des mots** :
  aucune ne dit « envoyé », « reçu », « parvenu » d'Opus (T31 tient) ; la règle de
  4b ne rougit sur aucun des 101 textes (MESURÉ).
- **T32 sur le fond** : supprimer dans Opus n'est pas une rétractation de l'offre,
  et ne retire rien au client (1116) — seule la condition « s'il l'a déjà »
  manque (DROIT-11).
- **T33** (ne pas ranger la copie de l'accord du client en 2c-5) : défendable ; le
  texte doit seulement dire que c'est elle qu'il faut garder (DROIT-7).
- **La liste « au juriste »** J-C1 à J-C12 reprend fidèlement la lecture 3 ;
  J-C13 et J-C14 en sortent à raison (aucune page en ligne, T28).
