# Cahier de l'étape 2c-4 — donner le devis au client (v1)

> **Cahier v1, écrit le 22/12/2026** sur `52e4ee9` (branche
> `claude/vibrant-heisenberg-gfibrv`), à partir de trois lectures faites le
> même jour, sans rien changer au dépôt ni à la vraie base :
>
> - la lecture « module » : `/tmp/claude-0/s/356276643999/scratchpad/2c-4/1-lecture-module.md`
>   (mesures dans `…/2c-4/mesures-module/`) ;
> - la lecture « code » : `/tmp/claude-0/s/356276643999/scratchpad/2c-4/2-lecture-code.md`
>   (prototypes dans `…/2c-4/lecture-code/`) ;
> - la lecture « droit » : `/tmp/claude-0/s/356276643999/scratchpad/2c-4/3-lecture-droit.md`
>   (règle de vocabulaire éprouvée dans `…/2c-4/mesures-droit/`).
>
> Ce cahier a revérifié dans le code les points qui décident (la fiche, les
> textes, les enveloppes, la déconnexion, la place du formulaire, le
> contrôleur qui présente la feuille iOS, les permissions du stockage). Il
> sera critiqué, puis réécrit (v2) avant toute ligne de code.
>
> Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande, script ou
> relevé nommé), **DÉDUIT** (raisonnement, à vérifier quand c'est dit).
> Règle de méthode : **« Accélérer »** (décision du 08/11/2026) — une seule
> relecture adverse pour l'étape ; seul un défaut qui perd des données,
> affiche un fait faux ou touche à la sécurité relance un tour.

---

## 0. En une page

**Ce que l'artisan pourra faire.** Sur son iPhone, depuis la fiche d'un devis
validé dont le document est RANGÉ, il touchera **« Envoyer à votre client »**.
Opus télécharge alors sur le téléphone, sous des noms lisibles, le PDF rangé
du devis et les pièces que sa page dit « à joindre » ou « à annexer »
(l'attestation décennale, le justificatif du label de l'entreprise, ceux des
sous-traitants), compare chaque fichier téléchargé à ce qui est rangé, puis
montre ce qui partira. Un second appui, **« Ouvrir la feuille de partage »**,
ouvre la feuille de partage d'iOS avec tous ces fichiers d'un coup : c'est
l'artisan qui choisit l'application (Mail, Messages, AirDrop…) et le
destinataire. Le devis part de SON adresse ou de SON numéro, jamais d'Opus.

**Ce qu'Opus ne saura jamais.** iOS ne rend que « une activité s'est
terminée, et laquelle » (LU `node_modules/react-native-share/ios/RNShare.mm:383-387`) :
ni le destinataire, ni l'arrivée, ni même l'envoi (« Copier » et
« Enregistrer dans Fichiers » comptent aussi). Opus ne dira donc jamais
« envoyé » ni « reçu ». « Validé » (et le nom interne `remis`) continue de
vouloir dire « PDF produit et rangé » (LU `docs/PLAN-DEVIS.md` §10.4).

**Ce qui ne change pas.** La page d'un devis validé est figée : elle garde
« à joindre » / « à annexer », aucune version de la composition ni du
gabarit ne monte, aucune empreinte de « Détails de la fabrication » ne bouge.
Rien ne change dans `schema.sql` si le propriétaire répond comme recommandé
(Q2, Q3) : **aucune migration**, aucun module natif, aucun paquet nouveau
(`react-native-share` 12.3.1 est dans `package.json` et dans Opus Dev depuis
le 26/11). Au navigateur et sur Android, aucun bouton : une phrase « sur
iPhone », comme pour « Rouvrir le document ».

**Ce qui reste en essai.** `STATUT` vaut `'essai'` (LU `src/data/legal.js:798`) ;
chaque page d'un devis validé pendant l'essai porte « Document d’essai — sans
valeur », pour toujours (le statut est figé dans le bloc). L'envoi est permis
pendant l'essai (recommandation de Q1) pour que le module soit éprouvé sur
l'iPhone, avec un avertissement fort et « (essai) » dans le nom du fichier.
**Aucun vrai devis ne part chez un vrai client** avant la réponse d'un
juriste à J-V1 et l'écran de ré-acceptation des conditions d'utilisation
(décision Q3 du 10/12).

**Le premier risque**, et il est entier : `react-native-share` a compilé le
26/11, il n'a **jamais tourné** (LU `docs/A-FAIRE.md:5339-5342`). D'où le
découpage : une **sonde** dans Opus Dev (2c-4a, des fichiers inventés,
aucune donnée réelle) AVANT le vrai geste (2c-4b).

**Ce que le propriétaire a à faire de lui-même** : prévenir son frère, dont
le compte est une vraie entreprise, qu'un devis d'essai ne part pas chez un
vrai client (son compte n'a aucun devis aujourd'hui, MESURÉ par la forme le
22/12 — lecture « droit », §0).

---

## 1. Les décisions déjà prises, et leur source

### 1.1 Celles du propriétaire (elles font foi)

| date | décision | ce qu'elle impose à 2c-4 | source |
|---|---|---|---|
| 25/11 | « Oui, que des essais » | `STATUT` reste `'essai'` pendant tout 2c ; chaque PDF porte « Document d’essai — sans valeur » ; aucun ne part chez un vrai client | LU `docs/PLAN-DEVIS.md:4328` (10.25) |
| 25/11 | **« Plusieurs fichiers, un seul envoi »** | une seule feuille de partage iOS avec le PDF du devis ET les pièces ; le devis part de l'adresse ou du numéro de l'ARTISAN, jamais d'Opus | LU `docs/PLAN-DEVIS.md:4330` (10.25) |
| 26/11 | la reconstruction (2c-0) | `react-native-share` 12.3.1 est DANS Opus Dev ; son enveloppe de `verifier-imports` « s'ouvre avec 2c-4 » | LU `docs/PLAN-DEVIS.md` 10.27 ; `scripts/verifier-imports.mjs:301` |
| 26/11 | aucune boîte Opus en 2c-4 | l'idée d'une adresse Opus par artisan est notée, pas construite ; « 2c-4 se construit d'abord avec la feuille de partage » | LU `docs/A-FAIRE.md:6745-6752` |
| 10/12 | Q1 : **« Valider et numéroter (Recommandé) »** | « plus tard, l'envoi s'appellera « Envoyer à votre client » » : le nom du bouton est décidé | LU CLAUDE.md, « Valider et numéroter un devis — étape 2c-3b », table des décisions |
| 10/12 | Q2 : supprimer un devis validé, « Oui, avec confirmation » | un devis validé (envoyé ou non) se supprime toujours ; rien de 2c-4 ne l'empêche | idem |
| 10/12 | Q3 : « Phrase maintenant, écran après » | l'écran de ré-acceptation des CGU vient dans une petite étape à part, avant le premier vrai devis — pas dans 2c-4 | idem |
| 08/11 | « Accélérer » | une relecture pour l'étape | CLAUDE.md, « Ce qu'il manque pour remettre ce devis — étape 2b-1 » |

Et deux règles de projet qui s'appliquent mot pour mot :

- **ouvrir un document, et le transmettre au client, par une adresse de
  LECTURE signée NEUVE**, et ne jamais prendre un fichier relu pour le fichier
  rangé sans comparer son empreinte à l'eTag du bloc (le réseau de diffusion
  a servi l'ANCIEN fichier à cinq téléchargements authentifiés sur sept,
  MESURÉ le 14/12) — LU `docs/A-FAIRE.md:8706-8718` ;
- **le support durable est le fichier PDF, jamais l'adresse signée** : 2c-4
  n'envoie jamais un lien au client — LU `docs/PLAN-DEVIS.md:2926`.

### 1.2 Ce que ce cahier tranche, sans question (avec sa raison)

| n° | décision | raison |
|---|---|---|
| T1 | **Variante A** : `require('react-native-share')` au moment du geste, après une sonde `TurboModuleRegistry.get('RNShare')`, dans UN fichier (`src/lib/partage-devis.js`) et son jumeau `.web.js` | l'API documentée du paquet ; la garde `verifier-imports` d'aujourd'hui la voit (MESURÉ `mesures-module/vi-a.log`, code 1) ; +18 654 octets de `.hbc` iOS (MESURÉ, clone), sous une marge de 153 514 (GitHub, `3ed50ac`). La variante C (le module natif appelé directement, +1 045 octets) passe la garde sans rien voir (MESURÉ `vi-c.log`, code 0) : elle demanderait une garde de plus et un contrat (le spec codegen) qu'aucune version future ne garantit |
| T2 | **Aucune `Modal` sur le chemin de la feuille** : l'envoi se fait dans un **volet** qui REMPLACE le contenu de la fiche (comme le document rouvert, LU `src/screens/FicheDevisValide.js:325-341`), jamais dans une `FeuilleBas` | la feuille iOS se présente sur `RCTPresentedViewController()` (LU `RNShare.mm:264`, `:403`) : présentée pendant qu'une `Modal` de React Native se ferme, elle ne s'affiche pas et la promesse ne rend jamais la main (DÉDUIT du fonctionnement d'UIKit, lecture « module » §1.3) ; et après le partage, le natif ferme lui-même son contrôleur (LU `RNShare.mm:369-377`) : fermer une `Modal` dans la même seconde risquerait l'inverse |
| T3 | **La préparation d'abord, la feuille ensuite** : le premier appui télécharge et compare ; le volet montre ce qui partira, mesuré ; le second appui ouvre la feuille SANS rien attendre | les refus (pièce absente, réseau, fichier différent) arrivent AVANT la feuille ; la feuille s'ouvre sur des fichiers déjà prêts ; et l'artisan lit la liste de ce qui partira pour de vrai, pas une promesse |
| T4 | **Le verrou du devis (`VERROU_DES_DEVIS`) pendant la PRÉPARATION seulement**, jamais pendant que la feuille est ouverte | la promesse peut ne jamais rendre la main (quatre cas, LU `RNShare.mm:194-197, 259-262, 271-274` et la présentation refusée) : tenu pendant la feuille, le verrou bloquerait « Supprimer ce devis » jusqu'à la fin de la séance ; et pendant que la feuille couvre l'écran, rien d'autre ne s'appuie |
| T5 | **`failOnCancel: false` toujours**, jamais `anchor`, jamais `saveToFiles`, jamais le greffon du paquet dans `app.json` | `failOnCancel` vaut `true` par défaut et LÈVE « User did not share », en anglais (LU `src/helpers/options.ts:18`, `src/index.tsx:55-58`) ; `anchor` appelle `self.bridge`, que `RNShare` ne déclare pas (LU `RNShare.mm:63-72`, plantage DÉDUIT) ; `saveToFiles` REJETTE à l'annulation (LU `:266-288`) ; le greffon ne se charge même pas (MESURÉ : `Cannot find module 'expo-build-properties'`) et ne sert qu'à `shareSingle` |
| T6 | **Deux activités exclues** : `com.apple.UIKit.activity.SaveToCameraRoll` (« Enregistrer l’image ») et `com.apple.UIKit.activity.AssignToContact` — identifiants COMPLETS | elles ne donnent rien au client ; la première demanderait l'autorisation « Enregistrer dans Photos » (A-FAIRE : « 2c-4 décidera », LU `docs/A-FAIRE.md:5322-5325`). `excludedActivityTypes` est passé tel quel à iOS (LU `RNShare.mm:363-366`) : les noms courts du type TypeScript ne correspondraient à rien. « Imprimer », « Copier » et « Enregistrer dans Fichiers » restent : ils servent l'artisan (le papier est la forme par défaut de L. 221-8) — à mesurer sur l'iPhone (§6.11). Les identifiants sont DÉDUITS de la documentation d'Apple, à mesurer par la sonde |
| T7 | **Les pièces viennent du BLOC FIGÉ**, jamais de « Mon entreprise » d'aujourd'hui — sauf l'attestation décennale EN COURS, si Q5 = A | la page est figée ; elle cite les pièces du jour de la validation (LU `supabase/schema.sql:16917-16965`) |
| T8 | **La règle « quelles pièces la page cite » est écrite UNE fois** : elle sort de la composition (`document-devis.js`) en une fonction exportée, `piecesCiteesParLaPage(instantane)`, que la composition ET l'envoi appellent | la règle du « signe retenu » vit aujourd'hui EN LIGNE dans `composerLeDocument` (LU `src/lib/document-devis.js:944-972`) ; un miroir divergerait. L'extraction ne change AUCUN document (B.15 et les deux références des pages le prouvent) ; si elle en changeait un, on renoncerait à l'extraire (un miroir tenu par une parité), parce qu'un document changé monterait `VERSION_COMPOSITION` et demanderait une migration de `rendus_acceptes()` |
| T9 | **Deux décennales valables le jour de la validation : les deux partent** | la page imprime UNE ligne pour « une décennale valable » sans dire laquelle (LU `src/lib/devis.js:5095-5106`, `document-devis.js:828-831`) ; envoyer les deux attestations valables évite de choisir à tort. MESURÉ par la lecture « code » (variante « deux décennales valables » : la page dit 1 ligne, 2 fichiers) |
| T10 | **Les noms des fichiers en ASCII, avec le numéro du devis** : « Devis DEV-2026-0001.pdf », « Devis DEV-2026-0001 - Attestation decennale.pdf »… (§4.1.4) | le nom reçu est celui du fichier sur le disque (LU `RNShare.mm:250-252` ; `filename(s)` ne sert qu'aux `data:`, `:223-248`) ; l'ASCII est le plus sûr chez un client sous Windows (DÉDUIT) ; le numéro rattache chaque pièce au devis (C10, au juriste). La sonde mesure un nom accentué pour en juger |
| T11 | **Un fichier différent de ce qui est rangé arrête l'envoi** : le PDF comparé à `bloc.document_etag` (MD5), chaque pièce comparée à l'objet relu par la LISTE de son dossier (taille et MD5) | la règle de 1.1. `new File(uri).md5` existe dans expo-file-system 57.0.7 (LU `node_modules/expo-file-system/src/internal/NativeFileSystem.types.ts:300-302`), sans module nouveau ; la liste est un POST (LU `@supabase/storage-js/dist/index.cjs:1552`), que le réseau de diffusion ne sert pas de son cache (DÉDUIT) ; et elle donne le TYPE rangé, d'où l'extension |
| T12 | **« Rouvrir le document » passe à la même preuve** (taille ET MD5), et distingue « absent » de « réseau » | aujourd'hui il ne compare que la taille (LU `src/lib/devis-pdf.js:385-391`) et prend un objet absent pour une panne (SECURITE-3, `docs/A-FAIRE.md` « Après l'étape 2c-3b-4b », (b)) ; une seule règle pour les deux gestes |
| T13 | **Les fichiers de l'envoi vivent dans `Paths.cache/devis-envois/<jeton>/`**, un dossier par envoi ; ils sont effacés **en quittant le volet, au démontage de la fiche, à l'ouverture de toute fiche d'un devis validé, au début de chaque envoi, et à la déconnexion** — PAS à la résolution de la promesse, sauf si la sonde montre que c'est sûr | une extension tierce peut lire les fichiers APRÈS avoir rendu la main (DÉDUIT, lecture « droit » §2.5) : effacer trop tôt ferait partir un message sans pièce. Ils portent le nom et l'adresse d'un client : jamais au-delà de la fiche |
| T14 | **SEC-4 du blocage : rien à l'envoi** | l'envoi passe hors d'Opus : Opus ne peut pas empêcher un e-mail ; un devis lié à un client qui a bloqué l'artisan a déjà été refusé à la validation (OP031, `schema.sql` 55.7) ; et le lien d'un devis validé ne bouge plus (OP003). Dit dans §10 |
| T15 | **CONTRE-SEC-1 : l'envoi ne recompose pas la page pour compter les crochets** | seul un client modifié valide une page qui porte un « [à compléter : » (la règle 9 de `peutValider`, construite en 4b) ; recomposer demanderait les polices, le logo, et SES versions — un devis validé par une version plus ancienne ne pourrait plus s'envoyer. Reste ouvert côté base (§10) |
| T16 | **Aucune graine de démonstration nouvelle** | les deux devis validés de démonstration n'ont aucune pièce (LU `src/data/devis-demo.js:729-732`), et la démonstration n'a ni espace `documents` ni adresse signée (LU `src/lib/api.js:4290`) : l'envoi ne se joue pas en démonstration. Une graine nouvelle changerait la parité `cas-validation.json` (64 gestes rejoués par la vraie base) pour un écran qui ne s'affiche de toute façon pas au navigateur. La règle se tient sous `node` (§6.2) |
| T17 | **Les textes de l'envoi vivent dans un objet à eux**, `TEXTES_DE_L_ENVOI` (`src/lib/envoi-devis.js`) ; seules `listeVide` et `ficheFige` changent dans `TEXTES_DE_LA_VALIDATION` | une clé nouvelle dans `TEXTES_DE_LA_VALIDATION` ferait rougir N28bis (83 clés figées, LU `scripts/verifier-legal.mjs:4654-4680`) ; l'envoi a sa liste fermée et SA règle de vocabulaire (§8.3) |
| T18 | **« Envoyer à votre client » devient le bouton principal, « Rouvrir le document » passe en bouton bordé** | un seul bouton plein par écran (« Supprimer ce devis » est déjà bordé rouge, LU `FicheDevisValide.js:418-427`) ; l'envoi est le geste suivant naturel après « Valider et numéroter ». À montrer au propriétaire |
| T19 | **Aucune trace du message ni du destinataire, jamais** | Opus ne les voit pas (LU `RNShare.mm:369-387`) ; « Ce que nous ne collectons pas » le dira |

