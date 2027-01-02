# 2c-5c — lecture 1 : la base et la parité (02/01/2027)

Deux morceaux, une seule migration : valider un devis dont la seule attestation décennale
JOINTE a une date passée (« Prévenir sans bloquer », 02/01/2027), et la page « Ce devis
fait suite au devis n° … du … » (Q5, 27/12/2026). Rien n'est changé dans le code : ceci
prépare le cahier. La page et l'écran : `lecture-2-ecran.md`. Le droit et les mots :
`lecture-3-droit.md`.

Les mots de preuve : **MESURÉ** (joué le 02/01/2027 sur un PostgreSQL 16 privé, avec le
`schema.sql` du dépôt, md5 `0f87a41d…`, dans des copies jetées ensuite ; ou relevé sur la
vraie base, en lecture seule, par la forme), **LU**, **DÉDUIT**, **PAS VÉRIFIÉ**. Les
numéros de ligne sont ceux de `supabase/schema.sql`, sauf mention.

## 0. En bref

1. **Le changement de la base tient en trois lignes** : au rang 11, une attestation
   jointe à date passée fait taire le point. « Non » n'a jamais rien demandé à la base :
   seule l'application bloquait.
2. **Un piège grave dans la liste des versions.** `valider_devis` prend le PREMIER triplet
   qui a la bonne composition et le bon gabarit. Laisser `{3, 5, 6}` en tête, comme le
   cahier v2 et la lecture 2 l'écrivent, rend l'étape C1 inutilisable : **toute
   validation serait refusée en OP033, « une erreur d'Opus »** (MESURÉ). Il faut le
   retirer.
3. **`valider_devis` n'a pas à changer.** Elle vérifie déjà que le fichier d'une
   attestation finie existe (MESURÉ).
4. **L'alerte ne peut pas être un point rendu par la base** : tout point refuse (OP030).
   C'est un avis du téléphone.
5. **Entre la migration et le `git pull`, l'iPhone ne peut plus ouvrir AUCUN aperçu**,
   donc plus rien valider ; tout le reste marche, et rien ne se perd (MESURÉ). Le
   `git pull` doit donc suivre aussitôt.
6. **La migration ne touche aucune donnée** : trois fonctions et des commentaires,
   environ 40 Ko, aucune barre oblique inverse, aucun mot interdit.
7. **La vraie base est exactement au dépôt** pour les trois fonctions à remplacer.
8. **Deux contrôles deviendraient aveugles sans rougir** : la parité ne joue pas « échue
   et pas de réponse », et l'essai du jour de Paris (21 b) ne distinguerait plus rien.

## 1. (a) Tout ce qui juge une attestation ou une assurance

| où | ce qu'il fait | à changer ? |
|---|---|---|
| 46.2 `emetteur_assurances`, l. 11252-11325 | la table : nature, chemin dans SON dossier, date de fin facultative. Aucune assurance n'est exigée en général | non |
| `tient_l_assurance`, l. 12065 | rogne les textes et le chemin | non |
| `emetteur_incomplet`, l. 12263 | ne lit AUCUNE assurance (refusé par le propriétaire le 18/10) | non |
| `devis.engage_decennale`, l. 13899-13930 | la réponse, vide = « Oui ». Son commentaire de COLONNE dit « sans attestation décennale **valable** : un motif de refus » | **le commentaire devient faux** |
| 49.9, le texte, l. 16207-16234 | « seulement des attestations dont la date est passée » = un motif | **à récrire** |
| **`motifs_refus_remise`, l. 16387-16780** | la lecture, l. 16510-16526 ; le rang 11, l. 16668-16687 | **oui** (§2) |
| `instantane_du_devis`, l. 16840-17040 | recopie TOUTES les assurances, avec leur date et leur chemin (l. 16973-16982), quelle que soit la réponse ; ne juge rien | oui, mais pour « fait suite à » (§4) |
| `rendus_acceptes`, l. 19628 | `[{3, 5, 6}]` | **oui** (§4.2) |
| `empreinte_de_l_apercu`, l. 19649 | md5 de la photo entière et du statut : couvre le jour et les assurances | non |
| `apercu_du_devis`, l. 19924 | rend la photo, la liste des points, le statut, les triplets, l'empreinte | non |
| `valider_devis`, l. 20014-20180 | refuse s'il reste UN point (OP030), puis vérifie les fichiers (OP032) | **non** (§3) |
| `refaire_devis`, l. 21182 | recopie la réponse décennale, ne juge aucune assurance | non |
| `rangement_du_devis`, l. 20833, et sa clé « ancien » | accepté, bâtiment neuf, signature, urgences : rien sur l'attestation | non |
| `ranger_le_document`, `mes_devis_en_liste`, l'export | rien sur une date d'attestation | non |

