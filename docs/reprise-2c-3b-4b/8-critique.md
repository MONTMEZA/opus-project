# Critique adverse du plan reconstruit de 2c-3b-4b (v1, `44a8fed`)

Écrite le 16/12/2026, sur `7-plan.md` tel qu'il est au commit `44a8fed`.
Le but : trouver ce que le plan oublie, contredit ou suppose à tort, AVANT
qu'un agent ne reconstruise 4b dessus. Chaque point a sa preuve et sa
correction. Rien n'a été écrit dans le code : seul ce fichier est ajouté.

**Comment les preuves sont marquées** — MESURÉ : fait tourner ou compté ici
(Node, le navigateur, le connecteur de lecture) ; LU : lu dans le code, le
schéma ou les fichiers de ce dossier, avec la ligne ; DÉDUIT : raisonné, non
éprouvé.

**La vraie base** n'a été lue que par sa FORME, par le connecteur
`SupabaseLecture` (définitions, droits, md5 des corps, des comptes) ; aucun
contenu de ligne, aucune écriture.

**Le classement** suit la règle « Accélérer » (08/11/2026) : est **grave** ce
qui perd des données, affiche quelque chose de faux dans un texte qui engage,
ou casse le seul chemin de secours d'un état ; **moyen** ce qui affiche
quelque chose de faux à l'écran, contredit une décision ou la construction
perdue, ou laisserait un commit rouge ; **mineur** le reste.

**En bref : 2 graves, 14 moyens, 22 mineurs.** Les deux graves : le texte de
la CGU « Vos devis » (§E.1) dit faux, et « Ranger le document » ne peut
jamais réussir après un envoi coupé (§C.2). Aucun ne demande de migration ;
tous se corrigent dans le plan avant la reconstruction.

---

## 1. Ce qui tient (vérifié, pour ne pas le revérifier)

| affirmation du plan | vérification |
|---|---|
| §2 : les neuf objets de la base existent, avec les bons droits et les bons corps | MESURÉ (connecteur de lecture, 16/12) : md5 de `valider_devis` `017eded7…`, `ranger_le_document` `32303e54…`, `mes_devis_en_liste` `47dcd223…`, `apercu_du_devis` `ce435d7a…`, `rendus_acceptes` `430688bc…` ; `anon` n'exécute rien, `authenticated` oui ; 0 bloc figé, 0 devis `remis`, 0 « à ranger », 3 devis, 0 compteur ; l'espace `devis` privé, 10 485 760 octets, PDF seulement, trois règles `to authenticated` |
| §2 : `preparer_suppression_compte` est encore l'ANCIENNE | MESURÉ : `b5267c6b…` sur la vraie base ; le corps de `schema.sql` (13.6) fait `771f8a4335f8ace3f8f189ea65127f2b`, MESURÉ ici sur le fichier |
| TEXTES_DE_LA_VALIDATION a 41 clés en 4a, et aucune clé de 4b n'en heurte une | MESURÉ (Node) : 41 clés ; aucune des clés de la table §A.6 n'existe déjà |
| §E.2, « Une décision automatique » : `conso_tva_intra` ne compte PAS pour un client « pour son entreprise » | LU (`schema.sql` 49.9, le `continue when v_valable = 'professionnel' …`) ET MESURÉ par la vraie fonction : `cas-remise.json`, cas 77 (« pour son entreprise, au réel sans n° de TVA : conso_tva_intra ne compte plus »). Le plan a raison ; c'est la ligne de 2b-4 dans CLAUDE.md qui dit plus que le code |
| §E.2 : les ancres des textes d'aujourd'hui | MESURÉ (Node, sur les textes RENDUS de `legal.js`) : chacune trouvée une fois (celle d'`EXCLUSIONS_DE_L_EXPORT` deux fois, parce que la constante est servie à deux endroits : la changer change les deux, c'est voulu) |
| §E.3, colonne « aujourd'hui » de la présentation et de `tiers` | MESURÉ (Node) : identiques au code |
| Étape 0 (pC) : un seul fichier importe `@expo/vector-icons` | LU : `src/components/icons.js:7`, et aucun autre dans `src/`, `App.js`, `index.js` |
| SEC-3 ne mord pas aujourd'hui | MESURÉ (comptes seulement) : 1 assurance avec un chemin, et 0 chemin d'assurance, de signe ou de sous-traitant sans son fichier ; aucun logo. La première validation du propriétaire ne prendra donc pas OP032 pour un fichier oublié |
| le poids (§0, Étape 0) | cohérent avec les mesures perdues (8 236 017 sans pC ; pC −187 370 ; fin 8 055 119, marge 172 614) |

---

## 2. Graves

### G-1 — La CGU « Vos devis » (§E.1) dit faux, dans le seul texte qui engage

Le texte proposé :

> Ce que vous déclarez dans Opus — dans « Mon entreprise », dans votre carnet
> de clients et dans vos devis — s’imprime sur vos devis tel que vous l’avez
> écrit, sous votre responsabilité. […] son numéro n’est jamais redonné à un
> autre de vos devis.

