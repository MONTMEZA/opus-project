# 2c-5b — préparation 3 : les contrôles, les textes légaux, les parités, le poids, l'essai sur la vraie base

Écrit le 29/12/2026, avant la construction de 2c-5b (« Faire une nouvelle
version »). Ce fichier ne construit rien : aucun fichier de `src/`,
`scripts/` ou `supabase/` n'a changé dans le dépôt. Le cahier relu :
`../6-cahier-v2.md` (§6 à §9.2, §10.2, §11) ; les réponses :
`../8-reponses.md` ; l'état d'aujourd'hui : le dépôt à `bef30c6` (2c-5a
construite, corrigée, migrée le 28/12).

**Comment lire** : MESURÉ (joué ici, la commande est dite), LU
(`fichier:ligne` d'aujourd'hui), DÉDUIT.

**La méthode** : au lieu de deviner quels contrôles rougiront, un PROTOTYPE
de la base de 2c-5b a été posé dans un `git clone` sous `/dev/shm` (les trois
colonnes, la contrainte, l'index, le droit, le déclencheur
`tient_la_version_du_devis`, `refaire_devis`, `rangement_du_devis` et la
liste avec leurs jointures), puis les 60 contrôles et les 51 essais y ont
tourné (§1). Ensuite, sur le même clone, un prototype du TÉLÉPHONE et des
TEXTES (les phrases de `legal.js`, quinze textes du cahier §5.6, les six
phrases d'OP036, `rowToDevis`), et les contrôles rejoués (§2). Ce sont des
prototypes de mesure, pas la construction.

## 1. Ce qui rougit dès que la BASE de 2c-5b est posée (MESURÉ)

`node scripts/verifier.mjs` : **2 contrôles rouges sur 60**
(`verifier-devis`, 17 vérifications ; `verifier-legal`, 2). Attention :
`verifier.mjs` ne montre que les six premiers « ✘ » d'un contrôle ; il faut
lancer `node scripts/verifier-devis.mjs` seul pour les voir tous.
`npm run essais-sql` : **3 entrées rouges sur 51**.

Les lignes citées sont celles d'aujourd'hui, dans `scripts/verifier-devis.mjs`
quand rien d'autre n'est dit.

| ce qui rougit | dans le cahier §7.3 ? | à faire, EN LE DISANT dans le commit |
|---|---|---|
| « exactement ses 52 colonnes » (`FERMEE`, l. 3576) | oui | + `remplace_id uuid`, `remplace_numero text`, `remplace_jour date` : 55 |
| les `add column` permis (`AJOUTS_PERMIS`, l. 3568) et chaque `alter table` (l. 3736, « trente-cinq colonnes ») | oui (« 12 bis ») | une liste `AJOUTS_2C5B` de trois, et les deux libellés |
| **46 contraintes → 47, 30 sur les devis → 31** (l. 3753, l. 4132) | **NON** | `devis_remplace_check` dans la liste attendue, dans la forme entière (l. 4208), et les comptes |
| « chacune a sa phrase dans `MESSAGES_CONTRAINTE` » (l. 4243), « trente noms » et « les trente de `devis` » (`CONTRAINTES_DEVIS`, `devis.js:239` ; l. 4262, l. 4268) | **NON** | une phrase dans `erreurs.js`, le nom dans `CONTRAINTES_DEVIS`, les comptes |
| `phraseEchecDuDevis` : « les vingt-cinq que l'application peut violer » (l. 7534-7540) | **NON** | `devis_remplace_check` dans `parLaBase` (seule la base pose les deux copies ; `remplace_id` seul ne viole rien) |
| qui ÉCRIT les tables du devis (12 ter, l. 3829) | oui | `refaire_devis`, ses DEUX `insert` comparés ENTIERS |
| « six `grant` exacts » (l. 4783 ; `DROITS_DE_COLONNE`, l. 3422) | oui | `remplace_id` dans `insert devis` SEULEMENT |
| la liste fermée des `grant` / `revoke` (l. 5083 ; `DROITS_DU_DEVIS`, l. 5041) | oui | suit `DROITS_DE_COLONNE`, plus le `revoke` et le `grant` de `refaire_devis` |
| les déclencheurs de `devis` : « EXACTEMENT les cinq de la section 49 et les trois du figeage » (l. 4997) | **NON** | + `trg_tient_la_version_du_devis` |
| les fonctions qui nomment les tables du devis (`FERMEE`, l. 5182) | oui | + `refaire_devis`, `tient_la_version_du_devis` |
| la forme de `mes_devis_en_liste` (l. 6224) | oui | recopiée |
| 2c-5a.t (`FORMES_57`, l. 26147) : `rangement_du_devis` | **NON** (née du banc de 2c-5a) | recopiée ; et y ajouter les deux fonctions neuves (§5) |
| « chacune des 79 colonnes a un ÉCRIVAIN », puis un LECTEUR (l. 7268-7350) | **NON** | 82 ; `remplace_id` écrit par `refaire_devis`, les deux copies par le déclencheur ; lecteur : `rowToDevis` |
| `rowToDevis` lit CHAQUE colonne de `devis` (l. 8632, l. 8730) | **NON** | trois champs de plus dans `rowToDevis` — avec trois conséquences, §3.2 |
| OP027 « levé CINQ fois » (l. 10617) | **NON** | SIX (+ `refaire_devis`) |
| `verifier-legal` l. 1117 : la liste fermée des fonctions qui lisent les tables du devis | oui | + `refaire_devis`, `tient_la_version_du_devis`, avec leur raison (`LISTES`, vers l. 940) |
| `verifier-legal` l. 3261 : « Ce que nous collectons » nomme chaque colonne de `devis` | oui | voir §2 |
| essai 49 : 55 colonnes, 47 contraintes, la liste 27 a, les déclencheurs exacts | **NON** (le cahier ne cite que l'essai 49-refaire) | l'attendu ÉCRIT dans l'essai change (`check_attendu_46`, la liste 27 a, celle des déclencheurs), PUIS `--figer` |
| essai 49-conditions : `droits_sans_ecart` (le catalogue des droits de colonne) | **NON** | + `remplace_id ins=t upd=f` dans sa liste, puis `--figer` |
| **`parite-cas-instantane`** | **NON** : le cahier la croit intacte jusqu'à 2c-5c | `cas-instantane.json` range `to_jsonb` de la ligne `devis` : trois clés vides de plus dans chacun des 36 cas. Régénérer (MESURÉ : 0 autre écart) |

**Restent VERTS sur le prototype de la base (MESURÉ)** : les essais 55, 56,
57, 51d, suppression-compte, les dix procédures, `parite-cas-remise` (237),
`parite-cas-validation` (115), `verifier-apercu`, `verifier-lectures`,
`verifier-portes`. Donc : l'export ne change pas (54 clés ; les trois colonnes
sortent par `devis_emis`), aucune fonction `security definer` ne naît, et la
règle des déclencheurs fermés à tous est tenue par le balayage de la section
43. **`FIGES`** (`verifier-atelier`) : `{38, 10, 3}` aujourd'hui (51 entrées) ;
`{39, 11, 3}` (53) d'après le cahier, `{39, 12, 3}` (54) avec la seconde
procédure que demande la préparation 1.

> **Deux rouges de plus avec le SQL de la préparation 1, qui fait foi.** Son
> `refaire_devis` verrouille d'abord la fiche de l'entreprise : il NOMME donc
> `professional_profiles`. Rougissent alors aussi **`verifier-lectures`** (« les
> fonctions `security invoker` qui nomment `users` ou une fiche pro sont
> EXACTEMENT les 9 de la liste fermée » : MESURÉ, il en faut 10) et l'essai
> **51d** (L1 bis, la même liste, MESURÉ par la préparation 1). Ni l'un ni
> l'autre n'est dans le cahier. `refaire_devis` ne lit de la fiche que son
> identifiant, une colonne ouverte : c'est la raison à écrire dans la liste.

## 2. Ce qui rougit quand les TEXTES et le TÉLÉPHONE suivent (MESURÉ)

### 2.1 La place EXACTE de la phrase approuvée le 29/12

`src/data/legal.js`, la CGU « Vos devis » (`texte`, l. 1806-1821). La phrase
entre juste après la ligne 1815 (« … Opus ne garde aucun devis au-delà de
votre compte. ») et juste avant la ligne 1816 (« Avec « Envoyer à votre
client », c’est vous qui transmettez… »), qui reste la DERNIÈRE. Mot pour mot
(`../8-reponses.md`, « Les deux réponses du 29/12/2026 ») :

> « Faire une nouvelle version » prépare un nouveau brouillon à partir d’un
> devis validé : il prend un nouveau numéro quand vous le validez, et l’ancien
> devis ne change pas ; tant qu’il est valable, votre client, s’il l’a déjà,
> peut encore l’accepter.

Relue contre ce que la base fera (DÉDUIT du prototype) : vraie, morceau par
morceau. `refaire_devis` ne fait qu'insérer (l'ancien n'est jamais écrit, et
`fige_le_devis` le refuserait) ; le numéro vient de `valider_devis`. Un seul
cas n'est pas dit : un devis noté accepté n'a pas de nouvelle version
(OP036 `accepte`). La phrase ne le promet pas non plus : rien à changer.

