# 2c-5 — Lecture 2 : le code et la base tels qu'ils sont, et ce que 2c-5 y toucherait

Écrit le 27/12/2026, pour préparer le cahier de 2c-5 (« ranger les devis
remis, et la version 2 »). C'est une LECTURE : rien n'a été changé, ni dans
le dépôt (hors ce fichier), ni sur la vraie base.

**Les trois mots qui disent d'où vient chaque affirmation :**

- **MESURÉ** : relevé par une commande ou par le connecteur de lecture, le
  27/12/2026 (la base : par sa FORME seulement — des comptes, des noms de
  colonnes, des empreintes md5 de corps de fonction ; aucun nom, aucun prix,
  aucun texte) ;
- **LU** : lu dans un fichier, avec son chemin et sa ligne (les numéros de
  ligne sont ceux de `5a7847f`, le dernier commit au moment de la lecture) ;
- **DÉDUIT** : un raisonnement à partir de ce qui est lu ou mesuré, pas
  éprouvé.

---

## 0. En bref

1. **Le figeage d'aujourd'hui refuse TOUT changement d'un devis validé**,
   statut compris, quel que soit celui qui écrit (téléphone, éditeur SQL,
   rôle de service). La seule écriture qui passe est la cascade qui vide un
   des trois liens (D11). Enregistrer « accepté » ou « refusé » demande donc
   soit d'ouvrir une porte NOUVELLE dans `fige_le_devis`, soit de ranger ces
   faits AILLEURS. La lecture recommande une **table à part** (une ligne par
   devis validé) : le devis, ses lignes, sa ventilation et son bloc figé ne
   bougent pas, et une application déjà installée qui ne connaît pas ces
   faits continue de lire juste. Étendre le statut (`'accepte'`, `'refuse'`
   dans `devis.statut`, le plan d'octobre) touche au moins cinq endroits de
   la base et une vingtaine de comparaisons `=== 'remis'` dans le
   téléphone, et une version d'Opus en retard ne saurait plus ouvrir un devis
   accepté (§2).
2. **Rien ne s'exécute tout seul dans Supabase aujourd'hui, et la base ne
   peut pas effacer un PDF.** `pg_cron` et `pg_net` sont disponibles et NON
   installés ; et la vraie base porte un déclencheur `storage.protect_delete`
   qui REFUSE toute suppression SQL dans `storage.objects` (« Use the Storage
   API instead », code 42501). La purge à un an demande donc une fonction
   Edge (qui retire le PDF par l'API du stockage, puis le devis), appelée par
   quelque chose qui se réveille tout seul — `pg_cron` + `pg_net`, la voie
   que la documentation de Supabase décrit (« Scheduling Edge Functions »).
   Rien ne presse : la vraie base ne porte AUCUN devis validé (§5).
3. **Le poids : 2c-5 dépassera très probablement l'alarme.** Le paquet iOS
   publié pèse 8 201 642 octets (mesuré par GitHub sur `ac1e2f5` ; `src/`
   n'a pas changé depuis), soit 26 091 octets sous l'alarme de 8 227 733, et
   11 091 avant la règle « sous 15 000, on prévient le propriétaire AVANT ».
   Les dernières étapes à écran ont coûté entre 30 000 et 130 000 octets. La
   décision du poids doit être prise AVANT la construction, comme au début de
   2c-3b-4 (§7).

---

## 1. La carte de l'existant

### 1.1 La vraie base, relevée par sa forme (MESURÉ, 27/12/2026)

| | relevé |
|---|---|
| version de PostgreSQL | **17.12** (les relevés de 2b-5 et 2b-6 disaient 17.11, `170011` : une mise à jour mineure a eu lieu entre-temps, à une date inconnue) |
| devis par statut | 3 `brouillon`, **0 `remis`** ; aucun autre statut |
| blocs figés · rangés | 0 · 0 |
| compteurs de numéros | 1 ligne |
| lignes de devis | 11 |
| objets dans l'espace `devis` | 0 |
| devis avec une validité | 1 sur 3 |
| devis liés à une demande ou une urgence | 0 |
| colonnes : `devis` · `devis_figes` · `devis_lignes` · `devis_tva` · `devis_compteurs` | 52 · 11 · 18 · 6 · 3 |
| colonnes qui n'existent PAS encore | `remplace_id`, `accepte_le`, `refuse_le`, `version` (aucune sur aucune des cinq tables) |
| extensions | `pg_cron` 1.6.4, `pg_net` 0.20.4 et `http` 1.6 **disponibles, non installées** ; `supabase_vault` 0.3.1 **installée** |
| déclencheurs de `storage.objects` | `protect_objects_delete` (avant toute suppression, par ordre : `storage.protect_delete()`, md5 `998d324e…`) et `update_objects_updated_at` |
| fonctions Edge | `tva`, `compte` (version 7), `ai`, `cloudinary`, `siret` ; aucune n'est planifiée (DÉDUIT : rien ne peut les planifier sans `pg_cron`) |

**Les quinze fonctions du devis sont, sur la vraie base, celles du dépôt**
(MESURÉ : le md5 du corps sur la vraie base égale le md5 du corps extrait de
`supabase/schema.sql`) : `fige_le_devis` (`52814d5b…`), `fige_le_bloc`
(`e44fd487…`), `fige_la_ligne_de_devis` (`087b37a2…`), `fige_la_ventilation`
(`8e4f4e0a…`), `valider_devis` (`017eded7…`), `ranger_le_document`
(`32303e54…`), `mes_devis_en_liste` (`47dcd223…`), `apercu_du_devis`,
`instantane_du_devis`, `tient_le_devis`, `recalcule_devis`, `mes_donnees`,
`statut_d_opus`, `rendus_acceptes` ; `preparer_suppression_compte` porte le
md5 `4ec0a271…` (la pièce collée le 17/12 avec ses fins de ligne Windows,
déjà notée dans CLAUDE.md).

### 1.2 La base, dans `supabase/schema.sql` (LU)

**La table et ses contraintes (section 49)**

- `public.devis` naît l. 13611 : `statut text not null default 'brouillon'`
  (l. 13617), `validite_jours` (l. 13761, « comptée à partir de la date du
  devis », commentaire l. 13783), le numéro et sa date — `annee`, `rang`,
  `numero`, `remis_le` — l. 14240-14243, posés par `valider_devis` seule.
- `devis_statut_check` l. 14351-14353 : **exactement** `('brouillon',
  'remis')`. Le commentaire (l. 14341-14350) dit pourquoi : « Aucune autre :
  un statut que rien ne produit serait une valeur morte. »
- `devis_remis_check` l. 14359-14364 : un brouillon n'a ni année, ni rang,
  ni numéro, ni date ; un devis `remis` les a tous, cohérents (l'année est
  celle du jour de Paris de `remis_le`). **La contrainte nomme `statut =
  'remis'`** : un statut nouveau qui garde son numéro devrait y entrer.

**Les déclencheurs du brouillon (49.6)**

- `tient_le_devis()` : il **sort aussitôt** sur la mise à jour d'un devis
  qui n'est pas un brouillon (l. 14910-14912) ; il fige la source du
  brouillon (l. 14955, D3) ; il pose la date de la confirmation du chantier
  neuf à l'instant où la réponse DEVIENT vraie (bloc « 1 bis ») ; il refuse
  un lien vers la fiche, la demande ou l'urgence d'un autre (OP013) ; il
  borne à **20 devis par demande et par urgence** (OP017, l. 14896 et
  l. 15022-15039), **en comptant tous les devis, validés compris** — et sa
  phrase conseille « supprimez un brouillon », ce qui est faux quand les
  vingt sont validés (DÉDUIT de la requête l. 15025-15026, qui ne filtre pas
  le statut).
- `tient_le_lien_du_devis()` (l. 15443) : un nouveau lien vers la demande ou
  l'urgence d'une personne en blocage est refusé (OP020).
- `recalcule_devis()` (l. 15182) refuse un devis validé sous son verrou
  (OP003, l. 15212-15215).

**Les droits (49.7)**

- Politique `"mes devis emis"` `for all`, par `mes_entreprises()`
  (l. 15744).
- `grant select, delete on public.devis, public.devis_lignes to
  authenticated` (l. 15823) : **la suppression d'un devis validé reste un
  droit du client** (décision Q2 du 10/12), et aucun déclencheur `delete`
  n'existe sur `devis` (55.5).
- `insert` et `update` colonne par colonne (l. 15824-15847). `statut`,
  `numero`, `annee`, `rang`, `remis_le`, les totaux et les dates n'y sont
  pas : un client qui les envoie rend 42501 sur la requête ENTIÈRE.
- Index uniques PARTIELS du numéro (l. 15886-15887) : le commentaire explique
  qu'un index ordinaire ferait interbloquer la validation (40P01, mesuré par
  la procédure P3).

**La validation (section 55)**

- `devis_compteurs` (l. 19482) : il ne recule jamais, ne se retire qu'avec
  le compte.
- `statut_d_opus()` l. 19561 (`'essai'`) et `rendus_acceptes()` (le seul
  triplet {3, 5, 6}).
- `devis_figes` (l. 19629) : 11 colonnes, dont les 4 du document.
  `fige_le_bloc()` (l. 19658) : à l'insertion, l'empreinte doit être celle
  de SA photo ; ensuite, **seules les quatre colonnes du document** changent
  ; un bloc ne se retire qu'avec son devis.
- `fige_le_devis()` (l. 19757) — voir §2.1.
- `fige_la_ligne_de_devis()` (l. 19802) et `fige_la_ventilation()`
  (l. 19836) : toute écriture d'une ligne ou de la ventilation d'un devis qui
  n'est pas un brouillon est refusée (OP003), sauf quand le devis parent n'est
  plus visible (la cascade de sa suppression).
- `apercu_du_devis()` (l. 19866) et `valider_devis()` (l. 19956). Le
  numéro sort du compteur (l. 20092), APRÈS tous les refus.

**Le document (section 56)**

- L'espace privé `devis` et ses trois règles. **L'envoi exige `d.statut =
  'remis'`** (l. 20240) ; la suppression (l. 20252) est l'exception D5 de
  Q2.
- `ranger_le_document()` (l. 20290) : **`if d.statut <> 'remis' or not found
  then` OP034** (l. 20315).
- `mes_devis_en_liste()` (l. 20381) : `returns table (devis jsonb, etat
  text)`, trois états (`a_ranger`, `brouillon`, `valide`), triés dans cet
  ordre puis du plus récent au plus ancien, **201 au plus**. Un devis validé
  est « à ranger » dès que le fichier présent n'est pas celui qui a été rangé
  (même nom, même eTag, même taille).

**L'export et la suppression du compte**

- `mes_donnees()` (l. 20459) : `devis_emis` est `to_jsonb(x)` de chaque
  ligne de `devis` (l. 20609-20611) — **une colonne ajoutée à `devis` entre
  toute seule dans l'export** ; `mes_devis_valides` (l. 20713) rend les blocs
  figés de la même façon ; `numerotation_de_mes_devis` les compteurs.
  L'export compte 63 clés réparties sur deux `jsonb_build_object` (MESURÉ
  par lecture du corps) : il y a de la place, sous la borne de 50 clés par
  objet (l. 20444).
- `preparer_suppression_compte()` (l. 2728) prend la fiche pro en premier
  (CON-1), vide ce qui concerne les tiers, puis supprime la ligne `users`
  (l. 2799) : la fiche pro part en cascade, et avec elle **tous les devis,
  validés compris**, leurs lignes, leur ventilation, leurs blocs et le
  compteur. La fonction Edge `compte` vide ensuite l'espace `devis`
  (`supabase/functions/compte/index.ts:64`, `ESPACES`).

**L'instantané**

- `instantane_du_devis()` (l. 16782) construit l'objet `devis` par une liste
  NOMMÉE de colonnes (`jsonb_build_object`, l. 16831-16860), pas par
  `to_jsonb` : **une colonne ajoutée à `devis` n'entre PAS dans
  l'instantané** (LU), donc ni dans la page, ni dans l'empreinte, ni dans
  `champs-instantane.json`. C'est ce qui rend possibles les options du §2 et
  du §3 sans monter `VERSION_INSTANTANE`.

### 1.3 Les essais qui gardent tout cela (LU)

- `supabase/essais-section-55.sql` (1 854 lignes) : la validation, le
  figeage du devis, des lignes et du bloc ; la suppression d'un devis validé
  (cas 10 e, l. 726) ; **le cas 11 b quater (l. 831) change chaque colonne de
  `devis_figes` hors des quatre du document et en attend EXACTEMENT 7** ; le
  cas 16 d (l. 1255) relève les droits des deux tables de la section 55 ; les
  cas 22 à 22 ter (l. 1547-1596) éprouvent la porte D11.
- `supabase/essais-section-56.sql` (1 007 lignes) : l'espace, le
  rangement, la liste (cas 6, dont **6 d, l. 828 : « à ranger toujours en
  tête, le validé coupé en fin »** au-delà de 201), le catalogue (9 a : trois
  règles exactement sur l'espace `devis`).
- Les cinq procédures à deux sessions de la validation
  (`scripts/jouer-essais-sql.mjs:263-270`) et la parité
  `parite-cas-validation` (l. 244), engendrée par
  `scripts/generer-cas-validation.mjs` (64 gestes rejoués par les VRAIES
  fonctions, puis par les jumeaux de `src/data/devis-demo.js`).
- `scripts/verifier-atelier.mjs:513` fige `{ essais: 37, procedures: 9,
  parites: 3 }` : un essai ou une procédure de plus se DÉCIDE là.

### 1.4 Le téléphone (LU)

- `src/lib/devis.js` (9 887 lignes) : `STATUTS = ['brouillon', 'remis']`
  (l. 186), `PLAFOND_LISTE = 200` (l. 351), `rowToDevis` (l. 1982),
  `ETATS_DE_LA_LISTE = ['a_ranger', 'brouillon', 'valide']` (l. 8999),
  `trierCommeLaBase` (l. 9010), `TEXTES_DE_LA_VALIDATION` (l. 9054 : les
  pastilles « Brouillon », « Validé », « Document à ranger », « validé le % »,
  « · valable % à compter de cette date »), `estValide` (l. 9199),
  `etatDansMesDevis` (l. 9213), `compteDesDevis` (l. 9227),
  `pastilleDeLaListe` (l. 9250), `ligneDeSesDevis` (l. 9290),
  `phraseDesDevisDuClient` (l. 9319), `ligneDesDevisDeLaDemande` (l. 9339),
  `ficheDuDevisValide` (l. 9417), `rangerDansMesDevis` (l. 9579).
- **Une vingtaine de comparaisons écrites `statut === 'remis'` ou `!==
  'remis'`** (relevé par `grep`) : `devis.js` l. 9203, 9217, 9293, 9305,
  9322, 9343 ; `validation-devis.js` l. 164, 616, 626, 644, **655** (la relecture
  du bloc de « Ranger le document » exige `l.devis.statut === 'remis'`) ;
  `api.js` l. 3641 ; `OpusApp.js` l. **4669** (la porte unique : un devis
  dont le statut n'est ni `brouillon` ni `remis` **n'ouvre rien**) ;
  `devis-demo.js` l. 1083, 1091, 1110, 1150, 1292, 1347, 1358, 1377, 1394,
  1721.
- `src/screens/DevisScreen.js` (360 lignes) : la carte `CarteDevis` (l. 94)
  calcule `valide = etat === 'valide' || etat === 'a_ranger'` (l. 98) — **un
  état qu'elle ne connaît pas s'affiche comme un BROUILLON** (sans numéro,
  « Client à choisir ») ; `FOND_PAR_ETAT` (l. 88) ; le pied de la liste
  coupée (l. 266-274).
- `src/screens/FicheDevisValide.js` (788 lignes) : la fiche ; les boutons
  « Envoyer à votre client », « Ranger le document », « Rouvrir le
  document », « Supprimer ce devis » (l. 703-722) ; la feuille de
  suppression (l. 724-739). **Sa « colle » est figée ENTIÈRE par la
  vérification 4b.19 de `scripts/verifier-devis.mjs` (l. 24569-24849)** :
  les formes de quatre fonctions, ses effets, chaque place qui nomme un geste
  de l'envoi, la liste fermée de ses `api.<nom>`, ses imports, et
  `VoletEnvoi.js` en entier.
- `src/screens/SaisieDevisScreen.js` (3 719 lignes) : un brouillon NEUF
  naît avec un identifiant choisi par le téléphone (l. 879), des `valeurs`
  d'en-tête et ses liens (`demande`, `urgence`, l. 886-888) — et **aucune
  ligne** (`useState([])`, l. 890) : chaque ligne part ensuite, une par une,
  par la file d'écriture.
- `src/lib/api.js` (7 443 lignes) : `mesDevis` (`mesDevisSupabase`
  l. 3883, la liste puis les liens puis la projection du bloc),
  `unDevisValide` (l. 4038), `supprimerDevisValide` (l. 4131 : le PDF par son
  chemin calculé, PUIS le devis), `validerDevis` (l. 4197),
  `rangerLeDocument` (l. 4245), `relireLeBloc` (l. 4365).
- `src/OpusApp.js` (6 123 lignes) : `chargerDevis` (l. 4370), `ouvrirDevis`
  (l. 4566, qui refuse d'ouvrir la saisie d'un devis qui n'est pas un
  brouillon lu, l. 4573), `rangerDevis` (l. 4599), `devisValideSupprime`
  (l. 4648), **`ouvrirUnDevis` (l. 4663-4670)**, `poserFicheDuDevis`
  (l. 4676) ; les écrans l. 5727, 5755, 5781.
- `src/data/devis-demo.js` (1 837 lignes, chargé seulement sous `__DEV__`) :
  les jumeaux de la base ; `etatDe` (l. 1090) redit la règle de
  `mes_devis_en_liste`.

### 1.5 Les contrôles qui toucheront 2c-5 (LU)

- `scripts/verifier-devis.mjs` (24 853 lignes) : **l. 4541-4558 exige que
  `devis_statut_check` porte EXACTEMENT `brouillon` et `remis`** ; l. 4162
  compare `STATUTS` à la contrainte ; l. 5049 tient la liste FERMÉE des
  fonctions `security invoker` du devis ; **l. 6050 fige la forme ENTIÈRE de
  `mes_devis_en_liste`** ; l. 18232 fige `ETATS_DE_LA_LISTE` ; 4b.19 fige la
  fiche (plus haut).
- `scripts/verifier-legal.mjs` : la règle « Vos tarifs et vos prix » liste,
  table par table, les fonctions qui ont le droit de les nommer (`LISTES`,
  l. 934-993) ; **`DEVIS_NOMME` (l. 835) ne reconnaît que `devis`,
  `devis_lignes` et `devis_tva`** : une table neuve `devis_<quelque chose>`
  ne serait couverte par aucune entrée (le trait de soulignement est une
  lettre de mot — la leçon L8 du banc de 2c-3b-1) ; `EXCEPTIONS_C16`
  (l. 1107) nomme les deux seules fonctions `security definer` qui ont le
  droit de nommer une table de prix (`ranger_le_document`, `valider_devis`).
- `scripts/verifier-lectures.mjs` l. 1056-1080 : la liste fermée des
  fonctions `security definer`.
- `scripts/generer-cas-validation.mjs` + `supabase/cas-validation.json` (la
  parité des gestes) et `scripts/mesure-devis.mjs` (au navigateur, hors de
  `npm run verifier`).

---

## 2. Ce qu'un changement d'état d'un devis validé demande

### 2.1 Ce que `fige_le_devis` refuse aujourd'hui (LU, l. 19757-19800)

Sur `public.devis`, `before insert or update`, pour **tout rôle** (le
déclencheur est `security invoker` ; seul un superutilisateur qui fait taire
les déclencheurs passe) :

- **à l'insertion** : tout statut autre que `brouillon` (OP003) ;
- **sur un brouillon** : il reste brouillon, ou il passe à `remis` si le bloc
  figé existe ET qu'un compteur de son année couvre son rang — c'est ce que
  laisse derrière elle `valider_devis` ;
- **sur un devis validé** : TOUT est refusé, `statut`, `numero`, `annee`,
  `rang`, `remis_le`, `generation`, `modifie_le`, chaque colonne d'en-tête,
  chaque total — **sauf une seule porte, D11** : à profondeur de
  déclencheur ≥ 2 (une cascade), quand SEULS `client_id`,
  `quote_request_id` et `sos_request_id` changent, et seulement vers vide
  (l. 19786-19792). Ce test compare `to_jsonb(new)` et `to_jsonb(old)` moins
  ces trois clés : **toute colonne ajoutée à `devis` qui change sur un devis
  validé est donc refusée, quelle qu'elle soit** (DÉDUIT de la forme du
  test) ;
- **la suppression** du devis entier n'a aucun déclencheur : elle passe
  (Q2), et le bloc, les lignes et la ventilation partent en cascade.

Et les droits de colonne ferment déjà au téléphone toute écriture de
`statut` (49.7). Un changement d'état ne peut donc venir que d'une fonction
de la base (`security definer`), ou d'une colonne qu'on accorde — et, dans
les deux cas, d'une porte de plus dans le figeage si le fait vit sur `devis`.

### 2.2 Trois façons de ranger « accepté », « refusé », « expiré »

**« Expiré » ne se range nulle part** : rien ne s'exécute tout seul (§5), et
un statut rangé demanderait un travail planifié pour basculer. Il se CALCULE
à la lecture (§4). Restent « accepté » et « refusé », des faits que
l'artisan rapporte (le plan, lot 4 : « `accepte` est un fait juridique tracé
par le pro », D9 ; aucune acceptation tacite ni partielle).