### 1.3 À dire au propriétaire, pas à lui demander

- **son frère** : le compte du frère est une vraie entreprise (SIRET, badge,
  pièces), et le frère « s'en servira lui-même » (CLAUDE.md, « Le compte pro
  au vrai SIRET est l'entreprise du FRÈRE ») ; un devis d'essai envoyé par
  lui à un vrai client porterait de vrais prix d'une vraie entreprise. À lui
  dire avant que 2c-4b arrive sur son téléphone ;
- **« Rouvrir le document » change d'allure** (bordé, sous « Envoyer à votre
  client ») et gagne une preuve de plus (T12) ;
- **rien ne dit sur la fiche qu'un devis a déjà été envoyé** (si Q2 = A) :
  c'est voulu, Opus ne le sait pas ;
- **la promesse de 2c-2 sur « jointe »/« annexé » ne peut plus être tenue sur
  la page** : écrire « jointe » demanderait de recomposer la page après
  l'envoi (une version montée, une migration, et un document qui ne serait
  plus celui qui a été validé). La jonction passe par le même envoi, le
  numéro dans le nom des fichiers et le message (si Q6 = A). C'est C10 et
  J-E4, au juriste (lecture « droit », §1.5).

---

## 2. Les questions au propriétaire

Huit questions, chacune une décision de produit qui change le travail. Les
réponses recommandées sont celles que ce cahier construit si elles sont
retenues. La colonne « lecture » renvoie aux propositions des lectures.

**Q1 — Pendant l'essai, peut-on envoyer un devis ?**
- **A. Oui, avec un avertissement** (« Ne l’envoyez pas à un vrai client :
  pour essayer, envoyez-le à vous-même. »), « (essai) » dans le nom du
  fichier, et une ligne d'essai en tête du message. *(recommandée)*
