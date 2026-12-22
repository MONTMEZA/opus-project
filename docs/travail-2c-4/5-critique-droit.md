# 2c-4 — Critique adverse du cahier v1 : DROIT et TEXTES

Faite le 22/12/2026 sur `52e4ee9`, contre `/tmp/claude-0/s/356276643999/scratchpad/2c-4/4-cahier-v1.md`
(cité « cahier:ligne ») et la lecture « droit » (`3-lecture-droit.md`). Rien n'a été
écrit dans le dépôt ni sur la vraie base (aucune lecture de la vraie base n'a été
nécessaire). Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande et résultat),
**DÉDUIT**. Les articles absents du dépôt sont lus dans les clones Tricoteuses de la
lecture « droit » (`…/2c-4/sources/`), jamais comparés à Légifrance (403).

Ce qui est juste n'est pas rapporté. Les mesures et leurs scripts :
`/tmp/claude-0/s/356276643999/scratchpad/2c-4/critique-droit/` —
`eprouver-cahier.mjs` (les 53 textes du cahier, recopiés mot pour mot, contre la règle
de 4b et la règle 2c-4 du §8.3), `eprouver-corrections.mjs` (les textes corrigés
proposés ici), `regle-proposee.mjs` (une règle plus stricte), `verifier-pieces-clone.log`.

## En bref

- **1 grave** : `feuilleOuverte` affirme « La feuille de partage est ouverte » dans le
  seul cas où, d'après le cahier lui-même, elle est lue — quand elle ne s'est pas
  ouverte.
- **13 moyens**, dont quatre qui feraient rougir les contrôles du plan ou tromperaient
  sans rien casser : un texte du cahier viole sa propre règle de vocabulaire (MESURÉ) ;
  cette règle laisse passer 8 affirmations fausses sur 10 (MESURÉ) ;
  `verifier-pieces` refuse les textes de la décennale tels qu'écrits (MESURÉ, code 1) ;
  quatre textes font d'Opus celui qui envoie, contre la décision du 25/11.
- Côté droit : « c'est une infraction (L. 243-2) » n'a aucune source ; Q5 = A fait
  partir une attestation d'un autre assureur que celui que la page imprime (R. 111-2) ;
  la phrase de « À qui vos données sont transmises », posée « après Anthropic », se
  retrouverait sous « Ces transferts … reposent sur les clauses contractuelles types » ;
  la charge de la preuve (L. 221-7) n'est dite nulle part à l'artisan alors qu'Opus ne
  garde rien ; les copies envoyées échappent à trois promesses opposables (« partent
  entièrement avec votre compte », « seule la suppression … les efface », « Il partira
  en entier »).
- La conduite pendant l'essai : la raison donnée pour Q1 = A est fausse face à C, et le
  cahier ne sait pas quelle application a le frère.
- **13 mineurs**.

---

## Constat grave

### DROIT-G1 — « La feuille de partage est ouverte » quand elle ne l'est pas

- **Constat.** Le cahier dit `feuilleOuverte` « lisible seulement si la feuille ne s'est
  pas présentée » (LU cahier:599). Le texte commence par « La feuille de partage est
  ouverte. » (LU cahier:656). Dans le cas même où l'artisan le lit — la promesse native
  qui ne rend jamais la main, une présentation refusée (cahier:109, :1262-1267) —, sa
  première phrase est fausse. C'est un affichage faux par construction, rare, mais le
  seul cas que ce texte sert.
- **Preuve.** LU cahier:599 et cahier:656 (contradiction interne au cahier).
- **Correction.** « Opus a demandé à votre iPhone d’ouvrir la feuille de partage. Si
  elle n’apparaît pas, revenez au devis, puis réessayez. » — vraie dans les deux cas
  (feuille présentée par-dessus, ou jamais présentée). MESURÉ : 119 caractères, aucun
  mot interdit (règle 4b ni règle 2c-4), `node eprouver-corrections.mjs`.

---

## Constats moyens

### DROIT-M1 — Quatre textes font d'Opus celui qui envoie