| | A. le statut étendu sur `devis` (le plan d'octobre, lot 4) | B. une table à part, une ligne par devis validé | C. des colonnes sur `devis_figes` |
|---|---|---|---|
| ce que c'est | `devis_statut_check` passe à `('brouillon','remis','accepte','refuse')`, des dates `accepte_le`, `refuse_le` (et `signe_le` déclaré, borné) sur `devis` | `devis_suites` (nom à décider) : `devis_id` clé primaire, `pro_id`, l'issue (`accepte` ou `refuse`), la date que le client a signée (déclarée par l'artisan, bornée), la date de réception posée par la base ; clé étrangère COMPOSÉE `(devis_id, pro_id)` vers `devis (id, pro_id)` `on delete cascade` (le modèle du bloc figé) | `issue`, `issue_le` sur le bloc |
| le figeage | **une porte de plus dans `fige_le_devis`** (de `remis` vers `accepte` ou `refuse`, seulement ces colonnes, seulement par la fonction qui l'écrit) ; et `devis_remis_check` élargie (elle nomme `statut = 'remis'`) | **aucun changement** : le devis, ses lignes, sa ventilation, son bloc ne bougent pas. Le déclencheur de la table neuve vérifie que le devis est validé (et, si c'est décidé, qu'il n'est pas caduc, §4) | **`fige_le_bloc` élargi** (il n'accepte que les quatre colonnes du document) ; le bloc est « la photo », et y écrire un fait de la vie du devis les mélange |
| la base, ailleurs | la règle d'envoi de l'espace `devis` (l. 20240) et `ranger_le_document` (l. 20315) disent `= 'remis'` : un devis accepté AVANT d'avoir rangé son document ne pourrait plus le ranger (DÉDUIT) ; `mes_devis_en_liste` teste `brouillon` ; `valider_devis` teste `<> 'brouillon'` (sans effet) | `mes_devis_en_liste` lit la table pour dire l'issue (même signature : voir §6, piège 2) | `mes_devis_en_liste` lit le bloc (elle le lit déjà) |
| le téléphone | **la vingtaine de `=== 'remis'`** du §1.4 à revoir, un par un ; et **une version d'Opus déjà installée** (Opus Dev avant son `git pull`, une future « preview ») **n'ouvrirait plus un devis accepté** (`ouvrirUnDevis`, `OpusApp.js:4669`) | des lecteurs neufs, aucun ancien à changer : une version en retard ignore la clé nouvelle et lit le devis comme « Validé » (DÉDUIT : `estValide` et `etatDansMesDevis` retombent sur `statut`) | comme B |
| les droits | `statut` reste hors des droits du client : l'écriture passe par une fonction `security definer` (une exception de plus à C16 si elle lit une table de prix) | soit des droits de colonne (`insert (devis_id, pro_id, issue, signe_le)`) sous la RLS `mes_entreprises()`, la date posée par un déclencheur (`clock_timestamp()`) — la discipline de 49.7, sans `security definer` ; soit une fonction | aucun droit d'écriture sur le bloc aujourd'hui : une fonction `security definer` |
| l'export | automatique (`to_jsonb` de `devis`) | **une clé de plus** dans `mes_donnees()` (la règle : toute table ajoute sa ligne) | automatique (`mes_devis_valides`) |
| la suppression (Q2) et la cascade du compte | rien à faire | la clé étrangère `on delete cascade` emporte la ligne avec le devis, et avec le compte (DÉDUIT) | rien à faire |
| les essais et contrôles | essai 55 (le figeage, D11, le cas 11 a…), essai 56 (envoi, rangement), `verifier-devis` l. 4558 (« exactement deux valeurs ») et l. 4162, parité des gestes, jumeaux | un essai neuf (FIGES : 37 → 38), la parité des gestes, la forme figée de `mes_devis_en_liste` (l. 6050), `verifier-legal` (la table neuve hors de `DEVIS_NOMME`, à nommer EN LE DÉCIDANT), `verifier-lectures` si une fonction `definer` naît | **essai 55, cas 11 b quater** (il attend 7 colonnes), le texte exact de `fige_le_bloc` comparé par les contrôles |

**La lecture recommande B** (DÉDUIT). C'est aussi ce que demande la règle D5
du plan (`docs/PLAN-DEVIS.md`, tableau des D) : « un rattachement posé APRÈS
la remise ne vit pas dans la ligne `devis` ». Et le figeage, construit en
2c-3b, ne s'ouvre pas.

**Questions que B laisse au cahier** (pas à cette lecture) : une acceptation
saisie par erreur se retire-t-elle (un `delete` de la ligne, borné dans le
temps, ou jamais) ? Peut-on passer de « refusé » à « accepté » ? Que dit-on
du devis accepté que l'artisan veut SUPPRIMER — Q2 le permet aujourd'hui,
mais le plan (§10.3) rappelle que certains devis acceptés se gardent dix ans :
les deux décisions se contredisent pour un devis accepté.

---

## 3. « Refaire » — la version 2 d'un devis validé

### 3.1 D'où la copie part

- **Les lignes d'un devis validé sont toujours là** (LU) : seule la
  suppression du devis entier les emporte, et `fige_la_ligne_de_devis` les
  garde identiques à ce qu'elles étaient à la validation. Elles égalent donc
  `instantane.lignes` du bloc figé (DÉDUIT : l'instantané les lit, et rien ne
  peut les changer ensuite). **Copier depuis `devis_lignes` suffit**, en SQL
  typé ; l'instantané ne servirait qu'à refaire un devis dont les lignes
  auraient disparu, ce qui n'arrive pas.
- **L'en-tête se recopie par une liste NOMMÉE** : l'objet, le lieu, le
  délai, la retenue, la réduction, l'acompte (et sa nature, son échéance), la
  validité, « à quel titre » ET son témoin `pour_qui_client` (sans le
  témoin, la réponse ne vaut plus, 2b-2), les questions du chantier, la
  décennale, le prix du devis lui-même, les déchets, l'énergie. **Jamais** :
  `statut`, le numéro et sa date, les totaux (la base les recalcule), les
  dates, `generation`.
- **Ce qui ne doit PAS se recopier tel quel** : la confirmation du chantier
  neuf. `tient_le_devis()` pose `chantier_neuf_conso_le` à l'instant où la
  réponse DEVIENT vraie, à l'insertion comprise (bloc « 1 bis », l. 14934, LU) : copier
  « Oui » fabriquerait une confirmation datée du jour de la copie, sans que
  l'artisan ait revu la phrase de confirmation — et cette date est dans
  l'instantané de la version 2 (l. 16852). À laisser vide, ou à faire
  reconfirmer (DÉDUIT ; décision).
- **« Mon entreprise » et la fiche du client sont relues vivantes** par
  l'aperçu de la version 2 (l'instantané les lit au moment de SON aperçu) :
  la version 2 porte l'entreprise et le client d'aujourd'hui. Si la fiche du
  client a été supprimée depuis, `client_id` de la version 1 est vide (D11),
  et la version 2 naît sans client (le bloc de la version 1 garde son nom).

### 3.2 Les liens d'origine (D10)

D10 : « Refaire recopie les liens d'origine sur la version 2 ». Les trois
gardes de `tient_le_devis` s'appliquent à cette copie (DÉDUIT : elles jouent
à l'insertion quand le lien n'est pas vide) :

- OP013 : la fiche, la demande et l'urgence doivent toujours être à
  l'artisan ;
- **OP017 : la version 2 compte dans les 20 devis de la demande** ; vingt
  versions validées d'une même demande bloquent la vingt et unième, et la
  phrase dit « supprimez un brouillon » (§1.2) ;
- **OP020 : si le client a bloqué l'artisan (ou l'inverse) depuis**, la copie
  du lien est REFUSÉE (`tient_le_lien_du_devis`). D10 dit de recopier ; la
  base refusera. Il faut décider : refuser la version 2, ou la faire sans le
  lien.