**Passer minuit est déjà protégé.** Une attestation valable à l'aperçu et finie à minuit :
l'empreinte change avec le jour, la validation est refusée (OP029), et l'aperçu refait
montre l'alerte. L'artisan ne peut pas valider une attestation finie sur un aperçu d'avant
(DÉDUIT de la règle de 2c-3b, mesurée le 18/12 ; pas rejoué).

## 2. Le rang 11, mesuré

### 2.1 Le changement

```sql
v_att_echue boolean := false;
-- la même lecture, une colonne de plus :
  coalesce(bool_or(a.valide_jusquau < v_jour), false)   -- into v_att_echue
-- et la condition :
if v_decennale is not false and v_att_valable is not true
   and (v_dec_sans_date is true or v_att_echue is not true) then
```

Les trois phrases, leurs clés, leurs natures et les rangs ne bougent pas : `CONTRAT_B2`
reste à 22 clés sur 14 rangs, les gabarits de « Pour le remettre » aussi.

### 2.2 Chaque combinaison (MESURÉ, par la vraie fonction)

« — » : aucun point. « Non » ne rend jamais rien, avant comme après : colonne omise.
**AT** = `devis_attestation` (la loi), **DA** = `devis_attestation_date`, **DE** =
`devis_decennale` (les deux par prudence). Les lignes qui changent sont en gras.

| les assurances | aujourd'hui : « Oui » / rien | après : « Oui » / rien |
|---|---|---|
| aucune | AT / DE | AT / DE |
| décennale jointe, en cours | — / — | — / — |
| décennale jointe, finit aujourd'hui | — / — | — / — |
| **jointe, finie hier (SON cas)** | AT / DE | **— / —** |
| **jointe, finie depuis un an** | AT / DE | **— / —** |
| jointe, SANS date | DA / DE | DA / DE |
| NON jointe, en cours | AT / DE | AT / DE |
| NON jointe, finie | AT / DE | AT / DE |
| NON jointe, sans date | AT / DE | AT / DE |
| finie jointe + en cours jointe | — / — | — / — |
| **deux finies, jointes** | AT / DE | **— / —** |
| finie jointe + sans date jointe | DA / DE | DA / DE *(à trancher, §2.3)* |
| **finie jointe + la nouvelle écrite, NON jointe** | AT / DE | **— / —** |
| finie NON jointe + sans date jointe | DA / DE | DA / DE |
| RC pro en cours, seule | AT / DE | AT / DE |
| RC pro finie, seule | AT / DE | AT / DE |
| décennale en cours + RC pro finie | — / — | — / — |
| **décennale finie + RC pro en cours** | AT / DE | **— / —** |

### 2.3 Trois cas que sa phrase ne tranche pas

- **Une attestation jointe SANS date, seule.** Conseil : elle continue de bloquer. Sans
  date, Opus ne peut ni prévenir, ni savoir. La phrase actuelle dit quoi faire.
  **Attention** : si on lui a conseillé d'EFFACER la date pour passer, ce contournement
  bloquera ensuite « Oui » et « rien ». Il faut lui dire de la remettre. Relevé sur la
  vraie base à 14 h 33 : la date est toujours là.
- **Finie + une autre sans date.** Deux formes, mesurées toutes les deux. Celle du §2.1
  garde le point « Écrivez la date » ; l'autre (`and v_att_echue is not true`) laisse
  passer, et c'est la seule ligne du tableau qui change. La première suit sa phrase (« la
  SEULE décennale jointe ») et se règle en un geste ; mais ajouter sa nouvelle attestation
  sans date REBLOQUERAIT un devis qui passait, ce que la lecture 2 relève. Conseil : la
  première, dont la phrase dit déjà quoi faire. À trancher dans le cahier, **pour la base ET
  le miroir**.
- **Aucune limite d'ancienneté** : une attestation finie depuis un an passe aussi. Sa
  décision ne borne pas ; l'alerte doit donc dire la date en toutes lettres.

## 3. La validation, de bout en bout (MESURÉ)

- **Aujourd'hui** : « Oui » ou rien, attestation finie → OP030. **« Non », attestation
  finie → la base VALIDE déjà.** C'est l'application seule qui bloque (le crochet D8).
- **Après** : les trois valident. Le bloc figé porte l'attestation finie, sa date et le
  jour : il garde la preuve que l'attestation était finie le jour de la validation.