- **Constat.** La décision du 25/11 : « le devis part de l'adresse ou du numéro de
  l'ARTISAN, jamais d'Opus » (LU cahier:84) ; la CGU proposée : « Opus ne l’envoie pas
  lui-même » (LU cahier:1187). Or :
  - `surIphone` « Il s’envoie à votre client **depuis Opus** sur iPhone. » (cahier:634) ;
  - `listeVide` « Un devis validé **s’envoie** à votre client depuis sa fiche » (cahier:709) ;
  - `demonstration` « aucun devis ne **s’envoie** » (cahier:635) ;
  - `moduleAbsent` « Cette version d’**Opus ne sait pas encore envoyer** un devis »
    (cahier:636).
  Le réfléchi « s’envoie » et « Opus … envoyer » disent un envoi fait par
  l'application. La lecture « droit » avait proposé « Pour envoyer ce devis à votre
  client, ouvrez-le dans Opus sur votre iPhone. » (E18) ; le cahier l'a remplacée par la
  forme fautive. La règle du §8.3 ne voit pas ces formes (DROIT-M3).
- **Preuve.** LU cahier:84, :634-636, :709, :1187. MESURÉ : « Le devis s’envoie depuis
  Opus. » passe la règle 2c-4 du cahier (`node eprouver-cahier.mjs`, contre-épreuve 6).
- **Correction.** `surIphone` : « Pour l’envoyer à votre client, ouvrez ce devis dans
  Opus sur votre iPhone. » ; `listeVide` : « Vos devis restent ici, en brouillon ou
  validés. Sur iPhone, la fiche d’un devis validé vous permet de l’envoyer à votre
  client, par l’application de votre choix. » ; `demonstration` : « En démonstration,
  l’envoi d’un devis n’est pas possible. » ; `moduleAbsent` : « Cette version d’Opus ne
  sait pas encore préparer l’envoi d’un devis : mettez Opus à jour. » MESURÉ : aucun
  mot interdit par la règle 2c-4 (les deux derniers portent le nom « envoi », que la
  règle 4b refuse : ils doivent rester dans `TEXTES_DE_L_ENVOI`, jamais dans
  `TEXTES_DE_LA_VALIDATION`).

### DROIT-M2 — Un texte du cahier viole sa propre règle ; le « MESURÉ 42 textes » parle d'autres textes

- **Constat.** `refusPieceSansFichier` : « … il ne peut pas être **envoyé** tel quel. »
  (cahier:669). « envoyé » est interdit par la règle 2c-4 (elle garde celui de 4b,
  cahier:1222) et par la garantie 10 (« Opus ne dit jamais « envoyé » », cahier:812).
  Le cahier écrit « MESURÉ par la lecture « droit » : 42 textes proposés, aucun mot
  interdit » (cahier:1229) — mais ces 42 textes ne sont pas ceux du cahier (`surIphone`,
  `demonstration`, `refusPieceSansFichier`, `refusPieceIncomplete`,
  `refusPieceIncontrolable`, la phrase des cookies… sont nouveaux ou changés). « tel
  quel » promet en plus une correction impossible : un devis validé ne se modifie plus.
- **Preuve.** MESURÉ : `node eprouver-cahier.mjs` → « refusPieceSansFichier — règle
  4b : envoyé ; règle 2c-4 : envoyé » (53 textes jugés).
- **Correction.** « Ce devis cite « % », mais aucun fichier ne lui est rattaché : Opus
  n’ouvre pas la feuille de partage. » ; et remplacer, au §8.3, l'étiquette MESURÉ par
  une mesure faite sur la liste fermée `TEXTES_2C4` du cahier v2, telle qu'elle partira.

### DROIT-M3 — La règle du §8.3 laisse passer 8 affirmations fausses sur 10

- **Constat.** La garantie 10 promet qu'Opus ne dit jamais « envoyé », « reçu »,
  « remis », « joint », « annexé », « livré » (cahier:812-813), et la règle du §8.3 en
  est la seule garde mécanique. Elle exige « bien » pour une réception (« est bien
  arrivé ») parce qu'elle ne sait pas distinguer « s’il est arrivé » d'« il est
  arrivé » ; elle ne voit ni « transmis », ni « recevra », ni « parti », ni « réussi »,
  ni un pronom entre « Opus » et le verbe, ni le réfléchi « s’envoie ».
- **Preuve.** MESURÉ (`node eprouver-cahier.mjs`) : PASSENT « Le devis est arrivé chez
  votre client. », « Votre client recevra le devis. », « Devis transmis à votre
  client. », « Opus a transmis le devis à votre client. », « Opus vous l’envoie tout de
  suite. », « Le devis s’envoie depuis Opus. », « Envoi réussi : votre client a le
  devis. », « Le devis est parti chez votre client. » ; seules « Opus a envoyé le
  devis. » et « Votre client l’a reçu. » sont refusées.