La `source` (D3, figée après la création, l. 14955) : recopier celle de la
version 1 garde la cohérence avec les liens ; une valeur nouvelle
(« refaite ») changerait `devis_source_check`, `SOURCES` et leurs contrôles.

### 3.3 Le lien vers l'ancienne version : `remplace_id`

Il vit sur la NOUVELLE version, jamais sur l'ancienne (qui est figée). « Remplacé
par le n° … », sur l'ancienne, se lit à l'envers. Deux formes :

| | avec clé étrangère | sans clé étrangère |
|---|---|---|
| forme | composée `(remplace_id, pro_id)` vers `devis (id, pro_id)`, **`on delete set null (remplace_id)`** avec sa liste de colonnes (le précédent : `base_postes`, l. 17654-17655 ; PostgreSQL ≥ 15) | un `uuid` vérifié à l'insertion par un déclencheur (le devis remplacé existe, est validé, est à l'artisan) ; le précédent : `dechets_lieux` (un identifiant sans clé, filtré à la lecture) |
| le piège | **supprimer la version 1 (Q2) quand la version 2 est VALIDÉE serait REFUSÉ** : la cascade met `remplace_id` à vide sur un devis validé, et la porte D11 ne connaît que trois colonnes (§2.1) — OP003, avec la phrase « Ce devis est validé : il ne se modifie plus », sur un geste qui supprime un AUTRE devis. **La porte D11 doit apprendre `remplace_id`**, et l'essai 55 (cas 22) avec elle | un identifiant qui ne pointe plus nulle part après la suppression de la version 1 ; chaque lecteur doit le dire (« remplace un devis supprimé »), jamais planter |
| figeage | une ligne de plus dans `fige_le_devis` | aucun changement |

