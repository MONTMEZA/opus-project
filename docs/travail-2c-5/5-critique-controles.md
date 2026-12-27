# 2c-5 — Critique adverse du cahier v1 : LES CONTRÔLES, LES ESSAIS ET LE BANC

Écrite le 27/12/2026 sur `5d44ce4`, contre `docs/travail-2c-5/4-cahier-v1.md`
(cité « cahier §x ») et les lectures du même dossier
(`2-lecture-code.md`, citée « lecture 2 »). Rien n'a été écrit dans le dépôt
hors de ce fichier.

**Ce que j'ai lu** : le cahier entier ; `scripts/verifier-devis.mjs` (les
sections 12 bis, 12 ter, les droits de colonne, « le seul écrivain », la
liste fermée `FERMEE`, la forme figée de `mes_devis_en_liste`, 4b.17,
4b.19, les cas de `rangerDansMesDevis`) ; `scripts/verifier-legal.mjs`
(`DEVIS_NOMME`, `LISTES`, `CLASSEMENT`, la CGU « Vos devis » mot pour mot,
`PHRASES_2C4`, `EMPREINTES_2C4`, la section des empreintes, la règle des
durées) ; `scripts/verifier-lectures.mjs` (la liste fermée `security
definer`, les empreintes de `mes_donnees`) ; `scripts/generer-cas-validation.mjs`
(gardes de couverture, garde d'écriture, stabilité) ;
`scripts/jouer-essais-sql.mjs` (le normaliseur, `datesInexpliquees`, les
procédures, les parités) ; `scripts/verifier-atelier.mjs` (`FIGES`, les deux
copies du plafond) ; `scripts/lire-exports.mjs` ; `supabase/schema.sql`
(`fige_le_devis`, `mes_devis_en_liste`, `idx_devis_id_pro`) ;
`supabase/essais-section-55.sql` (le chemin de l'éditeur SQL, cas 11 g),
`essais-section-49-instantane.sql`, `essais-section-51d.sql` (J1 quater) ;
`src/lib/devis.js` (`ETATS_DE_LA_LISTE`, `trierCommeLaBase`,
`rangerDansMesDevis`), `src/OpusApp.js:4600`, `src/lib/api.js` (le précédent
du lot P : `rowToPoste`).

**Ce que j'ai mesuré** (tout dans `/dev/shm/crit25/`, effacé à la fin ; les
scripts du banc dans `/tmp/claude-0/s/356276643999/scratchpad/bench2.sql`
et `bench3.sql`) :

- un clone de `5d44ce4` (`git clone`, `node_modules` en lien) :
  `node scripts/verifier-devis.mjs` sur le clone intact → code 0, aucun ✘ ;
  puis cinq sabotages et un prototype de `refaire_devis`, chacun dans son
  clone (CONTROLES-3, CONTROLES-11) ;
- `node` : la perte des microsecondes d'un `timestamptz` relu par
  `new Date(...)` (CONTROLES-5) ; la garde d'écriture de la parité sur une
  date sans heure (CONTROLES-1) ;
- le compte des clés de l'export dans `schema.sql` (CONTROLES-10) ;
- une grappe PostgreSQL 16 PRIVÉE (socket sous `/dev/shm`, aucun port), le
  prélude local et `schema.sql` chargés (51 tables, 0 erreur) ; un prototype
  de `rangement_du_devis` sous la RLS, appelé comme le cahier le décrit, à
  1 000, 5 000 et 20 000 devis (CONTROLES-7). Arrêtée par moi à la fin.

**Aucune lecture de la vraie base** : rien dans cet angle ne la demandait
(les chiffres de la vraie base viennent de la lecture 2).

Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande et résultat),
**DÉDUIT**. Gravité : **grave** (perte de données, affichage faux, sécurité,
ou une décision du cahier qui ne tient pas), **moyen**, **mineur**.

---

## En bref

14 constats : **1 grave**, **9 moyens**, **4 mineurs**.

Les trois plus importants :

1. **CONTROLES-1 (grave)** — la parité `cas-validation` telle que prévue
   (§7.4 : « `rangement_du_devis` pour chaque case avec le `jour` que la base
   a rendu ») range dans un fichier commité des DATES qui dépendent du jour
   du passage (`jour`, `fin_validite`, `accord_le`, les dates des phrases
   d'OP035). La garde d'écriture du générateur ne voit que les horodatages,
   pas une date seule (MESURÉ). Le lendemain du commit, `--verifier` rend un
   autre texte : GitHub rougit sur un dépôt immobile, et le propriétaire
   reçoit « Run failed ». Le jumeau de la démonstration, jugé au jour du
   passage de `npm run verifier`, rougit aussi.
2. **CONTROLES-3 (moyen)** — huit contrôles fermés existants rougiront à la
   construction, et le cahier n'en nomme qu'un (`FERMEE`). MESURÉ avec un
   prototype de `refaire_devis` : 12 ter (« qui ÉCRIT les tables du devis »),
   la liste fermée des `grant`/`revoke`, et `LISTES` de `verifier-legal`
   rougissent ; LU pour les autres (les empreintes de `mes_donnees`, la clé
   fermée de l'export, la fin de la CGU, deux empreintes de 2c-4, `CLASSEMENT`).
   Un contrôle qui rougit sans avoir été annoncé se « répare » à la hâte :
   chacun doit être une décision écrite, avec sa forme.
3. **CONTROLES-7 (moyen)** — « un appel de `rangement_du_devis` par ligne,
   201 au plus » (§4.5) est faux : le total de chaque case, compté par une
   fenêtre AVANT la coupe (T16), demande la case de TOUS les devis. MESURÉ
   sous la RLS : environ 0,3 ms par devis pour un prototype plus simple que
   le vrai, soit 5,0 à 5,6 s de plus à 20 000 devis, en plus des 1,1 à 1,7 s
   de la liste d'aujourd'hui — près des 8 s où la vraie base coupe une
   requête.

---

## Les constats

### CONTROLES-1 — grave — La parité range des dates du jour : GitHub rougit le lendemain

**Ce que dit le cahier.** §7.4 : « `parite-cas-validation` :
`scripts/generer-cas-validation.mjs` rejoue les gestes nouveaux par les
VRAIES fonctions (noter chacune des trois réponses, changer, retirer, chaque
détail d'OP035, une écriture tardive, `rangement_du_devis` pour chaque case
avec le `jour` que la base a rendu…), puis par les jumeaux de
`src/data/devis-demo.js` ». §4.5 : `rangement_du_devis` rend
`"jour": "2026-12-28", "fin_validite": "2027-01-09"`.

**Ce qui est faux.**

1. Le générateur fait jouer la VRAIE base, à l'heure du passage. Tout ce que
   `rangement_du_devis` rend pour un devis validé pendant le passage dépend
   donc du jour : `jour` (aujourd'hui à Paris), `fin_validite` (aujourd'hui +
   N), la case (`en_attente` ou `sans_suite` selon le jour), et les dates
   écrites dans les phrases d'OP035 (`avant` : « le % », la date du devis ;
   `caduc` : deux dates). Le fichier commité change donc chaque jour.
2. La garde d'écriture ne le refuse pas. LU `scripts/generer-cas-validation.mjs:662-673` :
   elle refuse `/[0-9]{4}-[0-9]{2}-[0-9]{2}[T ][0-9]{2}:[0-9]{2}/` (un
   horodatage), `DEV-AAAA-` et un identifiant réel. MESURÉ (`node`) : la
   chaîne `{"jour":"2026-12-28","fin_validite":"2027-01-27"}` passe
   (`false`) ; un `note_le` (`2026-12-28T10:00:00.123456+00:00`) est refusé
   (`true`). Son texte de présentation (`LISEZ_MOI`, l. 644-654) dit pourtant
   « Aucun numéro ni aucune année en clair » : la garde ne tient pas ce
   qu'elle annonce pour les dates.
3. La « stabilité » (deux passages, un seul texte, l. 656-660) se joue dans la
   même minute : elle ne voit pas ce qui change d'un jour à l'autre.
4. Le jumeau : `verifier-devis` rejoue la suite sur les jumeaux de
   `devis-demo.js` à chaque `npm run verifier`. S'il calcule la fin de
   validité au jour du téléphone (`jourAParis()`), il rend, le lendemain,
   autre chose que le fichier : `npm run verifier` rougit aussi (DÉDUIT du
   fonctionnement décrit par `LISEZ_MOI` et par le cahier §5.8).
5. Le cahier §4.11 a pris la leçon de 2c-E pour l'essai 57 (« des dates
   PASSÉES seulement »), pas pour la parité.