- **Correction.** Puisque la liste `TEXTES_2C4` est FERMÉE, une règle par racines et
  phrases permises : toute phrase qui porte `arriv…`, `reçu…`, `recevr…`,
  `réception…`, `transmis…`, `parti(e)(s)`, `réussi…`, `envoyé…`, `(ci-)joint(e)(s)`,
  `annexé(e)(s)`, `(dé)livré(e)(s)`, `s’envoie`, ou « Opus » suivi à 20 caractères
  près de `envoie|enverra|envoyer|a envoyé|transmet|a transmis|achemine`, doit être une
  phrase PERMISE écrite en toutes lettres dans le contrôle (une décision visible dans
  son diff). MESURÉ (`node regle-proposee.mjs`) : elle refuse les 10 contre-épreuves, et
  sur la table du cahier elle demande 10 phrases permises (toutes négatives : « rien
  n’est parti », « s’il est arrivé ») et refuse les 3 fautives (`surIphone`,
  `demonstration`, `refusPieceSansFichier`). Les dix contre-épreuves entrent dans le
  contrôle.

### DROIT-M4 — `verifier-pieces` refuse les textes de la décennale tels qu'écrits

- **Constat.** `ligneDecennale` « L’attestation d’assurance décennale de l’entreprise
  (%, %) », `ligneDecennaleEnCours` « L’attestation d’assurance décennale en cours
  (%, %) » (cahier:645-646) et les pièces du message « l’attestation d’assurance
  décennale de l’entreprise », « … en cours » (cahier:690-691) seraient écrits en dur
  dans `src/lib/envoi-devis.js`. Or `verifier-pieces` refuse toute chaîne de `src/`
  (hors `legal.js`, `pieces-justificatives.js`, `catalogue-metiers.js`, `demo.js`) qui
  porte « ssurance décennale » : la seule porte du nom est `DECENNALE.nom` /
  `NATURES_ASSURANCE` (LU `src/data/mentions-devis.js:253-259`, commentaire ;
  `scripts/verifier-pieces.mjs:140-163`). Le §6 du cahier ne nomme pas ce contrôle. La
  correction proposée ici pour Q5 (DROIT-M8) tomberait dans le même piège.
- **Preuve.** MESURÉ dans un clone (`git clone` sous `/dev/shm`, retiré depuis), avec un
  `src/lib/envoi-devis.js` qui porte ces trois textes : `node scripts/verifier-pieces.mjs`
  → code 1, « ✘ aucun « extrait Kbis » ni « assurance décennale » écrit à la main —
  src/lib/envoi-devis.js » (`critique-droit/verifier-pieces-clone.log`).
- **Correction.** Écrire ces textes avec une place, `{assuranceDecennale}`, remplie par
  `DECENNALE.nom` (comme `LIGNE_DECENNALE`, LU `src/lib/document-devis.js:241`) ;
  ajouter `verifier-pieces` à la liste du §6 ; et un sabotage « le nom écrit en dur »
  au banc du §7.

### DROIT-M5 — « Opus est en essai » deviendra faux sur un devis validé pendant l'essai

- **Constat.** La garantie 16 fait suivre l'avertissement au BLOC, jamais à `STATUT`
  (cahier:829-830), et c'est juste (le statut est figé). Mais le texte `essai` dit
  « **Opus est en essai** : chaque page de ce devis porte … » (cahier:641) — la phrase de
  la CONFIRMATION de 4b, juste au moment de valider (`confirmationEssai`, LU
  `src/lib/devis.js:9124`), et non celle de la FICHE, faite pour un bloc
  (`ficheEssai` : « Il a été validé pendant l’essai d’Opus », LU `src/lib/devis.js:9090`).
  Le jour où `STATUT` quitte `'essai'`, un devis validé pendant l'essai affichera
  encore « Opus est en essai » : un affichage faux annoncé.
- **Preuve.** LU cahier:641, :829-830 ; `src/lib/devis.js:9090`, `:9124`.
- **Correction.** « Ce devis a été validé pendant l’essai d’Opus : chaque page porte
  « Document d’essai — sans valeur ». Ne l’envoyez pas à un vrai client : pour essayer,
  envoyez-le à vous-même. » MESURÉ : aucun mot interdit.

