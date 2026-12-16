# Reprise de 2c-3b-4b — les notes de la vérification d'ensemble (16/12/2026, 7 h)

Recopiées telles quelles. Elles décrivent la construction PERDUE : ses fichiers, ses fonctions, ses textes, ses mesures.


Dépôt `/home/user/opus-project`, branche `claude/vibrant-heisenberg-gfibrv`,
HEAD `452c55d` (= `f70d338` + le verrou de semver 7.8.6 / 6.3.2). L'arbre de
travail porte les étapes A, B, C, D, Dbis, E, F et les trois contrôles fermés
par le banc, NON commités. Cette étape n'a RIEN construit et n'a modifié AUCUN
fichier du dépôt : elle a seulement fait tourner les contrôles, les essais,
les exports et les mesures. Aucun commit, aucun `git add`, aucun `git stash`,
aucun `git checkout`, aucun push ; aucune lecture ni écriture sur Supabase.

Tout le travail lourd dans `/dev/shm/fin` (TMPDIR à moi dessous, jamais un
chemin qui contient celui du dépôt), retiré à la fin par son chemin absolu.
Les journaux gardés : `livraison-4b/fin-sorties/` (même dossier que ces
notes).

## 1. Les chiffres (tout MESURÉ ici, le 16/12/2026 vers 6 h-7 h, heure de Paris)

| vérification | résultat |
|---|---|
| `npm run verifier` (`TMPDIR=/dev/shm/fin/tmp`) | **CODE 0**, « ✔ Les 60 contrôles passent, en 138.4 s. » — aucun « n'a pas pu se lancer », `verifier-adresse` (réseau) vert du premier coup, la ligne « Relire » de `verifier-devis` (instable à la charge, notes-banc §4) verte |
| le linter (`npx eslint . -f json`) | **32 alertes** (29 erreurs, 3 avertissements, toutes `react-hooks/*`), **0 `no-undef`** — le cliquet |
| `npm run essais-sql` (une grappe PostgreSQL 16.15 neuve, ICU 153.121, glibc 2.39, Node 22.23.4) | **CODE 0**, « ✔ Les 49 essais rendent ce qu’ils rendaient. » — **49 entrées** : 37 essais, 9 procédures à deux sessions, 3 parités (`parite-cas-remise` 237 cas, `parite-cas-instantane` 36, `parite-cas-validation` **56** — 48 à HEAD). Essai 55 : 44 erreurs attendues, 294 valeurs ; essai 56 : 15 et 134. Un avertissement, attendu : « 15 fichier(s) lu(s) par les essais ne sont pas commités — GitHub jouera la version COMMITÉE » → après le commit, `npm run essais-sql -- --comme-github` |
| `node scripts/generer-cas-validation.mjs --verifier` | **CODE 0**, « correspond à ce que la base rend (56 cas) » |
| `node scripts/generer-cas-remise.mjs --verifier` | **CODE 0**, 237 cas |
| `node scripts/generer-cas-instantane.mjs --verifier` | **CODE 0**, 36 cas |
| les quatre exports, comme le job GitHub (`CI=1`, iOS avec `--clear`, Android, navigateur avec `--source-maps`, iOS `--dev`, chacun dans `/dev/shm/fin/exp/paquet-*`, journal par `tee`, `pipefail`) | les quatre **CODE 0**, un « Exported » et **zéro « Import stack »** chacun |
| `node scripts/lire-exports.mjs --dans /dev/shm/fin/exp` | **CODE 0** |
| **le `.hbc` iOS publié** | **8 055 119 octets · plafond 8 227 733 · marge 172 614** (E : 8 055 120 ; F : 8 055 121 — quelques octets de bruit, la longueur du TMPDIR est écrite dans le `.hbc`, notes-contre-mesure §0) |
| `npm run mesure-apercu` (navigateur, démonstration, mon serveur `expo start --web -c --port 8131`, `CI=1`, sans `.env`) | **CODE 0, 568 justes, 0 en échec** ; la feuille garde **80 %** (518/644) à 393 × 852 et **65 %** (234/360) à 320 × 568 (Classique à 320 × 568 : 65 %) ; **II.11, AVEC le bouton** : **80 %** (514/644) et **64 %** (230/360) |
| `mesure-devis`, `SEULEMENT='^2c-3b-4'` (les sections 4a et 4b), même serveur | **CODE 0, 62 justes, 0 en échec** : « Le démarrage » 3, 4a 27 (8 + 8 + 4 + 7), 4b 30, la fin 2. 4b : le bouton 44 × 361 à 393 × 852, 44 × 288 à 320 × 568 ; « Classique » → « Pour valider, revenez à « Épuré »… » ; la confirmation exacte (« le 16/12/2026 », « 30 jours », la ligne d'essai) et « Annuler » ; la chaîne TENUE contre « ‹ Devis », la flèche de retour, « Accueil », « Découvrir » (la cloche est absente de l'écran de la saisie : rien à essayer) ; la fiche « DEVIS DEV-2026-0003 », « Document à ranger », la phrase en ROUGE rgb(180, 67, 43) ; « Mes devis » avec « Mme Martin, Total TTC 2 098,80 €, document à ranger » ; la pastille « Validé » sur l'encre rgb(26, 27, 25) |
| serveur Expo | groupe 23486, arrêté par `kill -- -23486` ; grappe privée des générateurs (`/dev/shm/fin/pg`, port 5433, socket dans `/dev/shm`) arrêtée par `pg_ctl stop` et retirée |