Trois choses fausses, et le plan l'annonce « Vrai » :

1. **« dans votre carnet de clients … s’imprime »** : le téléphone, l'e-mail
   et les notes d'un client n'entrent JAMAIS dans l'instantané (LU :
   `supabase/champs-instantane.json`, et la règle écrite en 2c-1 : « Le
   téléphone, l'e-mail et les notes du client n'y entrent jamais »). Une
   phrase opposable qui dit qu'ils s'impriment est fausse.
2. **« tel que vous l’avez écrit »** : la base rogne, la composition met en
   forme (un SIRET par groupes, des montants, des dates), une partie de
   l'identité vient du répertoire Sirene et n'a pas été « écrite » par
   l'artisan, et une moitié de « Mon entreprise » ne s'imprime que si le
   devis la choisit (lieux de dépôt, signes, sous-traitants). LU :
   `champs-instantane.json`, colonne `imprime`.
3. **« jamais redonné à un autre de vos devis »** : le compteur part avec le
   COMPTE (55.1) ; un nouveau compte, même sur le même SIREN, repart de 1
   (CLAUDE.md, 2c-3b). 4a dit déjà la bonne chose, deux fois :
   `suppressionFaite` « …ne sera redonné à aucun autre devis de ce compte. »
   (MESURÉ, Node). La confirmation `confirmationCorps` (§A.6) porte la même
   faute.

La décision Q3 du propriétaire (10/12) était « ce que vous déclarez dans Opus
s’imprime sur vos devis sous votre responsabilité » : c'est l'énumération et
« tel que vous l’avez écrit » ajoutés par le plan qui la rendent fausse.

**Correction** (à lui faire approuver, §6, question 1) :

> **Vos devis** — Ce que vos devis impriment de ce que vous avez déclaré dans
> Opus — dans « Mon entreprise », sur la fiche de votre client et dans le
> devis lui-même — y figure sous votre responsabilité. C’est vous qui validez
> chaque devis, avec « Valider et numéroter » : il prend alors un numéro et la
> date du jour, et il ne se modifie plus. Vous pouvez le supprimer ; son
> numéro n’est redonné à aucun autre devis de ce compte. Un devis validé
> pendant l’essai d’Opus porte « Document d’essai — sans valeur » sur chaque
> page, et le garde.