### DROIT-M6 — La conduite pendant l'essai : la raison de Q1 = A est fausse, et le frère n'est pas situé

- **Constat.** « Pourquoi A : sans elle, l'envoi ne peut pas être essayé sur votre
  iPhone » (cahier:159-160) est faux face à l'option C, « Seulement dans Opus Dev »
  (cahier:157) : le seul Opus installé chez le propriétaire EST Opus Dev (aucune preview
  construite, LU CLAUDE.md:9402, :13940), donc A et C reviennent au même aujourd'hui. La
  différence est dans l'avenir : avec A, la première « preview » (ou l'App Store)
  portera le bouton pour TOUT compte tant que `STATUT` vaut `'essai'`, celui du frère
  compris — une vraie entreprise dont CLAUDE.md exige que le premier vrai devis attende
  `STATUT` hors essai et le contrat de sous-traitance (« À régler AVANT la remise », LU
  CLAUDE.md:957-967). Le cahier traite le frère par une phrase au propriétaire
  (cahier:70-73, :128-132) sans savoir quelle application il a : le profil ad hoc
  d'Opus Dev ne porte que l'iPhone du propriétaire (LU CLAUDE.md:14030), et CLAUDE.md
  parle d'Opus « fermé sur son iPhone et sur celui de son frère » (LU :16367, :16784)
  sans dire laquelle. NON ÉTABLI.
- **Preuve.** LU cahier:152-161, :70-73 ; CLAUDE.md:957-967, :9402, :13940, :14030,
  :16367.
- **Correction.** (a) Réécrire « Pourquoi A » sans le fait faux, et dire au propriétaire
  qu'aujourd'hui A et C sont identiques ; (b) recommander C, ou A limitée à
  `__DEV__` tant que le BLOC dit `essai` — une garde qui ne coûte rien et protège toute
  construction future ; (c) poser la question au propriétaire : quelle application, et
  quel compte, le frère a-t-il sur son iPhone ?

### DROIT-M7 — « Sans l'attestation décennale, c'est une infraction (L. 243-2) » : aucune source

- **Constat.** Q4 donne pour raison « sans l'attestation décennale, c'est une infraction
  (L. 243-2) » (cahier:190-192, reprise de la lecture « droit », P7). L. 243-2 pose
  l'obligation (« jointes aux devis ») sans sanction ; L. 243-3 punit « quiconque
  contrevient aux dispositions des articles L. 241-1 à L. 242-1 » — l'obligation de
  s'ASSURER, pas celle de joindre l'attestation. Une qualification par une autre voie
  (pratique commerciale trompeuse, manquement d'information) n'est pas établie. Et
  « le contrat est nul » (L. 242-51 II) ne vaut que pour un contrat « conclu avec un
  consommateur », et L. 224-114 II « le cas échéant » (un label requis pour une aide).
- **Preuve.** LU `scripts/donnees/mentions-sources.json` (`assur_L243_2`, aucune
  sanction) ; LU (Tricoteuses) `assur/…/article_l243-3.md` et
  `conso/…/sous-section_18/article_l242-51.md` ; MESURÉ : `grep -rl "L\. *243-2"` dans
  les clones du code de la consommation et du code civil → 0 fichier.
- **Correction.** « Pourquoi A : sans le justificatif du label, le contrat conclu avec
  un particulier est nul (L. 242-51 II) ; l'attestation décennale est une obligation
  (L. 243-2) — sa sanction éventuelle est une question au juriste. » Garder la réponse
  A. Ne pas recopier « infraction » dans un texte d'écran.

### DROIT-M8 — Q5 = A fait partir une attestation d'un autre assureur que celui que la page imprime

- **Constat.** La page figée imprime, pour chaque assurance du bloc, « … — {assureur},
  {coordonnées}. Couverture : … . Contrat n° … » (LU `src/lib/emetteur.js:1843-1846`),
  la mention de R. 111-2 (« les coordonnées de l'assureur … ainsi que la couverture
  géographique », LU `scripts/donnees/mentions-obligatoires.mjs:388-391`). Q5 = A joint
  « votre attestation en cours » lue AUJOURD'HUI dans « Mon entreprise »
  (`attestationsEnCours`, cahier:404-409), sans comparer son assureur ni son contrat à
  ceux du bloc. Si l'artisan a changé d'assureur, le client reçoit un devis qui nomme
  l'assureur X et une attestation de l'assureur Y : deux documents contradictoires, dont
  l'un est une mention obligatoire devenue fausse. Les options de Q5 n'offrent pas
  « refaire le devis ». Et « votre client doit recevoir celle qui sera valable quand le
  chantier s'ouvrira » (cahier:203-204) affirme une obligation que J-E3 laisse au
  juriste, et qu'Opus ne peut pas tenir (il ne connaît pas la date d'ouverture).