- **Les fichiers vérifiés (OP032, l. 20117-20145)** : le logo, CHAQUE attestation de
  CHAQUE assurance (finie, RC pro, et même quand on répond « Non »), les certificats et
  les justificatifs. **Une décennale finie que la page citera est donc vérifiée**, sans
  rien changer.
- Le revers, mesuré aussi : une vieille attestation dont le fichier aurait disparu
  bloquerait tout devis, même à « Non ». C'est presque impossible : aucune règle ne permet
  de retirer ou de remplacer un fichier de `documents` (LU). Conseil : **ne pas toucher
  `valider_devis`**. C'est la fonction la plus sensible, et `verifier-legal` en fige la
  forme entière.
- **Ce que la base ne saura pas** : si l'alerte a été vue. Un appel direct à l'API peut
  valider sans elle — la même limite que les crochets depuis le 15/12 (CONTRE-SEC-1).

## 4. Les versions : la photo en version 4, et la liste des triplets

### 4.1 L'instantané

Deux clés de plus dans le second `jsonb_build_object` du devis : `remplace_numero` et
`remplace_jour`, avec `'version', 4`. 144 chemins rendus par la base deviennent 146, et
`champs-instantane.json` passe de 148 à 150. Pas `remplace_id` : il passe à vide quand
l'ancien devis est supprimé. **Aucune clé de plus pour l'attestation** : sa date y est
déjà (`assurances[].valide_jusquau`), donc la page et l'alerte peuvent la dire.

### 4.2 Le piège du premier triplet (MESURÉ)

`valider_devis` (étape 3) cherche la composition et le gabarit dans la liste et prend le
**premier** trouvé ; elle refuse ensuite si sa version d'instantané n'est pas celle de la
photo. Avec la photo en version 4, les triplets s'écrivant
{instantané, composition, gabarit} :

| la liste | une application en (5, 6), après C1 | en (6, 7), après C2 |
|---|---|---|
| {3,5,6}, {4,5,6}, {4,6,7} | **refusée, OP033** | validée |
| {4,5,6}, {4,6,7}, {3,5,6} | validée | validée |
| **{4,5,6}, {4,6,7}** (conseillée) | validée | validée |
| {4,6,7} seul | refusée, OP028 | validée |

**Conseil : retirer {3, 5, 6}.** Il ne peut plus servir — la base ne fabrique plus de photo
en version 3 —, et 0 devis validé existe sur la vraie base. Un devis déjà validé ne relit
pas cette liste (LU). Le gabarit 7 vient de la lecture 2 : la ligne sous le numéro change
le code du gabarit, et le cahier v2 écrivait encore {4, 6, 6}.

La migration porte donc **les deux triplets d'un coup** : C1 et C2 s'appuient sur elle
sans qu'il y ait une seconde migration. Si l'on fait trois commits, tous les triplets se
décident AVANT.

## 5. (b) Ce qui rougira

Joué dans deux copies où seul le SQL avait changé (MESURÉ).

### 5.1 Morceau 1 seul

- `npm run verifier` : **2 contrôles sur 60** — `verifier-devis` (la forme entière de
  `motifs_refus_remise`, l. 10391) et `verifier-emetteur` (« réduite à deux booléens »).
- `npm run essais-sql` : **2 entrées sur 54** — `49-remise` (3 valeurs : deux au cas 21, une
  au cas 21 b) et `parite-cas-remise`, où le générateur s'arrête de lui-même : plus aucun
  cas ne fait sortir les rangs 10 et 11 ensemble.
- `cas-remise.json` : 2 cas sur 237 — le 111 perd son point ; le 121 (signature + finie)
  doit passer à « aucune assurance » pour garder son rôle. Le miroir d'aujourd'hui a alors
  1 écart, le 111.

### 5.2 Les deux morceaux

- `npm run verifier` : **3 sur 60** — les deux mêmes, et `verifier-apercu` (J.5 deux fois,
  K.5). `verifier-devis` refuse aussi la forme d'`instantane_du_devis`.