Conséquence : le premier commit de 2c-5a passe ; le suivant, un autre jour,
rend `parite-cas-validation` rouge dans le job `essais-sql` de GitHub, sur un
dépôt qui n'a pas bougé — exactement ce que `jouer-essais-sql.mjs:500-506`
dit vouloir empêcher pour les essais (« GitHub ne rougit pas un matin sur un
dépôt immobile »). La décision du §7.4 ne tient pas telle qu'écrite.

Et pour couvrir `sans_suite` (validité dépassée) et OP035 `caduc` / `avant`,
la parité a besoin de devis validés DANS LE PASSÉ : le cahier ne dit pas
comment le générateur les fabrique (voir CONTROLES-2, le chemin de
l'éditeur SQL).

**Preuve.** LU `generer-cas-validation.mjs:644-673` ; MESURÉ (`node`, les deux
chaînes ci-dessus) ; LU `jouer-essais-sql.mjs:476-526` (la règle des essais,
que la parité ne suit pas : elle compare des fichiers entiers).

**Ce que je propose.**

- Le générateur réduit chaque date à sa forme RELATIVE au jour que la base a
  rendu dans le même geste (`"J"`, `"J+30"`, `"J-40"`), y compris dans les
  phrases d'OP035 (« le J-3 ») ; `note_le` réduit à `"<horodatage>"` (il ne
  doit de toute façon pas entrer en clair).
- La garde d'écriture refuse AUSSI `\b[0-9]{4}-[0-9]{2}-[0-9]{2}\b` et
  `\b[0-9]{2}/[0-9]{2}/[0-9]{4}\b` (le `LISEZ_MOI` deviendra vrai).
- Le jumeau reçoit le jour du cas (`{ jour }` injecté), jamais l'horloge du
  téléphone, et rend la même forme relative.
- Les gestes « dans le passé » se fabriquent dans le décor en
  superutilisateur (le chemin de l'éditeur SQL, CONTROLES-2), avec des
  décalages ÉCRITS (`now() - interval '40 days'`) qui se réduisent en `J-40`.
- Des gardes de couverture nouvelles (le modèle de l. 591-642) : chaque case
  (`brouillon`, `en_attente`, `a_modifier`, `accepte`, `refuse`, `sans_suite`
  par `validite`, et par `remplace` en 2c-5b), chaque détail d'OP035
  (`non_valide`, `non_range`, `avant`, `futur`, `caduc`), une écriture
  tardive à 0 ligne, OP036 `accepte` et `non_valide`.
- À la construction, une fois : rejouer `--verifier` sous `libfaketime` à
  +1 jour et +40 jours (serveur et client), comme l'épreuve d'horloge de
  2c-E. Si le fichier change, la réduction est incomplète.

---

### CONTROLES-2 — moyen — L'essai 57 : ce qu'il affichera ne se figera pas, et le cahier ne dit pas comment poser un devis du passé

**Ce que dit le cahier.** §4.11 : l'essai 57 vérifie « `rangement_du_devis`
pour chaque ligne de la règle de la case » ; les instants fixés passent par
« des copies DÉRIVÉES de `rangement_du_devis` et du déclencheur
(`pg_get_functiondef` + `replace` de `now()`, exactement une fois, +
`\gexec`, la méthode du cas 10 bis de 2c-3a) » ; « un devis validé le 31/12
à 23 h 30 UTC » ; « des dates PASSÉES seulement ».

**Ce qui manque.**

1. **Ce qui sort de la vraie fonction ne se fige pas.** Pour un devis validé
   pendant le passage, `rangement_du_devis` rend `fin_validite` = aujourd'hui
   + N (30 jours, par exemple). Le normaliseur ne remplace une date de la base
   que si elle est à deux jours au plus du passage ; sinon `--figer` la
   REFUSE comme « inexpliquée » (LU `jouer-essais-sql.mjs:489-506` et
   `normaliseur`, l. 513-523 ; `datesInexpliquees`, l. 528). L'essai ne peut
   donc pas AFFICHER une fin de validité : il doit la COMPARER dans une
   cellule `…_attendu_t` (par exemple `r->>'fin_validite' =
   ((now() at time zone 'Europe/Paris')::date + 30)::text`), ou ne l'afficher
   que pour des devis aux dates ÉCRITES dans l'essai.
2. **« Un devis validé le 31/12 à 23 h 30 UTC » ne se pose pas tout seul.**
   `valider_devis` date un devis de `now()`. Le seul chemin est celui de
   l'éditeur SQL (LU `schema.sql:19757-19797`, `fige_le_devis` : un brouillon
   passe à `remis` si un bloc existe ET qu'un compteur couvre le rang ; le
   précédent est le cas 11 g de `essais-section-55.sql:866-876`). Il faut en
   plus respecter `devis_remis_check` (l'année = celle de Paris de
   `remis_le` : 2026 pour le 31/12/2025 à 23 h 30 UTC), et un bloc à la bonne
   empreinte (cas 11 g ter). Le cahier dit seulement « le prouve en forçant
   le cas par l'éditeur SQL » pour `validite_jours` vide (§4.4) — sans dire
   que le statut `remis` lui-même passe par ce chemin.