Deux règles de plus, quelle que soit la forme (DÉDUIT) :

- **l'identifiant de la version 2 est choisi par le téléphone**, comme pour
  tout brouillon : deux appuis rapprochés, ou un renvoi après un délai,
  rendent 23505 au lieu d'une seconde version (la règle de 49.2) ;
- `remplace_id` **ne se modifie pas après la création** (ni droit
  `update`, ni changement accepté par un déclencheur).

### 3.4 Le numéro et le numéro de version

- La version 2 est un BROUILLON : **elle n'a pas de numéro avant SA
  validation**, et elle prend alors le rang suivant du compteur de son année
  (`DEV-2027-0001` peut remplacer `DEV-2026-0003`). Un suffixe (« -v2 »)
  n'est pas possible : `devis_remis_check` impose la forme exacte du numéro
  et les deux index uniques le tiennent (LU, l. 14359-14364, 15886-15887).
- « Version 2 » : soit calculée en remontant la chaîne (cassée quand une
  version est supprimée), soit posée par la base à la création (`1 + la
  version du devis remplacé`) — une colonne qui a un lecteur dès sa
  livraison (la fiche, la liste).
- **L'imprimer sur la page** (« Ce devis remplace le devis n° … ») est un
  fait de l'instantané : `VERSION_INSTANTANE` 3 → 4, `instantane_du_devis`
  réécrite, `champs-instantane.json`, un triplet de plus dans
  `rendus_acceptes()`, la composition et le gabarit qui montent, les
  références des pages, B.15, la parité de l'instantané, l'essai
  49-instantane, et les deux règles de livraison de 2c-3b (le compte des
  devis « à ranger » avant de monter une version). La lecture recommande de
  ne PAS l'imprimer en 2c-5 (décision).