- `npm run essais-sql` : **6 sur 54** — `49-remise`, `49-instantane` (la version, 144 → 146,
  deux clés en trop), `55` (la liste des triplets, la version), `58` (la liste fermée des
  fonctions qui nomment les colonnes `remplace_…` : `instantane_du_devis` s'y ajoute), et
  deux parités, `cas-remise` et `cas-validation`. La troisième, `cas-instantane`, était
  déjà régénérée dans la copie ; sans cela, elle rougirait.
- `cas-validation.json` : 23 cas sur 208 changent, **seulement la liste des triplets lue
  dans la base** ; aucune issue ne change.
- `cas-instantane.json` : 36 cas, trois clés chacun (la version et les deux nouvelles).
- Les 12 procédures à deux sessions et les essais 50 à 57 (sauf 55) : verts. Ces essais et
  la parité valident en (5, 6), une soixantaine d'appels : **avec {3, 5, 6} en tête, ils
  tomberaient en OP033.**

À C2, le numéro de composition et de gabarit écrit dans les essais 55 à 58, dans
`jouer-essais-sql.mjs` (l. 1257) et `generer-cas-validation.mjs` (l. 302) peut rester
(5, 6) tant que {4, 5, 6} est dans la liste (MESURÉ).

### 5.3 Ce qui ne rougira PAS, et qu'il faut fermer

1. **La parité ne joue pas la moitié de sa phrase.** `cas-remise.json` n'a aucun cas
   « finie, pas de réponse », « finie, « Non » », « deux finies », ni « finie jointe + la
   nouvelle non jointe ». À ajouter À LA FIN, pour garder les numéros, avec une garde de
   couverture dans le générateur (l. 1192).
2. **L'essai 21 b (le jour de Paris) deviendrait aveugle** : finie ou en cours donnent
   désormais le même silence. Il rougit une fois, et refigé il ne garderait plus rien. À
   récrire avec une attestation SANS date à côté : en cours + sans date → rien ; finie hier
   + sans date → `devis_attestation_date`. Éprouvé : juste sur la bonne fonction, rouge dès
   qu'on remplace le jour de Paris par `current_date`. (Avec l'autre forme du §2.3, le rang
   11 ne lirait plus le jour du tout, et seul le rang 14 le garderait.)
3. **Aucun cas de `cas-instantane.json` n'est une nouvelle version** : les deux clés y sont
   toujours vides. Il en faut un qui les remplit, sinon une base qui les oublierait
   passerait.
4. **Aucun contrôle ne refuse une liste de triplets mal ordonnée.** K.5 exige seulement
   que le triplet de l'application y soit. À ajouter : pour chaque paire (composition,
   gabarit), un seul triplet, à la version d'instantané du fichier.
5. **L'essai 55 n'a aucune validation avec une attestation finie** : il en faut trois
   (« Oui », rien, « Non »), une avec son fichier absent (OP032), et la date relue dans le
   bloc figé.

## 6. (c) La migration

### 6.1 Ce qu'elle porte

Dans l'ordre, chaque morceau PRIS dans `schema.sql` par le constructeur de 2c-5b
(`migration-2c-5b/construire.py`, son « avant » étant le fichier d'aujourd'hui) :

1. `set local lock_timeout = '5s'` ;
2. `create or replace` de `motifs_refus_remise` (23 Ko), `instantane_du_devis` (11 Ko),
   `rendus_acceptes` ;
3. leurs `revoke` et `grant`, rejoués, et leurs commentaires (« version 4 »…) ;
4. `comment on column public.devis.engage_decennale`, corrigé ;
5. le balayage de la section 43, par convention.

Aucune table, colonne, contrainte, politique ni donnée ; aucun rattrapage ; l'export,
`valider_devis` et `apercu_du_devis` inchangés ; aucun code d'erreur neuf (OP037 reste
libre). Environ 40 Ko, sous le plus gros envoi déjà passé (60 145 octets).

### 6.2 Les pièges du connecteur

- **Aucun ordre ni aucune ligne ne commence par `drop`, `delete` ou `truncate`** (MESURÉ,
  mots cherchés dans les trois corps : aucun). Les trois signatures ne changent pas.
- **Aucune barre oblique inverse** dans les trois corps (MESURÉ) : le texte envoyé sera le
  texte reçu, un seul fichier à garder par son md5, contrairement à la migration 2 de
  2c-3b-3.
- **Les verrous** (MESURÉ sur PostgreSQL 16) : remplacer une fonction n'en prend aucun sur
  les tables ; le commentaire de colonne prend un verrou léger sur `devis`, qui ne gêne ni
  la lecture ni l'écriture. Opus fermé quand même sur les deux iPhone, pour les relevés.
- La garde md5 protège le transport, pas la construction : le relevé d'après ne se saute
  pas.

### 6.3 L'iPhone qui n'a pas fait `git pull` (MESURÉ)

Les vraies fonctions de l'application d'aujourd'hui, nourries de ce que rendent les bases :