Et dans `confirmationCorps` : « …et son numéro ne sera redonné à aucun autre
devis de ce compte. » La copie figée de `verifier-legal` change avec, et la
règle de vocabulaire la relit (aucun mot interdit : vérifié à l'œil).

### G-2 — Après un envoi coupé, « Ranger le document » ne réussit plus JAMAIS

§C.2 range les réponses de l'envoi par **statut HTTP** : « 200 → ok ;
409 → `dejaLa` ; 400/403/413/415 → refus ». §A.4 en tire « un 409 « déjà
là » n'est pas un échec ».

Or l'API du stockage **ne rend jamais un 409 HTTP** pour un nom déjà pris :
elle rend **HTTP 400, avec `"statusCode":"409"` dans le corps**. MESURÉ deux
fois sur la vraie base : M2 (07/12, « le même chemin une seconde fois : 400,
`{"statusCode":"409",…"KeyAlreadyExists"}` ») et 2c-3b-3 (14/12, « puis 400 ·
409 : rien de remplacé »). Les 413 et 415 arrivent de la même façon, dans un
400 (MESURÉ en M2).

Le scénario, sur un réseau de chantier :

1. la chaîne envoie le PDF ; le stockage le reçoit, mais la réponse se perd
   → issue `envoiCoupe`, la fiche s'ouvre ;
2. l'artisan touche « Ranger le document » → `documentDejaFabrique` reprend
   la paire → `envoyer` → **HTTP 400** (le fichier est déjà là) → rangé dans
   les refus → phrase d'échec ;
3. `ranger` n'est jamais appelé. Le devis reste « Document à ranger » pour
   toujours, chaque appui échoue, et la phrase parle d'un refus au lieu de
   ranger le fichier qui est là. La seule issue que l'artisan trouvera :
   supprimer un devis validé.

La construction perdue l'avait vu et tenu : **N4**, « estDejaRange ne
reconnaît plus statusCode 409 dans un 400 », refusé par F.9 sur 12 réponses
(LU : `3-banc.md`). Le plan a gardé le NOM `estDejaRange` mais lui a donné un
autre rôle (§A.6 : comparer le bloc et l'objet), et la reconnaissance du 409
dans un 400 a disparu.

**Correction** :

- une fonction pure `estDejaLa(statut, corps)` (`storage.js` ou `devis.js`) :
  vrai pour un 409 HTTP, ET pour un 400 dont le corps dit `statusCode` 409
  (en texte ou en nombre), ou `error` « Duplicate » / « KeyAlreadyExists » ;
  faux pour tout le reste (403, 413, 415, un corps illisible). Faite
  tourner sur les 12 réponses de N4, plus les deux formes MESURÉES ci-dessus ;
- `envoyerLeDocumentDuDevis` rend `{ ok: true, dejaLa: true }` dans ces cas,
  et seulement eux ; `ranger_le_document` relit l'objet du stockage et
  l'enregistre (il est idempotent : `deja: true` pour le même fichier, LU
  56) ;
- le sabotage N4 revient dans le banc, refusé par la vérification qui fait
  tourner `estDejaLa`.

---

## 3. Moyens

### M-1 — Les gardes du bouton (§D.1) remettent CODE-1, et G.8 d le figerait

§D.1 écrit les deux gardes que G.8 d doit figer :

- « Valider et numéroter » : `!enChaine && decision.visible && decision.suite === 'valider'` ;
- « Refaire l’aperçu » : `!enChaine && (decision.suite === 'refaire' || issue?.suite === 'refaire')`.

La première **ne lit pas l'issue de la chaîne**. Après un refus OP029,
l'état de la séance n'a pas changé, donc `peutValider` rend encore
`visible: true, suite: 'valider'` : les DEUX boutons s'affichent. Après
OP031 (`revenir`), « Valider et numéroter » reste à côté de `nonValide`.
C'est exactement CODE-1 (`5-relecture-du-code.md`), et G.8 d le
verrouillerait. LU (le texte des deux gardes) ; DÉDUIT (le rendu).

Deux trous de plus dans le même chemin :

- **l'issue ne survit pas à un changement de présentation.** La carte est
  remontée à chaque changement (`setCleCarte`, LU `SaisieDevisScreen.js`
  l.2537-2545) et `dansLaPresentation` reprend la MÊME lecture (LU,
  `etapes-apercu.js`). Si l'issue vit dans la carte, l'aller-retour
  « Classique » → « Épuré » l'efface : le bouton revient sur l'empreinte
  périmée → OP029 → et ainsi de suite ;
- **la carte ne peut pas installer une séance neuve.** §D.2 fait appeler
  `seance.redemarrer()` par la carte ; or la séance appartient à la saisie
  (`seanceApercuRef`, `setSeanceApercu`, `setCleCarte`, LU l.2537-2545). Une
  séance rendue à la carte et jamais posée ne s'affiche pas : « Refaire
  l’aperçu » ne fait rien de visible.

**Correction** :

- l'issue d'un refus appartient à la LECTURE : la saisie la garde
  (`issueDeLaLecture`), `dansLaPresentation` la transmet, et seul
  `redemarrer` (une lecture neuve) l'efface ;
- garde du bouton « Valider et numéroter » :
  `!enChaine && !issueRefus && decision.visible && decision.suite === 'valider'`,
  où `issueRefus` = une issue `refus`, `numerote`, `passation` ou `ok` ;
- `onRefaire` est une fonction de la SAISIE, `refaireLApercu(seance)`,
  bâtie comme `changerPresentationApercu` (elle pose la séance neuve, monte
  `cleCarte`, la démarre), refusée pendant la chaîne (`validationRef`) ;
- G.8 d fige ces gardes-là ; un sabotage de plus : « l'issue OP029 perdue
  après un aller-retour de présentation ».

### M-2 — §D.3 appelle `peutValider` dans la saisie, ce que F.3 et N23 refusent

§D.3, étape 2 : « rien à valider (`!seance` ou `peutValider` invisible) ».
Or §A.1 et F.3 posent UNE porte : `peutValider` appelée une fois dans `src/`,
par `ApercuDevis.js` ; et le sabotage N23 de la construction perdue est
précisément « peutValider appelée par la saisie », refusé par F.3 et G.8 b
(LU : `3-banc.md`). Construit tel quel, le commit D rougit F.3, ou F.3 est
affaibli.

**Correction** : la carte passe à `onValider(decision)` la décision lue au
moment de l'appui (celle qu'elle a déjà) ; la saisie vérifie
`decision && decision.visible === true && decision.suite === 'valider'`,
sans rappeler `peutValider`.

### M-3 — La chaîne ne dit pas d'où vient le bloc figé, ni qui lit le logo : sur l'iPhone, elle ne fabriquerait jamais

- `valider_devis` rend `{ numero, remis_le, annee, rang, deja }`, **pas le
  bloc** (LU : `schema.sql` 55.7, et §C.1 du plan lui-même). La garantie 4
  de §A.3 dit pourtant « le BLOC FIGÉ relu par `relireLeStatut` ou rendu par
  la validation ». Dans le chemin normal (`ok`), aucune étape ne lit le
  bloc : `relireLeStatut` n'apparaît que dans la branche `coupure`.
- `fabriquer({ bloc, devis })` : `composerLeDevisValide` **lève** si la clé
  `logo` manque (LU : `composition-apercu.js` l.313-314, « la clé « logo »
  manque dans les données — passez le logo lu, ou null »). Ni les outils de
  §A.3 ni ceux de §A.4 n'ont de lecteur du logo.

