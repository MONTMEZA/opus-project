# Plan reconstruit de 2c-3b-4b — « Valider et numéroter » (v2, après la critique `8-critique.md`)

Écrit le 16/12/2026 au soir (heure de Paris). La v1 (`44a8fed`) a été
critiquée (`8-critique.md`, `94a0f2a` : 2 graves, 14 moyens, 22 mineurs).
Chaque point de la critique a été **vérifié** avant d'être pris : relu dans le
code à `94a0f2a` (le code de `src/` et de `scripts/` est celui de `a545e3f`,
4a compris), et, pour la base, relu par sa FORME seulement, par le connecteur
`SupabaseLecture` (md5 des corps, droits, comptes ; aucun contenu de ligne,
aucune écriture). Cette v2 remplace la v1 ; la v1 reste dans l'historique git.

Le plan est écrit pour qu'un agent reconstruise chaque étape **sans rien
deviner** : chaque fonction a sa signature, ses entrées, ses sorties, ses
issues et la vérification qui la tient ; chaque texte affiché a sa clé, son
texte mot pour mot, sa place et son statut.

Sources : les fichiers 1 à 6 et 8 de ce dossier ; `CLAUDE.md` (« Valider et
numéroter un devis — étape 2c-3b ») ; `docs/A-FAIRE.md` (« Après l'étape
2c-3b-0 » à « -4a ») ; `docs/PLAN-DEVIS.md` 10.34 ; le code ; la vraie base
(§2).

**Preuves** — MESURÉ : fait tourner ou compté ici ; LU : lu dans le code, avec
le fichier et la ligne (à `94a0f2a`) ; DÉDUIT : raisonné, non éprouvé.

---

## La critique, point par point — et ce que la v2 en fait

Verdict : **juste** (vérifié, pris tel quel ou mieux), **en partie** (le fond
est juste, un détail ne l'est pas), **faux** (et pourquoi). La colonne de
droite dit où vit la correction dans ce plan.

### Les deux graves

| point | verdict, et la preuve relue | ce que la v2 en fait |
|---|---|---|
| **G-1** la CGU « Vos devis » dit faux | **juste**. LU : `supabase/champs-instantane.json` n'a ni le téléphone, ni l'e-mail, ni les notes du client (`client.nom`, `.type`, `.siret`, `.adresse`, `.code_postal`, `.ville` seulement) ; `devis_compteurs.pro_id … on delete cascade` (`schema.sql` 55.1, l.19483) : un compte supprimé emporte son compteur ; 4a dit déjà « …ne sera redonné à aucun autre devis de ce compte » (`suppressionFaite`, `suppressionCorps`, MESURÉ sous `node`) | §E.1 : un texte nouveau, à faire approuver (la question au propriétaire) ; `confirmationCorps` dit « de ce compte » (§A.6) |
| **G-2** après un envoi coupé, « Ranger le document » ne réussit jamais | **juste**. MESURÉ sur la vraie base deux fois (CLAUDE.md, M2 le 07/12 : « le même chemin une seconde fois : 400, `{"statusCode":"409",…"KeyAlreadyExists"}` » ; 2c-3b-3 le 14/12 : « 400 · 409 : rien de remplacé ») ; les 413 et 415 arrivent aussi dans un 400 (M2). LU : `envoiTelephone` (`storage.js` l.212) ne juge que `resultat.status` ; `ranger_le_document` est idempotent (`deja: true`, l.20333) et relit lui-même l'objet du stockage. La construction perdue l'avait (N4, `3-banc.md`) ; la v1 avait gardé le nom `estDejaRange` en lui donnant un autre rôle | §C.2 : `estDejaLa(statut, corps)`, pure, dans `storage.js` ; un « déjà là » passe à `ranger` (§A.3, §A.4) ; N4 revient au banc (F.9) |

### Les quatorze moyens

| point | verdict, et la preuve relue | ce que la v2 en fait |
|---|---|---|
| **M-1** les gardes du bouton remettent CODE-1 | **juste**. LU : la séance appartient à la saisie (`seanceApercuRef`, `setSeanceApercu`, `setCleCarte`, `SaisieDevisScreen.js` l.2510-2545) ; un changement de présentation REMONTE la carte (`setCleCarte`) et `dansLaPresentation` reprend la même lecture (`etapes-apercu.js` l.941-951) : une issue gardée dans la carte se perd à l'aller-retour | §D.1 et §D.3 : l'issue appartient à la LECTURE, gardée par la saisie avec un jeton de lecture ; la garde du bouton lit l'issue ; « Refaire l’aperçu » est une fonction de la saisie (`refaireLApercu`), pas de la séance |
| **M-2** §D.3 rappelle `peutValider` dans la saisie | **juste** (la v1 se contredisait : §A.1 et F.3 posent UNE porte ; N23 du banc perdu la refusait) | §D.3 : la carte passe `onValider(decision)` ; la saisie juge `decision`, sans rappeler `peutValider` |
| **M-3** la chaîne ne dit pas d'où vient le bloc, ni qui lit le logo | **juste**. LU : `valider_devis` rend `{ numero, remis_le, annee, rang, deja }` (`schema.sql` l.20002, l.20106), jamais le bloc ; `composerLeDevisValide` LÈVE sans la clé `logo` (`composition-apercu.js` l.313-314) et sans le logo lu quand le bloc en a un (l.367-370) | §A.3 : après le numéro, `relireLeDevisValide` (c'est `api.unDevisValide`, qui EXISTE déjà et lit le devis et son bloc, `api.js` l.3968) puis `lireLeLogo` ; garantie 4 réécrite ; le faux `fabriquer` de F.4 lève sans `logo` |
| **M-4** sur l'iPhone, une fabrication refusée dirait « se fabrique sur iPhone » | **juste** | §A.3 : `fabricationSurIphone` au navigateur seulement ; sur l'iPhone, `fabricationRefusee` (NOUVEAU) suivie de la phrase de la fabrication |
| **M-5** une présentation enregistrée inconnue passe la règle 7 | **juste**. LU : `enregistreeConnue` rend `null` pour une clé inconnue et la séance pose `presentationInconnue: true` (`etapes-apercu.js` l.339, l.841-842) ; l'aperçu montre alors « Épuré » ; `null ?? 'epure'` passait ; `composerLeDevisValide` refuse ensuite (`presentation_inconnue`, l.359-361) | §A.1, règle 7 : `presentationInconnue === true` d'abord |
| **M-6** `numberOfLines={2}` coupera des phrases | **en partie**. MESURÉ ici (Chromium 1243, Inter 400 du dépôt, 288 px) : `presentationInconnue`, `basePasPrete`, `motifsNonLus`, `marqueursSurLaPage` de la v1 tiennent sur **2** lignes à 11 et à 12 px (la critique en comptait 3) ; `logoIllisible` en prend bien 3, et `coupureValidation` 3 (la critique : 4). Le risque est réel pour deux phrases sur six, et la mesure dépend de la largeur exacte : la correction est gardée | §A.6 : chaque phrase de la rangée est COURTE, MESURÉE ici à 2 lignes au plus à 288 px en 11 ET 12 px (la plus longue : 441 px sur une ligne, 77 % des deux) ; `coupureValidation` en bandeau seulement ; II.11 mesure chaque phrase dans la vraie application |
| **M-7** S64 « égale à la date du commit » rougirait GitHub le lendemain | **juste**. LU : les autres blocs disent `VERSION >= '<date du lot>'` (`verifier-legal.mjs` l.325, 514, 1326…) et `VERSION <= demainUTC` (l.2382-2386) ; S64 perdu : « VERSION est plus récente que celle de M2 » | §F.3 : S64 = `VERSION > '2026-12-05'` ; B16 « passée » = une date ≤ 2026-12-05 |
| **M-8** trois commits rougiraient, et §D.7 contredit la construction perdue | **juste**. LU : H.2 fige CINQ clés de `faitsDeLaPage` (`verifier-apercu.mjs` l.10243-10249) ; « 2c-3b-2 » fige le corps d'`effacerLesDevisValides`, son appelant unique, l'ordre `api.signOut(` < effacer < `onSortie(` (`verifier-devis.mjs` l.6603-6620) — **et aussi la LIGNE d'import d'`OpusApp`** (`/^\s*fabriqueDuTelephone, composerPourLApercu, policesDuDevis, effacerLesDevisValides,$/m`, l.6613), que la critique ne nomme pas | §D.7 garde l'ordre d'aujourd'hui ; §11 nomme, commit par commit, chaque contrôle existant qui change (et la v2 en trouve d'autres : V2-d) |
| **M-9** « devis en préparation » gardé, contraire à la construction perdue (S62) | **juste**, avec une conséquence que la critique ne voit pas : douze vérifications de `verifier-legal` s'ancrent sur la chaîne « devis en préparation » (V2-b) | §E.2 : « vos devis, en préparation ou validés, … » ; les ancres changent dans le MÊME commit |
| **M-10** « Ce que nous collectons » dit moins que la copie figée | **juste**. MESURÉ (`champs-instantane.json`) : 148 chemins, 35 marqués « non » imprimés (dont la provenance du n° de TVA, le texte d'une déclaration sur l'honneur, la date de confirmation du chantier neuf, les chemins des justificatifs) | §E.2 : la copie dite entière, dont ces faits |
| **M-11** `issueDeLaSuppression` à l'envers, et la base ne donne pas le fait | **juste**. LU : `supprimerDevisValideSupabase` rend `{ ok: false, etape: 'devis' }` sans dire si un document est parti (`api.js` l.3985-4002) ; un retrait d'un chemin absent répond 200 et une liste vide (MESURÉ le 14/12, STO-5) ; `issueDeLaSuppression` dit `suppressionEchecDevis` pour toute étape `devis` (`devis.js` l.9383) | §A.6 et §C.1 : `documentRetire: data.length > 0` ; la phrase selon `documentRetire === true` (N15, N20) |
| **M-12** la pièce de l'éditeur SQL est perdue | **juste — et mieux que la critique ne le dit** : refaite depuis `schema.sql`, elle est le fichier perdu à l'OCTET près. MESURÉ : le bloc `create or replace function public.preparer_suppression_compte() … $$;` de `schema.sql`, suivi d'un saut de ligne, fait **3 982 octets, md5 `dae2e98b192847c1f75739139780fc33`** — exactement ceux du fichier perdu (`1-resume-de-la-session.md`, tâche #76) ; le corps fait `771f8a4335f8ace3f8f189ea65127f2b`. La vraie base porte toujours `b5267c6b8a529d707908d5f4da9a8661` (MESURÉ ce soir) | §2.1 : la recette, ses deux empreintes, et l'empreinte si l'éditeur change les fins de ligne |
| **M-13** « E s'écrit, mais ne part pas » contredit la règle qui protège | **juste** | la question de la CGU est posée MAINTENANT ; l'étape E est poussée dans tous les cas, avec « CGU « Vos devis » : à approuver » dans son message (§11) |
| **M-14** la carte d'un devis validé garde le libellé du total d'aujourd'hui | **juste**. LU : `libelleTotal = regime === 'reel' ? 'Total TTC' : 'Total'` pour toutes les cartes (`DevisScreen.js` l.153) ; `docs/A-FAIRE.md` (« Après 2c-3b-4a ») le rattache à la décision sur ÉCRAN-1 — c'est la décision 4 du 15/12 (« Afficher le nom figé ») | §C.1 et §D.6 : la projection lit aussi le régime figé ; **sans question** au propriétaire : c'est l'application du même principe que sa décision 4 (on montre ce qui est FIGÉ), à lui montrer dans la liste |

### Les vingt-deux mineurs