### 3.5 Le mécanisme : une fonction de la base, plutôt que le téléphone

| | une fonction SQL `refaire_devis(p_devis, p_nouveau)` | le téléphone recopie par la file d'écriture |
|---|---|---|
| ce que c'est | `security invoker` (les politiques et les gardes OP013, OP017, OP020 jouent sous l'artisan) : le devis neuf, puis ses lignes en UN ordre, `generation` en millisecondes ; elle rend l'identifiant ; l'application ouvre la saisie par la porte existante (`ouvrirDevis({ id, statut: 'brouillon' })`) | un `insert` de l'en-tête, puis UNE requête par ligne (la file n'a qu'une requête en vol) |
| atomique | oui : tout ou rien | non : une coupure laisse une version 2 à moitié recopiée |
| durée | 500 lignes insérées d'un coup : « moins d'une demi-seconde » sur PostgreSQL 16 sous le verrou du recalcul (commentaire l. 15120, LU) ; sur la vraie base, un ordre de 500 lignes refusé par OP014 a pris 612 ms (CLAUDE.md, lot 1, MESURÉ alors) | 60 lignes = 60 allers-retours, de l'ordre de la dizaine de secondes sur un réseau de chantier (DÉDUIT) |
| coût | une fonction de plus dans les listes fermées des contrôles ; si elle est `invoker`, `remplace_id` doit entrer dans les droits `insert` de 49.7, et `verifier-devis` compare cette liste à ce que l'application envoie (49.7, l. 15819-15820) | la saisie apprend à naître avec des lignes (elle naît vide, l. 890) |