3. **Une copie dérivée sous un AUTRE nom n'est appelée par personne.** La
   méthode de 2c-3a crée une fonction voisine qu'on appelle soi-même. Ici :
   - le déclencheur `tient_la_suite_du_devis` est appelé par le déclencheur,
     pas par l'essai : la copie doit REMPLACER la fonction elle-même, dans un
     `begin … rollback` (un `create or replace` est annulé avec la
     transaction) ;
   - `mes_devis_en_liste` appelle `rangement_du_devis` PAR SON NOM : pour
     juger la LISTE (l'ordre, `total_zone`) à un instant fixé, c'est
     `rangement_du_devis` qu'il faut remplacer dans la transaction, pas une
     copie renommée.
4. **« `now()` exactement une fois »** : §4.4 écrit `v_depassee := (now() at
   time zone 'Europe/Paris')::date > v_fin` et rend aussi `jour`, « le jour de
   Paris que la base a utilisé ». Calculé par un second `now()`, le corps a
   deux `now()`, et la garde « exactement une fois » du cas 10 bis refuse la
   copie (DÉDUIT de la méthode décrite en CLAUDE.md, 2c-3a). Le déclencheur
   a la même exigence (`aujourd_hui`).

**Preuve.** LU (fichiers et lignes ci-dessus) ; DÉDUIT pour 3 et 4.

**Ce que je propose.** Écrire dans le cahier : (a) les cases qui jugent une
date du jour sont des cellules `_attendu_` ; (b) les devis du passé se posent
par le chemin de l'éditeur SQL (compteur, bloc à la bonne empreinte, puis
`statut = 'remis'`, `remis_le` littéral, année de Paris), dans un `begin …
rollback` ; (c) les copies dérivées REMPLACENT `tient_la_suite_du_devis` et
`rangement_du_devis` dans la transaction ; (d) `now()` lu une seule fois dans
chaque corps (`v_jour := …` puis réutilisé), et le contrôle de forme
(`verifier-devis`) l'exige ; (e) chaque date attendue écrite en toutes
lettres dans l'essai (`'2026-01-31'` pour un devis du 31/12/2025 à 23 h 30
UTC et 30 jours).

---

### CONTROLES-3 — moyen — Huit contrôles fermés rougiront, et le cahier n'en nomme qu'un

**Ce que dit le cahier.** §4.6 : `refaire_devis` « entre dans la liste
FERMÉE des fonctions `security invoker` du devis (`verifier-devis.mjs:5049`) ».
§7.1 à §7.3 listent les contrôles à étendre. Les autres contrôles fermés que
les objets nouveaux traversent ne sont pas nommés.

**Ce que j'ai MESURÉ** — un `refaire_devis` minimal (`security invoker`,
`insert into public.devis …` puis `insert into public.devis_lignes … select`,
ses `revoke`/`grant`), ajouté à la fin de la section 49 d'un clone :

| contrôle | résultat |
|---|---|
| `verifier-devis` 12 ter (l. 3705-3813) : « qui ÉCRIT les tables du devis — dans TOUT le fichier » — trois endroits permis (`recalcule_devis`, le rattrapage 49.6 ter, `valider_devis` comparée ENTIÈRE) | **✘** |
| `verifier-devis` : la liste fermée des `grant` / `revoke` (vers l. 4958) | **✘** |
| `verifier-devis` : `FERMEE`, les fonctions qui nomment `public.devis…` (l. 5049) | **✘** (le seul que le cahier annonce) |
| `verifier-legal` : `LISTES` (l. 934-993), « aucune fonction hors d’une liste fermée ne lit ces tables » | **✘** |

Code 1 pour les deux. Le cahier ne dit pas que 12 ter refuse toute écriture
d'une table du devis hors de trois endroits : `refaire_devis` en ajoute deux
(sur `devis` et sur `devis_lignes`), et `tient_la_suite_du_devis` LIT `devis`
et `devis_figes` (`LISTES` aussi).

**Ce que j'ai LU**, et qui rougira de la même façon :

- `verifier-lectures.mjs:1309` : l'empreinte SHA-256 du corps de
  `mes_donnees` (`8901e7ee…`) ; la clé `reponses_a_mes_devis` la change ;
- `essais-section-51d.sql:512` (J1 quater) : la liste FERMÉE des clés de
  l'export, « 53 » ; elle passe à 54, et l'oracle se refige ;
- `verifier-legal.mjs:4934-4935` : « la phrase approuvée de « Vos devis »
  FINIT la CGU » (`endsWith('n’en garde aucune trace.')`). Le cahier §6.2
  place la phrase nouvelle « À la fin de la condition « Vos devis » » :
  ce contrôle rougit, et `PHRASES_2C4` (l. 4893-4895) aussi si la phrase de
  2c-4 n'est plus « juste après » son fragment ;
- `verifier-legal.mjs:4947-4958` (`EMPREINTES_2C4`) : « Pourquoi, et sur
  quelle base » et « Ce que nous ne collectons pas », que le cahier §6.1
  change ; et la section des empreintes (`verifier-legal.mjs:2523-2699` :
  « Ce que nous collectons », « Combien de temps », `CE_QUI_EST_GARDE`) ;
- `verifier-legal.mjs:2842` (`CLASSEMENT`) : chaque table de `public` doit y
  être rangée ; `devis_suites` n'y est pas ;
- `verifier-devis` 12 bis : la liste fermée des `add column` (MESURÉ avec une
  colonne `suite` sur `devis` hors de la section 49 : refusée) ; les trois
  colonnes de 2c-5b y entrent en le décidant ;
