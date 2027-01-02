# Plan de construction de 2c-5c — v2 : « Prévenir sans bloquer », la page « Ce devis fait suite au devis n° … du … », la pastille

Écrit le 02/01/2027 au soir, au commit `0f15889`. Il remplace la v1 (`776e0e8`), corrigée
d'après les trois critiques du même dossier (`critique-base.md`, `critique-ecran.md`,
`critique-droit.md`), la fin de l'essai sur l'iPhone (`../essai-iphone-2c-5.md`) et l'ajout
`A-AJOUTER-AU-PLAN.md`. Rien n'est construit. **Ce fichier suffit pour construire** : les
lectures et les critiques ne servent qu'à retrouver une preuve.

**MESURÉ** : joué (par la v1, une critique ou ici ; la source est dite quand elle compte).
**LU** : dans le code ou la vraie base. **DÉDUIT** : ni l'un ni l'autre.

Quatre morceaux, **UNE migration, sept commits de construction** :

1. **« Prévenir sans bloquer »** (sa réponse du 02/01/2027) : un devis « Oui » à la décennale,
   ou sans réponse, dont la seule attestation décennale JOINTE a une date passée, se valide,
   avec une alerte bien visible. Aucune jointe : Opus bloque toujours. « Non » suffit. Une
   ancienne attestation à côté de la nouvelle ne bloque plus. Cela change sa réponse P1 du
   12/11/2026, pour ce seul cas ;
2. **la page d'une nouvelle version** dit « Ce devis fait suite au devis n° … du … » (Q5,
   27/12/2026) ;
3. **la pastille d'un devis validé** dit la réponse du client (« Afficher la réponse »,
   02/01/2027) ;
4. **le formulaire d'une assurance** demande si le fichier et la date vont ensemble : c'est ce
   qui évite une date fausse sur un devis figé (ajout du 02/01/2027, et le constat grave de la
   critique de l'écran).

**Ce que l'étape ne fait PAS** : aucune table, aucune colonne, aucune donnée, aucun code `OP`
(`OP037` reste libre) ; `valider_devis` ne change pas ; aucune règle ajoutée à `peutValider`,
aucune case à cocher ; aucun texte légal, donc **aucune `VERSION`** ; aucun module natif,
aucun paquet. La décision du 15/12 (« L'application refuse » une page qui porte un « [à
compléter : …] ») reste : c'est la mention d'une assurance finie qui cesse d'être un
« [à compléter] ».

**Avant de commencer** : ses réponses à `QUESTIONS.md`. Le plan est écrit avec les trois
réponses recommandées ; le §12 dit ce qui change pour chaque autre réponse. Seul E0 peut
commencer sans elles.

---

## 1. La règle du rang 11

### 1.1 En mots

Parmi les assurances de l'entreprise, on ne regarde que celles de nature « décennale » dont
le fichier est JOINT (un chemin écrit). Leur état, au jour de Paris, le premier qui convient :

1. **valable** : au moins une finit aujourd'hui ou plus tard ;
2. **sans date** : au moins une n'a pas de date de fin — ou en a une qu'Opus ne sait pas lire ;
3. **finie** : au moins une est jointe, toutes ont donc une date passée ;
4. **absente** : aucune n'est jointe.

« Non » au devis : rien n'est demandé, rien n'est cité, aucune alerte. « Oui » ou rien :
« valable » et « finie » passent ; « sans date » et « absente » bloquent. **« Finie », et elle
seule, donne l'alerte.** Aucune limite d'ancienneté : finie depuis trois ans, elle passe aussi,
et l'alerte dit la date en entier.

### 1.2 Dans la base (`motifs_refus_remise`, `schema.sql` 49.9)

La lecture 3 bis (l. 16510 à 16526) gagne une colonne, la fonction une variable, et la
condition du rang 11 (l. 16668 à 16687) un morceau :

```sql
v_att_echue boolean := false;
-- … , coalesce(bool_or(a.valide_jusquau < v_jour), false)
--     into v_dec_sans_date, v_att_valable, v_att_echue
if v_decennale is not false and v_att_valable is not true
   and (v_dec_sans_date is true or v_att_echue is not true) then
```

Les trois phrases, leurs clés, leurs natures et les rangs ne changent pas : `CONTRAT_B2` reste
à 22 clés sur 14 rangs. `is not true`, jamais `not`.

**MESURÉ par la critique de la base** : 1 680 situations (0 à 3 assurances parmi 13 sortes, ×
« Oui », « Non », rien) par la vraie `apercu_du_devis` — 0 écart entre la base et le miroir, 0
entre « la base ne demande rien » et « la page n'a pas de crochet ». Aujourd'hui, 704 de ces
situations passent dans la base et sont bloquées par la page seule : c'est ce qu'il a vécu le
02/01.

### 1.3 Dans le miroir (`devis.js`)

- `etatDeLAttestation` finit ainsi (la seconde ligne remplace `== null` : une date
  ILLISIBLE compte comme absente, jamais comme « finie » — une règle qui débloque ne débloque
  pas dans le doute) :

```js
  if (jointes.some((a) => jourEcrit(a.valide_jusquau) === null)) return 'sans_date';
  return jointes.length ? 'echue' : 'absente';
```

- `motifsDeRemise` teste `etat !== 'valable' && etat !== 'echue'` ;
- une fonction pure, la seule qui dise LAQUELLE :
  `finEchueDeLAttestation(assurances, jour = jourDuTelephone(), { proId = null } = {})` rend la
  fin la plus tardive, « AAAA-MM-JJ », quand l'état est `'echue'`, sinon `null`.

`infinity` ou une année à cinq chiffres (que seul un client modifié écrit) : la base passe, la
page demande la date, donc pas de bouton. Cet écart est voulu, tenu par un cas de « d. » dans
`verifier-devis`, hors de la parité ; la borne commune est déjà dans `docs/A-FAIRE.md`.

### 1.4 Chaque combinaison

14 situations × « Oui » / rien / « Non » = 42. Pour « Oui » ou rien :

| n° | décennale dans « Mon entreprise » | la base (« Oui » / rien) | la page | alerte | l'envoi prépare |
|---|---|---|---|---|---|
| 1 | aucune assurance | `devis_attestation` / `devis_decennale` | « [à compléter…] » | — | — |
| 2 | jointe, en cours | passe | comme aujourd'hui | non | elle |
| 3 | **jointe, finie, seule** | **passe** | sa date ; « à joindre » | **oui** | elle |
| 4 | jointe, sans date | `devis_attestation_date` / `devis_decennale` | « [à compléter…] » | — | — |
| 5 | finie, NON jointe | `devis_attestation` / `devis_decennale` | sa date ; « [à compléter…] » | — | — |
| 6 | en cours, NON jointe | `devis_attestation` / `devis_decennale` | « [à compléter…] » | — | — |
| 7 | **finie + une en cours, jointes** | passe | la date sur l'ancienne (la page bloquait) ; « à joindre » | non | la nouvelle seule |
| 8 | finie jointe + une en cours NON jointe | **passe** | la date sur l'ancienne ; « à joindre » juste sous l'ANCIENNE | oui, variante A2 | l'ancienne |
| 9 | finie + une sans date, jointes | `devis_attestation_date` / `devis_decennale` | la date sur l'ancienne ; « [à compléter…] » | — | — |
| 10 | deux finies | **passe** | une date sur chacune ; « à joindre » sous la plus récente | oui (la plus récente) | la plus récente |
| 11 | deux en cours | passe | « à joindre » une fois | non | les deux |
| 12 | RC pro finie + décennale en cours | passe | la date sur la RC (la page bloquait) | non | la décennale |
| 13 | RC pro finie, aucune décennale | `devis_attestation` / `devis_decennale` | la date sur la RC ; « [à compléter…] » | — | — |
| 14 | décennale finie + RC pro en cours | **passe** | la date sur la décennale ; « à joindre » juste sous elle | oui | la décennale |