Aucun contrôle du plan ne le verrait : F.4 et F.5 font tourner de faux
outils, et au navigateur la chaîne s'arrête avant la fabrication. Le défaut
ne se montrerait qu'à l'essai sur l'iPhone (§Fin, 4).

**Correction** : dans §A.3, après le numéro, une étape `relireLeBloc`
(`devis_figes`, les 11 colonnes, comme `relireLeStatut`) ; son échec →
`numerote` + `documentNonRange`. Dans les outils de §A.3 et §A.4,
`lireLeLogo(chemin)` → `{ ok, octets }` ou la cause, passé à `fabriquer`
(`logo: null` quand le bloc n'a pas de logo) ; ses refus prennent
`PHRASES_DU_LOGO_VALIDE`. La garantie 4 devient « le bloc relu APRÈS le
numéro ». F.4 et F.5 gagnent un faux `fabriquer` qui lève si `logo` manque.

### M-4 — Sur l'iPhone, une fabrication refusée dirait « se fabrique sur iPhone »

§A.3, issue `numerote` : « `fabricationSurIphone` (au navigateur, ou
`fabrique.ok === false`) ». `fabricationSurIphone` dit « Son document se
fabrique sur iPhone : ouvrez ce devis dans Opus sur votre iPhone… ». Sur
l'iPhone, un refus de la fabrication (versions, logo, présentation, module
absent, écriture) afficherait donc une phrase fausse, juste après un numéro.
Les phrases justes existent : `PHRASES_DES_VERSIONS*`,
`PHRASES_DU_LOGO_VALIDE`, `PHRASES_DU_DEVIS_VALIDE.module`, `.moduleAbsent`,
`.ecriture`, `.marque` (LU : `composition-apercu.js`,
`fabrication-apercu.js`).

**Correction** : `fabricationSurIphone` seulement pour
`plateforme === 'web'` ; sur l'iPhone, une clé NOUVELLE `fabricationRefusee`
(« Devis validé : %. Son document n’a pas pu être fabriqué : » suivi de la
phrase de la fabrication), à montrer au propriétaire.

### M-5 — Une présentation enregistrée inconnue passe la règle 7 : un devis numéroté que cette version ne sait pas fabriquer

Règle 7 : « `etat.presentation` (montrée) est connue ET égale à
`etat.presentationEnregistree ?? 'epure'` ». Or quand l'enregistrée est une
valeur que cette version ne connaît pas, la séance pose
`presentationEnregistree: null` et `presentationInconnue: true`, et montre
« Épuré » (LU : `enregistreeConnue`, `etapes-apercu.js` l.841-842 ;
`presentationDeLaFiche`, `composition-apercu.js` l.219-224). Donc
`null ?? 'epure'` = `'epure'` = la montrée : la règle passe. La base valide
(elle ne regarde pas la présentation), le bloc fige la valeur inconnue, et
`composerLeDevisValide` refuse ensuite (`presentation_inconnue`, LU l.359) :
un devis numéroté sans document, et, avec M-4, une phrase fausse.

Le cas existe : une version plus récente d'Opus (une quatrième présentation)
sur un téléphone, une plus ancienne sur l'autre (le propriétaire et son frère,
Opus Dev et une future « preview »).

**Correction** : la règle 7 commence par `etat.presentationInconnue === true`
→ `presentationInconnue` ; F.1 gagne ce cas ; un sabotage de plus.

### M-6 — `numberOfLines={2}` coupera cinq des phrases de la rangée

MESURÉ (Chromium, Inter 400, 288 px de large — l'écran de 320 moins deux
gouttières de 16) :

| phrase | lignes à 11 px (`T.petit`) | à 12 px (`T.courant`) |
|---|---|---|
| `presentationInconnue` | 3 | 3 |
| `logoIllisible` | 3 | 3 |
| `basePasPrete` | 2 | 3 |
| `motifsNonLus` | 2 | 3 |
| `marqueursSurLaPage` | 2 | 3 |
| `coupureValidation` | 4 | 4 |

Coupée à deux lignes, la phrase perd sa fin, c'est-à-dire ce qu'il faut
faire (« …mettez Opus à jour pour valider ce devis », « …« Présentation de
vos devis » »). Et II.11 (§F.4) ne mesure que « les cinq états » quand §D.1
en a huit. `coupureValidation` est dite « sous le bouton gardé » en §A.6 et
« en bandeau » en §D.1.

**Correction** : la rangée porte une phrase COURTE (deux lignes au plus,
MESURÉE pour CHAQUE clé, pas par état) ; la phrase entière va en première
ligne du dépliant « Ce que montre cet aperçu » et est annoncée à VoiceOver —
le chemin que §D.1 prévoit déjà pour `suite: 'refaire'`. `coupureValidation`
en bandeau seulement. II.11 mesure chaque phrase de la rangée, à 320 et à
393.

### M-7 — S64 « égale à la date du commit » ferait rougir GitHub dès le lendemain