| | base d'aujourd'hui | morceau 1 seul (version 3) | les deux morceaux (version 4) |
|---|---|---|---|
| « Pour le remettre », attestation finie | un point | le point disparaît | le point disparaît |
| l'aperçu | s'ouvre | s'ouvre | **refusé pour TOUS les devis** |
| valider, attestation finie | refusé | refusé (le crochet D8) | impossible |
| valider un devis sans ce problème | oui | oui | **impossible** |

La phrase qu'il lirait : « [lecture du devis] La base d’Opus est plus récente que cette
version de l’application : mettez Opus à jour pour voir l’aperçu. » Elle est vraie, et elle
dit le bon geste. La saisie, « Mes devis », la fiche, rouvrir, envoyer, noter une réponse,
faire une nouvelle version ne lisent pas la photo de la base : ils ne changent pas (LU).
Un essai sur l'iPhone ne doit donc **jamais** être à cheval sur la migration.

L'ordre inverse (le `git pull` d'abord) serait pire : l'application demanderait la version
4 à une base en version 3, et proposerait de valider ce que la base refuse encore.

*Écarté :* garder « version 3 » avec les deux clés en trop. L'ancienne application
continuerait de marcher (MESURÉ), mais une forme qui change sans monter sa version est
exactement ce que les contrôles interdisent depuis 2c-3a.

### 6.4 Les deux règles de livraison

- Les triplets nouveaux sont dans la migration, appliquée AVANT le `git pull`.
- **Compter les devis « à ranger »** juste avant : 0 le 02/01/2027 à 14 h 33 (et 0 devis
  validé). À recompter le jour même, et le nombre se dit dans le message du commit C2.

## 7. (d) La vraie base contre le dépôt (relevé du 02/01/2027, 14 h 33, lecture seule)

PostgreSQL 17, 144 fonctions (143 dans une base neuve, l'écart connu :
`admin_basculer_metier`). Dernière migration : `lot_2c_5b_nouvelle_version`,
`20270102125648`. Dix-neuf fonctions comparées (corps, droits, commentaires) :

| fonction | md5 du corps, vraie base = dépôt |
|---|---|
| `motifs_refus_remise` | `dfb2f516a9263503d3d52db5ff81a23f` |
| `instantane_du_devis` | `fdd98dd8fbba427316cbf12b43598d08` |
| `rendus_acceptes` | `430688bcc3ea3319a81945efaefb02f5` |
| `valider_devis` (pas touchée) | `017eded7416c06e058c2021acee33abb` |
| `apercu_du_devis`, `empreinte_de_l_apercu`, `refaire_devis`, `rangement_du_devis`, `tient_la_version_du_devis` (pas touchées) | identiques (`ce435d7a…`, `d78f3989…`, `aaeffea9…`, `336840ad…`, `405b931e…`) |

Deux écarts, connus et sans rapport : `tient_l_assurance` (les commentaires du corps
retirés à l'époque, le reste identique) et `tient_le_devis` (`d980c2a5…`, le transport des
caractères, décrit en 2c-3b-3). **Rien à rattraper avant cette migration.**

Par la forme : 4 devis, tous des brouillons (un « Oui », un « Non », deux sans réponse),
aucun bloc figé, aucune nouvelle version ; une seule assurance, une décennale jointe, à
date passée, son fichier présent. Son cas est donc bien la ligne « jointe, finie » du §2.2.

## 8. À décider dans le cahier

1. **{3, 5, 6} sort de la liste** — conseillé, et à dire contre le cahier v2 et la
   lecture 2, qui le gardent.
2. « Finie + sans date » : bloque, ou passe (§2.3). Une seule forme, des deux côtés.
3. « Sans date » seule : continue de bloquer — conseillé, à lui confirmer, avec le rappel
   de ne pas laisser la date effacée.
4. L'alerte est un avis du téléphone, jamais un point de la base, et `valider_devis` ne
   change pas.
5. Les cinq trous du §5.3 se ferment dans le même commit que le SQL.

## 9. Ce qui n'a pas été vérifié

- Les verrous et les trois fonctions sur PostgreSQL 17 (joués sur la 16).
- La migration elle-même : ni construite, ni simulée sur une imitation ; ses tailles sont
  celles des corps mesurés dans une copie.
- Le gabarit 7 et la composition 6 n'existent pas encore : les triplets ont été éprouvés
  par leurs numéros, pas avec une vraie page.
- L'aperçu de l'application d'aujourd'hui face à la version 4 a été joué sous `node`, pas
  sur l'iPhone.
- Une date « infinie » écrite par un client modifié : la base et l'écran ne la lisent pas
  pareil (déjà noté en 2b-6, mineur).
