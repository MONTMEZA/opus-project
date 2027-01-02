# Plan de construction de 2c-5c — « Prévenir sans bloquer », et la page « Ce devis fait suite au devis n° … du … » (v1)

Écrit le 02/01/2027, au commit `059cd9e`, d'après les trois lectures du même dossier
(`lecture-1-base.md`, `lecture-2-ecran.md`, `lecture-3-droit.md`), le cahier v2 (§4.7,
§4.8, §4.12), et le code relu. Rien n'est construit : ce fichier est le seul écrit.
**MESURÉ** veut dire joué ici, dans une copie sous `/dev/shm` effacée ensuite (un
prototype de 58 lignes : la règle au téléphone, la page, l'alerte, les textes) ; **LU**,
lu dans le code ; **DÉDUIT**, ni l'un ni l'autre.

Deux morceaux, **UNE migration** :

1. **« Prévenir sans bloquer »** — sa réponse du 02/01/2027. Un devis « Oui » à la
   décennale (ou sans réponse) dont la seule attestation décennale JOINTE a une date
   passée se valide, avec une alerte bien visible. Aucune attestation jointe : Opus bloque
   toujours. Et, annoncé avec elle : « Non » suffit ; une ancienne attestation rangée à
   côté de la nouvelle ne bloque plus. Elle change sa réponse P1 du 12/11/2026 pour ce
   seul cas.
2. **La page d'une nouvelle version** dit « Ce devis fait suite au devis n° … du … » (Q5,
   27/12/2026). La photo du devis passe en version 4, la composition en version 6.

**Ce que l'étape ne fait PAS** : aucune table, aucune colonne, aucune donnée, aucun code
`OP` (`OP037` reste libre) ; `valider_devis` ne change pas ; aucune règle de
`peutValider` ajoutée, aucune case à cocher ; aucun texte légal, donc **aucune `VERSION`** ;
aucun module natif, aucun paquet. La décision du 15/12 (« L'application refuse » une page
qui porte un « [à compléter : …] », CONTRE-SEC-1) **ne bouge pas** : c'est la mention
d'une assurance finie qui cesse d'être un « [à compléter] ». Côté base, CONTRE-SEC-1 reste
ouvert, et ne se ferme pas ici.

---

## 1. Ce qui est tranché, et pourquoi

Là où les lectures se contredisent, ou contredisent le cahier, c'est cette colonne qui
fait foi.