**Deux copies d'un même fait, à tenir ensemble** : le nom du bouton cité par
la CGU et la clé `faireVersion` (« Faire une nouvelle version »). Aucun
contrôle ne les compare aujourd'hui pour « Envoyer à votre client » ni pour
celle-ci : à ajouter (une ligne : `cgu.includes('« ' + TR.faireVersion + ' »')`).

### 2.2 Les autres phrases de §6.1

| où (`legal.js` d'aujourd'hui) | faut-il changer ? | pourquoi |
|---|---|---|
| « Ce que nous collectons », la fin de la phrase des devis, l. 2329-2330 | **OUI** | les deux copies (`remplace_numero`, `remplace_jour`) sont des données de plus : « …et la date à laquelle Opus a enregistré votre note**, et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite**. » — avant le point, la phrase reste UNE |
| « Combien de temps », l. 2943 (« Une réponse que vous notez suit son devis. ») | non, mais c'est un choix à dire | les deux copies vivent dans la NOUVELLE version et partent avec elle. Quand l'ancien est supprimé, son numéro et sa date restent donc sur la nouvelle version. Ce n'est contraire à aucune phrase (le numéro n'est pas « redonné »), et aucun nom de client n'est copié. L'écran le dit (`versionDeSupprime`) |
| « Pourquoi, et sur quelle base » | non | préparer un devis est déjà « exécution du contrat » |
| « Bloquer quelqu’un » | non | elle dit déjà qu'un artisan « ne peut plus … y rattacher un nouveau devis » : c'est OP036 `blocage` |
| « Une décision automatique, et comment la faire revoir », l. 2623 | non | OP036 `ancien_accepte` suit une note que l'artisan retire lui-même ; ce n'est pas une décision d'Opus sur une personne. Le bloc d'historique le dit (« aucune décision automatique »), comme celui de 2c-5a |
| « Les clients que vous enregistrez », les deux branches | non | aucune donnée nouvelle sur le client |
| `CE_QUI_RESTE_D_UN_CLIENT` | non | relue : « seule la suppression du devis … les efface » parle du nom, du SIRET et de l'adresse, que la nouvelle version ne copie pas de l'ANCIEN bloc figé : elle a son propre lien vers la fiche |

### 2.3 `VERSION` et son historique

`VERSION` vaut `'2026-12-27'` (`legal.js:34`). 2c-5b la monte **à la date du
commit des textes**, jamais au-delà du lendemain, jamais `'2026-12-27'` ni
`'2026-12-28'` si cette date n'est pas celle du commit. Le bloc nouveau suit
immédiatement `VERSION`, et finit par `/* VERSION PRÉCÉDENTE : '2026-12-27'. */`
juste avant le bloc de 2c-5a, qui ne change pas d'un caractère. Il doit
nommer (sur le modèle des 23 fragments de 2c-5a) : « UNE NOUVELLE VERSION D'UN
DEVIS (étape 2c-5b », « section 58 », `remplace_id`, `remplace_numero`,
`remplace_jour`, « UNE DONNÉE NOUVELLE », « « VOS DEVIS » », « approuvée le
29/12, mot pour mot », « JUSTE AVANT », « aucune décision automatique », « RIEN
D'AUTRE », « LA MÊME LIMITE » (exigée par une vérification à part, l. 3427 et
suivantes : MESURÉ, elle rougit sans), « 2019/1150 », « ré-accepter ».

### 2.4 `verifier-legal` : douze vérifications rouges, et ce qu'elles deviennent (MESURÉ)

Prototype : la phrase de la CGU, celle de la collecte, `VERSION`, quinze
textes de plus dans `TEXTES_DE_LA_REPONSE`.

