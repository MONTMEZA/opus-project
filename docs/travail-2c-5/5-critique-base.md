# 2c-5 — Critique adverse du cahier v1, angle BASE ET TECHNIQUE

Critique faite le 27/12/2026 sur `5d44ce4`, contre
`docs/travail-2c-5/4-cahier-v1.md` et les trois lectures du même dossier.
Rien n'a été changé dans le dépôt (hors ce fichier) ni sur la vraie base.

**Ce que j'ai lu** : `supabase/schema.sql` — `tient_le_devis` (l. 14884),
`tient_la_ligne_de_devis` (l. 15125), `recalcule_devis` (l. 15182),
`tient_le_lien_du_devis` (l. 15443), 49.7 (l. 15738-15847), `idx_devis_id_pro`
(l. 17562), `devis_figes` et `fige_le_bloc` (l. 19629-19700), `fige_le_devis`
(l. 19757-19800), `valider_devis` (l. 19956-20106), `ranger_le_document`,
`mes_devis_en_liste` (l. 20381-20403), `mes_donnees` (l. 20459-20730), les
balayages 42 bis et 43 ; `essais-section-55.sql`, `essais-section-56.sql`,
`essais-section-51d.sql` (J1, L1 bis), `scripts/jouer-essais-sql.mjs` ;
`src/lib/api.js` (`mesDevisSupabase`, `supprimerDevisValideSupabase`),
`src/lib/devis.js` (`rowToDevis`, `trierCommeLaBase`), `src/lib/erreurs.js`
(`REFUS_DEVIS`), `src/lib/file-ecriture.js` (l'horloge) ; les contrôles
`verifier-devis` (forme de `tient_le_devis` l. 4454, `DROITS_DU_DEVIS`
l. 4917, forme de `mes_devis_en_liste` l. 6062), `verifier-legal` (`LISTES`
l. 934, `CLASSEMENT` l. 2842), `verifier-lectures` (`EMPREINTES` l. 1277-1312).

**Ce que j'ai mesuré** — sur une grappe PostgreSQL 16 PRIVÉE
(`/dev/shm/critique-base-pg`, `initdb` comme `jouer-essais-sql.mjs`, UTC,
`C.UTF-8`), avec `supabase/local-prelude.sql` puis `schema.sql` rejoué deux
fois (0 erreur), puis le décor de l'essai 56 (deux artisans fictifs). Des
PROTOTYPES de ce que le cahier décrit (la table `devis_suites` et ses droits,
son déclencheur, `rangement_du_devis`, deux variantes de `mes_devis_en_liste`,
une copie « Refaire »), et environ 1 000 devis de plus pour l'artisan A (environ
800 validés et rangés, 201 brouillons, 350 réponses posées). Scripts dans
`/dev/shm/critique-base-pg/sql/`, effacés à la fin de la critique. Et UNE lecture de la vraie
base par `SupabaseLecture`, par la FORME seulement (version, extensions,
corps de `storage.protect_delete`, comptes, présence de colonnes, langage et
md5 de deux fonctions).

Étiquettes : **LU** (fichier:ligne), **MESURÉ** (commande et résultat),
**DÉDUIT** (raisonnement). Gravité : **grave** = perte de données, affiche
faux, sécurité, ou une décision du cahier qui ne tient pas ; **moyen** ;
**mineur**.

---

## BASE-1 — grave — la coupe à 201 fait disparaître des CASES ENTIÈRES, et leurs nombres avec elles