- **Preuve.** LU `src/lib/emetteur.js:1843-1846` ; `mentions-obligatoires.mjs:388-391` ;
  cahier:194-204, :404-409.
- **Correction.** N'ajouter l'attestation en cours que si son assureur ET son numéro de
  contrat égalent ceux d'une décennale du bloc ; sinon refuser : « Votre
  {assuranceDecennale} a changé depuis la validation de ce devis : sa page nomme encore
  l’ancienne. Faites un nouveau devis. » (la place par `DECENNALE.nom`, DROIT-M4) ;
  ajouter cette option à Q5 ; écrire « il vaut mieux qu'il reçoive aussi celle qui vaut
  aujourd'hui (question au juriste, J-E3) » au lieu de « doit recevoir ».

### DROIT-M9 — La phrase « À qui vos données sont transmises », posée « après Anthropic », tombe sous les clauses contractuelles types

- **Constat.** La section se termine par « … Rien de tout cela n’est utilisé pour
  entraîner de modèle. Ces transferts hors Union européenne reposent sur les clauses
  contractuelles types de la Commission européenne. » (LU `src/data/legal.js:2579-2582`).
  La lecture « droit » plaçait la phrase nouvelle « après Anthropic, **avant** « Rien de
  tout cela… » » ; le cahier dit « après Anthropic » (cahier:1189). Posée là, « Ces
  transferts hors Union européenne reposent sur les clauses contractuelles types »
  couvrirait aussi ce que l'artisan confie à sa messagerie (souvent hors Union) : un
  texte opposable qui affirme des garanties qu'Opus n'a pas (J-E9).
- **Preuve.** LU `src/data/legal.js:2579-2582` ; `3-lecture-droit.md` §2.3 ;
  cahier:1189-1192.
- **Correction.** Placer la phrase APRÈS « … de la Commission européenne. », et dire que
  ces applications ne sont pas des prestataires d'Opus : « … et c’est l’application que
  vous choisissez qui l’achemine, selon ses propres conditions — ce n’est pas un
  prestataire d’Opus. » (MESURÉ : aucun mot interdit). Un contrôle de §E.2 exige qu'elle
  vienne après la phrase des clauses.

### DROIT-M10 — Les copies envoyées échappent à trois promesses opposables

- **Constat.** Restent vrais à la lettre pour Opus, faux pour une copie partie :
  - « vous pouvez les exporter et les supprimer à tout moment ; et ils partent
    entièrement avec votre compte » (LU `src/data/legal.js:2512-2514`, sous « Ce qui est
    déjà garanti par la base de données ») ;
  - `CE_QUI_RESTE_D_UN_CLIENT` : « Pour effacer les données de ce client, supprimez
    aussi ses devis » et « seule la suppression du devis, ou du compte, les efface »
    (LU `legal.js:1820-1828`), et la branche du contrat (`:1866`) ;
  - `suppressionCorps` : « Il partira en entier, avec son document. » (LU
    `src/lib/devis.js:9103`) — « partira » qui, en 2c-4, devient aussi le verbe de
    l'envoi (« Ce qui partira : », « rien n’est parti », cahier:643, :663-673).
  La phrase ajoutée par le cahier (cahier:1193-1197) dit qui envoie, pas que la copie
  partie ne s'efface plus par Opus ; elle est posée juste après le paragraphe « garanti
  par la base », dont elle ne relève pas (le commentaire de `legal.js:2483-2489` exige
  ce découpage pour les sous-traitants). `suppressionCorps` n'est pas dans la liste du
  §4.7.
- **Preuve.** LU `legal.js:1820-1828`, `:1866`, `:2507-2514` ; `devis.js:9103` ;
  cahier:709-710, :1193-1197.