§F.3 : « S64 (`VERSION` égale à la date du commit…) » ; le banc B16 :
« `VERSION` à une date passée » doit être refusé. Un contrôle ne connaît pas
la date du commit : il comparerait à la date du jour, et rougirait à chaque
envoi à partir du lendemain (des e-mails « Run failed » au propriétaire).
C'est contraire à la règle DROIT-R6 (« aucun contrôle ne peut refuser une
VERSION du lendemain »), et à la forme de tous les autres blocs de
`verifier-legal` : `VERSION >= '<date du lot>'` (LU l.325, 514, 1326…) et
`VERSION <= demainUTC` (l.2382-2386). La construction perdue écrivait
d'ailleurs S64 ainsi : « VERSION est plus récente que celle de M2
(05/12/2026) » (LU : `3-banc.md`).

**Correction** : S64 = `VERSION > '2026-12-05'` (et le plafond existant
`<= demainUTC`) ; B16 « une date passée » = une date ≤ 2026-12-05 ; la date
exacte se tient au commit, par la règle « VERSION et la date du bloc
changent ensemble ».

### M-8 — Trois commits ne laisseraient pas les contrôles verts, et §D.7 contredit la construction perdue

§11 promet que chaque commit laisse les 60 contrôles verts. Trois contrôles
existants rougiraient sans être listés :

- **commit B** : `faitsDeLaPage` gagne une sixième clé ; `verifier-apercu`
  H.2 exige CINQ clés en toutes lettres (LU l.10243-10249). §11 ne nomme
  pour B que « H.6, E.2 ter ». (La construction perdue l'avait changé : N19,
  « H.2 … six clés ».)
- **commit C** : `generationDesFichiers` monte dans `effacerLesDevisValides`
  (§C.3) ; or `verifier-devis` « 2c-3b-2 » fige le CORPS entier de cette
  fonction (LU l.6614-6620). (Perdu : N27c.)
- **commit D** : §D.7 met `effacerLesDevisValides()` AVANT la fermeture de
  la session ; le même contrôle exige qu'il vienne APRÈS `api.signOut(` et
  avant `onSortie(` (LU l.6603-6610). La construction perdue gardait cet
  ordre : N18 la tenait par « la PREMIÈRE instruction est
  `if (!(await quitterSaisieDevis())) return;` », le contrôle 2c-3b-2
  restant vrai (LU : `3-banc.md`).

**Correction** : §D.7 garde l'ordre d'aujourd'hui (`quitterSaisieDevis` en
premier, `effacerLesDevisValides` puis `effacerLesDocumentsOuverts` après
`api.signOut`, avant `onSortie`) ; §11 nomme, pour B, H.2 ; pour C et D, le
contrôle « 2c-3b-2 » de `verifier-devis` (le corps refiché, « un seul
appelant » gardé) ; et la numérotation de F est unifiée (§D.7 renvoie à
« F.9 », la table de §F.1 appelle la déconnexion « F.8 »).

### M-9 — Les phrases « devis en préparation » gardées : contraire à la construction perdue, et S62 ne peut plus se rejouer

§E.2 garde « vos devis en préparation eux-mêmes : … » et « vos devis en
préparation sont conservés… », et ajoute une phrase à côté. La construction
perdue les avait REMPLACÉES (banc S62 : « « Ce que nous collectons » nomme
les devis (en préparation ou validés) … et les phrases qu'elles remplacent
ont disparu (« vos devis en préparation eux-mêmes », « vos … ») », LU :
`3-banc.md`). Le banc du plan (item 1) dit rejouer les 51 sabotages, dont
S62 — mais le texte du plan EST l'état saboté de S62 : il ne peut pas être
refusé.

**Correction** : « …et vos devis, en préparation ou validés, eux-mêmes : … »
et « …vos devis, en préparation ou validés, sont conservés tant que vous ne
les supprimez pas, et partent avec votre compte. » ; puis seulement ce qui
est propre à un devis validé.

### M-10 — « Ce que nous collectons » dit moins que ce que la copie figée garde

§E.2 : « une copie figée de tout ce que sa page imprime ce jour-là (votre
entreprise, votre client, ses lignes, ses totaux, sa présentation et
l’adresse de votre logo) ». La copie figée est l'instantané entier, et il
garde des faits qui ne s'impriment pas : la provenance du n° de TVA et le
texte coché d'une déclaration sur l'honneur (`preuve_tva.source`,
`.declaration_texte`, `.declare_le`), la date à laquelle le chantier neuf a
été confirmé (`devis.chantier_neuf_conso_le`), les réponses qui choisissent
les blocs de droit… MESURÉ (Node, `champs-instantane.json`) : sur 148
chemins, 35 marqués « non » imprimés. Un texte de confidentialité
qui en dit MOINS que ce qui est gardé est le mauvais sens.

**Correction** : « …une copie figée de ce qui compose sa page ce jour-là —
votre entreprise, votre client, ses lignes, ses totaux, sa présentation,
l’adresse de votre logo, et les réponses qui décident de ce qu’elle porte,
dont la façon dont votre numéro de TVA a été reconnu ou déclaré —, … ».
`verifier-legal` le relit mot pour mot.