| n° | verdict | ce que la v2 en fait |
|---|---|---|
| 1 (38 ou 39 clés) | juste : la table v1 en comptait 39 | 41 clés de 4b, comptées dans la table de §A.6 |
| 2 (F.0, les imports) | juste. LU : `PREFIXE_MANQUE` dans `emetteur.js` l.1598, `PRESENTATIONS` dans `devis-html.js` l.133, `jourFrancais` PRIVÉE dans `document-devis.js` l.220 | `validation-devis.js` importe six fichiers, nommés (§A) ; la date se lit par `dateFrancaise` (`entreprise.js`, MESURÉ identique à Paris, aux Antilles, à Kiritimati sur des dates seules) ; les crochets se comptent dans la composition (§B.2), pas dans `validation-devis.js` ; on ne touche pas `document-devis.js` |
| 3 (`AIDE_VALIDITE`, « ni ») | juste | §E.3 |
| 4 (`numeroEtDate`, « celle … pas celui ») | juste | §E.3 |
| 5 (« ouvrez ce devis dans « Mes devis » ») | juste : la passation ouvre déjà la fiche | §A.6 : « touchez « Ranger le document » » |
| 6 (`logoNonLu` tourne en rond pour un fichier absent, PAGE-10) | juste. LU : `lireLeLogo` rend `adresse` pour toute erreur de l'adresse signée (`storage.js` l.262-265), rangée sous `reseau` | §C.2 : un 404 rend `introuvable` ; la règle 8 le range avec l'illisible (`logoAChoisir`) |
| 7 (une seule fonction « entier/tronqué ») | juste | §B.2 : `etatDuLogoLu(logo)` exportée, appelée par `faitsDeLApercu` ET `composerLeDevisValide` |
| 8 (`passationFaite`, et la signature) | juste. LU : `passationFaite` l.1048, l.1275, l.2221 ; `onDevisValide(devisVu, phrase)` | §D.3 : la passation de la chaîne passe par `passationFaite` ; une prop nouvelle `onDevisNumerote(r)` |
| 9 (40P01, 57014, 42501, PGRST202) | juste | §A.3 : genre `reessayable` (40P01, 57014), `refus` `revenir` (42501, PGRST202) |
| 10 (N25, N26) | juste | §A.3 : trop lourd → la paire EFFACÉE ; un refus HTTP de l'envoi dit `documentNonRange`, jamais `envoiCoupe` |
| 11 (N21, « Présentation » pendant la chaîne) | juste | §D.1 |
| 12 (la purge du début de geste) | juste. LU : `devis-pdf.js` l.46-58 | §C.3 : `purgerLesDevisValides(garder)` ; et la phrase « Cookies » est réécrite pour être vraie dans tous les cas (§E.2) |
| 13 (« Six éléments ») | juste : l'aperçu y est déjà décrit HORS du compte de six (LU, `legal.js` l.2578-2593) | §E.2 : le document d'un devis validé rejoint la phrase de l'aperçu, hors du compte ; « Six » ne change pas, et la v2 dit pourquoi |
| 14 (la même phrase deux fois) | juste. LU : `CE_QUI_RESTE_D_UN_CLIENT` est servie aux deux branches (`legal.js` l.2360, l.2381) | §E.2 : une seule écriture, dans `CE_QUI_RESTE_D_UN_CLIENT`, sans « vous » |
| 15 (SIRET et type du client figés) | juste | §E.2 : « le nom, le numéro SIRET et l’adresse du client » |
| 16 (« jamais donné deux fois » → « dans votre compte ») | juste | §E.2 |
| 17 (`RENDUS_DE_DEMONSTRATION` en dur) | juste | §C.1 : dérivé de `VERSION_INSTANTANE` et `VERSIONS_DU_RENDU` |
| 18 (la parité : pas de `retirer_objet`, des gestes en double) | juste. LU : la suite couvre déjà le rangement sans objet, le brouillon, « déjà », un autre eTag (`generer-cas-validation.mjs` l.253-312) ; aucun geste ne change la seule TAILLE, ni ne retire l'objet | §C.4 : 16 gestes qui ajoutent une preuve, et le geste `retirer_objet` des deux côtés |
| 19 (« Reprendre le brouillon » déjà fait) | juste. LU : `ligneDesDevisDeLaDemande` (`devis.js` l.9253) | retiré des tâches |
| 20 (une confirmation `null`, un appui muet) | juste | §A.1 : règle 10 (la DERNIÈRE : placée en règle 2, un devis sans validité dirait « base pas prête » au lieu de « complétez ») |
| 21 (les points ouverts de 4a non nommés) | juste | §13 |
| 22 (une garde qui MESURE l'index) | juste. LU : `@expo/vector-icons/build/Zocial.js` porte la chaîne `'zocial'` | §0, étape 0 : `lire-exports` refuse `zocial` dans le `.hbc` iOS, présence MESURÉE avant pC et absence après |

### Les questions de la critique (§6)

| question | ce que la v2 en fait |
|---|---|
| 1. la CGU | **posée au propriétaire**, avec le texte v2 (§E.1) |
| 2. la validation au navigateur | **pas une décision du propriétaire** (aucune de ses réponses n'en parle) : `CLAUDE.md` range « la validation se fera sur l'iPhone seulement » parmi ce que la SESSION a tranché sans question, mais le cahier v2 prévoyait `fabricationSurIphone` — « Devis validé : %. Son document se fabrique sur iPhone… », une issue qui n'existe que si l'on valide au navigateur (texte du cahier, `2-notes-de-fin.md` §4.4) — et la construction perdue l'a fait. La v2 garde le cahier : seul Android est refusé ; la phrase de `CLAUDE.md` sera corrigée à la documentation de fin. Rien ne change pour lui : il n'ouvre Opus que dans Opus Dev, sur son iPhone |
| 3. les textes après un refus, et les phrases courtes | des TEXTES à montrer (§12), pas une décision : les phrases courtes appliquent sa décision 7 (« la phrase sur deux lignes au plus ») |
| 4. le libellé du total | l'application de sa décision 4 (§D.6), à lui montrer |
| 5. la pièce de l'éditeur SQL | un geste à lui demander (§2.1), pas une décision : le fichier est refait à l'octet près |

### Ce que la v2 trouve en plus (la critique ne les voit pas)

| id | constat, et sa preuve | où c'est corrigé |
|---|---|---|
| **V2-a** | §D.3 de la v1 : « le verrou (`validationRef.current` ou **une carte ouverte** → rien) ». Or le bouton vit DANS la carte de l'aperçu, ouverte : écrit ainsi, rien ne se validerait jamais. LU | §D.3 : `carteRef.current !== CARTE_APERCU` |
| **V2-b** | MESURÉ (`grep`) : douze vérifications de `verifier-legal` s'ancrent sur « devis en préparation » (l.1531-1532, 1551-1555, 1677, 3243, 3312, 3367, 3488, 3659, 3686, 3881 — `PHRASE_DEVIS` en toutes lettres —, 3890, 3918). M-9 les fait toutes rougir | §E.2 et §11 : les ancres deviennent « devis, en préparation ou validés », dans le commit E, en le disant |
| **V2-c** | LU (`verifier-legal.mjs` l.3211-3240) : les quatre colonnes de la validation (`annee`, `rang`, `numero`, `remis_le`) ne sont « en attente de leur phrase » que tant qu'AUCUN fichier de `src/` n'appelle `valider_devis`. Le commit C de la v1 (api.js) l'appelle : `verifier-legal` rougit à C, et l'étape E de la v1 venait APRÈS. Et la vérification qui les nomme ne lit que la PREMIÈRE phrase des devis (de l'ancre au premier « . ») : un mot posé dans une phrase suivante n'est pas vu | §11 : **E passe avant C** ; §E.2 : « son numéro et sa date de validation » DANS la phrase des devis ; les quatre colonnes passent de `NOMMEES_QUAND_ON_VALIDERA` à `NOMMEES_DEVIS` (les DÉPLACER, CTL-6) |
| **V2-d** | des contrôles de 4a qui disent « pas encore 4b » et que la v1 ne nomme pas. LU : `verifier-devis` D.3 ter (la fiche : ni « Rouvrir », ni « Ranger le document », ni valider, aucun texte écrit à la main, l.18768-18790), D.3 bis (`issueDeLaSuppression`, l.18756), D.2 / D.2 bis / D.2 ter (la suppression, son jumeau, l.18572-18705), D.6 (la carte d'un devis validé sans nom, l.18893), la pastille (`valide: C.accent2`, l.6837) ; `verifier-apercu` G.7 (« aucun bouton « Valider et numéroter » dans les écrans », l.11462-11470) ; `mesure-devis` (`RIEN_DE_4B`, l.11355, hors `npm run verifier`) | §11, commit par commit |
| **V2-e** | la v1 nomme `TEXTES_DES_SOUS_TRAITANTS.tiers` ; la constante s'appelle `TEXTES_SOUS_TRAITANTS` (`emetteur.js` l.2231). LU | §E.3 |
| **V2-f** | la v1 range le HTML de la page dans l'état de la séance pour compter les crochets : il porte le logo en base64 (jusqu'à 2,8 Mo), déjà gardé dans la lecture. DÉDUIT | §B.2 : la composition rend un NOMBRE, `crochets` ; la séance ne garde que lui |
| **V2-g** | §E.2 de la v1 : la phrase des sous-traitants « identique dans les deux » branches dit « vous » dans la branche du CONTRAT, qui parle de l'artisan à la troisième personne — le défaut que mineur 14 demande de ne pas aggraver | §E.2 : une phrase par branche, ajoutée aux deux constantes qui existent |
| **V2-h** | `motifsNonLus` (texte du plan perdu) dit « fermez-le et rouvrez-le » quand la rangée porte déjà « Refaire l’aperçu » | §A.6 : « refaites l’aperçu », à montrer |
| **V2-i** | le fiche au navigateur : la v1 ne dit pas ce que devient « Ranger le document » au navigateur | §A.6 et §D.5 : `rangerSurIphone` (NOUVEAU), aucun bouton |
| **V2-j** | CTL-8 (la phrase d'OP029 oublie une cause) ne peut pas se corriger en 4b : la phrase vit dans `schema.sql` 55.7 et ses copies sont comparées à la base | §13 : reste ouvert (une migration) |

---

## 0. Légende et règles qui valent pour toute la reconstruction

### 0.1 Le statut d'un texte

| marque | veut dire |
|---|---|
| **APPROUVÉ** | le propriétaire a dit oui à CE texte. Aucun aujourd'hui : la CGU « Vos devis » approuvée le 15/12 est PERDUE, sa reproposition (§E.1) est à lui faire approuver de nouveau |
| **CAHIER (reproposé)** | la clé et l'idée viennent du cahier v2 perdu ; le texte mot pour mot est perdu et REPROPOSÉ ici — à montrer |
| **PLAN** | texte du plan v2 perdu, gardé mot pour mot dans `2-notes-de-fin.md` §4.1-4.2 — à montrer |
| **NOUVEAU** | écrit par ce plan (v1 ou v2) — à montrer |
| **EXISTANT** | déjà dans le code, inchangé |

Aucun texte n'est « approuvé » parce qu'il était dans la construction perdue :
tous se montrent au propriétaire (§12).

### 0.2 Ce qui ne se rediscute pas (décisions du propriétaire)

- le bouton s'appelle « Valider et numéroter » ; « Mes devis » dit « Validé » ;
  le nom interne reste `remis` (Q1, 10/12) ;
- un devis validé se SUPPRIME en entier, après confirmation, et son numéro
  n'est jamais redonné à un autre devis de ce compte (Q2, 10/12) — fait par 4a ;
- la CGU « Vos devis » entre maintenant ; l'écran de ré-acceptation viendra
  dans une petite étape à part avant le premier vrai devis (Q3, 10/12) ;
- le bouton n'apparaît que dans la présentation ENREGISTRÉE (Q4, 10/12) ;
- les 200 places de « Mes devis » : plus tard (CODE-2, 15/12) ;
- la pastille « Validé » en NOIR (décision 3, 15/12) ;
- le nom du client FIGÉ sur la carte d'un devis validé, par une seconde
  lecture de `devis_figes`, sans migration (décision 4, 15/12) ;
- CONTRE-SEC-1 : l'application refuse de valider une page qui porte un
  crochet à compléter (décision 5, A1) ;
- pC : les icônes par sous-chemin, et une garde contre l'index (décision 6) ;
- piste B : une rangée de 45 points sous le document (filet 1 point + 44
  points), une phrase sur deux lignes au plus, « Détails de la fabrication »
  (Opus Dev) en DERNIÈRE ligne du dépliant « Ce que montre cet aperçu », pour
  garder 60 % de la hauteur à 320 × 568 (décision 7) ;
- l'alarme du poids : 8 227 733 octets pour le `.hbc` iOS ; sous 15 000
  octets de marge, on prévient le propriétaire AVANT de continuer ;
- **AUCUNE migration** : `supabase/schema.sql` ne change pas d'un octet ;
- **aucun vrai devis ne se valide pour un vrai client avant la réponse d'un
  juriste à J-V1**.

### 0.3 Règles de travail (chaque étape)

- Le travail lourd (copies, exports, essais, navigateur) se fait sous
  `/dev/shm`, `TMPDIR=/dev/shm/<étape>/tmp`. Hermes grave TMPDIR dans le
  `.hbc` : une mesure de poids se fait dans le dépôt, avec le vrai
  `node_modules` (jamais un lien), `--clear`, et le même TMPDIR d'une mesure à
  l'autre.
- Un caractère invisible ne s'écrit jamais brut : `\u00a0` dans une chaîne
  JavaScript, `chr(n)` dans le SQL ; un script Python (`chr(92)`) quand l'outil
  d'édition risque de changer une barre oblique inverse ; on relit les octets
  (`od -c`) après chaque écriture de ce genre. Les textes de 4b n'en
  contiennent aucun : guillemets « » avec des espaces ordinaires, apostrophe
  typographique ’, comme les textes voisins.
- On n'arrête que les processus qu'on a lancés, par leur numéro (`kill --
  -<pgid>`), jamais `pkill -f`.
- **Chaque étape finie est commitée ET poussée**, par chemins nommés un par
  un, avec « NE PAS FAIRE git pull » dans le titre jusqu'au dernier commit de
  code (§11).
- Chaque commit laisse les 60 contrôles verts : un contrôle existant qui
  change le fait DANS LE MÊME COMMIT, en le disant (la liste est au §11).
- Chaque étape mesure le poids (les quatre exports comme le job GitHub,
  `lire-exports`) : sous 15 000 octets de marge, ARRÊT et question au
  propriétaire.

## 1. Ce qui existe (4a, `a545e3f`) et ce qui manque

### 1.1 Ce qui existe et sert tel quel

| où | quoi |
|---|---|
| base (= `schema.sql`, §2) | `valider_devis`, `ranger_le_document`, `mes_devis_en_liste`, `apercu_du_devis`, `rendus_acceptes`, `statut_d_opus`, `empreinte_de_l_apercu`, `devis_figes`, l'espace privé `devis` et ses trois règles |
| `src/lib/devis.js` l.8980-9503 | 4a : `cheminDuDocument`, `TEXTES_DE_LA_VALIDATION` (41 clés), `remplirTexte`, `estValide`, `etatDansMesDevis`, `ficheDuDevisValide`, `issueDeLaSuppression`, `issueInconnueDeLaSuppression`, `relireLaSuppression`, `estUnFichierDuDevis`, `ligneDesDevisDeLaDemande` (« Reprendre » ne propose jamais un devis `remis` : déjà fait) … |
| `src/lib/erreurs.js` | `REFUS_VALIDATION` (OP003_*, OP027 à OP034), `estUnRefusDefinitif`, `messageClair` |
| `src/lib/etapes-apercu.js` | `creerSeance` (`gardee = { donnees, instant, controle }`), `dansLaPresentation`, `faitsDeLaPage` (5 clés), `phraseDeLEnregistrement(bilan)`, `TEXTES_DE_L_ECRAN`, `PRESENTATIONS_DE_L_ECRAN`, `nomDeLaPresentation`, `BOUTONS` |
| `src/lib/composition-apercu.js` | `composerLApercu`, `composerLeDevisValide({ bloc, devis, logo }, polices, options)`, `faitsDeLApercu`, `PHRASES_DU_LOGO_VALIDE`, `CAUSES_DU_LOGO_VALIDE` (déjà avec `introuvable`), `PHRASE_DES_VERSIONS`, `PHRASE_DES_VERSIONS_PLUS_RECENTES` |
| `src/lib/fabrication-apercu.js` | `fabriquerLeDevisValide({ html, textes, numeroAffiche, voisin, provisoire })` : le PDF `<devisId>-<n>.pdf` écrit AVANT son voisin `.json` (`{ devis_id, empreinte, versions, octets }`) ; `PHRASES_DU_DEVIS_VALIDE` (`marque`, `ecriture`) |
| `src/lib/devis-pdf.js` / `.web.js` | `composerPourLeDevisValide`, `fabriqueDuTelephone`, `effacerLesDevisValides`, `effacerLesFichiersDuDevis` |
| `src/lib/storage.js` | `envoyerFichier`, `envoiTelephone`, `ESPACES_PRIVES` (avec `devis`), `adresseTemporaire`, `lireLeLogo` |
| `src/lib/api.js` | `mesDevisSupabase`, `unDevisValide` (le devis ET son bloc, `COLONNES_DU_BLOC`), `supprimerDevisValide`, `documentDuDevisEncoreLa`, `supprimerLeDevisValideSeul`, `apercuDuDevisDeLaBase{Supabase,Demo}`, `baseDevisDeDemo()`, `poserEchecSuppressionDemo` |
| `src/data/devis-demo.js` | les jumeaux : `valider` (avec `validation` injectée), `ranger`, `enListe`, `unValide`, `supprimerValide`, `aLeDocument`, `poserEchecSuppression`, `poserObjet`, `retirerObjet` |
| écrans | `FicheDevisValide.js` (lecture, suppression), `DevisScreen.js`, `SaisieDevisScreen.js` (`passationFaite`, `onDevisValide`, `lireLApercu` qui rend déjà `donnees.validation = { empreinte, rendus }`, `statut`, `motifs`, `logo`), `OpusApp.js` (`deconnexion`, `devisDevenuValide`, `poserFicheDuDevis`, le bloc `if (__DEV__)` des crochets de mesure l.184-194), `ApercuDevis.js`, `CarteApercu.js`, `AfficheurPdf.web.js` |
| parité | `scripts/generer-cas-validation.mjs` (48 gestes), `supabase/cas-validation.json`, l'oracle `parite-cas-validation.txt` (`cas: 48`) ; `npm run essais-sql` a déjà 49 entrées (37 essais, 9 procédures, 3 parités, `FIGES` de `verifier-atelier`) |

### 1.2 Ce qui manque (tout est à reconstruire)

`src/lib/validation-devis.js` ; les 41 clés de texte de 4b ; la séance qui
garde la validation ; le logo jugé par une seule fonction ; le compte des
crochets ; les appels réseau de 4b ; `estDejaLa` ; la purge et la génération
des fichiers ; les écrans (bouton, confirmation, chaîne, Refaire, Rouvrir,
Ranger, pastille noire, client et régime figés, piste B, PAGE-7 au
navigateur) ; pC ; les textes légaux et `VERSION` ; les contrôles ; le banc.

## 2. Vérifié sur la vraie base, par la FORME (16/12/2026, vers 21 h, connecteur `SupabaseLecture`)

Aucun contenu de ligne lu, aucune écriture. MESURÉ ce soir (et identique à la
critique) :

| objet | relevé |
|---|---|
| `valider_devis(p_devis uuid, p_empreinte text, p_composition integer, p_gabarit integer)` | definer ; `authenticated` oui, `anon` non ; md5 `017eded7416c06e058c2021acee33abb` |
| `ranger_le_document(p_devis uuid)` | definer ; md5 `32303e548b13bc79c0ee533ecafe4cfa` |
| `mes_devis_en_liste(p_limite integer)` | invoker ; md5 `47dcd2234bdb9e3bb7750d940dba96e6` |
| `apercu_du_devis` · `rendus_acceptes` · `statut_d_opus` | `ce435d7a…` · `430688bc…` · `883bed54…` |
| `empreinte_de_l_apercu` · `instantane_du_devis` · `motifs_refus_remise` | `d78f3989…` · `fdd98dd8…` · `dfb2f516…` |
| `devis_figes.instantane` | `jsonb` (la projection `->` / `->>` de PostgREST s'y applique : DÉDUIT, à éprouver) |
| espace `devis` | privé, 10 485 760 octets, `application/pdf` seulement ; règles « envoi de mes devis », « lecture de mes devis », « suppression de mes devis » |
| comptes | 3 devis, 0 `remis`, 0 bloc figé, 0 « à ranger », 0 compteur, 0 objet dans `devis` |
| `preparer_suppression_compte` | **`b5267c6b8a529d707908d5f4da9a8661` : l'ANCIENNE** ; le dépôt dit `771f8a4335f8ace3f8f189ea65127f2b` |

**Conséquence** : tout ce que 4b appelle existe avec les bons droits ; rien
n'est à migrer. **Mais avant que le bouton serve sur la vraie base**, le
propriétaire colle la pièce de l'éditeur SQL (§2.1) : sans elle, la
validation et la suppression du compte peuvent s'interbloquer (40P01).

**Les deux règles de livraison** (CLAUDE.md, 2c-3b) : 4b ne change pas la page
(`VERSION_GABARIT` 6, `VERSION_COMPOSITION` 5, `VERSION_INSTANTANE` 3, le
triplet de `rendus_acceptes()`) — donc aucune migration d'une ligne — et le
compte des devis « à ranger » vaut 0. **Si une étape touche `devis-html.js`,
`document-devis.js`, `tampon-valide.js`, `tampon-apercu.js`, `format-a4.js` ou
`mentions-devis.js`, ARRÊT** : 4b ne change pas la page.

### 2.1 La pièce de l'éditeur SQL — refaite à l'octet près

Le fichier `m1-editeur.sql` vivait dans le dossier de travail perdu. Il se
refait depuis `supabase/schema.sql` (section 13.6), sans rien recopier à la
main :

```sh
python3 -I - <<'EOF'
s = open('/home/user/opus-project/supabase/schema.sql', encoding='utf-8').read()
i = s.index('create or replace function public.preparer_suppression_compte()')
j = s.index('$$', i); k = s.index('$$', j + 2)
open('/home/user/opus-project/docs/reprise-2c-3b-4b/m1-editeur.sql', 'w', encoding='utf-8', newline='\n').write(s[i:k + 3] + '\n')
EOF
md5sum docs/reprise-2c-3b-4b/m1-editeur.sql   # attendu : dae2e98b192847c1f75739139780fc33, 3 982 octets
```

MESURÉ ce soir : le résultat fait **3 982 octets et md5
`dae2e98b192847c1f75739139780fc33`, exactement le fichier perdu**. Il ne
contient que `create or replace function …` (le `create or replace` garde les
droits et le commentaire déjà posés sur la vraie base) ; 18 lignes commencent
par `delete` : c'est pourquoi il ne passe pas par le connecteur et se colle à
la main dans Supabase → SQL Editor. Aucune barre oblique inverse, aucun
caractère invisible (MESURÉ).

Après le collage, on relit par `SupabaseLecture` le md5 du corps
(`select md5(prosrc) from pg_proc where proname = 'preparer_suppression_compte'`)
: attendu `771f8a4335f8ace3f8f189ea65127f2b`. Si l'éditeur a changé les fins
de ligne en CRLF, on lira `4ec0a271e2241511755adb7d57882080` (MESURÉ ici) : la
fonction marche pareil, mais elle n'est plus identique au dépôt — on le dit et
on fait recoller depuis un éditeur qui garde LF.

Le fichier s'écrit dans ce dossier (le seul endroit qui survit) au moment où
on le donne au propriétaire, pas avant : `schema.sql` le refait à volonté.

## Étape 0 — pC, les icônes par sous-chemin

**Pourquoi d'abord** : mesuré pendant la construction perdue, l'arbre de 4b
SANS pC faisait 8 236 017 octets de `.hbc` iOS, **8 284 au-dessus de
l'alarme** ; pC retire 187 370 octets de `.hbc` (269 196 de JavaScript) :
`import { Feather, MaterialCommunityIcons } from '@expo/vector-icons'` charge
l'index, qui charge toutes les familles. Le `.hbc` à `452c55d` : 8 166 526.

1. `src/components/icons.js`, l'import devient deux lignes :
   ```js
   import Feather from '@expo/vector-icons/Feather';
   import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
   ```
   (`node_modules/@expo/vector-icons/Feather.js` : `import Feather from
   './build/Feather'; export default Feather;` — LU.)
2. `scripts/verifier-devis.mjs` l.11994 : la règle
   `(ICO.match(/^import \{ Feather, MaterialCommunityIcons \} from '@expo\/vector-icons';$/gm) || []).length === 1`
   devient
   ```js
   (ICO.match(/^import Feather from '@expo\/vector-icons\/Feather';$/gm) || []).length === 1
   && (ICO.match(/^import MaterialCommunityIcons from '@expo\/vector-icons\/MaterialCommunityIcons';$/gm) || []).length === 1
   && !/from '@expo\/vector-icons';/.test(ICO)
   ```
3. `scripts/verifier-imports.mjs` : une garde nouvelle, dans le visiteur de
   l'arbre (`import`, `export … from`, `require`, `import()`) : un spec égal à
   `@expo/vector-icons` ou qui commence par `@expo/vector-icons/` est refusé
   partout sauf dans `src/components/icons.js`, et là seulement sous les deux
   formes `@expo/vector-icons/Feather` et
   `@expo/vector-icons/MaterialCommunityIcons` en `import … from` (un `import *
   as`, un `require`, un `import()`, un autre sous-chemin, l'index sont
   refusés, ligne et forme nommées). Un commentaire ou une chaîne qui nomme
   l'index ne rougit pas.
4. `scripts/lire-exports.mjs` (mineur 22) : une marque d'ABSENCE dans le `.hbc`
   iOS et Android, la chaîne `zocial` (la famille Zocial,
   `@expo/vector-icons/build/Zocial.js`, `createIconSet(glyphMap, 'zocial',
   font)`, qu'Opus n'emploie pas). Avant d'écrire la garde : MESURER sa
   présence dans le `.hbc` de HEAD (sans pC) puis son absence avec pC ; si elle
   n'est pas présente avant, choisir une autre chaîne de la même façon et le
   dire.
5. Vérifié par : S1 (l'ancien import remis) et S2 (`require('@expo/vector-icons')`
   dans `icons.js`) rougissent `verifier-imports` ET `verifier-devis` ; un
   commentaire qui nomme l'index reste vert.
6. Poids : les quatre exports, `lire-exports` ; attendu une marge d'environ
   240 000 octets (la taille n'est pas additive : MESURER, ne pas recopier).

## Étape A — `src/lib/validation-devis.js`, et les textes de `devis.js`

Fichier NEUF. Il n'importe que six fichiers, tous purs : `devis.js`
(`TEXTES_DE_LA_VALIDATION`, `remplirTexte`), `erreurs.js` (`REFUS_VALIDATION`,
`estUnRefusDefinitif`, `messageClair`), `etapes-apercu.js`
(`phraseDeLEnregistrement`, `PRESENTATIONS_DE_L_ECRAN`, `nomDeLaPresentation`),
`instantane-devis.js` (`VERSION_INSTANTANE`, `VERSIONS_DU_RENDU`,
`STATUTS_EDITEUR`), `entreprise.js` (`dateFrancaise`) et `formats.js`
(`nombreDe`). `node` le fait tourner sans React Native. Aucune horloge cachée :
ni `new Date`, ni `Date.now`, ni `jourAParis(` (F.0 le refuse).

### A.1 `peutValider(etat, plateforme) → { visible, phrase, cle, suite }`

- `etat` : l'état de la séance lu au moment (`seance.pourValider()`, §B.1) ;
  `plateforme` : `'ios' | 'android' | 'web'`, passée par l'écran.
- Rend `{ visible: true, phrase: null, cle: null, suite: 'valider' }` quand le
  bouton s'affiche ; sinon `{ visible: false, phrase, cle, suite }`, `suite ∈
  { null, 'refaire' }`.
- **Une seule porte** : hors de `validation-devis.js`, elle n'est appelée
  qu'UNE fois dans `src/`, par `ApercuDevis.js` (F.3).

**Garde 0, muette** (`visible: false`, `phrase: null`, `suite: null`) : l'étape
n'est ni `pret` ni `web` ; la séance est un exemple (`etat.exemple`) ; le devis
est déjà validé (`etat.devis.statut === 'remis'`) ; `etat.validation` est
absente.

**Les dix règles, DANS CET ORDRE — la première qui échoue parle seule :**

| n° | règle | en échec | `cle` | `suite` |
|---|---|---|---|---|
| 1 | l'appareil : `plateforme !== 'android'` (l'iPhone et le navigateur passent ; au navigateur, la chaîne s'arrête à la fabrication, §A.3) | Android | `pasSurCetAppareil` | `null` |
| 2 | la forme de la base : `validation.empreinte` fait 32 caractères `[0-9a-f]` ET `validation.rendus` est un tableau | sinon | `basePasPrete` | `null` |
| 3 | la version : le triplet de l'application `{ instantane: VERSION_INSTANTANE, composition: VERSIONS_DU_RENDU.composition, gabarit: VERSIONS_DU_RENDU.gabarit }` est DANS `validation.rendus`, comparé champ par champ (jamais comme chaîne : la base range les clés autrement) | absent : un triplet de `rendus` plus GRAND sur un champ → `mettreAJour` ; sinon `basePasPrete` | `mettreAJour` / `basePasPrete` | `null` |
| 4 | le statut : `validation.statut ∈ STATUTS_EDITEUR` | sinon | `mettreAJour` | `null` |
| 5 | la liste « Pour le remettre » est lue : `etat.motifs` est un tableau | sinon | `motifsNonLus` | `'refaire'` |
| 6 | la liste est vide | des points restent | `completer` | `null` |
| 7 | la présentation : d'abord `etat.presentationInconnue === true` → `presentationInconnue` (M-5) ; puis la montrée (`etat.presentation`) égale à l'enregistrée (`etat.presentationEnregistree ?? 'epure'`) → sinon `revenirALaPresentation`, rempli du NOM réel (`nomDeLaPresentation`) | | `presentationInconnue` / `revenirALaPresentation` | `null` |
| 8 | le logo : `etat.logoEntier ∈ { 'aucun', 'entier' }` | `'non_lu'`, `'tronque'` → `logoNonLu` / `logoIncomplet`, `'refaire'` ; `'illisible'`, `'introuvable'` → `logoAChoisir`, `null` ; toute autre valeur (`undefined` compris) → `logoNonLu`, `'refaire'` | voir | voir |
| 9 | aucun crochet à compléter sur la page (A1) : `etat.crochets === 0` | un entier ≥ 1, ou pas un entier (prudence) | `marqueursSurLaPage` | `null` |
| 10 | la confirmation se compose : `confirmationDeLaValidation(etat) !== null` (mineur 20 ; DERNIÈRE : placée plus haut, un devis sans validité dirait « base pas prête » au lieu de « complétez ») | `null` | `basePasPrete` | `null` |

**Renumérotation par rapport à `3-banc.md`** : la construction perdue avait
neuf règles, présentation, logo, crochets aux rangs 6, 7, 8. Ici « liste
vide » est la 6, présentation 7, logo 8, crochets 9, confirmation 10. Les
sabotages S54 (présentation), S55 (liste), N8 et N8bis (logo), N16 (crochets)
se rejouent sur ces numéros (§Banc).

### A.2 `confirmationDeLaValidation(etat) → { titre, corps, essai, confirmer, annuler } | null`

- Datée par l'INSTANTANÉ, jamais par le téléphone : `etat.instantane.jour`
  (« AAAA-MM-JJ », le jour de Paris posé par la base), `etat.instantane.annee`,
  `etat.instantane.devis.validite_jours`.
- `corps` : `remplirTexte(T.confirmationCorps, [annee, dateFrancaise(jour),
  nombreDe(validite, 'jour', 'jours')])` (« 30 jours », « 1 jour » : MESURÉ).
- `essai` : `T.confirmationEssai` si `etat.validation.statut === 'essai'`,
  sinon `null`.
- Rend `null` si l'un des trois faits manque ou est illisible (alors la règle
  10 cache le bouton : jamais un appui muet).
- **Vérifié par** F.2 : le corps ENTIER sur trois jours (15/06, 31/12, 01/01),
  trois fuseaux, deux horloges fausses ; la date égale, au caractère près, à
  celle que la page validée imprime (`documentDuDevisValide(…).enTete.date`,
  sans « Date : ») ; « 1 jour » et « 30 jours ».

### A.3 `validerEtRanger(outils) → issue`

La chaîne, appelée par la saisie (§D.3) après « Valider et numéroter » dans la
confirmation. Tous les outils sont injectés (F.4 la fait tourner sous `node`
avec de faux outils) :

```
{
  devisId, proId, plateforme,
  etat,                                   // seance.pourValider() au moment de l'appui
  verrou,                                 // VERROU_DES_DEVIS (§A.5)
  aRanger,                                // les id « à ranger » de « Mes devis » lu, ou [] (§C.3, purge)
  purger(garder),                         // purgerLesDevisValides (§C.3)
  enregistrer() → bilan,                  // attendreLaFile — jamais enregistrerTout
  valider({ devisId, empreinte, composition, gabarit }) → r,   // §C.1
  relireLeDevisValide(devisId) → { ok, devis, bloc } | { ok: false },   // api.unDevisValide
  lireLeLogo(chemin) → { chemin, base64 } | { chemin, echec },  // storage.js
  generation() → n,                       // §C.3
  fabriquer({ bloc, devis, logo }) → { ok: true, uri, octets } | { ok: false, etape, phrase },
  envoyer({ uri, proId, devisId, octets }) → e,                 // §C.2
  ranger(devisId) → g,                    // §C.1
  effacerLaPaire(uri),                    // §C.3
  etapes(nom),                            // annonce l'étape à l'écran
  interrompu() → bool,                    // la séance a été arrêtée
}
```

**Le déroulé** : `verrou.prendre(devisId)` (sinon `occupe`) → `purger({ devisId
} ∪ aRanger)` → `etapes('enregistrement')`, `enregistrer()` → `interrompu()` ?
→ `etapes('validation')`, `valider` (avec `etat.validation.empreinte` et
`VERSIONS_DU_RENDU`) → le numéro → `etapes('fabrication')` →
`relireLeDevisValide` (le BLOC, que la validation ne rend pas : M-3) →
`lireLeLogo(bloc.instantane.emetteur.logo_chemin)` s'il y en a un, sinon
`logo: null` → `g0 = generation()` → `fabriquer({ bloc, devis, logo })` → la
taille → `etapes('rangement')`, `envoyer` → `generation() === g0` ? → `ranger`
→ `effacerLaPaire(uri)` → `ok`. Le verrou est rendu dans un `finally`.

**Les issues** :

| genre | quand | ce que la carte et la saisie font (§D.1, §D.3) |
|---|---|---|
| `occupe` | `verrou.prendre` rend faux | bandeau `gesteEnCours`, aucun appel |
| `bloque` | le bilan d'enregistrement n'est pas sain | bandeau `pasValide` suivi de `phraseDeLEnregistrement(bilan)` sans son préfixe ; bouton gardé |
| `interrompu` | `interrompu()` vrai AVANT l'appel à `valider` | rien (la carte est partie) |
| `refus` | un refus définitif AVANT le numéro | phrase de `REFUS_VALIDATION` (ou `messageClair`) en bandeau rouge ET en première ligne du dépliant ; `suite` : **`'refaire'`** pour OP029 et OP030 ; **`'revenir'`** pour OP027, OP028, OP031, OP032, OP033, 42501 (la phrase de la session), PGRST202 (`basePasPrete`) ; JAMAIS le bouton « Valider et numéroter » (CODE-1) |
| `reessayable` | 40P01, 57014 : la transaction est annulée, rien n'est validé (mineur 9) | bandeau `messageClair(e)` ; bouton gardé (refaire le geste est sûr : idempotent) |
| `coupure` | `valider` ne répond pas (réseau, délai de 20 s) | `valider` rejoué UNE fois, même empreinte ; s'il ne répond toujours pas → `relireLeDevisValide` : `remis` → la suite de `numerote` (le bloc est en main) ; `brouillon` ou illisible → `coupure`, bandeau `coupureValidation`, bouton gardé |
| `passation` | `valider` rend OP003 avec une AUTRE empreinte (validé ailleurs) | passation par `passationFaite` → la fiche, phrase de la base (« Ce devis est déjà validé (n° …) … ») en rouge |
| `numerote` | un numéro est obtenu (`deja` ou non), puis la suite échoue | **jamais de retour au brouillon, jamais « Réessayer » la validation** ; passation vers la fiche (état `a_ranger`), bandeau ROUGE : relecture du bloc échouée → `documentNonRange` ; refus du composer ou de la fabrique sur l'iPhone → `fabricationRefusee` (sa phrase : celle du refus — `PHRASES_DES_VERSIONS*`, `PHRASES_DU_LOGO_VALIDE`, `PHRASES_DU_DEVIS_VALIDE.module` / `.moduleAbsent` / `.marque` / `.ecriture`, `presentationInconnue` pour `presentation_inconnue`, `PHRASES_DU_DEVIS_VALIDE.module` pour `forme_base`) ; fabrique du navigateur → `fabricationSurIphone` (au navigateur SEULEMENT, M-4) ; `octets > 10 485 760` → `documentTropLourd` et la paire EFFACÉE (N25) ; envoi coupé ou délai de 60 s → `envoiCoupe` (paire gardée) ; refus HTTP de l'envoi (403, 413, 415 dans un 400) → `documentNonRange`, jamais `envoiCoupe` (N26) ; génération changée → `documentNonRange`, paire effacée ; `ranger` refusé ou coupé (OP034 compris) → `documentNonRange` (paire gardée) ; séance arrêtée après le numéro → `documentNonRange` (jamais tue) |
| `ok` | validé, fabriqué, envoyé, rangé | `effacerLaPaire(uri)` ; bandeau VERT `remplirTexte(T.devisValide, [numero])` ; passation vers la fiche (état `valide`) |

Un envoi qui répond « déjà là » (`estDejaLa`, §C.2 : un 409 franc, ou un 400
dont le corps dit 409) n'est PAS un échec : on passe à `ranger`, qui relit
l'objet du stockage et l'enregistre (G-2).

**Garanties** (chacune tenue par F.4) :

1. après le numéro, aucune issue ne rend `suite: 'valider'` ni ne repose le
   bouton ; le devis est validé, l'écran le dit ;
2. OP003 n'est jamais traité comme une erreur à réessayer : c'est une
   passation ;
3. `valider` est appelé au plus DEUX fois par appui, toujours avec la même
   empreinte ; jamais après un refus définitif ;
4. **`fabriquer` reçoit le bloc RELU après le numéro** (jamais l'état de
   l'aperçu), et toujours la clé `logo` (`null` si le bloc n'a pas de logo,
   le logo LU sinon) ;
5. `generation()` lu avant `fabriquer` et après `envoyer` ; s'il a changé,
   rien n'est rangé, et la paire est effacée ;
6. le verrou est rendu dans un `finally`, quelle que soit l'issue ;
7. aucun texte de l'issue n'est composé ailleurs que par `remplirTexte` sur
   `TEXTES_DE_LA_VALIDATION`, ou repris de `REFUS_VALIDATION`, de
   `messageClair` ou des phrases de la composition et de la fabrique ;
8. `purger` est appelé une fois, en tête, et `garder` contient toujours
   `devisId` ;
9. un « déjà là » passe toujours à `ranger`.

### A.4 `rangerDepuisLaFiche(outils) → issue`

Pour « Ranger le document » de la fiche (§D.5). Outils : `devisId`, `proId`,
`plateforme`, `bloc` (relu par la fiche), `devis` (`{ id, numero }`),
`verrou`, `aRanger`, `purger`, `documentDejaFabrique`, `lireLeLogo`,
`fabriquer`, `envoyer`, `ranger`, `effacerLaPaire`, `generation`.

1. `verrou.prendre` ; sinon `occupe` (`gesteEnCours`).
2. `plateforme === 'web'` → issue `web` (`rangerSurIphone`) sans rien appeler
   (défensif : au navigateur, la fiche ne montre pas le bouton, §D.5).
3. `purger({ devisId } ∪ aRanger)`.
4. `documentDejaFabrique(devisId, bloc)` : une paire du même `devis_id`, de la
   même empreinte et des mêmes versions → REPRISE telle quelle, jamais
   recomposée (TEL-7, « un devis validé ne se recompose que dans SES
   versions »).
5. sinon : `lireLeLogo` (si le bloc en a un), puis `fabriquer({ bloc, devis,
   logo })` ; un refus → issue `echec` avec la phrase de §A.3.
6. `generation` lue, `envoyer` (un « déjà là » passe), `generation` relue,
   puis `ranger` ; `deja: true` vaut succès.
7. succès → `effacerLaPaire`, issue `range` (bandeau VERT `documentRange`) ;
   échec → issue `echec`, la phrase en ROUGE sous le bouton (`envoiCoupe`,
   `documentNonRange`, `documentTropLourd`, `fabricationRefusee`), jamais un
   bandeau vert.

### A.5 Le verrou par devis

`creerVerrouDesDevis() → { prendre(id), rendre(id), tient(id) }`, un `Set` ;
exporté UNE fois, `VERROU_DES_DEVIS`. Pris par la chaîne, par « Ranger le
document » et par la suppression d'un devis validé dans la fiche : deux fiches
du même devis (depuis « Mes devis » et depuis « Ses devis ») ne peuvent pas
ranger et supprimer en même temps ; la seconde reçoit `gesteEnCours`.

### A.6 Dans `devis.js` (après la section 4a)

**Fonctions** (pures, exportées, faites tourner par F) :

| signature | rend | sert à |
|---|---|---|
| `etatDuDocumentLu({ bloc, objet, lecture })` | `'range'` si `bloc.document_chemin` vaut `cheminDuDocument(proId, devisId)` ET l'`objet` lu porte le MÊME eTag ET la MÊME taille que `bloc.document_etag` / `bloc.document_octets` (la règle `a_ranger` de `mes_devis_en_liste`, `schema.sql` 56.4) ; `'a_ranger'` sinon quand le devis est validé ; `'inconnu'` quand `lecture === 'echec'` (jamais « rangé ») | la fiche (CODE-3) |
| `resumeDuBloc(bloc)` | `{ numero, jour, clientNom, regime, presentation }` lus dans le bloc FIGÉ (`instantane.client.nom`, `instantane.emetteur.regime_tva`) ; un champ illisible → `null` | la fiche, et la carte de « Mes devis » par la projection (§C.1) |
| `libelleDuTotalFige(regime)` | `'Total TTC'` pour `'reel'`, `'Total'` sinon (illisible compris) | la carte d'un devis validé (M-14) |
| `fichiersARetenir(nomsDuDossier, devisId)` | les noms `<devisId>-<n>.pdf` qui ont leur voisin `.json`, la paire de plus grand `n` d'abord ; un PDF sans voisin est à effacer | `documentDejaFabrique` |
| `issueDeLaSuppression(r, numero)` | (EXISTANT, retouché, M-11) : étape `devis`, QUELLE QUE SOIT l'erreur → `suppressionEchecDevis` (aRanger: vrai) si `r.documentRetire === true`, sinon `suppressionEchecDevisSansDocument` (aRanger: faux) ; le reste inchangé | la fiche |
| `issueInconnue(e, etape)` | une erreur non reconnue d'une étape → `{ genre, phrase: messageClair(e) }`, jamais l'anglais brut | la chaîne |

**Les 41 clés de 4b dans `TEXTES_DE_LA_VALIDATION`**, ajoutées aux 41 de 4a.
Le `%` est rempli par `remplirTexte`, dans l'ordre. Toutes les phrases d'une
rangée (colonne « où » = « rangée ») sont MESURÉES ici (Chromium 1243, Inter
400 du dépôt) à **2 lignes au plus à 288 px, en 11 ET en 12 px** ; la plus
longue fait 441 px sur une ligne à 11 px.

| # | clé | texte | où | statut |
|---|---|---|---|---|
| 1 | `valider` | `Valider et numéroter` | le bouton de l'aperçu | CAHIER (décision Q1) |
| 2 | `confirmationTitre` | `Valider et numéroter ce devis ?` | la feuille de confirmation | CAHIER (reproposé) |
| 3 | `confirmationCorps` | `Il prendra le prochain numéro de vos devis de %, avec la date du % : c’est cette date qui sera imprimée dessus, et sa durée de validité (%) court à partir d’elle. Ensuite, il ne se modifiera plus : vous pourrez seulement le supprimer, et son numéro ne sera redonné à aucun autre devis de ce compte.` | la feuille | CAHIER (reproposé ; « de ce compte » : G-1) |
| 4 | `confirmationEssai` | `Opus est en essai : chaque page de ce devis portera « Document d’essai — sans valeur », et le gardera.` | la feuille, statut `essai` | CAHIER (reproposé) |
| 5 | `confirmer` | `Valider et numéroter` | la feuille | CAHIER |
| 6 | `annuler` | `Annuler` | la feuille | CAHIER |
| 7 | `etapeEnregistrement` | `Enregistrement avant de valider…` | rangée, pendant la chaîne | CAHIER |
| 8 | `etapeValidation` | `Validation…` | idem | CAHIER |
| 9 | `etapeFabrication` | `Fabrication du document…` | idem | CAHIER |
| 10 | `etapeRangement` | `Rangement du document…` | idem | CAHIER |
| 11 | `devisValide` | `Devis validé : %` | bandeau vert | CAHIER |
| 12 | `coupureValidation` | `La connexion s’est coupée pendant la validation : Opus ne sait pas encore si ce devis a été validé. Touchez de nouveau « Valider et numéroter » : s’il l’a été, il gardera son numéro.` | bandeau seulement (M-6) | CAHIER (reproposé) |
| 13 | `documentNonRange` | `Devis validé : %. Son document n’a pas pu être rangé dans votre espace privé : touchez « Ranger le document ».` | bandeau rouge, puis la fiche | CAHIER (reproposé ; mineur 5) |
| 14 | `envoiCoupe` | `Devis validé : %. L’envoi de son document s’est coupé : touchez « Ranger le document ».` | idem | CAHIER (reproposé ; mineur 5) |
| 15 | `fabricationSurIphone` | `Devis validé : %. Son document se fabrique sur iPhone : ouvrez ce devis dans Opus sur votre iPhone, puis touchez « Ranger le document ».` | bandeau rouge, au NAVIGATEUR seulement | CAHIER (reproposé) |
| 16 | `fabricationRefusee` | `Devis validé : %. Son document n’a pas pu être fabriqué : %` | bandeau rouge ou sous « Ranger », sur l'iPhone | NOUVEAU (M-4) |
| 17 | `documentTropLourd` | `Le document de ce devis dépasse 10 Mo : il ne peut pas être rangé dans votre espace privé. Votre devis, lui, est validé.` | bandeau rouge, la fiche | PLAN |
| 18 | `validationEnCours` | `Validation en cours : attendez la fin avant de quitter ce devis.` | bandeau, toute sortie pendant la chaîne | PLAN |
| 19 | `pasValide` | `Ce devis n’est pas validé : ` | début du refus `bloque` | PLAN |
| 20 | `refaireLApercu` | `Refaire l’aperçu` | bouton de la rangée (`suite: 'refaire'`) | NOUVEAU (CODE-1) |
| 21 | `nonValide` | `Ce devis n’a pas été validé : le détail est dans « Ce que montre cet aperçu ».` | rangée (refus `revenir`) | NOUVEAU (CODE-1) |
| 22 | `pasSurCetAppareil` | `La validation d’un devis se fait sur iPhone.` | rangée (Android) | CAHIER (reproposé) |
| 23 | `basePasPrete` | `La base d’Opus n’est pas encore prête à valider les devis : ce n’est pas que ce devis ait un problème.` | rangée | CAHIER (le début est du cahier) |
| 24 | `mettreAJour` | `Cette version d’Opus ne sait pas valider ce devis : mettez Opus à jour.` | rangée | CAHIER (reproposé, raccourci) |
| 25 | `motifsNonLus` | `La liste « Pour le remettre » n’a pas pu être lue avec cet aperçu : refaites l’aperçu.` | dépliant (la rangée porte « Refaire l’aperçu ») | PLAN, changé (V2-h : le plan disait « fermez-le et rouvrez-le ») |
| 26 | `completer` | `Pour valider ce devis, complétez d’abord ce qui manque dans « Pour le remettre ».` | rangée | CAHIER (reproposé) |
| 27 | `presentationInconnue` | `Cette version d’Opus ne connaît pas la présentation de vos devis : mettez Opus à jour.` | rangée ; et la phrase d'un refus `presentation_inconnue` de la fabrication | CAHIER (reproposé, raccourci : M-6) |
| 28 | `revenirALaPresentation` | `Pour valider, revenez à « % », la présentation de vos devis.` | rangée (le nom réel) | CAHIER (décision Q4) |
| 29 | `logoNonLu` | `Votre logo n’a pas pu être lu avec cet aperçu : refaites l’aperçu pour valider ce devis.` | dépliant (la rangée porte « Refaire l’aperçu » ; la phrase A9 est déjà au-dessus du document) | CAHIER (reproposé) |
| 30 | `logoIncomplet` | `Votre logo n’est arrivé qu’en partie : refaites l’aperçu pour valider ce devis.` | idem | CAHIER (reproposé ; ne dit pas « n’a pas pu être lu », N8bis) |
| 31 | `logoAChoisir` | `Votre logo ne peut pas être imprimé : choisissez-le de nouveau dans « Mon entreprise ».` | rangée (logo illisible OU introuvable) | NOUVEAU (remplace `logoIllisible` de la v1, trop long : M-6 ; mineur 6) |
| 32 | `marqueursSurLaPage` | `Cette page porte encore une mention à compléter, entre crochets : corrigez-la avant de valider ce devis.` | rangée | PLAN (MESURÉ : 2 lignes à 288 px, 11 et 12 px) |
| 33 | `rouvrir` | `Rouvrir le document` | la fiche | CAHIER |
| 34 | `ranger` | `Ranger le document` | la fiche | CAHIER |
| 35 | `ouvrirSurIphone` | `Le document de ce devis s’ouvre sur iPhone.` | la fiche, au navigateur | CAHIER (reproposé) |
| 36 | `rangerSurIphone` | `Le document de ce devis se fabrique et se range sur iPhone.` | la fiche, au navigateur, d'un devis « à ranger » | NOUVEAU (V2-i) |
| 37 | `telechargementImpossible` | `Le document n’a pas pu être téléchargé : vérifiez votre réseau, puis réessayez.` | la fiche | CAHIER (reproposé) |
| 38 | `documentAbsent` | `Le document de ce devis n’est pas dans votre espace privé : touchez « Ranger le document ».` | la fiche | CAHIER (reproposé) |
| 39 | `documentRange` | `Document rangé dans votre espace privé.` | bandeau vert de la fiche | NOUVEAU |
| 40 | `gesteEnCours` | `Un autre geste est en cours sur ce devis : attendez qu’il finisse.` | la fiche, la carte | NOUVEAU (§A.5) |
| 41 | `suppressionEchecDevisSansDocument` | `Ce devis n’a pas pu être supprimé : il reste validé. Réessayez la suppression.` | la fiche | PLAN |

Aucun de ces textes n'écrit « remis », « envoyé », « engage », « vérifié »,
« certifié », « agréé », « garanti » ni « artisan » (la règle de vocabulaire,
§F.3).

**Ailleurs** : `TEXTES_DE_L_ECRAN.bandeWebValide` (`etapes-apercu.js`, §D.4) ;
`TEXTES_DE_L_ECRAN.numeroEtDate` change (§E.3) ; `PHRASES_DU_DEVIS_VALIDE`
gagne `module` et `moduleAbsent` (§B.3) ; les libellés de délai nouveaux de
§C.

## Étape B — la séance, la composition, la fabrication

### B.1 `etapes-apercu.js`

- **Ce que l'état `pret`/`web` porte en plus** (pour un vrai devis, jamais pour
  un exemple) : `validation: { empreinte, rendus, statut }` (repris des
  `donnees` gardées : `donnees.validation` et `donnees.statut`) ; `motifs`
  (tableau ou `null`) ; `instantane` (`{ jour, annee, devis: { validite_jours
  }, emetteur: { presentation_devis } }`, rien d'autre : la confirmation) ;
  `devis: { id, statut }` ; `logoEntier` (§B.2) ; `crochets` (§B.2). Il porte
  déjà `presentation`, `presentationEnregistree`, `presentationInconnue`.
  **La forme ENTIÈRE de ce qui est ajouté est figée par H.6** (une clé en plus
  ou en moins rougit).
- `faitsDeLaPage` gagne une SIXIÈME clé, `logoEntier`, recopiée parmi `'aucun'
  | 'entier' | 'non_lu' | 'tronque' | 'illisible' | 'introuvable'`, `null`
  sinon.
- `pourValider()` : une méthode de la séance qui rend l'état de l'instant
  (`Object.freeze`) ET `jetonDeLecture` : l'objet `donnees` gardé (une
  IDENTITÉ, jamais montrée). Un successeur de `dansLaPresentation` a le MÊME
  jeton ; une séance neuve (ouverture, « Refaire l’aperçu ») en a un autre.
  C'est ce jeton qui tient l'issue d'un refus à travers un changement de
  présentation (M-1, §D.3).
- Aucune méthode `redemarrer` : « Refaire l’aperçu » est une séance NEUVE que
  la SAISIE crée, pose et démarre (§D.3), comme `ouvrirApercu`.
- `phraseDeLEnregistrement(bilan)` (EXISTANT) sert au refus `bloque`.

### B.2 `composition-apercu.js`

- **`etatDuLogoLu(logo, chemin)`** (exportée, mineur 7) : `'aucun'` sans
  `chemin` ; `'non_lu'` pour un échec `adresse`, `telechargement`, `delai`,
  `reseau` ; `'introuvable'` pour `introuvable` ; `'illisible'` pour `taille`,
  `lecture`, `illisible`, ou quand `faitsDuLogo(base64)` n'est pas ok ;
  `'tronque'` quand `base64Entier(base64, type)` est faux ; `'entier'` sinon.
  Elle est la SEULE à juger : `faitsDeLApercu` la recopie dans `faits.logoEntier`
  et `composerLeDevisValide` refuse par elle (même règle des deux côtés).
- **`compterLesCrochets(html)`** (exportée, V2-f) : le nombre d'occurrences de
  `PREFIXE_MANQUE` (`'[à compléter : '`) et de `PREFIXE_MANQUE_PARTICULIER`
  (`'[pour un particulier : '`), importés d'`emetteur.js`, dans le HTML composé
  — **y compris « [à compléter : voir l’en-tête] »**, que `marquer()` ne pose
  pas (le mineur de CODE-1 : A1 ne tenait que par le couplage D9).
  `composerLApercu` rend `crochets: compterLesCrochets(html)` à côté de
  `html` ; la séance ne garde que ce NOMBRE (jamais le HTML, qui porte le logo
  en base64).
- **Vérifié par** : F.1 (la table du logo, 8 lignes : aucun, entier, non_lu,
  tronque, illisible, introuvable, `undefined`, une valeur inconnue) ; et
  `compterLesCrochets` sur les pages du corpus de B.15 : un nombre > 0 si et
  seulement si la page porte un marqueur (le lost faisait 105 pages).

### B.3 `fabrication-apercu.js` (PAGE-4)

La phrase `[module]` n'est plus écrite en dur pour un devis validé : la
fabrique de l'aperçu garde `PHRASES_DE_LA_FABRICATION.module` (EXISTANT) ;
celle du devis validé prend :

| clé | texte | statut |
|---|---|---|
| `PHRASES_DU_DEVIS_VALIDE.module` | `[module] Cette version d’Opus ne sait pas encore fabriquer ce document : mettez Opus à jour. Votre devis, lui, reste validé.` | PLAN |
| `PHRASES_DU_DEVIS_VALIDE.moduleAbsent` | `[module] Le module des PDF manque à ce paquet d’Opus : sur l’ordinateur, arrêtez le serveur (Ctrl+C), lancez « npm ci », puis « npx expo start -c ». Votre devis, lui, reste validé.` | PLAN |

**Vérifié par** F.8 et E.2 ter de `verifier-apercu` (un devis validé ne dit
jamais « aperçu »). Cette étape ne touche ni `devis-html.js` ni
`document-devis.js` : B.15 et les trois références des pages ne bougent pas.

## Étape E — les textes légaux et `VERSION` (AVANT l'étape C : V2-c)

`VERSION` = la date de PARIS du commit de l'étape E (`TZ=Europe/Paris date
+%F`), suivie d'un bloc d'historique « JJ/MM/AAAA — VALIDER ET NUMÉROTER UN
DEVIS (étape 2c-3b-4b) » qui dit ce qui change de fond, puis
`/* VERSION PRÉCÉDENTE : '2026-12-05'. */`. Si le commit part un autre jour
que la construction, `VERSION` ET la date du bloc changent ensemble.

**Tous les textes de cette étape sont REPROPOSÉS** (le cahier §6.7 est perdu)
et se montrent au propriétaire, la CGU d'abord. **L'étape E est poussée même
sans réponse sur la CGU** : Opus est en essai, personne n'accepte ces
conditions avant l'écran de ré-acceptation (décision Q3) ; son message dit
« CGU « Vos devis » : à approuver » (M-13).

### E.1 La CGU « Vos devis » (à faire approuver de nouveau)

Une section des CONDITIONS, après « Votre logo » :

> **Vos devis** — Les informations que vous avez déclarées dans Opus et que
> vos devis impriment — celles de « Mon entreprise », de la fiche de votre
> client et du devis lui-même — y figurent sous votre responsabilité. C’est
> vous qui validez chaque devis, avec « Valider et numéroter » : il prend
> alors un numéro et la date du jour, et il ne se modifie plus. Vous pouvez
> le supprimer ; son numéro n’est redonné à aucun autre devis de ce compte.
> Un devis validé pendant l’essai d’Opus porte « Document d’essai — sans
> valeur » sur chaque page, et le garde.

Relu contre ce que fait le code, phrase par phrase :

- « que vos devis impriment » : seul ce que la page imprime est concerné ; le
  téléphone, l'e-mail et les notes d'un client ne s'impriment jamais (G-1) ;
- « que vous avez déclarées » : une partie de l'identité vient du répertoire
  Sirene (lecture seule dans « Mon entreprise ») ; elle n'est pas
  « déclarée » par l'artisan, et la phrase ne la lui attribue pas ;
- « la date du jour » : le jour de Paris de la validation, posé par la base ;
- « il ne se modifie plus » : OP003 ; « aucun autre devis de ce compte » : le
  compteur ne recule jamais, et part avec le compte (55.1) ;
- « le garde » : le statut est figé dans le bloc (55.2) ;
- aucun mot interdit ; au plus près de la décision Q3 (« ce que vous déclarez
  dans Opus s’imprime sur vos devis sous votre responsabilité »).

### E.2 Les phrases changées de `legal.js`

Chaque ligne : l'ancre EXACTE du texte d'aujourd'hui (les ancres de la v1 ont
été MESURÉES par la critique sur les textes rendus), puis le texte nouveau.

| où | aujourd'hui (ancre) | demain |
|---|---|---|
| « Ce que nous collectons » (1) | `et vos devis en préparation eux-mêmes :` | `et vos devis, en préparation ou validés, eux-mêmes :` (M-9) |
| idem (2) | `…et, s’il y a lieu, la demande ou l’urgence d’où ils viennent. Et votre base de postes` | `…et, s’il y a lieu, la demande ou l’urgence d’où ils viennent, et, pour un devis validé, son numéro et sa date de validation. Quand vous validez un devis, Opus en garde aussi une copie figée : ce qui compose sa page ce jour-là — votre entreprise, votre client, ses lignes, ses totaux, sa présentation, l’emplacement dans vos espaces privés de votre logo et des pièces qu’elle cite, et les réponses qui décident de ce qu’elle porte, dont la façon dont votre numéro de TVA a été reconnu ou déclaré —, l’état d’Opus ce jour-là (en essai ou non), la version de l’application qui a composé la page et une empreinte de cette copie ; puis le document PDF qu’Opus en fabrique, avec son emplacement, sa taille, son empreinte et la date où il a été rangé ; et, pour chaque année, le dernier numéro donné à vos devis. Et votre base de postes` (M-10 ; « son numéro et sa date de validation » DANS la première phrase : V2-c) |
| idem (3) | `Votre logo, lui, est rangé dans un espace privé à part, que les outils de l’administration d’Opus ne lisent pas.` | `Votre logo et les documents de vos devis validés, eux, sont rangés dans des espaces privés à part, que les outils de l’administration d’Opus ne lisent pas.` |
| « Ce que les autres voient de vous » | `vos justificatifs, les pièces jointes des messages et le logo de vos devis, eux, sont rangés dans des espaces privés.` | `vos justificatifs, les pièces jointes des messages, le logo de vos devis et les documents de vos devis validés, eux, sont rangés dans des espaces privés.` |
| « Pourquoi, et sur quelle base » | après `Garder la présentation de vos devis et votre logo, et imprimer ce logo sur vos devis : exécution du contrat.` | ajouter : ` Valider et numéroter vos devis, garder leur copie figée, leur document et le compteur de leurs numéros : exécution du contrat — c’est ce qui fait d’un devis un document daté qui ne change plus — et intérêt légitime à ce qu’un numéro ne soit jamais donné deux fois dans votre compte.` (mineur 16) |
| « Une décision automatique » | `et, quand Opus permettra de remettre des devis, il ne vous laissera pas en remettre un à un particulier, ni à un client qu’Opus traite comme tel — une association, une copropriété, une société civile, ou une entreprise de 5 salariés au plus pour des travaux hors de son activité principale —, tant qu’elle manque.` | `et Opus ne vous laisse pas en valider un pour un particulier, ni pour un client qu’Opus traite comme tel — une association, une copropriété, une société civile, ou une entreprise de 5 salariés au plus pour des travaux hors de son activité principale —, tant qu’elle manque.` — seul le temps change ; VÉRIFIÉ par la critique dans la vraie fonction (`cas-remise.json`, cas 77) : `conso_tva_intra` ne compte pas pour un client « pour son entreprise » ; la ligne de 2b-4 de CLAUDE.md, qui dit le contraire, sera corrigée à la documentation de fin |
| « Bloquer quelqu’un » | `un devis déjà commencé reste modifiable, un avis déjà écrit reste` | `un devis déjà commencé reste modifiable — mais ne peut pas être validé tant qu’il reste rattaché à une demande ou à une urgence de cette personne —, un devis déjà validé reste tel quel, un avis déjà écrit reste` (OP031 ; « tant qu’il reste rattaché » : SEC-4, détacher la demande lève le refus) |
| « Les clients que vous enregistrez » | (aucun paragraphe ajouté dans les branches : mineur 14) | — |
| `CE_QUI_RESTE_D_UN_CLIENT` (servie aux DEUX branches) | fin : `…elle y reste aussi : corrigez-la dans ce devis.` | ajouter : ` Un devis validé, lui, garde le nom, le numéro SIRET et l’adresse du client, et l’adresse des travaux, tels qu’ils étaient le jour de sa validation, dans son document aussi : seule la suppression du devis, ou du compte, les efface.` (sans « vous » ; mineurs 14 et 15) |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE` (branche affichée) | fin : `…et reste dans votre espace privé jusqu’à la suppression de votre compte.` | ajouter : ` Un devis validé qui nomme cette entreprise garde son nom et son numéro SIRET tels qu’ils étaient le jour de sa validation, même si vous la retirez de « Mon entreprise » : seule la suppression du devis, ou de votre compte, les efface.` (V2-g) |
| `SOUS_TRAITANTS_D_UNE_AUTRE_ENTREPRISE_CONTRAT` | fin : `…qui n’a souvent pas de compte Opus.` | ajouter : ` Un devis validé qui la nomme garde son nom et son numéro SIRET tels qu’ils étaient le jour de sa validation ; seule la suppression du devis, ou du compte de l’artisan, les efface.` (troisième personne, comme la branche) |
| `EXCLUSIONS_DE_L_EXPORT` | `…mais reste dans votre espace privé jusqu’à la suppression de votre compte ;` | `…mais reste dans votre espace privé jusqu’à la suppression de votre compte ; le document d’un devis validé qui n’a pas encore été rangé, dont l’emplacement n’est rendu qu’une fois rangé ;` |
| `CE_QUI_EST_GARDE` | fin : `…dans son carnet ou dans ses devis.` | `…dans son carnet ou dans ses devis, validés compris.` (« artisan », plus haut dans la même phrase, est ANCIEN : la règle de vocabulaire ne juge que les fragments écrits par 4b) |
| « Combien de temps » | `Si vous êtes artisan, vos devis en préparation sont conservés tant que vous ne les supprimez pas, et partent avec votre compte. Votre base de postes aussi ; supprimer un devis ne retire pas les phrases que vous en avez rangées dans votre base.` | `Si vous êtes artisan, vos devis, en préparation ou validés, sont conservés tant que vous ne les supprimez pas, et partent avec votre compte ; un devis validé garde avec lui sa copie figée et son document. Votre base de postes aussi ; supprimer un devis ne retire pas les phrases que vous en avez rangées dans votre base. Le compteur des numéros de vos devis reste tant que votre compte existe, pour qu’un numéro ne soit jamais redonné à un autre devis de ce compte, et part avec lui.` (« Si vous êtes artisan, » est ANCIEN) |
| « Cookies et traceurs » | après `…et le prochain aperçu efface ceux qu’une fermeture forcée aurait laissés.` | ajouter : ` Le document d’un devis que vous validez y est fabriqué lui aussi : Opus l’efface quand ce téléphone l’a rangé dans votre espace privé et, dans tous les cas, au plus tard à votre déconnexion. Un document que vous rouvrez y est téléchargé, puis effacé quand vous le fermez, et à votre déconnexion.` — « Six éléments » ne change pas : comme l'aperçu, ces fichiers de travail sont décrits hors de ce compte (mineur 13) ; « au plus tard » est vrai même pour un document rangé depuis un AUTRE téléphone, et même si iOS vide le dossier avant (mineur 12) |

**Vérité, avant d'écrire chaque phrase, relue contre le code** : la
suppression d'un devis validé emporte son bloc et son document (4a,
`supprimerDevisValide` + `on delete cascade`) ; le compteur part avec le
compte (55.1) ; l'export rend `mes_devis_valides` (chemin du document compris)
et `numerotation_de_mes_devis` ; l'administration n'a aucune règle sur
l'espace `devis` (§2). Si une phrase ne tient pas, elle ne s'écrit pas : on la
corrige et on le dit.

### E.3 Les autres textes de l'étape E

| clé | aujourd'hui | demain | statut |
|---|---|---|---|
| `AIDE_VALIDITE` (`devis.js` l.2752) | `À compter de la date du devis, celle qui sera imprimée dessus : le jour où vous le remettrez au client, pas celui où vous l’avez commencé.` | `À compter de la date du devis, celle qui sera imprimée dessus : le jour où vous le validerez, pas celui où vous l’avez commencé ni celui où vous l’enverrez.` | CAHIER (reproposé ; mineur 3) |
| `TEXTES_DE_L_ECRAN.numeroEtDate` (`etapes-apercu.js` l.236) | `Le numéro et la date du devis se poseront quand vous le remettrez.` | `Le numéro et la date du devis se poseront quand vous le validerez avec « Valider et numéroter » : ce sera la date du jour de la validation, pas celle du jour où vous l’enverrez.` | CAHIER (reproposé ; mineur 4) |
| `CE_QUE_GARDE_UN_DEVIS_VALIDE` (`emetteur.js`, NOUVELLE, en tête de `MonEntreprise.js`, en lecture ET en édition) | — | `Un devis déjà validé garde ce qui était écrit ici le jour de sa validation.` | PLAN |
| `TEXTES_DE_LA_PRESENTATION.coutDuRetrait` | `Vos devis s’imprimeront sans logo. Le fichier reste…` | `Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Le fichier reste dans votre espace privé jusqu’à la suppression de votre compte. Touchez de nouveau pour confirmer.` | CAHIER (reproposé) |
| `…coutDuRetraitDemo` | `Vos devis s’imprimeront sans logo. Touchez…` | `Vos prochains devis s’imprimeront sans logo ; un devis déjà validé garde le sien. Touchez de nouveau pour confirmer.` | idem |
| `…logoEnregistre` | `Logo enregistré : il s’imprimera en tête de vos devis.` | `Logo enregistré : il s’imprimera en tête de vos prochains devis.` | idem |
| `…lesDeuxEnregistres` | `…l’aperçu de vos devis s’ouvrira en « {nom} », avec votre logo.` | `Logo et présentation enregistrés : l’aperçu de vos prochains devis s’ouvrira en « {nom} », avec votre logo.` | idem |
| `…logoRetire` | `Logo retiré de vos devis. Le fichier…` | `Logo retiré de vos prochains devis. Le fichier reste dans votre espace privé jusqu’à la suppression de votre compte.` | idem |
| `TEXTES_SOUS_TRAITANTS.tiers` (`emetteur.js` l.2264 ; V2-e) | fin : `…il part avec votre compte.` | `…il part avec votre compte. Un devis validé qui le nomme garde son nom et son numéro SIRET.` | CAHIER (reproposé) |

« Un devis déjà validé garde le sien » est vrai : le bloc garde le chemin du
logo, et l'espace `logos` n'a aucune règle de suppression (D5) : le fichier y
reste jusqu'à la suppression du compte.

## Étape C — le réseau, les fichiers, la démonstration, la parité

### C.1 `api.js`

| fonction | appel | rend | délai (libellé) |
|---|---|---|---|
| `validerDevis(devisId, { empreinte, composition, gabarit })` | `rpc('valider_devis', { p_devis, p_empreinte, p_composition, p_gabarit })` | `{ ok: true, numero, remisLe, annee, rang, deja }` ; `{ ok: false, code, erreur, definitif }` ; OP003 → `{ ok: false, code: 'OP003', passation: true, erreur }` ; réseau ou délai → `{ ok: false, coupure: true }` | 20 s (« La validation du devis », NOUVEAU) |
| `relireLeDevisValide` | `unDevisValide(devisId)` (EXISTANT : le devis et son bloc, `COLONNES_DU_BLOC`) | `{ ok: true, devis, bloc }` ; `{ ok: false }` | celui de `lectureDevis` (EXISTANT) |
| `rangerLeDocument(devisId)` | `rpc('ranger_le_document', { p_devis })` | `{ ok: true, chemin, octets, deja }` ; refus OP027 / OP034 ; coupure | 15 s (« Le rangement du document », NOUVEAU) |
| `relireLeDocument(proId, devisId)` | `storage.from('devis').list(proId, { search: devisId + '.pdf', limit: 10 })`, puis le SEUL objet dont le nom vaut exactement `devisId + '.pdf'` ; sa taille et son eTag lus dans `metadata` (les mêmes champs que `mes_devis_en_liste` compare) | `{ ok: true, objet: { octets, etag } \| null }` ; `{ ok: false }` | 10 s (« La relecture du document », EXISTANT) |
| `adresseDuDocument(proId, devisId)` | `adresseTemporaire(cheminDuDocument(proId, devisId), 60, 'devis')` — toujours une adresse SIGNÉE NEUVE (le cache du réseau de diffusion, 2c-3b-3) | `{ ok, url }` | 10 s (« Le téléchargement du document », NOUVEAU) |
| `supprimerDevisValideSupabase` (EXISTANT, retouché, M-11) | `remove([chemin])` rend `data` | l'étape du document rend `documentRetire: Array.isArray(data) && data.length > 0`, porté jusqu'à `issueDeLaSuppression` ; le jumeau (`supprimerValide`, `devis-demo.js`) aussi | inchangé (« Le retrait du document ») |

- **La projection de `devis_figes` pour la carte** (décisions 3 et 4, M-14) :
  une seconde lecture, par paquets de 50, des seuls devis `valide` /
  `a_ranger` de la page :
  `devis_figes?select=devis_id,client_nom:instantane->client->>nom,regime:instantane->emetteur->>regime_tva&devis_id=in.(…)`.
  DÉDUIT (la flèche JSON de PostgREST, non mesurée) : à éprouver à l'essai
  réel (§Fin). Un échec de cette lecture ne vide pas la liste : les cartes
  validées s'affichent sans nom et avec « Total ».
- L'aperçu de démonstration (`apercuDuDevisDeLaBaseDemo`) rend `empreinte` = 32
  caractères hexadécimaux DÉTERMINISTES de l'instantané et du statut
  (`empreinteDeDemonstration(json)` : quatre FNV-1a 32 bits à graines
  différentes, bout à bout, dans `devis-demo.js`), `rendus` =
  `[{ instantane: VERSION_INSTANTANE, composition: VERSIONS_DU_RENDU.composition,
  gabarit: VERSIONS_DU_RENDU.gabarit }]` (DÉRIVÉ, mineur 17), `statut: 'essai'`.
- `baseDevisDeDemo()` injecte `validation: { apercuDe, rendusAcceptes,
  blocageDe, fichierAbsentDe }` : `apercuDe` est la MÊME fonction que l'aperçu
  de démonstration (sinon la démonstration rendrait OP029 partout).
- Un crochet de mesure, dans le bloc `if (__DEV__)` d'`OpusApp.js` (l.184-194,
  à côté de `__opusSuppressionDemo`) : `globalThis.__opusValidationDemo =
  (code = null) => api.poserRefusDeValidationDemo(code)` ; le jumeau lève à la
  prochaine validation l'erreur `{ code, message }` que la base lèverait
  (OP029, OP030, OP031, OP032…, ou `'coupure'`), jusqu'à ce qu'on pose `null`.
  Inerte sur la vraie base.
- Le jumeau de `valider` ne compte PAS les crochets (A1 est une règle de
  l'application, pas de la base) ; F.13 vérifie qu'aucun devis de
  démonstration qui doit pouvoir se valider n'en porte.

### C.2 `storage.js`

**`estDejaLa(statut, corps)`** (pure, exportée, G-2) : vrai pour un HTTP 409 ;
vrai pour un HTTP 400 dont le corps (texte JSON ou objet) dit `statusCode` 409
(en texte ou en nombre) ou `error` « Duplicate » / « KeyAlreadyExists » ; faux
pour tout le reste (403, 413, 415 dans un 400, un corps illisible, un 200).
Faite tourner par F.9 sur les 12 réponses de N4 et les deux formes MESURÉES
sur la vraie base (`{"statusCode":"409","error":"Duplicate","message":"The resource already exists"}` sous HTTP 400, et la même avec
`KeyAlreadyExists`).

**`envoyerLeDocumentDuDevis({ uri, proId, devisId, octets })`** :

- refuse `octets > 10 485 760` AVANT l'envoi (→ `trop_lourd`) ;
- `POST {url}/storage/v1/object/devis/{proId}/{devisId}.pdf` — jamais par
  `envoyerFichier` ni `envoiTelephone` (un nom `${userId}/${nom}-${Date.now()}`
  serait refusé par la règle de l'espace, et la session d'arrière-plan ne rend
  pas la main hors ligne ; S63 quater) ;
- en-têtes construits EN LIGNE dans l'appel (jamais un objet à part ni un
  `...spread`) : `Authorization: Bearer <jeton>`, `apikey`, `'Content-Type':
  'application/pdf'` EXACTEMENT (STO-3), `'cache-control': 'no-cache'`, et
  **AUCUN `x-upsert`** ;
- au téléphone : `File.upload(url, { httpMethod: 'POST', uploadType:
  UploadType.BINARY_CONTENT, headers, sessionType: 'foreground', signal })`
  (`expo-file-system` 57 : `'background'` par défaut ; `signal` d'un
  `AbortController` arrêté à 60 s — « L’envoi du document », NOUVEAU) ;
- issues : 2xx → `{ ok: true }` ; `estDejaLa(status, body)` →
  `{ ok: true, dejaLa: true }` ; un autre refus HTTP → `{ ok: false, refus:
  true, phrase: messageClair(…) }` (un corps illisible → `Erreur ${status}`,
  PLAN) ; une coupure ou le délai → `{ ok: false, coupure: true }` ; pas de
  session → `Session expirée. Reconnectez-vous et réessayez.` (EXISTANT).

**`lireLeLogo`** (EXISTANT, retouché, mineur 6) : une erreur de l'adresse
signée dont le `statusCode` vaut 404 (ou dont le message dit « Object not
found ») rend `echec: 'introuvable'` ; les autres restent `adresse`. Rien ne
change pour l'aperçu (un logo illisible ne refuse jamais l'aperçu, A9).

**Vérifié par** `verifier-stockage` (N1 à N3 et la vérification de N2 qui dit
ce qui est EN TROP) et F.8, F.9.

### C.3 `devis-pdf.js` et `.web.js`

| fonction | téléphone | navigateur |
|---|---|---|
| `generationDesFichiers()` | un compteur du module, monté par `effacerLesDevisValides()` (TEL-7) | 0 |
| `purgerLesDevisValides(garder)` (mineur 12) | efface, dans `Paths.cache/devis-valides/`, tout fichier dont le `devis_id` (lu dans le nom) n'est pas dans `garder`, et tout PDF sans voisin ; ne lève jamais | rien |
| `documentDejaFabrique(devisId, bloc)` | garde par `fichiersARetenir` la paire de plus grand `n` dont le voisin a le même `devis_id`, la même empreinte et les mêmes versions que le bloc → `{ uri, octets }` ; efface un PDF sans voisin ou d'un autre bloc ; sinon `null` | `null` |
| `effacerLaPaire(uri)` | efface le PDF puis son `.json` | rien |
| `ouvrirLeDocumentRange({ url, devisId, octetsAttendus })` | `File.downloadFileAsync(url, Paths.cache/devis-ouverts/<devisId>-<n>.pdf)`, compare la taille → `{ ok: true, uri }` ; `{ ok: false, raison: 'taille' \| 'telechargement' }` | `{ ok: false, raison: 'web' }` |
| `effacerLesDocumentsOuverts()` | vide `devis-ouverts/` | rien |

`aRanger` (la garde de la purge) : les identifiants « à ranger » de la
dernière lecture de « Mes devis » ; « Mes devis » jamais lu → `[]`, et la
purge n'efface alors que les PDF sans voisin et ce qui n'est pas du devis du
geste. « La paire, ou rien » : le PDF est écrit AVANT son `.json` (EXISTANT).
Les deux enveloppes exportent les MÊMES noms (la vérification existante des
enveloppes, H.2).

### C.4 La parité — `generer-cas-validation.mjs`

`SUITE` passe de **48 à 64 gestes** ; chaque geste nouveau est joué par la
VRAIE base (une grappe PostgreSQL 16 privée, `PGHOST` sous `/dev/shm` : la
socket par défaut `-h /tmp -p 5433` n'existe plus) et par le jumeau. État au
bout des 48 gestes (LU, l.253-312) : D6 et D8 validés sans document ; D2
brouillon complet (OP028 plus haut) ; D1, D4, D9 supprimés.

| n° | geste | ce qu'il prouve |
|---|---|---|
| 49 | `poser_objet` D8 `PDF1` | — |
| 50 | `ranger` D8 | `range`, `deja: false` |
| 51 | `poser_objet` D8 `PDF3` (le MÊME eTag que `PDF1`, 123 457 octets) | — |
| 52 | `liste` | D8 `a_ranger` : la TAILLE seule compte (aucun geste ne l'éprouvait) |
| 53 | `ranger` D8 | `range`, `deja: false` (récrit) |
| 54 | `retirer_objet` D8 (geste NOUVEAU, des deux côtés : `delete from storage.objects …` ; le jumeau `retirerObjet`) | — |
| 55 | `liste` | D8 `a_ranger` (STO-1) |
| 56 | `poser_objet` D8 `PDF_MAX` (10 485 760 octets) | — |
| 57 | `ranger` D8 | `range` (la borne haute acceptée) |
| 58 | `poser_objet` D8 `PDF_TROP` (10 485 761 octets) | — |
| 59 | `ranger` D8 | OP034 `document` |
| 60 | `poser_objet` D8 `PDF_CHARSET` (`application/pdf; charset=binary`) | — |
| 61 | `ranger` D8 | OP034 `document` (STO-3) |
| 62 | `valider` D2, empreinte `autre` | OP029 |
| 63 | `valider` D2, empreinte `apercu` | un numéro (le chemin « Refaire l’aperçu » de CODE-1) |
| 64 | `liste` | l'état final |

Le jumeau doit rendre la même chose à chaque geste (la parité l'y oblige :
s'il ne juge pas la taille, la borne ou le type comme la base, le
`--verifier` rougit, et c'est le JUMEAU qu'on corrige). `cas-validation.json`
est RÉGÉNÉRÉ par le script (jamais à la main) ; l'oracle
`parite-cas-validation.txt` dit `cas: 64`, figé par `npm run essais-sql --
--figer parite-cas-validation`, son diff relu. `npm run essais-sql` reste à 49
entrées. `verifier-juge-sql` garde le bloc `if (VERIFIER)` entier et refuse un
générateur qui relit son propre fichier (B20).

## Étape D — les écrans

### D.1 `ApercuDevis.js` — le bouton, la confirmation, la chaîne (piste B)

- **La zone de validation** : sous le document, UNE rangée de 45 points — un
  filet de 1 point (`C.line`) + un enfant de 44 points, sans marge au-dessus,
  sans remplissage en bas. L'enfant, selon `decision = peutValider(etat,
  plateforme)` (appelée UNE fois par rendu), l'état de la chaîne (`enChaine`)
  et l'`issue` reçue de la saisie :

  | état | l'enfant |
  |---|---|
  | `decision.visible` et aucune issue `refus` | le bouton `valider` (44 pt, `C.accent`, encre `C.surAccent`) |
  | règle en échec, `suite: null` | la phrase COURTE de la règle (§A.6), `T.petit`, centrée, `numberOfLines={2}` (MESURÉE à 2 lignes au plus : elle tient dans 44 pt, 2 × 16 + 8) |
  | règle en échec, `suite: 'refaire'` | le bouton `refaireLApercu` ; la phrase de la règle va en PREMIÈRE ligne du dépliant « Ce que montre cet aperçu », et elle est annoncée à VoiceOver (pour le logo, la phrase A9 est déjà au-dessus du document) |
  | chaîne en cours | l'étape (`etapeEnregistrement`…), sans bouton ; « Présentation » cachée (N21) |
  | issue `refus`, `suite: 'refaire'` (OP029, OP030) | le bouton `refaireLApercu` ; la phrase de la base en bandeau rouge ET en première ligne du dépliant |
  | issue `refus`, `suite: 'revenir'` | la phrase `nonValide` ; la phrase de la base en bandeau rouge ET dans le dépliant |
  | issue `coupure`, `reessayable`, `bloque` | le bouton `valider` (gardé) ; la phrase en bandeau |

  **Le document garde au moins 60 % de la hauteur à 320 × 568 dans CHAQUE
  état et avec CHAQUE phrase** (II.11, §F.4).
- **Les gardes du bouton** (G.8 d les fige telles quelles, M-1) :
  - « Valider et numéroter » : `!enChaine && !(issue && issue.genre ===
    'refus') && decision.visible === true && decision.suite === 'valider'` ;
  - « Refaire l’aperçu » : `!enChaine && (decision.suite === 'refaire' ||
    (issue && issue.genre === 'refus' && issue.suite === 'refaire'))` ;
  - `nonValide` : `!enChaine && issue && issue.genre === 'refus' &&
    issue.suite === 'revenir'`.
- **« Détails de la fabrication »** (Opus Dev, `__DEV__`) devient la DERNIÈRE
  ligne du dépliant « Ce que montre cet aperçu », plus une rangée sous le
  document ; « Revenir au document » ferme le dépliant (X2).
- **La feuille de confirmation** (`FeuilleBas`) : `titre`, `corps`, `essai`
  si présent, puis `confirmer` et `annuler`. Un double appui n'ouvre qu'une
  feuille (`ouverteRef`) ; la confirmation est relue à l'OUVERTURE par
  `confirmationDeLaValidation(seance.pourValider())` ; `confirmer` ferme la
  feuille PUIS appelle `onValider(decision)` (M-2 : la décision lue à l'appui,
  jamais recalculée par la saisie).
- `onRefaire` n'est qu'un rappel vers la saisie (§D.3).

### D.2 `CarteApercu.js`

Passe `plateforme` (`Platform.OS`), l'`issue` de la saisie, `onValider`,
`onRefaire` ; aucune autre logique.

### D.3 `SaisieDevisScreen.js` — la chaîne, le verrou, l'issue

- `validationRef = useRef(false)`. **Lu en TÊTE** de `sortir` (AVANT le cas
  `parLeRetour` : X4), de `fermerCarte`, de `changerPresentationApercu` et de
  `refaireLApercu` (N17) : pendant la chaîne, toute sortie montre
  `validationEnCours` (bandeau) et ne fait rien d'autre ; la déconnexion
  passe par `sortir` (`quitterSaisieDevis`) et attend donc elle aussi ; le
  geste de retour d'iOS est tenu par le même verrou.
- **L'issue appartient à la LECTURE** (M-1) : `issueRef.current = { jeton,
  issue }` ; la carte ne reçoit l'issue que si `jeton ===
  seance.pourValider().jetonDeLecture`. Un changement de présentation garde
  donc l'issue (même jeton) ; « Refaire l’aperçu » et une nouvelle ouverture
  l'effacent (jeton neuf).
- `refaireLApercu()` (M-1) : refusée pendant la chaîne ; crée une séance
  NEUVE par la même fabrique que `ouvrirApercu` (une fonction commune,
  `creerSeanceDeLApercu()`, sans `lecture` : elle enregistre et RELIT, donc
  une empreinte neuve), arrête l'ancienne, la pose (`seanceApercuRef`,
  `setSeanceApercu`), monte `cleCarte`, la démarre. Elle n'appelle jamais
  `dansLaPresentation` (B2).
- `validerLeDevis(decision)` — l'ordre des `if` est figé par F.6 bis :
  1. `if (validationRef.current || carteRef.current !== CARTE_APERCU) return;`
     (V2-a : la carte ouverte DOIT être celle de l'aperçu) ;
  2. `if (!decision || decision.visible !== true || decision.suite !==
     'valider') return;` (aucun rappel de `peutValider` : M-2) ;
  3. `validationRef.current = true;` puis `r = await validerEtRanger(outils)`
     dans un `try … finally { validationRef.current = false; }` ;
  4. `if (r.interrompu === true) return;` ;
  5. `if (r.ok === true || r.numerote === true)` → la passation (ci-dessous) ;
  6. `if (r.passation === true)` → la passation ;
  7. sinon → `issueRef.current = { jeton, issue: r }`, le bandeau de l'issue.
- **La passation passe par `passationFaite`** (mineur 8) : une seule, même si
  une écriture tardive rapporte OP003 en même temps ; elle appelle la prop
  NOUVELLE `onDevisNumerote(r)` (§D.7), ou `onDevisValide(devis, phrase)`
  (EXISTANT) pour OP003 venu d'ailleurs.
- `outilsDeLaValidation` : `enregistrer = attendreLaFile` (jamais
  `enregistrerTout`, qui fermerait la carte : S56) ; `composition` et
  `gabarit` pris dans `VERSIONS_DU_RENDU`, jamais dans la séance (N9) ;
  `etat = seance.pourValider()` ; `aRanger` reçu d'`OpusApp` (les « à ranger »
  de « Mes devis » lu).

### D.4 `AfficheurPdf.web.js` (PAGE-7)

La bande « APERÇU — ce document n’est pas remis » n'est posée que pour un
aperçu ; pour la page d'un devis validé (l'exemple validé, ou un devis validé
ouvert au navigateur), la bande dit `TEXTES_DE_L_ECRAN.bandeWebValide` (PLAN) :
`Page du devis, sans ses pages A4 ni leurs marques : le document se fabrique sur iPhone.`

### D.5 `FicheDevisValide.js` — Rouvrir, Ranger, CODE-3

- **CODE-3** : la fiche relit l'objet de SON dossier (`relireLeDocument`) et en
  tire `etatDuDocumentLu` ; jamais « rangé » sur la seule foi de
  `bloc.document_chemin`.
- `range` → bouton `rouvrir` : `adresseDuDocument` (signée NEUVE) →
  `ouvrirLeDocumentRange` → l'afficheur (`AfficheurPdf`, le CHEMIN LOCAL :
  S63 quinquies) ; échec → `telechargementImpossible` ; taille différente →
  `documentAbsent` ; au navigateur → la phrase `ouvrirSurIphone`, sans
  bouton. Le fichier ouvert est effacé à la fermeture
  (`effacerLesDocumentsOuverts`).
- `a_ranger` → bouton `ranger` → `rangerDepuisLaFiche` (§A.4) ; succès →
  bandeau vert `documentRange`, relecture de la fiche ET de « Mes devis »
  (l'écart de la construction perdue, « aucun bandeau après Ranger », est
  fermé) ; échec → la phrase sous le bouton, en rouge. Au navigateur : la
  phrase `rangerSurIphone`, sans bouton (V2-i).
- `inconnu` → aucun des deux, la phrase de lecture de 4a et « Réessayer ».
- La suppression prend le verrou du devis (§A.5) ; son issue suit
  `documentRetire` (M-11).
- Tous les textes viennent de `TEXTES_DE_LA_VALIDATION` : AUCUN texte écrit à
  la main dans le JSX (la règle de D.3 ter, gardée).

### D.6 `DevisScreen.js` — décisions 3 et 4, et M-14

- `FOND_PAR_ETAT.valide = C.ink` (la pastille « Validé » en noir) ;
  `brouillon` et `a_ranger` inchangés ; l'encre par `surFond(fond)` (EXISTANT).
- la carte d'un devis `valide` / `a_ranger` affiche le nom du client FIGÉ lu
  par la projection (§C.1) — illisible → aucun nom, jamais celui de la fiche
  d'aujourd'hui — et son libellé de total par `libelleDuTotalFige(regime
  figé)` ; un brouillon garde `libelleTotal` d'aujourd'hui.

### D.7 `OpusApp.js`

- `devisNumerote(r)` (NOUVEAU, la seule porte de la passation d'une chaîne) :
  bandeau VERT (`showBanner`) pour `ok`, ROUGE (`showErreur`, `C.bad`) pour un
  échec après le numéro ; relit « Mes devis » s'il a déjà été lu ; ouvre la
  fiche par `poserFicheDuDevis` (`etatLu` : `valide` pour `ok`, `a_ranger`
  sinon). Sa forme entière est figée par N13.
- **La déconnexion garde l'ordre d'aujourd'hui** (M-8) :
  `if (!(await quitterSaisieDevis())) return;` en PREMIÈRE instruction ; puis
  `api.signOut()`, … ; puis `effacerLesDevisValides()` ; puis,
  NOUVEAU, `effacerLesDocumentsOuverts()` ; puis `onSortie(…)` en dernier.
  L'import de `devis-pdf` gagne `effacerLesDocumentsOuverts` : la ligne figée
  par « 2c-3b-2 » change, dans le même commit, en le disant.
- passe `aRanger` (les identifiants « à ranger » de la liste lue) à la
  saisie et à la fiche.

## Étape F — les contrôles

Tout contrôle changé dit pourquoi dans son commentaire. La numérotation suit
celle de la construction perdue (`3-banc.md`), pour que le banc se rejoue
sans traduction.

### F.1 à F.13 — `verifier-devis`, section F

| id | ce qu'elle fait tourner |
|---|---|
| F.0 | `validation-devis.js` n'importe que ses six fichiers (§A) ; aucune horloge (`new Date`, `Date.now`, `jourAParis(`) |
| F.1 | `peutValider` sur ≥ 45 cas : chaque règle en échec SEULE (10), ses formes limites (empreinte de 31 et 33 caractères, majuscules, `rendus` objet, triplet aux clés dans un autre ordre, triplet plus grand sur un champ, statut inconnu, `presentationInconnue` avec la montrée en `epure` (M-5), `crochets` non entier) ; la table du logo (8 lignes) ; la garde 0 (5 cas) ; puis L'ORDRE : les 45 paires de règles en échec ensemble, la PREMIÈRE parle ; la `suite` de chaque cas ; et `faitsDeLaPage` à SIX clés |
| F.2 | `confirmationDeLaValidation` (§A.2) |
| F.3 | UNE PORTE : hors de `validation-devis.js`, `peutValider` et `confirmationDeLaValidation` appelées une fois chacune dans `src/`, par `ApercuDevis.js` (relevé dans l'arbre de tout `src/` : N23, X3) |
| F.4 | `validerEtRanger` sur ≥ 45 scénarios de faux outils : les 37 de la construction perdue et ceux de la v2 (OP029 → `refaire`, OP030 → `refaire`, OP031 et OP032 → `revenir`, 40P01 → `reessayable`, la séance arrêtée après le numéro, un « déjà là » qui passe à `ranger`, la relecture du bloc qui échoue, le logo lu et passé, un faux `fabriquer` qui LÈVE sans la clé `logo`, la fabrique web → `fabricationSurIphone` au navigateur, un refus de fabrique sur l'iPhone → `fabricationRefusee`, trop lourd → paire effacée, refus HTTP → `documentNonRange`) ; les neuf garanties de §A.3 |
| F.5 | `rangerDepuisLaFiche` : la paire existante reprise (jamais `fabriquer` alors) ; « déjà là » → `ranger` ; `deja` → succès ; un échec ne rend jamais `range` ; le verrou (deux gestes, un appel) ; la génération relue (N27a) ; au navigateur, aucun appel |
| F.6 | la saisie branche la chaîne : `outilsDeLaValidation` porte `attendreLaFile` (S56) et `VERSIONS_DU_RENDU` (N9) ; **F.6 bis** l'ordre des `if` de `validerLeDevis`, écrit en toutes lettres (S57b) ; **F.6 ter** la fiche branche « Ranger » avec un objet écrit là et une génération réelle (N27b) ; `refaireLApercu` n'appelle pas `dansLaPresentation` et lit le verrou (B2) |
| F.7 | la garde de sortie : la PREMIÈRE instruction de `sortir`, `fermerCarte`, `changerPresentationApercu`, `refaireLApercu` lit `validationRef` (un `if (validationRef.current) {}` vide est refusé ; N17, X4) ; la déconnexion (§D.7, N18), refusée sous un alias |
| F.8 | l'envoi ne passe jamais par `envoiTelephone` (S63 quater) ; « Rouvrir » passe le CHEMIN LOCAL à l'afficheur (S63 quinquies A et B) |
| F.9 | `estDejaLa` sur 14 réponses (N4) ; `etatDuDocumentLu` contre la démonstration ET contre l'oracle SQL (les `liste` de `cas-validation.json`, dont 52 et 55 : N5) ; `fichiersARetenir` sur 12 dossiers |
| F.10 | `resumeDuBloc` et `libelleDuTotalFige` lisent le bloc FIGÉ, jamais la fiche (B15, B29) ; la carte de `DevisScreen` les branche |
| F.11 | `issueDeLaSuppression` : étape `devis` avec `documentRetire` vrai / faux / absent (N15, N20) ; `supprimerDevisValideSupabase` et le jumeau rendent `documentRetire` |
| F.12 | les 41 clés de 4b : chacune employée dans `src/` hors de `devis.js` (aucune morte) |
| F.13 | les crochets de la démonstration : aucun sur les devis qui doivent se valider ; un devis de démonstration en garde un, pour que la règle 9 se voie sans `.env` |

### F.2 bis — `verifier-stockage`

N1 (`sessionType`), N2 (`x-upsert` : le message dit ce qui est EN TROP), N3
(`Content-Type` exact) ; la taille jugée avant l'envoi ; `estDejaLa` branché
dans `envoyerLeDocumentDuDevis`.

### F.3 — `verifier-apercu`, `verifier-legal`, `verifier-emetteur`, `verifier-etats`, `verifier-imports`, `lire-exports`

- `verifier-apercu` **G.8 a–i** : (a) les déclarations ; (b) `peutValider`
  appelé UNE fois, dans `ApercuDevis.js` ; (c) la feuille de confirmation
  (ses textes, `confirmer` avant `annuler`) ; **(d) les trois gardes de §D.1,
  telles quelles** ; (e) jamais « Réessayer » sur un refus définitif ; (f) le
  bouton n'existe que dans la présentation enregistrée ; (g) pendant la
  chaîne, ni « Présentation » ni ses choix (N21) ; (h) les trois montages
  (l'aperçu, l'exemple, la saisie) ; (i) `onRefaire` ne fait qu'appeler la
  saisie. **G.7** perd « aucun bouton « Valider et numéroter » » et gagne :
  le bouton n'existe que dans `ApercuDevis.js`, son libellé par `T.valider`.
  **H.2** : six clés de `faitsDeLaPage` ; « Détails de la fabrication » en
  dernière ligne du dépliant ; la zone et le bouton (piste B). **H.6** : la
  forme ENTIÈRE de ce que l'état ajoute (§B.1).
- `verifier-legal`, le bloc 4b : **S64** `VERSION > '2026-12-05'` (avec le
  plafond existant `<= demainUTC`, M-7) ; **N24** (le bloc d'historique suit
  `VERSION`, suivi de « VERSION PRÉCÉDENTE : '2026-12-05' ») ; la CGU « Vos
  devis » MOT POUR MOT (copie en toutes lettres) ; chaque phrase de §E.2 et
  §E.3 en toutes lettres ; les ancres « devis en préparation » réancrées
  (V2-b) ; les quatre colonnes déplacées dans `NOMMEES_DEVIS` (V2-c) ; « Ce
  que nous collectons » nomme chaque colonne de `devis_figes` et de
  `devis_compteurs`, lues dans le schéma, comme pour `devis` ; **la règle de
  vocabulaire sur une liste FERMÉE** des textes écrits par 4b (les 41 clés,
  `PHRASES_DU_DEVIS_VALIDE.module*`, `bandeWebValide`, les fragments de §E.2
  et §E.3, la CGU) : aucun « remis », « envoyé », « engage », « vérifi »,
  « certifi », « agréé », « garanti », « artisan » (sauf la branche du CONTRAT
  et les mots anciens nommés) ; **N28** (un nom sans texte rougit) ;
  **N28bis** : `CLES_4A` (les 41 clés de 4a en toutes lettres) et le
  classement de CHAQUE clé en « de 4a » ou « de 4b ».
- `verifier-emetteur` « 6a bis » : les copies des textes de la présentation,
  de `tiers` et de `CE_QUE_GARDE_UN_DEVIS_VALIDE`.
- `verifier-etats` **N13** : `devisNumerote` figé entier, le rouge `C.bad`
  pour un échec après le numéro ; **N13 bis** : jamais de vert pour un échec,
  dans la fiche non plus (B14).
- `verifier-imports` : la garde pC (étape 0).
- `lire-exports` : l'absence de `zocial` (étape 0).

### F.4 — Les mesures (hors `npm run verifier`)

- `mesure-devis`, section 4b (démonstration, vrais événements tactiles) : le
  bouton (44 × 361 à 393, 44 × 288 à 320) ; la confirmation exacte ; la chaîne
  tenue contre « ‹ Devis », la flèche, deux onglets, la déconnexion ; au
  navigateur, la chaîne va jusqu'à `fabricationSurIphone` (le devis est
  numéroté, son document se fabrique sur iPhone) ; par `__opusValidationDemo`
  : OP029 → « Refaire l’aperçu », qui RELIT et rend le bouton ; OP029 puis un
  aller-retour de présentation → toujours « Refaire l’aperçu » (B23) ; OP031 →
  `nonValide`, sans bouton ; la fiche « Document à ranger » (au navigateur :
  `rangerSurIphone`) ; le bandeau rouge `rgb(180, 67, 43)` ; « Mes devis » avec
  le client et le libellé figés, la pastille sur l'encre `rgb(26, 27, 25)`. La
  section 4a perd `RIEN_DE_4B` en le disant.
- `mesure-apercu` **II.11** : la part du document à 393 × 852 et 320 × 568 dans
  CHAQUE état de §D.1 et avec CHAQUE phrase courte de la rangée (posées par
  le crochet de mesure) : ≥ 60 % partout, la rangée à 45 points, le bouton
  ENTIER à l'écran.

### F.5 Ce qui se lance à la main

`npm run essais-sql` (49 entrées, la parité à 64 cas) ; `mesure-devis` ;
`mesure-apercu` ; les quatre exports et `lire-exports`.

## Banc

Dans un `git clone` sous `/dev/shm`, après F. Chaque sabotage doit faire
rendre le code 1 à `npm run verifier` PAR LA VÉRIFICATION VISÉE (la ligne
« Relire » de `verifier-devis`, instable à la charge, ne compte pas).

1. **Les 51 de `3-banc.md`**, rejoués : S57b et N28bis d'abord (les deux trous
   fermés) ; avec la renumérotation des règles (§A.1) ; N4 vise désormais
   `estDejaLa` ; N15 et N20 visent `documentRetire` ; S62 est refusé par le
   texte « en préparation ou validés ».
2. **Nouveaux** :

| id | sabotage | doit être refusé par |
|---|---|---|
| B1 | après OP029, la carte remet « Valider et numéroter » (l'ancien CODE-1) | G.8 d, F.4, mesure-devis 4b |
| B2 | `refaireLApercu` appelle `dansLaPresentation` | F.6, G.8 i |
| B3 | OP031 rangé en `refaire` | F.4 |
| B4 | la règle 9 ne compte plus « voir l’en-tête » | F.1, `compterLesCrochets` sur le corpus |
| B5 | « liste vide » remise APRÈS les crochets | F.1 (l'ordre) |
| B6 | la règle 4 accepte un statut inconnu | F.1 |
| B7 | le verrou retiré de la suppression de la fiche | F.5 |
| B8 | la paire non effacée après `ok` | F.4 |
| B9 | une séance arrêtée après le numéro rend une issue muette | F.4 |
| B10 | `generation` non relue après l'envoi | F.4 |
| B11 | `x-upsert: true`, ou un `Content-Type` dans un objet construit à part | F.2 bis |
| B12 | `sessionType` retiré | F.2 bis |
| B13 | « Ranger le document » recompose au lieu de reprendre la paire | F.5 |
| B14 | un bandeau VERT pour un échec dans la fiche | F.5, N13 bis |
| B15 | la projection lit le nom de la fiche d'aujourd'hui | F.10 |
| B16 | `VERSION` à `2026-12-05` (puis plus tôt), puis à après-demain | S64, puis le plafond existant |
| B17 | une phrase de §E.2 changée en même temps que sa copie figée | **attendu VERT** (C2 de 2c-2 : seule la relecture du juriste la tient) — à noter, pas à fermer |
| B18 | la CGU « Vos devis » avec « garanti » | la règle de vocabulaire |
| B19 | `require('@expo/vector-icons')` dans un fichier de `src/` | `verifier-imports` |
| B20 | le générateur de parité relit `cas-validation.json` | `verifier-juge-sql` |
| B21 | `logoIncomplet` dit « n’a pas pu être lu » | F.1 (N8bis) |
| B22 | `confirmationDeLaValidation` datée par `new Date()` | F.0, F.2 |
| B23 | l'issue OP029 gardée dans la CARTE (perdue après un aller-retour de présentation) | mesure-devis 4b, G.8 d |
| B24 | la règle 7 ne regarde plus `presentationInconnue` | F.1 |
| B25 | `fabricationSurIphone` aussi sur l'iPhone | F.4 |
| B26 | `estDejaLa` ne lit plus le corps (le 409 dans un 400) | F.9 (= N4) |
| B27 | la chaîne fabrique sans relire le bloc (l'état de l'aperçu à la place) | F.4 |
| B28 | `documentRetire` ignoré par `issueDeLaSuppression` | F.11 |
| B29 | le libellé du total d'un devis validé pris au régime d'aujourd'hui | F.10 |
| B30 | l'index d'icônes remis par un sous-chemin qui le charge (`@expo/vector-icons/build/Icons`) | `verifier-imports`, `lire-exports` (`zocial`) |
| B31 | la purge efface le fichier du devis du geste | F.4 (garantie 8) |
| B32 | `validerLeDevis` refuse quand une carte est ouverte (l'ancien V2-a) | F.6 bis, mesure-devis 4b |

3. **Les neutralisations** (une vérification retirée EN MÊME TEMPS que le
   défaut qu'elle garde) : rejouer les 8 de la construction perdue (S10 vu
   par les essais SQL seuls ; S63 ter par D.2 seule) et les noter ; elles ne
   se ferment pas.
4. Un trou trouvé est fermé dans le dépôt, son sabotage rejoué refusé, puis
   les 60 contrôles et le linter (32, 0 `no-undef`).

## Fin — la vérification d'ensemble, la relecture, les essais

1. `npm run verifier` (60, CODE 0) ; le linter (32, 0 `no-undef`) ;
   `npm run essais-sql` (49 entrées), puis, après le commit,
   `npm run essais-sql -- --comme-github` ; les trois générateurs
   `--verifier` ; les quatre exports et `lire-exports` (marge ≥ 15 000,
   attendue vers 172 000) ; `mesure-devis` (4a et 4b) ; `mesure-apercu` ;
   `schema.sql` inchangé ; aucun caractère invisible brut ajouté ; aucune
   donnée personnelle ni identifiant de modèle.
2. La relecture en quatre angles de `6-consignes-de-la-relecture.md`
   (code et écran, sécurité et base, droit et textes, contrôles), un
   contradicteur par constat grave ou moyen ; une seule relecture
   (« Accélérer »).
3. **Avant l'essai sur la vraie base** : la pièce de l'éditeur SQL (§2.1),
   donnée au propriétaire, collée par lui, relue par son md5.
4. **L'essai sur la vraie base** — avec l'accord du propriétaire, Opus fermé :
   deux artisans et un particulier jetables à Brest, les deux preuves SIRET
   d'essai réécrites ; au NAVIGATEUR, la chaîne va jusqu'au numéro puis
   `fabricationSurIphone` (le devis est validé, son document non rangé) ; par
   `curl` : l'envoi d'un vrai PDF dans `devis`, le MÊME nom une seconde fois
   (le corps réel du 409 dans un 400, passé à `estDejaLa`), `ranger_le_document`,
   la projection JSON (`->>`), `list` avec `search`, le `cache-control` relu
   dans la liste ; puis le ménage par le chemin de l'application.
5. L'essai sur l'iPhone (Opus Dev), sur un brouillon d'essai créé exprès : la
   chaîne entière jusqu'au bandeau vert, « Rouvrir le document », la fiche,
   VoiceOver, les icônes (pC : elles n'ont jamais été vues sous Hermes), et,
   si possible, un refus OP029 au passage de minuit.

## 11. Le découpage des commits

Un commit par étape, chacun POUSSÉ aussitôt, dans cet ordre : **0, A, B, E,
C, D, F, banc, fin** (E passe avant C : V2-c). Chaque titre commence par
« 2c-3b-4b (en cours) : … — NE PAS FAIRE git pull » jusqu'au dernier commit
de code ; chaque message rappelle : aucune migration ; la pièce de l'éditeur
SQL à coller avant que le bouton serve sur la vraie base ; aucun vrai devis
avant J-V1 ; le nombre de devis « à ranger » relevé (0 le 16/12).

| commit | contenu | contrôles EXISTANTS qui changent, dans ce commit, en le disant |
|---|---|---|
| 0 | pC | `verifier-devis` (la règle pC, l.11994) ; `verifier-imports` (garde nouvelle) ; `lire-exports` (`zocial`) |
| A | `validation-devis.js` ; textes et fonctions de `devis.js` (`issueDeLaSuppression` comprise) | `verifier-devis` B.1 (la copie de `TEXTES_DE_LA_VALIDATION`, l.18170), D.3 bis (`issueDeLaSuppression`, l.18756) |
| B | séance, composition (`etatDuLogoLu`, `compterLesCrochets`), fabrication | `verifier-apercu` H.2 (cinq → six clés, l.10243-10249) |
| E | les textes légaux, `VERSION` (la date de Paris DU commit), `AIDE_VALIDITE`, `numeroEtDate`, « Mon entreprise » ; message : « CGU « Vos devis » : à approuver » tant qu'elle ne l'est pas | `verifier-legal` (les ancres « devis en préparation » : l.1531-1532, 1551-1555, 1677, 3243, 3312, 3367, 3488, 3659, 3686, 3881, 3890, 3918 ; `NOMMEES_QUAND_ON_VALIDERA` → `NOMMEES_DEVIS`, l.3228-3240 ; les copies de M2) ; `verifier-emetteur` (6a bis) ; `verifier-devis` (la copie d'`AIDE_VALIDITE`) ; `verifier-apercu` (la copie de `numeroEtDate`) ; `verifier-tva` si une phrase qu'il fige change |
| C | api, storage, devis-pdf, démonstration, parité 64 | `verifier-devis` « 2c-3b-2 » (le corps d'`effacerLesDevisValides`, l.6614-6620 ; N27c), D.2 / D.2 bis / D.2 ter (`documentRetire`, l.18572-18705) ; `verifier-stockage` ; `verifier-lectures` si une lecture nouvelle l'exige ; l'oracle `parite-cas-validation.txt` (`cas: 64`) |
| D | les écrans | `verifier-devis` D.3 ter (la fiche fait Rouvrir et Ranger, toujours sans texte écrit à la main, l.18768-18790), D.6 (le nom figé, l.18893), la pastille (`C.ink`, l.6837), « 2c-3b-2 » (l'import d'`OpusApp`, l.6613) ; `verifier-apercu` G.7 (l.11462-11470) ; `verifier-etats` ; `mesure-devis` (`RIEN_DE_4B`) |
| F | les contrôles nouveaux et les mesures | — |
| banc | les trous fermés | — |
| fin | les corrections de la relecture, puis la documentation (`CLAUDE.md` — dont la phrase « la validation se fera sur l'iPhone seulement » et la ligne de 2b-4 sur `conso_tva_intra` —, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md`, le cahier archivé dans `docs/CAHIER-LOT-2C-3B.md`, ce dossier fondu et retiré) | — |

Le DERNIER commit de code (après la relecture) retire « NE PAS FAIRE git
pull » : 4b n'a ni migration ni module natif ; le propriétaire fait
`git pull` puis `npx expo start -c`.

## 12. Les textes à montrer au propriétaire

Dans cet ordre, chacun avec ce qu'il dit et où il s'affiche :

1. **la CGU « Vos devis »** (§E.1) — la question au propriétaire ;
2. les phrases légales de §E.2 et §E.3 (collecte, ce que voient les autres,
   base légale, décision automatique — le temps seulement —, blocage, ce qui
   reste d'un client, sous-traitants (deux branches), export, ce qui est
   gardé, durée, cookies, `AIDE_VALIDITE`, `numeroEtDate`,
   `CE_QUE_GARDE_UN_DEVIS_VALIDE`, les textes de la présentation, `tiers`) ;
3. la confirmation (clés 2 à 6) et les quatre étapes (7 à 10) ;
4. les phrases à la place du bouton (clés 22 à 32) et `refaireLApercu`,
   `nonValide` ;
5. les issues de la chaîne (11 à 19, dont `fabricationRefusee`) ;
6. la fiche (33 à 41) ;
7. `bandeWebValide`, `PHRASES_DU_DEVIS_VALIDE.module` et `.moduleAbsent`, les
   libellés des délais (« La validation du devis », « Le rangement du
   document », « Le téléchargement du document », « L’envoi du document »),
   `Erreur ${status}` ;
8. ce qui change sans texte : la pastille « Validé » en noir ; le nom et le
   libellé du total FIGÉS sur la carte d'un devis validé (M-14, l'application
   de sa décision 4) ; le bouton collé au filet (piste B) ; « Détails de la
   fabrication » au bout du dépliant ; le bandeau vert après « Ranger le
   document » ; les icônes chargées autrement (pC : rien ne change pour lui) ;
   au navigateur, un devis se valide et son document se fabrique ensuite sur
   l'iPhone.

## 13. Ce que ce plan ne sait pas, et ce qui reste ouvert

- le texte EXACT approuvé le 15/12 pour la CGU, et les textes exacts du
  cahier §6.7 : perdus, reproposés ;
- la flèche JSON de PostgREST, `storage.list` avec `search`,
  `sessionType: 'foreground'` hors ligne, `AbortController` sur l'envoi
  natif : DÉDUITS, à éprouver (§Fin, 4 et 5) ;
- la largeur exacte des phrases de deux lignes sous WebKit : mesurée sous
  Chromium seulement (et la critique, sous une autre largeur, comptait une
  ligne de plus pour quatre d'entre elles) ;
- l'attente au pire pendant la chaîne : environ 4 min 20 s (enregistrement,
  validation 20 s × 2, relecture, logo 15 s, fabrication jusqu'à 90 s, envoi
  60 s, rangement 15 s), aucune sortie permise ; d'ordinaire quelques
  secondes. Le choix de la construction perdue est gardé, et dit ;
- un document de plus de 10 Mo ne se rangera jamais (chaque « Ranger » le
  refabrique pareil) : rare (60 lignes font quelques centaines de Ko) ;
- **les points ouverts de 4a et d'avant, qui restent après 4b** (mineur 21) :
  CODE-2 (200 places : « plus tard ») ; PAGE-6 (les portes du bas composent une
  page validée sans son logo figé : une garde en profondeur, qui toucherait
  `document-devis.js`) ; PAGE-7 au-delà de la bande du navigateur (les phrases
  d'aperçu autour de l'EXEMPLE validé) et TEL-8 (VoiceOver « Aperçu prêt » sur
  l'exemple) ; SEC-3 (OP032 refuse pour un fichier que la page ne cite pas :
  une migration ; ne mord pas aujourd'hui, MESURÉ par la critique) ; CTL-8 (la
  phrase d'OP029 oublie une cause : une migration, V2-j) ; CONTRE-SEC-1 côté
  base (un appel direct à `valider_devis` passe encore ; A1 ne protège que
  l'application) ; la pièce de l'éditeur SQL tant qu'elle n'est pas collée.

## 14. La question au propriétaire, et ce qui se dit sans question

**La seule décision qui lui revient** : la CGU « Vos devis » (§E.1). Le texte
approuvé le 15/12 est perdu ; celui de la v1 disait des choses fausses
(G-1). Le texte v2 le remplace-t-il ? Sans réponse au moment de l'étape E,
l'étape part quand même, marquée « à approuver » (M-13).

**À lui dire, sans question** (ce ne sont pas des décisions) :

- pC est fait : les icônes se chargent autrement, rien ne change pour lui, le
  paquet maigrit d'environ 187 Ko ;
- la piste B est faite pour les petits iPhone ;
- au navigateur, un devis peut se valider, et son document se fabrique
  ensuite sur l'iPhone (le cahier le prévoyait) ; Android ne valide pas ;
- la carte d'un devis validé dit le nom ET le libellé du total tels qu'ils
  étaient le jour de la validation (sa décision 4, appliquée jusqu'au bout) ;
- **un geste à faire avant le premier essai du bouton sur la vraie base** :
  coller dans Supabase → SQL Editor la pièce de l'éditeur SQL (§2.1),
  refaite à l'octet près ;
- les textes de §12 sont à lui montrer, et les choix de 4a encore à valider
  (`piedTronque`, `suppressionInconnueDocument`, `suppressionInconnueDevis`,
  « Reprendre » / « Ouvrir »).