**À « Non »**, dans les quatorze : la base ne demande rien, la page ne cite aucune attestation,
aucune alerte, rien de la décennale ne part, le bouton est là. La date d'une assurance finie
s'imprime quand même sur sa ligne.

**Minuit** : en cours à l'aperçu, finie à la validation → l'empreinte couvre le jour : OP029,
« Refaire l'aperçu », et l'alerte apparaît. Rien à écrire.

**Ce que `valider_devis` tient sans changer** : chaque fichier cité doit exister (OP032), l'état
« finie » compris ; la photo figée garde la date ; **un devis validé garde l'ANCIENNE
attestation pour toujours**, même si la nouvelle est rangée ensuite. Les textes le disent (B, D).

---

## 2. Ce que la page imprime

**Une assurance finie** (toutes natures, toutes réponses) : sa ligne finit par
« . Attestation valable jusqu'au 01/01/2027 ». Posée par la composition (`OPUS.attestationFinie`,
`mentions-devis.js`), jamais par `emetteur.js` : l'en-tête de « Mon entreprise » ne bouge pas.
Seulement si la date se LIT et qu'elle est avant le jour de la photo (le jour même n'est pas
fini). Le marqueur D8 (`document-devis.js`, l. 1005 à 1019) disparaît, avec
`natureDansLaPhrase` et `enMinuscule`, qui n'ont plus d'appelant.

**La ligne « à joindre »** (`LIGNE_DECENNALE`, une constante, inchangée : `composition-apercu.js`
et trois oracles la reconnaissent par ÉGALITÉ) :

- attestation en cours : à sa place d'aujourd'hui, après la dernière assurance. Aucune page
  d'attestation en cours ne change ;
- attestation **finie** : **juste sous l'assurance qu'elle cite**. Sinon, au cas 8, le client
  lirait le NOUVEL assureur au-dessus de « à joindre » et recevrait l'ancienne attestation
  (MESURÉ par la critique du droit). L'assurance se reconnaît à son RANG dans
  `assurancesDansLOrdre` (le même ordre que les lignes de l'en-tête), jamais à sa date. Deux
  qui finissent le même jour : sous la dernière des deux.

**Plusieurs finies** : `piecesDeLaComposition` ne cite que celles qui finissent le plus tard.
Les attestations en cours, elles, partent toutes, comme aujourd'hui.

**La nouvelle version** : première ligne du bloc du chantier, sous le client, avant « Objet : » :

> Ce devis fait suite au devis n° DEV-2026-0012 du 15/12/2026.

- si, et seulement si, la photo porte `devis.remplace_numero` ET `devis.remplace_jour` (la base
  les pose ensemble) : le numéro de l'ancien, et le jour de SA validation, à l'heure de Paris ;
- sur l'aperçu comme sur la page validée ; jamais l'identifiant de l'ancien ;
- ni « remplace », ni « annule » : l'ancien reste une offre jusqu'à sa fin ;
- encore vraie si l'ancien est supprimé (c'est le cas du seul devis validé d'aujourd'hui).

MESURÉ par la v1 (Chromium, à l'échelle de l'iPhone) : sur 36 devis portant la phrase et des
assurances finies, aucune page de plus, la phrase sur une ligne. MESURÉ ici, sur un prototype de
la règle et de la page (effacé) : dans les situations 3, 7, 8, 10, 12 et 14, la ligne « à
joindre » est bien juste sous l'assurance dont le fichier part, et une date illisible garde son
« [à compléter : la date…] ». Le nombre de pages est à remesurer avec cette place.

---

## 3. Les versions, les deux applications, le retour

| | avant | après |
|---|---|---|
| la photo (`VERSION_INSTANTANE`, `'version'` dans la base) | 3 (148 chemins, 144 rendus par la base) | **4** (150 et 146) |
| la composition (`VERSION_COMPOSITION`, `VERSIONS_DU_RENDU`) | 5 | **6** |
| le gabarit, son code, le code du tampon | 6 | **6, inchangés** : une ligne de plus dans `chantier` n'y change rien |
| `rendus_acceptes()` | `[{3, 5, 6}]` | **`[{4, 6, 6}]`, et rien d'autre** |
| les onze codes de « Détails de la fabrication » | | inchangés (MESURÉ) |

La photo gagne deux clés dans `devis`, et elles seules : `remplace_numero`, `remplace_jour`.

**Pourquoi un seul triplet.** `{3, 5, 6}` laissé en tête ferait refuser TOUTE validation
(`valider_devis` prend le premier triplet de la bonne paire, puis compare la photo : OP033).
`{4, 5, 6}` laisserait valider, par un appel direct, un devis qu'aucune application ne saurait
refaire — c'est la raison écrite en tête de 55.2 pour refuser `{3, 5, 5}`. La règle de livraison
de 2c-3b-2 (« garder l'ancien triplet ») ne vaut que quand la PHOTO ne monte pas :
**« quand la photo monte, l'ancien triplet SORT »** (à écrire dans 55.2 et dans CLAUDE.md).

**Entre la migration et le `git pull`, plus aucun aperçu** : l'application d'avant refuse (« La
base d'Opus est plus récente… »), celle d'après aussi sur la base d'avant. Aucune page fausse
ne peut se valider entre les deux (MESURÉ, 1 680 situations de chaque côté). Tout le reste
marche.

**Un devis validé AVANT** (photo 3). LU le 02/01 à 15 h 31 : **un seul**, `DEV-2027-0002` — une
NOUVELLE VERSION, document rangé, « Non » à la décennale ; son ancien est supprimé ; **0 devis
« à ranger »** ; prochain numéro `DEV-2027-0003`. Son document s'ouvre et s'envoie ; il ne se
refabrique plus, et sa page ne dira jamais « fait suite ». Juste avant la migration, on
recompte : `select count(*) from public.devis_figes where document_chemin is null`. Si ce n'est
pas 0, on prévient le propriétaire d'abord.

**Le retour**, construit et simulé EN MÊME TEMPS que la migration, par le même script : les
quatre fonctions et le commentaire d'avant, tels quels, gardés par leur md5 (environ 40 Ko,
aucune donnée). La règle : un défaut qui ne se corrige pas dans l'heure → retour. **Seulement
AVANT le `git pull`**, tant que seuls les comptes jetables ont une photo 4. MESURÉ sur trois
des quatre fonctions, en local : md5 et droits d'avant retrouvés, un devis se valide ensuite.

---

## 4. Les étapes de construction

Chaque étape : ses contrôles, ses sabotages dans un clone, `npm run verifier` (60, lu au CODE),
le linter (32), un commit par chemins nommés, poussé aussitôt, GitHub vert. Le titre : « 2c-5c :
… — NE PAS FAIRE git pull AVANT LA MIGRATION 2c-5c » (E1 à E5).

### E0a — Les outils de la base. Aucune règle ne change.

- **Les essais et les générateurs LISENT la paire au lieu de l'écrire** : essais 55 (54
  lignes), 56 (4), 57 (4), 58 (11), `jouer-essais-sql.mjs` (`validerV`, l. 1257 ; la section est
  figée par `verifier-juge-sql`, à changer en le disant) et `generer-cas-validation.mjs`
  (`VALIDES`, l. 302 ; l. 841). En tête d'un essai :
  `select (r ->> 'composition') || ', ' || (r ->> 'gabarit') as "RENDU" from jsonb_array_elements(public.rendus_acceptes()) r limit 1 \gset`,
  puis `valider_devis(…, :RENDU)` ; dans un `format('…')`, `%s` et `:'RENDU'` (psql ne remplace
  rien à l'intérieur d'une chaîne). Restent écrits en dur : les cas qui éprouvent un REFUS (6
  bis), et les paires posées à la main dans `devis_figes`. Les titres « (5, 6) » deviennent
  « la paire acceptée ». Les oracles ne bougent que par ces titres.