| n° | ce qui se contredisait | tranché | la raison |
|---|---|---|---|
| T1 | une décennale finie ET une autre jointe SANS date : la lecture 1 garde le blocage, la lecture 2 penche pour laisser passer | **bloque toujours** : « Écrivez … la date de fin… » | sa phrase dit « la SEULE attestation jointe » ; un geste le règle (écrire la date) ; et laisser passer citerait et enverrait l'ANCIENNE alors que la nouvelle est rangée |
| T2 | une attestation jointe SANS date, seule | **rien ne change** : elle bloque (« Écrivez la date »), sauf « Non » | sa question ne portait que sur une date PASSÉE. Sans date, Opus ne peut ni alerter, ni dire une date. À lui montrer |
| T3 | une RC professionnelle (ou une autre assurance) finie : sa réponse n'en parle pas | **elle ne bloque plus**, sa date s'imprime, **aucune alerte** | le rang 11 ne l'a jamais regardée : elle ne bloquait que par la mention D8, qui disparaît pour toutes. La loi (L. 243-2) ne demande de joindre que la décennale ; « Mon entreprise » prévient déjà de sa date. À lui montrer |
| T4 | la ligne de l'attestation : M3 (la date dans la ligne « à joindre ») ET M4 (la date en fin de ligne de l'assurance), lecture 3 | **M4 seulement** | la ligne « à joindre » suit l'assurance sur la page (MESURÉ) : la date se lirait deux fois de suite. Et `LIGNE_DECENNALE` reste UNE constante : `composition-apercu.js` et trois oracles la reconnaissent par ÉGALITÉ |
| T5 | la place de « fait suite » : le cahier la met « sous son numéro » (c'est ce qu'il a lu en Q5), la lecture 2 conseille au-dessus de « Client » | **première ligne du bloc du chantier**, juste sous le client, avant « Objet : » | sous le numéro : deux lignes, et une page de plus dans un cas (lecture 2). Ici : une ligne, **aucune page de plus sur 36** (MESURÉ), et le gabarit ne change pas. À lui montrer, puisque Q5 disait « sous son numéro » |
| T6 | les versions : les lectures 1 et 2 comptent instantané 4, composition 6, **gabarit 7** | **gabarit 6, inchangé** | `chantier` est une liste de textes que le gabarit pose telle quelle (`devis-html.js`) : une ligne de plus n'y change rien. Donc ni `CODES_DU_GABARIT` ni `CODES_DU_TAMPON_VALIDE` ne bougent, et le tampon non plus |
| T7 | `rendus_acceptes()` : garder le triplet d'avant (règle de 2c-3b-2) | **`{4, 5, 6}` et `{4, 6, 6}` ; `{3, 5, 6}` RETIRÉ** | la base ne rend plus la version 3 : `valider_devis` prend le PREMIER triplet de la bonne paire, et `{3, 5, 6}` en tête ferait refuser TOUTE validation (OP033, mesuré par la lecture 1). `{4, 5, 6}` sert l'étape E1 et une soixantaine d'appels des essais ; aucune application livrée ne l'enverra (celle d'avant refuse une photo en version 4). Le retirer, avec les essais, à la prochaine migration (A-FAIRE) |
| T8 | l'alerte : un point de la liste, une règle du bouton, une case à cocher, ou un avis ? | **un avis du téléphone**, calculé, jamais compté, jamais bloquant | tout point de la base lève OP030 : il bloquerait. Une case à cocher serait un blocage déguisé |
| T9 | la longueur de l'alerte : M1 (281 caractères) | **85 caractères** dans la feuille ; le texte long dans « Pour le remettre » | à 320 × 568, M1 coupe « Valider et numéroter » et cache « Annuler » (lecture 2) ; 85 caractères tiennent en deux lignes à 288 et à 361 points (MESURÉ), ce que la feuille supporte |
| T10 | quelle date dire, et d'où ? | **celle de la PAGE** : un fait de la composition, déjà écrit en français | la feuille, le dépliant et la page disent la même date par construction ; et elle vient de la photo rendue par la base, pas d'une relecture de « Mon entreprise » |
| T11 | « Pour le remettre » reste-t-elle verte ? Le vert dit « aucun point », et les avis ne l'éteignent pas (25/11) | **elle ne passe pas au vert** tant que cette alerte est là | une coche verte à côté de « Pour le remettre », pendant que la loi demande une attestation, rassurerait à tort. Une ligne de code. À lui montrer : c'est lui qui a demandé le vert |
| T12 | plusieurs décennales finies : lesquelles la page cite, lesquelles l'envoi prépare ? | **la plus récente seulement** (toutes celles qui finissent ce même jour) | envoyer trois vieilles attestations n'aide personne. Les en-cours, elles, partent toutes, comme aujourd'hui (T9 de 2c-4) |
| T13 | un « Exemple : nouvelle version » dans Opus Dev (cahier §4.7) | **non** | l'essai sur la vraie base et la démonstration la montrent ; les onze codes de « Détails de la fabrication » ne bougent pas (MESURÉ), et du poids en moins |
| T14 | le texte de l'envoi (`avisDecennaleFinie`) est encore vrai : le toucher ? | **oui, deux textes** (M5), aucune règle | il dit « faites un nouveau devis » : c'est un numéro de plus et deux offres chez le client pour un papier qu'on peut ajouter soi-même au message. Le propriétaire le lira dès son premier envoi |

**Trouvé par le prototype, et que les lectures ne disaient pas** (MESURÉ) :

- **SEPT cas changent de page, pas six** : « une assurance échue (D8) », deux variantes
  des pièces, et `cas-remise` 111, **113**, 115 et 121 — 21 pages dans chacune des deux
  références. Sous la composition 6, le JSON des 317 documents change (le numéro de
  composition y est écrit) ; la page, elle, seulement dans ces sept ;
- **`verifier-apercu` B.14 rougit** : une date n'a le droit de s'imprimer qu'à des places
  nommées (`dateAutorisee`). Il faut y ajouter deux places, et rien d'autre ;
- **`verifier-postes` rougit** dès qu'une fonction nouvelle de `devis.js` lit `proId` : il
  tient une liste nommée de ces fonctions ;
- **`verifier-devis` « i bis » rougit** : aucun appel de `etatDeLAttestation` dans `src/`
  n'a le droit de recevoir un jour calculé ; l'appel de la fonction neuve s'y nomme ;
- **`verifier-apercu` K.2** se sert de « instantané 4, composition 6 » comme exemple d'une
  version PLUS RÉCENTE : il faut des numéros relatifs ;
- **un cas existant de `cas-remise.json` ne se retouche pas** : ses données ET son titre
  entrent dans l'empreinte « données » de B.15, qu'aucune version montée n'excuse (LU). La
  lecture 1 proposait de donner « aucune assurance » au cas 121 : on AJOUTE un cas à la
  place, et 111 et 121 gardent leur titre, avec un commentaire qui dit que la règle a
  changé ;
- **rien ne voit la feuille** : l'alerte posée dans `ApercuDevis.js` ne fait rougir
  personne, donc l'oublier non plus. Une vérification neuve (§6.2, n° 9).

---

## 2. La règle du rang 11, en toutes lettres

### 2.1 Les mots

Parmi les assurances de l'entreprise, on ne regarde que celles de nature « décennale »
dont le fichier est JOINT (un chemin écrit). Leur état, au jour de Paris :

1. **valable** : au moins une finit aujourd'hui ou plus tard ;
2. sinon **sans date** : au moins une n'a pas de date de fin ;
3. sinon **finie** : au moins une est jointe — toutes ont donc une date passée ;
4. sinon **absente** : aucune n'est jointe.

Le devis répond « Non » : rien n'est demandé, rien n'est cité, aucune alerte. Il répond
« Oui » ou rien : « valable » et « finie » passent ; « sans date » et « absente »
bloquent. **« Finie » et elle seule donne l'alerte.**

**Dans la base** (49.9, la forme mesurée par la lecture 1) — une variable, une colonne
de plus dans la MÊME lecture, une condition :

```sql
v_att_echue boolean := false;
-- la lecture : … , coalesce(bool_or(a.valide_jusquau < v_jour), false)
--              into v_dec_sans_date, v_att_valable, v_att_echue
if v_decennale is not false and v_att_valable is not true
   and (v_dec_sans_date is true or v_att_echue is not true) then
```

Les trois phrases, leurs clés, leurs natures, les rangs : inchangés. `CONTRAT_B2` reste à
22 clés sur 14 rangs ; les gabarits de « Pour le remettre » aussi. `is not true`, jamais
`not` (la leçon du lot 0a).

**Dans le miroir** (`devis.js`) — `etatDeLAttestation` finit par
`return jointes.length ? 'echue' : 'absente';`, et `motifsDeRemise` teste
`etat !== 'valable' && etat !== 'echue'`. Une fonction pure neuve, la seule qui dise
LAQUELLE :

```js
/* La fin la plus tardive, « AAAA-MM-JJ », quand l'état est 'echue' ; sinon null. */
export function finEchueDeLAttestation(assurances, jour = jourDuTelephone(), { proId = null } = {})
```

### 2.2 Chaque combinaison

MESURÉ : 14 situations × 3 réponses = 42, par la vraie `composerLApercu`, le vrai miroir et
`piecesCiteesParLaPage`, sur une photo rendue par la vraie fonction SQL
(`cas-instantane.json`, cas 1). La colonne « base » est
celle de la lecture 1 (mesurée par la vraie fonction). « Passe » : aucun point au rang 11
et aucun crochet de plus (MESURÉ) — donc le bouton « Valider et numéroter » est là (DÉDUIT
des règles 6 et 9 de `peutValider` ; la lecture 2 l'a joué sur ses propres 42 cases). En
tout : 30 cases passent, 12 bloquent.

**« Oui », ou pas de réponse :**

| décennale dans « Mon entreprise » | la base (« Oui » / vide) | la page | l'aperçu | la confirmation | l'envoi |
|---|---|---|---|---|---|
| aucune assurance | `devis_attestation` / `devis_decennale` | « [à compléter : l'attestation…] » | pas de bouton, la phrase du point | — | — |
| jointe, valable (finit aujourd'hui compris) | passe | l'assurance ; « à joindre » | comme aujourd'hui | sans alerte | elle part ; alerte si elle finit avant l'envoi |
| **jointe, finie, seule** | **passe** (bloquait) | l'assurance **« . Attestation valable jusqu'au JJ/MM/AAAA »** ; « à joindre » | bouton ; l'alerte en PREMIER dans le dépliant | **l'alerte en tête** | elle part ; l'alerte de 2c-4 sonne dès le premier envoi |
| jointe, sans date | `devis_attestation_date` / `devis_decennale` | « [à compléter : la date…] » | pas de bouton | — | — |
| **non** jointe (finie ou en cours) | `devis_attestation` / `devis_decennale` | la date si elle est passée ; « [à compléter…] » | pas de bouton | — | — |
| **finie + une en cours, jointe** | passe | la date sur l'ancienne ; « à joindre » | bouton **(la page bloquait)**, aucune alerte | sans alerte | **la nouvelle seule** part |
| finie + une en cours, NON jointe | **passe** (bloquait) | la date sur l'ancienne ; « à joindre » | bouton, alerte | l'alerte | l'ancienne part, avec l'alerte |
| finie + une jointe sans date | `devis_attestation_date` / `devis_decennale` | la date sur l'ancienne ; « [à compléter…] » | pas de bouton | — | — |
| deux finies | **passe** (bloquait) | une date sur chacune ; « à joindre » une fois | bouton, alerte (la plus récente des deux dates) | l'alerte | la plus récente seule |
| deux en cours | passe | « à joindre » une fois | comme aujourd'hui | sans alerte | les deux |
| RC pro finie + décennale en cours | passe | la date sur la RC pro | bouton **(la page bloquait)**, aucune alerte | sans alerte | la décennale seule |
| RC pro finie, aucune décennale | `devis_attestation` / `devis_decennale` | la date sur la RC pro ; « [à compléter…] » | pas de bouton | — | — |

**« Non »** : dans les QUATORZE situations, la base ne demande rien, la page ne cite
aucune attestation, aucune alerte, rien ne part de la décennale — et le bouton est là. La
date d'une assurance finie s'imprime quand même sur sa ligne (T4). Avant, toute assurance
finie retirait le bouton.

**Trois bords** :

- **finie + en cours NON jointe** : la page cite l'ancienne. Accepté : la règle ne lit que
  les fichiers joints, et l'alerte dit de ranger la nouvelle ;
- **minuit** : une attestation valable à l'aperçu, finie à la validation → l'empreinte
  couvre le jour : OP029, « Refaire l'aperçu », et l'alerte apparaît (la base et la
  chaîne le tiennent déjà, rien à écrire) ;
- **aucune ancienneté** : finie depuis un an, elle passe aussi. Il n'a pas demandé de
  borne ; l'alerte dit la date en entier.

### 2.3 Ce que `valider_devis` tient sans changer

Le fichier de chaque attestation citée, finie comprise, doit exister (OP032) ; la photo
figée garde la date ; un devis validé garde l'ANCIENNE attestation pour toujours
(LU, et mesuré par la lecture 1). Une attestation rangée après n'y entre pas.

---

## 3. Ce que la page imprime

**L'assurance finie** (toutes natures, toutes réponses), dans « informations » :

> Assurance décennale — Assureur, adresse. Couverture : France. Contrat n° X.
> Attestation valable jusqu’au 01/01/2027

et, juste dessous, pour « Oui » ou vide : « Attestation d'assurance décennale de
l'entreprise : à joindre à ce devis. » (inchangée). Le marqueur D8 disparaît, avec
`natureDansLaPhrase` et `enMinuscule`, qui n'ont plus d'appelant. Le texte vit dans
`OPUS` (`mentions-devis.js`), posé par la composition — pas dans `emetteur.js`, dont
l'en-tête de « Mon entreprise » ne doit pas bouger.

**La nouvelle version**, première ligne du bloc du chantier :

> Ce devis fait suite au devis n° DEV-2026-0012 du 15/12/2026.
> Objet : Rénovation salle de bains

- posée si, et seulement si, la photo porte `devis.remplace_numero` ET
  `devis.remplace_jour` (la base les pose ensemble). Le numéro est celui de l'ancien, le
  jour celui de sa validation, à l'heure de Paris : ce que porte l'ancienne page ;
- **sur l'aperçu comme sur la page validée** ; jamais l'identifiant de l'ancien devis ;
- elle ne dit ni « remplace », ni « annule » (DROIT-2 du 27/12 : l'ancien reste une offre
  jusqu'à sa fin) ;
- elle reste vraie si l'ancien est refusé, fini ou supprimé : la base a copié son numéro
  et son jour ;
- MESURÉ (Chromium, à l'échelle de l'iPhone) : 6 exemples × 3 présentations × avec et sans
  logo = **36 devis composés avec la phrase ET des assurances finies : aucune page de plus** ;
  la phrase tient sur une ligne.

---

## 4. Les versions, et les deux applications

| | avant | après |
|---|---|---|
| la photo (`VERSION_INSTANTANE`, `'version'` dans la base) | 3 (148 chemins, dont 144 rendus par la base) | **4** (150, dont 146) |
| la composition (`VERSION_COMPOSITION`, `VERSIONS_DU_RENDU`) | 5 | **6** |
| le gabarit, son code, le code du tampon | 6 | **6, inchangés** (`gabarit_code` et `tampon_valide` MESURÉS identiques) |
| `rendus_acceptes()` | `[{3, 5, 6}]` | `[{4, 5, 6}, {4, 6, 6}]` |
| les onze codes de « Détails de la fabrication » | | **inchangés** (MESURÉ : H.6 reste vert sous la composition 6) |

La photo gagne deux clés dans `devis`, et elles seules : `remplace_numero`,
`remplace_jour`. Jamais `remplace_id`.

**L'application d'avant, la base d'après** : l'aperçu de TOUS les devis est refusé
(« [lecture du devis] La base d'Opus est plus récente que cette version de l'application :
mettez Opus à jour pour voir l'aperçu. », « Revenir au devis »). Aucune validation n'est
donc possible. Tout le reste marche : la saisie, « Mes devis », les fiches, l'envoi d'un
devis déjà validé, « Faire une nouvelle version » (MESURÉ par la lecture 1). Rien ne se
perd.
**L'application d'après, la base d'avant** : « La base d'Opus n'est pas encore à jour pour
l'aperçu des devis… ». Même effet.
**Conséquence** : entre la migration et le `git pull`, plus d'aperçu. Les deux se font à la
suite, et **jamais pendant un essai du propriétaire sur son iPhone**.

**Un devis validé AVANT** (photo 3, composition 5) : son document rangé s'ouvre et
s'envoie. Seul un devis « à ranger » ne se refabriquerait plus — la seconde règle de
livraison de 2c-3b-2 : compter, juste avant la migration,
`select count(*) from public.devis_figes where document_chemin is null`. Le 02/01 à
14 h 33 : **0** (lecture 1). Le message du commit de E2 dit le nombre ; s'il n'est pas nul,
on prévient le propriétaire d'abord.

---

## 5. Les étapes de construction

Chaque étape : les contrôles qu'elle touche, ses sabotages dans une copie, `npm run
verifier` (60, lu au CODE), le linter (32), un commit par chemins nommés, poussé aussitôt,
titre « 2c-5c : … — NE PAS FAIRE git pull AVANT LA MIGRATION 2c-5c » (E1 à E4).

### E0 — Le corpus d'abord. Aucun comportement ne change.

*Pourquoi* : aujourd'hui, aucun cas ne porte « finie » avec « Non » ou sans réponse, ni
deux finies. Écrits avant la règle, ils montrent ce qui change ; écrits après, ils se
comparent à elle.

- **`scripts/generer-cas-remise.mjs`** — sept cas ajoutés **À LA FIN** (238 à 244) :
  finie + vide ; finie + « Non » ; deux finies + « Oui » ; finie + une en cours non jointe
  + « Oui » ; **RC pro finie seule + « Oui »** (elle ne doit jamais passer pour la
  décennale) ; finie + une sans date + vide ; les rangs 10 et 11 ensemble, sans aucune
  assurance (le rôle du 121, qui va perdre son rang 11). La garde de couverture (l. 1192)
  les exige. Aucun cas existant retouché. Les dates restent FIXES (2001 ou 2999) : le bord
  « hier / aujourd'hui » se juge dans l'essai SQL, pas ici. Régénéré par la VRAIE fonction.
- **`scripts/verifier-apercu.mjs`** — cinq cas dans B.15 : finie jointe seule sans
  réponse ; finie + en cours jointe ; finie + en cours non jointe ; deux finies ; RC pro
  finie et « Non ». Ils entrent dans les références par leur geste d'ajout (la constante à
  `null`, `--figer-reference`) : aucune page déjà là ne change. Les sept cas de remise y
  entrent aussi.
- **`scripts/verifier-mentions.mjs`** — deux cas à assurance finie : il est aveugle
  aujourd'hui (MESURÉ : vert sur le prototype).
- **K.5 durci** : chaque triplet de `rendus_acceptes()` porte la version que rend
  `instantane_du_devis` dans le MÊME `schema.sql`. C'est la vraie propriété ; elle refuse
  `{3, 5, 6}` oublié, où qu'il soit dans la liste. **K.2** : des numéros relatifs
  (`VERSION_… + 1`).
- **Essai 49-remise** : 21 b est aveugle (une attestation « en cours + sans date » n'y est
  pas jugée au jour de Paris) → deux lignes : en cours + sans date → rien ; finie hier
  + sans date → `devis_attestation_date`.

*Preuve* : `npm run essais-sql` et `npm run verifier` verts sous l'ANCIENNE règle ; aucun
fichier de `src/` ni `schema.sql` dans le diff.

### E1 — La photo passe en version 4, SEULE

- **`supabase/schema.sql`** : `instantane_du_devis` lit `x.remplace_numero,
  x.remplace_jour`, les rend dans le second `jsonb_build_object`, et `'version', 4` ;
  `rendus_acceptes()` vaut `[{4, 5, 6}]` ; l'en-tête de 55.2 raconte la nouvelle règle.
- **`src/lib/instantane-devis.js`** : `VERSION_INSTANTANE = 4`, le miroir `faitsDuDevis`
  (le même ordre de clés), `COLONNES_DE_L_INSTANTANE`, `CLES_IMBRIQUEES`.
- **`supabase/champs-instantane.json`** : deux chemins, « s'imprime : oui ».
- **`supabase/cas-instantane.json`** (36 → 37) : un cas avec une version ; régénéré par la
  vraie fonction, avec sa garde de couverture.
- Contrôles : A.6, J.2, J.3, J.5, les 148 → 150 chemins ; essais 49-instantane (144 →
  146, la version), 55, 58 (la liste fermée des fonctions qui nomment `remplace_…`) ;
  parités `cas-instantane` et `cas-validation` (23 gestes sur 208 : la seule liste des
  triplets).

*Preuve, par un script* : chaque document et chaque page IDENTIQUES ; seule
l'empreinte `instantane` change. B.15 le refuse de lui-même sinon : la composition n'a pas
bougé. La phrase ne s'imprime pas encore : c'est dit dans le message du commit.

### E2 — La règle et la page. L'étape qui rend B.15 aveugle, donc rien d'autre.

`VERSION_COMPOSITION = 6` : sous une version montée, `--figer` accepte n'importe quel
document. Cette étape ne contient que ce qui change un document, et la règle dont il
dépend.

- **`supabase/schema.sql`** : le rang 11 (§2.1) ; le commentaire de 49.9 (l. 16207), celui
  de la lecture et celui du rang, et `comment on column public.devis.engage_decennale`,
  qui disent tous « ou seulement des dates passées » ; `rendus_acceptes()` gagne
  `{4, 6, 6}`.
- **`src/lib/devis.js`** : §2.1. **`src/lib/document-devis.js`** :
  `piecesDeLaComposition` (l'état `'echue'` cite ; T12), D8 remplacé, la ligne du chantier,
  deux fonctions retirées, `jourFrancais` exportée, l'en-tête du fichier (l. 40-50).
  **`src/data/mentions-devis.js`** : `OPUS.attestationFinie`, `OPUS.faitSuite`.
  **`src/lib/instantane-devis.js`** : `VERSIONS_DU_RENDU`.
- `cas-remise.json` régénéré (attendu : 111 et 121 perdent leur point du rang 11,
  113 et 115 inchangés ; parmi les cas de E0, perdent le leur : finie + vide, deux finies,
  finie + en cours non jointe) ; l'essai 49-remise (cas 21) ; l'essai 55 gagne trois
  validations avec une attestation finie (« Oui », vide, « Non ») et deux refus (rien de
  joint : OP030 ; le fichier absent : OP032), la date relue dans le bloc figé.
- Cas neufs de B.15 : une version à l'aperçu ; une version validée, sans objet ; un numéro
  à cinq chiffres.
- Les références : trois gestes pour chacune (le fichier supprimé, la constante à `null`,
  `--figer-reference…`). Celle « avec logo » ne bouge pas.

*Preuves, par un script, chiffres dans le message du commit* : (a) recomposé sous l'ancien
numéro, chaque document SANS assurance finie et sans version égale l'ancien ; (b) les pages
changent dans les sept cas nommés au §1 et, parmi ceux de E0, dans ceux qui portent une
assurance finie, **et nulle part ailleurs** ; (c) la parité à zéro écart ; (d) H.6 vert,
aucun code changé.

### E3 — L'alerte, l'envoi

- **Le fait, une fois** : `faitsDeLApercu` (`composition-apercu.js`) gagne
  `decennaleFinie` — la date en français, ou `null` —, tirée de
  `piecesCiteesParLaPage(instantane).decennale` dont la fin est avant `instantane.jour`.
  `faitsDeLaPage` (`etapes-apercu.js`) le recopie s'il a la forme `JJ/MM/AAAA` : SEPT clés.
  `etapes-apercu.js` n'importe toujours rien.
- **La feuille** : `confirmationDeLaValidation` rend `alerte` (texte ou `null`) ;
  `ApercuDevis.js` la pose EN TÊTE, avant le corps, en gras, en `C.bad`. Ni icône ni filet :
  ils prendraient la largeur qui garde deux lignes.
- **Le dépliant** « Ce que montre cet aperçu » : la phrase D en PREMIER, avant « Rien ne
  manque… » ; jamais sur un exemple.
- **« Pour le remettre »** : l'avis `avis_attestation_echue`, avec `alerte: true`
  (`avisDuDevis`, un seul appel, gardé) ; `PourRemettre.js` pose les avis d'alerte EN HAUT
  de la carte, dans un bloc à filet `C.bad`, titre H, et les
  retire de « À vérifier ». Il s'exclut de `avis_attestation_echeance` par construction
  (l'un veut une fin à venir, l'autre aucune).
- **La ligne verte** : `ligneRemisePrete({ …, alerte = false })` ; la saisie passe
  `alerte={avis.some((a) => a.alerte)}` aux deux lignes.
- **L'envoi** : deux textes (§6). `alerteDecennale` et `piecesADonner` inchangées.
- **La démonstration** suit toute seule (le miroir) ; ses données ne changent pas.
- **Rien n'est à écrire au même moment dans deux fichiers** : le fait naît dans la
  composition, et la feuille, le dépliant et la page le LISENT. Seul l'avis B le recalcule
  (`finEchueDeLAttestation`, sur les assurances que l'écran tient) : « Pour le remettre »
  parle avant qu'un aperçu existe. Si les assurances n'ont pas été lues, il se tait — la
  feuille, elle, ne se trompe pas.

### E4 — Les contrôles restants, l'ensemble

`verifier-legal` (le bloc « nouvelle version » : ses comptes restent vrais, puisqu'aucun
texte légal ne change ; son titre et son commentaire disent désormais que la page NOMME
l'ancien devis) ; `verifier-devis` 5b.g bis (il reste vert, MESURÉ ;
son titre et son commentaire aussi) ; `mesure-devis` (l. 13132, à
RETOURNER : la page d'une nouvelle version nomme l'ancien ; une section neuve, §6.3) ;
`mesure-apercu` ; `lire-exports` (une marque) ; `questions-iphone.md`. Puis l'ensemble :
60 contrôles, linter, `essais-sql --comme-github`, `mesure-apercu`, `mesure-devis` complet,
quatre exports, le poids, et **les contrôles sous `faketime` à +40 jours et de part et
d'autre de minuit** (la leçon de 2c-5a).

Puis : le banc, UNE relecture adverse (« Accélérer »), l'épreuve des corrections, la
migration, l'essai, le `git pull`, l'iPhone.

---

## 6. Les textes, mot pour mot, et les contrôles

### 6.1 Les textes

Jamais « expirée » (un jour de trop), « vous êtes couvert », « vérifié », « garantie »,
« artisan » ni « conforme ». Aucun n’a été montré au propriétaire ni lu par un juriste.

**A — la feuille « Valider et numéroter ce devis ? »**, en tête (85 caractères, deux
lignes à 320 points : MESURÉ) :

> Votre attestation décennale était valable jusqu’au {fin} : demandez la nouvelle.

**B — « Pour le remettre », en haut** (M2 de la lecture 3, « la citera » → « la page dira
cette date », et « à la place de l’ancienne ») :

> Votre attestation décennale était valable jusqu’au {fin}. Vous pouvez valider ce devis :
> la page dira cette date. Mais elle ne couvre en principe que les chantiers ouverts
> jusqu’à ce jour-là, et pour des travaux qui peuvent engager votre décennale, la loi
> demande de joindre au devis une attestation de cette assurance. Demandez la nouvelle à
> votre assureur, rangez-la dans « Mon entreprise » à la place de l’ancienne, et donnez-la
> à votre client avant d’ouvrir son chantier. Ouvrir ce chantier sans être assuré est en
> principe un délit (code des assurances, L. 243-3).

**C — à la suite de B, seulement si la question n’a pas de réponse :**

> Si ces travaux ne peuvent pas engager votre décennale, répondez « Non » dans « Le
> chantier » : ce devis ne demandera plus d’attestation.

**D — le dépliant de l’aperçu, en premier :**

> Votre attestation décennale était valable jusqu’au {fin}, et cette page le dit. Vous
> pouvez valider ce devis ; demandez la nouvelle avant d’ouvrir ce chantier.

**E — l’envoi** (`avisDecennaleFinie`, `%` est la date) :

> L’attestation d’{assuranceDecennale} que cite ce devis était valable jusqu’au % : c’est
> elle qu’Opus a préparée avec le devis. Elle ne couvre en principe que les chantiers
> ouverts jusqu’à cette date. Si vous avez la nouvelle, ajoutez-la vous-même au message,
> dans l’application que vous choisirez ; sinon, donnez-la à votre client avant d’ouvrir
> son chantier. Vous pouvez ouvrir la feuille de partage quand même.

**E bis — plusieurs, à égalité** (`avisDecennalesFinies`) : « Les attestations
d’{assuranceDecennale} que cite ce devis étaient valables, la dernière, jusqu’au % : ce
sont elles qu’Opus a préparées avec le devis. Elles ne couvrent en principe que les
chantiers ouverts jusqu’à leur date de fin. », puis la même fin.

**H — le titre du bloc, en haut de « Pour le remettre »** : « À lire avant de valider ».

**F — la page** : « . Attestation valable jusqu’au {fin} » ; **G — la page** : « Ce devis
fait suite au devis n° {numero} du {jour}. »

Dans le code : apostrophes courbes ; l'espace insécable de « L. 243-3 » écrite `\u00a0`
par un script (l'outil d'édition la change en caractère), relue par `od -c`.

*Facultatif, à la relecture, sinon A-FAIRE* : « Expirée le 31/12/2026 » dans « Mon
entreprise » se trompe d'un jour (le 31 est encore bon) ; « L'assurance … était valable »
confond l'assurance et son attestation.

### 6.2 Les contrôles qui changent, en le disant (ceux qui rougissent sont MESURÉS)

| où | ce qui change |
|---|---|
| `verifier-devis` | la parité (c.) ; « d. » (quatre états, `finEchueDeLAttestation` sur ses bords) ; les trois fuseaux (la veille : plus « bloque », mais « finie ») ; « i bis » ; les avis mot pour mot ; B.1 ; F.1 (sept clés) ; F.2 (`alerte`, et sa clé dans la forme ENTIÈRE du retour, que rien ne juge aujourd'hui) ; 4b.1 b, c, d et 4b.3 (les pièces) ; 4b.2 (les textes) ; la forme de `motifs_refus_remise` et de `ligneRemisePrete` ; 5b.g bis |
| `verifier-apercu` | A.6 ; B.4 ; B.7 RÉCRIT (la ligne finie, sans marqueur ; le jour même n'est pas fini) ; **B.14** (`dateAutorisee` : « Attestation valable jusqu'au » dans `informations`, et la phrase G ENTIÈRE dans `chantier`) ; C.11 a, K.1 bis (refigées) ; H.2 ×3 ; J ; K.1 ; K.2 ; K.5 ; B.15 |
| `verifier-emetteur` | « réduite à deux booléens » → trois |
| `verifier-postes` | `finEchueDeLAttestation` dans la liste nommée des lecteurs de `proId` |
| `verifier-legal` | la clé neuve classée (N28bis) ; le titre du bloc « nouvelle version » |
| `verifier-mentions` | l'attestation « à joindre » est due aussi quand elle est finie ; la phrase G et sa place ; `COPIE_OPUS`, et le compte de 83 chaînes de B.14 |
| `essais-sql` | 49-remise, 49-instantane, 55, 58, trois parités ; oracles par `--figer`, diff relu |

**Dix vérifications neuves** : (1) la règle sur les 42 combinaisons, attendus écrits EN
TOUTES LETTRES ; (2) **sur chacune, « la base ne demande rien » ⇔ « la page n'a pas de
crochet du rang 11 »** — c'est cette égalité, absente, qui a laissé passer le blocage du
02/01 ; (3) aucune assurance finie, d'aucune nature, ne pose de « [à compléter » ; (4) la
pièce citée = la pièce préparée = la date de l'alerte ; (5) la phrase G ⇔ les deux faits,
une seule fois, à sa place, sur l'aperçu et la page validée ; (6) la date de la page, du
dépliant et de la feuille, égales au caractère près, dans trois fuseaux et sous deux
horloges fausses ; (7) l'alerte ne change JAMAIS le verdict de `peutValider` (les dix
règles rejouées avec et sans) ; (8) K.5 durci ; (9) dans l'arbre d'`ApercuDevis.js`,
`confirmation.alerte` est rendue, une fois, AVANT le corps ; (10) dans
`PourRemettre.js`, les avis d'alerte avant les points, jamais dans « À vérifier », jamais
dans le compte.

### 6.3 Au navigateur (`mesure-devis`, en démonstration)

La date de l'attestation de démonstration mise à la veille par l'API simulée, comme le
font déjà deux sections, puis REMISE : la ligne n'est pas verte ; la carte montre B en
tête ; l'aperçu a son bouton ; le dépliant commence par D ; la feuille commence par A ; à
393 × 852 et à **320 × 568**, « Valider et numéroter » et « Annuler » sont entiers sans
défiler ; valider rend un numéro. Puis « Non » : plus aucune alerte. Puis une nouvelle
version : la phrase G sur sa page.

---

## 7. Le banc : les sabotages

Chacun posé dans une copie, `npm run verifier` lu au code, **et la vérification qui le
refuse nommée** (un plantage ne compte pas). Ceux marqués B se jouent aussi par
`npm run essais-sql`.

| n° | le défaut remis | qui doit le refuser |
|---|---|---|
| S1 B | `v_att_echue` jamais lue (finie bloque encore) | parité, 49-remise 21 |
| S2 B | `v_dec_sans_date is true or` retiré : finie + sans date passe | cas 113 et 243, 49-remise 21 b |
| S3 B | `>` au lieu de `>=` : une attestation qui finit AUJOURD'HUI bloque | la combinaison « finit aujourd'hui », 49-remise |
| S4 B | `current_date` (UTC) au lieu du jour de Paris | 21 b récrit |
| S5 B | le filtre « décennale » retiré : une RC pro finie compte | cas 242, 49-remise |
| S6 B | le filtre de l'entreprise retiré | 49-remise, l'enveloppe `security definer` |
| S7 B | le chemin plus exigé : non jointe et finie passe | 49-remise, combinaisons |
| S8 B | `not v_att_echue` au lieu de `is not true` | la forme de `motifs_refus_remise` |
| S9 | le miroir seul : `'echue'` bloque encore | parité |
| S10 | le miroir seul : sans date devient `'echue'` | « d. », parité |
| S11 | la base ET le miroir laissent passer « aucune jointe » | les 42 combinaisons en toutes lettres |
| S12 B | l'état « finie » passe aussi quand la question est vide, mais plus quand elle est « Oui » | parité, combinaisons |
| S13 | le « [à compléter » de D8 revient | n° 3, B.7, B.15 |
| S14 | la date imprimée pour la décennale seulement | B.7 (la RC pro) |
| S15 | la date imprimée pour une assurance en cours | B.7, B.15 (toutes les pages) |
| S16 | la date imprimée le jour même de la fin | B.7 |
| S17 | la ligne « à joindre » absente quand elle est finie | verifier-mentions, n° 4 |
| S18 | la ligne « à joindre » posée à « Non » | verifier-mentions, 4b.1 |
| S19 | finie + en cours : l'ANCIENNE citée, ou les deux | 4b.1 b-c, 4b.3 |
| S20 | deux finies : toutes citées, ou la plus vieille | n° 4, 4b.3 |
| S21 | l'alerte avec la plus vieille des deux dates | n° 4 |
| S22 | `etatDeLAttestation` au jour du téléphone dans la page | les trois fuseaux, « i bis » |
| S23 | l'alerte jamais posée (`decennaleFinie` toujours `null`) | F.2, n° 6 |
| S24 | l'alerte non rendue par la feuille | n° 9 |
| S25 | l'alerte APRÈS les boutons, ou sous le corps | n° 9, `mesure-devis` |
| S26 | l'alerte aussi quand une autre est en cours | combinaisons, F.2 |
| S27 | l'alerte à « Non » | combinaisons |
| S28 | l'alerte pour une RC pro | combinaisons |
| S29 | une onzième règle dans `peutValider` : l'alerte bloque | n° 7, F.1 |
| S30 | l'avis devenu un point compté | n° 10, `CONTRAT_B2` |
| S31 | la ligne reste verte avec l'alerte | le vert fait tourner, `mesure-devis` |
| S32 | `alerte` passée à UNE des deux lignes | la forme de l'appel |
| S33 | M1 (281 caractères) dans la feuille | B.1 mot pour mot, `mesure-devis` à 320 |
| S34 | « Rien ne manque… » avant la phrase D | H.2 (l'ordre des phrases) |
| S35 | C (« répondez Non ») dit à un devis « Oui » | les avis, mot pour mot |
| S36 | « Ce devis remplace le devis n° … » | `COPIE_OPUS`, verifier-mentions |
| S37 | la phrase G avec un numéro sans jour (« du null ») | n° 5, B.14 |
| S38 | la phrase G sur l'aperçu mais pas sur la page validée | K.1, K.1 bis |
| S39 | le numéro du devis LUI-MÊME dans la phrase G | n° 5, B.15 |
| S40 | l'identifiant de l'ancien devis dans la photo | J.5, 49-instantane, 58 |
| S41 B | la base rend la version 4 sans les deux clés | J.3, parité instantané, `forme_base` |
| S42 B | `{3, 5, 6}` laissé en tête de la liste | K.5 durci, essai 55 (OP033) |
| S43 B | `{4, 6, 6}` oublié | K.5, essai 55 (OP028) |
| S44 | `VERSION_COMPOSITION` montée, `VERSIONS_DU_RENDU` non | A.6 |
| S45 | un autre document changé en passant dans E2, puis `--figer` | la preuve (b), C.11 a, K.1 bis |
| S46 | `dateAutorisee` élargie à toute date de `informations` | la contre-épreuve de B.14 (à écrire) |
| S47 | l'envoi : la fin jugée au jour de la VALIDATION (jamais « finie ») | 4b (`alerteDecennale`) |
| S48 | « faites un nouveau devis » revenu dans l'envoi | 4b.2 |
| S49 B | une attestation finie dont le fichier manque se valide | essai 55 (OP032) |
| S50 B | rien de joint se valide | essai 55 (OP030) |
| S51 | la mesure de la section neuve neutralisée (`return` en tête) | la forme figée de la section (leçon T-C2) |
| S52 | « Expirée », « garantie » ou « artisan » dans un texte neuf | les règles de mots |

Et une **mutation équivalente, à ne pas prendre pour un trou** : `<=` au lieu de `<` dans
`v_att_echue` (une attestation qui finit aujourd'hui est déjà « valable », lue avant).

Plus **huit neutralisations** (S1, S13, S19, S23, S24, S29, S42, S45 : le défaut posé ET
sa vérification retirée), pour savoir lesquelles n'ont qu'une garde.

---

## 8. La migration, puis l'essai sur la vraie base

**Construite depuis le `schema.sql` du dernier commit**, sur le modèle de
`migration-2c-5b/construire.py` : `set local lock_timeout = '5s'` ;
`motifs_refus_remise` (environ 23 Ko) ; `instantane_du_devis` (11 Ko) ;
`rendus_acceptes` ; leurs droits et leurs commentaires ; `comment on column
public.devis.engage_decennale` ; le balayage de la section 43. Environ 40 Ko, en un
envoi gardé par son md5. Aucun `drop`, `delete` ni `truncate`, aucune barre oblique
inverse ; aucune table ni donnée ; aucun verrou gênant (PG 16). Simulée sur une imitation,
relevés avant et après, second regard. Les md5 d'aujourd'hui, vraie base = dépôt
(lecture 1) : `dfb2f516…`, `fdd98dd8…`, `430688bc…` ; `valider_devis` `017eded7…` ne
bouge pas.

**Les gestes, dans l'ordre** : 1. son essai en cours sur l'iPhone fini ou suspendu ; 2. son
accord, Opus fermé sur les deux iPhone ; 3. compter les devis « à ranger » ; 4. relevé
avant, migration, relevé après ; 5. l'essai ; 6. le ménage, les journaux LE JOUR MÊME ;
7. `git pull`, `npx expo start -c` aussitôt (§4).

**L'essai** (deux artisans jetables, les deux preuves SIRET d'essai réécrites avec son
accord ; outils repris d'`essai-vraie-base-2c-5b`), chaque liste de la base comparée au
miroir et chaque page à celle que compose `node` :

| | attendu |
|---|---|
| A, finie jointe (un vrai PDF inventé) : « Oui », vide, « Non » | validés tous les trois ; alerte aux deux premiers |
| A, finie + RC pro finie | validé, les deux dates sur la page |
| A, finie + une jointe sans date ; rien de joint | refusés, OP030 |
| A, le fichier de l'attestation finie retiré du stockage (par l'éditeur) | OP032 |
| le bloc figé | `valide_jusquau` passée, photo 4, composition 6, gabarit 6 |
| la feuille au navigateur | A en tête, mot pour mot ; la date = celle de la page |
| une nouvelle version, validée | la phrase G, le numéro et le jour de l'ancien |
| B sur les devis de A ; un visiteur | OP027 ; 401 |
| l'application d'AVANT (la copie à `059cd9e`) | l'aperçu refuse avec sa phrase ; « Mes devis » marche |

---

## 9. Sur l'iPhone

Dans Opus Dev, après le `git pull` ; un seul essai, avec les questions restées de
2c-5a et 2c-5b (arrêtées à la question 2). Son attestation finie est exactement le cas à
voir : **qu'il n'y touche pas avant**. S'il avait effacé la date (le contournement
donné le 02/01), qu'il la REMETTE : sans date, un devis « Oui » bloque. Tout sur un
brouillon d'essai, envoyé à lui-même. L'essai prend **deux numéros pour toujours**.

1. Un devis « Oui » : « Pour le remettre » commence-t-il par l'avertissement, lisible ?
2. La ligne reste-t-elle orange, et comprend-il pourquoi ?
3. L'aperçu : le bouton est là ? La date est-elle au bout de la ligne de l'assurance ?
4. La feuille : l'avertissement en premier, et les deux boutons visibles ?
5. Valider : le numéro, le document, la même date dessus ?
6. L'envoyer à lui-même : l'avertissement d'envoi, et le fichier joint ?
7. Un devis « Non » : se valide-t-il, sans aucun avertissement ?
8. « Faire une nouvelle version », la valider : « Ce devis fait suite au devis n° … » est
   à la bonne place, avec le bon numéro et la bonne date ?
9. « Exemple : 60 lignes » : les onze codes sont-ils inchangés ?
10. Le jour où il a la nouvelle : rangée À LA PLACE de l'ancienne, plus aucun
    avertissement ?

---

## 10. Ce qu'on lui montre AVANT de construire

Quatre choses lui appartiennent ; le reste est tranché ici. Avec des images (la feuille,
la carte, deux pages), pas des phrases de technicien.

1. **Les mots de l'avertissement** : A (avant de valider), B (en haut de « Pour le
   remettre »), et E (à l'envoi, qui ne dit plus de refaire un devis). La ligne « Pour le
   remettre » reste orange tant que l'attestation est finie.
2. **La date sur la page** : le client lira « Attestation valable jusqu'au 01/01/2027 »,
   même sur un devis « Non », et aussi pour une RC professionnelle finie, qui ne bloquera
   plus non plus. L'autre choix, ne rien imprimer, laisserait croire que tout est à jour.
3. **Une attestation SANS date** : Opus continue de la demander (sauf « Non »).
4. **La place de « Ce devis fait suite au devis n° … »** : sous le nom du client, sur une
   ligne, au lieu de « sous son numéro », où elle en prend deux et ajoute parfois une page.

**À lui dire, sans question** : la loi demande de joindre une attestation de cette
assurance, et l'ancienne peut ne pas couvrir un chantier ouvert après sa date — demander
la nouvelle dès maintenant ; entre la mise à jour de la base et son `git pull`, plus
d'aperçu ; et l'ancien devis reste valable jusqu'à sa date : son client aura deux offres.

**Au juriste** (lecture 3) : J-F1 à J-F7, avec J-E3 et J-C5 ; rien ne s'ouvre à un vrai
client avant J-V1.

---

## 11. Le poids et les risques

**Le poids** : +2 875 octets pour le prototype, mesuré dans la même copie que l'original
(textes, règle, page, alerte compris) ; attendu **3 à 6 Ko**, donc **environ 19 à 22 Ko de
marge** sous l'alarme de 8 327 733 (24 781 aujourd'hui). La taille n'est pas additive
(TECHNIQUE-1) : on la mesure à E2 et à E4 ; **sous 15 000, on prévient le propriétaire avant
de continuer**. Ce qui suivra (la signature du client) n'y tiendra pas : sa décision sur le
poids se prépare.

| risque | garde |
|---|---|
| E2 cache un changement de page sous la version montée | l'étape réduite, la preuve par script, deux références au SHA-256 écrit en dur |
| toute validation refusée après la migration (OP033) | K.5 durci, l'essai 55, l'essai réel |
| le propriétaire croit que la ligne orange le bloque encore | le texte dit « aucun point » ; B commence par « Vous pouvez valider ce devis » ; question 2 |
| l'alerte banalisée : lue une fois, plus jamais | trois places seulement, et elle disparaît avec la nouvelle attestation |
| un devis part à un vrai client sans assurance en cours | B dit le délit ; l'envoi prévient ; aucun vrai devis avant J-V1 |
| la migration pendant son essai | le geste 1 du §8 |
| la parité ou un essai à cheval sur minuit | rejouer ; rien d'écrit dans un essai avec une date future |

**Ce qui n'est PAS mesuré** : la règle SQL avec ces cas neufs (la lecture 1 l'a jouée
sur PostgreSQL 16, pas ici) ; la feuille réelle avec le texte A (sa largeur, oui, pas sa
hauteur dans l'application) ; le bloc en haut de « Pour le remettre » ; tout WebKit ;
VoiceOver ; le droit, qu'aucun juriste n'a relu.