- B. Non : le bouton n'existe pas tant qu'Opus est en essai.
- C. Seulement dans Opus Dev (l'application de test).

*Pourquoi A :* sans elle, l'envoi ne peut pas être essayé sur votre iPhone,
et la page dit déjà « Document d’essai — sans valeur ». *(lecture « droit »
P1, P9 ; « code » §6.2)*

**Q2 — Opus garde-t-il une trace des envois (« envoyé le … par Mail ») ?**
- **A. Non, rien n'est gardé.** *(recommandée)*
- B. Oui : la date et l'application choisie, enregistrées en base et visibles
  sur tous vos téléphones (une migration, et une donnée nouvelle à dire dans
  la politique de confidentialité).

*Pourquoi A :* Opus ne sait pas si le message est parti ni s'il est arrivé
(« Copier » compte comme un envoi pour iPhone) : une date « envoyé » serait
un faux souvenir. *(« droit » P4 ; « code » §5, options A/B/C)*

**Q3 — Envoyer un devis par e-mail ou par message demande l'accord de votre
client (sinon, c'est le papier). Comment Opus le gère-t-il ?**
- **A. Une phrase dans le volet d'envoi, rien d'enregistré.** *(recommandée)*
- B. Une case « mon client est d'accord », que vous cochez, enregistrée avec
  sa date (une migration).
- C. Rien.

*Pourquoi A :* Opus ne peut pas savoir si votre client a dit oui, et une case
cochée par vous ne le prouve pas ; gardez plutôt le message où il vous l'a
dit. *(« droit » P2 ; L. 221-8, L. 221-9, C. civ. 1126, LU)*

**Q4 — Une pièce que le devis cite est introuvable, ou le fichier téléchargé
n'est pas celui qui est rangé :**
- **A. Opus n'ouvre pas la feuille de partage, et dit quelle pièce.**
  *(recommandée)*
- B. Opus envoie sans elle, avec un avertissement.

*Pourquoi A :* sans le justificatif du label, le contrat est nul
(L. 242-51 II) ; sans l'attestation décennale, c'est une infraction
(L. 243-2). *(« droit » P7 ; « code » §6.6 ; « module » point 8)*

**Q5 — L'attestation décennale que cite le devis a pris fin le jour où vous
l'envoyez :**
- **A. Opus joint aussi votre attestation en cours (celle de « Mon
  entreprise ») ; s'il n'y en a aucune, il n'ouvre pas la feuille et vous
  demande de l'ajouter.** *(recommandée)*
- B. Opus envoie l'attestation du devis, avec un avertissement.
- C. Opus envoie ce que le devis cite, sans rien dire.

*Pourquoi A :* votre assurance couvre les chantiers OUVERTS pendant sa
validité (A. 243-3, LU) ; votre client doit recevoir celle qui sera valable
quand le chantier s'ouvrira. *(« droit » P6, J-E3)*

**Q6 — Un court message accompagne-t-il les fichiers ?**
- **A. Oui : un objet (« Devis DEV-2026-0001 — votre entreprise ») et quelques
  lignes qui nomment les pièces (« Voici le devis n° … avec l’attestation
  … »), que vous pouvez modifier avant d'envoyer — sauf si l'essai de la
  sonde montre qu'une application perd un fichier à cause du message.**
  *(recommandée)*
- B. Non : les fichiers seuls.

*Pourquoi A :* le message dit à votre client quelles pièces doivent être là,
et vous voyez si une application en a oublié une ; il ne contient aucune
phrase de droit ni aucun prix. *(« droit » P3, J-E5 ; « module » point 4)*

**Q7 — Le formulaire de rétractation part-il AUSSI en fichier à part ?**
- **A. Plus tard : il est déjà dans le devis, seul sur sa page.**
  *(recommandée)*
- B. Oui, dès 2c-4 : la dernière page du document rangé, extraite telle
  quelle.

*Pourquoi A :* Opus ne sait pas encore prouver quelle page du PDF est le
formulaire (il est en dernier, mais rien ne garantit qu'il tienne sur une
seule page chez chaque artisan) ; un fichier à part incomplet serait pire que
pas de fichier, et la question des deux exemplaires est au juriste (J-V3,
J-E10). C'était promis par 2c-2 (DR8, DR10) : la promesse devient « plus
tard », dite comme telle. *(« droit » P5, §1.6 ; LU `src/lib/devis-html.js:1043-1061`)*

**Q8 — Une pièce est une photo (JPEG, PNG, voire HEIC) — votre certificat RGE
rangé est une photo JPEG de 8 Mo :**
- **A. Elle part telle quelle ; Opus vous rappelle de choisir « Taille
  réelle » si l'application propose de la réduire, et prévient si c'est un
  format que certains ordinateurs n'ouvrent pas (HEIC, WebP).**
  *(recommandée)*
- B. Opus la transforme en PDF au moment de l'envoi (plus long à construire :
  un module de conversion à écrire et à éprouver).
- C. Opus refuse d'envoyer un devis dont une pièce n'est pas un PDF.

*Pourquoi A :* c'est le fichier que vous avez rangé, et il se lit ; C
bloquerait pour toujours un devis déjà validé (sa pièce ne peut plus
changer). *(« module » §3 ; « code » §2.4 ; MESURÉ : 1 JPEG de 8 132 170 octets
cité par le seul signe de qualité de la vraie base)*

**Après les réponses, avant le commit des textes** (pas une décision de
produit, mais un texte qui l'engage, comme le 16/12) : la phrase ajoutée à la
CGU « Vos devis », mot pour mot (§8.2), à approuver telle quelle.

---

## 3. Le découpage

### 3.1 2c-4a — la sonde (Opus Dev seulement, aucune donnée réelle)

**But.** Mesurer sur l'iPhone, avant de construire l'écran, ce que rien ne
mesure ici (lecture « module » §5) : que `RNShare` est enregistré dans Opus
Dev ; que la feuille s'ouvre avec plusieurs fichiers ; les noms reçus par
Mail, Messages, AirDrop, WhatsApp ; ce que rend `success` pour chaque
activité ; l'effet d'un objet et d'un message ; l'effet d'un effacement à la
résolution ; « Imprimer » ; la réduction d'image proposée par Mail.

**Ce qu'elle livre** (§4.2, §4.8) :
- l'enveloppe `src/lib/partage-devis.js` et son jumeau `.web.js`, et sa place
  dans `verifier-imports` (enveloppe ouverte pour ce seul fichier ;
  `react-native-share` interdit au démarrage ; garde nouvelle sur la chaîne
  `'RNShare'`) ;
- un fichier d'Opus Dev, `src/lib/essai-du-partage.js`, chargé seulement dans
  une branche `if (__DEV__)` (la règle de M0) ;
- dans « Mes devis » d'Opus Dev, sous les exemples de l'aperçu, une ligne
  « Module de partage : présent / absent » et trois boutons d'essai qui
  partagent deux fichiers INVENTÉS (le PDF témoin de l'aperçu et le logo de
  démonstration), et une ligne qui recopie le résultat brut.

**Ce qu'elle ne livre pas** : aucun bouton sur la fiche, aucun texte légal,
aucune `VERSION`, rien dans le paquet publié (`react-native-share` n'y entre
pas encore : seul un fichier d'Opus Dev l'atteint).

**Aucune migration, aucun paquet nouveau** : `git pull`, puis
`npx expo start -c`. Pas de `npm ci` (rien n'est ajouté au verrou).

**Si la sonde dit « absent »**, ou si la feuille ne s'ouvre pas : 2c-4b
s'arrête ; un cahier du plan B (§3.5) est écrit.

### 3.2 2c-4b — le geste

**Ce qu'elle livre** : la règle des pièces extraite (T8), le fichier pur de
l'envoi, les lectures de l'API, l'écran (le bouton, le volet), les textes
changés, la déconnexion, « Rouvrir » aligné (T12), les textes légaux et la
`VERSION`, les contrôles, l'essai sur la vraie base et l'essai sur l'iPhone.

**La construction de ses parties pures peut commencer dès 2c-4a envoyée**
(elles ne dépendent pas de la sonde). Ce qui dépend des réponses de la sonde
se règle avant le commit de l'écran : le moment de l'effacement (T13), le
message (Q6), la mention « Imprimer » dans la phrase de l'accord, les noms
accentués ou non (T10).

### 3.3 La migration — seulement si Q2 ou Q3 = B

Si le propriétaire veut une trace (Q2 = B) ou une case d'accord (Q3 = B) :
une table `devis_envois` (`devis_id`, `pro_id`, `envoye_le` posé par la base,
`activite` dans une liste fermée, ou `accord_le`), clé composée vers `devis`
en `on delete cascade`, RLS par `mes_entreprises()`, `revoke all … from
anon`, ni `truncate` ni `references` pour `authenticated`, écriture par une
politique d'insertion seule (aucune modification, aucune suppression) ; sa
clé dans `mes_donnees()` (la dernière fonction du fichier) ; un essai SQL de
plus dans la liste fermée de `jouer-essais-sql.mjs` et `FIGES` de
`verifier-atelier` de 37 à 38 essais ; « Ce que nous collectons », « Combien
de temps » et la base légale dans `legal.js`. Construite depuis `schema.sql`,
simulée sur une imitation, gardée par son md5, aucun ordre qui commence par
`drop` ou `delete`, **appliquée AVANT le `git pull` de 2c-4b**, Opus fermé
sur les deux iPhone. **Avec les réponses recommandées, rien de tout cela.**

### 3.4 L'ordre de livraison, et les commits

1. **2c-4a** : un commit par étape finie, envoyé aussitôt (la leçon du
   16/12 : ce qui n'est pas envoyé disparaît avec la machine) ; aucun « NE
   PAS FAIRE git pull » dans le titre (aucune migration). Le propriétaire :
   `git pull`, `npx expo start -c`, puis les questions de §6.11.1.
2. **2c-4b** : (la migration de §3.3 si Q2/Q3 = B, appliquée d'abord) ; un
   commit par étape (pur, API, écran, textes légaux, contrôles), envoyé
   aussitôt ; la relecture unique sur l'ensemble ; l'essai sur la vraie base
   (§6.10) ; puis le propriétaire : `git pull`, `npx expo start -c`, et les
   questions de §6.11.2.
3. Le cahier v2 est archivé dans `docs/CAHIER-LOT-2C-4.md` à la fin de
   l'étape, tel qu'il a servi.

### 3.5 Le plan B, si `react-native-share` ne marche pas

Un petit module Expo local (`modules/`, du Swift qui ouvre un
`UIActivityViewController` avec des `NSURL` de fichiers), installé, puis
**une reconstruction d'Opus Dev** par le propriétaire (`eas build --profile
development`, depuis son PC), puis seulement le code qui l'appelle (la règle
des enveloppes). `expo-sharing` n'est pas une issue : il n'est pas installé
(une reconstruction aussi) et ne partage qu'une adresse (DÉDUIT, lecture
« module » §4) ; le `Share` de React Native non plus (une seule `url`, LU
`react-native/Libraries/Share/Share.js:124-160`). Ce plan ferait l'objet de
son propre cahier ; il n'est pas construit ici.

---

## 4. Ce qui se construit, fichier par fichier

### 4.1 Les fonctions PURES (des fichiers que `node` fait tourner)

#### 4.1.1 `src/lib/document-devis.js` — `piecesCiteesParLaPage(instantane)`

Extraite de `composerLeDocument` (T8), appelée par lui pour poser la ligne de
la décennale, les phrases des signes et celles des sous-traitants — **sans
changer un caractère d'aucun document**.

```
piecesCiteesParLaPage(instantane) → Object.freeze({
  decennale: [                       // vide si la page ne pose pas LIGNE_DECENNALE
    { chemin, fin: 'AAAA-MM-JJ' },   // chaque décennale « valable » au jour de l'instantané
  ],                                 // (nature 'decennale', chemin écrit, fin ≥ i.jour),
                                     // dans l'ordre de l'instantané ; seulement si
                                     // engage_decennale !== false ET etatDeLAttestation === 'valable'
  signes: [                          // les signes RETENUS (la règle de document-devis.js:944-962),
    { id, intitule, organisme, chemin, fin, travaux: [clés] },  // dans l'ordre où la page les imprime
  ],                                 // seulement si droits.energie
  sousTraitants: [                   // ceux dont la page dit « son justificatif à annexer »
    { id, raisonSociale, siret, chemin /* ou null */, fin, travaux: [clés] },
  ],                                 // label_detient === true, valable pour ≥ 1 travail coché
})                                   // (couvert OU sans_certificat, document-devis.js:997-1012)
```

Règles : le jour est celui de l'INSTANTANÉ (`i.jour`), jamais du téléphone ;
elle ne lit QUE l'instantané ; elle rend `Object.freeze` ; la composition
l'appelle une fois. La preuve qu'elle ne change rien : B.15 (les documents
sous les mêmes versions), les deux références des pages
(`apercu-pages-sans-logo.json`, `apercu-pages-validees.json`), H.6 (les onze
empreintes) — tous identiques, aucun `--figer`.

#### 4.1.2 `src/lib/envoi-devis.js` (nouveau, n'importe que des fichiers purs : `document-devis.js`, `devis.js`, `emetteur.js`, `types-fichiers.js`, `formats.js`)

**`TEXTES_DE_L_ENVOI`** — l'objet gelé des textes (§4.5.3), sa liste fermée.

**`piecesADonner(bloc, { essai })`** :

```
piecesADonner(bloc) →
  { ok: true,
    fichiers: [                                   // dans l'ORDRE de la page
      { genre: 'devis', espace: 'devis', chemin: '<pro>/<devis>.pdf',
        libelle, nomDeBase, octetsAttendus: bloc.document_octets,
        empreinteAttendue: <bloc.document_etag sans guillemets, en minuscules> },
      { genre: 'decennale', espace: 'documents', chemin, libelle, nomDeBase, fin },   // 0, 1 ou plusieurs (T9)
      { genre: 'signe', espace: 'documents', chemin, libelle, nomDeBase, rang },
      { genre: 'sous_traitant', espace: 'documents', chemin, libelle, nomDeBase, rang },
    ],
    manquent: [ { genre: 'sous_traitant', libelle } ],   // la page cite une pièce sans chemin
  }
| { ok: false, raison: 'bloc' }        // bloc absent, illisible, sans chemin de document, sans numéro
```

Le chemin du devis est `<bloc.pro_id>/<bloc.devis_id>.pdf`, le seul que la
fiche reconnaît comme rangé (`etatDuDocumentLu`, LU `src/lib/devis.js:9646-9658`).
`empreinteAttendue` vaut `null` si l'eTag n'a pas la forme d'un MD5
(`/^[0-9a-f]{32}$/` une fois les guillemets retirés) — un eTag à tiret
(un envoi en plusieurs morceaux) n'est PAS un MD5 (DÉDUIT ; aucun sur la
vraie base, MESURÉ par la forme le 22/12).

**`attestationsEnCours(assurances, jour)`** (si Q5 = A) — parmi les
assurances LUES aujourd'hui dans « Mon entreprise », les décennales à chemin
écrit dont la fin ≥ `jour` (le jour de Paris du téléphone, `jourAParis`),
moins celles dont le chemin est déjà dans `piecesADonner`. Et
**`decennaleFinie(pieces, jour)`** : vrai quand la page cite une décennale et
que TOUTES celles du devis ont une fin < `jour`.

**`nomDuFichier({ numero, genre, rang, plusieurs, extension, essai })`** —
les noms de T10, en ASCII, jamais un chemin ni un identifiant :

| genre | nom |
|---|---|
| devis | `Devis DEV-2026-0001.pdf` ; en essai (le BLOC dit `essai`, si Q1 = A) : `Devis DEV-2026-0001 (essai).pdf` |
| décennale | `Devis DEV-2026-0001 - Attestation decennale.<ext>` ; plusieurs : `… decennale 1.<ext>`, `… decennale 2.<ext>` |
| décennale en cours | `Devis DEV-2026-0001 - Attestation decennale en cours.<ext>` |
| signe | `Devis DEV-2026-0001 - Justificatif label 1.<ext>`, dans l'ordre de la page |
| sous-traitant | `Devis DEV-2026-0001 - Justificatif label sous-traitant 1.<ext>` |

L'extension vient du TYPE relu par la liste (`EXTENSIONS`, LU
`src/lib/types-fichiers.js:63`), à défaut de l'extension du chemin rangé
(`typeDeFichier`, `:94`), jamais d'un `split('.')`. Le numéro est lu dans les
quatre colonnes du devis (`lu.devis.numero`), qui a la forme
`FORME_DU_NUMERO_VALIDE` (LU `document-devis.js:552`) : sinon `{ ok: false }`.

**`urlsPourLaFeuille(fichiers, dossier)`** — rend les adresses `file://` des
fichiers téléchargés, ou `null` si une seule n'est pas un `file://` situé
DANS `dossier`, ou si la liste est vide. C'est la seule source de `urls`.

**`contenuDuVolet(etat)`** — ce que le volet affiche, pour chaque étape
(`preparation`, `pret`, `refus`, `feuille`, `fini`) : titre, sous-titre,
phrases, lignes de la liste, avis, boutons — tous tirés de
`TEXTES_DE_L_ENVOI`. L'écran ne compose aucun texte lui-même.

**`messageDAccompagnement({ numero, jour, entreprise, fichiers, essai })`**
(si Q6 = A) — `{ objet, message }`, §4.5.4. L'entreprise est le nom tel que
la page l'imprime (la première ligne d'`enteteImprimeDetaille`, comme
`nomImprime` de la composition, LU `document-devis.js:661-676`) ; absent,
l'objet n'a que le numéro.

**`issueDuPartage(r, erreur)`** — `{ genre: 'termine', activite } | {
genre: 'ferme' } | { genre: 'erreur' }`. `r.success === true` → `termine` ;
`r.success === false` (avec ou sans `dismissedAction`) → `ferme` ; une erreur
→ `erreur`, sauf `Error('User did not share')` → `ferme` (défensif, si
`failOnCancel` changeait de sens). Jamais `e.message` à l'écran.

**`preparerLEnvoi(outils)`** — la chaîne, sur le modèle de
`rangerDepuisLaFiche` (LU `src/lib/validation-devis.js:765-842`) : rien de
React, tous ses outils injectés, faite tourner par `verifier-devis` avec de
faux outils. Dans l'ordre :

1. `plateforme !== 'ios'` ou démonstration → `{ genre: 'indisponible' }`
   (rien n'est appelé) ; `partageDisponible()` faux → `{ genre:
   'module_absent' }` ;
2. `piecesADonner(bloc)` ; `ok: false` → `refus` (`refusBloc`) ; `manquent`
   non vide → `refus` (`refusPieceSansFichier`, si Q4 = A) ;
3. `verrou.prendre(devisId)` — sinon `{ genre: 'occupe' }` (`gesteEnCours`) ;
4. `effacerLesEnvois()` (la purge), puis `generation()` lu ;
5. si Q5 = A : `assurancesDuJour()` (la lecture de « Mon entreprise »
   existante) ; `decennaleFinie` → les attestations en cours ajoutées, ou
   `refus` (`refusDecennaleFinie`) s'il n'y en a aucune ;
6. pour chaque pièce de `documents` : `lireUnePiece(chemin)` (la liste) →
   absente : `refus` (`refusPieceAbsente`) ; eTag non MD5 : `refus`
   (`refusPieceIncontrolable`) ; on garde `octets`, `etag`, `type` ;
7. `dossierDUnEnvoi()` ; puis le devis : `adresseDuDocument` (signée NEUVE,
   60 s) → `telecharger(url, dossier, nom)` → `taille` et `md5` comparés au
   bloc → différent : `refus` (`refusDocumentDifferent`) ; 404 : `refus`
   (`documentAbsent`) ;
8. chaque pièce : `adresseDUnePiece(chemin)` (signée NEUVE, 60 s) →
   `telecharger` → taille et MD5 comparés à l'objet relu → différent :
   `refus` (`refusPieceIncomplete`) ;
9. `verrou.rendre(devisId)` (TOUJOURS, dans un `finally`) ;
10. `generation()` relu : changé → `effacerLeDossier(dossier)` et `{ genre:
    'interrompu' }` ;
11. `{ genre: 'pret', dossier, fichiers: [{ …, uri, octets, type }],
    poidsTotal, avis: [...] }`.

Un échec réseau à une étape (forme d'Expo `fetch failed:` reconnue par
`estUnProblemeDeReseau`, et les rejets de `File.downloadFileAsync`) →
`refus` (`refusReseau`, avec « Réessayer »). Tout refus efface le dossier.
Une exception d'un outil ne sort jamais : `issueInconnue`-like → `refus`
(`refusInattendu`, sans dire ce qui a été téléchargé).

Les **avis** (aucun ne bloque) : `avisDecennaleEnCours` (Q5 = A),
`avisImage` (une pièce `image/*`), `avisFormatImage` (une pièce `image/heic`,
`image/webp`, `image/tiff`, `image/gif`), `avisPoids` (le total dépasse
20 971 520 octets — au-delà, Mail peut passer par un lien de téléchargement,
DÉDUIT).

#### 4.1.3 `src/lib/types-fichiers.js` — `poidsLisible`

Déménagée de `src/screens/ConversationScreen.js:22-26`, au caractère près
(un écran ne s'importe pas depuis un fichier pur) ; `ConversationScreen`
l'importe de là. La même façon de dire « 76 ko », « 7,8 Mo » partout.

### 4.2 L'enveloppe : `src/lib/partage-devis.js` (et `src/lib/partage-devis.web.js`)

Le SEUL fichier qui charge `react-native-share`, dans une fonction, après la
sonde, sur la forme d'`AfficheurPdf.js` (LU `src/components/AfficheurPdf.js:37-51`)
et de `devis-pdf.js` (LU `src/lib/devis-pdf.js` en-tête, F.2) :

```js
import { Platform, TurboModuleRegistry } from 'react-native';
let cache = null;
function moduleDePartage() {
  if (cache) return cache;
  if (Platform.OS !== 'ios') return null;
  if (!TurboModuleRegistry.get('RNShare')) return null;   // rend null, ne lève jamais
  try {
    cache = require('react-native-share').default;         // la 1re instruction du try
  } catch (e) {
    return null;
  }
  return cache;
}
```

(Le prototype `mesures-module/variante-a.js` construit l'export iOS et
l'export web, code 0, MESURÉ.)

Ses exports :

| fonction | contrat |
|---|---|
| `partageDisponible()` | `moduleDePartage() !== null` ; ne lève jamais |
| `ouvrirLaFeuille({ urls, objet, message })` | refuse (`{ genre: 'erreur' }`, sans rien appeler) une liste vide ou une adresse qui n'est pas `file://` ; vérifie que chaque fichier EXISTE ; appelle `Share.open({ urls, failOnCancel: false, excludedActivityTypes: ACTIVITES_EXCLUES, subject: objet?, message: message? })` — aucune autre option ; rend `issueDuPartage(r)` ou `issueDuPartage(null, e)` ; ne lève jamais ; **ne rend jamais la main dans les quatre cas du natif** : l'appelant ne compte pas dessus |
| `ACTIVITES_EXCLUES` | `Object.freeze(['com.apple.UIKit.activity.SaveToCameraRoll', 'com.apple.UIKit.activity.AssignToContact'])` |
| `dossierDUnEnvoi()` | `Paths.cache/devis-envois/<nouvelIdentifiant()>/`, créé `{ intermediates: true, idempotent: true }` ; rend son `uri` |
| `telecharger(url, dossier, nom)` | `File.downloadFileAsync(url, new File(dossier, nom))` — destination un `File` NOMMÉ (le nom est le nôtre, LU `expo-file-system/ios/FileSystemDownload.swift:148-156`) ; une réponse hors 2xx rejette (`:139-141`) ; rend `{ ok: true, uri, octets }`, `{ ok: false, raison: 'absent' }` (404), `{ ok: false, raison: 'reseau' }` ; efface sa cible en cas d'échec ; ne lève jamais |
| `empreinteDe(uri)` | `new File(uri).md5` (synchrone, hexa minuscule, LU `expo-file-system/ios/FileSystemFile.swift:53-69`), ou `null` |
| `effacerLesEnvois()` | tout `Paths.cache/devis-envois/` ; monte `generationDesEnvois` ; ne lève jamais ; rend le nombre d'entrées |
| `effacerLeDossier(uri)` | un seul dossier, et SEULEMENT sous `devis-envois/` (le nom est un identifiant) |
| `generationDesEnvois()` | le compteur, lu avant et relu après (la leçon TEL-7 de 4b) |

**Le jumeau `partage-devis.web.js`** : les mêmes noms, aucun `require` du
paquet ; `partageDisponible()` faux ; les autres rendent `{ ok: false }` ou
`{ genre: 'indisponible' }`. Il garde le paquet hors du paquet web (MESURÉ :
sans jumeau, « User did not share » entre dans le paquet web,
`mesures-module/web-a.log`). Les importeurs écrivent `'../lib/partage-devis'`
SANS extension (K12).

### 4.3 `src/lib/api.js` (et la permission du stockage)

| fonction | contrat |
|---|---|
| `lireUnePiece(chemin)` | Supabase : `storage.from('documents').list(dossier, { search: nom, limit: 10 })`, le dossier et le nom tirés du chemin (`<pro>/<fichier>`, un seul niveau : la contrainte des trois tables l'impose, LU `schema.sql:11310-11312`, `:11654-11656`, `:11832-11834`), l'objet retenu par ÉGALITÉ de nom (comme `objetDuDocumentListe`), 10 s (`avecDelai`) ; rend `{ ok: true, objet: { octets, etag, type } | null }` ou `{ ok: false }`. Démonstration : `{ ok: false }` |
| `adresseDUnePiece(chemin)` | `adresseTemporaire(chemin, 60, 'documents')` (LU `src/lib/storage.js:238-245`), 10 s ; `{ ok: true, url }` ou `{ ok: false }`. Démonstration : `{ ok: false }` |
| `adresseDuDocument(proId, devisId)` | inchangée (LU `api.js:4289-4299`) |
| les assurances du jour (Q5 = A) | la lecture existante de « Mon entreprise » (`monEmetteur`, LU `api.js:2243-2332`) — aucune lecture nouvelle |

`list` sur `documents` est une SECONDE permission nommée dans
`verifier-stockage` (aujourd'hui `LIST_PERMIS` n'en permet qu'une, sur
`devis`, dans `relireLeDocumentSupabase`, LU `scripts/verifier-stockage.mjs:124`) :
`lireUnePieceSupabase`, espace `'documents'`, une seule fois dans `src/`.
La lecture passe la RLS « lecture de mes documents » (son dossier seulement,
LU `schema.sql:1553-1615`).

### 4.4 `src/lib/devis-pdf.js` — « Rouvrir le document » (T12)

`ouvrirLeDocumentRange({ url, devisId, octetsAttendus, empreinteAttendue })` :
la taille ET le MD5 (`new File(uri).md5`) comparés ; `raison: 'taille'`
devient `raison: 'different'` ; une 404 rend `raison: 'absent'` (la fiche
dit alors `documentAbsent`), une autre erreur `raison: 'telechargement'`.
Le bloc `try` de `rouvrir`, figé instruction par instruction par F.8 (LU
`scripts/verifier-devis.mjs:20684-20720`), change EN LE DISANT.

### 4.5 L'écran : `src/screens/FicheDevisValide.js`

#### 4.5.1 Le bouton, sur la fiche

Dans la branche du document `range` (LU `FicheDevisValide.js:165-177`) :

| plateforme / mode | ce que la fiche montre |
|---|---|
| iPhone, vraie base, document `range` | `BtnMain` **« Envoyer à votre client »**, puis `BtnOutline` « Rouvrir le document » (T18) |
| iPhone, démonstration | « Rouvrir le document » comme aujourd'hui, et la phrase `demonstration` à la place de l'envoi |
| iPhone, document `a_ranger` ou `inconnu` | aucun bouton d'envoi (« Ranger le document » ou « Réessayer », comme aujourd'hui) |
| navigateur, Android | la phrase `ouvrirSurIphone` (existante), puis la phrase `surIphone` de l'envoi ; AUCUN bouton |

La fiche ne reçoit AUCUNE prop nouvelle (B.4 ter fige les cinq,
LU `scripts/verifier-devis.mjs:18517-18521`).

#### 4.5.2 Le volet « Envoyer à votre client »

Un état local `envoi` ; quand il n'est pas nul, la fiche rend le volet À LA
PLACE de son contenu (comme `ouvert`) : la barre « ‹ Devis » existante
(`TEXTES_DE_L_ECRAN.retour`, `retourVoix` « Revenir au devis » ;
`minHeight: TOUCHE`, LU `FicheDevisValide.js:484`), puis un `ScrollView`
(gouttière dans `contentContainerStyle`, lot 7) qui porte le contenu de
`contenuDuVolet(envoi)`.

| étape | ce que dit le volet | boutons | « ‹ Devis » |
|---|---|---|---|
| `preparation` | `preparation` et une roue | aucun | **actif** : abandonne (un jeton ; le résultat arrivé ensuite est ignoré ; le dossier est effacé) |
| `pret` | `titre`, `sousTitre`, `corps`, `essai` (si le BLOC dit `essai`), `accord` (sauf client « pour son entreprise » valable et sauf bâtiment neuf confirmé), `listeTitre`, une ligne par fichier, les avis | `BtnMain` `ouvrir` ; `BtnOutline` `annuler` | actif (efface le dossier) |
| `refus` | la phrase du refus | `BtnMain` `reessayer` (réseau, fichier différent, pièce incomplète) ou rien ; `BtnOutline` `revenir` | actif |
| `feuille` | `feuilleOuverte` (lisible seulement si la feuille ne s'est pas présentée) | aucun | **actif** : abandonne l'attente (jeton) |
| `fini` | `termine`, `ferme` ou `erreurFeuille` | `rouvrirFeuille` (après `ferme` ou `erreurFeuille`, les fichiers sont encore là) ; `BtnOutline` `revenir` | actif (efface le dossier) |

Règles de l'écran :
- **rien ne part sans un appui** : la préparation part de l'appui sur
  « Envoyer à votre client », `ouvrirLaFeuille` de l'appui sur « Ouvrir la
  feuille de partage » ou « Rouvrir la feuille de partage », et de NULLE PART
  ailleurs (aucun `useEffect`) ;
- un seul geste à la fois : le `verrou` local de la fiche (une référence,
  LU `FicheDevisValide.js:114`) ; pendant le volet, « Supprimer ce devis » et
  « Rouvrir » ne sont pas à l'écran ;
- **un résultat qui arrive après « ‹ Devis »** (préparation ou feuille) ne
  change rien : chaque séance d'envoi porte un jeton, comparé à l'arrivée ;
- démontée pendant la préparation (une déconnexion), la fiche ne pose rien,
  et le dossier est effacé (comme `effacerLeDocumentOuvert`, SECURITE-1) ;
- les textes passent TOUS par `TEXTES_DE_L_ENVOI` ; aucun `e.message` ;
- VoiceOver : chaque changement d'étape s'annonce par `retour.annoncer` (la
  phrase principale de l'étape) ; la roue porte `accessibilityState={{ busy:
  true }}` ; les boutons ont leur nom ; la liste des fichiers est du texte,
  une ligne par fichier ;
- cibles : `BtnMain` et `BtnOutline` font `minHeight: TOUCHE` (LU
  `src/components/ui.js:1037-1047`) ; la barre « ‹ Devis », 44 points ;
- la vibration : `retour.decision()` à l'appui sur « Ouvrir la feuille de
  partage » ; `retour.echec()` sur un refus ; rien sur `termine` (on ne
  vibre pas pour ce qu'on voit, et Opus ne sait pas si c'est une réussite).

#### 4.5.3 Les textes, mot pour mot

`%` = une place remplie par `remplirTexte` (LU `src/lib/devis.js:9192-9195`).
Chaque texte affirme ce que dit sa source. Écrits par Claude, **à montrer au
propriétaire**.

| clé | texte | d'où vient ce qu'il affirme |
|---|---|---|
| `bouton` | Envoyer à votre client | Q1 du 10/12 |
| `surIphone` | Il s’envoie à votre client depuis Opus sur iPhone. | la feuille de partage n'existe qu'ici (§4.10) |
| `demonstration` | En démonstration, aucun devis ne s’envoie. | `adresseDuDocument` rend `{ ok: false }` en démonstration (LU `api.js:4290`) |
| `moduleAbsent` | Cette version d’Opus ne sait pas encore envoyer un devis : mettez Opus à jour. | la sonde `TurboModuleRegistry.get('RNShare')` est vide |
| `preparation` | Préparation du document et des pièces… | — |
| `titre` | Envoyer ce devis à votre client ? | — |
| `sousTitre` | Devis % · % | le numéro, puis le client tel que le BLOC le nomme (sans client : `Devis %`) |
| `corps` | Opus ouvre la feuille de partage de votre iPhone : vous y choisissez l’application et le destinataire. Opus ne saura pas si le message est parti, ni s’il est arrivé. | LU `RNShare.mm:369-387` |
| `essai` | Opus est en essai : chaque page de ce devis porte « Document d’essai — sans valeur ». Ne l’envoyez pas à un vrai client : pour essayer, envoyez-le à vous-même. | `bloc.statut_document` (LU `devis.js:9440`) ; Q1 |
| `accord` | Par e-mail ou par message, seulement si votre client a accepté de le recevoir ainsi. Sinon, remettez-le-lui sur papier. | L. 221-8, L. 221-9, C. civ. 1126 (LU, Tricoteuses) ; Q3 |
| `listeTitre` | Ce qui partira : | la liste MESURÉE par la préparation |
| `ligneDevis` | Le devis % (PDF, %) | le numéro, le poids |
| `ligneDecennale` | L’attestation d’assurance décennale de l’entreprise (%, %) | le type, le poids |
| `ligneDecennaleEnCours` | L’attestation d’assurance décennale en cours (%, %) | Q5 = A |
| `ligneSigne` | Le justificatif du label « % » (%, %) | l'intitulé du signe, le type, le poids |
| `ligneSousTraitant` | Le justificatif du label de % (%, %) | la raison sociale, le type, le poids |
| `typePdf` / `typeImage` | PDF / image % | `%` = JPEG, PNG, HEIC, WebP… |
| `avisDecennaleEnCours` | L’attestation décennale que cite ce devis a pris fin le % : votre attestation en cours partira avec elle. | A. 243-3 ; Q5 = A |
| `avisImage` | Si l’application propose de réduire la taille des images, choisissez « Taille réelle » : une attestation réduite peut devenir illisible. | DÉDUIT (Mail), à mesurer par la sonde |
| `avisFormatImage` | « % » est une image % : sur certains ordinateurs, votre client pourrait ne pas l’ouvrir. | DÉDUIT ; Q8 = A |
| `avisPoids` | Ces fichiers pèsent % : par e-mail, au-delà de 20 Mo, l’application peut les remplacer par un lien de téléchargement, que votre client ne garde pas. Préférez alors un autre moyen. | DÉDUIT (Mail Drop) ; un lien n'est pas un support durable (PLAN-DEVIS.md:2926) |
| `ouvrir` | Ouvrir la feuille de partage | ce que fait l'appui |
| `annuler` | Annuler | — |
| `feuilleOuverte` | La feuille de partage est ouverte. Si elle ne s’affiche pas, revenez au devis et réessayez. | les cas où la promesse ne rend jamais la main |
| `termine` | Le devis est passé à l’application que vous avez choisie. Opus ne sait pas s’il est arrivé chez votre client. | `success: true` ≠ remise (LU `RNShare.mm:383`) |
| `ferme` | Partage annulé. | `success: false` |
| `rouvrirFeuille` | Rouvrir la feuille de partage | les fichiers sont encore là |
| `erreurFeuille` | Le partage n’a pas pu se faire. Réessayez. | le rejet natif `activityError` (LU `RNShare.mm:379-381`), jamais son texte |
| `revenir` | Revenir au devis | — |
| `reessayer` | Réessayer | — |
| `refusReseau` | Pas de connexion : le document et ses pièces n’ont pas pu être téléchargés, rien n’est parti. Vérifiez votre réseau, puis réessayez. | la forme d'Expo `fetch failed:` (CLAUDE.md, 09/12) ; les rejets de `downloadFileAsync` à MESURER |
| `refusDocumentDifferent` | Le document téléchargé n’est pas celui qui a été rangé pour ce devis : rien n’est parti. Réessayez dans quelques minutes. | le cache du réseau de diffusion (MESURÉ le 14/12) |
| `documentAbsent` | (existante) Le document de ce devis n’est pas dans votre espace privé : touchez « Ranger le document ». | LU `devis.js:9175` |
| `refusPieceAbsente` | Une pièce que cite ce devis, « % », n’est pas dans votre espace privé : rien n’est parti. Sans elle, Opus n’ouvre pas la feuille de partage. | Q4 = A ; L. 243-2, L. 224-114 II |
| `refusPieceIncomplete` | Une pièce, « % », n’a pas pu être téléchargée en entier : rien n’est parti. Réessayez. | taille ou MD5 ≠ l'objet relu |
| `refusPieceIncontrolable` | Une pièce que cite ce devis, « % », ne peut pas être contrôlée : rien n’est parti. | eTag qui n'est pas un MD5 |
| `refusPieceSansFichier` | Ce devis cite « % », mais aucun fichier ne lui est rattaché : il ne peut pas être envoyé tel quel. | `manquent` (seul un client modifié y arrive, lecture « code » §2.5 règle 3) |
| `refusDecennaleFinie` | L’attestation décennale que cite ce devis a pris fin le %, et aucune attestation en cours n’est dans « Mon entreprise » : ajoutez la nouvelle, puis réessayez. | Q5 = A |
| `refusBloc` | La copie figée de ce devis n’a pas pu être lue : rien n’est parti. Revenez au devis. | `piecesADonner` → `ok: false` |
| `refusInattendu` | La préparation s’est interrompue : rien n’est parti. Réessayez. | une exception d'un outil |
| `interrompu` | Préparation interrompue : rien n’est parti. | la génération a changé (déconnexion) |
| `gesteEnCours` | (existante) Un autre geste est en cours sur ce devis : attendez qu’il finisse. | LU `devis.js:9177` |

« rien n’est parti » est vrai dans chaque refus : la feuille ne s'est pas
ouverte (DÉDUIT de l'ordre de `preparerLEnvoi`). Les libellés des pièces dans
les refus sont ceux des lignes (« L’attestation d’assurance décennale de
l’entreprise »…), sans leur parenthèse.

#### 4.5.4 Le message (si Q6 = A)

- objet : `Devis % — %` (le numéro ; le nom imprimé de l'entreprise) ; sans
  nom : `Devis %` ;
- corps, lignes séparées par une ligne vide :
  - en essai, en tête : `Document d’essai, sans valeur : ce devis a été préparé pendant l’essai d’Opus.`
  - `Bonjour,`
  - `Voici le devis n° % du %, au format PDF.` (sans pièce) ou `Voici le devis n° % du %, au format PDF, avec %.`
    — le numéro, le jour de la validation (l'instantané), puis les pièces
    en toutes lettres : `l’attestation d’assurance décennale de l’entreprise`,
    `l’attestation d’assurance décennale en cours`, `le justificatif du label « % »`,
    `le justificatif du label de %`, séparées par `, ` et ` et ` ;
  - le nom imprimé de l'entreprise (absent : rien).
- **aucune phrase de droit, aucun prix, aucun délai** : ce serait une seconde
  écriture d'un texte relu nulle part (J-E5) ; l'artisan le modifie dans
  l'application choisie.

### 4.6 `src/OpusApp.js`

`deconnexion` (LU `OpusApp.js:3246-3279`) : `effacerLesEnvois()` juste après
`effacerLesDocumentsOuverts()`, dans son `try`. F.7 (N18) fige cet ordre :
changé EN LE DISANT. Rien d'autre (la fiche s'ouvre déjà après « Valider et
numéroter » : `devisNumerote`, LU `OpusApp.js:4644-4655`).

### 4.7 `src/lib/devis.js` — deux textes deviennent faux

| clé | aujourd'hui (LU) | 2c-4 (si Q2 = A) |
|---|---|---|
| `listeVide` (`:9065`) | Vos devis restent ici, en brouillon ou validés. Rien ne part chez un client : l’envoi viendra dans une prochaine version d’Opus. | Vos devis restent ici, en brouillon ou validés. Un devis validé s’envoie à votre client depuis sa fiche, sur iPhone. |
| `ficheFige` (`:9089`) | Ce devis est validé : il ne se modifie plus. Rien n’a été envoyé à votre client. | Ce devis est validé : il ne se modifie plus. Opus ne garde pas trace de vos envois à votre client. |

Leurs copies en toutes lettres changent avec eux (`verifier-devis.mjs:18241`,
`:18263` ; `mesure-devis.mjs:11389`, `FIGE_4A`). Leur classement de N28bis
(clés « de 4a ») ne change pas : le nombre de clés reste 83.

### 4.8 La sonde (2c-4a) : `src/lib/essai-du-partage.js` et « Mes devis »

**`essai-du-partage.js`** (Opus Dev seulement ; chargé par
`__DEV__ ? require('../lib/essai-du-partage') : null`, jamais au niveau du
module, la forme que Metro retire du paquet publié, M0) :
- `ESSAIS_DU_PARTAGE` : trois essais, chacun écrit deux fichiers INVENTÉS dans
  `devis-envois/<jeton>/` — le PDF témoin de l'aperçu (`src/data/pdf-temoin.js`,
  déjà chargé sous `__DEV__`) et le logo de démonstration (`LOGO_DEMO`,
  `src/data/apercu-exemples.js:213`) :

  | essai | noms des fichiers | objet et message | effacement |
  |---|---|---|---|
  | A | `Devis DEV-2026-0001 (essai).pdf`, `Devis DEV-2026-0001 - Attestation decennale.png` | aucun | en quittant « Mes devis » |
  | B | les mêmes | un objet et un message d'essai | en quittant « Mes devis » |
  | C | `Devis DEV-2026-0001 (essai).pdf`, `Devis DEV-2026-0001 - Pièce d’essai.png` (accentué) | aucun | **dès la résolution** |

- `lancerUnEssai(cle)` : écrit les fichiers (`File.write` de l'octet décodé —
  la forme exacte de l'API, DÉDUITE, se lit dans le type à la construction),
  appelle `ouvrirLaFeuille` (l'enveloppe de §4.2, la même que 2c-4b), rend
  `{ success, activite, encoreLa }` brut ;
- ses textes (« Essai du partage — fichiers inventés », « Module de partage :
  présent », « … absent », « Dernier partage : succès % · activité % ·
  fichiers encore là % ») entrent dans `TEXTES_D_OPUS_DEV`, que H.2 refuse
  dans un fichier publié.

**Dans « Mes devis »** (`DevisScreen.js`, la zone des exemples, sous
`__DEV__ && STATUT === 'essai' && Platform.OS === 'ios'`) : la ligne du
module, trois `BtnOutline` (« Essai A », « Essai B », « Essai C ») et la
ligne du dernier résultat. Au navigateur et sur Android : rien.

### 4.9 La démonstration

Rien de nouveau (T16) : en démonstration, la fiche montre la phrase
`demonstration` à la place du bouton. La règle se tient sous `node` sur les
blocs de démonstration ET sur les 36 cas de `supabase/cas-instantane.json`
(la sortie de la vraie fonction de la base).

### 4.10 Le navigateur et Android

- **Navigateur** : `partage-devis.web.js` ; la fiche montre `surIphone` ;
  aucun bouton (mesure-devis le tient, §6.8). La feuille multi-fichiers
  n'existe pas au navigateur, et `react-native-web` n'a pas de
  `TurboModuleRegistry` (MESURÉ, `mesures-module/web-import.cjs`).
- **Android** : la même phrase ; `partageDisponible()` faux (la sonde exige
  `Platform.OS === 'ios'`). Opus Android n'est pas construit ; le paquet y
  convertit les `file://` par son `FileProvider` (LU), jamais éprouvé.

### 4.11 Le poids

MESURÉ dans un clone (lecture « module », exports iOS de 43 s) : +18 654
octets de `.hbc` pour le paquet chargé au geste. Le code d'Opus de 2c-4b
(l'envoi pur, l'écran, les textes) en ajoutera ; DÉDUIT : quelques dizaines de
Ko au total, sous une marge de 153 514 (GitHub, `3ed50ac`). La taille n'est
pas additive (TECHNIQUE-1) : elle se mesure à la fin, à conditions égales
(`TMPDIR` sous `/dev/shm`, vrai `node_modules`, `--clear`). Sous 15 000
octets de marge, on prévient le propriétaire AVANT de continuer (décision du
02/12). En 2c-4a, le paquet publié ne change pas (seul un fichier d'Opus Dev
atteint l'enveloppe).

---

## 5. Les garanties

Chacune est une propriété que le code tient et qu'un contrôle refuse de voir
cassée (§6, §7).

1. **Aucun fichier relu n'est donné sans être comparé** : le PDF du devis,
   taille ET MD5 = `bloc.document_octets` et `bloc.document_etag` (sans
   guillemets, en minuscules) ; chaque pièce, taille ET MD5 = l'objet relu par
   la liste de son dossier. Un eTag qui n'est pas un MD5 arrête l'envoi.
2. **Chaque téléchargement passe par une adresse de LECTURE signée NEUVE**
   (60 s), demandée au moment du geste, jamais gardée, jamais un
   téléchargement authentifié.
3. **Aucune pièce que la page ne cite pas** : la liste vient de
   `piecesCiteesParLaPage(bloc.instantane)`, la même fonction que la page —
   et, si Q5 = A, la seule exception est l'attestation décennale en cours,
   quand toutes celles du devis ont pris fin.
4. **Aucune pièce citée ne manque en silence** : une pièce absente, sans
   fichier, incomplète ou incontrôlable arrête l'envoi (Q4 = A) et la nomme.
5. **Rien ne part sans deux appuis** : « Envoyer à votre client » (télécharge),
   puis « Ouvrir la feuille de partage » (ouvre la feuille) ; la feuille
   elle-même demande le choix de l'artisan. Aucun `useEffect` n'appelle
   l'envoi.
6. **Jamais un lien** : toutes les adresses passées à la feuille sont des
   `file://` situés dans le dossier de CET envoi ; jamais une adresse signée,
   jamais `https`.
7. **Jamais `anchor`, jamais `saveToFiles`, toujours `failOnCancel: false`** ;
   les activités exclues sont exactement les deux identifiants complets de T6.
8. **Le module ne se charge qu'au geste, dans son enveloppe** : un seul
   `require('react-native-share')`, dans `partage-devis.js`, première
   instruction d'un `try`, après `Platform.OS === 'ios'` et la sonde ; rien ne
   le charge au démarrage ; la chaîne `'RNShare'` n'apparaît nulle part
   ailleurs dans `src/` ; le paquet web ne le contient pas.
9. **Aucun texte anglais à l'écran** : « User did not share », `activityError`
   et les rejets d'expo-file-system ne s'affichent jamais ; toute phrase vient
   de `TEXTES_DE_L_ENVOI` ou de `TEXTES_DE_LA_VALIDATION`.
10. **Opus ne dit jamais « envoyé », « reçu », « remis », « joint », « annexé »,
    « livré »** dans les textes de l'envoi (la règle de §8.3).
11. **Rien ne reste sur le téléphone au-delà de la fiche** : le dossier de
    l'envoi est effacé en quittant le volet, au démontage de la fiche, à
    l'ouverture de toute fiche d'un devis validé, au début de chaque envoi et
    à la déconnexion ; un refus efface ce qu'il a téléchargé.
12. **Une déconnexion pendant la préparation n'ouvre rien** : la génération
    est relue avant de rendre `pret` et avant d'ouvrir la feuille ; changée,
    le dossier est effacé.
13. **Le verrou du devis est pris pendant la préparation, et rendu dans un
    `finally`** ; il n'est jamais tenu pendant la feuille (une promesse qui ne
    revient pas ne bloque jamais « Supprimer »).
14. **Un résultat tardif ne change rien** : un jeton par séance d'envoi ; un
    résultat arrivé après « ‹ Devis » ou après le démontage est ignoré.
15. **Le bouton n'existe que sur l'iPhone, sur la vraie base, pour un document
    `range`** ; jamais au navigateur, sur Android, en démonstration, pour un
    document `a_ranger` ou `inconnu`.
16. **L'avertissement d'essai suit le BLOC** (`statut_document === 'essai'`),
    jamais `STATUT` d'aujourd'hui ; « (essai) » dans le nom aussi.
17. **La phrase de l'accord n'apparaît pas pour un client « pour son
    entreprise » valable, ni pour un bâtiment neuf confirmé** (L. 221-2 12°,
    L. 221-8 hors champ) ; elle apparaît dans tous les autres cas, réponse
    vide comprise (par prudence).
18. **Les noms des fichiers ne portent ni chemin, ni identifiant, ni nom du
    client** ; ils portent le numéro du devis ; ils sont en ASCII ; deux pièces
    n'ont jamais le même nom.
19. **La page ne change pas** : aucune version montée, B.15, les deux
    références des pages et les onze empreintes identiques.
20. **Aucune donnée nouvelle collectée** (Q2 = A, Q3 = A) : rien n'est écrit
    en base par l'envoi ; ni le destinataire, ni le message, ni l'activité
    choisie ne quittent le téléphone.
21. **Le message ne contient ni phrase de droit, ni montant, ni délai** (Q6 = A).
22. **La sonde n'entre pas dans le paquet publié** : `essai-du-partage.js` et
    ses textes sont absents des `.hbc` iOS et Android publiés.
23. **« Rouvrir le document » tient la même preuve que l'envoi** (taille ET
    MD5) et distingue « absent » de « réseau ».

---

## 6. Les contrôles

`npm run verifier` reste à **60 contrôles** (aucun nouveau script de
contrôle : les règles entrent dans les contrôles existants). `npm run
essais-sql` reste à 49 entrées si Q2 = Q3 = A (aucun SQL).

### 6.1 `scripts/verifier-imports.mjs`

- `ENVELOPPES['react-native-share']` = `['src/lib/partage-devis.js']`
  (LU `:301`), décidé dans le commit de 2c-4a ;
- `react-native-share` entre dans `interditsAuDemarrage` (LU `:517-523`) ;
  `src/lib/essai-du-partage.js` dans la liste des fichiers interdits au
  démarrage, à côté de `empreintes-apercu.js` ;
- `partage-devis` s'importe SANS extension (comme `devis-pdf`) ;
- **la forme de l'enveloppe** (le modèle de F.2 de `verifier-apercu`) : dans
  `partage-devis.js`, un seul `require('react-native-share')`, première
  instruction du bloc d'un `try`, dans une fonction, précédé dans cette
  fonction de `Platform.OS !== 'ios'` et de `TurboModuleRegistry.get('RNShare')` ;
  le jumeau `.web.js` ne le nomme pas ;
- **la garde nouvelle** : la chaîne `'RNShare'` (et `TurboModuleRegistry.get`
  sur elle) n'apparaît dans aucun fichier de `src/`, `App.js` ni `index.js`
  sauf `partage-devis.js` (MESURÉ qu'elle manque aujourd'hui :
  `mesures-module/vi-c.log`).

### 6.2 `scripts/verifier-devis.mjs` — une section « 2c-4 »

- **la parité de la règle des pièces** : sur les 36 cas de
  `cas-instantane.json`, les blocs de démonstration et des variantes adverses
  écrites dans le contrôle (au moins les 9 de la lecture « code » : deux
  décennales valables, décennale échue, `engage_decennale` faux, sous-traitant
  valable sans justificatif, labels des sous-traitants échus, signes sans
  certificat, « pour son entreprise », sous-traitance « Non » ; plus un
  photovoltaïque seul, un signe qui couvre deux travaux, deux signes pour le
  même travail, un sous-traitant au label pas dit), composer le document par
  la VRAIE composition et exiger : une ligne de décennale ⇔
  `decennale.length ≥ 1` ; pour chaque signe retenu, une phrase qui porte son
  intitulé, dans le même ordre ; pour chaque sous-traitant, une phrase qui
  porte sa raison sociale et « son justificatif à annexer » ; et l'égalité
  avec `faitsDeLApercu` (decennale, justificatifs) — pièce par pièce, jamais
  sur des nombres seuls ;
- `piecesADonner` : l'ordre, les genres, les chemins, `manquent`,
  `empreinteAttendue` (guillemets retirés, minuscules ; `null` pour un eTag à
  tiret ou de 31 caractères), `ok: false` sur un bloc sans numéro, sans chemin,
  ou d'une autre entreprise que son chemin ;
- `nomDuFichier` : chaque nom du tableau de §4.1.2 mot pour mot ; ASCII ;
  jamais le chemin ; l'extension par le type relu, puis par le chemin ; deux
  pièces jamais au même nom ; « (essai) » seulement si le BLOC dit `essai`
  (éprouvé avec `STATUT` à `'essai'` ET un bloc non essai, et l'inverse) ;
- `urlsPourLaFeuille` : refuse `https://…`, une adresse hors du dossier, une
  liste vide ;
- `issueDuPartage` : les quatre formes rendues par le natif (MESURÉES par
  `mesures-module/simulacre.cjs`), « User did not share », un rejet ;
- `messageDAccompagnement` : mot pour mot, avec et sans pièce, en essai ou
  non ; aucun « € », aucun chiffre de délai, aucun mot de la liste interdite ;
- `contenuDuVolet` : chaque étape, chaque texte mot pour mot (la copie en
  toutes lettres de `TEXTES_DE_L_ENVOI`), l'accord présent / absent selon la
  réponse valable et le bâtiment neuf, l'essai selon le bloc ;
- **`preparerLEnvoi` avec de faux outils** (comme F.4 de 4b), au moins :
  tout va bien ; module absent ; démonstration ; navigateur ; bloc illisible ;
  `manquent` ; verrou déjà pris ; une pièce absente de la liste ; un eTag à
  tiret ; le PDF de même taille mais d'un autre MD5 ; une pièce tronquée ; une
  404 sur le document ; une coupure réseau à chaque étape ; une déconnexion
  (génération changée) pendant la préparation ; une exception d'un outil ;
  Q5 (décennale finie, une en cours / aucune) — et à chaque issue : le verrou
  rendu, le dossier effacé sur un refus, aucune feuille ouverte, l'ordre des
  appels (adresse signée NEUVE à chaque préparation : deux préparations, deux
  demandes) ;
- **l'écran, lu dans l'arbre** (le modèle de F.6, F.8) : `ouvrirLaFeuille`
  n'est appelée que dans le gestionnaire d'un `onPress` du volet ;
  `preparerLEnvoi` que dans celui du bouton ; aucun `useEffect` ne les
  nomme ; le bouton n'est rendu que dans la branche `range` ET
  `Platform.OS === 'ios'` ET hors démonstration ; le volet remplace la fiche
  (aucune `FeuilleBas` ni `Modal` sur ce chemin) ; le démontage efface les
  envois ; aucun `e.message` ;
- **F.7 (N18)** : l'ordre de la déconnexion, `effacerLesEnvois()` compris —
  changé EN LE DISANT ;
- **F.8** : le bloc `try` de `rouvrir`, avec la comparaison MD5 — changé EN LE
  DISANT ; un scénario « même taille, autre contenu » refusé ;
- **B.1 / les copies** : `listeVide` et `ficheFige` nouvelles, en toutes
  lettres ;
- **B.4 ter** : les cinq props de `<FicheDevisValide>`, inchangées.

### 6.3 `scripts/verifier-stockage.mjs`

`LIST_PERMIS` devient une liste de deux permissions nommées et étroites :
`relireLeDocumentSupabase` sur `'devis'` (inchangée) et `lireUnePieceSupabase`
sur `'documents'` — chacune une seule fois dans `src/`. `remove` et
`download` restent interdits ; `createSignedUrl` sur `documents` est déjà
permis (LU `:105`). La fonction `compte` ne change pas (aucun espace créé).

### 6.4 `scripts/verifier-apercu.mjs`

- **B.15, les deux références des pages, H.6 : identiques** (la preuve de T8) ;
  aucun `--figer` ;
- **H.2** (LU `:9790-9802`) : inchangé, et sa liste d'imports refusés gagne
  `envoi-devis` (ni l'aperçu, ni la carte, ni la séance, ni les afficheurs
  n'envoient) ; `partage` y est déjà ;
- H.2 refuse aussi les textes de la sonde (`TEXTES_D_OPUS_DEV`) dans un
  fichier publié.

### 6.5 `scripts/verifier-legal.mjs`

- **la CGU « Vos devis »**, mot pour mot, avec la phrase ajoutée (§8.2) —
  changée EN LE DISANT, après l'accord du propriétaire ;
- **N24 réécrit** : le bloc d'historique qui suit `VERSION` commence par
  « /* JJ/12/2026 — ENVOYER UN DEVIS À SON CLIENT (étape 2c-4) » et nomme ses
  faits ; il est suivi de « VERSION PRÉCÉDENTE : '2026-12-17' » ; l'ancien N24
  devient « le bloc du 17/12 existe, suivi de '2026-12-05' » ;
- S64 : `VERSION` > `'2026-12-17'` et jamais après demain ;
- **une liste FERMÉE `TEXTES_2C4`** (les clés de `TEXTES_DE_L_ENVOI`,
  `listeVide`, `ficheFige`, le message, les phrases de §8) et **la règle de
  vocabulaire de 2c-4** (§8.3), avec ses contre-épreuves écrites dans le
  contrôle (les dix de la lecture « droit », MESURÉES justes par
  `mesures-droit/eprouver.mjs`) ;
- §E.2 : les phrases ajoutées en toutes lettres, à leur place ;
- N28bis : inchangé (83 clés) ; N28 : `TEXTES_4B` perd `listeVide` et
  `ficheFige` s'ils y figurent comme textes de 4b — à vérifier en
  construisant, changé EN LE DISANT.

### 6.6 `scripts/verifier-etats.mjs`

Le relevé des afficheurs d'erreur (la liste FERMÉE de 13 lignes, CLAUDE.md
09/12) : aucune ligne nouvelle dans `FicheDevisValide.js`, `envoi-devis.js`,
`partage-devis.js` ; et la forme `fetch failed:` jouée aussi sur le rejet de
`File.downloadFileAsync` tel que le simulacre le rend.

### 6.7 `scripts/lire-exports.mjs` (le job `verifier` de GitHub)

- 2c-4b : la marque `User did not share` (une chaîne du code du paquet,
  MESURÉE présente dans le `.hbc` iOS de la variante A) **présente** dans le
  `.hbc` iOS publié, **absente** du paquet web ; contre-épreuve : aucun fichier
  de `src/` ne l'écrit ;
- 2c-4a : la même marque **absente** du `.hbc` iOS publié (seul un fichier
  d'Opus Dev atteint l'enveloppe) ; en 2c-4b, la condition s'inverse, EN LE
  DISANT ;
- une marque de `essai-du-partage.js` (une chaîne de son code, jamais un
  commentaire) absente des `.hbc` publiés, présente dans le paquet de
  développement ;
- le plafond `PLAFOND_HBC_IOS = 8227733` (LU `:163`), inchangé.

### 6.8 `scripts/mesure-devis.mjs` (au navigateur, hors `npm run verifier`)

- la fiche d'un devis validé rangé, au navigateur : la phrase `surIphone`,
  AUCUN bouton « Envoyer à votre client » (`BOUTONS_HORS_DE_LA_FICHE`, LU
  `:11407`, inchangé) ; `ENVOI_PAS_ENCORE` change de sens (« l'envoi n'est pas
  un bouton au navigateur »), EN LE DISANT ;
- `FIGE_4A` = le nouveau `ficheFige` ; « Mes devis » vide : le nouveau
  `listeVide` ;
- la hauteur et les cibles de la fiche, inchangées au navigateur.

Le volet ne se mesure pas au navigateur (il n'y existe pas) : sa logique se
tient sous `node` (§6.2), son rendu sur l'iPhone (§6.11).

### 6.9 Les essais SQL

Aucun si Q2 = Q3 = A. Sinon, §3.3.

### 6.10 L'essai sur la vraie base (2c-4b, après les contrôles)

Avec l'accord du propriétaire, Opus fermé par prudence, par le chemin de
l'application (`curl`, la clé publiable et le jeton de chaque compte), trois
comptes jetables `…@exemple-opus.test` à Brest : un artisan A (régime réel ;
une décennale en PDF ; un signe de qualité dont le certificat est un JPEG ;
un sous-traitant avec justificatif en PDF), un artisan B, un particulier P ;
les deux preuves SIRET d'essai déjà en base (SIRET fictifs), réécrites pour
eux ; `enregistrer_vues` neutralisé au navigateur ; aucun jeton journalisé.

Ce qui se mesure, et comment :
1. A valide un devis (énergie cochée, sous-traitance « Oui », décennale
   « Oui ») par `apercu_du_devis` puis `valider_devis`, et range son document
   (un PDF envoyé par `curl` au chemin exact, puis `ranger_le_document`) ;
2. **`piecesADonner` sur le VRAI bloc** relu par l'API (`unDevisValide`,
   sortie passée à `node`) : trois pièces, les chemins de A ;
3. pour chaque pièce : la liste de son dossier (`POST /storage/v1/object/list/documents`)
   rend sa taille, son type et un eTag de forme MD5 ; une adresse signée NEUVE
   (`createSignedUrl`, 60 s) ; le fichier téléchargé par `curl` ; **`md5sum`
   = l'eTag relu**, la taille aussi ;
4. le PDF du devis : adresse signée neuve, `md5sum` = `document_etag` du bloc ;
5. deux adresses signées successives pour le même fichier : deux adresses
   différentes ; les journaux de la base (`edge_logs`) : aucun
   `cf_cache_status = HIT` pour elles (la règle du cache) ;
6. une adresse signée relue après 70 s : refusée ;
7. B : la liste du dossier de A rend `[]` ; `createSignedUrl` sur un chemin de
   A refusé ; P : idem ; un visiteur : 401 ;
8. une pièce ajoutée en `image/heic` (déclarée) : `nomDuFichier` rend `.heic`
   et `avisFormatImage` sort ;
9. au navigateur, A sur la fiche de son devis : la phrase `surIphone`, aucun
   bouton ;
10. Q5 = A : une décennale du devis passée à une date d'hier (éditeur SQL, sur
    la fiche jetable de A), une décennale en cours ajoutée : la préparation
    sous `node` (faux outils branchés sur les vraies réponses) l'ajoute ; sans
    elle, `refusDecennaleFinie` ;
11. le ménage par le chemin de l'application (`preparer_suppression_compte`,
    puis `/functions/v1/compte`), relevé de fin par la FORME identique au
    départ ; les journaux de la fonction `compte` sans « Ménage incomplet ».

Le journal est contrôlé par un second agent ; chaque comparaison garde ses
DEUX côtés (empreintes), jamais un booléen seul (la leçon de 2b-6).

### 6.11 Les questions de l'essai sur l'iPhone

#### 6.11.1 Après 2c-4a (la sonde), dans Opus Dev

1. « Mes devis » : la ligne dit-elle « Module de partage : présent » ?
2. « Essai A » : la feuille de partage s'ouvre-t-elle ? Quelles applications
   propose-t-elle ? « Enregistrer l’image » et « Attribuer à un contact »
   sont-ils absents ? « Imprimer » est-il là ?
3. Toujours « Essai A », par Mail à VOTRE adresse : les deux fichiers
   arrivent-ils ? Sous quels noms, sur votre PC et sur l'iPhone ?
4. Par Messages à vous-même, puis par WhatsApp (si vous l'avez) : les deux
   fichiers arrivent-ils ?
5. Recopiez la ligne « Dernier partage » après : un Mail envoyé ; un Mail
   ouvert puis annulé ; la feuille fermée sans rien choisir ; « Copier ».
6. « Essai B » (avec un objet et un message) : Mail montre-t-il l'objet et le
   message ? Par Messages et par WhatsApp, les deux fichiers sont-ils toujours
   là, ou seulement le texte ?
7. « Essai C » (effacé dès le retour) : par Mail, Messages et WhatsApp, un
   envoi arrive-t-il SANS pièce ?
8. Le nom accentué de l'essai C (« Pièce d’essai ») arrive-t-il intact sur
   votre PC ?
9. Mail propose-t-il de réduire la taille de l'image ?
10. Sur votre iPad (si vous en avez un) : la feuille s'ouvre-t-elle au centre ?

#### 6.11.2 Après 2c-4b, sur un brouillon d'essai créé exprès, validé, puis envoyé à vous-même

1. Sur la fiche du devis validé : « Envoyer à votre client » en premier, puis
   « Rouvrir le document » ?
2. Après l'appui : « Préparation du document et des pièces… », puis la liste
   de ce qui partira (le devis, et les pièces que le devis cite) ?
3. La phrase de l'essai et la phrase de l'accord sont-elles là ?
4. « Ouvrir la feuille de partage » : la feuille s'ouvre-t-elle avec tous les
   fichiers ?
5. Par Mail à vous-même : tout arrive-t-il, sous les bons noms, avec l'objet
   et le message ?
6. Après l'envoi : « Le devis est passé à l’application que vous avez
   choisie… » ?
7. La feuille fermée sans rien choisir : « Partage annulé. », et « Rouvrir la
   feuille de partage » la rouvre-t-il ?
8. En mode avion, avant l'appui : la phrase « Pas de connexion… », en
   français ?
9. « Rouvrir le document » marche-t-il toujours ?
10. Supprimez ensuite le devis d'essai depuis sa fiche : la suppression
    marche-t-elle comme avant ?

---

## 7. Le banc de sabotages prévu

Chaque sabotage est posé dans un `git clone` (jamais dans le dépôt, jamais
`pkill -f`), puis rejoué ; il doit être refusé par la vérification visée.
Puis les NEUTRALISATIONS (le défaut ET la vérification qui le garde,
retirés ensemble) disent ce qui n'a qu'une garde.

| n° | défaut posé | qui doit le refuser |
|---|---|---|
| S1 | `piecesCiteesParLaPage` oublie la décennale quand `engage_decennale` est vide | `verifier-devis` 2c-4 (parité, cas-instantane) |
| S2 | l'envoi prend les assurances de « Mon entreprise » au lieu du bloc | `verifier-devis` (variante « Mon entreprise » différente du bloc) |
| S3 | une décennale échue au jour de l'instantané est quand même donnée | `verifier-devis` (variante « décennale échue ») |
| S4 | un signe sans certificat est donné | `verifier-devis` (variante) |
| S5 | un sous-traitant sans justificatif est sauté en silence (hors `manquent`) | `verifier-devis` (variante) |
| S6 | l'ordre des pièces est inversé | `verifier-devis` (ordre comparé à la page) |
| S7 | l'extraction de la règle des pièces change une phrase de la page | `verifier-apercu` B.15 et les références |
| S8 | `nomDuFichier` garde le chemin rangé (l'identifiant du compte) | `verifier-devis` (noms mot pour mot) |
| S9 | l'extension tirée par `split('.')` du chemin | `verifier-devis` (type relu prioritaire ; chemin sans extension) |
| S10 | « (essai) » posé d'après `STATUT` au lieu du bloc | `verifier-devis` (bloc non essai, `STATUT` essai) |
| S11 | deux décennales reçoivent le même nom | `verifier-devis` (noms uniques) |
| S12 | le PDF du devis comparé à la taille seule (MD5 retiré) | `verifier-devis` (scénario « même taille, autre MD5 ») |
| S13 | l'eTag comparé avec ses guillemets, ou sans `toLowerCase` | `verifier-devis` (eTag `"ABC…"`) |
| S14 | un eTag à tiret accepté comme MD5 | `verifier-devis` |
| S15 | une pièce absente de la liste n'arrête pas l'envoi | `verifier-devis` (scénario) |
| S16 | une pièce tronquée acceptée | `verifier-devis` (scénario) |
| S17 | l'adresse signée gardée d'une préparation à l'autre | `verifier-devis` (deux préparations, deux demandes) |
| S18 | un téléchargement authentifié (`download()`) à la place de l'adresse signée | `verifier-stockage` (méthodes permises) |
| S19 | `list` sur `documents` dans une autre fonction, ou sur un autre espace | `verifier-stockage` (`LIST_PERMIS`) |
| S20 | `ouvrirLaFeuille` appelée dans un `useEffect` | `verifier-devis` (lu dans l'arbre) |
| S21 | `failOnCancel` retiré | `verifier-devis` (options en toutes lettres) |
| S22 | `anchor` ou `saveToFiles` passé | `verifier-devis` (liste fermée des options) |
| S23 | `excludedActivityTypes` en noms courts (`'saveToCameraRoll'`) | `verifier-devis` (identifiants exacts) |
| S24 | une adresse `https://` dans `urls` | `verifier-devis` (`urlsPourLaFeuille`) |
| S25 | `e.message` affiché dans le volet | `verifier-etats` (afficheurs, liste fermée) |
| S26 | `import Share from 'react-native-share'` en haut de `partage-devis.js` | `verifier-imports` (forme de l'enveloppe ; démarrage) |
| S27 | le `require` posé avant la sonde, ou hors du `try` | `verifier-imports` (forme) |
| S28 | `TurboModuleRegistry.get('RNShare').open(…)` appelé depuis la fiche | `verifier-imports` (garde `'RNShare'`) |
| S29 | `partage-devis` importé avec `.js` | `verifier-imports` (sans extension) |
| S30 | le jumeau web qui `require` le paquet | `lire-exports` (marque absente du paquet web) |
| S31 | `essai-du-partage.js` importé en haut de `DevisScreen.js` | `verifier-imports` (démarrage) et `lire-exports` (marque absente du `.hbc`) |
| S32 | la déconnexion n'efface pas les envois | `verifier-devis` F.7 |
| S33 | le démontage de la fiche n'efface pas | `verifier-devis` (lu dans l'arbre) |
| S34 | la génération n'est pas relue avant `pret` | `verifier-devis` (scénario déconnexion) |
| S35 | le verrou du devis gardé jusqu'à la fin de la feuille | `verifier-devis` (scénario promesse pendante : verrou libre) |
| S36 | le verrou du devis pas pris pendant la préparation | `verifier-devis` (scénario suppression concurrente) |
| S37 | le verrou pas rendu sur un refus (pas de `finally`) | `verifier-devis` (scénario refus : verrou libre) |
| S38 | le bouton rendu pour un document `a_ranger` | `verifier-devis` (branche lue dans l'arbre) |
| S39 | le bouton rendu au navigateur | `mesure-devis` (`BOUTONS_HORS_DE_LA_FICHE`) et `verifier-devis` |
| S40 | le bouton rendu en démonstration | `verifier-devis` |
| S41 | la phrase de l'accord pour un client « pour son entreprise » valable | `verifier-devis` (`contenuDuVolet`) |
| S42 | l'avertissement d'essai d'après `STATUT` | `verifier-devis` (`contenuDuVolet`) |
| S43 | `ficheFige` garde « Rien n’a été envoyé à votre client. » | `verifier-devis` (copie) et `mesure-devis` (`FIGE_4A`) |
| S44 | un texte de l'envoi dit « Devis envoyé » ou « bien reçu » ou « ci-joint » | `verifier-legal` (règle de 2c-4) |
| S45 | la CGU changée sans sa copie, ou sa copie sans la CGU | `verifier-legal` (mot pour mot) |
| S46 | `VERSION` montée sans bloc d'historique | `verifier-legal` N24 |
| S47 | Q5 : l'attestation en cours donnée sans MD5 | `verifier-devis` (scénario) |
| S48 | Q5 : toutes les décennales finies, aucune en cours, et la feuille s'ouvre | `verifier-devis` (scénario) |
| S49 | le message prérempli porte le total TTC | `verifier-devis` (message mot pour mot, aucun « € ») |
| S50 | un fichier écrit hors de `devis-envois/<jeton>/` | `verifier-devis` (`urlsPourLaFeuille`) |
| S51 | « Rouvrir » sans MD5 | `verifier-devis` F.8 |
| S52 | un résultat de feuille arrivé après « ‹ Devis » change l'écran | `verifier-devis` (scénario du jeton) |
| S53 | l'envoi ouvert dans une `FeuilleBas` | `verifier-devis` (lu dans l'arbre) |
| S54 | `envoi-devis` importé par l'aperçu | `verifier-apercu` H.2 |

Les neutralisations à jouer en plus : S12, S15, S20, S24, S35, S44 (le défaut
ET sa vérification) — celles qui restent vertes vont dans `docs/A-FAIRE.md`.

---

## 8. Les textes légaux à changer, et la `VERSION`

### 8.1 Ce qui devient faux ou incomplet (LU)

| où | aujourd'hui | avec 2c-4 |
|---|---|---|
| `legal.js:2507-2514` (« Les clients que vous enregistrez ») | « aucun écran d’Opus ne les montre à quelqu’un d’autre — ni à un autre artisan, ni à votre client… » | vrai à la lettre (aucun ÉCRAN), mais trompeur : le document part chez le client avec son nom et son adresse |
| `legal.js:2531` (branche du contrat) | « … ne les transmet à personne » | à relire contre le geste : c'est l'artisan qui transmet |
| `legal.js:2540-2584` (« À qui vos données sont transmises ») | Supabase, Cloudinary, l'État, VIES, Anthropic | rien ne dit que l'envoi passe par les applications de l'artisan |
| `legal.js:2735-2761` (« Cookies et traceurs ») | l'aperçu, le document fabriqué, le document rouvert | les fichiers téléchargés pour l'envoi |
| `legal.js:2310-2350` (« Pourquoi, et sur quelle base ») | — | le téléchargement pour l'envoi |
| `legal.js:1655` (CGU « Vos devis », approuvée le 16/12) | rien sur l'envoi | qui envoie, ce qu'Opus ne sait pas |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` (`:1853`) et sa forme du contrat (`:1862`) | le justificatif reste dans l'espace privé | il part chez le client avec le devis |
| « Ce que nous ne collectons pas » (`:2269`) | — | « Opus ne voit ni le destinataire ni le message » |
| « Ce que nous collectons » (`:1885`) | — | **inchangé** si Q2 = Q3 = A |

### 8.2 Les phrases, mot pour mot (proposées par la lecture « droit », §2.3, éprouvées par sa règle de vocabulaire)

- **CGU « Vos devis », à la fin** (à approuver par le propriétaire) :
  « Avec « Envoyer à votre client », c’est vous qui transmettez le document
  d’un devis validé et ses pièces, par l’application de votre téléphone que
  vous choisissez ; Opus ne l’envoie pas lui-même, et ne sait pas s’il est
  arrivé. »
- **« À qui vos données sont transmises », après Anthropic** : « Quand vous
  envoyez un devis à votre client, Opus ne le transmet à personne : votre
  téléphone ouvre sa feuille de partage, et c’est l’application que vous
  choisissez qui l’achemine, selon ses propres conditions. »
- **« Les clients que vous enregistrez », branche affichée, après « … ils
  partent entièrement avec votre compte. »** : « Le document d’un devis validé
  porte le nom et l’adresse de votre client : quand vous le lui envoyez,
  c’est vous qui le faites, par l’application de votre téléphone que vous
  choisissez ; Opus ne l’envoie à personne. »
- **sa branche du contrat** (3e personne ; « l’artisan », l'exception déjà
  nommée) : « Le document d’un devis validé porte le nom et l’adresse du
  client ; c’est l’artisan qui le lui transmet, par l’application de son
  téléphone qu’il choisit : l’éditeur ne l’envoie à personne. »
- **`SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE`, à la fin** : « Quand vous envoyez
  à votre client un devis qui la nomme, son justificatif part avec lui. » (et
  sa forme à la 3e personne dans la branche du contrat).
- **« Cookies et traceurs », après la phrase du document rouvert** (la forme
  finale dépend de la sonde, T13) : « Le document d’un devis que vous envoyez
  à votre client, et ses pièces, y sont téléchargés le temps de l’envoi : Opus
  les efface quand vous quittez la fiche du devis, au prochain envoi, et au
  plus tard à votre déconnexion. L’application que vous choisissez pour
  l’envoyer en garde sa propre copie, selon ses règles. »
- **« Pourquoi, et sur quelle base »** : « Télécharger sur votre téléphone le
  document d’un devis validé et ses pièces, pour que vous les envoyiez à
  votre client : exécution du contrat. »
- **« Ce que nous ne collectons pas »** : « Quand vous envoyez un devis, Opus
  ne voit ni le destinataire ni le message. »

Aucune de ces phrases ne cite un article : `mentions-sources.json` ne change
pas (la page non plus).

### 8.3 La règle de vocabulaire de 2c-4

La règle de 4b (LU `scripts/verifier-legal.mjs:4725-4762`) **sauf** le nom
« envoi » (le geste existe désormais, et c'est l'artisan qui le fait),
**plus** : une réception affirmée (« a reçu », « a été reçu », « est bien
arrivé ») ; « Opus envoie / enverra / a envoyé / transmet » sans négation ;
« livré », « délivré » ; « joint(e)(s) », « annexé(e)(s) », « ci-joint ».
Exceptions nommées : « vérifiez votre réseau », et « l’artisan » dans la
branche du contrat. Même frontière de mot que 4b (`(?<![\p{L}_])`, jamais
`\b`). MESURÉ par la lecture « droit » : 42 textes proposés, aucun mot
interdit, dix contre-épreuves justes (`mesures-droit/eprouver.mjs`). Elle
s'applique à la liste fermée `TEXTES_2C4` (§6.5) ; « joindre » (l'infinitif)
reste permis.

### 8.4 La `VERSION`

`VERSION = '2026-12-JJ'` — la date du commit des textes, jamais plus loin que
le lendemain, jamais la même qu'un texte précédent (LU `legal.js:97-103`).
Suivie d'un bloc d'historique « /* JJ/12/2026 — ENVOYER UN DEVIS À SON
CLIENT (étape 2c-4) » qui nomme ses faits (le geste de l'artisan ; ce qu'Opus
ne voit pas ; les fichiers téléchargés et leur effacement ; le justificatif
d'un sous-traitant qui part ; « RIEN D'AUTRE : aucune donnée collectée » si
Q2 = Q3 = A ; « LA MÊME LIMITE » : aucun écran ne fait ré-accepter les
conditions, Q3 du 10/12), puis « /* VERSION PRÉCÉDENTE : '2026-12-17'. */ ».

---

## 9. Les risques, et ce qui ne se vérifie pas ici

### 9.1 Ce qui pourrait arrêter l'étape

- **`RNShare` absent d'Opus Dev**, ou la feuille qui ne s'ouvre pas : la sonde
  le dit ; plan B (§3.5), une reconstruction. NON MESURÉ : « il a compilé, il
  n'a jamais tourné ».
- **Une application qui perd une pièce** quand plusieurs fichiers de types
  mélangés (PDF et JPEG) partent ensemble, ou quand un message les
  accompagne : « plusieurs fichiers, un seul envoi » n'est vrai qu'autant que
  l'application le permet (DÉDUIT, lecture « droit » §1.3). La sonde le
  mesure pour Mail, Messages, WhatsApp ; on le dira à l'artisan s'il le faut.

### 9.2 Ce qui pourrait tromper sans rien casser

- **La promesse qui ne revient jamais** (quatre cas lus dans le natif) : le
  volet reste en `feuille` ; « ‹ Devis » reste actif. Tenu par le code,
  jamais vu.
- **Une `Modal` qui s'ouvre d'elle-même** (la fenêtre qui propose de nommer
  l'agent, `FenetreAgent`) pendant l'ouverture de la feuille : la
  présentation pourrait être refusée (DÉDUIT) ; même parade.
- **Effacer trop tôt** : une extension tierce peut lire les fichiers après
  avoir rendu la main (DÉDUIT) — d'où l'effacement à la sortie de la fiche,
  et la mesure de l'essai C.
- **Mail Drop** : au-delà de 20 Mo, Mail peut remplacer les pièces par un
  lien iCloud — un lien n'est pas un support durable (DÉDUIT ; l'avis le
  dit). Aujourd'hui, le cas réel pèse environ 8,5 Mo (MESURÉ par la forme :
  76 514 + 8 132 170 octets, plus le PDF du devis).
- **La réduction d'image de Mail** sur une attestation photographiée
  (DÉDUIT ; l'avis le dit ; la sonde le mesure).
- **Un HEIC chez un client sous Windows** (DÉDUIT) : aucun n'existe aujourd'hui
  (MESURÉ : 6 PDF et 2 JPEG dans `documents`), mais Fichiers et la
  Photothèque en laissent entrer (LU `src/lib/media.js:272-281`, `:348-361`).
- **Une pièce remplacée par un client modifié** (une adresse d'envoi signée
  `x-upsert`, STO-2, MESURÉ sur `devis` le 14/12, DÉDUIT sur `documents`) :
  la comparaison à l'objet relu prouve « objet ACTUEL », pas « objet du jour
  de la validation ». Seule l'option D de la lecture « code » (figer les
  empreintes des pièces à la validation) le fermerait ; hors de 2c-4 (§10).
- **La date de l'attestation « en cours »** (Q5) se juge au jour de Paris du
  TÉLÉPHONE : un téléphone à l'heure fausse peut se tromper d'un jour (la
  famille « deux jours, deux horloges » de 2b-3).
- **Le compte du frère** : une vraie entreprise ; un devis d'essai envoyé à
  un vrai client vaut-il offre malgré « sans valeur » ? (J-E8). L'avertissement
  et la parole du propriétaire sont les seules gardes.
- **Les métadonnées du PDF validé** (Creator, Producer, écrites par iOS, que
  le tampon garde, LU `src/lib/tampon-valide.js:135-142`) partiront chez le
  client : elles peuvent nommer « Opus Dev » et la version d'iOS ; aucune
  donnée du client (DÉDUIT). Le cahier de 2c-1 voulait les décider avant
  2c-4 (K-m9) : à relever sur un vrai document validé, puis décider.

### 9.3 Ce qui ne se vérifie PAS ici (dit comme tel)

- la feuille de partage elle-même, son contenu, son ordre, VoiceOver sur
  elle (elle est d'iOS) ;
- le nom reçu chez le client, par chaque application ;
- ce que rend `success` pour chaque activité ;
- le temps d'un téléchargement et d'un MD5 de 10 Mo sur l'iPhone (DÉDUIT :
  quelques dizaines de millisecondes pour le MD5, sur le fil JavaScript) ;
- les erreurs exactes de `File.downloadFileAsync` sous iOS (coupure, 404) ;
- l'iPad (la bulle centrée sans flèche, LU `RNShare.mm:394-401`) ;
- Android : jamais construit ;
- la lecture qu'un juriste ferait de chaque phrase (§8, et les J-E).

---

## 10. Ce qui n'est pas fait dans 2c-4, et pourquoi

| ce qui n'est pas fait | pourquoi |
|---|---|
| le formulaire de rétractation en fichier à part (si Q7 = A) | Opus ne sait pas encore prouver quelle page du PDF est le formulaire ; J-V3, J-E10 au juriste. La promesse de 2c-2 (DR8, DR10) devient « plus tard », dite dans CLAUDE.md et A-FAIRE |
| « jointe » / « annexé » sur la page | la page est figée à la validation ; recomposer après l'envoi changerait le document validé (§1.3) ; C10, J-E4 au juriste |
| une trace des envois (si Q2 = A) | Opus ne sait pas si l'envoi a eu lieu |
| l'accord du client recueilli et daté (si Q3 = A) | une case cochée par l'artisan ne prouve pas l'accord du client ; J-E2 |
| l'exemplaire daté « signé par les parties » (L. 221-9) | il vient APRÈS la signature : le lot de la signature (J-V6). Le rappel à l'écran (P10 de la lecture « droit ») attend la relecture du juriste |
| la signature du client dans Opus | un lot à part, après 2c-5 |
| une boîte e-mail Opus | décidé : la feuille de partage d'abord (`docs/A-FAIRE.md:6745-6752`) |
| la conversion des images en PDF (si Q8 = A) ; la normalisation des pièces à l'envoi dans « Mon entreprise » | un module à écrire et à éprouver ; une pièce d'un devis validé ne change de toute façon plus. La normalisation à l'envoi des pièces futures est un petit lot à part |
| figer les empreintes des pièces à la validation (option D) | elle change `valider_devis`, sa forme figée, l'essai 55 et les procédures ; la règle « personne ne remplace un fichier de `documents` » tient contre l'application |
| CONTRE-SEC-1 côté base, et un recomptage des crochets à l'envoi (T15) | une migration ; seul un client modifié y arrive |
| SEC-3 (OP032 pour un fichier que la page ne cite pas), CTL-8 (la phrase d'OP029) | deux migrations ; ne mordent pas aujourd'hui |
| SEC-4 du blocage (T14) | l'envoi passe hors d'Opus |
| l'écran de ré-acceptation des CGU | décision Q3 du 10/12 : une petite étape à part, avant le premier vrai devis |
| la réponse à J-V1, et les drapeaux `MENTIONS_RELUES_*` | au juriste ; condition du premier VRAI envoi |
| un envoi depuis le navigateur ou Android | la feuille multi-fichiers n'existe que sur l'iPhone ; Opus Android n'est pas construit |
| un lien envoyé au client | jamais : un lien n'est pas un support durable (PLAN-DEVIS.md:2926) |
| un état « envoyé » dans « Mes devis » | Opus ne le sait pas (Q2) |
| ranger les devis remis, et la version 2 | 2c-5 |
| les métadonnées Creator / Producer (K-m9) | à relever sur un vrai document validé, puis décider (§9.2) |

---

## Annexe — les fichiers que 2c-4 touche

| fichier | livraison | ce qui change |
|---|---|---|
| `src/lib/partage-devis.js`, `src/lib/partage-devis.web.js` | 2c-4a | nouveaux : l'enveloppe et son jumeau |
| `src/lib/essai-du-partage.js` | 2c-4a | nouveau, Opus Dev seulement |
| `src/screens/DevisScreen.js` | 2c-4a | la zone d'Opus Dev : la sonde |
| `src/lib/empreintes-apercu.js` | 2c-4a | `TEXTES_D_OPUS_DEV` gagne les textes de la sonde |
| `scripts/verifier-imports.mjs`, `scripts/verifier-apercu.mjs`, `scripts/lire-exports.mjs` | 2c-4a | l'enveloppe, la garde `'RNShare'`, les marques |
| `src/lib/document-devis.js` | 2c-4b | `piecesCiteesParLaPage`, appelée par la composition (aucun document changé) |
| `src/lib/envoi-devis.js` | 2c-4b | nouveau, pur |
| `src/lib/types-fichiers.js`, `src/screens/ConversationScreen.js` | 2c-4b | `poidsLisible` déménagée |
| `src/lib/api.js` | 2c-4b | `lireUnePiece`, `adresseDUnePiece` |
| `src/lib/devis-pdf.js` | 2c-4b | « Rouvrir » : MD5 et « absent » |
| `src/screens/FicheDevisValide.js` | 2c-4b | le bouton, le volet |
| `src/OpusApp.js` | 2c-4b | la déconnexion efface les envois |
| `src/lib/devis.js` | 2c-4b | `listeVide`, `ficheFige` |
| `src/data/legal.js` | 2c-4b | §8, `VERSION`, historique |
| `scripts/verifier-devis.mjs`, `-stockage`, `-legal`, `-etats`, `-apercu`, `scripts/mesure-devis.mjs` | 2c-4b | §6 |
| `supabase/schema.sql` | — | **inchangé** (sauf Q2/Q3 = B) |