- **Correction.** « Les clients que vous enregistrez », dans un paragraphe à part, après
  les garanties : « Le document d’un devis validé porte le nom de votre client, et son
  adresse si sa fiche en a une : quand vous le lui envoyez, c’est vous qui le faites,
  par l’application de votre téléphone que vous choisissez ; Opus ne l’envoie à
  personne. Une fois parti, il n’est plus seulement dans Opus : supprimer ce devis, ou
  votre compte, ne l’efface ni chez votre client, ni dans l’application qui l’a
  acheminé. » (et sa forme à la 3e personne) ; la même réserve à la fin de
  `CE_QUI_RESTE_D_UN_CLIENT` ; `suppressionCorps` : « Il sera supprimé d’Opus en entier,
  avec son document. Vous ne pourrez plus prouver ce que vous aviez validé. S’il est
  déjà parti chez votre client, sa copie y reste. Son numéro (%) ne sera redonné à aucun
  autre devis de ce compte. » — ajoutée au §4.7 avec sa copie (`suppressionCorps` est
  une clé « de 4a », LU `scripts/verifier-legal.mjs:4658`). MESURÉ : aucun mot interdit.

### DROIT-M11 — La charge de la preuve (L. 221-7) n'est dite nulle part à l'artisan

- **Constat.** « La charge de la preuve du respect des obligations d'information … pèse
  sur le professionnel » (L. 221-7, LU Tricoteuses). Opus ne garde rien (Q2 = A,
  cahier:163-171), et la seule invitation à garder une preuve est adressée au
  propriétaire dans la question Q3 (« gardez plutôt le message où il vous l'a dit »,
  cahier:181-182), jamais à l'artisan : ni `accord`, ni `termine`, ni la CGU proposée ne
  le disent (cahier:642, :657, :1185-1188).
- **Preuve.** LU (Tricoteuses) `conso/…/section_2/article_l221-7.md` ; cahier:181-182,
  :642, :657, :1185-1188.
- **Correction.** `termine` : « Le partage s’est fait. Opus ne sait pas si le devis est
  arrivé chez votre client, et n’en garde aucune trace : gardez une copie de votre
  message. » ; `accord` : voir DROIT-m1 (« gardez le message où il vous l’a dit ») ; CGU :
  « … c’est vous qui transmettez, sous votre responsabilité, … ; Opus ne l’envoie pas
  lui-même, ne sait pas s’il est arrivé, et n’en garde aucune trace. » (279 caractères ;
  MESURÉ : aucun mot interdit par la règle 4b, qui juge toujours le bloc entier de la
  CGU, LU `verifier-legal.mjs:4685`).

### DROIT-M12 — `documentAbsent`, réutilisé dans le volet, renvoie à un bouton absent

- **Constat.** Le volet réutilise `documentAbsent` : « … touchez « Ranger le document ». »
  (cahier:665 ; LU `devis.js:9175`), et « Rouvrir » aussi sur une 404 (cahier:565). Mais
  la fiche ne montre « Ranger le document » que si SON état relu vaut `a_ranger` (LU
  `src/screens/FicheDevisValide.js:122-170`) : elle a été ouverte en `range`, et le
  cahier ne la fait pas relire après le refus (cahier:598, retour « Revenir au devis »).
  Le texte ordonne un geste que l'écran n'offre pas.
- **Preuve.** LU `FicheDevisValide.js:122-170` (lecture à l'ouverture et à
  « Réessayer » seulement) ; cahier:565, :598, :665.
- **Correction.** Sur la raison `absent` (envoi ou « Rouvrir »), relancer la lecture de
  la fiche (`relire`) avant de rendre la main ; dans le volet, un texte qui ne nomme pas
  de bouton : « Le document de ce devis n’est plus dans votre espace privé : rien n’est
  parti. Revenez au devis pour le ranger de nouveau. » (MESURÉ : aucun mot interdit).

### DROIT-M13 — L'étape 10 de l'essai sur la vraie base ne peut pas se faire telle qu'écrite

- **Constat.** « une décennale du devis passée à une date d'hier (éditeur SQL, sur la
  fiche jetable de A) » (cahier:1039-1042). La date que lit `piecesADonner` est celle du
  BLOC figé ; modifier `emetteur_assurances` n'y change rien, et modifier le bloc est
  refusé (« Le bloc figé d’un devis validé ne se modifie plus. », OP003). Avant la
  validation, une décennale échue fait refuser la validation (rang 11). L'essai ne
  mesurerait donc pas ce qu'il annonce, et il écrirait sur la vraie base par l'éditeur
  SQL sans effet.