### M-11 — `issueDeLaSuppression` : la condition est à l'envers, et la base ne donne pas le fait qu'il faut

§A.6 : « un refus OP015 APRÈS que le document est parti dit
`suppressionEchecDevisSansDocument` ». C'est l'inverse : la phrase
d'aujourd'hui (« Le document a été retiré, mais pas le devis… ») est fausse
quand AUCUN document n'est parti (A-FAIRE, « Après l'étape 2c-3b-4a »). Et le
téléphone ne le sait pas : `supprimerDevisValideSupabase` rend `{ ok: false,
etape: 'devis' }` dès que le retrait du stockage ne lève pas (LU : `api.js`
l.3985-4002), et le retrait d'un chemin ABSENT répond 200 avec une liste vide
(MESURÉ le 14/12, STO-5). La restriction à OP015 est aussi trop étroite :
toute erreur de l'étape du devis passe par là.

**Correction** : l'étape du document rend `documentRetire: data.length > 0`
(et le jumeau de démonstration aussi) ; à l'étape `devis`, quelle que soit
l'erreur, `suppressionEchecDevis` si `documentRetire === true`, sinon
`suppressionEchecDevisSansDocument`. C'étaient N15 et N20 de la construction
perdue (LU : `3-banc.md`).

### M-12 — La pièce de l'éditeur SQL est perdue ; le plan dit de la coller sans dire comment la refaire

§2 et §Fin, 3 : « APRÈS qu'il a collé la pièce de l'éditeur SQL ». Le
fichier `m1-editeur.sql` vivait dans le dossier de travail de l'ancienne
machine : il n'existe plus (MESURÉ : introuvable sur ce disque).

**Correction** : le plan dit de la REFAIRE depuis `schema.sql` (13.6) — la
fonction `preparer_suppression_compte()` seule, avec son `revoke`, ses
`grant` et son commentaire tels qu'ils y sont —, de vérifier AVANT de la
donner que le corps fait `771f8a4335f8ace3f8f189ea65127f2b` (MESURÉ ici sur
`schema.sql`), puis de la relire après le collage par le connecteur de
lecture (le md5 du corps sur la vraie base). Le texte se donne au
propriétaire dans un fichier du dépôt (`docs/reprise-2c-3b-4b/`), jamais
recopié à la main.

### M-13 — « L'étape E s'écrit, mais ne part pas » contredit la règle qui protège la reconstruction

§14, question 1 : sans réponse sur la CGU, « l'étape E s'écrit, mais ne part
pas ». Or §0.3 : « Chaque étape finie est commitée ET poussée (la leçon du
16/12) ». Une étape gardée en local est exactement ce qui a été perdu.

**Correction** : poser la question 1 MAINTENANT (avec le texte corrigé de
G-1), avant le commit A ; sans réponse au moment de E, pousser E quand même
— Opus est en essai, personne n'accepte ces conditions avant l'écran de
ré-acceptation (décision Q3) — avec, dans le message du commit, « CGU « Vos
devis » : à approuver ».

### M-14 — La carte d'un devis validé garde « Total TTC » / « Total » du régime d'AUJOURD'HUI

LU : `DevisScreen.js` l.153, `libelleTotal = regime === 'reel' ? 'Total TTC' :
'Total'`, pour toutes les cartes. Un artisan passé de la franchise au réel
lit « Total TTC » sur la carte d'un devis validé en franchise, dont la page
dit « Total ». A-FAIRE (« Après l'étape 2c-3b-4a ») rattache ce point à la
décision 4 (le nom figé) ; le plan (§D.6) prend le nom figé et oublie le
libellé.

**Correction** : la projection de §C.1 lit aussi
`regime:instantane->emetteur->>regime_tva` (le chemin existe :
`champs-instantane.json`) ; la carte d'un devis validé prend son libellé du
régime FIGÉ ; illisible → « Total ». À montrer au propriétaire (§6,
question 4).

---

## 4. Mineurs

1. **38 ou 39 clés ?** La table de §A.6 en compte **39** (34 « reprises » +
   `logoIllisible`, `refaireLApercu`, `nonValide`, `gesteEnCours`,
   `documentRange` ; MESURÉ) ; le texte dit 38 (§A.6, F.10, F.3) et « 34 + 4 »
   (§1.2). Les contrôles se fondent sur le nombre : l'écrire juste (40 avec
   `fabricationRefusee` de M-4).
2. **F.0 : les imports.** `validation-devis.js` « n'importe que quatre
   fichiers » ; or `PREFIXE_MANQUE` et `PREFIXE_MANQUE_PARTICULIER` vivent
   dans `emetteur.js` (LU l.1598-1599 ; `document-devis.js` les importe),
   `PRESENTATIONS` dans `devis-html.js` (l.133), et `jourFrancais` est PRIVÉE
   dans `document-devis.js` (l.220). Lister les vrais fichiers, ou exporter
   `jourFrancais` (sans changer la page) — et F.0 en conséquence.