- si Q7 = A (l'alarme relevée) : le plafond est écrit TROIS fois —
  `lire-exports.mjs:163`, `verifier-atelier.mjs:244` (la déclaration exacte
  attendue) et `verifier-atelier.mjs:394` (les faux paquets à plafond + 1).
  Le cahier §7.5 ne nomme que `lire-exports`.

**Pourquoi c'est un défaut du cahier** : chacun de ces contrôles est une
DÉCISION figée (la leçon « un contrôle qui fige une forme fige aussi son
défaut » vaut dans les deux sens). Annoncés, ils se mettent à jour avec leur
raison ; découverts en route, ils se « réparent » pour passer au vert. 12 ter
est le plus délicat : il compare ENTIÈRE `valider_devis` justement parce
qu'elle écrit les tables du devis ; `refaire_devis` mérite la même chose.

**Ce que je propose.** Une table « contrôles fermés qui changent » dans le
cahier §7, une ligne par contrôle ci-dessus, avec ce qu'on y ajoute et
pourquoi ; et, pour 12 ter, les deux ordres d'écriture de `refaire_devis`
comparés ENTIERS (comme `valider_devis`), plutôt qu'une simple permission
par nom.

---

### CONTROLES-4 — moyen — `remplace_id` dans le droit `insert` fait rougir « exactement ce que la base laisse écrire » ; et « le seul écrivain » ne voit pas `devis_suites`

**Ce que dit le cahier.** §4.6 : « `remplace_id` entre dans le droit
`insert` de 49.7, jamais dans `update` ». §7.1 : « les droits de
`devis_suites` comparés à ce qu'envoie `api.js` ».

**Ce qui est faux ou manque.**

1. `verifier-devis.mjs:5810-5835` exige que ce que l'application ENVOIE
   (`devisVersBase` à la création) soit EXACTEMENT ce que les droits de
   colonne permettent : « un droit sans colonne envoyée est une porte que
   personne n'utilise ». Or l'application n'enverra jamais `remplace_id` :
   c'est `refaire_devis` qui l'écrit, et il en a besoin dans le droit parce
   qu'il est `security invoker` (son `insert` s'exécute avec les droits de
   l'appelant). Le contrôle rougira (LU ; DÉDUIT du code du contrôle).
2. Ce droit ouvre une seconde porte, que le cahier ne nomme pas : un client
   modifié peut créer directement, par l'API, un brouillon `remplace_id =
   <devis validé>` sans passer par `refaire_devis` (un brouillon vide, sans
   ses lignes). Sans danger si `tient_le_devis` garde tout à l'INSERTION,
   quel que soit l'appelant — mais aucun cas de l'essai prévu ne le joue : la
   liste du §4.11 ne parle que de `refaire_devis`. Une garde écrite « seulement
   quand on vient de `refaire_devis` » (par `pg_trigger_depth()` ou un
   réglage de session) passerait tout l'essai.
3. « Le seul écrivain » (`verifier-devis.mjs:5837-5885`) et l'interdiction
   de `.upsert(` ne visent que `devis`, `devis_lignes` et `devis_tva` (la
   regex ne reconnaît que ces trois noms, entre guillemets ou apostrophes inverses). Un `upsert` sur
   `devis_suites` — qui rendrait l'écriture tardive impossible à conditionner
   (T12) — ne serait vu par rien (LU).

**Ce que je propose.**

- Dans le contrôle des droits, une exception NOMMÉE et unique :
  « `remplace_id` : écrit par `refaire_devis`, jamais par l'application »,
  et le contrôle exige que `devisVersBase` ne l'envoie JAMAIS.
- Dans l'essai 49-refaire, un cas « par l'API, sans `refaire_devis` » : un
  `insert` direct avec `remplace_id` vers un devis accepté → OP036 `accepte` ;
  vers un devis d'un autre → OP036 `non_valide` ; vers un devis à soi en
  attente → accepté, et `remplace_numero`, `remplace_jour` posés par la
  base. Et un sabotage : la garde limitée à `pg_trigger_depth() > 1`.
- Étendre « le seul écrivain » et l'interdiction de `upsert` à
  `devis_suites` (un seul écrivain : `noterLaReponse` et `retirerLaReponse`).

---

### CONTROLES-5 — moyen — L'écriture tardive (T12) : trois trous que les contrôles prévus ne voient pas

**Ce que dit le cahier.** T12 et §4.3 : `update … where devis_id = $1 and
note_le = $2`, `delete` de même ; « une création en double → 23505 ». §7.1 :
« la forme de `noterLaReponse` et de `retirerLaReponse` exige le filtre sur
`note_le` ». §4.11 : la procédure `reponse-tardive` : « une modification
conditionnée par `note_le` qui arrive après une plus récente ne touche
aucune ligne ».

**Ce qui manque.**

1. **La valeur doit voyager INTACTE.** PostgREST rend `note_le` avec ses
   microsecondes. MESURÉ (`node`) :
   `new Date('2026-12-28T10:00:00.123456+00:00').toISOString()` rend
   `'2026-12-28T10:00:00.123Z'`. Une lecture qui « range » la date (une
   conversion `new Date`, un jumeau de la démonstration qui stocke un objet
   `Date`) fait que `.eq('note_le', …)` ne correspond plus JAMAIS : chaque
   changement rend 0 ligne, l'écran dit « modifiée entre-temps », relit,
   reconvertit, et l'artisan ne peut plus ni changer ni retirer sa réponse.
   Un contrôle de FORME (« le filtre existe ») ne le voit pas. Le lot P a
   déjà ce piège et sa parade : `rowToPoste` garde `modifieLe` tel que reçu
   (LU `src/lib/api.js:4860-4880`), et `verifier-postes` le FAIT TOURNER avec
   des microsecondes (LU `scripts/verifier-postes.mjs:1828-1845`,
   `:2225-2238`). Le cahier ne le reprend pas.
2. **Un ajout tardif n'est pas couvert.** Un « Noter » resté en route, qui
   arrive après un « Retirer la réponse », RECRÉE la réponse : un `insert`
   n'a pas de condition, et la ligne n'existe plus, donc pas de 23505. C'est
   exactement le trou que le lot P a écrit pour la base de postes (« Un AJOUT
   tardif, lui, n'est pas couvert », CLAUDE.md, lot P, essai 50 cas 17). Le
   cahier T12 ne le dit pas, et ne le fait jouer par aucune procédure.
3. **La procédure prévue joue un cas séquentiel.** Le cas qui compte est
   celui où la modification tardive ATTEND le verrou de la plus récente, puis
   PostgreSQL réévalue sa condition sur la ligne nouvelle (et rend 0 ligne).
   La procédure `reponse-tardive` doit tenir le verrou dans la session 1
   pendant que la session 2 attend, comme les procédures du lot 1 (OP015).
4. **Deux sabotages ne se voient que dans une certaine forme.** S4 (« le
   déclencheur garde le `note_le` envoyé ») est INVISIBLE à un client : le
   droit de colonne refuse `note_le` (42501) avant le déclencheur. Il ne se
   voit qu'en écrivant comme `postgres` ou `service_role`. Et un sabotage
   manque : le déclencheur qui ne pose `note_le` qu'à l'INSERTION (pas en
   modification) — alors `note_le` ne bouge pas après un changement, et une
   écriture tardive passe ; seule la procédure le voit.

**Preuve.** MESURÉ (`node`, ci-dessus) ; LU (le précédent du lot P) ;
DÉDUIT pour 2 et 3 (la sémantique de `insert` et le réexamen d'un `update`
qui attend un verrou en lecture validée).

**Ce que je propose.** (a) `rowToReponse` garde `note_le` comme une
CHAÎNE ; `verifier-devis` FAIT TOURNER la lecture, puis le filtre, avec une
valeur à six décimales (le modèle de `verifier-postes`) ; le jumeau aussi ;
(b) T12 dit le trou de l'ajout tardif, et l'essai 57 le joue (la réponse
revient ; elle se voit et se retire de nouveau) ; (c) la procédure
`reponse-tardive` tient le verrou ; (d) S4 joué par un rôle sans droits de
colonne, et un S41 « `note_le` posé à l'insertion seulement ».

---

### CONTROLES-6 — moyen — La fin de validité est écrite quatre fois, et le banc ne la saborde que d'un côté

**Ce que dit le cahier.** §4.4 : `v_fin` dans `rangement_du_devis` ;
§4.3 : `caduc` juge `accord_le > jour_validation + validite_jours` dans le
déclencheur ; §4.4 et §5.1 : `finDeValidite` et `bornesDeLAccord` au
téléphone. Le banc S8 : « la fin de validité = jour + N − 1, dans la base ;
et (forme 2) dans le miroir seul ».

**Ce qui manque.**

1. La même règle vit dans DEUX corps SQL (le rangement, le déclencheur) et
   deux fonctions JavaScript. Une retouche d'un seul des deux corps SQL
   (`jour + N − 1` dans le déclencheur, pas dans le rangement) donne une case
   « en attente » et un `caduc` qui ne disent pas la même chose — sans que
   la parité le voie si les jumeaux suivent.
2. **« Une parité ne voit pas ce qui bouge des deux côtés à la fois »**
   (CLAUDE.md, 2b-3) : la base, le miroir ET `cas-validation.json` changés
   ensemble (la forme « décision » du sabotage) passent la parité par
   construction. S8 et S16 ne sont prévus qu'en « base » ou « miroir seul ».
   Ce qui verrait la forme « deux côtés » : la forme entière du corps (que le
   cahier prévoit), un oracle écrit en toutes lettres dans l'essai, et un
   oracle écrit en toutes lettres dans `verifier-devis` — pas une
   comparaison base / miroir.

**Ce que je propose.** Une seule fonction SQL, par exemple
`fin_de_validite(remis_le timestamptz, validite_jours integer) returns date`,
`language sql`, `immutable`, SANS `set search_path` (sinon elle n'est jamais
dépliée : CLAUDE.md, lot 1), appelée par le rangement ET par le
déclencheur ; sa forme entière figée ; dans l'essai, des paires littérales
(31/12/2025 23 h 30 UTC et 30 jours → `2026-01-31` ; un 25/10 et un 28/03,
les changements d'heure) ; dans `verifier-devis`, les mêmes paires pour
`finDeValidite`. Et au banc, S8 et S16 en forme « deux côtés » (base, miroir
et cas changés ensemble) : refusés par les oracles écrits, pas par la parité.

---

### CONTROLES-7 — moyen — « 201 au plus » est faux : la case se calcule pour TOUS les devis

**Ce que dit le cahier.** §4.5 : « chaque `devis` devient `to_jsonb(d) ||
jsonb_build_object('rangement', r || jsonb_build_object('total_zone',
count(*) over (partition by r->>'zone')))` » ; « **Le coût** : un appel de
`rangement_du_devis` par ligne, 201 au plus […] (DÉDUIT : à mesurer dans
l'essai avec 1 000 devis, sous une seconde attendue) ».

**Ce qui est faux.** La fenêtre `count(*) over (partition by r->>'zone')`
compte AVANT la coupe à 201 (c'est voulu, T16) : elle a besoin de `r`, donc
de `rangement_du_devis`, pour CHAQUE devis de l'artisan, et l'ordre de T16
(par case) aussi. Le coût croît avec le nombre total de devis, pas avec 201.

**Ce que j'ai MESURÉ** — grappe PostgreSQL 16 privée, prélude et
`schema.sql` chargés ; un artisan, N devis (9 sur 10 validés, au document
rangé, un quart notés acceptés) ; `vacuum full analyze` ; en rôle
`authenticated` avec son jeton, donc SOUS la RLS ; trois passages chacun.
« Q0 » est `mes_devis_en_liste(201)` d'aujourd'hui ; « Q1 » est le SEUL
surcoût du rangement : un prototype `rangement_proto` (`plpgsql`, `security
invoker`, la garde `est_mon_entreprise`, il lit le devis, le bloc et la
réponse), appelé par ligne avec la fenêtre par case et la coupe à 201.
Le prototype est PLUS SIMPLE que le vrai (il ne lit pas `storage.objects`
pour « à ranger », ni la nouvelle version de 2c-5b) : le vrai coûtera plus.

| N devis | Q0, la liste d'aujourd'hui | Q1, le surcoût du rangement par ligne |
|---|---|---|
| 1 000 | 707 à 793 ms | 325 à 363 ms |
| 5 000 | 864 à 1 331 ms | 1 603 à 1 749 ms |
| 20 000 | 1 058 à 1 688 ms | 5 012 à 5 562 ms |

Le surcoût est d'environ 0,3 ms par devis. La liste nouvelle, qui fait les
deux, s'approche à 20 000 devis des 8 s où la vraie base arrête une requête
(57014, CLAUDE.md, lot 1) — et le cahier §4.5 attend « sous une seconde »
pour 1 000, quand Q0 + Q1 font déjà environ 1,1 s ici (DÉDUIT : les deux
s'ajoutent, ils n'ont pas été mesurés dans la même requête). Le conteneur
n'est pas la machine de la vraie base : ces chiffres sont des ordres de
grandeur.

**Ce que je propose.**

- Écrire la règle de la case en SQL ENSEMBLISTE dans `mes_devis_en_liste`
  (une jointure sur `devis_figes` et `devis_suites`, un `case` dans la
  requête), et faire de `rangement_du_devis` la lecture d'UN devis par la
  MÊME expression — par exemple une fonction `language sql` sans `set
  search_path`, dépliable, prenant les colonnes en paramètres. Sinon, dire
  dans le cahier que le coût est linéaire en N et à quoi il s'arrête.
- La mesure : à 1 000, 5 000 et 20 000 devis, sous la RLS (`set local role`,
  jamais en superutilisateur, la leçon du lot 1 sur les politiques payées par
  ligne), HORS de l'oracle (un temps ne se fige pas) : un script de mesure à
  part, ou un `explain` qui dit combien de fois la fonction est appelée.
- Un sabotage : la case recalculée par une fonction appelée par ligne ET
  par la fenêtre (deux appels) — que seule la mesure verrait.

---

### CONTROLES-8 — moyen — L'ordre de T16 a une seconde écriture au téléphone, que le cahier ne touche pas

**Ce que dit le cahier.** T16 change l'ordre de la base (à ranger,
brouillons, en attente par fin de validité, à modifier, acceptés, refusés,
sans suite). §7.1 : « `ETATS_DE_LA_LISTE` inchangé ».

**Ce qui manque.** Le téléphone réordonne lui-même la liste après une
écriture locale : `rangerDansMesDevis` (LU `src/lib/devis.js:9579-9590`)
appelle `trierCommeLaBase` (l. 9010, l'ordre des TROIS états d'aujourd'hui),
et `OpusApp.js:4600` s'en sert après chaque écriture d'un devis
(`setDevis((liste) => rangerDansMesDevis(liste, d, …))`). `verifier-devis`
fait tourner ces deux fonctions sur l'ordre d'aujourd'hui (LU
l. 19130-19163). Après 2c-5a, entre une écriture locale et la relecture :

- « En attente » n'est plus trié par fin de validité ;
- les nombres des pastilles (`total_zone`, venus de la base) ne bougent pas
  quand un brouillon naît ou disparaît localement : la pastille
  « Brouillons » affiche un nombre faux jusqu'à la relecture (DÉDUIT).

Les contrôles d'aujourd'hui resteront VERTS, puisqu'ils jugent l'ancien
ordre : c'est une seconde écriture de la règle, publiée, qui diverge en
silence (la leçon de `pour_qui_client` et des voyants).

**Ce que je propose.** Décider dans le cahier : soit `rangerDansMesDevis` ne
réordonne plus et la liste est RELUE après toute écriture (le plus simple,
une requête de plus) ; soit elle apprend la règle de T16 et les totaux, et
`verifier-devis` la compare à l'ordre que rend l'essai 57 (les mêmes devis,
le même ordre). Dans les deux cas, la ligne de §7.1 « `ETATS_DE_LA_LISTE`
inchangé » ne suffit pas.

---

### CONTROLES-9 — moyen — 2c-5c monte l'instantané et la composition ensemble : B.15 est aveugle pour ce commit

**Ce que dit le cahier.** §4.7 : « dans l'application : `VERSION_INSTANTANE
= 4`, `VERSION_COMPOSITION = 6`, `VERSIONS_DU_RENDU = { composition: 6,
gabarit: 6 }` ». §7.6 : « B.15 refigée sous la version montée avec la
preuve, par un script, qu'aucun document des cas existants ne change ».

**Ce qui manque.** La leçon de 2c-2 et de M2, écrite dans CLAUDE.md :
« Monter trois versions ensemble rend les empreintes aveugles : on construit
en deux temps » — l'instantané monté SEUL d'abord, avec la preuve
qu'AUCUN document ne change, puis la composition. B.15 exige qu'un document
changé fasse monter `VERSION_COMPOSITION` ; monté dans le même commit que
l'instantané, un `--figer` accepte n'importe quel document. Le « script » du
§7.6 tient cette preuve si on y pense ; le cahier ne dit pas l'ordre des deux
commits, ni que l'instantané 4 doit d'abord rendre EXACTEMENT les documents
d'avant (les deux chemins nouveaux n'étant pas imprimés).

**Ce que je propose.** 2c-5c en deux commits : (1) `VERSION_INSTANTANE = 4`,
les deux chemins, `champs-instantane.json`, la parité, A.6 — aucun document
ne change, prouvé par un `--figer` repris des empreintes de HEAD qui réécrit
le même fichier au caractère près ; (2) `VERSION_COMPOSITION = 6` et la
phrase, les cas nouveaux ajoutés, les cas existants identiques. Et la
migration qui ajoute le triplet `{4, 6, 6}` à `rendus_acceptes()` doit
porter le triplet du commit (2), pas un triplet intermédiaire `{4, 5, 6}`
qu'aucune application publiée n'enverra — à décider, et à dire.

---

### CONTROLES-10 — moyen — Aucun contrôle ne refuse une table oubliée par l'export ; et l'export compte 53 clés, pas 63

**Ce que dit le cahier.** §7.3 : « quel contrôle refuse aujourd'hui une
table de `public` oubliée par `mes_donnees()` n'est pas établi par ce cahier
— à relever à la construction, et à écrire s'il n'existe pas ». §4.9 :
« L'export compte 63 clés sur deux objets ».

**Ce que j'ai relevé.**

- Aucun contrôle ne le fait (LU, et cherché dans `verifier-legal.mjs`,
  `verifier-lectures.mjs` et les essais) : ce qui existe tient la LISTE DES
  CLÉS d'aujourd'hui (`essais-section-51d.sql:512`, J1 quater : 53),
  l'empreinte du corps de `mes_donnees` (`verifier-lectures.mjs:1309`), au
  plus 45 clés par objet (`verifier-lectures`), et le classement de chaque
  table (`CLASSEMENT`, `verifier-legal.mjs:2842`) — qui dit qui LIT une
  table, pas si elle est dans l'export. Une table nouvelle oubliée par
  `mes_donnees()` passe : les listes fermées ne changent pas, puisque rien
  n'y est ajouté.
- MESURÉ dans `schema.sql` : les deux objets de `mes_donnees()` portent 31 et
  22 clés, **53**, comme J1 quater — pas 63. Le chiffre de la lecture 2,
  repris par le cahier §4.9, est faux ; la conclusion (« il y a la place »)
  reste vraie (31 + 1 ≤ 45).

**Ce que je propose.** Écrire ce contrôle en 2c-5a, puisque `devis_suites`
est la première table depuis 2c-3b-1 : pour chaque table de `public`, ou
bien `mes_donnees` la nomme (lu dans son corps), ou bien elle est dans une
liste FERMÉE d'exceptions, chacune avec sa raison (les tables de compteurs,
de journaux d'administration, de cache, `sirens_reserves`…). Éprouvé en
retirant `reponses_a_mes_devis` de l'export (S21 deviendrait refusé par
lui, pas seulement par l'essai). Et corriger « 63 » en « 53 ».

---

### CONTROLES-11 — mineur — Le banc : une attribution fausse, quatre sabotages invisibles à un client, un aveugle en démonstration, et une « vingtaine » qui fait dix

**Ce que dit le cahier.** §8, la table S1-S40, puis « Une vingtaine de
neutralisations : S3, S5, S8, S10, S16, S17, S23, S24, S31, S34 ».

**Ce que j'ai MESURÉ ou LU.**

1. **S1** (`accepte` dans `devis_statut_check`) : MESURÉ, posé HORS de la
   section 49 (une section « 57 » qui retire puis repose la contrainte) →
   code 1, mais refusé par une AUTRE vérification que la ligne citée
   (« chacune des 46 contraintes est retirée UNE fois puis reposée UNE fois…
   dans la section 49 »), pas par `verifier-devis` l. 4541-4558, qui ne lit
   que la section 49. La garde tient ; l'attribution du cahier est fausse.
2. **S14** (la clé étrangère réduite à `devis_id`) : le cas prévu (« B pose
   une réponse sur le devis de A avec son `pro_id` ») est refusé AVANT la clé
   étrangère par le déclencheur, qui relit le devis sous la RLS de B et rend
   OP035 `non_valide` (§4.3, un déclencheur `before` passe avant la
   vérification de la clé). Pour un client, S14 est une mutation équivalente :
   seule une lecture du catalogue (`pg_constraint`, les colonnes de la clé) ou
   une écriture en superutilisateur le voit (DÉDUIT).
3. **S12** (`to public`) et **S13** (le `revoke … from anon` retiré) :
   `anon` n'a aucun droit de table et la politique ne s'applique qu'à
   `authenticated` ; le COMPORTEMENT d'`anon` ne change pas (refusé, ou 0
   ligne). Seul le catalogue les voit — le cahier le dit pour S13, pas pour
   S12 ; et `CLASSEMENT` de `verifier-legal` compare la clause `using` des
   tables « à soi », pas le rôle `to` (LU l. 2842 et suivantes). Il faut une
   vérification de `pg_policies.roles = {authenticated}`.
4. **S4** : invisible à un client (CONTROLES-5).
5. **S17** (« Mes devis » recalcule la case au lieu de lire `rangement.zone`) :
   `mesure-devis` tourne en démonstration, où les jumeaux sont le miroir
   `zoneDe` ; recalculer au téléphone donne la même case : invisible
   (DÉDUIT). Seule une propriété du graphe des imports le voit : `zoneDe`
   n'est importée que par `devis-demo.js` et les contrôles, jamais par un
   écran.
6. Les neutralisations : dix listées, pas « une vingtaine ».
7. Des sabotages manquent pour des garanties nouvelles : le filtre
   `pro_id` de `rangement_du_devis` retiré (seule une enveloppe `security
   definer` dans l'essai le voit, comme le cas 9 de 2c-3a) ; la case de la
   liste différente de celle de `rangement_du_devis` pour le même devis (un
   cas de l'essai qui compare les deux) ; `refaire_devis` qui laisse le
   brouillon avec une horloge (`generation`) refusée à la première
   écriture de l'artisan (OP015 au premier geste) ; un devis noté accepté
   dont le document redevient « à ranger » (STO-1) — quelle case ?

**Ce que je propose.** Corriger l'attribution de S1 ; marquer S12, S13, S14
« vus seulement par le catalogue » et écrire ces trois vérifications de
catalogue dans l'essai 57 ; S4 en superutilisateur ; une propriété d'imports
pour S17 ; « dix neutralisations », ou en lister vingt ; ajouter les quatre
sabotages du point 7.

---

### CONTROLES-12 — mineur — L'essai sur la vraie base ne fait jamais passer « changer » et « retirer » par le chemin de l'application

**Ce que dit le cahier.** §9.1, point 3 : « au navigateur, A note
« accepté » » ; point 5 : « changer, retirer ; une modification avec un
`note_le` périmé → 0 ligne » — sans dire par où, après le point 4 qui est
« par `curl` ». Le cahier §9 dit aussi « chaque comparaison garde ses DEUX
côtés (des empreintes), jamais un booléen seul ».

**Ce qui manque.** Le point fragile de T12 est la valeur de `note_le` qui
fait l'aller-retour PostgREST → JavaScript → PostgREST (CONTROLES-5). Joué
par `curl`, le `note_le` est recopié tel quel : le chemin de `api.js` n'est
jamais exercé sur la vraie base. Et aucune comparaison « fin de validité de
la base / fin de validité du téléphone » n'est prévue, avec ses deux côtés :
c'est pourtant le seul fait de 2c-5a calculé des deux côtés.

**Ce que je propose.** Au navigateur : noter, puis CHANGER, puis RETIRER (le
`PATCH` et le `DELETE` portant `note_le=eq.…` relevés dans le journal, et
répondant 1 ligne) ; puis un changement simulé « tardif » (une route qui
retarde la requête après une autre écriture) → 0 ligne et la phrase. Et la
fin de validité : celle que rend `rangement_du_devis` et celle de
`finDeValidite`, les deux journalisées.

---

### CONTROLES-13 — mineur — La règle de vocabulaire de 2c-5 refusera des phrases du cahier ; et un contrôle qui ne trouve rien par construction

**Ce que dit le cahier.** §6.3 interdit « « ranger » / « rangé » appliqué à
une case » (« les phrases qui le portent sont écrites en toutes lettres ») et
« « envoyé », « reçu », « parvenu » d'Opus ». §7.1 : « aucune écriture de
`statut: 'accepte'` ni `statut: 'refuse'` dans `src/` (une lecture de
l'arbre) ».

**Ce qui manque.**

1. Les phrases permises ne sont pas toutes écrites : OP035 `non_range`
   (« … n’est pas encore rangé : rangez-le d’abord… », §4.10) porte deux fois
   la racine ; la pastille « Document à ranger » (2c-3b) aussi si elle entre
   dans `TEXTES_2C5`. La règle doit les permettre EN TOUTES LETTRES, avec la
   raison (« le document, sens de 2c-3b »), sinon elle rougit à la première
   écriture — ou, pire, on élargit la racine pour la faire passer. Le
   modèle : `PERMISES_2C4` (LU `verifier-legal.mjs:5043` et suivantes),
   « une phrase permise qui ne couvre plus rien rougit ».
2. « Aucune écriture de `statut: 'accepte'` » ne trouve rien aujourd'hui, et
   ne trouvera rien demain si personne ne l'écrit : la leçon « un contrôle qui
   ne trouve jamais rien doit être éprouvé en lui donnant ce qu'il cherche »
   (CLAUDE.md, 09/12). Et la forme lue doit couvrir `{ statut: suite }`,
   `.update({ statut })` et une variable, pas seulement le littéral.
   (La vraie garde est ailleurs : `statut` n'est dans aucun droit `update` de
   49.7 et `devis_statut_check` reste `brouillon`/`remis` — c'est une
   ceinture.)

**Ce que je propose.** Une liste `PERMISES_2C5` écrite avant la règle, et le
contrôle « statut » éprouvé par trois sabotages (littéral, variable,
raccourci d'objet).

---

### CONTROLES-14 — mineur — La fiche : deux formes figées à recopier, et des questions de l'iPhone qui ne regardent pas ce qui pourrait casser

**Ce que dit le cahier.** §5.7 et §7.1 : « 4b.19 recopié (un import), en le
disant ». §10.1 : dix questions sur la réponse du client.

**Ce qui manque.**

1. Deux contrôles figent la fiche : 4b.19 (les imports, les effets, les
   références, la liste des `api.<nom>`, `VoletEnvoi.js` entier ; LU
   `verifier-devis.mjs:24569-24849`) ET 4b.17, l'ordre des conditions de la
   fiche rangée écrit en toutes lettres (E15, LU vers l. 24380-24466). Le
   bloc « Réponse de votre client », le bouton « Refaire » et les textes de
   suppression de T32 touchent probablement plus qu'« un import » : un appel
   d'API de plus (`noterLaReponse`, `refaireDevis`) entre dans la liste des
   `api.<nom>` de la fiche, et si le bloc se pose dans la branche
   `if (etatDuGeste === 'range')`, 4b.17 aussi. Les deux recopies se font
   dans le même commit que le code, et le message le dit.
2. Après une recopie de 4b.19, ce qui compte sur l'iPhone est que l'ENVOI et
   « Rouvrir le document » marchent encore : aucune question de §10.1 ne le
   demande. Une question de non-régression suffit (« Envoyer à votre client »
   ouvre-t-il toujours le volet ; « Rouvrir le document » le PDF).
3. La question 4 (« le calendrier refuse-t-il les jours avant la date du
   devis et après aujourd'hui ? ») se pose sur un devis validé le jour même :
   un seul jour est ouvert, et l'on ne distingue pas la borne `avant` de la
   borne `futur`. Le dire, ou la poser deux jours après.

**Ce que je propose.** Nommer 4b.17 avec 4b.19 dans §7.1 ; ajouter la
question de non-régression ; préciser la question 4.

---

## Ce que j'ai vérifié et trouvé juste

- **S1 tient**, même posé hors de la section 49 (MESURÉ, refusé par une
  autre vérification : CONTROLES-11). **S2 tient** aussi sous une variante
  (une colonne `suite` sur `devis` hors de la section 49 : MESURÉ, refusée
  par la liste fermée des `add column` et par celle des formes
  d'`alter table`). Les colonnes de `devis` sont tenues serré.
- **Le figeage n'est pas touché** et ses gardes le prouveront : `fige_le_devis`
  (LU `schema.sql:19757-19797`) refuse toute modification d'un devis validé
  hors de la cascade de ses trois liens — donc **S35** (`remplace_id` avec
  `on delete set null`) est bien refusé : passer `remplace_id` à vide sur la
  nouvelle version validée change une colonne qui n'est pas dans la liste
  exemptée (`client_id`, `quote_request_id`, `sos_request_id`) → OP003 (LU).
- **Fabriquer un devis validé dans le passé est possible dans un essai**, par
  le chemin de l'éditeur SQL (compteur, bloc à la bonne empreinte, puis
  `remis`), le précédent étant `essais-section-55.sql:866-876` : les instants
  fixés du §4.11 sont réalisables (CONTROLES-2 dit comment).
- **La vraie base ne peut pas jouer la validité dépassée le jour même**
  (§9.1) : c'est exact — `devis_validite_check` impose au moins un jour, et
  `fige_le_devis` refuse de toucher `remis_le` d'un devis validé (LU).
- **Le comptage des entrées d'`essais-sql`** est cohérent : `FIGES`
  `{37, 9, 3}` (LU `verifier-atelier.mjs:513`) → `{38, 10, 3}` = 51 → `{39,
  11, 3}` = 53, comme §7.4.
- **La clé étrangère composée a son index** : `idx_devis_id_pro` (LU
  `schema.sql:17562`).
- **`lire-exports` marque déjà `devis-demo.js`** comme une donnée de
  développement à exclure du paquet publié (LU, `MARQUES_DE_DEVELOPPEMENT`) :
  les graines de 2c-5 rangées dans ce fichier en sortent avec lui, si elles y
  restent.
- **4b.19 ne fige pas le rendu de la fiche** (ses props et son JSX hors des
  places de l'envoi) : ajouter un bloc à la fiche est possible avec une
  recopie annoncée (LU ; CONTROLES-14 nomme ce qui change).
- **Le précédent du lot P** (`modifie_le` gardé tel que reçu, éprouvé avec
  des microsecondes) existe et suffit à fermer le premier trou de T12
  (CONTROLES-5).