- **Essai 49-remise, cas 21 b**, aveugle aujourd'hui → deux lignes : une attestation qui finit
  **AUJOURD'HUI** à côté d'une sans date → rien ; une finie **hier** à côté d'une sans date →
  `devis_attestation_date`. C'est la seule garde des bornes du jour (S3, S4).
- **`generer-cas-remise.mjs`** : les 42 combinaisons du §1.4, **engendrées par une boucle, à la
  FIN** (238 à 279, titre « rang 11 · situation · réponse »), et un cas 280 : les rangs 10 et 11
  ensemble, sans aucune assurance (le rôle du 121, qui perdra son rang 11). Dates FIXES : 2001 et
  2999. La garde de couverture les exige toutes. **Aucun cas existant retouché** : ses données et
  son titre entrent dans l'empreinte de B.15, qu'aucune version montée n'excuse.

*Preuve* : `essais-sql` et `verifier` verts sous l'ANCIENNE règle ; ni `src/` ni `schema.sql`
dans le diff.

### E0b — Le corpus des pages, et un devis d'avant.

- **`verifier-apercu`** : les 43 cas neufs entrent dans B.15 et dans les références par le geste
  d'ajout (constante à `null`, `--figer-reference`) : aucune page déjà là ne change. Le
  contrôle prend 35 s aujourd'hui pour 330 cas (plafond : 300 s). `verifier-mentions` gagne deux cas à assurance finie (il
  est aveugle aujourd'hui, MESURÉ).
- **K.5 exact** : la liste de `rendus_acceptes()` est EXACTEMENT le triplet de l'application, et
  sa photo celle que rend `instantane_du_devis` dans le même `schema.sql` ; un triplet de plus
  doit être nommé dans le contrôle, avec sa raison. **K.2** : des numéros relatifs
  (`VERSION_… + 1`), son exemple « plus récent » étant justement (4, 6).
- **Un bloc en photo 3, FIGÉ** : `scripts/donnees/bloc-photo-3.json` (le cas 1 d'aujourd'hui de
  `cas-instantane.json`, composition 5, gabarit 6), SHA-256 en dur, jamais régénéré.
  `verifier-devis` exige : `piecesADonner` rend les mêmes pièces qu'aujourd'hui, écrites en
  toutes lettres ; la carte et la fiche se lisent ; `composerLeDevisValide` refuse avec
  `PHRASE_DES_VERSIONS` (à partir de E1). Sans lui, après E1, plus aucun contrôle ne lirait une
  photo 3, alors que la vraie base en porte une.

### E1 — La photo passe en version 4, SEULE

- **`schema.sql`** : `instantane_du_devis` lit `remplace_numero` et `remplace_jour`, les rend
  dans `devis`, `'version', 4` ; `rendus_acceptes()` vaut `[{4, 5, 6}]` (il n'ira jamais sur la
  vraie base) ; 55.2 raconte la règle du §3 ; « version 3 » corrigé en tête de 49.10 (l. 16811)
  et de 55.4 (l. 19661).
- **`instantane-devis.js`** : `VERSION_INSTANTANE = 4`, le miroir `faitsDuDevis` (même ordre de
  clés), `COLONNES_DE_L_INSTANTANE`, `CLES_IMBRIQUEES`. **`champs-instantane.json`** : deux
  chemins. **`cas-instantane.json`** (36 → 37) : un devis qui est une version.
- Contrôles : A.6, J.2, J.3, J.5 ; essais 49-instantane, 55, 58 (sa liste fermée des fonctions
  qui nomment `remplace_…`) ; les parités `cas-instantane` et `cas-validation` (la seule liste des
  triplets y bouge).

*Preuve, par un script* : chaque document et chaque page IDENTIQUES ; seule l'empreinte
« instantane » change.

### E2 — La règle et la page. L'étape qui rend B.15 aveugle, donc rien d'autre.

`VERSION_COMPOSITION = 6` : sous une version montée, `--figer` accepte n'importe quel document.

- **`schema.sql`** : §1.2 ; le commentaire de 49.9 (l. 16205 à 16234), ceux de la lecture et du
  rang, et `comment on column public.devis.engage_decennale`, qui disent « ou seulement des dates
  passées » ; `rendus_acceptes()` vaut `[{4, 6, 6}]`, en REMPLACEMENT.
- **`devis.js`** : §1.3. **`document-devis.js`** : §2, et l'en-tête du fichier (l. 40 à 50).
  **`mentions-devis.js`** : `OPUS.attestationFinie`, `OPUS.faitSuite`. **`instantane-devis.js`** :
  `VERSIONS_DU_RENDU`.
- `cas-remise.json` régénéré : perdent leur point du rang 11 les cas 111 et 121, et, parmi les
  neufs, ceux des situations 3, 8, 10 et 14 à « Oui » et sans réponse (huit), rien d'autre. 111 et
  121 gardent leur titre, avec un commentaire qui dit que la règle a changé.
- Essai 49-remise (cas 21) ; essai 55 : trois validations avec une attestation finie (« Oui »,
  rien, « Non »), deux refus (rien de joint : OP030 ; un chemin inventé : OP032), la date relue
  dans le bloc figé. Cas neufs de B.15 : une version à l'aperçu ; une version validée, sans
  objet ; un numéro à cinq chiffres.
- Les références : trois gestes pour chacune (le fichier supprimé, la constante à `null`,
  `--figer-reference…`). Celle « avec logo » ne bouge pas.

*Preuves, par un script, chiffres dans le message* : (a) recomposé sous l'ancien numéro, chaque
document sans assurance finie et sans version égale l'ancien ; (b) parmi les cas d'AVANT, les
pages changent dans **sept** seulement — « une assurance échue (D8) », les deux variantes des
pièces, `cas-remise` 111, 113, 115 et 121 (21 écarts dans chacune des deux références : MESURÉ par la v1,
  et ici avec la place neuve de « à joindre ») —, et parmi les neufs
dans ceux qui portent une assurance finie, nulle part ailleurs ; (c) la parité à zéro écart ;
(d) H.6 vert, aucun code changé.

### E3 — L'alerte