- **Preuve.** LU `supabase/schema.sql:19686-19687` ; cahier:1039-1042, :404-409.
- **Correction.** Valider avec une attestation dont la fin vaut le jour même, et jouer
  l'étape le lendemain ; ou la garder sous `node` (faux outils), en le disant ; aucune
  écriture à l'éditeur SQL pour elle.

---

## Constats mineurs

| id | constat | preuve | correction |
|---|---|---|---|
| DROIT-m1 | `accord` dit plus que la loi : « seulement si » sans réserve, alors que L. 221-8 ne vaut que hors établissement et pour un consommateur (étendu par L. 221-3), pas en établissement ni à distance (L. 221-11 : « tout moyen adapté »), ni pour une association ; il cite L. 221-9 (l'exemplaire du contrat CONCLU, que 2c-4 ne fait pas) ; il cite C. civ. 1126, qui ne se limite pas au consommateur, alors que la garantie 17 retire la phrase pour « pour son entreprise » et le neuf au seul motif de L. 221-8 ; il ne nomme que l'e-mail et le message. La règle du projet : « un choix d'Opus se dit comme un choix » | LU cahier:642, :831-834 ; LU Tricoteuses L. 221-8, L. 221-11, C. civ. 1126 ; `mentions-sources.json` `conso_L221_3`, `conso_L221_9` ; CLAUDE.md:7662-7663 | « Par prudence : autrement que sur papier — par e-mail, par message… —, seulement si votre client a accepté de le recevoir ainsi ; gardez le message où il vous l’a dit. Sinon, remettez-le-lui sur papier. » (201 car., MESURÉ sans mot interdit) ; retirer L. 221-9 de la colonne source ; trancher 1126 (garder la phrase pour tous, ou retirer 1126) |
| DROIT-m2 | `termine` : « passé à l’application que vous avez choisie » — « Copier » (le presse-papiers) et « Imprimer » rendent aussi `success: true` (cahier:43-44), sans être une application | LU cahier:43-44, :657 | « Le partage s’est fait. … » (DROIT-M11) |
| DROIT-m3 | « Ce que nous ne collectons pas » : « Opus ne voit ni le destinataire ni le message » — avec Q6 = A, Opus RÉDIGE le message proposé, et l'activité choisie lui revient (`issueDuPartage` rend `activite`) | LU cahier:443-444, :1214-1215 | « Quand vous envoyez un devis, Opus ne sait pas à qui, ne voit pas le message tel que vous l’envoyez, et ne garde pas l’application choisie. » (MESURÉ sans mot interdit) |
| DROIT-m4 | La phrase ajoutée à `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` : « un devis qui la nomme, son justificatif part avec lui » — un devis nomme aussi un sous-traitant qui « ne détient pas » de label, et alors rien ne part | LU cahier:362-365, :1202-1204 ; `src/data/mentions-devis.js:221` (`energieSousTraitantNeDetientPas`) | « Quand vous envoyez à votre client un devis qui dit que cette entreprise détient un label, son justificatif part avec lui. » (MESURÉ sans mot interdit) |
| DROIT-m5 | « porte le nom et l’adresse de votre client » — l'adresse est facultative : seule l'absence du NOM pose un marqueur | LU `src/lib/document-devis.js:688-691` ; cahier:1194-1195, :1199-1200 | « porte le nom de votre client, et son adresse si sa fiche en a une » (DROIT-M10) |
| DROIT-m6 | Deux sections manquent au §8.1 : « Vos documents professionnels » (« lisible par vous et par l’administration d’Opus seulement … servent à accompagner vos devis ») et « Ce que les autres voient de vous » (« les documents de vos devis validés … sont rangés dans des espaces privés »), dont le fragment est jugé par la règle de 4b | LU `legal.js:2279-2307`, `:2190` ; `verifier-legal.mjs:4715-4718` | ajouter à chacune : « Ceux qu’un devis cite partent avec lui quand vous l’envoyez à votre client. » APRÈS le fragment figé (sans le nom « envoi », que la règle 4b refuse), et les nommer au §8.1 |
| DROIT-m7 | Bâtiment neuf : la phrase de l'accord disparaît (L. 221-2 12°), et le volet ne dit plus rien, alors que le code de la construction est PLUS exigeant pour l'acte signé (« notifié … par lettre recommandée avec demande d'avis de réception », L. 271-1) | LU `mentions-sources.json` `cch_L271_1` ; cahier:597, :831-834 | une ligne pour le neuf, renvoyant à l'avis de 2c-2 déjà relu, ou à J-D8 ; jamais rien d'affirmatif sans le juriste |
| DROIT-m8 | Données des essais : la sonde nomme deux fichiers INVENTÉS « Devis DEV-2026-0001 (essai).pdf » et « … Attestation decennale.png » (le logo de démonstration) — DEV-2026-0001 est un vrai numéro de son compte, « pris pour toujours », et une fausse attestation décennale peut partir par un appui de travers sur une suggestion de contact de la feuille (DÉDUIT) ; §6.10 ne dit pas que le SIRET du sous-traitant est fictif et cherché absent de Sirene, ni que l'attestation et le certificat sont inventés ; §6.11.2 ne dit pas que la validation prendra DEV-2026-0002 | LU cahier:726-730, :1010-1016, :1074 ; CLAUDE.md:18717 ; la règle « on n'utilise JAMAIS le SIRET d'une vraie entreprise » (CLAUDE.md:945-946) | noms de la sonde : « Essai du partage Opus — fichier inventé 1.pdf », « … 2.png » ; §6.10 : SIRET fictif cherché absent de Sirene, pièces inventées ; §6.11.2 : dire au propriétaire le numéro qui sera pris |
| DROIT-m9 | `refusPieceAbsente` emboîte les guillemets (« « Le justificatif du label « … » » ») et ne dit pas quoi faire, alors que les pièces d'un devis validé ne changent plus | LU cahier:666, :677-679 | « Une pièce que cite ce devis n’est pas dans votre espace privé : %. Rien n’est parti : sans elle, Opus n’ouvre pas la feuille de partage. » ; dire la suite (un nouveau devis), à décider avec le propriétaire |
| DROIT-m10 | Garantie 11, « Rien ne reste sur le téléphone au-delà de la fiche », promet plus que le code : Opus fermé de force pendant le volet laisse le dossier jusqu'à la prochaine fiche, au prochain envoi ou à la déconnexion — ce que la phrase des cookies dit, elle (« au plus tard à votre déconnexion ») | LU cahier:814-817, :1205-1209 | aligner la garantie sur la phrase des cookies |
| DROIT-m11 | Le « à vérifier » du §6.5 a sa réponse : `listeVide` et `ficheFige` sont des clés « de 4a » (`CLES_4A`), absentes de `TEXTES_4B` ; en revanche le bloc ENTIER de la CGU « Vos devis » est dans `TEXTES_4B` : la phrase ajoutée doit rester sans le nom « envoi » | LU `verifier-legal.mjs:4654-4656`, `:4682-4686` ; MESURÉ : la phrase du cahier et sa correction passent la règle 4b | écrire la réponse au §6.5, et la contrainte sur la CGU au §8.2 |
| DROIT-m12 | L. 224-114 II : le justificatif est fourni « **avant la signature** du contrat » et « annexé au contrat » — rien à l'écran ne le rappelle (un artisan qui fait signer sur papier chez le client, puis envoie, est hors délai) | LU `mentions-sources.json` `conso_L224_114` | une ligne dans le volet quand la page porte un label : « Ces justificatifs doivent parvenir à votre client avant qu’il signe. » (à relire par le juriste) |
| DROIT-m13 | La CGU « Bloquer quelqu’un » dit que le blocage « arrête tout ce qui est nouveau entre vous » ; T14 laisse « Envoyer à votre client » actif sur un devis lié à la demande d'une personne qui a bloqué l'artisan après la validation | LU CGU « Bloquer quelqu’un » (`legal.js`, section `Bloquer quelqu’un`) ; cahier:119 | dire dans la CGU que l'envoi passe hors d'Opus, ou taire le bouton par `est_masque()` (une politesse, SEC-4) — à trancher |

---

## Ce qui n'a pas été fait

- Aucune phrase n'a été comparée à Légifrance ; les articles hors dépôt viennent des
  clones Tricoteuses (« Il peut contenir des erreurs »).
- La règle plus stricte (DROIT-M3) n'a été jouée que sur la table §4.5.3 et dix
  contre-épreuves, pas sur les textes de `legal.js`.
- La vraie base n'a pas été lue : aucun constat n'en dépend.
- La question du frère (DROIT-M6) reste NON ÉTABLIE : elle se pose au propriétaire.