3. **`AIDE_VALIDITE`** : « …le jour où vous le validerez, ni celui où vous
   l’avez commencé, ni celui où vous l’enverrez. » — « ni » après une
   proposition affirmative. Proposé : « …le jour où vous le validerez, pas
   celui où vous l’avez commencé ni celui où vous l’enverrez. »
4. **`numeroEtDate`** : « …la date sera celle du jour de la validation, pas
   celui où vous l’enverrez. » (« celle … pas celui »). Proposé : « …ce sera
   la date du jour de la validation, pas celle du jour où vous l’enverrez. »
5. **`documentNonRange`, `envoiCoupe`** disent « ouvrez ce devis dans « Mes
   devis » » alors que la passation OUVRE déjà la fiche (§D.7). Proposé :
   « …: touchez « Ranger le document » ci-dessous. »
6. **`logoNonLu` pour un fichier absent tourne en rond** (PAGE-10) : un logo
   absent du stockage rend aujourd'hui la cause « adresse », rangée sous
   « réseau » ; « Refaites l’aperçu » échouera toujours. Distinguer le 404
   (« Object not found ») dans `lireLeLogo` → `introuvable` → une phrase qui
   renvoie à « Mon entreprise », `suite: null`.
7. **`logoEntier`** : le calcul « entier / tronqué » doit être UNE fonction
   partagée par `faitsDeLApercu` et `composerLeDevisValide` (`imageEntiere`),
   sinon la règle 8 et la fabrication peuvent juger différemment.
8. **La passation de la chaîne passe par `passationFaite`** (LU l.1048,
   l.2219-2223) : sinon une écriture tardive qui reçoit OP003 et la chaîne
   ouvrent deux fois la fiche. Et la signature : `onDevisValide(devisVu,
   phrase)` aujourd'hui, `onDevisValide(r)` dans §D.3.
9. **Les erreurs non rangées de `valider_devis`** : 40P01 (tant que la pièce
   de l'éditeur n'est pas collée), 57014, 42501, PGRST202. §A.3 ne leur donne
   ni genre ni `suite` : avant le numéro, 40P01 et 57014 n'ont rien validé
   (bouton gardé, sûr : idempotent) ; 42501 → session ; PGRST202 → base pas à
   jour.
10. **N25 et N26** : un document trop lourd est EFFACÉ (pas gardé), et un
    refus HTTP de l'envoi ne dit pas `envoiCoupe` (LU : `3-banc.md`) ; les
    écrire dans §A.3, avec la phrase d'un refus d'envoi.
11. **N21** : « Présentation » cachée pendant la chaîne (G.8 g de la
    construction perdue) n'est pas dans §D.1.
12. **La purge du début de geste est oubliée** : `devis-pdf.js` (LU
    l.46-58) dit qu'au début de chaque validation et de chaque « Ranger le
    document », tout fichier de `devis-valides/` qui n'est pas celui d'un
    devis encore « à ranger » est effacé, « avec le geste (2c-3b-4b) ». Sans
    elle, un devis rangé depuis un AUTRE téléphone laisse sa paire sur le
    premier jusqu'à la déconnexion, et la phrase « Cookies » (« il y reste
    au plus jusqu’à ce qu’il le soit ») est fausse.
13. **« Cookies et traceurs » commence par « Six éléments »** (MESURÉ) : les
    documents de devis validés en sont-ils un septième ? Le compter, ou dire
    pourquoi non.
14. **La même phrase deux fois dans chaque branche des clients** : §E.2
    ajoute un paragraphe sur le devis validé, ET l'ajoute à
    `CE_QUI_RESTE_D_UN_CLIENT`, servie aux deux branches (LU l.2359-2381).
    L'écrire UNE fois, dans `CE_QUI_RESTE_D_UN_CLIENT`. (Cette constante dit
    « vous » dans la branche du contrat, à la troisième personne : un défaut
    d'avant 4b, à ne pas aggraver.)
15. **Le client figé porte aussi son SIRET et son type** (LU :
    `champs-instantane.json`) : « le nom, le numéro SIRET et l’adresse de
    votre client ».
16. **« Pourquoi, et sur quelle base »** : « …à ce qu’un numéro ne soit
    jamais donné deux fois » → « …dans votre compte » (même raison que G-1) ;
    idem « Combien de temps ».
17. **`RENDUS_DE_DEMONSTRATION`** écrit en dur `[{3, 5, 6}]` : le dériver de
    `VERSION_INSTANTANE` et `VERSIONS_DU_RENDU`, sinon la démonstration perd
    son bouton à la prochaine montée de version.