**La lecture recommande la fonction SQL** (DÉDUIT). Son texte ne contient
aucun ordre qui commence par `drop` ou `delete` : le connecteur l'accepte.

---

## 4. La caducité — « expiré »

- **La règle** : la validité court depuis la date du devis, celle de la
  validation (`AIDE_VALIDITE`, `devis.js:2756` ; la date imprimée est le jour
  de Paris de `remis_le`, et c'est aussi `instantane.jour`, posé par la même
  transaction, LU l. 20092-20103). **La page n'imprime aucune date de fin**
  (« Valable 30 jours ») : la fin est un CALCUL. Le plan (lot 4) écrit : « un
  devis qui expire aujourd'hui n'est pas encore expiré ». Une lecture
  possible : valable jusqu'au jour de Paris de `remis_le` + `validite_jours`
  INCLUS, caduc le lendemain (DÉDUIT ; « J+N » ou « J+N−1 » est une question
  de droit — art. 1117 du code civil —, au juriste ou au propriétaire).
- **Chaque devis validé a une validité** : le motif `devis_validite` de
  « Pour le remettre » bloque la validation sans elle (LU, `devis.js:5179`,
  le miroir du rang 6 de `motifs_refus_remise`) ; et sur un devis validé,
  `validite_jours` ne bouge plus (figeage).
- **Où la calculer** :
  - **la base fait foi** : `(now() at time zone 'Europe/Paris')::date >
    (remis_le at time zone 'Europe/Paris')::date + validite_jours` — la même
    horloge que le numéro et l'instantané (la règle « un fait qui engage est
    daté par la base ») ; dans `mes_devis_en_liste` pour la liste, et dans
    le déclencheur de l'acceptation si « refuser d'accepter un devis caduc »
    est décidé (le plan, lot 4) — avec un garde-fou : un client qui a signé
    AVANT la fin, et dont la réponse arrive après, a accepté à temps ; c'est
    la date de signature déclarée (bornée : pas avant le jour de la
    validation, pas après aujourd'hui) qui se compare à la fin, pas le jour
    de la saisie (DÉDUIT) ;
  - **le téléphone** recalcule pour l'affichage entre deux lectures
    (« valable jusqu'au … », « expire dans 3 jours ») et pour les jumeaux de
    la démonstration : par des chaînes « AAAA-MM-JJ » et `jourAParis`
    (`formats.js:506`), `joursEntre` (`formats.js:185`), jamais `new
    Date('2026-…')`. À minuit, les deux horloges peuvent différer : la
    réponse de la base l'emporte (la leçon « deux jours, deux horloges » de
    2b-3).
- **Un statut `expire` rangé** demanderait un travail planifié pour basculer
  (aucun n'existe, §5) et une porte de plus dans le figeage : la lecture le
  déconseille.
- **« À relancer »** (le plan : « Quels devis dois-je relancer ? ») se
  calcule de la même façon : validé, sans issue, pas caduc. **Il n'existe
  aucune date d'envoi** (décision Q2 du 22/12 : Opus ne garde aucune trace
  d'un envoi) : un délai de relance ne peut partir que de `remis_le`.

---

## 5. La purge des devis jamais acceptés, à un an

### 5.1 Ce qui existe (MESURÉ)

- **Rien ne s'exécute tout seul** : `pg_cron` et `pg_net` sont disponibles,
  non installés ; aucune fonction Edge n'est planifiée. C'était déjà écrit
  dans le plan (`docs/PLAN-DEVIS.md` l. 2995 : « Le mécanisme est une
  décision du lot 4 »).
- **La base refuse d'effacer un fichier du stockage par SQL** : le
  déclencheur `protect_objects_delete` (par ordre, avant toute suppression
  dans `storage.objects`) lève « Direct deletion from storage tables is not
  allowed. Use the Storage API instead. » (code 42501), sauf si le réglage
  `storage.allow_delete_query` vaut `true`. Le modèle local
  (`local-prelude.sql`) n'a probablement pas ce déclencheur (DÉDUIT, non
  relu) : un essai local qui effacerait `storage.objects` ne prouverait rien
  sur la vraie base.
- **Supabase Vault est installé** : un secret (la clé de service) peut y
  vivre pour qu'un travail planifié appelle une fonction Edge.
- **Il n'y a rien à purger** : 0 devis validé sur la vraie base. Le premier
  devis validé d'un vrai client ne peut pas avoir un an avant fin 2027
  (DÉDUIT).
- **Les textes ne promettent aucune durée** (LU, `src/data/legal.js:737` :
  « aucune durée de conservation d'un devis […] promettre une durée qu'aucun
  code ne tient serait faux »).

### 5.2 Les mécanismes possibles

| | ce que c'est | ce qu'il coûte | ce qu'il laisse |
|---|---|---|---|
| **P1 — `pg_cron` + `pg_net` + une fonction Edge** | un travail planifié appelle chaque nuit une fonction Edge (`purge`), qui retire le PDF par l'API du stockage, PUIS le devis (l'ordre de Q2 et de `supprimerDevisValide`) ; la voie que décrit la documentation de Supabase, « Scheduling Edge Functions » (LU : son titre et son adresse, par la recherche de la documentation) | installer deux extensions (une décision du propriétaire, une migration), un secret dans Vault (à poser par lui, jamais dans la conversation), une fonction Edge et son déploiement, ses essais | la fonction Edge supprime par l'API (supabase-js, clé de service) : **aucun `delete from` dans le texte d'une migration**, donc rien que le connecteur refuse (la règle du 03/10) |
| P2 — `pg_cron` seul, en SQL | une fonction SQL supprime les devis | — | **les PDF restent** (le déclencheur `protect_delete`) : rejeté. Et un corps de fonction qui contient une ligne `delete from …` ne passe pas par le connecteur : il se colle dans l'éditeur SQL (la leçon de `preparer_suppression_compte`, et ses fins de ligne Windows) |
| P3 — le téléphone purge en ouvrant « Mes devis » | la liste supprime elle-même ce qui a plus d'un an, par le chemin de Q2 | aucun serveur | un compte qui n'ouvre plus Opus garde ses devis pour toujours : la durée n'est pas tenue (DÉDUIT) |
| P4 — un planificateur extérieur | une tâche GitHub Actions appelle la fonction Edge | un secret hors de Supabase ; un « Run failed » par e-mail à chaque panne | dépend d'un service extérieur au projet |