**Ce que dit le cahier.** T16 : l'ordre « à ranger, brouillons, en attente
(la fin de validité la plus proche d'abord), à modifier, acceptés, refusés,
sans suite » ; « 201 lignes au plus ; le total de chaque case compté AVANT la
coupe (une fonction de fenêtre) ». §4.5 : `total_zone` posé DANS chaque
ligne. T17 / §5.2 : « Seuls les 200 devis les plus utiles sont affichés : les
plus anciens des cases « Acceptés », « Refusés » et « Sans suite » ne le sont
pas » ; « les nombres des pastilles restent vrais ».

**Ce qui est faux.**

1. Avec une coupe GLOBALE derrière un ordre PAR CASE, ce ne sont pas « les
   plus anciens » de chaque case qui partent : ce sont les cases du bas, en
   entier — même leurs devis d'hier — et, si besoin, une partie d'« En
   attente » ;
2. `total_zone` voyage DANS les lignes : une case dont aucune ligne n'est
   rendue n'a plus de nombre du tout. La pastille dit 0 (ou rien), et la case
   vide dit « Aucun devis noté refusé. » quand il y en a 100.

**Preuve — MESURÉ** (prototype, `coupe.sql`, `rang.sql`) :

| artisan simulé (un an) | pastille vraie | cartes rendues par la coupe à 201 |
|---|---|---|
| Brouillons | 11 | 11 |
| En attente | 334 | **190** |
| À modifier | 50 | **0** |
| Acceptés | 200 | **0** |
| Refusés | 100 | **0** |
| Sans suite | 120 | **0** |

Et avec 201 brouillons (le décor de 1 004 devis) : 201 brouillons rendus, 0
devis validé. La fenêtre compte bien avant la coupe (`total_dans_la_base` 453
pour 201 rendus, MESURÉ) ; c'est son TRANSPORT qui manque.

**Ce que je propose — sans changer de signature.** Une coupe PAR CASE
(`row_number() over (partition by zone order by …) <= N`), et la carte des
totaux de TOUTES les cases dans chaque ligne (`'totaux', {"en_attente": 334,
…}`, une sous-requête calculée une fois). MESURÉ avec N = 30
(`mes_devis_en_liste_v4`, `v4m.sql`) : 161 lignes, 18 à 22 ms, chaque case a
ses cartes ET son vrai nombre, 288 Ko de réponse (312 Ko aujourd'hui pour 201
lignes, MESURÉ). Le pied se dit par case (« 30 devis sur 200 : les plus
récents »). C'est une décision à reposer au propriétaire : elle rouvre celle
du 15/12 sur les 200 places (« Plus tard »), que les cases rendent pressante.
L'essai 56 (cas 6 d, « le validé coupé en fin ») et la forme figée de
`verifier-devis` (l. 6062) changent avec elle, en le disant.

---

## BASE-2 — grave — « pas de Refaire sur un devis accepté » (T25) n'est gardé qu'à la création de la nouvelle version

**Ce que dit le cahier.** T25 : « Pas de « Refaire » sur un devis noté
accepté » — un contrat ne se remplace pas ; « garde tenue par la base
(OP036) ». §4.6 : la garde est dans `tient_le_devis()`, « à l'INSERTION
seulement ».

**Ce qui manque.** L'ordre inverse n'est gardé nulle part : l'artisan refait
V1 (permis : V1 n'est pas encore accepté), PUIS note V1 « accepté » (aucune
garde dans `tient_la_suite_du_devis`, §4.3), PUIS valide V2 (`valider_devis`
ne lit ni `devis_suites` ni `remplace_id`, LU l. 19956-20106). On obtient deux
documents numérotés : un contrat, et une « nouvelle version » qui le
« remplace ». Avec Q5 = A (2c-5c), la page de V2 IMPRIMERAIT « Ce devis
remplace le devis n° … » à propos d'un contrat accepté. Et `rangement` range
V1 dans « Acceptés » (règle 2 avant la règle 4) et V2 dans « En attente ».

**Preuve — MESURÉ** (`t25.sql`, prototype) : V2 préparée, V1 notée
« accepte », puis `valider_devis(V2)` rend `DEV-2026-0805`, sans refus.

**Ce que je propose.** Une garde au PASSAGE brouillon → `remis`, sans toucher
`valider_devis` (sa forme est figée, c'est l'exception C16) : le déclencheur
`before update` des colonnes de version (BASE-9), nommé pour passer APRÈS
`trg_fige_le_devis` (la leçon de l'ordre alphabétique, 55.5), refuse la
validation d'une version dont le devis remplacé est noté `accepte` (OP036,
détail `accepte`) — toute la validation part avec lui, compteur compris (une
transaction). Puis une décision pour V1 : noter « accepté » un devis qui a
déjà une nouvelle version, est-ce permis (le client peut accepter l'offre
qui court, lecture 3) ? Si oui, `rangement` de V2 dit `remplace_accepte`, et
l'écran propose de supprimer le brouillon V2.

---

## BASE-3 — moyen — `mes_devis_en_liste` ne peut pas être « recréée dans la section 57 »

**Ce que dit le cahier.** §3.2 : « la section 57 (nouvelle, avant l'export)
— la table, … la fonction `rangement_du_devis` ; `mes_devis_en_liste`
recréée, même signature ». §4.5 : elle appelle `rangement_du_devis(d.id)`.

**Ce qui est faux.**

1. `mes_devis_en_liste` est en langage **SQL** (LU l. 20383 ; MESURÉ sur la
   vraie base : `sql`, md5 `47dcd223…`). Son corps est contrôlé à la
   CRÉATION : dans la section 56, elle ne peut pas appeler une fonction ni
   lire une table de la section 57. MESURÉ (`cor.sql`, C1) : « function
   public.rangement_pas_encore_la(uuid) does not exist » — sur une base
   neuve, le premier rejeu s'arrêterait ;
2. la garder en 56 ET la réécrire en 57, c'est deux définitions :
   `verifier-devis` exige « une seule définition » (LU l. 6066), et la règle
   du projet aussi.

**Ce que je propose.** Déplacer 56.4 EN ENTIER dans la section 57, après la
table et la règle de la case, et recopier sa forme figée en le disant. Ce qui
est juste dans T14 : `create or replace` sous la même signature garde l'OID,
les droits et le commentaire (MESURÉ, C2) ; changer un nom de colonne de
retour ou retirer la valeur par défaut est refusé (MESURÉ, C3).

---

## BASE-4 — moyen — `rangement_du_devis` n'est pas appelée « 201 fois au plus », mais pour CHAQUE devis

**Ce que dit le cahier.** §4.5 : « un appel de `rangement_du_devis` par
ligne, 201 au plus, chacun quelques lectures par clé primaire » ; « sous une
seconde attendue » à 1 000 devis.

**Ce qui est faux.** L'ordre par case et la fenêtre des totaux demandent la
case de TOUS les devis avant la coupe : la fonction tourne pour chacun, et
relit à chaque fois le devis que la liste a déjà en main.

**Preuve — MESURÉ** (`mesure2.sql`, `mesure3.sql`, 1 004 devis,
`track_functions`) : **2 008 appels** pour deux lectures de la liste. Durée :
23 à 37 ms aujourd'hui ; **167 à 295 ms** avec la fonction par ligne ; **18
ms** avec une jointure sur `devis_suites` et une règle PURE. Ça tient sous
les 8 s, mais ça grandit avec chaque devis, et le cahier dit faux.

**Ce que je propose.** Écrire la règle UNE fois dans une fonction pure, sans
table : `zone_de(statut, suite, fin, jour, remplacee) returns text`. La liste
l'appelle sur une jointure (18 ms, MESURÉ) ; `rangement_du_devis`, pour la
fiche, l'appelle aussi. T15 reste vrai (une seule écriture), et BASE-5 en
profite.

---

## BASE-5 — moyen — une horloge CACHÉE dans la règle : la parité ne peut pas voir « Sans suite » ni `caduc`

**Ce que dit le cahier.** §4.4 : `now()` dans `rangement_du_devis` et dans
le déclencheur. §7.4 : la parité rejoue « `rangement_du_devis` pour chaque
case avec le `jour` que la base a rendu ». §4.11 : des copies dérivées
(`replace` de `now()`, exactement une fois) pour les instants fixés.

**Ce qui ne tient pas.** `generer-cas-validation.mjs` joue à l'heure réelle
(LU l. 362-365). Or un devis validé ne peut pas vieillir : `remis_le` est
posé par `now()` (LU l. 20101) et le figeage refuse de le toucher. À l'heure
réelle, toute validité court encore : la parité ne produira JAMAIS la case
« Sans suite » par la validité, ni le refus `caduc`. La promesse « chaque
case » est impossible. Les copies dérivées marchent (méthode du cas 10 bis),
mais seulement si `now()` y figure exactement une fois — fragile dans un
déclencheur qui pose aussi `clock_timestamp()`.

**Ce que je propose.** Le jour en PARAMÈTRE, partout où une règle le lit :
`zone_de(…, p_jour)` (BASE-4) et `borne_de_l_accord(jour_du_devis,
validite_jours, accord_le, p_jour) returns text` (`null`, `avant`, `futur`,
`caduc`), pures. Le déclencheur et `rangement_du_devis` les appellent avec
`(now() at time zone 'Europe/Paris')::date` ; l'essai et la parité les
appellent avec n'importe quel jour, sans copie dérivée. Et `rangement` rend
aussi `jour_du_devis` : le téléphone n'a plus aucun calcul de fuseau à
faire (BASE-18).

---

## BASE-6 — moyen — la contrainte de l'accord laisse un refus porter une date d'accord

**Ce que dit le cahier.** §4.1 : `devis_suite_accord_check` :
`(suite = 'accepte') = (accord_le is not null and accord_moyen is not null)`
— « un accord porte sa date et sa façon, rien d'autre n'en porte ».

**Ce qui est faux.** Pour `refuse`, la partie gauche vaut faux ; la droite
vaut faux dès qu'UNE des deux colonnes est vide. Faux = faux : la ligne
passe.

**Preuve — MESURÉ** (`t1.sql`, sous `set local role authenticated`) :
`('refuse', '2026-12-20', null)` → `INSERT 0 1` ; `('a_modifier', null,
'oral')` → `INSERT 0 1`. Et passer d'« accepté » à « refusé » en n'envoyant
que `suite` est refusé par la contrainte : l'écran doit vider les deux
colonnes lui-même.

**Ce que je propose.** Le déclencheur VIDE `accord_le` et `accord_moyen` hors
`accepte` (le précédent : `tient_le_sous_traitant` efface les champs du label
hors « Oui », 2b-6), et la contrainte s'écrit en entier :
`(suite = 'accepte' and accord_le is not null and accord_moyen is not null)
or (suite <> 'accepte' and accord_le is null and accord_moyen is null)`.

---

## BASE-7 — moyen — « Refaire » : les numéros d'horloge doivent MONTER ligne à ligne, et la durée est fausse

**Ce que dit le cahier.** §4.6, étape 4 : « les numéros d'horloge
(`generation`) posés pour passer OP015 et OP016 (le détail se mesure à la
construction) ». T21 : « 500 lignes en un ordre coûtent moins d'une
demi-seconde ».

**Ce qui manque, MESURÉ** (`refaire.sql`, prototype `security invoker`) :

- chaque ligne insérée réveille `recalcule_devis` (après chaque ligne, LU
  l. 15330-15345), qui refuse un numéro qui ne dépasse pas l'horloge
  (l. 15216) puis la monte (l. 15286). Toutes les lignes au MÊME numéro :
  **OP015** dès la deuxième, avec la phrase « peut-être depuis un autre
  appareil » — fausse ici ;
- avec `G` pour le devis (l'heure du serveur en millisecondes) et `G + n`
  pour la n-ième ligne (`row_number()` dans l'ordre `ordre, id`), 500 lignes
  passent : totaux égaux à l'ancienne version, horloge finale `G + 500` ;
- **0,79 s** pour 500 lignes (PostgreSQL 16 local), pas « moins d'une
  demi-seconde » (chaque ligne refait le recalcul complet). Loin des 8 s.

**Ce qui est juste.** Le téléphone relit l'horloge à l'ouverture de la
saisie (`horloge: r.devis.generation`, LU `SaisieDevisScreen.js:1452` ;
`file-ecriture.js:92-93`) : sa prochaine écriture dépasse `G + n`.

**Ce que je propose.** Écrire la règle dans le cahier : `generation` du
devis = l'heure du serveur en millisecondes ; ligne n = `G + n`. Et un cas
d'essai qui la prouve (la deuxième ligne au même numéro → OP015).

---

## BASE-8 — moyen — copier les lignes avec des identifiants NEUFS peut changer une ligne de pièce

**Ce que dit le cahier.** §4.6 : « chaque ligne de l'ancienne, un
identifiant neuf, les mêmes colonnes ». §4.11 : l'essai prouve « la copie
EXACTE (chaque colonne nommée, chaque ligne ; les totaux recalculés égaux) ».

**Ce qui manque.** Une ligne appartient au dernier titre qui la précède dans
le tri `ordre, id`, et deux lignes peuvent avoir le même `ordre` (« deux
appareils, une renumérotation interrompue », LU l. 13638-13642). Avec des
identifiants neufs tirés au hasard, le second critère s'inverse une fois sur
deux : un poste passe AVANT son titre de pièce sur la nouvelle version. Les
totaux restent égaux : l'essai prévu ne le verrait pas.

**Preuve — MESURÉ** : sur 1 000 tirages de deux identifiants neufs, le poste
passe devant son titre **474 fois**.

**Ce que je propose.** `refaire_devis` renumérote :
`ordre = row_number() over (order by l.ordre, l.id) * <le pas de l'application>`
(`PAS_ORDRE`, `devis.js:1520`), et l'essai compare l'ORDRE des lignes (titres
compris), pas seulement les totaux.

---

## BASE-9 — moyen — toucher `tient_le_devis` coûte plus que le cahier ne le dit ; un déclencheur à part suffit

**Ce que dit le cahier.** §4.6 : `tient_le_devis()` « complété, à
l'INSERTION » pour `remplace_*`, avec la migration en trois fichiers (le
transport). T26 : « La phrase d'OP017 … est corrigée en 2c-5b ».

**Ce qui manque.**

- `tient_le_devis` a une FORME FIGÉE entière dans `verifier-devis` (LU
  l. 4454), avec ses barres obliques : chaque retouche se recopie là, au
  caractère près ;
- sur la vraie base, son corps porte **28** barres obliques (MESURÉ ; le md5
  `d980c2a5…` est celui relevé après 2c-3b-3) : la forme REÇUE par le
  connecteur, d'où les trois fichiers ;
- changer la phrase d'OP017, c'est aussi changer sa copie dans `REFUS_DEVIS`
  (`src/lib/erreurs.js:414-434`), comparée « octet pour octet » à
  `schema.sql` par `verifier-devis`, et les oracles des essais qui la
  lisent.

**Ce que je propose.**

1. un déclencheur À PART, `tient_la_version_du_devis()` (`security
   invoker`, AUCUNE barre oblique), `before insert or update of remplace_id,
   remplace_numero, remplace_jour, statut` : à l'insertion, il vérifie
   l'ancienne version et pose les deux copies ; ensuite, il refuse de les
   changer ; au passage à `remis`, il porte la garde de BASE-2. Nommé pour
   passer après `trg_fige_le_devis` ;
2. dans `refaire_devis`, un bloc `exception when sqlstate 'OP017'` (et
   `'OP013'`, `'OP020'`) qui relève **OP036** avec sa propre phrase (« Rien
   n'a été préparé ») : la phrase d'OP017 reste pour le chemin ordinaire
   (son défaut existe déjà ; à reprendre à part), et `tient_le_devis` ne
   bouge pas — ni forme figée, ni transport.

---

## BASE-10 — mineur — la raison de T6 est fausse (la conclusion tient)

**Le cahier** : « une contrainte `check` ne peut appeler qu'une fonction
`IMMUTABLE`, et `current_date` ne l'est pas ». **MESURÉ** : PostgreSQL 16
accepte `check (d <= (now() at time zone 'Europe/Paris')::date)` et l'applique.
La vraie raison du déclencheur : les bornes lisent une AUTRE table
(`remis_le`, `validite_jours` du devis), ce qu'une contrainte `check` ne peut
pas faire, et une contrainte doit garder sa réponse dans le temps (une
restauration la rejuge). À récrire.

## BASE-11 — mineur — « rangé » a deux définitions

T4 et le déclencheur jugent « rangé » par `document_chemin` non vide (§4.3) ;
la liste juge « à ranger » par le FICHIER présent, avec le même eTag et la
même taille (LU l. 20393-20398). Un devis rangé dont le fichier a disparu est
« à ranger » dans la liste mais accepte une réponse. Conséquences : la phrase
« Vous la noterez quand le document sera rangé » (§5.3) et « la carte est en
tête de « En attente » » (§5.2 — faux aussi pour un devis « à ranger » de la
case « Sans suite » ou « Acceptés », règles 2 et 6 avant 7) disent faux dans
ces cas. Et T4 interdit de noter une réponse depuis le navigateur pour un
devis validé là (son document se fabrique sur iPhone), ce que §5.9 dit
possible. À trancher, puis à écrire une fois.

## BASE-12 — mineur — l'export : 53 clés, et deux gardes oubliées

§4.9 dit « 63 clés » : **MESURÉ, 53** (31 dans le premier objet, 22 dans le
second). Ajouter `reponses_a_mes_devis` touche l'essai 51d (J1 et J1 quater :
liste FERMÉE de 53 clés, LU l. 488-525) et l'empreinte de `mes_donnees` dans
`verifier-lectures` (LU l. 1309) — absents des §4.11 et §7.3. La question
ouverte du §7.3 a sa réponse : **aucun contrôle ne refuse une table oubliée
par l'export** (LU : J1 ne voit qu'une clé ajoutée ou retirée ; `CLASSEMENT`
de `verifier-legal` classe les LECTURES, pas l'export). Proposer d'en écrire
un dans l'essai 51d (chaque table de `public` qui porte un `pro_id` ou un
identifiant de compte : dans l'export, ou dans une liste fermée avec sa
raison).

## BASE-13 — mineur — d'autres listes fermées que le cahier ne nomme pas

À mettre à jour EN LE DÉCIDANT, sinon le premier `npm run verifier` rougit :
`CLASSEMENT` de `verifier-legal` (l. 2842 : chaque table de `public` classée,
`devis_suites` en « soi », `pro_idin(selectmes_entreprises())`) ; `LISTES`
(l. 934 : les fonctions qui ont le droit de nommer `devis` et `devis_figes` —
`rangement_du_devis`, `tient_la_suite_du_devis`, `refaire_devis` ; la règle
du trait de soulignement joue aussi pour `devis_(figes|compteurs)`) ;
`DROITS_DU_DEVIS` et `DROITS_DE_COLONNE` de `verifier-devis` (l. 4917,
l. 3298 : `remplace_id` entre dans le droit `insert` sans que l'application
l'envoie — `DROITS_DE_COLONNE` est construit depuis ce qu'elle envoie) ; et
l'essai 51d L1 bis (une fonction `invoker` qui nommerait `professional_profiles`
y entrerait — à éviter).

## BASE-14 — mineur — l'écriture tardive par `note_le` : la chaîne se renvoie TELLE QUELLE

T12 conditionne sur `note_le` (un `timestamptz` à la microseconde). Il marche
si l'écran renvoie la chaîne lue sans la passer par `new Date()` (qui
n'a que la milliseconde : chaque écriture dirait « modifiée entre-temps »).
À écrire dans le cahier et à faire tenir par `verifier-devis` ; ou utiliser
un entier monté par la base. La procédure à deux sessions est juste : sous
`READ COMMITTED`, la seconde mise à jour relit la ligne après le verrou et ne
trouve plus le `note_le` attendu (DÉDUIT de la règle de PostgreSQL).

## BASE-15 — mineur — « Refaire » rejoué en même temps n'est pas idempotent

§4.6, étape 1 rend la version existante seulement si `p_nouveau` est déjà
créé et validé dans une autre transaction ; deux appels SIMULTANÉS avec le
même `p_nouveau` se bloquent sur la clé, et le second rend 23505 (DÉDUIT).
Proposer : `refaire_devis` rend la nouvelle version EXISTANTE de `p_devis`
quel que soit `p_nouveau` (et rattrape `unique_violation` pour relire) — «
Un brouillon de nouvelle version existe déjà : Refaire l'ouvre » (§5.5) vit
alors dans la base, sans lecture de plus.

## BASE-16 — mineur — les colonnes des LIGNES copiées ne sont classées nulle part

T22 nomme « types, désignations, quantités, prix, taux, Offert, réparation
urgente » ; la table porte aussi `ordre`, `unite`, `main_oeuvre`,
`fourniture_non_comprise` (imprimée), `surface_sol_milliemes`,
`surface_murs_milliemes` (LU l. 13647-13665, 49.3 bis). §7.1 ne classe que
les colonnes de `devis`. Proposer la même classification « copiée / jamais
copiée » pour `devis_lignes`, calculée depuis `schema.sql`.

## BASE-17 — mineur — `chantier_neuf_conso` laissé vide : rien ne le redemande

T22 est juste (LU l. 14932 : un « Oui » recopié serait daté du jour de la
copie). Mais vide vaut « Non » (LU, commentaire du bloc 1 bis) et aucun motif
ne force une nouvelle réponse : V2 peut se valider avec la rétractation
imprimée là où V1 ne l'avait pas. Proposer que `refaire_devis` rende aussi la
réponse de V1 (`{ id, ancienne_reponse_chantier_neuf }`), pour que l'écran
le dise.

## BASE-18 — mineur — le poids : la règle n'a pas à partir dans le paquet publié

Si `rangement` rend la case, la fin de validité, le jour de la base et le
jour du devis, l'application publiée n'a besoin que de `joursEntre` et de
textes : `zoneDe`, `finDeValidite` et `bornesDeLAccord` (§5.1) ne servent
qu'à la démonstration, et peuvent vivre dans `src/data/devis-demo.js`
(chargé sous `__DEV__`). Moins d'octets, et pas de seconde écriture de la
règle dans le code publié (DÉDUIT ; à mesurer avec les quatre exports).
`trierCommeLaBase` et `rangerDansMesDevis` (LU `devis.js:9010`, `:9588`), qui
retrient la liste au téléphone, devront apprendre le nouvel ordre, sinon
elle saute après une écriture.

## BASE-19 — mineur — la purge : le refus du stockage a une porte, et il ne faut pas la prendre

**MESURÉ** sur la vraie base : `storage.protect_delete()` lève 42501 « Use the
Storage API instead » SAUF si `storage.allow_delete_query` vaut `true`.
L'effacement SQL est donc possible, mais il laisserait le FICHIER sans ligne
(le « orphaned objects » de son propre message). La conclusion du §3.5 tient
(une fonction Edge par l'API du stockage) ; sa phrase « la base refuse »
est à préciser. Et, toujours MESURÉ : `pg_cron`, `pg_net`, `http` non
installées, `supabase_vault` 0.3.1 installée, PostgreSQL 17.12, 0 devis
remis, 0 bloc figé.

## BASE-20 — mineur — 2c-5c : le triplet {3, 5, 6} gardé ne sert plus à rien

Après la migration C, `instantane_du_devis` rend la version 4 pour TOUS les
devis : un téléphone en retard qui validerait trouverait {3, 5, 6} puis
OP033 (« une forme qu'elle ne sait pas figer », une erreur d'Opus). Il
n'arrive pas jusque-là (l'aperçu refuse d'abord en `version_base`, comme le
dit §4.7) ; le cahier doit seulement ne pas présenter le triplet comme
« gardé pour l'ancienne application ». Et après 2c-5c, un devis validé en
{3, 5, 6} dont le document n'est pas rangé ne se recompose plus : la règle 2
(compter les « à ranger ») est la bonne garde.

## BASE-21 — mineur — une précision sur §4.4

« l'essai le prouve en forçant le cas par l'éditeur SQL » : sur un devis
validé, l'éditeur SQL est refusé par `fige_le_devis` (LU l. 19793-19799) ;
l'essai doit passer par `set local session_replication_role = replica`, dans
son `begin … rollback` (comme les essais 49-instantane et 55, LU).

---

## Ce que j'ai vérifié et trouvé juste

- **T1, la table à part** : `fige_le_devis` refuse tout changement d'un devis
  validé sauf la cascade qui vide un des trois liens, en comparant
  `to_jsonb(new)` et `to_jsonb(old)` moins ces trois clés (LU l. 19786-19792) ;
  ranger la réponse ailleurs ne touche pas le figeage.
- **T23, `remplace_id` SANS clé étrangère** : avec une clé `on delete set null
  (remplace_id)`, supprimer l'ancienne version quand la nouvelle est validée
  rend **OP003** « Ce devis est validé : il ne se modifie plus » (MESURÉ,
  `fk.sql`). Le choix tient. L'index unique PARTIEL sur `remplace_id` ne fait
  pas de lui une colonne « clé » (la leçon du 40P01, LU l. 15862-15874).
- **T13, la clé composée et la RLS** : B qui pose une réponse sur le devis de
  A, avec le `pro_id` de A ou le sien, et un devis inventé, reçoivent tous
  trois le MÊME refus du déclencheur (il passe avant la clé et avant la
  RLS) : aucun oracle, même quand A a déjà une réponse (MESURÉ, `trig.sql`).
  `note_le` envoyé → 42501 sur la requête entière (MESURÉ). Supprimer le
  devis emporte sa réponse (MESURÉ) ; la cascade du compte passe par la même
  chaîne (LU).
- **T14, la même signature** : `create or replace` garde OID, droits et
  commentaire (MESURÉ) ; une clé ajoutée dans le `jsonb` est ignorée par un
  téléphone en retard (`rowToDevis` ne prend que des champs nommés, LU
  `devis.js:1982`).
- **T16, la fenêtre avant la coupe** : `count(*) over (partition by …)` compte
  avant `limit` (MESURÉ) — c'est le transport qui manquait (BASE-1).
- **T7, la fin de validité** : `date + integer` n'est touché par aucun
  changement d'heure ; `remis_le = now()` et le jour imprimé viennent de la
  MÊME transaction (LU l. 20090-20103) : le jour de Paris de `remis_le` est
  bien la date du devis.
- **T22** : toutes les colonnes d'en-tête que le cahier recopie sont dans le
  droit `insert` de 49.7 (LU l. 15824-15831) : une `refaire_devis` `security
  invoker` peut les écrire ; OP013, OP017 (qui compte aussi les devis validés,
  LU l. 15025-15026) et OP020 (déclencheur `definer`, LU l. 15443) jouent sous
  elle.
- **T11** : aucune fonction `security definer` nouvelle n'est nécessaire ; les
  balayages 42 bis (truncate, references, trigger, maintain) et 43 (fonctions
  de déclencheur) couvrent la table et le déclencheur nouveaux (LU).
- **Les migrations** : la clé étrangère de A prend SHARE ROW EXCLUSIVE sur
  `devis`, `mes_donnees` (langage SQL) ACCESS SHARE sur ses tables, les
  colonnes de B ACCESS EXCLUSIVE (DÉDUIT des règles de PostgreSQL, non mesuré
  en 17) : « Opus fermé » est nécessaire ; `mes_donnees` ne porte aucune barre
  oblique (MESURÉ) : la migration A n'a pas de piège de transport ;
  `refaire_devis` n'a aucun ordre qui commence par `drop` ou `delete`.
- **§9.1** : rien ne peut vieillir un devis validé sur la vraie base (LU) ;
  « Sans suite » et `caduc` ne s'y éprouvent pas, comme le cahier le dit.
- **La vraie base, par la forme** (MESURÉ) : pas de `devis_suites`, aucune
  colonne `remplace%` ; il n'y a rien à rattraper.