Remarque de machine : le serveur PostgreSQL d'autrefois sur `/tmp:5433`
n'existe plus (une socket morte depuis le 24/11 : « Connection refused ») —
les générateurs ont tourné sur une grappe privée à moi, `PGHOST` dans
`/dev/shm` (leur garde BS-8 l'accepte : un chemin absolu).

## 2. Le dépôt (MESURÉ)

- `git status --short` : **34 entrées** — 33 fichiers suivis modifiés et un
  non suivi, `src/lib/validation-devis.js` (522 lignes). `git diff --stat` :
  33 fichiers, **5 196 insertions, 391 suppressions** (plus les 522 lignes du
  fichier neuf).
- **`supabase/schema.sql` INCHANGÉ** : `git diff --quiet -- supabase/schema.sql`
  rend 0. Aucune migration.
- `package.json` et `package-lock.json` : hors du diff (le verrou de semver
  est déjà dans HEAD).
- **Aucun caractère invisible AJOUTÉ** : dans les 5 718 lignes ajoutées (le
  diff et le fichier neuf), 0 ligne avec `c2 a0` (U+00A0), `e2 80 af`
  (U+202F), `e2 80 8b` (U+200B), `ef bb bf` (BOM), ni `e2 80 87`, `e2 81 a0`,
  `e2 80 8c`, `e2 80 8d`. Le motif éprouvé : il trouve les 8 lignes à
  insécables déjà dans `scripts/mesure-devis.mjs` à HEAD (notes-D §3), et un
  U+200B fabriqué.
- **Aucun identifiant de modèle, aucune donnée personnelle** dans les lignes
  ajoutées : la seule occurrence de « claude » est le nom du fichier
  `CLAUDE.md` dans un commentaire ; aucune adresse e-mail, aucun numéro à
  14 chiffres, aucun numéro de téléphone, aucune adresse hors de
  `http://localhost:${PORT}` (les scripts de mesure), aucune référence du
  projet Supabase.
- **`VERSION` de `legal.js` = `'2026-12-16'`**, la date du jour à Paris
  (`TZ=Europe/Paris date +%F` → 2026-12-16, 07:01 CET), suivie du bloc
  d'historique « 16/12/2026 — VALIDER ET NUMÉROTER UN DEVIS… » et de
  `/* VERSION PRÉCÉDENTE : '2026-12-05'. */` (l.91). **Si le commit part le
  17/12 ou plus tard (heure de Paris), changer `VERSION` ET la date du bloc
  dans le même commit** (S64 et N24 ne le voient pas).

### Les fichiers touchés par 4b (liste exacte, et l'étape qui les a touchés)

Application :
- `src/lib/validation-devis.js` **(neuf)** — A (`peutValider`,
  `confirmationDeLaValidation`, `validerEtRanger`, `rangerDepuisLaFiche`)
- `src/lib/devis.js` — A (textes, `estDejaRange`, `etatDuDocumentLu`,
  `resumeDuBloc`, `fichiersARetenir`, `issueDeLaSuppression`,
  `relireLaSuppression`, `issueInconnue`), C (`avecLesBlocs`), Dbis
  (`aideValider` retirée), E (`AIDE_VALIDITE`)
- `src/lib/etapes-apercu.js` — A (`phraseDeLEnregistrement`), B
  (`etat.validation`, `faitsDeLaPage` + `logoEntier`, `pourValider()`), D
  (`bandeWebValide`), E (`numeroEtDate`)
- `src/lib/composition-apercu.js` — B (`faits.logoEntier`)
- `src/lib/fabrication-apercu.js` — B (PAGE-4)
- `src/lib/api.js` — C (valider, ranger, envoyer, relire, retirer, la
  projection de `devis_figes`, l'aperçu de démonstration, les crochets des
  jumeaux, `documentRetire`)
- `src/lib/storage.js` — C (`envoyerLeDocumentDuDevis`, l'état du document)
- `src/lib/devis-pdf.js`, `src/lib/devis-pdf.web.js` — C
  (`documentDejaFabrique`, `ouvrirLeDocumentRange`,
  `effacerLesDocumentsOuverts`, la génération des fichiers)
- `src/data/devis-demo.js` — C (les jumeaux, le point d'arrêt de mesure)
- `src/components/ApercuDevis.js` — D (le bouton, la confirmation, la
  chaîne), Dbis (piste B)
- `src/components/CarteApercu.js` — D
- `src/components/AfficheurPdf.web.js` — D (PAGE-7)
- `src/screens/SaisieDevisScreen.js` — B (un commentaire), D (le verrou
  `validationRef`, la chaîne, la passation)
- `src/OpusApp.js` — D (`devisNumerote`, la déconnexion)
- `src/screens/FicheDevisValide.js` — D (CODE-3, Rouvrir, Ranger)
- `src/screens/DevisScreen.js` — D (décisions 3 et 4)
- `src/data/legal.js` — D (une phrase anticipée), E (tous les textes,
  `VERSION`)
- `src/lib/emetteur.js` — E
- `src/components/MonEntreprise.js` — E
- `src/components/icons.js` — Dbis (pC, les icônes par sous-chemin)

Données de parité :
- `scripts/generer-cas-validation.mjs` — C (et D)
- `supabase/cas-validation.json` — C (48 → 56 cas)
- `supabase/essais-attendus/parite-cas-validation.txt` — C (`cas: 56`)

Contrôles et mesures :
- `scripts/verifier-devis.mjs` — A, C, D, Dbis, E, F, banc (F.6 bis)
- `scripts/verifier-apercu.mjs` — B, D, Dbis, E, F (G.8)
- `scripts/verifier-legal.mjs` — C, D, E, banc (`CLES_4A`)
- `scripts/verifier-stockage.mjs` — C, D, banc (le message de N2)
- `scripts/verifier-emetteur.mjs` — E
- `scripts/verifier-etats.mjs` — F (N13)
- `scripts/verifier-imports.mjs` — Dbis (la garde de l'index des icônes)
- `scripts/verifier-tva.mjs` — E
- `scripts/mesure-apercu.mjs` — D, Dbis, E, F (II.11)
- `scripts/mesure-devis.mjs` — D, E, F (la section 4b)

**Fichiers touchés par CETTE étape : aucun dans le dépôt.** Hors du dépôt :
`/dev/shm/fin/` (retiré), `livraison-4b/fin-sorties/` (journaux gardés), ces
notes.

## 3. Aucun contrôle réparé

Rien n'a rougi : aucun contrôle n'a eu à être réparé.

## 4. Les textes nouveaux à montrer au propriétaire (relevés dans A, B, C, D, Dbis, E, F, banc)

### 4.1 Textes du PLAN (ni dans le cahier ni approuvés), à l'écran

- `motifsNonLus` : « La liste « Pour le remettre » n’a pas pu être lue avec
  cet aperçu : fermez-le et rouvrez-le pour valider ce devis. »
- `marqueursSurLaPage` (décision 5, A1) : « Cette page porte encore une
  mention à compléter, entre crochets : corrigez-la avant de valider ce
  devis. »
- `validationEnCours` : « Validation en cours : attendez la fin avant de
  quitter ce devis. »
- `suppressionEchecDevisSansDocument` : « Ce devis n’a pas pu être supprimé :
  il reste validé. Réessayez la suppression. »
- `documentTropLourd` : « Le document de ce devis dépasse 10 Mo : il ne peut
  pas être rangé dans votre espace privé. Votre devis, lui, est validé. »
- `bandeWebValide` (PAGE-7, au navigateur seulement) : « Page du devis, sans
  ses pages A4 ni leurs marques : le document se fabrique sur iPhone. »
- `CE_QUE_GARDE_UN_DEVIS_VALIDE` (en tête de « Mon entreprise », lecture ET
  édition — plan É-3 ; le cahier disait `FicheEmetteur`) : « Un devis déjà
  validé garde ce qui était écrit ici le jour de sa validation. »
- « Cookies et traceurs » gagne « au plus » (É-22) : « … s’il n’a pas pu
  l’être, il y reste au plus jusqu’à ce qu’il le soit… ».

### 4.2 Textes NEUFS des étapes (ni dans le cahier ni dans le plan)

- A — `pasValide` : « Ce devis n’est pas validé : » (le début du refus quand
  un enregistrement bloque la validation ; la suite est celle de l'aperçu,
  par exemple « Ce devis n’est pas validé : 1 ligne n’est pas encore en
  base. Une ligne n’est pas encore enregistrée : l’envoi continue, mais rien
  ne garantit qu’il aboutira. »).
- B — `PHRASES_DU_DEVIS_VALIDE.module` : « [module] Cette version d’Opus ne
  sait pas encore fabriquer ce document : mettez Opus à jour. Votre devis,
  lui, reste validé. »
- B — `PHRASES_DU_DEVIS_VALIDE.moduleAbsent` (le texte du plan §B.3, avec le
  préfixe « [module] » et rangé sous `moduleAbsent`, pas `module`) :
  « [module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur,
  arrêtez le serveur (Ctrl+C), lancez « npm ci », puis « npx expo start
  -c ». Votre devis, lui, reste validé. »
- C — les libellés des délais, composés en « <libellé> ne répond pas (plus
  de N secondes). » : « La validation du devis », « Le rangement du
  document », « La relecture du document », « Le retrait du document »,
  « Le téléchargement du document », « L’envoi du document ».
- C — `Erreur ${status}` (`storage.js`) : le repli d'un refus du stockage
  sans corps lisible ; il peut atteindre l'écran si `messageClair` ne
  reconnaît pas le statut.
- C — réutilisé à deux places neuves : « Session expirée. Reconnectez-vous
  et réessayez. »
- C — en ANGLAIS, voulu, démonstration seulement (`devis-demo.js`, sous
  `__DEV__`) : « new row violates row-level security policy » (imite la
  base ; `messageClair` le traduit).

### 4.3 Ce qui change à l'écran sans texte nouveau (à lui dire)

- **L'aide du bouton (`aideValider`) n'est plus à l'écran** (D, repli du
  plan, puis Dbis : retirée du code) ; la confirmation dit tout ce qu'elle
  disait.
- **Le bouton « Valider et numéroter » est collé au filet**, sans air
  au-dessus (piste B, décision 7) ; « Détails de la fabrication » (Opus Dev
  seulement) est désormais la DERNIÈRE ligne du dépliant « Ce que montre cet
  aperçu ». Captures : `Dbis-captures/bouton-320x568.png`,
  `phrase-320x568.png`.
- **Aucun bandeau après « Ranger le document »** dans la fiche (écart
  accepté du plan : `onDocumentRange` à la place d'`onBandeau`) ; la fiche
  se relit, « Mes devis » se relit.
- Les choix de PLACE de l'étape E : « Votre base de postes aussi ; … » vient
  après la phrase du compteur ; dans la phrase des sous-traitants, « le »
  renvoie à « une entreprise » ; la forme CONTRAT des clients porte
  désormais une phrase en « vous » (celle des sous-traitants, identique dans
  les deux formes) ; le paragraphe nouveau des clients est après celui de
  la garantie ; `numeroEtDate` dit « pas celui où vous l’enverrez »,
  `AIDE_VALIDITE` « ni celui où vous l’enverrez » ; la règle de vocabulaire
  ne juge que les textes de 4b (« Si vous êtes artisan, » reste ailleurs).

### 4.4 Textes du CAHIER visibles pour la première fois à l'écran (rappel ; seule la CGU « Vos devis » a été approuvée, le 15/12)

Le bouton « Valider et numéroter » ; la confirmation (« Valider et numéroter
ce devis ? », son corps, la ligne d'essai, « Annuler ») ; les quatre étapes
(« Enregistrement avant de valider… », « Validation… », « Fabrication du
document… », « Rangement du document… ») ; « Devis validé : % » ;
`coupureValidation`, `documentNonRange`, `envoiCoupe`,
`fabricationSurIphone`, `ouvrirSurIphone`, « Rouvrir le document »,
« Ranger le document », `telechargementImpossible`, `documentAbsent` ; les
phrases d'absence du bouton (`pasSurCetAppareil`, `mettreAJour`,
`basePasPrete`, `completer`, `presentationInconnue`,
`revenirALaPresentation`, `logoNonLu`, `logoIncomplet`) ; et les textes
légaux de §6.7 (« Ce que nous collectons », « Combien de temps », « Pourquoi,
et sur quelle base », « Les clients que vous enregistrez »,
`CE_QUI_RESTE_D_UN_CLIENT`, les sous-traitants, `EXCLUSIONS_DE_L_EXPORT`,
`CE_QUI_EST_GARDE`, « Bloquer quelqu’un », « Une décision automatique »,
`AIDE_VALIDITE`, `numeroEtDate`, les cinq textes de la présentation).

Étape F et banc : aucun texte nouveau dans l'application (seulement des
libellés de vérifications, jamais affichés).

## 5. Ce qui n'est PAS vérifié (plan v2 §K, et ce que les notes y ajoutent)

- **Rien sur l'iPhone** : la fabrication du document, son envoi
  (`File.upload`), « Ranger le document », « Rouvrir le document »
  (`File.downloadFileAsync`), la chaîne complète jusqu'au bandeau vert
  « Devis validé : … », le geste de retour d'iOS pendant la chaîne,
  VoiceOver, le texte agrandi, Hermes, Yoga, la part de 60 % sous WebKit
  (mesurée sous Chromium seulement : 64 % à 320 × 568 avec le bouton).
- **`sessionType: 'foreground'` hors ligne** (l'échec rapide) : DÉDUIT de la
  documentation du paquet.
- **La flèche JSON de PostgREST** (décision 4 (a), la projection de
  `devis_figes`) et **`storage.list` avec `search`** (CODE-3) : DÉDUITS, à
  éprouver à l'essai réel.
- **`AbortController` qui arrête l'envoi NATIF** : DÉDUIT.
- **L'attente au pire pendant la chaîne** (≈ 273 s, aucune sortie permise) :
  DÉDUITE, non mesurée.
- **L'arrière-plan** : un iPhone en veille pendant l'envoi fait échouer
  l'étape 4 (voulu) ; une application TUÉE pendant la chaîne laisse un devis
  numéroté sans document (« à ranger »).
- **`cache-control: no-cache`** : que le stockage le garde, DÉDUIT ; à
  relire dans la LISTE à l'essai réel.
- **La génération des fichiers** : éprouvée par de faux outils sous `node` ;
  la course réelle (une fabrication qui finit pendant la déconnexion) n'est
  jouée nulle part.
- **CONTRE-SEC-1** : la règle 8 (A1) ne protège que l'application ; un appel
  direct à `valider_devis` passe encore. **SEC-3** : non corrigé (OP032 trop
  strict, du côté sûr).
- **La cloche pendant la chaîne** : absente de l'écran de la saisie, rien à
  essayer ; **le compte des requêtes pendant la chaîne** : en démonstration,
  seul le cadre témoin le dit.
- **Les neutralisations** : S10 (`fige_le_devis`) n'est tenu que par l'essai
  55 et la parité — `npm run verifier` seul ne le voit pas, seuls
  `npm run essais-sql` et GitHub ; S63 ter : la section D.2 de
  `verifier-devis` reste la seule garde ; et une vingtaine de sabotages ne
  sont refusés que par UNE vérification (notes-banc §2).
- **La ligne « Relire » de `verifier-devis`** rougit à la charge (4 contrôles
  à la fois), jamais seule : verte ici ; à rendre stable (attendre
  l'événement, pas une durée).
- **Le poids** : mesuré ici à 172 614 de marge ; seule la mesure de GitHub
  après le commit fait foi.
- **La pièce de l'éditeur SQL** (`preparer_suppression_compte`, CON-1) :
  hors de 4b ; sans elle, la validation et la suppression du compte peuvent
  s'interbloquer sur la vraie base (40P01).
- **Le droit** : J-V1 attend un juriste ; aucun vrai devis ne se valide pour
  un vrai client avant sa réponse. La CGU « Vos devis » n'a été relue par
  aucun juriste. L'écran de ré-acceptation des conditions n'existe pas
  (décision Q3 du 10/12).
- **La relecture adverse unique** de 4b : elle n'apparaît dans aucune des
  notes lues (A à F, banc) — à faire si elle n'a pas eu lieu, avant le
  commit (la règle « Accélérer »).

## 6. Ce qui reste, dans l'ordre

1. (si elle n'est pas faite) la relecture adverse unique de 4b, et ses
   corrections ;
2. le commit (chemins NOMMÉS, un par un, le fichier neuf compris), avec
   `VERSION` à la date du commit à Paris ; puis
   `npm run essais-sql -- --comme-github` ; puis le push, et la lecture des
   deux jobs GitHub (le poids de GitHub fait foi) ;
3. **avant que le bouton serve sur un vrai devis** : la pièce de l'éditeur
   SQL collée par le propriétaire dans Supabase → SQL Editor (le fichier
   `../construction-1/migration/v3/sortie/m1-editeur.sql`), puis relue par
   son md5 (`771f8a4335f8ace3f8f189ea65127f2b` attendu ;
   `b5267c6b8a529d707908d5f4da9a8661` aujourd'hui) ;
4. l'essai sur la vraie base (comptes jetables) et sur l'iPhone ;
5. la documentation (CLAUDE.md, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`) et
   l'archive du cahier (`docs/CAHIER-LOT-2C-3B.md`) après l'essai sur
   l'iPhone.

## 7. Brouillon du message de commit (sans identifiant de modèle)

```text
2c-3b-4b : « Valider et numéroter » — le bouton, sa confirmation et sa chaîne ; « Ranger » et « Rouvrir le document » ; les textes et leur VERSION

AUCUNE MIGRATION : supabase/schema.sql ne change pas, la vraie base porte
déjà tout (2c-3b-1 et 2c-3b-3). Aucun module natif, aucun paquet nouveau :
git pull, puis npx expo start -c. Opus Dev n'est pas reconstruit.

AVANT QUE LE BOUTON SERVE SUR UN VRAI DEVIS : la pièce de l'éditeur SQL de
2c-3b-1 (preparer_suppression_compte, CON-1) doit être collée par le
propriétaire dans Supabase → SQL Editor, puis relue par son md5. Sans elle,
une validation et la suppression du compte du même artisan peuvent
s'interbloquer sur la vraie base (40P01). Et aucun vrai devis ne se valide
pour un vrai client avant la réponse d'un juriste à J-V1 : tout reste en
essai, « Document d’essai — sans valeur » sur chaque page.

Ce qui est construit :
- src/lib/validation-devis.js (neuf, pur) : peutValider (neuf règles, dont
  la page qui porte encore un crochet — décision 5, A1), la confirmation
  datée par l'instantané, la chaîne validerEtRanger (enregistrer → valider →
  fabriquer → envoyer → ranger ; après le numéro, aucun échec ne ramène au
  brouillon ; OP003 = passation, jamais « Réessayer ») et
  rangerDepuisLaFiche ;
- un verrou unique (validationRef), lu en tête de sortir, de fermerCarte et
  de changerPresentationApercu : pendant la chaîne, aucune sortie de la
  saisie, la déconnexion comprise ;
- l'aperçu : le bouton (44 points, sous le document), la confirmation, les
  étapes, la phrase qui dit pourquoi le bouton manque ; « Détails de la
  fabrication » (Opus Dev) en dernière ligne du dépliant (décision 7,
  piste B) ;
- la fiche d'un devis validé : CODE-3 (l'objet relu dans la liste du
  stockage), « Rouvrir le document » (le fichier téléchargé, jamais
  l'adresse signée), « Ranger le document » ;
- « Mes devis » : la pastille « Validé » en noir (décision 3) ; le client et
  le libellé du total FIGÉS, par une seconde lecture de devis_figes
  (décision 4, sans migration) ;
- l'envoi du document : POST, sans x-upsert, Content-Type application/pdf
  exact, cache-control no-cache, sessionType foreground, 60 s ;
- les icônes chargées par sous-chemin (pC, décision 6), et une garde contre
  l'index de @expo/vector-icons ;
- les textes du cahier §6.7 : la CGU « Vos devis » (décision 1), la
  collecte, la durée, la base légale, les clients, les sous-traitants,
  l'export, les cookies, le blocage, la décision automatique,
  AIDE_VALIDITE, numeroEtDate, la présentation, la phrase de tête de
  « Mon entreprise » ; VERSION = '2026-12-16' ;
- les jumeaux de démonstration et la parité de la validation (56 cas,
  régénérés par la vraie base).

MESURÉ (conteneur, 16/12) : npm run verifier, les 60 contrôles, code 0 ;
le linter à 32, 0 no-undef ; npm run essais-sql, 49 entrées, code 0 ; les
trois générateurs --verifier (56, 237, 36 cas), code 0 ; les quatre exports
et lire-exports, code 0 ; .hbc iOS 8 055 119 octets, marge 172 614 sous
8 227 733 ; mesure-apercu 568 justes, 0 en échec (la feuille garde 64 % à
320 × 568 et 80 % à 393 × 852 AVEC le bouton) ; mesure-devis, sections 4a
et 4b, 62 justes, 0 en échec (la chaîne tenue contre « ‹ Devis », la
flèche, deux onglets ; la fiche « Document à ranger » en rouge ; « Mes
devis » avec le client figé) ; le banc : 51 sabotages, tous refusés après
la fermeture de deux trous (S57b, N28bis). Au navigateur, la chaîne
s'arrête après le numéro (la fabrique y est web) : « Document à ranger ».

PAS MESURÉ : rien sur l'iPhone — la fabrication, l'envoi, le rangement,
« Rouvrir », la chaîne jusqu'au bandeau vert, le geste de retour d'iOS,
VoiceOver ; ni sur la vraie base — la projection de devis_figes par la
flèche JSON, storage.list avec search, cache-control relu dans la liste.
Le poids qui fait foi est celui que mesurera GitHub.
```

(Le message ne porte aucune ligne d'attribution ni aucun identifiant de
modèle, comme la tâche le demande ; s'il faut des lignes de fin, c'est au
moment du commit, pas dans ce brouillon.)