**La lecture recommande P1** (DÉDUIT), et une **sous-étape à part**,
séparable de l'écran : elle ne pèse rien sur le téléphone (§7), elle n'est
pas urgente, mais elle doit exister avant le premier anniversaire d'un vrai
devis validé, et avant que la politique de confidentialité dise « un an ».
Sa sélection doit être une fonction de la base exécutable par le seul rôle de
service (jamais par un client), et **elle a besoin des issues du §2** : sans
« accepté », tout devis validé serait « jamais accepté », et serait effacé à
un an.

**Ce que la décision « Un an, puis effacé » ne dit pas encore**
(`docs/PLAN-DEVIS.md` l. 3416) : un an à partir de quoi (`remis_le`, la fin
de validité, un refus) ; si un brouillon jamais validé est concerné ; si la
version 1 d'un devis dont la version 2 a été acceptée se garde ; et ce que
dit « Mes devis » quelques jours avant (rien n'oblige à prévenir, DÉDUIT).
Le compteur, lui, reste : un numéro n'est jamais redonné.

---

## 6. Les pièges déjà connus que 2c-5 rencontrera

1. **Une version d'Opus en retard lit la base nouvelle.** La migration part
   AVANT le `git pull`, et une « preview » a son code figé : entre les deux,
   l'application d'avant lit ce que la base nouvelle rend. Un statut nouveau
   n'ouvre rien (`OpusApp.js:4669`) ; un état de liste nouveau s'affiche
   comme un brouillon (`DevisScreen.js:98`). D'où : **ne pas changer les
   valeurs que lit l'ancienne application** (`statut`, `etat`) ; ajouter des
   CLÉS (DÉDUIT).
2. **`mes_devis_en_liste` ne peut pas changer de forme de retour par le
   connecteur.** `returns table (devis jsonb, etat text)` : ajouter une
   colonne de sortie change le type rendu, que `create or replace` refuse ;
   il faudrait `drop function`, que le connecteur refuse (un ordre qui
   commence par `drop`). L'issue, la caducité et la version se rangent donc
   DANS `devis` (`to_jsonb(x.d) || jsonb_build_object(…)`), même signature —
   et la forme figée de `verifier-devis` (l. 6050) se recopie, en le disant
   (DÉDUIT de la règle du 03/10 et de PostgreSQL).
3. **La porte D11 ne connaît que trois colonnes** : toute clé étrangère `on
   delete set null` ajoutée à `devis` (comme `remplace_id`) fait refuser la
   suppression de l'autre côté sur un devis validé (§3.3).
4. **Le trait de soulignement est une lettre** : une table `devis_…` neuve
   n'est couverte ni par `DEVIS_NOMME` (`verifier-legal.mjs:835`) ni par
   aucune liste ; elle doit y entrer EN LE DÉCIDANT (la leçon L8, refaite en
   2b-5 et 2b-6). Et chaque fonction neuve entre dans les listes fermées :
   `FERMEE` (`verifier-devis.mjs:5049`), les fonctions `security definer`
   (`verifier-lectures.mjs:1056` et l'essai 49, cas 27 b), `LISTES` et
   `EXCEPTIONS_C16` (`verifier-legal.mjs`).
5. **Les essais comptent ce qui existe** : le cas 11 b quater de l'essai 55
   attend 7 colonnes au bloc ; `verifier-devis` l. 4558 attend exactement
   deux statuts ; `FIGES` attend 37 essais et 9 procédures. Toucher l'un se
   décide dans le même commit.
6. **La colle de la fiche est figée (4b.19)** : un import, un appel
   `api.<nom>` ou un effet de plus dans `FicheDevisValide.js` fait rougir
   4b.19, et sa forme se recopie en le disant. Passer les gestes nouveaux
   par des rappels fournis par `OpusApp` (comme `onSupprime`) laisserait la
   colle intacte (DÉDUIT : 4b.19 ne fige ni les props ni le rendu des
   boutons, seulement les formes, effets, imports et appels qu'il nomme).
7. **Les dates** : comparer des chaînes « AAAA-MM-JJ », le jour de Paris,
   jamais `new Date('2026-…')` (minuit UTC) ; une date qui engage est posée
   par la base (`clock_timestamp()`), une date déclarée par l'artisan est
   bornée ; un contrôle de dates se lance dans plusieurs fuseaux (la leçon
   des Antilles du lot T).
8. **Le connecteur** refuse tout ordre qui COMMENCE par `drop` ou `delete`,
   même dans un corps de fonction : une purge écrite en SQL se colle dans
   l'éditeur, et on la relit par son md5 APRÈS avoir retiré les retours
   chariot (la pièce du 17/12).
9. **Un ménage incomplet se dit** : la purge retire le PDF d'abord, le devis
   ensuite, et ne supprime pas le devis si le PDF n'est pas parti ; elle
   compte ce qu'elle a fait et dit ce qu'elle n'a pas pu faire (la leçon des
   pièces jointes du 04/10, et « Ménage incomplet » de la fonction `compte`).
10. **Le plafond de 20 devis par demande** compte les versions validées, et
    sa phrase conseille de supprimer un brouillon (§1.2).
11. **Le blocage** refuse la copie d'un lien vers la demande d'une personne
    en blocage (OP020, §3.2), et `valider_devis` refuse ensuite de valider
    (OP031, une politesse : LU l. 20058).
12. **La liste à 200** : les brouillons passent devant les devis validés
    (essai 56, cas 6 d) ; la relecture CODE-2 de 2c-3b-4a l'a laissé
    (« Plus tard », 15/12). Plus d'états (à relancer, accepté, refusé,
    caduc) rendent l'ordre plus important : c'est l'ordre de la BASE qui
    décide de ce qui est coupé.
13. **Q2 et la conservation se contredisent pour un devis accepté** :
    supprimer « en entier » un devis accepté que la loi peut obliger à garder
    (le plan, §10.3). À décider avant d'enregistrer la première acceptation.
14. **Une acceptation enregistrée par l'artisan n'est pas une signature** :
    le plan (lot 4, art. 1366) interdit d'écrire « signé électroniquement » ;
    la signature dans Opus est un lot à part, après 2c-5.
15. **La version 1 reste une offre** tant que sa validité court : en faire
    une version 2 ne la retire pas (DÉDUIT de l'art. 1116 du code civil, cité
    par le plan l. 496) ; l'écran ne doit pas la dire « annulée ». Au
    juriste.
16. **PostgreSQL** : la vraie base est en 17.12 (MESURÉ), les essais tournent
    sur 16 ; les verrous d'une migration nouvelle se mesurent sur 16 et se
    disent « non mesurés en 17 ».
17. **Une table neuve naît sans MAINTAIN** depuis M1d (constaté en 2b-5 et
    2b-6) : ses droits se relisent en valeur absolue après la migration.
18. **« Validé » ne veut pas dire « envoyé »** (Q2 du 22/12) : aucune
    fonction de 2c-5 ne peut s'appuyer sur une date d'envoi.

---

## 7. Le poids

### 7.1 Les chiffres (MESURÉ ou LU)

- **8 201 642 octets** : le `.hbc` iOS publié, mesuré par GitHub sur
  `ac1e2f5` (CLAUDE.md, 2c-4). `git diff ac1e2f5 HEAD -- src App.js index.js
  package.json` est VIDE (MESURÉ) : le paquet n'a pas changé depuis.
- L'alarme : `PLAFOND_HBC_IOS = 8 227 733` (`scripts/lire-exports.mjs:163`) ;
  la règle : `SEUIL_POUR_PREVENIR = 15 000` (l. 172).
- **Marge : 26 091 octets ; avant la règle « on prévient AVANT » :
  11 091 octets.**

### 7.2 Ce qu'ont coûté les étapes à écran (LU dans CLAUDE.md, rapproché)

| étape | coût du `.hbc` iOS |
|---|---|
| M1 (trois présentations) | +19 755 |
| 2c-3b-2 (la page validée), avant allègement | +29 775 (8 090 495 → 8 120 270) |
| **2c-3b-4a (« Mes devis » en trois états, la fiche, la suppression)** | **+47 059** (8 112 711 → 8 159 770) |
| 2c-3b-4b (le bouton, la chaîne), sans pC | environ +113 000 (DÉDUIT : 8 074 219 + 198 651 − 8 159 770) |
| 2c-4 (l'envoi, avec le paquet `react-native-share`) | +127 423 |

### 7.3 Ce que coûterait 2c-5 (DÉDUIT)

- **Ce qui ne pèse rien sur le téléphone** : tout le SQL (la table, les
  fonctions, la caducité, la sélection de la purge), la fonction Edge de la
  purge, les jumeaux de la démonstration (`devis-demo.js` n'est chargé que
  sous `__DEV__`), les essais et les contrôles.
- **Ce qui pèse** : les pastilles et le compte de « Mes devis » (de nouveaux
  états), la feuille « accepté / refusé » (la date de signature, un
  calendrier déjà existant), le bouton « Refaire » et son attente, la ligne
  « valable jusqu'au … » et « remplacé par … » sur la fiche, les textes (en
  UTF-16 dans le paquet : deux octets par caractère dès qu'il y a un accent),
  les fonctions d'API. L'étape la plus proche est 2c-3b-4a (+47 059).
  **Estimation : de 25 000 à 60 000 octets**, et la taille n'est pas
  additive (des sauts de ±11 000 octets pour un seul littéral, mesurés en
  M1 bis).
- **Donc** : 2c-5 franchira très probablement la règle des 15 000, et
  probablement l'alarme elle-même. **La décision se prend au DÉBUT**, comme
  le 14/12. Les voies déjà connues :
  1. **relever l'alarme** — décidé une fois (« Relever l'alarme
     (Recommandé) », 14/12 : de 8 127 733 à 8 227 733) ; ce n'est pas une
     limite d'Apple ;
  2. **sortir du paquet publié le CODE de la démonstration sans `.env`**
     (les jumeaux `*Demo` d'`api.js` et ce qui les appelle ; les DONNÉES en
     sont déjà sorties en M2) — environ −103 000 octets mesurés le 11/12
     dans un clone (CLAUDE.md, 2c-3b-2, X5), à remesurer ; une décision de
     produit (Opus publié sans `.env` n'aurait plus de démonstration) ;
  3. **mettre le plus possible dans la base** (la caducité, l'ordre, la
     copie de « Refaire ») et garder l'écran mince : c'est déjà ce que
     recommande cette lecture, et cela réduit le coût, sans le supprimer.
- À remesurer AVANT de construire (les quatre exports et `lire-exports`,
  `TMPDIR` sous `/dev/shm`, le même d'une mesure à l'autre — la leçon de
  2c-3b-4b) : cette lecture n'a lancé aucun export, pour n'écrire aucun
  fichier hors de ce document.

---

## 8. Ce que cette lecture n'a PAS fait

- Aucun essai SQL rejoué, aucun export, aucune mesure au navigateur : les
  chiffres de poids viennent de GitHub et de CLAUDE.md.
- Le droit (art. 1116, 1117, 1366 du code civil ; la conservation ; ce que
  vaut une acceptation rapportée par l'artisan) n'est que cité par le plan :
  c'est l'objet d'une autre lecture.
- `local-prelude.sql` n'a pas été relu pour savoir s'il imite
  `storage.protect_delete`.
- La documentation de Supabase sur la planification n'a été lue que par son
  titre et son adresse (la recherche du connecteur), pas son contenu.
- Rien n'a été écrit sur la vraie base ; aucun contenu de devis n'a été lu.