- **Deux faits, une fois**, dans `faitsDeLApercu` (`composition-apercu.js`), recopiés par
  `faitsDeLaPage` (`etapes-apercu.js`, qui n'importe rien) sous une forme fermée — HUIT clés au
  lieu de six :
  - `decennaleFinie` : `null`, ou `{ fin: 'JJ/MM/AAAA', nouvelleSansFichier: booléen }` — la fin
    vient de `piecesCiteesParLaPage(instantane).decennale` ; le booléen, d'une décennale en cours
    SANS fichier (cas 8) ;
  - `autresFinies` : `[{ nom, fin }]`, les assurances dont la page imprime la date passée et qui
    ne sont pas l'attestation citée (vide le plus souvent).
- **La feuille « Valider et numéroter ce devis ? »** : `confirmationDeLaValidation` rend `alerte`
  (A ou A2, sinon `null`) ; `ApercuDevis.js` (l. 484) la pose AVANT le corps, en Inter gras, en
  `C.bad`. Ni icône ni filet : ils prendraient la largeur qui garde deux lignes.
- **Le dépliant « Ce que montre cet aperçu »** : D en PREMIER ; « Rien **d'autre** ne manque… » à
  la place de « Rien ne manque… » ; la phrase des pièces devient D2 (celle des justificatifs de
  label reste, à part) ; puis I, une phrase par assurance de `autresFinies`. Jamais sur un
  exemple, sauf « attestation finie » (E5).
- **« Pour le remettre »** : l'avis `avis_attestation_echue`, avec `alerte: true` (`avisDuDevis`
  appelle `finEchueDeLAttestation`). `PourRemettre.js` pose les avis d'alerte EN HAUT, dans un
  bloc à filet `C.bad`, **sur fond `C.surface`** (`C.bad` n'y donne 5,56 : 1 que là ; 4,37 sur le
  fond de l'application, sous le seuil), titre H, la première phrase en gras rouge, la suite en
  encre ordinaire, C à part ; et il les retire de « À vérifier ». **Le bloc garde les deux boutons
  du point**, par les mêmes fonctions (`actionDuPoint`, `secondeActionDuPoint`) : « Compléter
  dans « Mon entreprise » » toujours ; « Répondre dans « Le chantier » » seulement avec C. Et
  `RIEN_NE_MANQUE_POUR_CE_DEVIS` (en vert, l. 438) devient, avec l'alerte, « Ce devis : rien
  d'autre ne manque de ce qu'Opus vérifie aujourd'hui. », en encre ordinaire.
- **La ligne « Pour le remettre »** (en haut et en bas) : `ligneRemisePrete({ …, alerte })` :
  le vert exige `alerte === false` — ni `true`, ni `'inconnue'`. La saisie calcule `alerte` une
  fois : `false` à « Non » ; `'inconnue'` tant que les assurances ne sont pas une liste LUE ;
  sinon, l'avis est là ou non. Avec l'alerte, la ligne ET son étiquette parlée finissent par
  « · à lire avant de valider » (MESURÉ par la critique : deux lignes, 74 points, à 393, 375 et
  320). Ses gabarits cachés (`GABARITS_DE_LA_LIGNE`, `garderLaPlace`) se revérifient avec.
- **Les assurances voyagent avec le reste** : `recevoirEmetteur` (`OpusApp.js`, l. 4536) reçoit
  aussi `assurances`, et `MonEntreprise.js` la lui passe — dans `listesLues`, et après chaque
  ajout, changement ou retrait, comme les trois autres listes. Aujourd'hui, ce chemin JETTE une
  lecture en route et ne rend pas les assurances (le trou M3 de 2b-4, `docs/A-FAIRE.md`) : sans
  cela, l'alerte resterait après que la nouvelle a été rangée.

### E4 — Le formulaire d'une assurance, l'envoi, la version, la pastille

- **Le formulaire** (`FicheAssurance.js`) : une fonction pure dans `emetteur.js`,
  `questionsDuFormulaireAssurance({ avant, date, fichierNeuf, jour })`, rend
  `{ sousLaDate, sousLeFichier }`. Trois cas, **jamais bloquants** :
  - le fichier est nouveau (choisi, ou repris du profil) et la date est celle d'avant → F1, sous
    la date ;
  - la date est repoussée et le fichier est celui d'avant → F2, sous le fichier ;
  - la date est passée → F3, à la place de « Opus vous préviendra ici quand la date sera passée. »
    (faux, l. 265).
  Une date posée pour la première fois, ou raccourcie, ne demande rien. En gras,
  `C.accentTexte` ; annoncé une fois à VoiceOver, au geste. Les signes de qualité et les
  sous-traitants ont le même piège : `docs/A-FAIRE.md`, pas ici.
- **« Mon entreprise »** : `etatDeLAssurance` ne dit plus « Expirée le … » (un jour de trop) mais
  « Fin de validité dépassée (valable jusqu'au …) », la forme des labels ; et, pour une décennale
  sans fichier, « Attestation non jointe · fin de validité dépassée (valable jusqu'au …) ».
- **L'envoi** (`envoi-devis.js`) : E, E bis et E ter. `alerteDecennale` et `piecesADonner` ne
  changent pas.
- **La feuille « Faire une nouvelle version »** : `versionCorps` finit par G2 — la première phrase
  était décidée avec Q5, et 2c-5b l'avait gardée pour aujourd'hui.
- **Un autre client** : `rangement_du_devis` (57.5) rend `'client_id', a.client_id` dans sa clé
  `ancien` (essai 58, parité `cas-validation`, jumeau de la démonstration) ; `phrasesDeLaVersion`
  ajoute G3 quand le client du brouillon et celui de l'ancien sont tous deux connus et
  différents. La base ne refuse rien : deux fiches peuvent être le même foyer.
- **La pastille** : §5.

### E5 — Les contrôles restants, un exemple, l'ensemble

- **« Exemple : attestation finie »**, dans Opus Dev seulement (`empreintes-apercu.js`, hors du
  paquet publié), sans code de plus dans « Détails » : sans lui, personne ne voit l'alerte du
  dépliant ni la date sur la page sans toucher à ses vraies données. **Dans le même commit**,
  `ORDRE_DES_EXEMPLES` et l'oracle des exemples de `mesure-devis` (le piège déjà payé trois fois).
- `verifier-legal` : le bloc « nouvelle version » garde ses comptes ; son titre et son commentaire
  disent que la page NOMME l'ancien. Les commentaires devenus faux : `legal.js` (l. 65 et 1867,
  sans toucher `VERSION`), `reponse-devis.js` (l. 52 à 54), `ChantierDevis.js` (l. 16 à 20),
  `FicheEmetteur.js` (l. 971 à 975), ceux de `ligneRemisePrete` et d'`avisDuDevis`,
  `DevisScreen.js` (l. 107 à 115, les couleurs).
- `mesure-devis` : la ligne 13132 RETOURNÉE (la page d'une version nomme l'ancien), les sections
  du §7.3 ; `lire-exports` (une marque) ; `questions-iphone.md`.
- L'ensemble : 60 contrôles, linter, `essais-sql --comme-github`, `mesure-apercu`, `mesure-devis`
  complet, quatre exports et le poids, **et les contrôles sous `faketime` à +40 jours et des deux
  côtés de minuit**.

Puis : le banc, UNE relecture adverse (« Accélérer »), l'épreuve des corrections, la migration,
l'essai, le `git pull`, l'iPhone, la documentation.

---

## 5. La pastille d'un devis validé

Une fonction pure dans `reponse-devis.js`, `pastilleDuDevis({ etat, rangement, repli })`, appelée
par la carte de « Mes devis » (`DevisScreen.js`, l. 145) et par la fiche
(`FicheDevisValide.js`, l. 772, avec le rangement de `reponseDuClient`, donc à jour dès qu'une
réponse est notée) :

| état | ce que dit la pastille | fond, encre |
|---|---|---|
| brouillon | « Brouillon » | inchangé |
| document à ranger | « Document à ranger » | inchangé |
| validé, case « en attente » | « En attente » | `C.ink`, blanc (le noir de « Validé ») |
| … « à modifier » | « À modifier » | `C.accent`, encre (4,92 : 1) |
| … « accepté » | « Accepté » | `C.ok`, blanc (5,32) |
| … « refusé » | « Refusé » | `C.bad`, blanc (5,56) |
| … « sans suite » | « Sans suite » | `C.muted`, blanc (5,73) |
| validé, case **pas lue** (en lecture, en échec, inconnue) | « Validé », comme aujourd'hui | `C.ink`, blanc |

- La case est `rangement.zone`, que la BASE rend ; l'écran ne la recalcule jamais. Non lue,
  « Validé » est vrai et n'invente aucune réponse.
- L'encre vient toujours de `surFond`, le mot porte l'information, la couleur l'accompagne. Le mot
  le plus long est plus court que « Document à ranger » : la place à 320 points est tenue.
- **La carte ne se répète plus** : la mention « Refusé (noté le %) » devient « Noté le % ». Les
  autres mentions disent autre chose que la pastille.
- **VoiceOver** : `libelleCarteDevisValide` dit le mot de la pastille juste avant la mention
  (« …, accepté, Accord du 02/01/2027 ») ; sans case lue, rien de plus.
- **« Ses devis »** (la fiche d'un client) n'a pas de pastille, et sa lecture ne porte pas la
  case : sa ligne « Validé · DEV-… · le … » devient « DEV-2027-0001 · validé le 02/01/2027 », où
  « validé » ne peut plus se lire « accepté ». Dire la réponse là demanderait une lecture de
  plus : `docs/A-FAIRE.md`.
- Aucune migration. Contrôles qui attendent « Validé », à changer en le disant : `verifier-devis`
  (l. 7215 à 7224, 19031 à 19048, 19145, 19230 à 19235, et 18831, 19364, 19740, 19916),
  `verifier-legal` (`CLES_4A`), `mesure-devis` (l. 11569, 11593, 11685, 11754, 12115).

---

## 6. Les textes, mot pour mot

Jamais « expirée », « vous êtes couvert », « vérifié », « garantie », « artisan », « conforme »,
ni « **vous pouvez valider** » (il s'afficherait quand un autre point retire le bouton). Aucun
juriste ne les a lus. Dans le code : apostrophes courbes ; l'espace insécable écrite en
séquence d'échappement par un script, relue par `od -c` (l'outil d'édition la change en
caractère).

**A — la feuille, en tête** (92 caractères, deux lignes à 288 et 361 points : MESURÉ) :

> Votre attestation décennale a pris fin le {fin} : elle peut ne pas couvrir ce chantier.

**A2 — la même place, quand la nouvelle est écrite sans son fichier** (102 caractères, deux
lignes : MESURÉ) :

> Sans le fichier de la nouvelle attestation, c'est l'ancienne qui part : elle a pris fin le
> {fin}.

**H — le titre du bloc, en haut de « Pour le remettre »** : « À lire avant de valider »

**B — le bloc** : A (ou A2), en gras rouge, puis trois paragraphes :

> Opus ne bloque pas ce devis pour cela. Mais demandez d'abord à votre assureur si vous êtes
> toujours assuré : si vous ne l'êtes plus, ne donnez pas ce devis.
>
> Une fois validé, ce devis gardera cette attestation, même si vous rangez la nouvelle ensuite :
> si vous pouvez attendre la nouvelle, attendez-la. Rangez-la à la place de l'ancienne, avec sa
> date de fin.
>
> Si ces travaux peuvent engager votre décennale, la loi demande une attestation de cette
> assurance avec le devis, et punit celui qui ouvre le chantier sans être assuré (code des
> assurances, L. 243-2 et L. 243-3). Donnez la nouvelle à votre client avant d'ouvrir le chantier.

Dans la variante A2, le deuxième paragraphe devient : « La nouvelle est dans « Mon entreprise »,
mais sans son fichier : joignez-le. » Le bloc fait environ 380 points à 393, 470 à 320, son
bouton compris (MESURÉ hors de l'application) : long à 320 ; à remesurer en E3.

**C — à part, seulement si la question n'a pas de réponse :**

> Si vous êtes sûr que ces travaux ne peuvent pas engager votre décennale, répondez « Non » dans
> « Le chantier ». Dans le doute, gardez « Oui ».

**D — le dépliant de l'aperçu, en premier :**

> Votre attestation décennale était valable jusqu'au {fin}, et cette page le dit. Votre client
> doit avoir la nouvelle avant l'ouverture de son chantier.

**D2 — à la place de « L'attestation décennale n'est pas encore jointe… » :**

> C'est cette attestation, valable jusqu'au {fin}, que la fiche du devis validé préparera pour
> l'envoi, sur iPhone.

**I — le dépliant, pour toute autre assurance finie que la page imprime** (question 2) :

> Assurance « {nom} » : cette page dit que son attestation était valable jusqu'au {fin}. Si vous
> l'avez remplacée, retirez-la de « Mon entreprise ».

**E — l'envoi** (`avisDecennaleFinie`, `%` est la date) :

> L'attestation d'{assuranceDecennale} que cite ce devis était valable jusqu'au % : c'est elle
> qu'Opus a préparée avec le devis. Elle ne couvre en principe que les chantiers ouverts jusqu'à
> cette date. Si vous avez la nouvelle, ajoutez-la vous-même au message, dans l'application que
> vous choisirez ; sinon, donnez-la à votre client dès que vous l'aurez, et avant d'ouvrir son
> chantier. Vous pouvez ouvrir la feuille de partage quand même.

**E bis — plusieurs, à égalité** (`avisDecennalesFinies`) : « Les attestations
d'{assuranceDecennale} que cite ce devis étaient valables, la dernière, jusqu'au % : ce sont
elles qu'Opus a préparées avec le devis. Elles ne couvrent en principe que les chantiers ouverts
jusqu'à leur date de fin. », puis la même fin.

**E ter — une pièce manquante** (`suiteManquantes`, qui disait « … puis faites un nouveau
devis ») : « Vous pouvez ouvrir la feuille de partage quand même, puis ajouter vous-même au
message ce qui manque, si vous l'avez. Un devis déjà validé ne change plus : ajoutez aussi la
pièce dans « Mon entreprise », pour vos prochains devis. »

**F — la page** : « . Attestation valable jusqu'au {fin} »

**G — la page** : « Ce devis fait suite au devis n° {numero} du {jour}. »

**G2 — la feuille « Faire une nouvelle version »**, à la fin de `versionCorps` : « La page de la
nouvelle version dira qu'elle fait suite à celui-ci : dites à votre client lequel des deux vous
lui proposez. »

**G3 — en haut du brouillon d'une version** : « Ce brouillon est pour un autre client que le
devis n° %, et sa page dira qu'il y fait suite. Pour un autre client, faites plutôt un nouveau
devis. »

**F1, F2, F3 — le formulaire d'une assurance** :

> Vous avez changé le fichier, pas la date : le {fin} est-il bien le dernier jour de validité de
> ce fichier ?
>
> Vous avez changé la date, pas le fichier : le fichier joint est-il bien celui de la nouvelle
> attestation ?
>
> Cette date est passée.

---

## 7. Les contrôles

### 7.1 Ceux qui changent, en le disant

| où | ce qui change |
|---|---|
| `verifier-devis` | la parité (c.) ; « d. » (quatre états, la date illisible, `finEchueDeLAttestation`) ; les trois fuseaux ; « i bis » (l'appel neuf s'y nomme) ; les avis ; B.1 ; F.1 (huit clés) ; F.2 (`alerte`, dans la forme ENTIÈRE du retour) ; 4b.1 b, c, d, 4b.2, 4b.3 ; la forme de `motifs_refus_remise` et de `ligneRemisePrete` ; 5b.g, 5b.g bis et 2c-5a.a (les textes de la version, les mentions) ; ceux du §5 |
| `verifier-apercu` | A.6 ; B.4 ; B.7 RÉCRIT ; **B.14** (`dateAutorisee` : F dans `informations`, G ENTIÈRE dans `chantier`) ; C.11 a et K.1 bis (refigées) ; H.2 ; J ; K.1, K.2, K.5 ; B.15 |
| `verifier-emetteur` | « réduite à deux booléens » → trois ; les états d'une assurance (l. 1318 à 1360) |
| `verifier-postes` | `finEchueDeLAttestation` dans la liste nommée des lecteurs de `proId` |
| `verifier-legal` | les clés neuves classées (N28 bis) ; le bloc « nouvelle version » |
| `verifier-mentions` | « à joindre » est due aussi quand elle est finie ; G et sa place ; `COPIE_OPUS` et ses comptes |
| `essais-sql` | 49-remise, 49-instantane, 55, 58, les trois parités ; oracles par `--figer`, diff relu |

### 7.2 Les vérifications neuves

1. les 42 combinaisons, attendus écrits EN TOUTES LETTRES ;
2. **« la base ne demande rien » ⇔ « la page n'a pas de crochet du rang 11 »**, la réponse de la
   base LUE dans `cas-remise.json` (les 42 y sont), jamais dans le miroir : le miroir et la page
   lisent la même fonction, ils ne peuvent pas se contredire. C'est l'absence de cette égalité
   qui a laissé passer le blocage du 02/01 ;
3. aucune assurance finie, d'aucune nature, ne pose de « [à compléter » ;
4. l'attestation citée = la pièce préparée = la date de l'alerte, **et la ligne « à joindre » suit
   immédiatement l'assurance dont le fichier part** ;
5. G ⇔ les deux faits, une seule fois, à sa place, sur l'aperçu et la page validée ;
6. la date de la page, du dépliant et de la feuille, égales au caractère près, dans trois fuseaux
   et sous deux horloges fausses ;
7. l'alerte ne change JAMAIS le verdict de `peutValider` (les dix règles, avec et sans) ;
8. K.5 exact ; 9. le bloc en photo 3 (E0b) ;
10. dans l'arbre d'`ApercuDevis.js`, `confirmation.alerte` est rendue une fois, AVANT le corps ;
11. dans `PourRemettre.js`, l'alerte avant les points, avec ses boutons, jamais dans « À
    vérifier » ni dans le compte ; et « rien ne manque » n'est jamais dit avec elle, ni là ni dans
    le dépliant ;
12. le vert, sur les trois valeurs d'`alerte` ; et le texte ET l'étiquette de la ligne ;
13. aucun texte neuf ne contient « vous pouvez valider » ;
14. `questionsDuFormulaireAssurance` et `pastilleDuDevis`, faites tourner sur tous leurs cas ;
15. `assurances` passée à `surEmetteur` par chaque écriture d'une assurance.

### 7.3 Au navigateur (`mesure-devis`, en démonstration)

- **L'alerte.** D'abord compléter « Mon entreprise » (sinon la ligne n'est jamais verte et il n'y
  a pas de bouton). Puis la CONTRE-ÉPREUVE : attestation en cours → la ligne est VERTE. Puis sa
  date mise à la veille (et remise à la fin) : la ligne n'est plus verte et dit « à lire avant de
  valider » ; la carte montre le bloc et son bouton ; le dépliant commence par D ; la feuille par
  A ; à 393 × 852 et 320 × 568, « Valider et numéroter » et « Annuler » entiers sans défiler, **les
  deux hauteurs écrites** (la marge n'est que de deux points : 382 sur 384, MESURÉ par la
  critique) ; valider rend un numéro. À « Non » : plus aucune alerte.
- **Le formulaire** : un fichier neuf, la date laissée → F1 ; la date repoussée, le fichier
  laissé → F2 ; les deux changés → rien ; on enregistre dans les trois cas.
- **La version** : G sur sa page, G2 dans la feuille, G3 avec un autre client.
- **La pastille** : les cinq mots, sur la carte et sur la fiche, avant et après avoir noté une
  réponse ; la lecture du rangement coupée → « Validé ».

---

## 8. Le banc

Chaque défaut posé dans un clone, `npm run verifier` lu au code, **la vérification qui le refuse
nommée** (un plantage ne compte pas). « B » : se joue aussi par `npm run essais-sql`.

| n° | le défaut remis | qui doit le refuser |
|---|---|---|
| S1 B | `v_att_echue` jamais lue (finie bloque encore) | parité, 49-remise 21 |
| S2 B | `v_dec_sans_date is true or` retiré | parité (9), 49-remise 21 b |
| S3 B | `>` au lieu de `>=` : finit AUJOURD'HUI, bloque | 49-remise 21 b, et lui seul |
| S4 B | `current_date` au lieu du jour de Paris | 49-remise 21 b, et lui seul |
| S5 B | le filtre « décennale » retiré | parité (13), 49-remise |
| S6 B | le filtre de l'entreprise retiré | 49-remise, l'enveloppe `security definer` |
| S7 B | le chemin plus exigé | parité (5), 49-remise |
| S8 B | sans réponse, finie bloque encore | parité (3, 8, 10, 14) |
| S9 | le miroir seul : `'echue'` bloque | parité |
| S10 | le miroir seul : sans date devient `'echue'` ; une date illisible aussi | « d. » |
| S11 | la base ET le miroir laissent passer « aucune jointe » | n° 1 |
| S12 | le « [à compléter » de D8 revient | n° 3, B.7 |
| S13 | la date imprimée pour la décennale seulement ; pour une assurance en cours ; le jour même | B.7, B.15 |
| S14 | « à joindre » absente, ou posée à « Non » | verifier-mentions, 4b.1 |
| S15 | « à joindre » après la DERNIÈRE assurance quand elle est finie | n° 4 (cas 8 et 14) |
| S16 | finie + en cours : l'ancienne citée, ou les deux | 4b.1 b-c, 4b.3 |
| S17 | deux finies : toutes citées, ou la plus vieille ; l'alerte avec la plus vieille date | n° 4 |
| S18 | l'état jugé au jour du téléphone dans la page | les trois fuseaux, « i bis » |
| S19 | `decennaleFinie` toujours `null` ; l'alerte non rendue ; rendue sous le corps | F.2, n° 6, n° 10 |
| S20 | l'alerte quand une autre est en cours ; à « Non » ; pour une RC | n° 1, F.2 |
| S21 | une onzième règle dans `peutValider` | n° 7, F.1 |
| S22 | l'avis devenu un point compté | n° 11, `CONTRAT_B2` |
| S23 | le vert avec l'alerte ; avec `'inconnue'` ; `alerte` passée à UNE des deux lignes | n° 12 |
| S24 | « à lire avant de valider » oublié, à l'œil ou pour VoiceOver | n° 12 |
| S25 | « rien ne manque » gardé avec l'alerte, dans la carte ou le dépliant | n° 11 |
| S26 | les boutons du bloc retirés, ou menant ailleurs | n° 11, `mesure-devis` |
| S27 | « Vous pouvez valider » revenu ; C dit à un devis « Oui » | n° 13, les avis |
| S28 | G avec un numéro sans jour ; sur l'aperçu seulement ; le numéro du devis LUI-MÊME ; « remplace » | n° 5, B.14, K.1, `COPIE_OPUS` |
| S29 B | l'identifiant de l'ancien dans la photo ; la version 4 sans les deux clés | J.3, J.5, 49-instantane, 58 |
| S30 B | `{3, 5, 6}` en tête ; `{4, 5, 6}` gardé ; `{4, 6, 6}` oublié | K.5 exact, essai 55 |
| S31 | `VERSION_COMPOSITION` montée, `VERSIONS_DU_RENDU` non | A.6 |
| S32 | un autre document changé dans E2, puis `--figer` | la preuve (b), C.11 a, K.1 bis |
| S33 | `dateAutorisee` élargie à toute date | la contre-épreuve de B.14, à écrire |
| S34 | une garde de version dans `piecesADonner` : le devis en photo 3 ne part plus | n° 9 |
| S35 | l'envoi : la fin jugée au jour de la validation ; « faites un nouveau devis » revenu | 4b |
| S36 B | rien de joint, ou un fichier absent, se valide | essai 55 (OP030, OP032) |
| S37 | un fichier neuf, l'ancienne date, aucun mot ; ou l'inverse | n° 14, `mesure-devis` |
| S38 | une écriture d'assurance qui ne passe pas la liste | n° 15 |
| S39 | la pastille dit « En attente » quand la case n'est pas lue ; ou la recalcule | n° 14 |
| S40 B | `client_id` oublié dans `ancien` ; G3 dit sans client connu | essai 58, parité, 5b |
| S41 | la section neuve de `mesure-devis` neutralisée, ou sa contre-épreuve verte retirée | sa forme figée |
| S42 | « Expirée », « garantie », « artisan » dans un texte neuf | les règles de mots |

**Mutations équivalentes, pas des trous** : `not v_att_echue` (`coalesce` la rend toujours vraie
ou fausse) et `<=` dans `v_att_echue` (une attestation du jour est déjà « valable ») : seule la
forme figée les refuse.

Plus **huit neutralisations** (S1, S12, S15, S19, S21, S23, S30, S32 : le défaut ET sa
vérification retirée), pour savoir lesquels n'ont qu'une garde.

---

## 9. La migration, puis l'essai sur la vraie base

**Construite depuis le `schema.sql` du dernier commit**, sur le modèle de
`../migration-2c-5b/construire.py` : `set local lock_timeout = '5s'` ; `motifs_refus_remise`,
`instantane_du_devis`, `rendus_acceptes`, `rangement_du_devis`, leurs droits et leurs
commentaires ; `comment on column public.devis.engage_decennale` ; le balayage de la section 43.
Environ 45 Ko, un seul envoi gardé par son md5. Aucun `drop`, `delete` ni `truncate`, aucune
barre oblique inverse ; aucune table, aucune donnée, aucune ligne réécrite. Le **retour** (§3)
avec. Les deux simulés sur une imitation de la vraie base, relevés avant et après, un second
regard.

Les md5 d'aujourd'hui, vraie base = dépôt (LU le 02/01 à 15 h 31) : `motifs_refus_remise`
`dfb2f516a9263503d3d52db5ff81a23f`, `instantane_du_devis` `fdd98dd8fbba427316cbf12b43598d08`,
`rendus_acceptes` `430688bcc3ea3319a81945efaefb02f5`, `rangement_du_devis`
`336840ade700ecc9b23aea388bda3f3e` ; `valider_devis` `017eded7416c06e058c2021acee33abb` ne doit
pas bouger.

**Les gestes, dans l'ordre** : 1. son accord, Opus fermé sur les deux iPhone, et les deux preuves
SIRET d'essai réécrites ; 2. compter les devis « à ranger » ; 3. relevé avant, migration, relevé
après ; 4. l'essai (un défaut qui dure plus d'une heure → retour) ; 5. le ménage et le relevé de
fin ; 6. **`git pull`, puis `npx expo start -c`, aussitôt** ; 7. les journaux du serveur, le jour
même ; 8. **il remet la vraie date de sa décennale** (§10).

**L'essai** (deux artisans jetables à Brest ; les outils de `../essai-vraie-base-2c-5b`). Chaque
liste de la base comparée au miroir, chaque page à celle que compose `node` :

| | attendu |
|---|---|
| A, attestation finie jointe (un PDF inventé) : « Oui », rien, « Non » | trois numéros ; l'alerte aux deux premiers |
| A, finie + RC pro finie ; finie + une en cours sans fichier | validés ; deux dates ; « à joindre » sous l'ancienne |
| A, finie + une sans date ; rien de joint | refusés, OP030 |
| A, un chemin INVENTÉ dans son propre dossier | OP032 (le stockage refuse qu'on retire un fichier par l'éditeur : LU, `protect_objects_delete`) |
| le bloc figé | la date passée, photo 4, composition 6, gabarit 6 |
| au navigateur : la feuille, le dépliant, la carte, la ligne | les textes du §6, la même date partout |
| une nouvelle version, validée ; la même avec un autre client | G, le numéro et le jour de l'ancien ; G3, et rien de refusé |
| noter « accepté », puis « refusé » | la pastille, sur la carte et la fiche |
| B sur les devis de A ; un visiteur | OP027 ; 401 |
| l'application d'AVANT (un clone à `059cd9e`) | l'aperçu refuse avec sa phrase ; « Mes devis » marche |

---

## 10. Sur l'iPhone

Dans Opus Dev, après le `git pull`. **D'abord** : pour finir son essai du 02/01, il a mis une date
à venir sur son ANCIENNE attestation (LU par la forme : la date a changé, le fichier non). Ses
prochains devis citeraient donc un vieux papier comme s'il était en cours. Après la mise à jour :
remettre la date écrite sur le papier joint — c'est exactement le cas à voir — ou, s'il l'a
reçue, ranger la nouvelle avec sa date. Pas avant : aujourd'hui, la vraie date rebloque tout.

Tout sur un brouillon d'essai, envoyé à lui-même. L'essai prend **deux numéros pour toujours** (à
partir de `DEV-2027-0003`).

1. « Mon entreprise », sa décennale, la vraie date remise : Opus demande-t-il si c'est le bon
   fichier ? dit-il que la date est passée ?
2. Un devis « Oui » : « Pour le remettre » est-elle orange, avec « à lire avant de valider » ?
   L'avertissement est-il en haut, lisible, avec son bouton ?
3. L'aperçu : le bouton est là ? la date est-elle au bout de la ligne de l'assurance ?
4. La feuille : l'avertissement en premier, et les deux boutons visibles ? Et avec le texte
   agrandi dans les réglages de l'iPhone ?
5. Valider : le numéro, le document, la même date dessus ?
6. L'envoyer à lui-même : l'avertissement d'envoi, et le fichier joint ?
7. Un devis « Non » : se valide-t-il, sans aucun avertissement ?
8. « Faire une nouvelle version », la valider : « Ce devis fait suite au devis n° … », au bon
   endroit, avec le bon numéro et la bonne date ?
9. « Mes devis » et la fiche : la pastille dit-elle « En attente », puis « Accepté » une fois la
   réponse notée ?
10. « Exemple : attestation finie », puis « Exemple : 60 lignes » : les onze codes inchangés ?
11. Le jour où il a la nouvelle : rangée À LA PLACE de l'ancienne, **avec sa date**, plus aucun
    avertissement ?

---

## 11. Le poids et les risques

**Le poids** (`.hbc` iOS) : environ 24 800 octets de marge sous l'alarme de 8 327 733. Deux
prototypes de la v1, chacun mesuré dans sa copie : +2 875 et +4 991 octets. Avec la pastille, le
formulaire, les boutons et les textes de la v2 : **5 à 8 Ko attendus** (DÉDUIT), donc **17 à 20 Ko
de marge** à la fin. La taille n'est pas additive : on mesure à E2, E3, E4 et E5, dans les mêmes
conditions. **Sous 15 000, on s'arrête et on prévient le propriétaire.** L'étape d'après (la
signature du client) n'y tiendra probablement pas.

| risque | garde |
|---|---|
| E2 cache un changement de page sous la version montée | l'étape réduite, la preuve par script, deux références au SHA-256 en dur |
| toute validation refusée après la migration | K.5 exact, l'essai 55, l'essai réel, le retour prêt |
| plus d'aperçu entre la migration et le `git pull` | les gestes 3 à 6 à la suite, le retour, Opus fermé |
| une date fausse figée sur un devis | F1, F2, la question 1 de l'iPhone ; Opus ne lit pas le papier : il ne peut que demander |
| l'alerte devient une habitude, qu'on ne lit plus | trois places, pas plus ; elle part avec la nouvelle attestation |
| un devis part à un vrai client sans assurance en cours | B et l'envoi le disent ; aucun vrai devis avant la réponse d'un juriste à J-V1 |
| la feuille coupe « Annuler » (deux points de marge à 320 × 568) | les hauteurs écrites ; la feuille défile ; le texte agrandi à la question 4 |
| le bloc B trop long à 320 points | ses mots se montrent à lui AVANT ; remesuré en E3 |
| les couleurs de la pastille | à juger sur son iPhone ; un tableau de cinq lignes à changer |
| un essai à cheval sur minuit | rejouer ; aucune date future écrite dans un essai |

**Pas vérifié** : la règle SQL avec les 43 cas neufs joués par le vrai générateur ; la place neuve
de « à joindre » en pages imprimées (composée, pas mise en page) ; les hauteurs du bloc dans l'application ; la pastille ;
PostgreSQL 17 pour les verrous ; tout WebKit, VoiceOver, Hermes ; le droit (J-F1 à J-F7, avec
J-E3 et J-C5), qu'aucun juriste n'a relu.

---

## 12. Si ses réponses changent le plan

| question | l'autre réponse | ce qui change |
|---|---|---|
| 1, les mots | « plus court » | B se réduit à A et à son premier paragraphe (« Opus ne bloque pas… ne donnez pas ce devis. »), C reste ; « ce devis gardera cette attestation » doit alors passer dans D, sinon rien ne le dit plus |
| 1, les mots | d'autres mots, les siens | A, A2, B, C, D, D2, E ; **A tient en deux lignes, 100 caractères au plus** ; remesurer |
| 2, une autre assurance finie | « continuer à bloquer » | le marqueur D8 reste pour toute nature autre que « décennale » (`natureDansLaPhrase` aussi) ; `autresFinies` et I ne servent que pour une ancienne décennale ; situations 12 et 13 : la page garde son crochet, et la vérification n° 2 nomme cette exception |
| 3, sous le numéro, mots courts | « Fait suite au n° … du … » | un champ du bloc « devis », le **gabarit passe à 7** (`CODES_DU_GABARIT`, `CODES_DU_TAMPON_VALIDE`, le triplet `{4, 6, 7}`, toutes les pages refigées) : une étape de plus, seule, après E2 |
| 3, sous le numéro, mots entiers | la phrase entière | la même chose ; une page de plus dans 1 cas sur 18 (MESURÉ par la lecture 2) |

---

## 13. Ce que les critiques ont changé

Les constats des trois critiques (8 pour la base, 13 pour l'écran, 20 pour le droit, dont
plusieurs en double) ont été relus dans le code ou sur la vraie base, en lecture, avant d'être
appliqués. **Aucun n'est faux.** Deux deviennent une phrase à lui dire au lieu d'une question
(DROIT-11, DROIT-12), et un est dépassé par les faits (DROIT-20).

| constat | ce que la v2 en fait |
|---|---|
| BASE-1 — `{4, 5, 6}` sur la vraie base | retenu : un seul triplet, K.5 exact, les essais lisent la paire (§3, E0a). Précision : des TITRES d'essais bougent, pas « aucune sortie » |
| BASE-2 — un devis en photo 3 que plus rien n'éprouve | retenu, et plus fort : c'est une nouvelle version. Un bloc figé (E0b) |
| BASE-3 — aucun retour | retenu : construit avec la migration (§3, §9) |
| BASE-4 — « fait suite » pour un autre client | retenu : G3, non bloquant ; la base rend le client de l'ancien |
| BASE-5, CODE-1 — « finie » attrape les dates illisibles | retenu. Deux remèdes proposés, un choisi : elle compte comme « sans date », qui dit quoi faire |
| BASE-6 — une étape impossible de l'essai | retenu : un chemin inventé (§9) |
| BASE-7 — les bornes du jour ; une mutation équivalente | retenu (E0a, §8) |
| BASE-8 — des textes qui diront l'ancienne règle | retenu (E1, E5, CLAUDE.md à la fin) |
| ECRAN-1 — fichier neuf, ancienne date (grave) | retenu, **dans les deux sens** : le sens inverse est arrivé le jour même (E4) |
| ECRAN-2, DROIT-8 — « rien ne manque » sous l'alerte | retenu : « rien d'autre » |
| ECRAN-3, DROIT-9 — une ligne orange muette | retenu : « à lire avant de valider », à l'œil et pour VoiceOver |
| ECRAN-4 — les boutons perdus | retenu |
| ECRAN-5, DROIT-9 — du vert quand rien n'est lu | retenu, avec le trou M3 de 2b-4 fermé |
| ECRAN-6 — treize lignes rouges | retenu : une seule phrase rouge. Le bloc reste long : DROIT-3 et DROIT-4 y ajoutent deux choses qu'il faut savoir |
| CONTROLE-1, -2, -3 | retenus (§7.3 ; 42 cas dans la parité ; les hauteurs écrites) |
| ENVOI-1, DROIT-14 | retenus : E, E bis et E ter |
| DEMO-1 | retenu : un exemple d'Opus Dev (E5) |
| TEXTES-1, DROIT-19 | retenus : commentaires nommés (E5), tous les textes montrés |
| DROIT-1 — « vous pouvez valider » (grave) | retenu : la phrase est interdite, et contrôlée |
| DROIT-2 — la nouvelle lue, l'ancienne reçue (grave) | retenu : « à joindre » sous celle qui part, et A2 |
| DROIT-3 à DROIT-7 | retenus : B et D récrites, A plus claire |
| DROIT-10 — la RC débloquée sans le dire | retenu : la question 2, et I |
| DROIT-11 — aucune limite d'ancienneté | dit, pas demandé : aucune limite (« prévenir sans bloquer » est sa réponse) |
| DROIT-12 — l'ancienne imprimée à côté de la nouvelle | dit, pas demandé : elle reste, et I la signale dans l'aperçu |
| DROIT-13 — la phrase de la feuille « nouvelle version » oubliée | retenu : G2 |
| DROIT-15, -16, -18 | retenus : C ; « Fin de validité dépassée » ; trois places offertes |
| DROIT-17 — une nouvelle sans date rebloque | retenu : dit au propriétaire ; les mots du point ne changent pas (`docs/A-FAIRE.md`) |
| DROIT-20 — la date effacée | dépassé : il l'a CHANGÉE depuis (§10) |