18. **La parité (§C.4)** : le générateur n'a pas de geste `retirer_objet`
    (LU : les types joués sont `valider`, `liste`, `ranger`, `ecrire`,
    `supprimer`, `poser_objet`, `bloquer`) — le geste 52 demande de l'écrire
    des deux côtés ; et les gestes 53 à 56 refont des cas que la suite a
    déjà (un rangement avant l'objet, une validation « déjà », OP029). Garder
    ceux qui ajoutent une preuve.
19. **§D.7, « Reprendre le brouillon »** : déjà fait par 4a
    (`ligneDesDevisDeLaDemande`, LU `devis.js` l.9253-9265 ;
    `DemandesRecuesScreen.js` l.399-405). Le retirer des tâches, pour qu'un
    agent ne récrive pas ce qui marche.
20. **Une confirmation `null`, un appui muet** : §A.2 dit « le bouton n'est
    alors pas touchable », §D.1 « `null` → pas de feuille » — le bouton est
    pourtant affiché. Faire de « les trois faits de la confirmation » une
    condition de `peutValider` (garde 0, ou `basePasPrete`).
21. **Les points ouverts de 4a que le plan ne nomme pas** : PAGE-6, PAGE-7
    (les phrases d'aperçu autour d'une page validée, au-delà de la bande du
    navigateur) et TEL-8 (VoiceOver « Aperçu prêt »), SEC-3 et CTL-8 (qui
    demandent une migration : à dire qu'ils restent), et le pied tronqué à
    200 (CODE-2, décidé « plus tard »). Une ligne chacun dans §13.
22. **Une garde qui mesure, en plus de la syntaxe (pC)** : `lire-exports`
    pourrait chercher, absente du `.hbc` iOS, une chaîne propre à une famille
    d'icônes qu'Opus n'utilise pas — la preuve que l'index est sorti du
    paquet, pas seulement de `icons.js`.

---

## 5. Ce que le plan v2 doit changer (liste à cocher)

- [ ] §E.1 et `confirmationCorps` : le texte de G-1 ;
- [ ] §C.2, §A.4, §A.6, banc : `estDejaLa` et N4 (G-2) ;
- [ ] §D.1, §D.2, §D.3, G.8 d : l'issue gardée par la lecture, la garde
      corrigée, `refaireLApercu` dans la saisie (M-1, M-2) ;
- [ ] §A.3, §A.4 : `relireLeBloc`, `lireLeLogo`, garantie 4 (M-3) ;
      `fabricationRefusee` (M-4) ;
- [ ] §A.1 règle 7 : `presentationInconnue` d'abord (M-5) ;
- [ ] §D.1, II.11 : des phrases courtes mesurées une à une (M-6) ;
- [ ] §F.3 et B16 : S64 en `> '2026-12-05'` (M-7) ;
- [ ] §D.7 et §11 : l'ordre de la déconnexion, H.2, le contrôle « 2c-3b-2 »
      (M-8) ;
- [ ] §E.2 : « en préparation ou validés » (M-9), la copie figée dite
      entière (M-10) ;
- [ ] §A.6 et §C.1 : `documentRetire` (M-11) ;
- [ ] §2 et §Fin : refaire la pièce de l'éditeur SQL depuis `schema.sql`
      (M-12) ;
- [ ] §14 : la question de la CGU tout de suite, et E poussée dans tous les
      cas (M-13) ;
- [ ] §C.1, §D.6 : le régime figé pour le libellé du total (M-14) ;
- [ ] les 22 mineurs.

---

## 6. Les questions à poser au propriétaire

1. **La CGU « Vos devis »** (G-1). Le texte approuvé le 15/12 est perdu ;
   celui du plan dit des choses fausses (le carnet de clients ne s'imprime
   pas en entier ; un compte supprimé repart du n° 1). Ce texte le
   remplace-t-il : « Ce que vos devis impriment de ce que vous avez déclaré
   dans Opus — dans « Mon entreprise », sur la fiche de votre client et dans
   le devis lui-même — y figure sous votre responsabilité. C’est vous qui
   validez chaque devis, avec « Valider et numéroter » : il prend alors un
   numéro et la date du jour, et il ne se modifie plus. Vous pouvez le
   supprimer ; son numéro n’est redonné à aucun autre devis de ce compte. Un
   devis validé pendant l’essai d’Opus porte « Document d’essai — sans
   valeur » sur chaque page, et le garde. » ?
2. **La validation au navigateur** (question 2 du plan, gardée) : CLAUDE.md
   dit « sur l'iPhone seulement » ; la construction perdue la laissait faire
   au navigateur (le document se fabrique ensuite sur l'iPhone, par « Ranger
   le document »). Lequel ?
3. **Après un refus** (question 3 du plan, gardée) : « Refaire l’aperçu »
   après OP029 ou OP030 ; plus de bouton et « Ce devis n’a pas été validé :
   le détail est dans « Ce que montre cet aperçu ». » après les autres. Et,
   à la place du bouton, une phrase COURTE, la phrase entière dans le
   dépliant (M-6) : d'accord ?
4. **Le libellé du total sur la carte d'un devis validé** (M-14) : suivre le
   régime de TVA FIGÉ le jour de la validation (comme la page), plutôt que
   celui d'aujourd'hui ?
5. **La pièce de l'éditeur SQL** (M-12) : le fichier est perdu ; Opus le
   refait depuis le dépôt et vous le donne à coller dans Supabase → SQL
   Editor, avant le premier essai du bouton sur la vraie base. D'accord ?