| vérification (ligne d'aujourd'hui) | ce qui change, EN LE DISANT |
|---|---|
| la liste fermée des fonctions qui lisent les tables du devis (l. 1117) | §1 |
| « LA MÊME LIMITE » dans le bloc de la version en cours | le bloc nouveau la dit |
| l'empreinte de « Ce que nous collectons » (l. 2726, `cda3cc72…`) | la nouvelle empreinte, après relecture de la section ENTIÈRE |
| chaque colonne de `devis` nommée (`NOMMEES_DEVIS`, l. 3261 ; `TECHNIQUES_DEVIS`, l. 3339) | `remplace_numero` et `remplace_jour` nommées par « le numéro et la date du devis auquel elle fait suite » ; `remplace_id` : technique, « le lien vers ce devis, déjà nommé par son numéro » |
| `PHRASE_DEVIS` entière (l. 4010), et « elle reste UNE phrase » (l. 4025, qui finit par `endsWith`) | la fin nouvelle, aux deux endroits |
| la CGU « Vos devis » mot pour mot (l. 4640) | la phrase nouvelle à sa place, et le libellé (« l'avant-dernière le 29/12 ») |
| §E.2 « collecte (2) » (l. 4670) | l'adjacence « votre note**, et, pour une nouvelle version…** Quand vous validez… » |
| §8.2 « CGU « Vos devis » » (l. 4971) | la phrase de 2c-4 suit désormais « peut encore l’accepter. » |
| N24 (2c-5a) (l. 5302-5315) | ce bloc ne suit plus `VERSION` : l'ancre devient `/* VERSION PRÉCÉDENTE : '2026-12-27'. */`, la date `27/12/2026` écrite en dur (exactement ce que 2c-5a a fait à celui de 2c-4, l. 4914-4925) ; S64 (2c-5a) garde sa borne |
| §6.1-6.2 `PHRASES_2C5` (l. 5353 et suivantes) | « CGU » : l'APRÈS de la phrase de 2c-5a devient « « Faire une nouvelle version » prépare… » ; « collecte » : sa phrase ne finit plus par « note. » mais par « note, » |
| « la phrase du 22/12 FINIT… et celle de 2c-5a est l'avant-dernière » (l. 5389) | l'avant-dernière est celle de 2c-5b, celle de 2c-5a l'antépénultième |
| « les 57 clés » (l. 5461-5477) et « 86 + 4 + 6 » (l. 5488) | les clés nouvelles, le compte, et les phrases d'OP036 dans `TEXTES_2C5` |

À AJOUTER, une section « Étape 2c-5b » sur le modèle de 2c-5a : S64 et N24
(2c-5b) ; la phrase de la CGU égale à la citation du 29/12 de
`8-reponses.md` (le contrôle de 2c-5a lit son titre « ## La phrase approuvée
mot pour mot (2c-5a) » et s'arrête à « (Apostrophes » : le nouveau doit
découper sous « ## Les deux réponses du 29/12/2026 (2c-5b) » ; **ces deux
titres ne se renomment plus**) ; le nom du bouton (§2.1).

**La règle de vocabulaire de 2c-5, jouée sur les textes nouveaux (MESURÉ)** :
la VRAIE règle, extraite de `verifier-legal.mjs`, sur les quinze textes du
cahier §5.6, les six phrases d'OP036, la phrase de la CGU, celle de la
collecte et les trois mentions de carte (27 textes) : **aucun passage refusé**.
Le seul passage attrapé, « si votre client l’a accepté, c’est un contrat »
(OP036 `accepte`), est couvert par une phrase déjà permise. `PERMISES_2C5` ne
gagne donc RIEN — et surtout pas une phrase « au cas où », qui serait un
fantôme et rougirait. Les textes que l'angle 2 propose de récrire
(`urgencesRetirees`, `versionCorps` en trois formes) devront repasser par
elle : la commande est au §6.

### 2.5 `verifier-devis` : cinq vérifications de plus (MESURÉ)

| vérification (ligne) | ce qui change |
|---|---|
| 2c-5a.a : `TEXTES_DE_LA_REPONSE` mot pour mot (l. 25419) | les textes nouveaux en toutes lettres |
| 2c-5a.c et la liste des refus définitifs (l. 25461, l. 10652) | **les deux exigent aujourd'hui qu'OP036 soit réessayable** ; il devient DÉFINITIF : le `35` de `estUnRefusDefinitif` (`erreurs.js:679`) devient `35\|36`, OP036 passe dans `definitifs2c3b`, et OP037 reste le premier code non décidé |
| « …et ils COUVRENT la règle » (`cas-remise.json`) | la forme du miroir a trois clés de plus : §3.2 |
| `rowToDevis` faite tourner (l. 8632) | la ligne d'exemple et l'attendu gagnent trois champs |
| « les trente contraintes du devis… DÉFINITIF » (l. 8776) | trente et une |

Et OP036 doit avoir SA vérification, jumelle de 2c-5a.c : les phrases levées
par `schema.sql` (section 58) égales, octet pour octet et dans les deux sens,
à une constante d'`erreurs.js`. **Attention au motif de lecture** : celui de
2c-5a.c attend `raise exception '…' [, args] using errcode = 'OP035', detail =
'…'` ; `ancien_accepte` a DEUX arguments sur leur ligne. MESURÉ : le même
motif, avec OP036, les lit toutes — sept levées dans mon prototype (`non_valide`
y était levé deux fois), SIX dans celui de la préparation 1, qui fait foi : une
par détail. Le contrôle compare des ENSEMBLES de couples (détail, phrase), exige
le nombre de levées, et dit dans quelle fonction est chacune (trois dans
`tient_la_version_du_devis`, trois dans `refaire_devis`).

## 3. Les parités, les essais, la démonstration

### 3.1 `parite-cas-instantane` : à régénérer AVEC la migration B

Voir §1. `cas-instantane.json` change dans le même commit que `schema.sql`,
sinon GitHub rougit (`essais-sql`). Et `verifier-apercu` J.1 exige que chaque
colonne neuve y vaille sa valeur vide : son registre
`AJOUTS_VIDES_DES_LECTURES_INSTANTANE` (`verifier-apercu.mjs:477`) gagne
`remplace_id`, `remplace_numero`, `remplace_jour`, et son compte `=== 4`
(l. 12960) devient 7, libellé compris. MESURÉ : fait sur le clone, tout
`verifier-apercu` passe, sauf ce compte.

### 3.2 `parite-cas-remise` : elle rougira aussi, et le cahier ne le dit pas

`cas-remise.json` range la sortie de `rowToDevis`. Verte tant que seule la
base change (§1), elle rougit dès que `rowToDevis` lit les trois colonnes —
or `verifier-devis` l'exige (§1). MESURÉ sur le clone :

1. `node scripts/generer-cas-remise.mjs --verifier` : « ne correspond plus » ;
2. régénéré : 237 cas, **0 écart** hors des trois clés (`remplaceId`,
   `remplaceNumero`, `remplaceJour`, toutes vides) ;
3. et alors `verifier-apercu` B.15 rougit : « les DONNÉES d'un cas ancien ont
   changé », pour les 237 cas ;
4. la parade prévue par le contrôle lui-même : les trois clés dans
   `AJOUTS_VIDES_DES_CAS_REMISE` (`verifier-apercu.mjs:467`). MESURÉ : B.15
   redevient verte, SANS `--figer`, et sans toucher aux références des pages.

**Jamais `--figer`, jamais supprimer une référence** pour sortir de ce rouge :
2c-5b ne change aucune page, et c'est cette vérification qui le prouve.

### 3.3 `parite-cas-validation` : quarante gestes de plus, joués (MESURÉ)

Prototype joué sur le clone, par les VRAIES fonctions de la base : **115 → 155
gestes**, tous rendus comme attendu, `--verifier` vert, 3,4 s au lieu de 2,7 s.
Rejoué ensuite avec le SQL EXACT de la préparation 1 (§2.2, copié depuis son
fichier) : les mêmes 155 gestes, et ses deux corrections s'y voient — `statut`
dans la réponse (`remis` pour une version déjà validée), et les trois faits « non
repris » rendus aussi au second appel (E1).

**Ce que les quarante gestes jouent** (à reprendre, dans cet ordre) :

1. les refus sans rien laisser : un brouillon (`non_valide`), un devis inventé et
   celui d'un autre (OP027 ×2, la même phrase), un devis noté accepté (`accepte`) ;
2. **la première version** : `existante: false` ; le rangement de l'ancienne
   (« version en brouillon », sans numéro ni jour) et celui de la nouvelle (`fait
   suite à`, l'ancienne existe) ; un second appel avec un AUTRE identifiant : la
   même version, `existante: true` ; la liste ;
3. la version validée : rang suivant ; l'ancienne dit son numéro ; un troisième
   appel rend la version VALIDÉE ; une version de la version (la chaîne) ;
4. l'ancienne supprimée : `existe: false`, le numéro et la date gardés ;
5. **BASE-2** : version préparée, l'ancienne notée acceptée, validation →
   `ancien_accepte` ; note retirée → la validation passe, au rang suivant, sans
   trou ;
6. **les cases** : une ancienne « en attente » le reste avec une version plus
   récente validée (DROIT-3) ; une ancienne « à modifier » le reste tant que la
   version est un brouillon, puis va « sans suite » quand sa validité est finie
   ET sa version validée ;
7. **le blocage** (`blocage`) sur un devis lié à la demande d'une personne
   bloquée ;
8. **le contenu** : cinq lignes d'`ordre` égal, deux urgentes, une offerte, un
   bâtiment neuf, « À la signature », une réduction : la copie dans l'ordre de la
   page (1 000 à 5 000), les trois remises à zéro et ce que la base en dit, le
   total égal ;
9. la première écriture du téléphone dans la copie : acceptée (aucun OP015).

`lien_autre` et `demande_pleine` ne se jouent pas simplement ici (il faut un lien
devenu faux, ou vingt devis) : ils restent à l'essai SQL, et le générateur doit le
DIRE (une garde de couverture écrite « les six détails, sauf ces deux-là, tenus par
l'essai 58 »).

**Ce qui doit changer dans le générateur ET dans son rejeu** :

| où | pourquoi |
|---|---|
| `rangementRelatif` (`generer-cas-validation.mjs:694`) et `rangementRelatifV` (`verifier-devis.mjs:18230`) | ils passent `version_plus_recente` et `fait_suite_a` TELS QUELS : un vrai identifiant, un vrai numéro, une vraie date. La garde d'écriture du générateur les refuse (MESURÉ). Les réduire : identifiant symbolique, `DEV-AAAA-nnnn`, jour relatif |
| la garde « les rangs 1, 2, 3, 4, 5 » (l. 843) et son jumeau (`verifier-devis.mjs:18390`) | sept rangs |
| les comptes de `supprimer` (`verifier-devis.mjs`, vers l. 18395) | une suppression de plus |
| `jouerV` | `refaire`, `contenu`, la première écriture |
| la garde de couverture | chaque détail d'OP036 joué ; `existante` avec un AUTRE identifiant ; `existante` sur une version validée ; `existe: false` ; `ancien_accepte` PUIS le succès ; « à modifier » → « sans suite » ; « en attente » inchangée |

**La leçon N-S30 du banc de 2c-5a** (la parité ne contenait aucun devis « à
ranger » qui porte une réponse, donc le jumeau pouvait diverger sans être vu) se
ferme ici d'avance : la parité doit porter chaque COUPLE (case de l'ancienne ×
état de la version), pas seulement chaque fonction. Les quarante gestes couvrent
« à ranger », « en attente », « à modifier » et « sans suite » ; **manquent le
rangement d'un ancien « refusé » et celui d'un ancien « accepté » qui ont une
version** : deux gestes de plus à écrire. La liste complète est à l'annexe.

`verifier-juge-sql` fige trois morceaux de ce générateur (`numeroDeLaBase`,
`anneeDeParisEnSql`, son bloc `if (VERIFIER)`, l. 522-534) : ne pas y toucher.
Puis `node scripts/jouer-essais-sql.mjs --figer parite-cas-validation`, et relire
le diff de l'oracle (le nombre de cas seulement).

### 3.4 L'essai neuf, les procédures, `FIGES`

La préparation 1 (§6) le détaille, avec ses comptes mesurés ; ce que les
CONTRÔLES en exigent :

- le nom : la fonction vit en section 58, donc `essais-section-58.sql` (le cahier
  dit `49-refaire`). **Un seul nom, à prendre avant d'écrire** : l'essai, son
  oracle, la liste fermée de `jouer-essais-sql.mjs`, et les phrases des contrôles
  qui le citent ;
- `verifier-atelier` (`FIGES`, vers l. 522) : `{ 38, 10, 3 }` devient `{ 39, 11, 3 }`,
  ou `{ 39, 12, 3 }` avec la seconde procédure que propose la préparation 1 ;
- `verifier-juge-sql` fige ENTIÈRE `jouerProcedure` (l. 696-921) et les dix noms
  de `NOMS_DES_PROCEDURES` (l. 932-947) : une procédure de plus y change les deux,
  EN LE DISANT ;
- l'essai garde ses comptes ANNONCÉS dans son en-tête (les refus attendus) : une
  garde coupée se voit au compte, pas seulement à un `f` (la leçon du lot 2a).

### 3.5 Le passage à 2027 : trois jours après cette préparation

C'est le piège le plus proche. MESURÉ sur le HEAD propre, l'horloge avancée par
`faketime` : les **60 contrôles restent verts** au 02/01/2027 et au 20/01/2027
(code 0), et les **51 entrées d'`essais-sql`** au 02/01/2027 (code 0). Trois
choses, elles, demandent un geste :

1. **`mesure-devis` écrit `DEV-2026-0001` … `DEV-2026-0005` en dur** (l. 11424 à
   12555 : la suppression, la bande, « En attente », « Ses devis », la validation
   d'un brouillon), alors que la démonstration numérote d'après l'HORLOGE. MESURÉ
   en faisant tourner ses graines à quatre dates :

   | jour | le devis « validé » | « à ranger » | les deux du jour | la validation suivante |
   |---|---|---|---|---|
   | 29/12/2026 | `DEV-2026-0001` | `DEV-2026-0002` | `0003`, `0004` | `DEV-2026-0005` |
   | 02/01/2027 | `DEV-2026-0001` | `DEV-2027-0001` | `DEV-2027-0002`, `0003` | `DEV-2027-0004` |
   | 05/01/2027 | `DEV-2026-0002` | `DEV-2027-0001` | `DEV-2027-0002`, `0003` | `DEV-2027-0004` |
   | 20/01/2027 | `DEV-2027-0001` | `DEV-2027-0002` | `0003`, `0004` | `DEV-2027-0005` |

   Ses sections 4a, 4b, 2c-4b et 2c-5a rougiront donc dès le 1er janvier, sans
   qu'aucune ligne n'ait changé. **À faire en PREMIER dans 2c-5b** : lire le numéro
   attendu dans les graines (`fabriquerDevisValidesDemo`, déjà importé, l. 11398 :
   exactement ce que fait `ANNEE_PASSEE_4A`, l. 11413). La mesure n'est ni dans
   `npm run verifier` ni sur GitHub : rien d'autre ne le dira.
2. **La parité** : le générateur lève « le numéro de la phrase n'est pas de
   l'année de Paris » (l. 788) si `ancien_accepte` se joue sur un devis validé dans
   le passé. Le jouer sur un devis validé DANS la suite.
3. **L'essai neuf** : aucun numéro ni aucune date de l'année en cours en clair dans
   sa sortie (`regexp_replace(…, 'DEV-[0-9]{4}-', 'DEV-AAAA-')`, une date relative),
   sinon son oracle rougit le 1er janvier. Les oracles 55, 56 et 57 n'en portent
   aucun (MESURÉ) : c'est le modèle.

Et une date écrite dans l'essai est passée, ou lointaine (2099), jamais proche (la
leçon de 2c-E).

### 3.6 Les graines de la démonstration

La préparation 2 (§9) les choisit (une version en brouillon ; une paire validée
l'an dernier, `0034` et `0035`). Ce qu'elles font bouger, à changer dans le MÊME
commit :

| contrôle | ce qui est écrit aujourd'hui |
|---|---|
| `verifier-devis` l. 18510 | `{ a_ranger: 2, brouillon: 5, en_attente: 3, a_modifier: 1, accepte: 29, refuse: 1, sans_suite: 1 }` |
| `verifier-devis` l. 18449-18545 | 41 cartes, 37 graines, 31 réponses, 33 numéros de l'an dernier, le rang suivant 5 |
| `mesure-devis` l. 11410-11414, 12446-12555 | « 37 validés, dont 2 documents à ranger », « Acceptés (29) » et « (30) », « Sans suite (2) » |
| `lire-exports` `MARQUES_DE_DEVELOPPEMENT` (l. 197-290) | une marque pour la graine neuve : une CHAÎNE du code (son identifiant, une désignation), jamais dans un gabarit `${…}` (la leçon B1 de M0) |

---

## 4. Le poids, `lire-exports`, `mesure-devis`

### 4.1 Le poids : rien à demander

| | octets |
|---|---|
| le `.hbc` iOS publié après 2c-5a | 8 270 116 |
| l'alarme (`PLAFOND_HBC_IOS`, `lire-exports.mjs:175`) | 8 327 733 |
| la marge aujourd'hui | **57 617** |
| 2c-5b, estimé par le cahier (§11) | 10 000 à 20 000 |
| la marge après 2c-5b (DÉDUIT) | 37 600 à 47 600 |

Au-dessus des 15 000 octets où l'on prévient le propriétaire AVANT de continuer.
**Mais l'estimation est optimiste** : 2c-5a, estimée à 28 000 à 45 000, a coûté
68 474 (8 270 116 moins 8 201 642, les deux mesures du dépôt), moitié plus que son
maximum. À la même dérive, 2c-5b coûterait 30 000, et il en resterait 27 600 :
toujours rien à demander, mais 2c-5c (2 000 à 5 000) serait à compter de près. La
taille du `.hbc` n'est pas additive (un seul littéral peut la déplacer de 11 000
octets, M1). **À mesurer après chaque commit qui touche `src/`**, à
conditions égales : le vrai `node_modules`, `--clear`, un `TMPDIR` sous
`/dev/shm`, le même d'une mesure à l'autre.

Le SQL, les essais, les jumeaux et les graines ne pèsent rien : `devis-demo.js` ne
se charge que dans la branche `if (__DEV__)`.

### 4.2 `scripts/lire-exports.mjs` (sur GitHub seulement)

- `ORACLES_UTF16` (l. 130) : **un texte de 2c-5b, avec un accent** — « Préparer la
  nouvelle version ». Hermes range en UTF-16 une chaîne qui a un caractère hors
  ASCII, et un octet par caractère sinon : « Faire une nouvelle version » (aucun
  accent) n'y serait JAMAIS trouvée, et le contrôle rougirait à tort ;
- `MARQUES_DE_DEVELOPPEMENT` (l. 197) : la graine neuve (§3.6) ;
- le plafond et le seuil ne bougent pas (`verifier-atelier` les tient aussi).

### 4.3 `scripts/mesure-devis.mjs`

- **d'abord les numéros écrits en dur** (§3.5) ;
- **la section neuve « 2c-5b »** se place après « 2c-5a » (l. 12407) et avant
  « Pour le remettre passe au VERT » (l. 12586). Son contenu : préparation 2, §11.
  Trois parcours y comptent plus que les autres, parce que rien d'autre ne les
  jouerait à l'écran : la version VALIDÉE dans la même séance (la famille « il manque
  devisId »), la réponse perdue puis la reprise (E1), le passage d'une fiche à
  l'autre (E5) ;
- ses attendus sont des chaînes ÉCRITES, jamais la constante importée du code
  (deux phrases permutées dans le code le seraient aussi dans la mesure : 29/10).

La mesure est hors de `npm run verifier` et de GitHub : au banc de 2c-5a, elle ne
voyait que 5 des 20 défauts restés verts. Elle ne remplace aucune vérification.

---

## 5. Les leçons de 2c-5a, et les trous que 2c-5b rouvrirait

Le banc de 2c-5a a laissé passer 20 défauts sur 94 ; la relecture a trouvé un
grave et cinq moyens de plus. Chaque ligne dit où 2c-5b recommence, et la
vérification à écrire DANS LE MÊME COMMIT que le code (les noms `5b.x` sont des
propositions).

| la leçon | le trou que 2c-5b rouvre | la vérification, dès le premier commit |
|---|---|---|
| 18 des 20 défauts vivaient dans la **colle** : `OpusApp`, le composant, le rendu | `faireUneNouvelleVersion`, `VersionDuDevis.js`, les deux lignes de la fiche, le bloc de la saisie | **5b.h** : le VRAI corps du geste, pris dans l'arbre et exécuté (le modèle de 2c-5a.n) ; **5b.i** : `VersionDuDevis.js` figé ENTIER, comme `VoletEnvoi.js` (4b.19) |
| les **bords** des fonctions pures n'étaient pas joués (dernier jour, « 29 comptés, 0 affichés ») | `boutonDeLaVersion`, `corpsDeLaVersion`, `phrasesDeLaVersion`, les mentions | **5b.g** : le dernier jour et le lendemain ; noté refusé ; 0, 1 et 2 urgences ; `true`, `false` et vide ; ancien supprimé ; rangement jamais lu |
| huit défauts de la base n'étaient vus que par l'essai, donc par GitHub | `refaire_devis`, `tient_la_version_du_devis` ; `rangement_du_devis` et `mes_devis_en_liste` recréées | **5b.c** : les deux premières entrent dans `FORMES_57` (l. 26147) EN TOUTES LETTRES ; les deux autres recopiées en le disant |
| une contrainte fausse passait (D8, D9) | `devis_remplace_check`, `idx_devis_remplace` (UNIQUE et PARTIEL), le droit `insert (remplace_id)` seul, le `revoke` de `refaire_devis` | **5b.d** : les quatre en entier, lus dans `schema.sql` |
| la **parité** ne contenait pas le cas (N-S30) | §3.3 | les quarante gestes, et leurs gardes de couverture ; le §6 mesure ce qu'elle ne voit PAS |
| **minuit** (E-1, le seul grave) : une fiche restée ouverte écrivait la veille | aucune date de 2c-5b ne vient du téléphone : le numéro et le jour de l'ancien sont copiés par la base. Seul le corps de la confirmation dit un jour | **5b.g** : « jusqu'au » se juge avec `rangement.jour`, jamais l'horloge ; **5b.h** : aucun `new Date(` dans le geste |
| quitter la fiche **pendant** l'écriture (CODE-2) | l'appel peut durer 20 s, et il OUVRE un écran à la fin : l'artisan serait arraché à ce qu'il fait | **5b.h** : fiche quittée → rien ne s'ouvre, un bandeau, la liste relue |
| **un état pas encore lu** pris pour un état (CODE-3) | un bouton « Faire… » pendant la lecture ; une phrase « (supprimé d’Opus) » sur une lecture ratée | **5b.g** : `lecture` et `illisible` → rien ; « supprimé » seulement si la base a rendu `existe: false` |
| une phrase **affirmait trop** (DROIT-A1) | `versionCorps` promet « jusqu’au » une date passée ; `urgencesRetirees` annonce une perte qui n'a pas lieu (préparation 2, E2 et E3) | **5b.a** : chaque texte écrit en toutes lettres, et relu contre chaque état |
| « il manque devisId » (21/12) : un essai qui ne part que de devis déjà en base ne voit pas un état né dans la séance | la version est validée dans la séance où elle naît | **5b.h**, et `mesure-devis` |
| le **cliquet du linter** refusait cinq défauts à lui seul : une garde qui se consomme | — | ne jamais compter dessus : au banc, un défaut vu par lui seul est VERT |
| une vérification qui **plante** n'est pas une vérification qui refuse (C3b) | toute fonction appelée avec `null` | l'appeler sous la garde `sansLever` |
| un texte changé AVEC sa copie passe tout (C2) | les textes neufs | aucune machine ne le voit : ils se montrent au propriétaire |
| F.13 rougissait à une date (CTL-1) | §3.5 | rejouer les contrôles ET les essais sous `faketime`, au 02/01 et au 20/01 |

Et deux de méthode : la vérification « Relire » mesure de vraies millisecondes et
rougit quand plusieurs contrôles tournent ensemble (la rejouer seule avant
d'accuser) ; et un sabotage se juge à la vérification qui le refuse, jamais au code
de sortie seul.

---

## 6. Le banc de 2c-5b : soixante-quatre sabotages

### 6.1 Ceux de la base, DÉJÀ JOUÉS contre la parité (MESURÉ)

Trente-cinq défauts posés un par un dans le SQL de la préparation 1, dans le clone,
puis `generer-cas-validation --verifier` : **19 refusés, 16 restés VERTS.** La
parité ne suffit donc pas : la dernière colonne dit qui doit refuser les seize.
« Forme » veut dire 5b.c, la forme figée dans `verifier-devis` ; « essai », l'essai
SQL neuf (§3.4).

| n° | le défaut posé | la parité | qui doit le refuser |
|---|---|---|---|
| S31a | copie « Oui » au bâtiment neuf | refusé | essai ; forme |
| S31b | copie la marque « réparation urgente » | refusé | essai ; forme |
| S31c | copie « À la signature » | refusé | essai ; forme |
| B1 | efface aussi « Dès le 8e jour » (`false` devient vide) | **VERT** | essai : un ancien à `false` ; forme |
| B2 | efface aussi « Non » au bâtiment neuf | **VERT** | essai : idem ; forme |
| S32a | oublie `dechets_lieux` | **VERT** | essai : un ancien dont CHAQUE colonne est remplie ; 5b.e (la classification) |
| S32b | oublie la réduction en euros (celle en % est jouée) | **VERT** | essai : DEUX anciens, un par forme ; 5b.e |
| S32c | oublie la durée de validité | refusé | essai ; 5b.e |
| S32d | oublie le témoin de « à quel titre » | refusé | essai ; 5b.e |
| S32e | oublie le lien vers la demande | refusé | essai ; 5b.e |
| S32f | oublie « Offert » | refusé | essai ; 5b.e |
| S32g | oublie « fourniture non comprise » | **VERT** | essai ; 5b.e |
| S32h | échange deux colonnes de même type (adresse et ville) | **VERT** | essai : des valeurs toutes DIFFÉRENTES ; forme |
| S33 | refait un devis noté accepté | refusé | essai (`accepte`) ; 5b.g (aucun bouton) |
| S34 | laisse passer OP020 tel quel | refusé | essai (`blocage`, aucune ligne laissée) |
| S36 | prend le numéro de l'appelant | **VERT** | essai (42501 par l'API ; et l'insertion par le propriétaire de la table) ; forme |
| S37 | l'index de `remplace_id` non unique | **VERT** | procédure `refaire-deux-fois` ; 5b.d |
| S38a | ne cherche plus la version existante d'abord | refusé | essai ; forme |
| S38b | …et l'index non unique | refusé | essai |
| S44 | l'horloge de la copie en avance d'une heure | **VERT** | **mutation équivalente** : le téléphone lit l'horloge et écrit « lue + 1 » (LU `file-ecriture.js:439`). Le vrai défaut à poser : une ligne dont l'horloge DÉPASSE celle de l'en-tête sans que le recalcul la remonte |
| S46 | la seconde garde retirée | refusé | essai (BASE-2) ; forme |
| S47 | la seconde garde aux seuls appels imbriqués | refusé | essai, par `valider_devis` |
| S48 | l'ordre des lignes non renuméroté | refusé | essai |
| B3 | l'ordre sans le départage par `id` | **VERT** | essai : des `ordre` égaux dont les `id` sont rangés À L'ENVERS de leur création ; forme |
| B4 | les « non repris » à zéro pour une version existante (E1) | refusé | essai (deux appels, la même réponse) |
| B5 | refait un brouillon | refusé | essai (`non_valide`) |
| B6 | une autre phrase pour le devis d'un autre | refusé | essai (la même qu'un devis inventé) ; `verifier-devis`, phrases d'OP027 |
| B7 | le jour de l'ancien pris en UTC | **VERT** | essai : `remis_le` à 23 h 30 UTC, l'hiver ET l'été ; forme |
| B8 | le lien se change en modification | **VERT** | essai (par le propriétaire de la table ; le client, lui, n'a pas le droit) ; forme |
| B9 | la fiche de l'entreprise pas verrouillée | **VERT** | la seconde procédure de la préparation 1 (compte supprimé pendant la copie) ; forme |
| B10 | l'ancien pas verrouillé | **VERT** | procédure : l'ancien supprimé pendant la copie ; forme |
| B11 | `security definer` | **VERT** | `verifier-devis`, `-legal` et `-lectures`, par leurs listes fermées (MESURÉ : les trois rougissent) ; essai (catalogue) |
| B12 | `anon` peut l'appeler (le `revoke` retiré) | **VERT** | essai (catalogue). **Aucun contrôle de texte ne le voit aujourd'hui** (MESURÉ sur `-devis`, `-legal`, `-lectures`, `-portes`) : à mettre dans 5b.d |
| B13 | la réduction oubliée, donc un total faux | refusé | essai (totaux égaux) |
| B14 | `statut` absent de la réponse | refusé | 5b.f (l'issue sans `statut`) |

> **Ce que ce tableau dit à l'essai neuf** : son ancien devis doit remplir CHAQUE
> colonne de `devis` et de `devis_lignes` d'une valeur différente de son défaut ET
> de ses voisines, en DEUX exemplaires (réduction et acompte en %, puis en euros ;
> `true`, puis `false`) ; et la comparaison se fait colonne par colonne depuis le
> CATALOGUE, pour qu'une colonne ajoutée demain rougisse (S32, forme 2).

### 6.2 Ceux du téléphone, à poser après la construction

| n° | le défaut à poser | qui doit le refuser |
|---|---|---|
| S32 bis | une colonne ajoutée à `devis` sans être classée | 5b.e, calculée depuis `schema.sql` |
| E01 | « Faire une nouvelle version » montré sur un devis noté accepté | 5b.g ; `mesure-devis` |
| E02 | « Faire… » au lieu d'« Ouvrir… » quand une version existe | 5b.g |
| E03 | un bouton pendant la lecture, ou sur un rangement illisible | 5b.g |
| E04 | « Ouvrir » caché sur un ancien ACCEPTÉ qui a une version | 5b.g |
| E05 | la phrase « il peut encore l’accepter jusqu’au » sur une validité finie | 5b.g |
| E06 | …ou sur un devis noté refusé | 5b.g |
| E07 | …ou jugée avec l'horloge du téléphone | 5b.g, dans trois fuseaux (le modèle de 2c-5a.w) |
| E08 | « 1 lignes », ou la phrase à zéro urgence | 5b.g |
| E09 | la phrase « non repris » reste après que l'artisan a répondu « Non » | 5b.g (vide, et pas « pas vrai ») |
| E10 | « (supprimé d’Opus) » sur une lecture ratée | 5b.g |
| E11 | la confirmation sautée : un appui prépare tout de suite | 5b.i ; `mesure-devis` |
| E12 | un identifiant neuf à chaque essai | 5b.h (deux appels, le même) |
| E13 | l'identifiant gardé après la réussite | 5b.h |
| E14 | le verrou du devis jamais rendu après un échec | 5b.h (chaque issue) |
| E15 | la fiche quittée : la saisie s'ouvre quand même | 5b.h |
| E16 | une version déjà VALIDÉE ouverte dans la saisie | 5b.h (la porte unique, avec `statut`) |
| E17 | « Mes devis » pas relu après une version faite | 5b.h |
| E18 | une coupure dite « rien n’a été préparé » | 5b.f ; 5b.a |
| E19 | OP036 proposé en « Réessayer » | 2c-5a.c et la liste des refus, retournées (§2.5) ; `verifier-etats` |
| E20 | OP036 pendant la validation rangé « à réessayer » | 5b.l (la chaîne, faite tourner avec ce refus) |
| E21 | la fiche sans `key` : l'échec de l'ancienne reste sur la neuve | 5b.i ; `mesure-devis` |
| E22 | un appel d'`api` posé directement dans la fiche | 4b.19 |
| E23 | « Envoyer » poussé sous le bouton de la version | 4b.17 ; `mesure-devis` à 320 × 568 |
| E24 | la mention de la carte absente de son étiquette parlée | 5b.g (`libelleCarteDevis`) |
| E25 | le jumeau qui consomme un numéro sur `ancien_accepte` | la parité (le rang qui suit) |
| E26 | un mot changé dans la phrase de la CGU, ou sa place | `verifier-legal` (mot pour mot ; l'adjacence) |
| E27 | la `VERSION` des conditions pas montée | `verifier-legal` (S64, N24, section 2c-5b) |
| E28 | la collecte sans « le numéro et la date du devis » | `verifier-legal` (colonne par colonne) |

Soit 35 + 29 = **64 défauts, dont 35 déjà joués** contre la parité. S7 (la borne
`caduc`) est sans objet : la réponse à Q3 est A.

### 6.3 Les neutralisations

Le défaut ET sa vérification retirés ensemble. Celles du cahier : S31, S34, S46.
À ajouter, parce que leur défaut est grave ou n'a qu'une garde : S32a, S37, B1,
B10, B12, E05, E12, E15, E20, E21. Une neutralisation qui reste verte dit que la
vérification est la SEULE garde : lui en donner une seconde quand le défaut est
grave.

### 6.4 La méthode

Un `git clone` sous `/dev/shm`, `node_modules` en lien ; un sabotage à la fois ; un
sabotage qui ne se pose pas s'arrête et le dit (le motif compté) ; la passe rapide
puis, pour chaque VERT, le passage complet ; `git clean -fd -e node_modules` entre
deux. Pour la base, une grappe à soi (`PGHOST`, `PGPORT`, `PGUSER` dans le MÊME
appel que le générateur).

### 6.5 Juger un texte neuf par la vraie règle de vocabulaire

Un script de quelques lignes, à lancer avant de montrer un texte au propriétaire
ou d'écrire la moindre exception. Il prend la règle DANS `verifier-legal.mjs` (rien
n'est recopié) :

```js
import { readFileSync } from 'node:fs';
const src = readFileSync('/home/user/opus-project/scripts/verifier-legal.mjs', 'utf8');
const a = src.indexOf("  const L5 = '(?<!"); const b = src.indexOf('  const fautes2c5 = [];');
const refuses = Function(`${src.slice(a, b)}; return passagesRefuses;`)();
for (const [cle, texte] of Object.entries({ /* les textes neufs */ })) {
  const r = refuses(cle, texte); if (r.length) console.log(cle, r);
}
console.log(refuses('témoin', 'Le contrat est conclu.').length ? 'le témoin est refusé' : 'LA RÈGLE NE VOIT RIEN');
```

Le témoin compte : un script qui ne refuse rien ne prouve rien. (Les deux bornes,
`const L5` et `const fautes2c5`, sont aux lignes 5500 et 5582 aujourd'hui.)

---

## 7. L'essai sur la vraie base (§9.2 du cahier)

Les outils de 2c-5a (`../essai-vraie-base-2c-5a/outils.tar.gz`, relus) servent de
base : ils ont rendu 225 justes sur 225, et leur atelier local permet de tout
répéter sans toucher la vraie base. Rien n'est à refaire ; voici ce qui s'ajoute.

### 7.1 Ce qui change dans les scripts existants

| fichier | quoi |
|---|---|
| `lib.mjs` | les adresses `e2c5b-…`, le dossier `/dev/shm/essai2c5b`, le port ; `ESSAI_MIGRATION=appliquee` veut dire la migration **B** ; **`refaire_devis` est une ÉCRITURE** : ne PAS l'ajouter à `LECTURES_RPC` (l. 166), sinon une coupure la renverrait trois fois |
| `lib.mjs`, `restDe` | garder au journal le corps ENVOYÉ des écritures (la réserve du contrôleur de 2c-5a : 37 écritures dont seul le retour était gardé) |
| `nav.mjs`, `GARDEES` (l. 30) | `refaire_devis` : corps envoyé et reçu |
| `nav.mjs` | **une porte de plus, `perdreLaReponse(quoi)`** : la requête part, la base répond, le relais coupe avant de rendre. C'est le seul moyen de jouer E1 (la réponse perdue) pour de vrai ; `retenir` et `fabriquer` ne le font pas |
| `releves/1-preuves-siret.sql`, `2-releve.sql` | les nouvelles adresses ; `migration_2c5b` : les trois colonnes, `refaire_devis`, `idx_devis_remplace` ; `comptes_de_cet_essai` sur `e2c5b-%` |
| `3-devis.mjs` | les devis ci-dessous |
| `12-menage.mjs`, `3-fin-identifiants` | les identifiants des VERSIONS, choisis par l'application : les relire en base AVANT le ménage, sinon le relevé de fin ne les cherche pas |
| `local/contre-epreuves.sh` | au moins sept de plus : la marque « urgence » recopiée, l'ordre non renuméroté, les « non repris » à zéro au second appel, `accepte` non refusé, `ancien_accepte` retiré, l'index non unique, `remplace_numero` ouvert à l'écriture |

### 7.2 Les devis de A

| | quoi | sert à |
|---|---|---|
| R1 | « pour son entreprise », bâtiment neuf « Oui », « À la signature », réduction et acompte en %, SIX lignes d'`ordre` égal dont deux urgentes, une offerte, une option ; validé, rangé | la copie, les trois « non repris », la seconde écriture |
| R2 | à titre privé, « Non » au bâtiment neuf, « Dès le 8e jour » choisi, réduction et acompte en euros ; validé, rangé | les `false` gardés ; BASE-2 |
| R3 | validé, rangé, noté accepté AVANT toute version | OP036 `accepte` |
| R4 | lié à une demande de P, acceptée ; validé, rangé ; puis P bloque A | OP036 `blocage` |
| R5 | un brouillon | OP036 `non_valide` |

Quatre numéros, puis un par version validée : ceux du compte jetable, jamais ceux
du propriétaire.

### 7.3 Le pas à pas

| pas | quoi | ce qui se juge |
|---|---|---|
| 1 | un visiteur appelle `refaire_devis` | **401 · 42501** (un 404 veut dire que PostgREST n'a pas rechargé : attendre une minute) |
| 2 | **au navigateur**, « Faire une nouvelle version » sur R1 | un seul appel ; la confirmation d'abord ; la saisie ouverte avec le numéro de l'ancien et ses trois phrases ; la copie comparée colonne par colonne et ligne par ligne, DANS L'ORDRE, les deux côtés gardés |
| 3 | une ligne ajoutée, un prix changé aussitôt, au navigateur | acceptés, aucun OP015 |
| 4 | la réponse PERDUE sur R2 (`perdreLaReponse`), puis la reprise | le MÊME identifiant renvoyé ; une seule version en base ; les mêmes faits |
| 5 | par l'API, R1 avec un AUTRE identifiant | la même version, `existante: true`, `statut`, les mêmes faits |
| 6 | R3 ; R5 ; un devis inventé ; R1 par B, puis par P | `accepte` ; `non_valide` ; OP027 ×3, la même phrase ; rien d'écrit après chacun |
| 7 | **BASE-2** : la version de R2 prête, R2 noté accepté, la validation AU NAVIGATEUR | **OP036 `ancien_accepte`** à l'écran, « Revenir au devis », aucun numéro pris ; la note retirée, la validation passe au rang suivant |
| 8 | la version de R1 VALIDÉE dans la séance où elle est née | la chaîne va au bout (jamais « il manque devisId ») ; R1 reste « En attente », « Une version plus récente existe » ; sa fiche ouvre celle de la version, sans rien garder de l'ancienne |
| 9 | par l'API : `remplace_numero` écrit ; `remplace_id` modifié ; un lien posé à la main sur un devis de B | **403 · 42501** ×2 ; OP036 `non_valide` |
| 10 | R4 : P bloque A, puis la version | **OP036 `blocage`**, aucune ligne laissée |
| 11 | R1 supprimé (document, puis devis) ; puis un ancien supprimé quand sa version est encore un brouillon | aucun OP003 ; numéro et date gardés ; « (supprimé d’Opus) » |
| 12 | l'export de A, de B | 54 clés ; les trois colonnes dans `devis_emis` ; rien de A chez B |
| 13 | le ménage, le relevé de fin, le contrôle | identique au départ |

**Et trois réserves du contrôle de 2c-5a à lever** : lancer le contrôle LE JOUR
MÊME (les journaux du serveur ne vivent qu'un jour) ; recharger la page une fois,
et relire l'écran ; ne plus écrire de vérification qui passe par construction.

**Ce qu'il ne pourra pas jouer** : une validité finie (donc « à modifier » →
« sans suite »), deux appels vraiment simultanés, la suppression du compte pendant
la copie. L'essai SQL et les procédures les tiennent ; le compte rendu le dira.

**Avant** : la migration B appliquée et relevée ; l'accord du propriétaire, Opus
fermé sur les DEUX iPhone ; au moins 90 minutes avant minuit à Paris. Autour du
1er janvier, l'essai entier tient dans une seule année (`0-avant` refuse déjà de
partir trop près de minuit).

---

## 8. Le brouillon des questions de l'iPhone : 2c-5a et 2c-5b, en UN essai

Sa réponse du 29/12 : « Oui, et un seul essai ». Le texte ci-dessous remplace les
seize questions de `../construction/questions-iphone-2c-5a.md` et les six du
cahier (§10.2). Il se joue avec **un seul devis d'essai et sa nouvelle version**.
**Les mots entre guillemets seront à accorder à ce qui aura été construit** (la
préparation 2 propose d'en changer plusieurs).

> **Avant de commencer.** Attendez que je vous le dise : la base d'abord. Puis,
> sur le PC, dans `C:\dev\opus` : `git pull`, puis `npx expo start -c`. Rien
> d'autre à installer. Ouvrez Opus Dev (l'icône noire).
>
> **À savoir.** Cet essai prend **deux numéros de devis, pour toujours** : ils ne
> seront jamais redonnés, même après suppression. Votre prochain numéro est
> `DEV-2026-0003` jusqu'au 31 décembre, et `DEV-2027-0001` à partir du 1er
> janvier. N'envoyez ces devis à personne.
>
> **Votre attestation décennale** n'est plus valable au 26 janvier 2027, et
> peut-être déjà depuis le 2 janvier. Pour l'essai, répondez « Non » à la question
> de la décennale. Pour vos prochains devis, demandez la nouvelle à votre assureur
> dès maintenant.
>
> **Préparez** un nouveau devis d'essai, avec deux lignes au moins, dont une
> marquée « Réparation urgente », et une validité de 30 jours.
>
> 1. « Mes devis » : voyez-vous les six cases, avec leurs nombres, et la première
>    carte en dessous, sans faire défiler ? Votre brouillon est-il dans
>    « Brouillons » ?
> 2. Validez-le. Est-il dans « En attente », avec « Valable jusqu’au … » ? Après
>    l'avoir ouvert puis refermé, êtes-vous toujours dans cette case ?
> 3. Sur sa fiche, « Envoyer à votre client » est-il visible sans faire défiler ?
>    Touchez-le, ouvrez la feuille de partage : y voyez-vous « Enregistrer dans
>    Fichiers » ? Annulez.
> 4. « Noter la réponse de votre client » : rien n'est-il choisi d'avance ?
>    Choisissez « Accepté », puis « Une autre date » : seul aujourd'hui est-il
>    ouvert dans le calendrier ?
> 5. Choisissez « Aujourd’hui », « Par écrit », enregistrez. Le devis est-il passé
>    dans « Acceptés » ? Sur sa fiche, « Faire une nouvelle version » est-il absent,
>    et une phrase dit-elle de faire plutôt un nouveau devis ?
> 6. « Changer la réponse notée » → « Refusé » : Opus vous demande-t-il de
>    confirmer ? Puis « Retirer la réponse notée » : vous dit-il que le devis ira
>    dans « En attente » ?
> 7. En mode avion, notez une réponse : le message est-il en français, et rien
>    n'a-t-il changé ? Remettez le réseau.
> 8. **« Faire une nouvelle version »** : après la confirmation, le brouillon
>    s'ouvre-t-il avec le numéro de l'ancien en haut, et les mêmes lignes dans le
>    même ordre ? Une phrase vous dit-elle que « réparation urgente » est à marquer
>    de nouveau ?
> 9. Revenez sur l'ancien : le bouton dit-il « Ouvrir la nouvelle version », et
>    rouvre-t-il le même brouillon ?
> 10. Changez un prix, puis validez la nouvelle version : a-t-elle un nouveau
>     numéro ? L'ancien est-il toujours dans « En attente », avec « Une version plus
>     récente existe » ?
> 11. Depuis l'ancien, « Ouvrir la nouvelle version » : est-ce bien la fiche du
>     nouveau devis, avec son numéro et son prix ?
> 12. Supprimez l'ancien : Opus vous dit-il que votre client pourrait encore
>     l'accepter ? La nouvelle version s'ouvre-t-elle toujours, avec « (supprimé
>     d’Opus) » ? Supprimez-la aussi.
> 13. « Confidentialité et sécurité » → « Supprimer mon compte », **sans
>     confirmer** : une phrase vous dit-elle de garder d'abord une copie de vos
>     devis ?
>
> **Si vous avez le temps** : (a) le soir, laissez la fiche d'un devis validé
> ouverte et verrouillez l'iPhone ; le lendemain, « Aujourd’hui » est-il le nouveau
> jour ? (b) avec le texte agrandi au maximum, les boutons restent-ils
> atteignables ? (c) un troisième devis d'une validité d'UN jour est-il passé dans
> « Sans suite » deux jours plus tard ? Il prend un numéro de plus.

**Ce qui n'est plus demandé, et pourquoi** : VoiceOver (aucun essai ne l'a encore
renseigné ; il se redemandera à part) ; le compte en haut de « Mes devis » ; les bornes du calendrier
deux jours après (tenues par `verifier-devis` et l'essai 57) ; la fiche quittée
pendant l'enregistrement (`2c-5a.n`). Seul l'iPhone peut répondre à 1, 3, 8 et 10
(la place, le toucher, la chaîne avec le vrai document) : ce sont les quatre qui
comptent si le temps manque.

---

## 9. L'ordre que ces contrôles imposent

1. les numéros de `mesure-devis` et le passage à 2027 (§3.5), seuls, avant tout ;
2. la base : `schema.sql`, l'essai, les procédures, `FIGES`, `cas-instantane.json`
   régénéré, les listes fermées de §1, les formes de 5b.c ET 5b.d, dans le même
   commit ; `essais-sql --comme-github` ;
3. le téléphone sans écran : `rowToDevis` et `cas-remise.json` (avec ses deux
   registres, §3.1 et §3.2), OP036, les fonctions pures, le jumeau, la parité ;
4. l'écran, avec 5b.h et 5b.i dans le même commit ;
5. les textes légaux et `VERSION`, à la date du jour ;
6. les graines, `mesure-devis`, `lire-exports` ; le poids ;
7. le banc (§6), la relecture unique, les corrections ;
8. la migration B, l'essai sur la vraie base (§7), PUIS le `git pull`, puis
   l'iPhone (§8).

## 10. Ce qui n'a pas été vérifié

- les jumeaux et les écrans de 2c-5b n'existent pas : les 29 sabotages de §6.2
  sont à poser après la construction ;
- mon prototype de `rangement_du_devis` et de la liste n'est pas celui de la
  préparation 1 (§2.3), qui fait foi : les nombres de §1 sont les miens, et les
  siens (§6 de sa note) disent la même chose, plus les deux rouges notés à la fin
  de §1 ;
- la vraie base n'a pas été lue par moi (la préparation 1 l'a relevée le 29/12) ;
- les scripts de l'essai ont été lus, pas relancés ; l'atelier local demande de
  retélécharger PostgREST 12.2.12 ;
- `mesure-devis` n'a pas été lancé au navigateur sous une autre date : ses numéros
  faux sont établis en faisant tourner ses graines, pas en lançant la mesure ;
- rien sur l'iPhone.

## 11. Pour le propriétaire

Rien n'empêche de commencer. À lui montrer avec le compte rendu, pas avant :

1. les textes que les constructeurs auront écrits (la confirmation, les phrases
   « non repris », OP036) : aucune machine ne juge s'ils sont justes ;
2. quand un devis est supprimé, son numéro et sa date restent écrits sur la
   nouvelle version qui y fait suite. L'écran le dit ; faut-il aussi une phrase dans
   « Combien de temps » ? (« Une nouvelle version garde le numéro et la date du
   devis auquel elle fait suite, même si vous le supprimez. » : elle passe la règle
   de vocabulaire) ;
3. l'essai unique prendra deux numéros, pour toujours ; en 2026 ou en 2027 selon le
   jour ;
4. sa nouvelle attestation décennale, à demander sans attendre.

---

## Annexe — les quarante gestes de la parité, tels que joués

`N…` : une réponse notée ; `V…` : une version ; `P…` : un devis posé dans le passé ;
`V9` : un identifiant que rien ne doit jamais créer.

```
116 refaire D3 (un brouillon) → V9        OP036 non_valide
117 refaire INVENTE → V9                  OP027
118 refaire D6 par B → V9                 OP027
119 refaire D2 (noté accepté) → V9        OP036 accepte
120 refaire D6 → V1                       V1, brouillon, existante:false
121 rangement D6                          à ranger ; plus récente V1, sans numéro ni jour
122 rangement V1                          brouillon ; fait suite à D6, DEV-AAAA-0003, J, existe
123 refaire D6 → V9                       V1, brouillon, existante:true
124 liste                                 13 lignes
125 valider V1                            rang 6
126 rangement D6                          plus récente V1, DEV-AAAA-0006, J
127 refaire D6 → V9                       V1, remis, existante:true
128 refaire V1 → V2                       la chaîne
129 supprimer D6
130 rangement V1                          fait suite à D6, existe:false, numéro et jour gardés
131 retirer la réponse de D2
132 refaire D2 → V3
133 noter D2 accepté (N7)
134 valider V3                            OP036 ancien_accepte
135 refaire D2 → V9                       V3 (l'existante passe AVANT « accepté »)
136 retirer N7
137 valider V3                            rang 7 : le refus n'a pris aucun numéro
138 liste                                 14 lignes
139 rangement D2                          en attente ; plus récente V3
140 noter P3 « à modifier »
141 refaire P3 → V4
142 liste                                 15 lignes ; P3 reste « à modifier »
143 poser P8 (J-5), lié à la demande d'une personne bloquée
144 refaire P8 → V5                       OP036 blocage ; V5 n'existe pas
145 poser P9 (J-40, 30 jours : fini)
146 poser P10 (J-2), version VALIDÉE de P9
147 noter P9 « à modifier »
148 rangement P9                          sans suite
149 rangement P10                         en attente ; fait suite à P9
150 poser P11 (J-3), « riche »
151 refaire P11 → V6                      neuf, signature, 2 urgences non repris
152 contenu V6                            l'ordre, les colonnes remises, le total
153 refaire P11 → V9                      V6, les MÊMES trois faits
154 écrire une ligne dans V6              acceptée
155 liste                                 20 lignes
```
