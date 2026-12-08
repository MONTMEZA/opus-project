> **Cahier de l'étape 2c-3a du module devis — l'instantané d'un devis,
> calculé par la base.**
>
> **Archivé le 08/12/2026, à la fin de l'étape 2c-3a**, après la migration
> et l'essai sur la vraie base, avant l'essai sur l'iPhone. Ce cahier (v2,
> écrit le 07/12 sur `d759079`, après les quatre critiques adverses de la v1
> du même jour : base et sécurité, BS-1 à BS-12 ; téléphone, page et parité,
> PT-1 à PT-17 ; droit, textes et questions, DR-1 à DR-15 ; contrôles,
> essais et banc, CT-1 à CT-11) a guidé l'étape ; il est versé ici TEL QU'IL
> A SERVI, sans une retouche, sous le trait qui suit cet en-tête. Sa seule
> question (§11.1) et la question de livraison (§9.3) ont reçu leur réponse
> APRÈS sa rédaction. **En cas de désaccord, la section « L'instantané d'un
> devis, calculé par la base — étape 2c-3a » de CLAUDE.md et le code disent
> vrai.** Ce qui a changé depuis sa rédaction :
>
> - **J-V1 (§11.1) a reçu la réponse « Pas encore »** — ni la recommandation
>   (« Oui, préparez-la »), ni « Je n'ai personne ». La question au juriste
>   n'est donc pas préparée (le paragraphe « Si la réponse est « Oui » » n'a
>   pas servi) ; Opus construit les étapes suivantes en essai ; **aucun vrai
>   devis ne pourra être remis avant la réponse d'un juriste**. La question
>   de livraison (§9.3) a reçu « Oui, Opus est fermé (Recommandé) » (08/12).
>   Les questions du §11.3 ne sont pas encore posées.
> - **Ce que la construction a fait autrement, ou en plus**, dit dans les
>   messages des commits :
>   - étape 0a (`70af836`) : la forme figée de chaque générateur de parité
>     comprend aussi ses déclarations de `SORTIE`, `VERIFIER` et `texte` (un
>     ajout au §2.1 : `const texte = readFileSync(SORTIE)` rendait
>     `--verifier` muet, lui aussi) ; `ecartsDeLaListe` refuse une parité
>     sans `nom`, `script`, `fichier` ou `raison` ; `verifier-juge-sql`
>     prouve à chaque passage que l'oracle `parite-cas-remise.txt` est
>     exactement ce que `pariteVersTexte` écrit pour son entrée ;
>   - étape 0b (`651b940`) : l'épreuve de `lire-exports` exige aussi que son
>     compteur égale le nombre de lignes « ✘ » écrites, les chemins des
>     quatre journaux DANS le dossier vide, et ce dossier resté vide après le
>     passage (le §2.1 ne demandait que le code et la phrase) ;
>   - commit 1 (`57ac7b7`) : le corps de la fonction est celui du §3.1 au
>     caractère près (md5 du corps `fdd98dd8fbba427316cbf12b43598d08`, du
>     commentaire `9436ed307fd0f390cadfc192e92ff6dd`) ; l'essai neuf
>     annonçait alors « FIN — 12 refus attendus », comme le §3.7 ;
>   - commit 2 (`4a341d2`) : la branche `faitsDeLaBase` de `composerLApercu`
>     entre dès ce commit (le §9.1 la mettait au commit 3 ; sans elle, J.3 ne
>     jugerait rien) ; les bords du Nouvel An du §5.2 sont ceux du
>     31/12/2025, pas du 31/12/2026 (une date future écrite dans un essai le
>     ferait rougir le jour venu) ; deux situations de plus que la liste du
>     §5.2, « aucune preuve de TVA » et « petite entreprise hors de son
>     activité » (36 en tout, dont 10 bords du jour de Paris) ; la lecture
>     des assurances par le générateur départage à `id desc` (un départage
>     adverse, pour que la parité prouve que le miroir trie lui-même) ; le
>     générateur rejoue son SQL deux fois dans la même passe (la stabilité) ;
>     J.4 écrit en dur les quatre identifiants du lieu et du sous-traitant de
>     B et des deux orphelins ;
>   - commit 3 (`bd0d294`) : la fonction `lireLApercu` ENTIÈRE est figée en
>     quatre morceaux bout à bout (le début, la comparaison d'Opus Dev, le
>     logo, la sortie) — plus strict que le §4.6 ; H.4 lit, par l'arbre, une
>     liste nouvelle (`DU_MIROIR`) ; les vérifications « G » du §7.1 sont
>     jouées dans H.1 et H.5 ; `controleDe` ne garde que trois formes ;
>     l'appel à `instantane_du_devis` est resserré à EXACTEMENT une fois ;
>     et une attribution du §7.2 était fausse sans être un trou : S30 est
>     vu par A.1, J.2 et B.15 (pas par H.6 ni les références : la page ne
>     change pas) ; S31, attribué à « A / B.15 », l'est par A.5, B.12, C.11 a
>     et B.15.
> - **La relecture unique** (« Accélérer » ; base, téléphone, écran,
>   contrôles, un contradicteur par constat : 24 constats, aucun grave) a
>   fait corriger, dans `d28aa0a` :
>   - **TEL-1**, contre le §4.5 (« aucune durée nouvelle », PT-8) :
>     « Détails de la fabrication » gagne « lecture de la base »
>     (`durees.base`, mesurée à part), parce que « lecture » comptait aussi
>     la comparaison d'Opus Dev et faussait la question 7 du §10.2 ; et,
>     contre l'ordre du §4.1, cette comparaison relit le devis puis son
>     client, « Mon entreprise » et l'entreprise en même temps (603 ms au
>     lieu de 803 sur un réseau simulé à 200 ms) ;
>   - **ECR-1** : la ligne « Base et téléphone » s'affiche aussi sous un
>     refus (Opus Dev seulement) ;
>   - **ECR-3**, contre le point 3 du §4.3 : la forme rendue par la base est
>     jugée aussi dans chaque objet imbriqué (`CLES_IMBRIQUEES`), et, sur le
>     chemin de la base seulement, une exception de la composition devient
>     `forme_base` (« Revenir au devis ») — jamais une page fausse ;
>   - **TEL-3**, contre le §4.1 (« puis le logo, comme aujourd'hui ») : le
>     logo n'est lu que si la version rendue par la base est celle de
>     l'application ;
>   - **une quatrième phrase** dans `PHRASES_DE_LA_SEANCE`, contre le §4.1
>     et le §6 (trois phrases) : un 42501 dont le message dit « permission
>     denied for function » — le plus souvent, la session perdue — dit
>     « [lecture du devis] Votre session a peut-être expiré : fermez Opus,
>     rouvrez-le et reconnectez-vous, puis réessayez. », toujours avec
>     « Revenir au devis » (TEL-2 et ECR-6, en partie) ;
>   - **ECR-4** (sous un refus, dans Opus Dev, un détail lisible au lieu de
>     « [object Object] ») et **ECR-7** (la phrase « Pas de connexion » ne
>     promet plus que « ce qui est déjà affiché reste lisible » : la carte
>     d'aperçu ne montre rien d'autre) ;
>   - **les contrôles** : CTL-1 (`jouerEssai` et la fonction intérieure de
>     `jouerRattrapage` figés) ; CTL-3 (la lecture adverse des assurances du
>     générateur tenue par J.4) ; les deux trous du banc final, fermés —
>     XGEN1 (un générateur qui relisait son propre fichier : la parité
>     comparait le fichier à lui-même) et S-CT6c (la liste de
>     `ceQuiNEstPasCommite`) ; dans `mesure-devis`, S53 (son texte attendu
>     n'était plus à jour depuis M2) et la garde des cadres ; et
>     `verifier-atelier` refuse toute alerte `no-undef`, quel que soit le
>     cliquet du linter (le trou T3c2 de l'épreuve des corrections : un
>     import manquant passait) ;
>   - **l'essai** : un administrateur reçoit OP027 lui aussi (cas 9 e,
>     BASE-1) ; le minuit de Paris en hiver ET en été, par des copies
>     dérivées de la vraie fonction où `now()` devient un instant fixe, une
>     microseconde avant minuit à Paris ou à minuit (cas 10 bis : le passage
>     du 31/12/2025 au 01/01/2026, et, ajouté par l'épreuve des corrections,
>     celui du 14 au 15/07/2025 ; BASE-2) ; les remises à vide de
>     `LAST_ERROR` avant les quatre refus OP027 du cas 3, que l'essai relit
>     en SQL (BASE-4) ; deux devis du même
>     artisan (cas 17). **13 erreurs annoncées, et non 12** (§3.7), 121
>     valeurs jugées. Le §7.3 et le §10.1 (« le jour de la base n'est
>     éprouvé qu'à l'instant réel ») sont donc dépassés pour l'essai, sur
>     PostgreSQL 16 ; sur la vraie base, en 17, seule l'heure réelle a été
>     essayée ;
>   - **le §4.5 se trompe** (ECR-8) : `liste_non_lue` et ses trois phrases
>     ne « restent » pas pour les exemples et la démonstration — elles ne
>     sont plus atteignables dans l'application (la base et la
>     démonstration rendent `[]`, les exemples passent toujours leurs
>     listes) ;
>   - **le §7.3 et le §10.1 comptent S25 parmi les mutations équivalentes** :
>     le banc final a montré qu'elle ne l'est pas (sans assurance, la
>     fonction rendrait `null` au lieu de `[]`, et la parité la voit) ;
>   - **restent**, dans `docs/A-FAIRE.md` (« Après l'étape 2c-3a — ce qui
>     reste ») : BASE-3, BASE-5, BASE-6, TEL-2 (le reste : Opus n'écoute pas
>     la fin d'une session), TEL-4, TEL-5, ECR-2, ECR-5, ECR-6 (le reste),
>     ECR-8, ECR-9, CTL-2 ; et ECR-10 (des passages de CLAUDE.md devenus
>     faux), que fait le commit de documentation.
> - **Le banc et les épreuves** : le banc final (sur `bd0d294`, les
>   sabotages du §7.2 et d'autres) : 128 sabotages distincts, 124 refusés,
>   trois verts pour deux trous (fermés par `d28aa0a`) et une mutation
>   équivalente ; 152 neutralisations distinctes, dont 60 vertes.
>   L'épreuve des corrections : 71 sabotages, 67 refusés ; deux trous
>   trouvés et fermés (T3c2 ; BASE-2 en été : un décalage FIXE d'une heure
>   passait le seul cas d'hiver) ; deux mutations équivalentes. Les mesures
>   au navigateur, sur `bd0d294` : `mesure-apercu` 525 justes ;
>   `mesure-devis` 1 268 justes, 1 en échec (S53, la mesure en retard) ;
>   les trois refus nouveaux montrés pour la première fois à l'écran,
>   SIMULÉS dans un clone. Sur `d28aa0a` : `mesure-apercu` 526 justes.
> - **La migration** (§3.6, §9.2) : construite depuis le `schema.sql` final
>   (md5 `97c44c41706b846cab405db2b920c0c0`, le même à `57ac7b7`, `bd0d294`
>   et `d28aa0a`), imitation `d759079`, sous la forme gardée du §3.6 (md5 du
>   texte `dfc423137139916f9f52eeb9f55bead4`), `set local lock_timeout =
>   '5s'`, aucun ordre qui commence par `drop`, `delete` ou `truncate`,
>   aucune barre oblique inverse. **Appliquée le 08/12/2026 à 19 h 06
>   (heure de Paris)** — `lot_2c_3a_instantane_du_devis`, version
>   `20261208180628` en UTC —, avec l'accord du propriétaire, Opus fermé.
>   Relevé AVANT : PostgreSQL 170011, 0 requête active, 0 transaction
>   ouverte, 0 session illisible, la fonction absente, les 198 colonnes des
>   douze tables que la fonction lit toutes lisibles par `authenticated`,
>   3 devis, 11 lignes. Relevé APRÈS : la
>   fonction identique à la simulation (corps, commentaire, `stable`,
>   `invoker`, réglages, droits
>   `{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}`),
>   aucune fonction de déclencheur ouverte, les trois fonctions sœurs
>   inchangées, aucune ligne réécrite ; PostgREST, clé publiable seule :
>   401 · 42501 « permission denied for function instantane_du_devis » ;
>   conseillers de sécurité : rien de nouveau. Les avertissements « NE PAS
>   FAIRE git pull AVANT LA MIGRATION 2c-3a » de `bd0d294` et `d28aa0a` ne
>   valent plus.
> - **L'essai sur la vraie base** (§9.4), le 08/12 de 19 h 18 à 19 h 25
>   environ (heure de Paris) : 103 vérifications, 103 justes, 193 requêtes,
>   aucune reprise ; l'instantané de la vraie base et celui du téléphone
>   identiques (0 chemin différent, la même empreinte SHA-256 des deux
>   côtés), les trois pages identiques côté base et côté téléphone, OP027
>   trois fois, « Base et téléphone : identiques » au navigateur ; cinq
>   réponses fabriquées refusées avec la bonne phrase (en plus de celles du
>   §9.4 : une clé imbriquée manquante, et un 401 · 42501) ; la base revenue
>   à son état d'avant. Le journal, contrôlé par un second agent comme le
>   demande le §9.4 : « fidèle, avec réserves » — 37 vérifications sur 103
>   ne mesurent rien elles-mêmes (leurs valeurs sont confirmées par son
>   propre relevé), et une connexion temps réel (`GET
>   /realtime/v1/websocket`, statut 101) a atteint la vraie base depuis le
>   navigateur du conteneur, hors du journal — ce qui contredit la note de
>   CLAUDE.md selon laquelle le WebSocket ne passe pas depuis le conteneur
>   (cause NON ÉTABLIE).
> - **Le poids** (§8) : le `.hbc` iOS publié fait 8 090 495 octets sur
>   `d28aa0a`, **37 238 sous le plafond** (le §8 partait de 49 648).
> - **L'iPhone** (§10.2) : **pas encore essayé** le 08/12 au soir ; le
>   propriétaire a reçu « `git pull`, puis `npx expo start -c` » et les sept
>   questions.
> - **Les fichiers qu'il cite** (`cahier-v1.md`, `critiques/`,
>   `comprendre/`, `cahier-proto/`, `v2-verif/`, `trous.md`, et le dossier
>   de travail dont son annexe donne le chemin, sous `/tmp/claude-0/…`) et
>   les noms des constats (BS-…, PT-…, DR-…, CT-… de
>   ses critiques ; BASE-…, TEL-…, ECR-…, CTL-… de la relecture ; S…, X…,
>   SB…, T… des bancs) étaient des documents de travail de la session : ils
>   ne sont pas dans le dépôt. Ses numéros de ligne datent de `d759079`.
> - **Vérifié avant la copie** : il ne contient aucune donnée personnelle,
>   ni du propriétaire ni d'un tiers (ni nom, ni SIREN ou SIRET réel, ni
>   numéro de TVA réel, ni adresse postale ou électronique, ni numéro de
>   téléphone) ; le frère du propriétaire n'y est désigné que par ce lien ;
>   ses nombres longs sont le SIREN fictif `000049106` et le numéro de TVA
>   fictif `FR84000049106` du décor de l'essai, des empreintes md5 et un
>   identifiant fait de zéros ; les adresses électroniques qu'il évoque sont
>   en `…@exemple-opus.test`. Rien n'a donc été retiré. Aucun caractère
>   invisible ; dix barres obliques inverses, toutes dans des bouts de code
>   (des commandes de psql, deux expressions régulières, un jeton de
>   `pg_dump`), aucune suivie de « u » et de quatre chiffres
>   hexadécimaux ; copié octet pour octet, sans passer par un outil
>   d'édition.

---

# Cahier v2 — étape 2c-3a : l'instantané d'un devis, calculé par la base

*Écrit le 07/12/2026, sur `d759079` (M2 livrée, dépôt non touché : `git
status` propre). Il remplace la v1 (`cahier-v1.md`, même dossier) : **le
constructeur ne lit que celui-ci**. Il s'appuie sur la v1, ses quatre
critiques (`critiques/critique-BS.md`, `-PT.md`, `-DR.md`, `-CT.md`), les
lectures du même jour (`comprendre/`), le prototype de la v1
(`cahier-proto/`), et sur mes propres vérifications de ces critiques
(`v2-verif/` : une grappe PostgreSQL 16 PRIVÉE, socket abstraite
`@opus-v2-2c3a`, `listen_addresses = ''`, serveur sous le compte `postgres`
lancé par `setpriv`, `local-prelude.sql` puis `schema.sql` de `d759079` deux
fois, le décor du prototype ; arrêtée par `pg_ctl stop`, son dossier
supprimé ; et deux relevés de FORME sur la vraie base par `SupabaseLecture`).*

**Conventions** : **MESURÉ** = joué (sortie à l'appui) ; **LU** = lu dans un
fichier précis, pas joué ; **DÉDUIT** = raisonné, pas joué. « Le prototype »
= la fonction de `cahier-proto/fn-instantane.sql` ; « la fonction » = sa
version v2, `v2-verif/fn-instantane-v2.sql` (même corps, en-tête et
commentaire corrigés, §3.1).

---

## Ce qui a changé depuis la v1, et pourquoi

Chaque constat des quatre critiques a été vérifié dans le dépôt (et, quand
c'était possible, rejoué) avant d'être retenu ou écarté. Ce qui suit dit
comment.

### Base et sécurité (BS)

| constat | vérifié comment | décision | ce qui change |
|---|---|---|---|
| **BS-1** le cas 12 de l'essai (`revoke select (objet)`) n'éprouve rien | **MESURÉ** (`v2-verif/cas12-forme-b.sql`) : après `revoke select (objet)`, `has_column_privilege(…'objet'…)` = **t** et l'objet est rendu ; avec la forme « `revoke select on public.devis`, puis `grant select (…)` colonne par colonne sauf X » : X = `objet` → **42501 dans la fonction** ; X = `generation` → rendu normal. LU : `schema.sql` l. 15709 `grant select, delete on public.devis, public.devis_lignes to authenticated` | **retenu** (recoupe PT-2) | §3.7 cas 12 réécrit sous la forme qui ferme vraiment, avec ses deux témoins `has_column_privilege` (`…_attendu_f` / `…_attendu_t`) ; S14 (`select *`) est enfin refusé par ce cas |
| **BS-2** l'enveloppe `definer` ne voit que 4 filtres `pro_id` sur 9 | **MESURÉ** en rejouant `critiques/BS-preuves/filtres-par-enveloppe.sh` : décor du cahier → les filtres des tarifs, de la preuve de TVA et de l'émetteur retirés restent INVISIBLES ; B présent dans chaque table → chaque filtre retiré se voit (inégalité ou erreur 21000), sauf le client (mutation équivalente). Et une contre-épreuve DÉRIVÉE de la vraie fonction (`pg_get_functiondef` + `replace` + `\gexec`, `v2-verif/contre-epreuve-derivee.sql`) : `vraie = directe` **t**, `copie sans filtre des assurances = directe` **f** | **retenu** | §3.7 : le décor donne à B une ligne dans CHAQUE table lue ; le cas 9 exige UNE égalité forte (l'enveloppe = l'appel direct, sous A) ; les copies de contre-épreuve sont dérivées de la vraie fonction ; le filtre du client est nommé mutation équivalente ; §7.2 gagne S7 bis à S7 septies |
| **BS-3** le bloc contient des faits privés qui ne s'impriment pas | **MESURÉ** sur `champs-instantane.json` : **35** champs sur 148 ont `imprime` « non… », dont `preuve_tva.declaration_texte`, `preuve_tva.source`, quatre chemins privés du stockage, `devis.client_id` | **retenu, pour 2c-3b** | la question de la forme du devis remis (Q4 de la v1) n'est plus posée maintenant (§11.3) ; sa version préparée dit la condition « le bloc figé ne se lit que par l'artisan » ; §2.2 l’ajoute à ce que 2c-3b doit vérifier |
| **BS-4** « illisibles 0 » : faux, il y en aura 7 | **MESURÉ** sur la vraie base (`SupabaseLecture`, forme) : 7 processus à l'état vide sans filtre, **0** avec `backend_type = 'client backend'` | **retenu** | §3.6 : le relevé AVANT filtre `backend_type = 'client backend'` |
| **BS-5** « 110 noms sur dix tables » : faux | LU dans la fonction (sélection, `where`, `order by`) ; **MESURÉ** sur la vraie base : les **12** tables lues ont **198 colonnes**, et **198/198** sont lisibles par `authenticated` | **retenu, sous une forme plus forte** | §3.6 : le relevé exige « toutes les colonnes des 12 tables lisibles par `authenticated` » (198/198 le 07/12), qui contient les 158 que la fonction nomme |
| **BS-6** le cas 13 contredit la liste fermée | **MESURÉ** : `emetteur.telephone`, `emetteur.email`, `entreprise.source`, `preuve_tva.source`, `assurances[].created_at` SONT dans les 148 ; et aucun des chemins « jamais » (`client.telephone`, `client.email`, `client.notes`, `devis.source`, `devis.created_at`, `devis.modifie_le`, `devis.generation`, `devis.quote_request_id`, `devis.sos_request_id`, tout `pro_id`) n'y est | **retenu** (recoupe PT-7) | le cas 13 est **retiré** : le cas 2 (les chemins EXACTS, dans les deux sens) le contient déjà ; S24 lui est réattribué |
| **BS-7** des `created_at` égaux ou vides ne se posent pas « en superutilisateur » | LU : `tient_le_label()` (l. 11655) et `tient_l_assurance()` (l. 12050) posent `clock_timestamp()` à l'insertion et gardent l'ancien en modification, pour TOUS les rôles | **retenu** | §3.7 et §5.1 : seul `set local session_replication_role = replica`, le temps de ces seuls ordres, puis `origin` de nouveau, AFFIRMÉ avant d'écrire le devis |
| **BS-8** des identifiants au hasard rendront `--verifier` instable ; `PGHOST` | LU : `comprendre/decor.sql` insère sans identifiant ; `generer-cas-remise.mjs` l. 97 `HOTE = process.env.PGHOST || '/tmp'` | **retenu** | §5.1 : tout identifiant écrit en dur ; le générateur refuse un `PGHOST` qui n'est ni un chemin, ni une socket abstraite `@…`, ni `localhost` / `127.0.0.1` |
| **BS-9** « chaque lecture porte `pro_id = v_pro` » : faux pour deux tables | LU : `devis_lignes` n'a pas de `pro_id` (l. 13632 et suivantes), lue par `devis_id` | **retenu** | l'en-tête de la fonction et son `comment` le disent juste (§3.1) ; le CORPS ne change pas : md5 de `prosrc` toujours `fdd98dd8fbba427316cbf12b43598d08` (**MESURÉ**) |
| **BS-10** rien ne vérifie que PostgREST voit la fonction | **MESURÉ** sur la vraie base : l'event trigger `pgrst_ddl_watch` existe | **retenu** | §3.6 relevé APRÈS : `POST /rest/v1/rpc/instantane_du_devis` avec la seule clé publiable doit rendre **401 · 42501**, jamais **404 · PGRST202** |
| **BS-11** deux horloges pour 2c-3b | LU (§0.3 de la v1 : `remis_le` par `clock_timestamp()` ; le jour par `now()`) | **retenu, pour 2c-3b** | §2.2 : « une seule horloge pour le jour, l'année et `remis_le` » |
| **BS-12** la règle 25 de `verifier-tarifs` ne voit pas `jsonb_agg` | LU `verifier-tarifs.mjs` l. 904-916 | **écarté pour 2c-3a, noté** | étendre la règle demande de savoir SUR QUELLE table porte chaque agrégat (`mes_donnees()` emploie déjà `jsonb_agg`) : une analyse du SQL, pas un mot de plus. La seule fonction de 2c-3a qui lit `tarifs_pro` est tenue par sa forme ENTIÈRE dans `verifier-devis` (§7.1). À écrire dans `docs/A-FAIRE.md` (commit 5) |
| soupçons BS (PGRST202 sur paramètre absent ; `pg_graphql`) | LU : `lireLApercu` ne lit rien sans identifiant (`if (!id) return … devisAbsent`) | **notés** | §10.1 ; aucun changement |

### Téléphone, page et parité (PT)

| constat | vérifié comment | décision | ce qui change |
|---|---|---|---|
| **PT-1** `versionBase` affiche faux quand l'APPLICATION est en avance | LU (§4.3 et §6 de la v1) | **retenu** (recoupe DR-5) | §4.3 : base plus ancienne → `base_en_retard` (la phrase « pas encore à jour ») ; base plus récente → `version_base` ; un cas de J.2 par sens |
| **PT-2** cas 12 | voir BS-1 (**MESURÉ**) | **retenu** | §3.7 cas 12 |
| **PT-3** `cas-instantane.json` n'est pas stable | **MESURÉ** (lu dans `comprendre/lectures-A.json`) : 28 horodatages à la microseconde du passage (`created_at`, `modifie_le`, `regime_tva_declare_le`, `verifie_le`…) ; LU : `generer-cas-remise.mjs` compare le TEXTE entier (`if (actuel !== texte)`) | **retenu** | §5.1 : identifiants et numéros d'écriture fixes ; `entreprise_registre.verifie_le` fixé ; dans les lectures rangées, toute colonne volatile que l'instantané n'emploie pas est remise à `null` ; garde « aucun horodatage du jour du passage dans le fichier » |
| **PT-4** la branche nouvelle de `composerLApercu` n'est tenue par aucun contrôle | LU : `cahier-proto/pages.mjs` appelle `documentDuDevis`/`devisHtml` directement ; `composerLApercu` (`composition-apercu.js`) lit la présentation enregistrée et le logo | **retenu** | §5.3 J.3 compose PAR `composerLApercu`, deux fois par cas (chemin de la base, chemin du miroir), avec et sans présentation enregistrée, avec et sans logo |
| **PT-5** le jour de Paris n'est éprouvé à aucun bord | **MESURÉ** : PostgreSQL et `jourAParis` rendent le même jour sur 16 instants, dont 12 aux vrais bords (minuit de Paris juste avant et juste après chaque changement d'heure de 2026, et les passages d'année 2026→2027 et 2027→2028). **Et deux des bords proposés par PT (le 29/03 et le 25/10 à 00:59:59 / 01:00:00 UTC) ne sont PAS des bords de jour** : les deux instants donnent le même jour des deux côtés (MESURÉ) — le changement d'heure ne tombe pas à minuit | **retenu, bords corrigés** | §5.1 et §5.2 : des `maintenant` FIXES posés sur les vrais bords (minuit de Paris : 22:00 ou 23:00 UTC selon la saison), convertis par **PostgreSQL** (jamais par `jourAParis`) ; `verifie_le` posé sur ces mêmes bords |
| **PT-6** aucune parité sur les données RÉELLES | LU (§5.2, §9.4, §10.2 de la v1) ; **MESURÉ** par la forme sur la vraie base : 3 devis, 11 lignes | **retenu, en Opus Dev seulement** | §4.7 : dans Opus Dev, l'aperçu refait AUSSI les lectures d'aujourd'hui, passe le miroir, compare à ce que la base a rendu, et « Détails de la fabrication » dit « Base et téléphone : identiques » ou les CHEMINS qui diffèrent (jamais une valeur) ; une question de l'iPhone le lit sur chaque brouillon |
| **PT-7** cas 13 nomme `telephone` partout | voir BS-6 | **retenu** | cas 13 retiré |
| **PT-8** la durée `instantane` ne s'affichera pas | LU : `etapes-apercu.js` l. 668 ne recopie de `lu.durees` que `logo` | **retenu en retirant l'ajout** | aucune durée nouvelle : `durees.lecture` (l. 666) mesure déjà toute la lecture. Le seul champ nouveau que la séance recopie est la comparaison d'Opus Dev (PT-6), avec ses vérifications G/H |
| **PT-9** S32 vise la mauvaise chose ; la démonstration n'est pas « dans la branche » | LU : `api.js` l. 97-102, seules les DONNÉES (`demo.js`, `devis-demo.js`) sont chargées dans `if (__DEV__)` ; `motifsRefusRemiseDemo` (l. 3906) vit hors de la branche ; H.4 de `verifier-apercu` (l. 10350-10405) refuse un `import` de ces données en haut d'un fichier | **retenu** | §4.2 : la fonction de démonstration vit à côté de `motifsRefusRemiseDemo`, hors de la branche, par `baseDevisDeDemo()` ; S32 devient « un `import … from '../data/devis-demo'` en haut d'`api.js` » → H.4 |
| **PT-10** `instantaneDeLaBase` n'éprouve pas la forme reçue | LU (§4.3 de la v1) | **retenu** | §4.3 : les 14 clés exactement, et le type de chaque liste et de chaque objet ; sinon `forme_base`, « Revenir au devis » |
| **PT-11** `champs-instantane.json` dit que `jour` vient du téléphone | LU : `jour` → « jourAParis(maintenant)… » ; `verifier-apercu` A.1 (l. 1064-1072) n'impose aux champs SANS colonne que de ne pas finir par « ; table.colonne » | **retenu** | commit 3 : la « source » de `jour` et d'`annee` dit les deux chemins ; le `_lisez_moi` nomme la fonction de la base |
| **PT-12** les phrases `liste_non_lue` deviennent mortes pour le vrai chemin | LU | **noté, rien ne change** | §4.5 le dit |
| **PT-13** « Réessayer » sur 42501 et 57014 | LU : `erreurs.js` l. 929-935 (57014 : « réessayez dans quelques minutes »), l. 1220 (42501) | **retenu** (recoupe DR-15) | §4.1 : 42501 et 57014 → « Revenir au devis » |
| **PT-14** le filtre « de l'entreprise » du miroir n'est jamais exercé par J | LU : les lectures prises comme `api.js` sont déjà filtrées par la RLS | **retenu, comme limite écrite** | §5.4 le dit ; B.15 garde le filtre côté téléphone |
| **PT-15** J ne tourne que dans le fuseau de la machine | LU : A.6 de `verifier-apercu` (l. 1342-1369) rejoue en sous-processus dans trois fuseaux et deux horloges | **retenu, sous la forme la moins chère** | §5.3 : A.6 ajoute à ce qu'il compare l'empreinte des faits du miroir sur les cas de `cas-instantane.json` |
| **PT-16** deux jours pour un même devis | LU : les avis « À vérifier » de la saisie gardent le jour du téléphone | **retenu, à dire** | §4.8 |
| **PT-17** la question 2 de l'iPhone est sans réponse possible | LU : `document-devis.js` imprime « Date : le jour où ce devis sera remis » (une place) | **retenu** (recoupe DR-9) | §10.2 : seule l'année du numéro en attente est demandée |
| soupçons PT (S-a `numeric`, S-b `maj_insee`, S-c `created_at` vide) | — | **notés** ; S-c devient une situation MESURÉE du générateur (§5.2, situation 8) | |

### Droit, textes et questions (DR)

| constat | vérifié comment | décision | ce qui change |
|---|---|---|---|
| **DR-1** Q1 porte trois phrases fausses | **LU** `formats.js` l. 506-521 : `jourAParis` n'emploie que des lectures UTC et la règle d'été de l'Union — le fuseau du téléphone n'y entre pas ; **MESURÉ** par DR dans cinq fuseaux | **retenu** | Q1 n'est plus une question : c'est une INFORMATION (§4.8, §11.2). « Le même jour que la remise » devient « la même horloge que la remise » (§3.2, en-tête de la fonction) |
| **DR-2** le statut (« Document d'essai — sans valeur ») reste donné par le téléphone | LU : `champs-instantane.json` (`statut` : `copie`, imprime « oui ») ; la fonction ne rend pas `statut` | **retenu, pour 2c-3b** | §2.2 ; l'en-tête de la fonction ne dit plus « C'est elle que la remise figera » sans « avec un statut et des versions que la base tiendra » |
| **DR-3** Q4 présente le plan de façon inexacte | **LU** `docs/PLAN-DEVIS.md` l. 1077-1086 (« En COLONNES NOMMÉES, et non en `jsonb` … Il faut le dire au propriétaire comme ça ») | **retenu** | Q4 n'est pas posée maintenant (elle ne change rien à 2c-3a) ; sa version préparée pour 2c-3b dit les avantages et les risques réels des deux formes (§11.3) |
| **DR-4** Q5 suppose un juriste, et se trompe sur ce qui attend | **LU** `docs/A-FAIRE.md` l. 5911 (« J-V1, à poser AVANT 2c-3 ») et l. 5905-5908 (« tout est à relire AVANT 2c-3 ») | **retenu** | c'est la SEULE question posée maintenant (§11.1) : « Avez-vous un juriste ou un avocat à qui envoyer une question maintenant ? » — elle se pose avant 2c-3 d'après les documents du projet, et sa réponse prend du temps |
| **DR-5** `versionBase` dans les deux sens | voir PT-1 | **retenu** | §4.3 |
| **DR-6** Q2 (l'aperçu du 31 décembre) n'est pas de 2c-3a | LU : l'année vient déjà du jour de Paris aujourd'hui ; Q2-B et Q2-C sortent de la frontière | **retenu** | Q2 rejoint les questions préparées pour 2c-3b (§11.3), avec ce que B et C changeraient (C : les neuf codes de l'iPhone) |
| **DR-7** l'essai sur la vraie base écrit en production, sans accord demandé | LU (§9.3-9.4 de la v1) ; CLAUDE.md (M2 : « Oui, Opus est fermé » — son iPhone et celui de son frère ; les preuves SIRET d'essai expirées le 07/12 à 1 h 56) | **retenu** | §9.3 : la question de livraison porte ENSEMBLE la migration, l'essai avec trois comptes jetables et la réécriture des deux preuves d'essai ; elle nomme le frère. Elle se pose AU MOMENT de livrer, pas maintenant |
| **DR-8** §2.2 oublie des préalables | **LU** `docs/A-FAIRE.md` l. 7703-7705 (la décennale du compte principal finit vers le 01/01/2027), l. 5547-5549 (3.1), l. 5542 (1.1 : « Puis au juriste ») ; CLAUDE.md 2c-2 (la ré-acceptation des CGU « reportée à 2c-3 ») | **retenu** | §2.2 complété ; la décennale est dite en tête, avec son effet sur la question 1 de l'iPhone (§10.2) |
| **DR-9** question 2 de l'iPhone | voir PT-17 | **retenu** | §10.2 |
| **DR-10** couper le Wi-Fi coupe aussi le serveur de développement | LU CLAUDE.md (« Could not connect to development server » n'est pas une erreur d'Opus) | **retenu** | §10.2 question 4 : Opus Dev reste ouvert, le mode avion, puis on le retire ; une bande « Disconnected » n'est pas un défaut d'Opus |
| **DR-11** « ce n'est pas que ce devis a un problème » → « ait » | règle du subjonctif | **retenu** | §6 |
| **DR-12** « rien de visible ne change » : les messages d'échec changent | LU (§4.1 de la v1) | **retenu** | §4.8 le dit |
| **DR-13** rien ne prouve sur l'iPhone que le chemin de la base a tourné sur SES brouillons | — | **remplacé par PT-6** | la ligne « Base et téléphone » |
| **DR-14** deux poids, deux mesures dans les questions | — | **retenu : choisi et dit** | toutes les décisions de 2c-3b se posent ENSEMBLE au début de 2c-3b (§11.3) ; seule celle du juriste se pose maintenant, à cause du délai |
| **DR-15** 42501 sur la fonction → « Réessayer » | voir PT-13 | **retenu** | §4.1 |
| soupçon DR (CIBS au 01/01/2027) | — | **noté pour le juriste de 2c-3b** | §2.2 |

### Contrôles, essais et banc (CT)

| constat | vérifié comment | décision | ce qui change |
|---|---|---|---|
| **CT-1** S39 n'est refusé par rien | **LU** `generer-cas-remise.mjs` l. 1405-1420 (le bloc `if (VERIFIER)`) et `jouer-essais-sql.mjs` l. 1164-1175 (`jouerParite` ne juge que le code et « ✔ … (N cas) ») ; MESURÉ par CT sur l'analogue | **retenu** | étape 0 : `verifier-juge-sql` fige, commentaires retirés, le bloc `if (VERIFIER) { … }` de chaque générateur de parité (la forme de la « colle » du bilan, `verifier-juge-sql.mjs` l. 285-299) |
| **CT-2** la correction de V1 fige le compteur, pas ce qui le nourrit | **LU** `jouer-essais-sql.mjs` l. 1474-1477 (`pbs = [...propres, ...comparer(…)]`) ; MESURÉ par CT | **retenu** | la correction de V1 n'est plus `verdictDUneEntree` : `verifier-juge-sql` fige ENTIERS, commentaires retirés, les sections « 4. » à « 6. » du passage (des marques `/* 4.` à `/* 7.`, l. 1420-1524) et le corps de `jouerParite` — les neuf `rouges += …` et les `comparer(…)` compris |
| **CT-3** C6 telle qu'écrite fait rougir `verifier-devis` ; et l'essai 50 a le même trou | **LU** `verifier-devis.mjs` l. 5104 (l'épingle exige la forme `p.prosecdef and (has_function_privilege('anon'`) ; `essais-section-50.sql` l. 749 | **retenu pour l'essai 49 ; écarté pour l'essai 50** | commit 0a : `verifier-devis` change avec l'essai 49. L'essai 50 garde son union : la propriété (« aucune `definer` appelable sans compte ») est tenue à UN endroit, la liste `anon` de l'essai 49 ; doubler la garde doublerait la maintenance sans rien voir de plus. Écrit dans le commit et dans `docs/A-FAIRE.md` |
| **CT-4** le banc attribue plusieurs sabotages à la mauvaise vérification | LU (§5.3, §7.2 de la v1) ; MESURÉ pour S14 (BS-1) | **retenu** | §7.2 réattribué ; chaque sabotage nomme la COMMANDE qui doit rougir ; les sabotages de neutralisation sont ajoutés |
| **CT-5** l'entrée de l'essai neuf n'a ni `annonce` ni `audit` | **LU** `jouer-essais-sql.mjs` l. 163 (49-remise : ni l'un ni l'autre) et l. 955-972 (`verdictPropre` ne compare le compte annoncé que si `entree.annonce`) | **retenu** | §3.7 : `annonce: { motif: /FIN — (\d+) refus attendus/ }` ET `audit: true` ; chaque titre qui refuse porte « (attendu : ERROR … ) » |
| **CT-6** la plomberie des parités est écrite pour UNE parité ; un oracle manque au commit 2 | **LU** l. 1173, 1189, 1603 ; `ecartsDeLaListe` exige un oracle par parité | **retenu** | commit 0a généralise la plomberie (`p.script`, `p.fichier`) AVANT de la figer ; le commit 2 liste l'oracle `parite-cas-instantane.txt` |
| **CT-7** `fonctionAbsente(erreur, nom)` casse deux épingles exactes | LU `verifier-devis.mjs` l. 10321-10329 | **retenu** | ces deux épingles changent au commit 3, pas au commit 1 |
| **CT-8** `codeColonnes` : l'amorce de `--figer` est refusée ; la règle ne couvre pas ce qu'elle annonce | MESURÉ par CT (`ct/cc3-figer.log`) | **retenu en déplaçant CONTROLES-3** | CONTROLES-3 ne bloque pas 2c-3a (2c-3a ne touche ni `devis-html.js` ni les empreintes) : il passe à l'étape 0 de 2c-3b, avec les deux remarques de CT-8 (une liste `CLES_DE_VERSION` dans le contrôle ; décider entre la règle des colonnes et le FICHIER `devis-html.js` entier) — §2.2 |
| **CT-9** le cas 2 est rouge le jour où il est juste | **LU** `jouer-essais-sql.mjs` l. 522 (`SPECIAUX` : `vide`, pas `aucun`) | **retenu** | §3.7 cas 2 : `_attendu_vide` |
| **CT-10** 4.1 fige la dernière ligne, pas le compteur | **MESURÉ** : `node scripts/lire-exports.mjs --dans <dossier vide>` rend **1** (« 4 vérification(s) en échec ») ; avec `echecs += 0` il rendrait 0 (DÉDUIT) | **retenu** | commit 0b : `verifier-atelier` lance `lire-exports` sur un dossier vide et exige le code 1 |
| **CT-11** le contrôle du jour du générateur peut rougir à minuit | LU (§5.1 de la v1) | **retenu** | §5.1 : le jour de la base est comparé au jour de Paris lu par PostgreSQL dans la MÊME transaction |
| soupçon CT : `session_replication_role` laissé posé | LU (§5.1 de la v1) | **retenu** | §5.1 : le générateur AFFIRME `origin` avant d'écrire le devis et avant de lire |
| soupçon CT : C5 et la microseconde | DÉDUIT : un transfert fait du travail entre ses deux écritures au journal | **noté, rien ne change** | |
| soupçon CT : la situation à 500 lignes | DÉDUIT : `cas-remise.json` pèse déjà 702 666 octets (MESURÉ) ; 500 lignes doubleraient la taille de l'autre fichier sans rien prouver de plus sur la parité | **retenu** | les 500 lignes quittent la parité et vont dans l'essai SQL (cas 16 : leur nombre, pas leur temps) |
| soupçon CT : les lectures « exactement celles d'`api.js` » | LU : rien ne les relie | **retenu, comme limite écrite** | §5.4 ; le lien avec les VRAIES lectures est la comparaison d'Opus Dev (PT-6) |

### Ce que la v2 tranche sans poser de question (et le dit)

- **Q1 de la v1** (« de quelle horloge vient la date ») : ce n'était pas une
  question (DR-1). Le jour de la page vient de la base, à l'heure de Paris :
  c'est ce que la fonction fait par construction, et `jourAParis` ignorait
  déjà le fuseau du téléphone. Seul un téléphone à l'horloge FAUSSE verra une
  différence. Dit au propriétaire comme une information (§4.8).
- **Q3 de la v1** (base pas à jour : s'arrêter ou se rabattre sur le
  téléphone) : la doctrine du projet tranche — « aucun repli silencieux »,
  « un chemin de secours qui ne secourt rien est pire que pas de chemin du
  tout », « deux mécanismes différents finiront par se désaligner ».
  L'aperçu s'arrête et le dit (§4.1). Garder l'ancien chemin aurait aussi
  gardé cinq lectures et leurs contrôles dans `lireLApercu`.
- **Les boutons** des refus nouveaux (PT-13, DR-15) ; **le cas 13** retiré ;
  **les 500 lignes** dans l'essai ; **CONTROLES-3** à 2c-3b ; **l'essai 50**
  laissé en union ; **BS-12** à `docs/A-FAIRE.md`.

### Ce que la v2 ne garde pas de la v1

- `verdictDUneEntree` (V1) : remplacé par la forme figée des sections 4 à 6
  (CT-2).
- La clé `codeColonnes` (CONTROLES-3) et son sabotage S5 : à 2c-3b.
- La durée « instantané » dans « Détails de la fabrication » (PT-8).
- Le cas 13 de l'essai.
- Q1, Q2, Q3, Q4, Q5 de la v1 sous leur forme d'alors (§11).

---

# LE CAHIER

## 0. Ce que 2c-3a construit, ce qu'il ne construit pas

### 0.1 En une phrase

> **2c-3a fait calculer par la BASE l'instantané qu'un aperçu imprime — le
> même, au caractère près, que celui que le téléphone calcule aujourd'hui —,
> prouve que les deux sont égaux, puis fait lire l'aperçu depuis la base.
> Il ne fait que LIRE : rien n'est écrit, numéroté, figé ni remis.**

Pourquoi maintenant : en 2c-3b, la remise figera ce que la page imprime. Si
c'est le téléphone qui compose ce qu'on fige, un téléphone modifié peut figer
n'importe quoi (un autre total, une autre entreprise, un autre client). La
base doit donc savoir calculer seule l'instantané AVANT qu'on fige. 2c-3a
pose ce calcul, et la preuve qu'il rend exactement ce que l'artisan voit
déjà. **Ce que la base ne calcule pas encore** — le statut (« Document
d'essai — sans valeur ») et les numéros de version — reste donné par
l'application pour l'APERÇU ; 2c-3b décidera où la base les tient (§2.2).

### 0.2 Ce que 2c-3a construit

1. **Une fonction de la base**, `public.instantane_du_devis(p_devis uuid)
   returns jsonb` (§3) : lecture seule, `security invoker`, `stable`, la
   garde OP027 dans la lecture ; les tables de « Mon entreprise »,
   l'entreprise et le client lus avec `pro_id = v_pro`, les lignes et la
   ventilation avec `devis_id = d.id` ; le jour de Paris posé par la base.
2. **Sa migration** (§3.6), gardée par son md5, simulée deux fois.
3. **Un essai SQL neuf**, `supabase/essais-section-49-instantane.sql`
   (§3.7), dans la liste fermée de `scripts/jouer-essais-sql.mjs`, avec son
   compte d'erreurs annoncé et l'audit de ses titres.
4. **La preuve de parité** (§5) : `scripts/generer-cas-instantane.mjs` fait
   parler la VRAIE fonction sur une liste fermée de situations, range
   `supabase/cas-instantane.json` (stable d'une génération à l'autre), et
   `verifier-apercu` (section J, nouvelle) exige que le miroir JavaScript
   rende la même chose, puis, par `composerLApercu`, les mêmes pages ;
   `--verifier` entre dans `PARITES` (donc dans `npm run essais-sql` et sur
   GitHub).
5. **L'aperçu lit l'instantané de la base** (§4) : `lireLApercu` passe de
   cinq lectures (onze requêtes) à deux appels en parallèle (l'instantané,
   la liste « Pour le remettre ») plus le logo. **Dans Opus Dev seulement**,
   il compare en plus ce que la base a rendu à ce que le téléphone aurait
   calculé, et « Détails de la fabrication » le dit (§4.7).
6. **L'étape 0** (§2) : des trous de contrôle fermés AVANT, dans deux
   commits à part, aucun fichier de `src/`.

### 0.3 Ce que 2c-3a ne construit PAS — la frontière avec 2c-3b

| sujet | 2c-3a | 2c-3b |
|---|---|---|
| l'instantané | **calculé par la base, lu par l'aperçu** | figé sur le devis remis |
| le statut et les versions | **donnés par l'application, pour l'aperçu seulement** | tenus par la base au moment de figer |
| tables, colonnes, contraintes, politiques | **aucune** | le statut `remis`, les copies, l'archive |
| écriture en base | **aucune** | la remise, en une transaction |
| numéro `DEV-2026-0001` | **aucun** (la page garde « DEV-2026-···· ») | verrou, `max(rang)+1` |
| `remis_le` | **aucune** (la page garde « le jour où ce devis sera remis ») | une seule horloge avec le jour et l'année |
| figeage (déclencheurs) | **aucun** | oui |
| stockage (PDF, logo, attestation) | **rien** ; le logo reste lu par le téléphone | l'espace `devis`, la décennale jointe, PAGE-M2-5 |
| page imprimée | **identique au caractère près** | « Devis n° … — Page n sur N », marques |
| empreintes E1…El, tampon, B.15, deux références | **inchangées** | elles bougeront avec ce qui s'imprime |
| `VERSION_INSTANTANE`, `VERSIONS_DU_RENDU` | **inchangées** (3 ; 5 et 5) | elles monteront |
| la règle des colonnes dans B.15 (CONTROLES-3) | **rien** | son étape 0 |
| droit (CGU, J-V1, juriste) | **rien d'écrit** ; la question au juriste est PRÉPARÉE si le propriétaire le veut (§11.1) | avant le premier devis remis |
| `motifs_refus_remise` | **inchangée** (même signature, même corps) | appelée dans la transaction de la remise |

> **Règle de frontière** : si une ligne de 2c-3a écrit quelque chose en base,
> change un caractère d'une page, ou fait monter une version, elle n'est pas
> de 2c-3a. On s'arrête et on le dit.

---

## 1. Les règles qui ne bougent pas

1. **Les consignes du propriétaire** : « Ne refais pas le module devis à
   cause de ce document. » « Ne casse et ne supprime aucune fonctionnalité
   existante. » « Ne commence aucune refonte importante sans ma validation. »
   « Ne désactive aucune sécurité globale. » « Ne touche pas aux données de
   production. »
2. **« Accélérer »** (08/11) : UNE relecture adverse ; seul un défaut qui
   perd des données, affiche quelque chose de faux ou touche la sécurité
   relance un tour ; le reste va dans `docs/A-FAIRE.md`.
3. **La page ne change pas** : les 294 × 3 pages sans logo, les 9 × 3 avec
   logo, les 307 empreintes de B.15, E1 `eca09b1c`, E5 `329616fc`, E60
   `3c820a3c`, Eu `57b90ad1`, En `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`,
   El `8421e301`, tampon `04bea5c4`. Aucun `--figer` de `verifier-apercu`,
   aucun `--figer-reference`.
4. **`instantaneDuDevis` reste** : c'est le chemin des exemples d'Opus Dev,
   de la démonstration, du corpus des contrôles, et de la comparaison d'Opus
   Dev. Il devient le MIROIR de la fonction SQL (le rôle de `motifsDeRemise`
   face à `motifs_refus_remise`).
5. **La base fait autorité, le miroir se prouve sur sa sortie** : jamais
   l'inverse (le procédé de `cas-remise.json`).
6. **Aucune fonction `security definer`** dans 2c-3a (hors des enveloppes
   d'ESSAI, créées et annulées dans une transaction de l'essai).
   `verifier-emetteur` (l. 2247-2269) et `verifier-legal` (l. 876-886)
   refusent toute fonction `definer` qui lit `emetteur`,
   `emetteur_assurances`, `tarifs_pro`, `emetteur_lieux_depot`,
   `emetteur_labels`, `emetteur_sous_traitants` (LU).
7. **Toute fonction neuve** : `revoke all … from public, anon` (PUBLIC
   reçoit `execute` d'office : la leçon de la section 38), puis `grant
   execute … to authenticated`.
8. **Une liste fermée s'ouvre EN LE DÉCIDANT** : le nom ajouté, la raison
   écrite dans le contrôle et dans le message de commit, le diff de l'oracle
   relu ligne par ligne (`--figer` ne refuse que la perte TOTALE).
9. **Le registre `AJOUTS_VIDES_DES_CAS_REMISE`** (`verifier-apercu` l. 398,
   VIDE) reste vide : 2c-3a n'apprend aucune colonne à `rowToDevis` (DÉDUIT).
10. **Un essai SQL s'appelle `essais-…`**, commence par un « cas 0 » qui
    prouve que sa donnée existe, ne vérifie la RLS que par `set local role`
    + l'ordre, chacun dans son propre appel (jamais dans un bloc `do`),
    juge un refus attendu EN SQL ou par l'audit de son titre, et annonce son
    compte d'erreurs (`FIN — N refus attendus`).
11. **Un `revoke` de colonne n'existe que s'il est PROUVÉ** : `revoke select
    (colonne)` ne retire rien tant que le rôle a le droit de lire la table
    (CLAUDE.md, 29/09 ; **re-MESURÉ** le 07/12, BS-1). On retire la table,
    puis on rend colonne par colonne, et `has_column_privilege` témoigne
    dans le même essai.
12. **La migration** : aucun ordre qui commence par `drop`, `delete` ou
    `truncate` (le connecteur lit le TEXTE, commentaires compris) ; aucune
    barre oblique inverse ; `set local lock_timeout = '5s'` ; la forme
    gardée par md5 ; simulée deux fois sur une imitation ; le relevé après
    ne se saute jamais.
13. **Le poids** : il reste 49 648 octets sous le plafond du `.hbc` iOS
    (8 127 733) — mesuré par GitHub sur `2799a30`, `src/` inchangé depuis.
    Sous 15 000, prévenir le propriétaire AVANT de continuer.
14. **Ne jamais `pkill -f`**, ne jamais commiter sans chemins, ne jamais
    `npx expo install --fix`, ne jamais `npx expo prebuild` dans le dépôt.
15. **On ne signale, ne tue, n'efface que ce qu'on a lancé soi-même.**
16. **On interroge la FORME de la vraie base, jamais son contenu** (aucun
    nom, adresse, téléphone, prix, texte, ni la date d'une attestation).

---

## 2. L'étape 0 — fermer les trous AVANT la première ligne de 2c-3a

### 2.1 À fermer avant 2c-3a — deux commits, aucun fichier de `src/`

**Commit 0a — le filet des essais SQL** (`scripts/` et `supabase/`
seulement). L'ORDRE compte : on généralise d'abord, on fige ensuite.

| # | le trou | pourquoi avant 2c-3a | la correction | sa preuve (sabotage → commande qui rougit) |
|---|---|---|---|---|
| CT-6 | la plomberie des parités est écrite pour UNE parité : `jouerParite` (l. 1173) nomme `supabase/cas-remise.json` en dur, `pariteVersTexte` (l. 1603) nomme `generer-cas-remise.mjs`, `ceQuiNEstPasCommite` (l. 1187-1189) ne liste que ce générateur (LU) | 2c-3a ajoute une seconde parité ; généraliser AVANT de figer la plomberie évite de rouvrir la forme figée au commit 2 | chaque entrée de `PARITES` porte `script` ET `fichier` (`supabase/cas-remise.json`) ; les trois endroits les lisent ; `ceQuiNEstPasCommite` liste `...PARITES.map((p) => p.script)` | `npm run essais-sql` : 39 sur 39, et **l'oracle `parite-cas-remise.txt` ne change pas d'un octet** (son en-tête nomme le même script) |
| V1 + CT-2 | le verdict d'une entrée n'est tenu par rien : `rouges += 0` (l. 1479) laisse `verifier-juge-sql` ET `verifier-atelier` à 0 (MESURÉ, `trous.md`) ; retirer `comparer(…)` des l. 1475-1477 aussi (MESURÉ par CT) ; même trou dans `jouerParite` (DÉDUIT par CT) | la preuve centrale de 2c-3a est un essai et une parité jugés par ces lignes | `verifier-juge-sql` fige ENTIERS, commentaires `/* … */` retirés et blancs réduits (le procédé de la « colle » du bilan, l. 285-299) : (1) le texte entre la marque `    /* 4. LES ESSAIS` et la marque `    /* 7. --figer` de `principal()` ; (2) le corps de `jouerParite`. Changer ces lignes se DÉCIDE (la copie figée change dans le même diff) | `rouges += 0;` à la l. 1479 → `verifier-juge-sql` code 1 ; à la l. 1521 → code 1 ; `comparer(…)` retiré des l. 1475-1477 → code 1 ; le `pb.push(…)` de la branche « ne correspond plus » de `jouerParite` retiré → code 1 |
| CT-1 | `--verifier` d'un générateur peut se taire : `if (false && actuel !== texte)` dans `generer-cas-remise.mjs` (l. 1408) rend « ✔ … (237 cas) », code 0, avec un fichier faux (MESURÉ par CT) | la moitié « base » de la parité de 2c-3a sera un générateur de la même forme | `verifier-juge-sql` fige, commentaires retirés, le bloc `if (VERIFIER) { … } else { … }` de `generer-cas-remise.mjs` (au commit 2, aussi celui de `generer-cas-instantane.mjs`) | `if (false && …)` → `verifier-juge-sql` code 1 |
| C6 | le cas 27b de l'essai 49 relève les `definer` exécutables par « `anon` OU `authenticated` » : sans la l. 60 de `schema.sql` (`revoke … mon_compte() from anon`), l'essai rend la même sortie (MESURÉ, `trous.md`) | 2c-3a refige l'essai 49 (cas 27a) : mêler les deux dans un même `--figer` brouillerait le diff | 27b en DEUX requêtes : `p.prosecdef and has_function_privilege('anon', p.oid, 'execute')` seule → `coalesce(string_agg(…), '(aucune)') as definer_anon_attendu_aucune` (la forme de l'essai 46) ; `… ('authenticated', …)` → la liste fermée des 31 noms. **ET `verifier-devis` (l. 5104)**, dont l'épingle exige aujourd'hui la forme en union : elle exige désormais une requête `anon` au prédicat SEUL (aucun `or has_function_privilege('authenticated'` dans sa clause) suffixée `_attendu_aucune`, et une requête `authenticated` à 31 noms (CT-3, MESURÉ par CT : sans ce changement `verifier-devis` rougit). L'oracle de l'essai 49 refigé, son diff relu | la l. 60 retirée → `npm run essais-sql -- essais-section-49` rougit ; 27b remis en union → `verifier-devis` code 1 |
| C5 | l'horodatage du journal d'administration remis à `now()` (l. 5355) : l'essai 45 rend une sortie identique, et `verifier-backoffice` affiche « ✔ … `clock_timestamp()` » (MESURÉ, `trous.md`) | la famille des dates posées par la base ; `docs/A-FAIRE.md` le range « avant 2c-3 » avec C6 ; peu cher | essai 45, cas C12 : `count(distinct created_at) = 2 as …_attendu_t` ; `verifier-backoffice` lit l'`alter … set default`, pas le `create table` ; l'oracle 45 refigé | `now()` à la l. 5355 → l'essai 45 ET `verifier-backoffice` rougissent |

**Ce que 0a ne fait PAS, exprès** : l'essai 50 (cas 13, l. 748-750) garde
sa liste en union `anon` OU `authenticated` (CT-3) — la propriété « aucune
`definer` appelable sans compte » est tenue par la liste `anon` de l'essai
49 ; la doubler doublerait la maintenance sans rien voir de plus. Dit dans
le message du commit et dans `docs/A-FAIRE.md`.

**Commit 0b — les paquets** (`scripts/` seulement)

| # | le trou | pourquoi avant 2c-3a | la correction | sa preuve |
|---|---|---|---|---|
| 4.1 + CT-10 | `lire-exports` (le seul gardien du poids) n'est éprouvé par rien : sa dernière ligne passée à `process.exit(0)`, `verifier-atelier` rend 0 (MESURÉ, `trous.md`) ; figer la ligne seule laisserait passer `echecs += 0` (l. 103, DÉDUIT par CT) | 2c-3a ajoute du JavaScript au paquet (§8) | une épreuve de COMPORTEMENT dans `verifier-atelier` : lancer `node scripts/lire-exports.mjs --dans <dossier temporaire vide>` et exiger le code **1** et « vérification(s) en échec » (MESURÉ le 07/12 sur `d759079` : code 1, « 4 vérification(s) en échec ») ; le dossier temporaire supprimé dans un `finally` | `process.exit(0)` en dernière ligne → `verifier-atelier` code 1 ; `echecs += 0` → code 1 |

Les deux commits : `npm run verifier` (60), `npm run essais-sql` (39), le
linter (32), aucun fichier de `src/`, rien à faire sur le téléphone. Ils
partent AVANT 2c-3a et peuvent être poussés seuls.

### 2.2 Ce qui attend 2c-3b — à ne PAS mêler à 2c-3a

| point | pourquoi 2c-3b | qui |
|---|---|---|
| **L'attestation décennale du compte principal finit vers le 01/01/2027** (`docs/A-FAIRE.md` l. 7703-7705) | un geste du propriétaire « avant la première remise ». Il touche AUSSI l'essai de 2c-3a sur l'iPhone : passé cette date, la page porte le repère de la décennale et celui de « la nouvelle attestation » (`document-devis.js` l. 775-784, 816-821), sans que 2c-3a y soit pour rien (§10.2) | propriétaire |
| **le statut et les versions que la remise figera** (DR-2) | la fonction ne les rend pas ; figés tels que le téléphone les envoie, un téléphone modifié figerait un devis remis SANS « Document d'essai — sans valeur », au nom d'une entreprise réelle (DÉDUIT). Où la base les tient, et comment `verifier-legal` garde le passage hors d'`'essai'` | le code, puis le propriétaire pour la façon de quitter `'essai'` |
| **une seule horloge** pour le jour, l'année et `remis_le` (BS-11) | un `now()` (début de transaction) et un `clock_timestamp()` peuvent tomber de part et d'autre de minuit le 31/12 | le code |
| **le bloc figé ne se lit que par l'artisan** (BS-3) | 35 champs sur 148 ne s'impriment pas, dont la provenance « déclarée » du n° de TVA et quatre chemins privés du stockage ; le jour où un client accèdera à SON devis remis, il ne doit recevoir que le PDF, ou une projection des seuls champs imprimés calculée par la base ; une vérification qu'aucune politique ne donne le bloc à un autre | le code |
| **CONTROLES-3** (M1 bis) et CT-8 | un devis remis ne doit jamais changer de page sous le même numéro de gabarit ; 2c-3a ne touche ni `devis-html.js` ni les empreintes. À l'étape 0 de 2c-3b : une liste `CLES_DE_VERSION` écrite dans `verifier-apercu` (une clé listée absente du fichier d'empreintes rougit, l'ajouter est la décision visible dans le diff), et décider si l'empreinte porte sur la seule règle des colonnes ou sur le FICHIER `devis-html.js` entier (commentaires retirés) | le code |
| PAGE-M2-5 (un logo au corps cassé compté « présent ») | se vérifie au moment de FIGER | le code |
| la copie du stockage vers `logos` (ni type ni taille) | une migration, ou relire le fichier au figeage | propriétaire, puis code |
| 2.5 (la purge de `Caches/Print`) | le devis remis passera aussi par là | le code |
| J-V1 (fourniture et pose = vente ?) et la liste du juriste ; « quel jour compte outre-mer » ; le passage au CIBS le 01/01/2027 (soupçon DR) | rien n'est remis en 2c-3a ; la QUESTION se prépare maintenant si le propriétaire le veut (§11.1). Si la réponse à J-V1 est « oui, parfois », il faudra sans doute un FAIT de plus par devis (« ce devis vend-il du matériel ? ») : une colonne, une question à l'écran, un chemin de plus dans l'instantané — donc une version de plus, peu chère tant que rien n'est figé, chère après la première remise | juriste, via le propriétaire |
| `MENTIONS_RELUES_*` | la relecture complète des textes attend que 2c-3b ait écrit les siens (sinon périmée au premier caractère changé) | juriste |
| la ré-acceptation des CGU et la phrase des déclarations | CLAUDE.md (2c-2) les a « reportées à 2c-3, la première étape où un texte part chez quelqu'un » : à confirmer au début de 2c-3b (2c-3b, ou 2c-4 si rien ne part avant la remise au client) | propriétaire + code |
| 1.1 (le TTC d'une option au centime) | ce qui s'imprime et se fige | propriétaire, puis juriste (point 6 de sa liste) |
| 1.5 (l'aperçu du 31 décembre) | le vrai numéro se pose à la remise | propriétaire (§11.3) |
| 3.1 (« Revenir au devis » ramène en haut) | les refus nouveaux de 2c-3a n'ont aucun champ à ouvrir ; 3.1 concerne les refus qui nomment un champ | propriétaire |
| T9 (détacher une déclaration de TVA jointe) | avant que le devis remis ne la fige | propriétaire |
| P23 (une nouvelle version redemande-t-elle la confirmation du bâtiment neuf ?) | une question de la remise | propriétaire |
| OP028, la remise en une transaction, l'attestation jointe | ce sont la remise | le code |
| C7, C12, M3, V2, V3, V6, V7, V8 ; BS-12 (la règle 25 et `jsonb_agg`) | hors du chemin (un lot de consolidation) | le code |

---

## 3. La base

### 3.1 La fonction — texte complet

Section **49.10** de `schema.sql`, juste après le commentaire de
`motifs_refus_remise` (aujourd'hui l. 16613) et avant la section 50 (l.
16615). C'est sa sœur : elle lit les mêmes tables, avec la même garde. Le
texte ci-dessous est `v2-verif/fn-instantane-v2.sql` : le CORPS du prototype
de la v1, MESURÉ (parité, chemins, pages, refus, droits, temps), avec un
en-tête et un `comment` corrigés (BS-9, DR-1, DR-2) — l'en-tête est hors du
corps : **md5 de `prosrc` inchangé, `fdd98dd8fbba427316cbf12b43598d08`**
(MESURÉ sur PostgreSQL 16.15 après chargement de ce fichier) ; md5 du
commentaire `9436ed307fd0f390cadfc192e92ff6dd` (MESURÉ). Le constructeur peut
retoucher les commentaires ; pas le SQL sans refaire les mesures.

```sql
-- ==========================================================================
--  49.10 L'INSTANTANÉ D'UN DEVIS, CALCULÉ PAR LA BASE (lot 2c, étape 2c-3a)
-- ==========================================================================
--  `instantane_du_devis(p_devis)` rend les FAITS qu'un aperçu imprime — la
--  forme de `instantaneDuDevis` (src/lib/instantane-devis.js, version 3),
--  MOINS ce que la base ne sait pas encore : `statut` (STATUT,
--  src/data/legal.js), `mode` et `versions` (les numéros du code qui
--  compose). L'application les ajoute pour l'APERÇU. Elle LIT, et rien
--  d'autre : aucune écriture, aucun numéro, aucun figeage (2c-3b). La remise
--  de 2c-3b figera ce calcul — avec un statut et des versions que la BASE
--  tiendra, jamais ceux qu'un téléphone enverrait.
--
--  - `plpgsql`, corps en texte : aucune dépendance enregistrée (cas 27d de
--    l'essai 49) ; `stable` : une seule photo de la base, et `now()` est
--    l'instant du début de la transaction ;
--  - `security invoker` : elle lit À TRAVERS les politiques, comme le
--    téléphone ; ET chaque table de « Mon entreprise », l'entreprise et le
--    client sont lus avec `pro_id = v_pro`, les lignes et la ventilation
--    avec `devis_id = d.id` (elles n'existent que par le devis gardé) :
--    appelée demain par la remise (une `security definer`), la RLS ne
--    filtrera plus ;
--  - `set timezone = 'UTC'` : un horodatage rendu tel quel (quatre chemins)
--    ne dépend pas du fuseau de la session ;
--  - le devis est lu par colonnes NOMMÉES, jamais `select *` : une colonne
--    fermée un jour à `authenticated`, même une qu'elle ne rend pas, la
--    ferait échouer EN ENTIER ;
--  - la garde est DANS la lecture du devis (le modèle de
--    `motifs_refus_remise`) : OP027, la même phrase pour le devis d'un autre
--    et pour un devis qui n'existe pas ;
--  - le jour est celui de PARIS, posé par la base, jamais un paramètre ; il
--    vient de la même HORLOGE que la remise de 2c-3b, pas forcément du même
--    jour (un aperçu se fait un jour, la remise un autre).
-- ==========================================================================
create or replace function public.instantane_du_devis(p_devis uuid)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
set timezone = 'UTC'
as $$
declare
  d          record;
  v_pro      uuid;
  v_jour     date := (now() at time zone 'Europe/Paris')::date;
  v_coches   text[];
  v_valable  text;
  v_resultat jsonb;
begin
  -- 1. Le devis, s'il est à l'entreprise de l'appelant : la garde est DANS
  --    la lecture, et les colonnes sont NOMMÉES une à une.
  select x.id, x.pro_id, x.objet, x.lieu_adresse, x.lieu_code_postal, x.lieu_ville,
         x.delai_execution, x.validite_jours, x.cout_devis_centimes, x.retenue_garantie_centiemes,
         x.remise_centiemes, x.remise_centimes, x.remise_ht_centimes,
         x.acompte_centiemes, x.acompte_centimes, x.acompte_nature, x.acompte_ttc_centimes,
         x.total_ht_centimes, x.total_tva_centimes, x.total_ttc_centimes, x.total_ttc_options_centimes,
         x.client_id, x.pour_qui, x.pour_qui_client,
         x.dechets_concerne, x.energie_travaux, x.engage_decennale,
         x.acompte_a_la_signature, x.chantier_neuf_conso, x.chantier_neuf_conso_le, x.chantier_neuf_tva,
         x.dechets_quantite_milliemes, x.dechets_unite, x.dechets_flux, x.dechets_sur_place,
         x.dechets_lieux, x.dechets_sans_depot, x.dechets_cout_centimes,
         x.energie_sans_label, x.energie_sous_traitance, x.energie_sous_traitants
    into d
    from public.devis x
   where x.id = p_devis
     and public.est_mon_entreprise(x.pro_id);
  if not found then
    raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.'
      using errcode = 'OP027';
  end if;
  v_pro := d.pro_id;

  -- 2. La réponse « à quel titre » VALABLE (la règle de `v_valable`, 49.9,
  --    et de `pourQuiValable`, devis.js) et les travaux COCHÉS
  --    (`travauxCoches` : « Aucun de ces travaux » exactement ne coche rien).
  v_valable := case when d.client_id is not null and d.pour_qui_client = d.client_id
                    then d.pour_qui end;
  v_coches := case when d.energie_travaux is null or d.energie_travaux = array['aucun']::text[]
                   then '{}'::text[] else d.energie_travaux end;

  -- 3. L'instantané. L'objet `devis` est fait de DEUX appels : une fonction
  --    ne prend pas plus de 100 arguments, et 2c-3b ajoutera des colonnes.
  select jsonb_build_object(
    'version', 3,
    'devis',
      jsonb_build_object(
        'id', d.id, 'objet', d.objet, 'lieu_adresse', d.lieu_adresse,
        'lieu_code_postal', d.lieu_code_postal, 'lieu_ville', d.lieu_ville,
        'delai_execution', d.delai_execution, 'validite_jours', d.validite_jours,
        'cout_devis_centimes', d.cout_devis_centimes,
        'retenue_garantie_centiemes', d.retenue_garantie_centiemes,
        'remise_centiemes', d.remise_centiemes, 'remise_centimes', d.remise_centimes,
        'remise_ht_centimes', d.remise_ht_centimes,
        'acompte_centiemes', d.acompte_centiemes, 'acompte_centimes', d.acompte_centimes,
        'acompte_nature', d.acompte_nature, 'acompte_ttc_centimes', d.acompte_ttc_centimes,
        'total_ht_centimes', d.total_ht_centimes, 'total_tva_centimes', d.total_tva_centimes,
        'total_ttc_centimes', d.total_ttc_centimes,
        'total_ttc_options_centimes', d.total_ttc_options_centimes,
        'client_id', d.client_id, 'dechets_concerne', d.dechets_concerne,
        'energie_travaux', d.energie_travaux, 'engage_decennale', d.engage_decennale)
      || jsonb_build_object(
        'acompte_a_la_signature', d.acompte_a_la_signature,
        'chantier_neuf_conso', d.chantier_neuf_conso,
        'chantier_neuf_conso_le', d.chantier_neuf_conso_le,
        'chantier_neuf_tva', d.chantier_neuf_tva,
        'dechets_quantite_milliemes', d.dechets_quantite_milliemes, 'dechets_unite', d.dechets_unite,
        'dechets_flux', d.dechets_flux, 'dechets_sur_place', d.dechets_sur_place,
        'dechets_lieux', d.dechets_lieux, 'dechets_sans_depot', d.dechets_sans_depot,
        'dechets_cout_centimes', d.dechets_cout_centimes,
        'energie_sans_label', d.energie_sans_label,
        'energie_sous_traitance', d.energie_sous_traitance,
        'energie_sous_traitants', d.energie_sous_traitants,
        'pour_qui_valable', v_valable,
        'ventilation', (
          select coalesce(jsonb_agg(jsonb_build_object(
                   'taux_tva_centiemes', t.taux_tva_centiemes, 'base_centimes', t.base_centimes,
                   'remise_centimes', coalesce(t.remise_centimes, 0), 'tva_centimes', t.tva_centimes,
                   'nb_lignes', t.nb_lignes)
                 order by t.taux_tva_centiemes desc), '[]'::jsonb)
            from public.devis_tva t
           where t.devis_id = d.id and t.nb_lignes > 0)),
    'lignes', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', l.id, 'ordre', l.ordre, 'type', l.type, 'designation', l.designation,
               'quantite_milliemes', l.quantite_milliemes, 'unite', l.unite,
               'prix_unitaire_centimes', l.prix_unitaire_centimes,
               'taux_tva_centiemes', l.taux_tva_centiemes, 'total_centimes', l.total_centimes,
               'offert', l.offert is true,
               'fourniture_non_comprise', l.fourniture_non_comprise is true,
               'urgence', l.urgence is true)
             order by l.ordre, l.id), '[]'::jsonb)
        from public.devis_lignes l
       where l.devis_id = d.id),
    'entreprise', (
      select jsonb_build_object(
               'siren', r.siren, 'siret', r.siret, 'denomination', r.denomination,
               'nom_commercial', r.nom_commercial, 'est_ei', r.est_ei,
               'forme_juridique', r.forme_juridique, 'tva', r.tva, 'est_siege', r.est_siege,
               'adresse', r.adresse, 'code_postal', r.code_postal, 'commune', r.commune,
               'maj_insee', r.maj_insee,
               'verifie_le', (r.verifie_le at time zone 'Europe/Paris')::date,
               'source', r.source)
        from public.entreprise_registre r
       where r.pro_id = v_pro and r.retiree_le is null),
    'emetteur', (
      select jsonb_build_object(
               'denomination_ei', e.denomination_ei, 'registre', e.registre,
               'greffe_ville', e.greffe_ville, 'capital_centimes', e.capital_centimes,
               'capital_variable', e.capital_variable, 'en_liquidation', e.en_liquidation,
               'locataire_gerant', e.locataire_gerant,
               'etablissement_adresse', e.etablissement_adresse,
               'etablissement_code_postal', e.etablissement_code_postal,
               'etablissement_ville', e.etablissement_ville,
               'siege_adresse', e.siege_adresse, 'siege_code_postal', e.siege_code_postal,
               'siege_ville', e.siege_ville, 'telephone', e.telephone, 'email', e.email,
               'regime_tva', e.regime_tva, 'mediateur_nom', e.mediateur_nom,
               'mediateur_adresse', e.mediateur_adresse, 'mediateur_site', e.mediateur_site,
               'garantie_legale_texte', e.garantie_legale_texte,
               'garantie_commerciale_texte', e.garantie_commerciale_texte,
               'sav_texte', e.sav_texte,
               'modalites_paiement_texte', e.modalites_paiement_texte,
               'modalites_execution_texte', e.modalites_execution_texte,
               'reclamations_texte', e.reclamations_texte,
               'presentation_devis', e.presentation_devis, 'logo_chemin', e.logo_chemin)
        from public.emetteur e
       where e.pro_id = v_pro),
    'assurances', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'nature', a.nature, 'libelle', a.libelle, 'assureur_nom', a.assureur_nom,
               'assureur_coordonnees', a.assureur_coordonnees, 'couverture', a.couverture,
               'numero_contrat', a.numero_contrat, 'valide_jusquau', a.valide_jusquau,
               'created_at', a.created_at, 'attestation_chemin', a.attestation_chemin)
             order by a.created_at nulls first, a.id), '[]'::jsonb)
        from public.emetteur_assurances a
       where a.pro_id = v_pro),
    'tarifs', (
      select jsonb_build_object(
               'frais_deplacement_centimes', t.frais_deplacement_centimes,
               'frais_deplacement_texte', t.frais_deplacement_texte)
        from public.tarifs_pro t
       where t.pro_id = v_pro),
    'preuve_tva', (
      select jsonb_build_object(
               'numero', v.numero, 'siren', v.siren, 'source', v.source,
               'reconnu_le', v.reconnu_le, 'declare_le', v.declare_le,
               'declaration_texte', v.declaration_texte)
        from public.preuves_tva v
       where v.pro_id = v_pro),
    'lieux', case when d.dechets_concerne is false then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', l.id, 'raison_sociale', l.raison_sociale, 'adresse', l.adresse,
               'code_postal', l.code_postal, 'ville', l.ville,
               'type_installation', l.type_installation, 'libelle', l.libelle)
             order by u.n), '[]'::jsonb)
        from unnest(d.dechets_lieux) with ordinality as u(id, n)
        join public.emetteur_lieux_depot l on l.id = u.id and l.pro_id = v_pro
       where not exists (select 1 from unnest(d.dechets_lieux) with ordinality as p(id, n)
                          where p.id = u.id and p.n < u.n)) end,
    'labels', (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', g.id, 'organisme', g.organisme, 'intitule', g.intitule,
               'reference', g.reference, 'categories', g.categories,
               'valide_jusquau', g.valide_jusquau, 'justificatif_chemin', g.justificatif_chemin)
             order by g.created_at nulls first, g.id), '[]'::jsonb)
        from public.emetteur_labels g
       where g.pro_id = v_pro and g.categories && v_coches),
    'sous_traitants', case when d.energie_sous_traitance is not true then '[]'::jsonb else (
      select coalesce(jsonb_agg(jsonb_build_object(
               'id', s.id, 'raison_sociale', s.raison_sociale, 'siret', s.siret,
               'label_detient', s.label_detient, 'label_categories', s.label_categories,
               'label_valide_jusquau', s.label_valide_jusquau,
               'label_justificatif_chemin', s.label_justificatif_chemin)
             order by u.n), '[]'::jsonb)
        from unnest(d.energie_sous_traitants) with ordinality as u(id, n)
        join public.emetteur_sous_traitants s on s.id = u.id and s.pro_id = v_pro
       where not exists (select 1 from unnest(d.energie_sous_traitants) with ordinality as p(id, n)
                          where p.id = u.id and p.n < u.n)) end,
    'client', (
      select jsonb_build_object(
               'nom', c.nom, 'type', coalesce(nullif(c.type, ''), 'particulier'),
               'siret', nullif(c.siret, ''), 'adresse', nullif(c.adresse, ''),
               'code_postal', nullif(c.code_postal, ''), 'ville', nullif(c.ville, ''))
        from public.clients c
       where c.id = d.client_id and c.pro_id = v_pro),
    'jour', v_jour,
    'annee', extract(year from v_jour)::int)
  into v_resultat;
  return v_resultat;
end;
$$;

/* Retirée à PUBLIC ET à `anon` : PostgreSQL accorde `execute` à PUBLIC sur
   toute fonction neuve, et Supabase l'accorde aussi à `anon` (le piège de la
   section 38). Un visiteur n'a pas de devis. */
revoke all on function public.instantane_du_devis(uuid) from public, anon;
grant execute on function public.instantane_du_devis(uuid) to authenticated;

comment on function public.instantane_du_devis(uuid) is
  'L''instantané du devis p_devis : les faits qu''un aperçu imprime, dans la forme de '
  'instantaneDuDevis (src/lib/instantane-devis.js, version 3), sans statut, mode ni versions '
  '(l''application les ajoute pour l''aperçu). Lecture seule, security invoker ; les tables de '
  '« Mon entreprise », l''entreprise et le client filtrés par l''entreprise du devis, les lignes et la '
  'ventilation par le devis gardé ; le jour est celui de Paris, posé par la base. Réservée au '
  'titulaire (OP027, la même phrase pour un devis d''un autre et pour un devis qui n''existe pas). '
  'Section 49.10 (lot 2c, étape 2c-3a).';
```

### 3.2 Ce qu'elle rend (MESURÉ sur le prototype, même corps)

- **14 clés** : `version` (3), `devis` (40 clés, en deux
  `jsonb_build_object` — une fonction ne prend pas plus de 100 arguments),
  `lignes`, `entreprise`, `emetteur`, `assurances`, `tarifs`, `preuve_tva`,
  `lieux`, `labels`, `sous_traitants`, `client`, `jour`, `annee`. Ni
  `statut`, ni `mode`, ni `versions` : l'application les ajoute pour
  l'aperçu.
- **144 chemins**, qui, avec les quatre du téléphone (`statut`, `mode`,
  `versions.composition`, `versions.gabarit`), font exactement les 148 de
  `supabase/champs-instantane.json` (MESURÉ par `node` et par SQL ; re-MESURÉ
  par PT). Aucun des chemins « jamais dans l'instantané » (le téléphone,
  l'e-mail, les notes du client ; la source du devis, `quote_request_id`,
  `sos_request_id` ; `created_at`, `modifie_le`, `generation` du devis ; tout
  `pro_id`) n'est dans les 148 (MESURÉ le 07/12) : comparer les chemins
  EXACTS suffit à les tenir dehors.
- Les listes : `[]` quand rien (jamais `null` : `coalesce(…, '[]')`) ;
  `entreprise`, `emetteur`, `tarifs`, `preuve_tva`, `client` : `null` quand
  absents. Aucune `jsonb_strip_nulls`.
- **Les filtres des trois listes** (les règles de `lieuxDuDevis`,
  `signesDuDevis`, `sousTraitantsDuDevis`, `devis.js`) :
  - `lieux` : `[]` si `dechets_concerne` vaut « Non » ; sinon les lieux
    CHOISIS, de l'entreprise, DISTINCTS, dans l'ordre du devis — un
    identifiant en double, orphelin ou d'une autre entreprise est écarté ;
  - `labels` : les signes de l'entreprise qui portent au moins un travail
    COCHÉ (« Aucun de ces travaux » ne coche rien), triés `created_at` puis
    `id` ;
  - `sous_traitants` : `[]` si la sous-traitance n'est pas « Oui » ; sinon
    comme les lieux.
- **La déduplication ne prend ni `min()` ni `group by`** : elle garde la
  PREMIÈRE occurrence par `not exists (… p.n < u.n)` ; `verifier-tarifs`
  (règle 25) refuse tout agrégat de cette famille dans une fonction qui lit
  `tarifs_pro` (MESURÉ : la forme retenue passe la règle 25).
- **Le jour** : `(now() at time zone 'Europe/Paris')::date`, l'écriture de
  `motifs_refus_remise` (l. 16245). `now()` est l'instant du début de la
  transaction. C'est **la même HORLOGE que la remise de 2c-3b, pas forcément
  le même jour** : un aperçu se fait un jour, la remise un autre (DR-1).
  `jourAParis` (JavaScript) et cette expression rendent le même jour sur
  toutes les heures de 1996 à 2100 (MESURÉ par la lecture « téléphone »,
  1 148 328 instants), et sur les 12 vrais bords de 2026-2027 (MESURÉ le
  07/12, `v2-verif/`) ; ils diffèrent avant 1996 (aucun devis).
- **Les horodatages bruts** (`devis.chantier_neuf_conso_le`,
  `assurances[].created_at`, `preuve_tva.reconnu_le`,
  `preuve_tva.declare_le`) sont rendus dans le fuseau de la FONCTION (`set
  timezone = 'UTC'`), donc au format de PostgREST sur la vraie base (en UTC,
  MESURÉ le 07/12 : `TimeZone = UTC`, aucun réglage par rôle).
  `entreprise.verifie_le` est rendu comme une DATE de Paris, comme le
  téléphone.
- **Taille et temps** (MESURÉ) : 7 904 caractères pour le devis complet du
  décor (9 ms au premier appel, 3 ms ensuite) ; 500 lignes (le plafond
  OP014) : 183 319 caractères, 7 à 11 ms ; 500 lignes de 2 000 caractères
  qui s'échappent en JSON : 4 150 019 octets, 26 à 33 ms (MESURÉ par BS ;
  le téléphone lit aujourd'hui 4 232 747 octets pour les mêmes lignes). Le
  délai de la vraie base pour `authenticated` est 8 s.
- **Les sous-requêtes scalaires ne rendent jamais deux lignes** : `emetteur`,
  `tarifs_pro`, `preuves_tva` ont `pro_id` en clé primaire,
  `entreprise_registre` l'index unique partiel `idx_entreprise_pro_active`
  (`where retiree_le is null`), `clients` est lu par sa clé (LU ; et 0 pro
  avec deux entreprises actives sur la vraie base, MESURÉ par BS).

### 3.3 Ce qu'elle refuse (MESURÉ)

| appelant | réponse |
|---|---|
| B (autre artisan) sur le devis de A | `OP027` « Ce devis n’existe pas, ou il n’est pas le vôtre. » |
| B sur le devis de A, À TRAVERS une enveloppe `security definer` | `OP027`, la même phrase (MESURÉ par BS : le refus tient quand la RLS ne joue plus) |
| A sur un identifiant inventé | `OP027`, la même phrase |
| P (particulier) | `OP027`, la même phrase |
| sans jeton (superutilisateur, l'éditeur SQL) | `OP027` : `est_mon_entreprise()` rend faux sans `auth.uid()`. L'éditeur SQL ne lit pas un instantané par cette fonction (DÉDUIT : sans conséquence ; la remise l'appellera avec le jeton de l'artisan) |
| `anon` | `42501 permission denied for function instantane_du_devis` |
| une colonne que la fonction NOMME fermée à `authenticated` (par « table retirée, colonnes rendues sauf elle ») | `42501 permission denied for table devis` — un refus entier, jamais un JSON tronqué (MESURÉ le 07/12) |
| une colonne qu'elle NE nomme PAS fermée de la même façon (`generation`) | rendu normal (MESURÉ le 07/12) : c'est pourquoi le devis est lu par colonnes nommées, jamais `select *` |

La phrase d'OP027 est celle de `REFUS_REMISE.OP027` (`erreurs.js` l. 449),
octet pour octet, écrite avec l'apostrophe typographique en clair.

### 3.4 Ses droits et son catalogue (MESURÉ)

`has_function_privilege` : `anon` **f**, `authenticated` **t**,
`service_role` **t** ; `prosecdef` **f** ; `provolatile` **s** ;
`proconfig` `{search_path=public,TimeZone=UTC}` ; `proacl`
`{postgres=X/postgres,authenticated=X/postgres,service_role=X/postgres}` ;
**0 dépendance enregistrée** (`plpgsql` : le corps n'est analysé qu'à
l'exécution — le cas 27d de l'essai 49 ne bouge pas). Sans le `revoke … from
public`, le cas L1 de l'essai 51d rougit (12 lignes, une par table nommée ;
MESURÉ par la lecture « base ») : c'est lui qui le garde.

### 3.5 Ce qu'elle ne fait PAS, exprès

- **Elle n'appelle pas `motifs_refus_remise`.** L'aperçu garde deux appels
  en parallèle. En 2c-3b, la remise les appellera dans la MÊME transaction :
  c'est là que « une seule photo » comptera. En 2c-3a, la liste ne
  s'imprime pas (elle ne sert qu'au compte de « Ce que montre cet aperçu »).
- **Elle ne refuse pas un régime contradictoire** (D13) : elle rend les
  faits ; c'est le téléphone qui refuse l'aperçu, avec la phrase exacte de
  `coherenceRegime` (une seule écriture, en JavaScript ; §4.3). En 2c-3b, la
  remise le refusera par `motifs_refus_remise` (rangs 2 et 3, LU).
- **Elle ne lit pas le stockage** : le logo reste lu par le téléphone, à
  partir de `emetteur.logo_chemin` qu'elle rend.
- **Elle ne prend aucun paramètre de jour** : en 2c-3b, la date de remise
  doit venir de la base, jamais d'un appelant.
- **Elle ne rend ni le statut ni les versions** : la base ne les sait pas
  encore (§2.2, DR-2).
- **Elle ne lit jamais l'origine du devis** (`source`, `quote_request_id`,
  `sos_request_id`, le texte d'une demande), ni le téléphone, l'e-mail ou
  les notes d'un client, ni `created_at`, `modifie_le`, `generation` du
  devis, ni le badge, ni un prix de référence (LU, MESURÉ : aucun de ces noms
  dans le corps).

### 3.6 La migration

**Son texte** (construit par un script sur le modèle de
`cahier-proto/migration/construire.py`, qui le PREND dans le `schema.sql` de
la cible) :

1. `set local lock_timeout = '5s';`
2. la fonction (le `create or replace … $$;` du §3.1, en-tête compris) ;
3. `revoke all on function public.instantane_du_devis(uuid) from public,
   anon;` puis `grant execute … to authenticated;` puis son `comment` ;
4. le balayage de la section 43 (`do $portes$ … $portes$;`) et le `revoke`
   de `recalcule_chantier`, rejoués par convention (rien à balayer).

Rien d'autre : aucune table, colonne, contrainte, politique, donnée ;
`mes_donnees()` ne change pas ; aucun rattrapage.

**Les mesures du prototype de la v1** (son en-tête d'alors) : texte 12 386
octets, forme gardée 12 848 ; aucune ligne ni aucun ordre qui commence par
`drop`, `delete` ou `truncate` (commentaire compris, et après `;`, `begin`,
`then`, `loop`, `else` ou une quote : la règle S118 c de M2 ; re-MESURÉ par
BS) ; aucune barre oblique inverse (le texte reçu = le texte envoyé ; 0 dans
`fn-instantane-v2.sql`, MESURÉ). **Le texte de la v2 change par son en-tête
et son commentaire** : le constructeur refait TOUTES les mesures sur SON
texte (md5, tailles, mots refusés, barres obliques).

**La forme gardée** (celle de M2) :

```sql
do $garde_2c3a$
declare
  v_texte constant text := $texte_2c3a$<le texte>$texte_2c3a$;
  v_attendu constant text := '<md5 du texte>';
  v_recu text;
begin
  v_recu := md5(v_texte);
  if v_recu is distinct from v_attendu then
    raise exception 'Migration 2c-3a REFUSÉE, rien n''a été appliqué : le texte reçu n''est pas celui qui a été simulé (empreinte reçue %, attendue %).', v_recu, v_attendu;
  end if;
  execute v_texte;
end
$garde_2c3a$;
```

**Simulée (MESURÉ sur le prototype de la v1, à refaire sur le texte final)**
sur une imitation (`git show d759079:supabase/schema.sql`, md5
`08a091302d4072e032e047a200021919`, rejoué deux fois après le prélude) :

| | résultat |
|---|---|
| sabotage : une espace ajoutée au texte | refusée, **0 fonction créée** |
| sabotage : `'version', 4` dans le texte | refusée, 0 fonction créée |
| la vraie, deux fois | 0 erreur aux deux passages |
| le catalogue après | `pg_dump --schema-only` de l'imitation migrée = celui d'une base neuve au schéma de la cible, au caractère près (seuls les deux jetons `\restrict` tirés au hasard par `pg_dump` diffèrent) |
| la fonction après | md5 du corps, volatilité, `security`, `proconfig`, `proacl` et md5 du commentaire identiques à la base neuve |
| sous verrou : une autre session tient `ACCESS EXCLUSIVE` sur `devis`, `devis_lignes`, `emetteur`, `tarifs_pro`, `clients` | la migration passe en 29 ms : un `create function plpgsql` ne verrouille aucune table. On demande quand même Opus fermé (l'application nouvelle l'appelle, et c'est l'usage) |

**Le relevé AVANT, sur la vraie base** (`SupabaseLecture`, la FORME
seulement) — corrigé par BS-4 et BS-5 :

```sql
select current_setting('server_version_num') as version,
       current_setting('TimeZone') as fuseau,
       (select count(*) from pg_proc where proname = 'instantane_du_devis') as fonction,
       (select count(*) from pg_stat_activity
         where state = 'active' and pid <> pg_backend_pid() and backend_type = 'client backend') as actives,
       (select count(*) from pg_stat_activity
         where state is null and pid <> pg_backend_pid() and backend_type = 'client backend') as illisibles,
       pg_has_role(current_user, 'pg_read_all_stats', 'member') as voit_tout,
       (select count(*) from pg_event_trigger where evtname = 'pgrst_ddl_watch') as pgrst_watch,
       (select count(*) from public.devis) as devis,
       (select count(*) from public.devis_lignes) as lignes;

select count(*) as colonnes,
       count(*) filter (where has_column_privilege('authenticated', c.oid, a.attname, 'select')) as lisibles
  from pg_class c join pg_namespace n on n.oid = c.relnamespace
  join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
 where n.nspname = 'public'
   and c.relname in ('devis','devis_lignes','devis_tva','entreprise_registre','emetteur','emetteur_assurances',
                     'tarifs_pro','preuves_tva','emetteur_lieux_depot','emetteur_labels','emetteur_sous_traitants','clients');
```

Relevé le 07/12 (MESURÉ) : version 170011, fuseau UTC, fonction 0, actives
0, illisibles **0** (7 processus de fond à l'état vide, écartés par le
filtre), voit_tout vrai, pgrst_watch 1, 3 devis, 11 lignes ; **198 colonnes,
198 lisibles** (elles contiennent les 158 que la fonction nomme en
sélection, `where` et `order by`). Plus : le md5 de `motifs_refus_remise`,
`est_mon_entreprise` et `mes_entreprises`, comparés à l'imitation. Attendu
au jour de la livraison : les mêmes valeurs (les comptes peuvent avoir
changé si le propriétaire a écrit des devis : on le dit, on ne s'arrête pas).

**Le relevé APRÈS** : la fonction 1 ; md5 du corps égal à la simulation ;
`provolatile` s, `prosecdef` f, `proconfig`, `proacl` (sans `anon`) ; md5 du
commentaire ; aucune fonction de déclencheur exécutable par `anon` ou
`authenticated` ; et, comparés au relevé avant : les comptes,
`max(modifie_le)` et `max(generation)` des devis, l'empreinte `id:xmin` de
`devis`, `devis_lignes`, `devis_tva`, `emetteur` (aucune ligne réécrite).
**Puis PostgREST** (BS-10) : `POST /rest/v1/rpc/instantane_du_devis` avec la
seule clé publiable et `{"p_devis": "00000000-0000-4000-8000-000000000000"}`
doit rendre **401 · 42501** (la fonction est connue et refusée à `anon`) ;
**404 · PGRST202** voudrait dire que le cache n'est pas rechargé : on ne
dit pas au propriétaire de faire `git pull` avant de l'avoir vu passer à 401
(le commit 3 peut être poussé avant, avec son avertissement, comme M2). Puis les
conseillers de sécurité de Supabase : aucune alerte nouvelle.

### 3.7 L'essai SQL neuf : `supabase/essais-section-49-instantane.sql`

**Son entrée** dans `ESSAIS` de `scripts/jouer-essais-sql.mjs` (après
`essais-section-49-remise`) — CT-5 :

```js
{
  nom: 'essais-section-49-instantane',
  raison: 'l’instantané d’un devis calculé par la base : la garde, les filtres (par une enveloppe definer), '
    + 'le jour, les droits, les chemins de champs-instantane.json',
  annonce: { motif: /FIN — (\d+) refus attendus/ },
  audit: true,
},
```

L'essai finit par `\echo 'FIN — N refus attendus'` (N écrit AVANT de jouer,
puis tenu à chaque passage : `verdictPropre` compare le compte annoncé au
compte vu), et chaque titre de cas qui refuse porte « (attendu : ERROR
OP027) », « (attendu : ERROR 42501) » ou « (attendu : ERROR 21000) », que
l'audit juge À SA PLACE. Sans l'un et l'autre, le premier `--figer`
gèlerait un refus manquant sans un mot (il n'y a pas d'ancien oracle pour
la garde de perte). `FIGES` de `verifier-atelier` passe de `{ essais: 34,
procedures: 4, parites: 1 }` à `{ essais: 35, … }`. Son oracle se fige par
`npm run essais-sql -- --figer essais-section-49-instantane`, et son diff
se relit ligne par ligne.

**Ses sorties** sont des BOOLÉENS et des comptes, jamais une date brute ni
un identifiant tiré au hasard. **Tous ses identifiants sont écrits en dur**
(un ordre départagé par `id` ne doit pas dépendre d'un tirage).

**Le décor**, écrit dans l'essai (il ne lit pas `comprendre/decor.sql`, hors
du dépôt) : deux artisans A et B par `preuves_siret` + `auth.users` aux SIRET
fictifs de l'essai 49, un particulier P ; « Mon entreprise » de A complète au
régime réel ; **B présent dans CHAQUE table que la fonction lit** (BS-2) :
une entreprise active, un émetteur, une ligne de tarifs, une preuve de TVA
(SIREN `000049106`, numéro `FR84000049106` — clé `(12 + 3 × (49106 mod 97))
mod 97 = 84`, DÉDUIT par BS), une assurance, un lieu, un signe, un
sous-traitant, une fiche client ; pour A : deux assurances, trois lieux,
trois signes, deux sous-traitants, deux clients, une déclaration de TVA. Puis
le devis de A **par le chemin d'un client** (`set local role
authenticated`, le jeton de A), avec `dechets_lieux = [L2, L-de-B, L1,
orphelin, L2]`, `energie_sous_traitants = [S2, S-de-B, S1]`, et deux lignes
au même `ordre`. **Un `created_at` choisi** (deux signes au même instant,
une assurance au `created_at` vide) ne se pose que sous `set local
session_replication_role = replica`, le temps de ces seuls ordres, puis
`set local session_replication_role = origin` aussitôt, et une ligne
l'affirme (`current_setting('session_replication_role') = 'origin' as
origine_attendu_t`) avant toute écriture du devis : `tient_le_label()` et
`tient_l_assurance()` posent `clock_timestamp()` pour TOUS les rôles (LU,
l. 11655 et 12050 ; BS-7), et un `replica` resté posé sauterait
`tient_le_devis` et le recalcul sans un mot.

| cas | ce qu'il prouve | forme du résultat |
|---|---|---|
| 0 | la donnée existe : le devis de A, 7 lignes ; 4 lieux (dont 1 de B), 4 signes (dont 1 de B), 3 sous-traitants (dont 1 de B) ; B a une entreprise active, un émetteur, des tarifs, une preuve de TVA, une assurance, une fiche client | comptes `_attendu_<n>` |
| 1 | A lit son instantané : 14 clés, `version` = 3, la liste des clés | `…_attendu_t` |
| 2 | **les chemins** : la sortie du devis complet, parcourue par une CTE récursive (objets → `.clé`, listes d'objets → `[]`, listes de valeurs simples → la feuille), = les 148 chemins de `champs-instantane.json` (lus par `\set champs \`cat supabase/champs-instantane.json\``) moins `statut`, `mode`, `versions.composition`, `versions.gabarit` : en trop **vide**, en moins **vide** (MESURÉ par le prototype : 144 / 144, `cahier-proto/chemins-sql.sql`). Il tient AUSSI les chemins « jamais » dehors (BS-6) | `coalesce(string_agg(…), '') as en_trop_attendu_vide`, idem `en_moins_attendu_vide` — **`_attendu_vide`**, pas `_attendu_aucun`, qui n'est pas une valeur spéciale du juge (CT-9, LU l. 522) |
| 3 | OP027, QUATRE refus, chacun dans son propre ordre et sous son propre titre : B sur le devis de A ; A sur un identifiant inventé ; P ; sans jeton. Puis, en SQL : `LAST_ERROR_SQLSTATE = 'OP027'` et `LAST_ERROR_MESSAGE` égal à la phrase | 4 erreurs « (attendu : ERROR OP027) » |
| 4 | `anon` : `42501` | 1 erreur « (attendu : ERROR 42501) » |
| 5 | le catalogue : `has_function_privilege` (anon **f**, authenticated **t**), `prosecdef` **f**, `provolatile` **s**, `proconfig` exact, 0 dépendance dans `pg_depend` | `_attendu_t` |
| 6 | les lieux : `[L2, L1]` exactement (doublon, orphelin, autre entreprise écartés, ordre du devis) ; avec `dechets_concerne` « Non » : `[]` ; vide (sans réponse) : la liste filtrée | `_attendu_t` ×3 |
| 7 | les signes : `{aucun}` → `[]` ; travaux vides → `[]` ; un travail coché → les signes de A qui le portent, jamais celui de B, triés `created_at` puis `id` (deux signes au même `created_at`, posés sous `replica` comme dit plus haut) | `_attendu_t` ×3 |
| 8 | les sous-traitants : « Non » avec des identifiants → `[]` ; vide → `[]` ; « Oui » → `[S2, S1]` | `_attendu_t` ×3 |
| 9 | **l'enveloppe `security definer`** (BS-2), créée dans la transaction de l'essai (son propriétaire est le superutilisateur, comme `postgres` sur la vraie base, qui a `rolbypassrls` — MESURÉ par BS) : (a) sous A, **`env(d) = instantane_du_devis(d)`** (`jsonb =`) — une seule égalité voit d'un coup les 8 filtres non équivalents (assurances, émetteur, tarifs, preuve de TVA, entreprise, lieux, signes, sous-traitants) ; (b) sous B, `env(devis de A)` → OP027 ; (c) **les contre-épreuves, DÉRIVÉES de la vraie fonction** (`replace(replace(pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure), 'public.instantane_du_devis(', 'public.instantane_sans_<x>('), '<le filtre>', '<sans>') \gexec`, jamais recopiées à la main — MESURÉ le 07/12, `v2-verif/contre-epreuve-derivee.sql`) : pour chacun des 8 filtres, le texte remplacé EXISTE (`…_present_attendu_t`) ; par l'enveloppe, une copie sans filtre d'une LISTE n'est pas égale à la vraie (`…_egale_attendu_f`), une copie sans filtre d'un OBJET lève 21000 « more than one row » (MESURÉ par BS et le 07/12 : émetteur, tarifs, preuve de TVA, entreprise) ; (d) une copie dérivée SANS la garde `est_mon_entreprise` : par l'enveloppe, B **lit** l'objet du devis de A (`_attendu_t`) ; sans l'enveloppe, OP027 (la RLS cache l'oubli). **Le filtre du client (`c.pro_id`) est une mutation équivalente** (le client est lu par sa clé, et OP013 interdit d'en nommer un autre) : nommé, pas éprouvé | (a) `_attendu_t` ; (b) 1 erreur « (attendu : ERROR OP027) » ; (c) 8 `_present_attendu_t`, 4 `_egale_attendu_f`, 4 erreurs « (attendu : ERROR 21000) » ; (d) `_attendu_t` et 1 erreur « (attendu : ERROR OP027) » |
| 10 | le jour : `(r->>'jour')::date = (now() at time zone 'Europe/Paris')::date` et `jsonb_typeof(r->'annee') = 'number'`, dans la même transaction (il ne voit qu'une fonction qui ne rendrait pas son propre calcul ; la confrontation des deux règles du jour est dans la parité, §5) | `_attendu_t` |
| 11 | le fuseau de la session : `set local timezone = 'Europe/Paris'` puis l'instantané : identique à celui de la session UTC (`=` sur `jsonb`) | `_attendu_t` |
| 12 | **une colonne NOMMÉE fermée, pour de vrai** (BS-1, PT-2) : dans un `savepoint`, `revoke select on public.devis from authenticated`, puis `grant select (<toutes les colonnes sauf objet>)` (la liste lue dans `pg_attribute`, `\gexec`) ; le témoin `has_column_privilege('authenticated','public.devis','objet','select') as objet_lisible_attendu_f` ; puis l'appel → 42501 ; `rollback to savepoint`. Puis la même forme sauf `generation` (une colonne NON nommée) : témoin `generation_lisible_attendu_f`, et l'instantané rendu (`_attendu_t`). MESURÉ le 07/12 (`v2-verif/cas12-forme-b.sql`) | `objet_lisible_attendu_f`, 1 erreur « (attendu : ERROR 42501) », `generation_lisible_attendu_f`, `rendu_attendu_t` |
| 14 | une ligne de 2 000 caractères et une désignation Unicode (émoji astral, accents combinés, insécable) rendues telles quelles (`= l.designation`) | `_attendu_t` |
| 15 | la ventilation : après une ligne retirée, un taux tombé à `nb_lignes = 0` n'apparaît pas | `_attendu_t` |
| 16 | 500 lignes (le plafond OP014), écrites par le chemin d'un client : `jsonb_array_length(r->'lignes') = 500`, et la première et la dernière dans l'ordre `ordre, id` (aucun temps mesuré : il rendrait l'essai instable ; le temps se mesure à la construction et se dit dans le compte rendu) | `_attendu_t` ×2 |

**Le cas 13 de la v1 est retiré** : le cas 2 le contient (BS-6, PT-7).

**Le compte annoncé** : 4 (cas 3) + 1 (cas 4) + 6 (cas 9 : b, quatre
21000, d) + 1 (cas 12) = **12**, plus celles du décor s'il en a (aucune
prévue). Le constructeur recompte en écrivant l'essai, AVANT de le jouer.

### 3.8 Les listes fermées que la fonction fait rougir — MESURÉ par la v1

Fonction ajoutée au `schema.sql` d'un clone de `d759079`, puis
`npm run essais-sql` (39 entrées) et `npm run verifier` (60 contrôles)
(`cahier-proto/essais-avec-fonction.log`, `verifier-avec-fonction.log`) :

**Les essais SQL : 3 sur 39 rougissent, et seulement eux.**

| essai | ce qui rougit | à faire, EN LE DÉCIDANT |
|---|---|---|
| 46, cas 26 bis « personne d'autre ne lit ces six tables » | `hors_liste_attendu_aucune` = `instantane_du_devis` ; `liste_attendu_t`, `lieux_liste_fermee_attendu_t`, `labels_liste_fermee_attendu_t`, `sous_traitants_liste_fermee_attendu_t` = f | ajouter le nom aux cinq listes (l. 1010 et 1075-1094 de l'essai) ; `definer_attendu_0` reste 0 ; refiger, relire le diff |
| 47, cas 14 (lecteurs de `tarifs_pro` et de l'émetteur) | `liste_fermee_attendu_t` = f, deux fois | ajouter le nom ; « aucune security definer » reste vrai |
| 49, cas 27a (qui nomme `devis`, `devis_lignes`, `devis_tva`) | `liste_fermee_attendu_t` = f | ajouter `public.instantane_du_devis` ; `definer_attendu_recalcule_devis` inchangé |

Restent verts, et doivent le rester : 27b (désormais en deux listes,
commit 0a), 27c, 27d de l'essai 49 ; 51d (L1, L1 bis : le corps ne nomme ni
`users` ni `professional_profiles`) ; 49-remise ; 54 ; la parité
`cas-remise` (237 cas) ; les quatre procédures.

**Les contrôles `node` : 3 sur 60 rougissent** (sur le seul `schema.sql`) :

| contrôle | vérification qui rougit | à faire (commit 1) |
|---|---|---|
| `verifier-devis` | « chaque `grant` et chaque `revoke` qui nomme une table ou une fonction du devis … est dans la liste FERMÉE » | ajouter les deux ordres de droits de la fonction |
| | « les fonctions qui nomment les tables du devis sont EXACTEMENT la liste fermée » (`FERMEE`, l. 4882) | ajouter `instantane_du_devis` |
| | « aucune fonction SQL nouvelle ne lit l'émetteur ni les tarifs … HORS `motifs_refus_remise` » (l. 5690) | une PORTE VOULUE, rouverte en le disant : la nouvelle les lit pour son seul titulaire (invoker, RLS, filtres, OP027). La vérification devient : deux exceptions NOMMÉES, et **la fonction comparée ENTIÈRE** (commentaires retirés, blancs réduits) à une copie écrite dans le contrôle — changer son SQL se DÉCIDE, et c'est la seule garde des mutations équivalentes (S18, S25, et le filtre du client) ; côté JavaScript, un seul `.rpc('instantane_du_devis', { p_devis: … })` permis, à côté de celui de `motifs_refus_remise` |
| | « OP027 : levé UNE fois dans tout le schéma » (l. 9825) | DEUX fois, par `motifs_refus_remise` et `instantane_du_devis`, la MÊME phrase octet pour octet que `REFUS_REMISE.OP027` |
| `verifier-emetteur` | « aucune fonction hors d'une liste fermée ne lit ces six tables » (l. 2269) | ajouter le nom à `LISTES` ; la règle « aucune `definer` » reste |
| `verifier-legal` | « aucune fonction hors d'une liste fermée ne lit ces tables » (l. 1014) | ajouter le nom à `LISTES` ; l'engagement « aucun écran ne montre les prix d'un artisan à un autre » reste vrai — la fonction ne rend que SES lignes |

**Pas au commit 1** : les deux épingles exactes de `fonctionAbsente` dans
`verifier-devis` (l. 10321-10329) changent au commit 3, avec `api.js`
(CT-7). `verifier-tarifs` reste vert (règle 25, MESURÉ), `verifier-lectures`
aussi (MESURÉ par la v1). La raison de chaque ouverture s'écrit dans le
contrôle, à côté du nom.

---

## 4. Le téléphone

### 4.1 Ce que l'aperçu appelle

`lireLApercu` (`SaisieDevisScreen.js` l. 2275) devient :

```js
const [rInstantane, rMotifs] = await Promise.allSettled([
  api.instantaneDuDevisDeLaBase(id),
  api.motifsRefusRemise(id),
]);
```

puis le logo, comme aujourd'hui, à partir de
`rInstantane.value.emetteur.logo_chemin` (le même code, le même délai de
15 s, le même `durees.logo`). La liste « Pour le remettre » reste NON
bloquante. Les refus de la lecture :

| cas | phrase | bouton |
|---|---|---|
| OP027 (le devis d'un autre, ou disparu) | `PHRASES_LECTURE.devisAbsent` (« [lecture du devis] Ce devis n’existe plus, ou n’est plus à vous. ») | `revenir` |
| `baseEnRetard` (la fonction absente : PGRST202, ou 42883 qui NOMME `instantane_du_devis`) | `PHRASES_LECTURE.baseEnRetard` (nouvelle, §6) | `revenir` |
| 42501 (un droit manquant : réessayer rendrait la même réponse) | `` `[lecture du devis] ${messageClair(e)}` `` | `revenir` |
| 57014 (la base a arrêté la requête après 8 s ; la phrase d'`erreurs.js` dit déjà « réessayez dans quelques minutes ») | `` `[lecture du devis] ${messageClair(e)}` `` | `revenir` |
| autre échec (réseau, délai côté téléphone) | `` `[lecture du devis] ${messageClair(e)}` `` | `reessayer` |

Les préfixes « [lecture de « Mon entreprise »] » et « [lecture du client] »
disparaissent de CE chemin : une seule lecture ne peut pas échouer à moitié.
`donnees` devient `{ faitsDeLaBase, statut: STATUT, mode: 'apercu', motifs,
logo }`.

**Aucun repli vers les anciennes lectures** (la question Q3 de la v1,
tranchée sans être posée : §11.2). Un repli cacherait une divergence
derrière une page qui a l'air juste, et garderait cinq lectures et leurs
contrôles dans `lireLApercu`.

**Dans Opus Dev seulement** (`if (__DEV__) { … }`, la seule forme que Metro
retire du paquet publié, M0) : après une lecture réussie de la base,
`lireLApercu` refait AUSSI les lectures d'aujourd'hui (`api.unDevis`,
`api.monEmetteur`, `api.monEntreprise`, puis `api.ficheDuCarnet` — avec
leurs délais actuels), passe le miroir (`faitsDuDevis`, §4.3, avec
`maintenant = Date.now()`), et compare à `faitsDeLaBase` par
`cheminsQuiDifferent(faitsDeLaBase, faitsDuMiroir, { sauf: ['jour',
'annee'] })` (§4.3). Le résultat, `controle`, va dans le retour de la
lecture : `{ egal: true }`, `{ egal: false, chemins: [...] }` (les CHEMINS
seulement, jamais une valeur), ou `{ echec: '<lecture qui a échoué>' }`.
**Ce contrôle ne bloque jamais l'aperçu** et ne change rien à la page
(PT-6). C'est la seule mesure de Hermes + PostgREST + PostgreSQL 17 + les
vraies données ensemble.

### 4.2 L'API (`src/lib/api.js`)

- **`instantaneDuDevisDeLaBase(id)`** : `rpc('instantane_du_devis', {
  p_devis: id })` sous `lectureDevis` (délai et annulation), le nom « La
  lecture du devis ». Une réponse qui n'est pas un objet est une erreur.
- **`fonctionAbsente(erreur, nom)`** prend le NOM de la fonction (aujourd'hui
  il ne reconnaît que `motifs_refus_remise` sur 42883, l. 3884-3889) :
  42883 ne vaut « base en retard » que si le message nomme CETTE fonction
  (TXT-8 de 2b-1) ; les deux appels passent leur nom. Ses deux épingles
  exactes de `verifier-devis` (l. 10321-10329) changent dans le MÊME commit
  (le commit 3, CT-7).
- **La démonstration** (sans `.env`) : `instantaneDuDevisDeLaBaseDemo(id)`
  vit **à côté de `motifsRefusRemiseDemo` (l. 3906), hors de la branche
  `__DEV__`, comme elle** — seules les DONNÉES de démonstration
  (`demo.js`, `devis-demo.js`) sont chargées dans `if (__DEV__)` (l. 97-102,
  LU ; PT-9). Elle lit ce que lisent déjà les démonstrations existantes
  (`unDevisDemo`, `monEmetteurDemo`, `monEntrepriseDemo`,
  `ficheDuCarnetDemo`, l. 3838, 2315, 6355, 2094 — ou, plus près de la
  base, `baseDevisDeDemo().un(moiEnDemo(), devisId)` comme
  `motifsRefusRemiseDemo`), fait tourner `faitsDuDevis` avec `maintenant =
  Date.now()`, et rend OP027 (la phrase de la base, `ErreurDeLaBase`) pour
  un devis inconnu ou d'un autre.
  `export const instantaneDuDevisDeLaBase = hasSupabase ? …Supabase :
  …Demo;`.

### 4.3 L'instantané au téléphone (`src/lib/instantane-devis.js`)

Une séparation, sans changer UN caractère de ce que rend
`instantaneDuDevis` :

- **`faitsDuDevis(entrees)`** (nouvelle, exportée) : ce
  qu'`instantaneDuDevis` fait aujourd'hui APRÈS le contrôle D13 — les trois
  listes filtrées, `liste_non_lue`, `devis_absent`, les 144 chemins —, sans
  `statut`, `mode`, `versions`. Elle rend `{ ok: true, faits }` ou ses
  refus.
- **`instantaneDuDevis(entrees)`** : les mêmes contrôles d'entrée qu'avant,
  D13 (avant les listes, comme aujourd'hui), puis `faitsDuDevis`, puis
  `statut`, `mode`, `versions`. Son résultat est égal, au caractère près, à
  l'ancien : B.15 (307 cas), H.6 (les exemples) et les deux références des
  pages le tiennent.
- **`instantaneDeLaBase(faits, { statut, mode })`** (nouvelle) :
  1. LÈVE sur un statut ou un mode inconnu (comme `instantaneDuDevis`) ;
  2. **la version, dans les DEUX sens** (PT-1, DR-5) : `faits.version <
     VERSION_INSTANTANE` → `{ ok: false, raison: 'base_en_retard', version
     }` ; `faits.version > VERSION_INSTANTANE` → `{ ok: false, raison:
     'version_base', version }` ; une version qui n'est pas un entier →
     `forme_base` ;
  3. **la forme** (PT-10) : exactement les 14 clés du §3.2, ni plus ni
     moins ; `devis` un objet, `devis.ventilation` une liste ; `lignes`,
     `assurances`, `lieux`, `labels`, `sous_traitants` des listes ;
     `entreprise`, `emetteur`, `tarifs`, `preuve_tva`, `client` un objet ou
     `null` ; `jour` « AAAA-MM-JJ » ; `annee` un entier égal à l'année de
     `jour`. Sinon `{ ok: false, raison: 'forme_base' }` — jamais une
     exception plus loin dans `documentDuDevis`, qui ferait dire « erreur
     inattendue » et proposer « Réessayer » sur le même échec ;
  4. refait D13 sur les lignes de la base (`coherenceRegime(
     faits.lignes.map(ligneDepuisBase), …)` ; LU par PT : `ligneDepuisBase`
     sur une ligne de l'instantané rend le même `type` et le même
     `tauxTvaCentiemes`, et `ligneContreditLeRegime` ne lit qu'eux) ;
  5. rend `{ ok: true, instantane: { ...faits, statut, mode, versions:
     VERSIONS_DU_RENDU } }`.
- **`cheminsQuiDifferent(a, b, { sauf })`** (nouvelle, pure) : la liste
  TRIÉE des chemins de FEUILLES (avec l'indice des listes : `lignes[3].
  designation`) où deux objets JSON diffèrent — une valeur, un type, une
  clé en trop ou en moins, une longueur de liste —, les chemins de `sauf`
  exceptés. Elle sert la comparaison d'Opus Dev (§4.1) ; la section J la fait
  tourner (§5.3, J.7).
- `instantane-devis.js` n'importe que ce qu'il importe déjà
  (`ligneDepuisBase` vient de `devis.js`, déjà importé). Aucun fichier
  nouveau dans `src/` (la fermeture de I.1 ne bouge pas).

### 4.4 La composition (`src/lib/composition-apercu.js`)

`composerLApercu(donnees, maintenant, polices, options)` choisit son chemin
par une clé :

```js
const r = Object.prototype.hasOwnProperty.call(lu, 'faitsDeLaBase')
  ? instantaneDeLaBase(lu.faitsDeLaBase, { statut: lu.statut, mode: lu.mode })
  : instantaneDuDevis({ ...entrees, maintenant });
```

Le reste ne change pas (`documentDuDevis`, `devisHtml`, `faitsDeLApercu`, la
présentation enregistrée lue dans `r.instantane.emetteur`, le logo). Sur le
chemin de la base, `maintenant` n'est pas lu (le jour vient de la base) ; la
séance le passe toujours. Cette branche est tenue par J.3 (§5.3), qui
compose PAR `composerLApercu` (PT-4).

### 4.5 La séance (`src/lib/etapes-apercu.js`)

- **Trois raisons de plus**, chacune avec sa phrase (§6) et le bouton
  `revenir` : `base_en_retard`, `version_base`, `forme_base`. Les raisons
  existantes (`devis_absent`, `regime_contradictoire`, `liste_non_lue`,
  `presentation_inconnue`) gardent leurs phrases et leurs boutons ;
  `liste_non_lue` ne peut plus arriver par la base (elle lit ses propres
  tables, et rend `[]`), mais reste pour les exemples et la démonstration
  (PT-12 : rien ne change).
- **Le seul champ nouveau que la séance recopie de la lecture** est
  `controle` (Opus Dev), à côté de `durees.logo` (l. 668), avec ses
  vérifications G et H. **Aucune durée nouvelle** (PT-8) : `durees.lecture`
  (l. 666) mesure déjà toute la lecture.

### 4.6 Versions, empreintes, références : rien ne bouge

- `VERSION_INSTANTANE` reste **3** ; J.5 exige que le nombre écrit dans la
  fonction (`'version', 3`) soit égal à la constante.
- `VERSIONS_DU_RENDU` reste `{ composition: 5, gabarit: 5 }`.
- E1…El et le tampon : **inchangés** — ils viennent des exemples, composés
  par `instantaneDuDevis`.
- B.15 et les deux références : **inchangées** — bâties par
  `lesCasDeB15()`, qui appelle `instantaneDuDevis`.
- **Pourquoi la page ne change pas** (MESURÉ sur 9 sorties par la v1, et
  rejoué par PT) : à partir de l'instantané de la base et de celui du
  téléphone, `documentDuDevis` puis `devisHtml` rendent le MÊME document et
  les MÊMES pages en « Épuré », « Classique » et « Compact » — la
  composition lit l'instantané par NOMS de clés et parcourt ses tableaux
  dans leur ordre, que la fonction pose. J.3 le refait PAR
  `composerLApercu`.
- **H.3 rougira** (`verifier-apercu` l. 10140-10215 : il fige la forme de
  `lireLApercu`) : il est récrit en le disant, pour figer la forme nouvelle
  — un seul appel à `instantaneDuDevisDeLaBase` hors de la branche
  `__DEV__`, `motifs` toujours non bloquant, `faitsDeLaBase` passé tel quel,
  les cinq boutons du §4.1, et **aucun appel à `unDevis`, `monEmetteur`,
  `monEntreprise`, `ficheDuCarnet` dans `lireLApercu` HORS de la branche
  `if (__DEV__) { … }`** de la comparaison.

### 4.7 La démonstration, les exemples, Opus Dev

- **La démonstration** passe par le MÊME chemin que la vraie base
  (`faitsDeLaBase`), nourri par le miroir : `mesure-apercu` et `mesure-devis`
  éprouvent donc le chemin nouveau au navigateur.
- **Les exemples d'Opus Dev** gardent `instantaneDuDevis` (ce sont des devis
  inventés, jamais en base) : rien ne change pour eux, ni leurs empreintes.
- **« Détails de la fabrication »** (Opus Dev) gagne UNE ligne, sur un vrai
  devis : « Base et téléphone : identiques », « Base et téléphone : N
  chemins diffèrent — a, b, c, d, e » (cinq au plus, puis « et N autres »),
  ou « Base et téléphone : comparaison impossible (<la lecture>) ». Jamais
  une valeur. Rien sur les exemples (ils ne passent pas par la base).

### 4.8 Ce qui change pour l'artisan (à lui dire)

- **Le jour pris en compte par l'aperçu vient de la base, à l'heure de
  Paris** — il décide de l'année du numéro en attente et de la validité de
  ses attestations et labels sur la page. Le téléphone le calculait DÉJÀ à
  l'heure de Paris, quel que soit son fuseau (`jourAParis`, LU) : **seul un
  téléphone dont l'horloge est fausse verra une différence**. C'est la même
  horloge que celle de la remise de 2c-3b — pas forcément le même jour : un
  aperçu se fait un jour, la remise un autre (DR-1).
- **Les avis « À vérifier » de la saisie** (l'attestation qui arrive à
  échéance, le label) restent calculés au jour du téléphone : un téléphone à
  l'horloge fausse peut voir deux jugements différents le même jour. Rare
  (PT-16).
- **Les messages d'échec de l'aperçu changent** : « [lecture de « Mon
  entreprise »] » et « [lecture du client] » disparaissent (une seule
  lecture), et trois refus nouveaux peuvent apparaître — tous dans les cas
  où l'application et la base ne sont pas à la même version (§6) (DR-12).
- La page elle-même ne change pas d'un caractère.

---

## 5. La preuve de parité

### 5.1 Le générateur : `scripts/generer-cas-instantane.mjs`

Sur le modèle de `generer-cas-remise.mjs` (MÊME interface : il crée sa base
`cas_instantane_<pid>`, joue `local-prelude.sql` puis `schema.sql` deux
fois, la supprime à la fin même en cas d'échec ; `PGHOST`, `PGPORT`,
`PGUSER` ; `--verifier` compare le TEXTE entier sans écrire). En plus :

- **il refuse un `PGHOST` qui n'est ni un chemin absolu, ni une socket
  abstraite (`@…`), ni `localhost` / `127.0.0.1`** (BS-8) : il écrit dans
  `auth.users` et coupe les déclencheurs le temps de quelques ordres ;
  « jamais la vraie base » ne doit pas être qu'un commentaire ;
- **tout identifiant est écrit en dur** (comptes, entreprises, devis,
  lignes, assurances, lieux, signes, sous-traitants, clients), et **tout
  numéro d'écriture** (`generation`) aussi (1, 2, 3…) : un ordre départagé
  par `id` ne dépend d'aucun tirage (BS-8, PT-3) ;
- **son bloc `if (VERIFIER) { … } else { … }` est figé** par
  `verifier-juge-sql` (CT-1), comme celui de `generer-cas-remise.mjs` depuis
  le commit 0a.

Pour chaque situation, dans un `savepoint` :

1. **le décor** en superutilisateur (l'entreprise, « Mon entreprise », les
   listes ; B présent dans chaque table, comme dans l'essai) ;
2. **les horodatages FIXÉS**, sous `set local session_replication_role =
   replica` le temps de ces seuls ordres, puis `set local
   session_replication_role = origin` : les `created_at` des assurances et
   des signes (dont deux égaux, et un vide — situation 8), 
   `chantier_neuf_conso_le`, `reconnu_le`, `declare_le`, et
   **`entreprise_registre.verifie_le`** (PT-3 : il s'imprime, « consultée le
   … »), à des valeurs FIXES aux fractions variées (« .120479 », « .1 »,
   aucune) et, pour certains cas, sur les BORDS du jour de Paris (§5.2) ;
3. **le générateur AFFIRME `current_setting('session_replication_role') =
   'origin'`** (sinon il s'arrête) ; puis le devis et ses lignes **par le
   chemin d'un client** (rôle `authenticated`, jeton de l'artisan : droits
   de colonne, `tient_le_devis`, recalcul) ;
4. **les lectures BRUTES**, sur les mêmes colonnes et les mêmes `order by`
   qu'`api.js`, en JSON produit par PostgreSQL (`to_jsonb`, `jsonb_agg …
   order by`), **session en UTC** (en `Europe/Paris`, quatre chemins
   divergent — MESURÉ par la v1). **Toute colonne volatile que l'instantané
   n'emploie ni comme valeur ni pour un ordre** (les `created_at`,
   `modifie_le`, `regime_tva_declare_le` qui restent — 28 valeurs à la
   microseconde du passage relevées dans `comprendre/lectures-A.json`,
   MESURÉ) **est remise à `null`** par une liste FERMÉE `VOLATILES` (table →
   colonnes) écrite dans le générateur. Si l'instantané en employait une,
   J.1 le verrait (le miroir ne rendrait plus la base) ;
5. **la sortie de la vraie fonction** (rôle `authenticated`, jeton) ;
6. **le jour** : le générateur VÉRIFIE que `base.jour` est le jour de Paris
   lu par PostgreSQL DANS LA MÊME TRANSACTION (`(now() at time zone
   'Europe/Paris')::date`) et que `base.annee` est son année (CT-11 : jamais
   l'horloge de `node`, qui rougirait à cheval sur minuit) ; puis il
   remplace `jour` et `annee` par ceux de l'instant FIXE du cas
   (`maintenant`, en millisecondes), **convertis par PostgreSQL** (`select
   (to_timestamp(<maintenant> / 1000.0) at time zone 'Europe/Paris')::date`)
   — **jamais par `jourAParis`**, sinon J.1 comparerait `jourAParis` à
   lui-même (PT-5). Cette conversion vit dans UNE fonction du générateur,
   `jourParLaBase(client, maintenant)`, que `verifier-juge-sql` fige
   (commentaires retirés) avec le bloc `if (VERIFIER)` : remplacée par
   `jourAParis`, le fichier ne changerait pas d'un octet aujourd'hui (les
   deux règles s'accordent sur les dix bords, MESURÉ), donc seule sa forme
   figée la garde (S41) ;
7. `rollback to savepoint`.

**La garde d'écriture** (PT-3) : le générateur refuse d'écrire (et
`--verifier` refuse de comparer) si une valeur de la forme d'un horodatage
`AAAA-MM-JJ[T ]hh:mm` datée à moins de deux jours du passage reste dans le
fichier.

**Format** (`supabase/cas-instantane.json`, un cas par ligne) : `{ n, nom,
maintenant, lectures: { devis, lignes, devis_tva, entreprise, emetteur,
assurances, tarifs, preuve_tva, lieux, labels, sous_traitants, client },
base }`, avec un `_lisez_moi` qui dit tout ce qui précède (fixé, remis à
`null`, converti par PostgreSQL). Les lectures portent les noms de la BASE
(pas la sortie de `rowToDevis`) : `cas-remise.json` reste intact.

**Son entrée dans `PARITES`** (après la généralisation du commit 0a) :

```js
{
  nom: 'parite-cas-instantane',
  script: 'scripts/generer-cas-instantane.mjs',
  fichier: 'supabase/cas-instantane.json',
  raison: 'la moitié « base » de la parité de l’instantané : la vraie fonction rejouée sur les situations de '
    + 'supabase/cas-instantane.json, dont verifier-apercu fait tourner le miroir',
},
```

et son oracle `supabase/essais-attendus/parite-cas-instantane.txt` (par
`npm run essais-sql -- --figer parite-cas-instantane`, qui fige le NOMBRE
de cas). `FIGES.parites` passe à 2. **Total : 41 entrées.**

### 5.2 Les situations : une liste FERMÉE, et sa garde de couverture

Le générateur REFUSE de s'arrêter vert si une branche n'est pas atteinte (le
procédé de 2b-5). Les situations, au moins :

1. le devis complet (toutes les sources, deux lignes au même `ordre`,
   options, réduction, arrhes, retenue, Unicode : émoji astral, accents
   combinés, insécables) ;
2. la réponse « à quel titre » donnée pour un AUTRE client
   (`pour_qui_valable` vide) ;
3. sans client ;
4. déchets « Non » avec des lieux choisis ; déchets sans réponse avec des
   lieux ;
5. lieux : doublon, orphelin, autre entreprise, ordre du devis (dans 1) ;
6. `energie_travaux` `{aucun}` ; vide ; un travail que seul un signe de B
   porte ;
7. sous-traitance « Non » avec des identifiants ; vide avec des
   identifiants ; « Oui » avec doublon, autre entreprise, orphelin ;
8. deux signes au même `created_at` (l'ordre par `id`) ; deux assurances au
   même `created_at` ; et un `created_at` VIDE (la colonne l'admet ; seul
   `replica` le produit) : la base le range en tête (`nulls first`), le
   miroir aussi (DÉDUIT : il compare `created_at ?? ''` par points de code,
   et la chaîne vide vient d'abord, puis l'`id` départage) — MESURÉ par
   cette situation (soupçon S-c de PT) ;
9. sans lignes ; un taux tombé à `nb_lignes = 0` ;
10. le devis d'un troisième artisan C, SANS « Mon entreprise » (ni
    émetteur, ni tarifs, ni preuve de TVA, ni assurance, ni lieu, ni signe,
    ni sous-traitant ; C est l'appelant) : `emetteur`, `tarifs`,
    `preuve_tva` à `null`, les listes à `[]` — B, lui, reste présent dans
    chaque table, pour que les filtres aient quelque chose à écarter ;
11. une entreprise retirée (`retiree_le` posé) : `entreprise` vide ;
12. preuve de TVA `vies` (avec `reconnu_le`) ; `declaration` (avec
    `declare_le`) ;
13. « Oui » au bâtiment neuf (`chantier_neuf_conso_le` posé, puis fixé) ;
14. franchise avec une ligne taxée (D13) : les FAITS sont égaux, et
    `instantaneDeLaBase` refuse avec la même phrase qu'`instantaneDuDevis` ;
15. présentation enregistrée et chemin de logo ; et sans ;
16. client « entreprise » avec SIRET ;
17. la réponse « pour son entreprise » ; « association… » ; vide ;
18. **les BORDS du jour de Paris** (PT-5, bords CORRIGÉS) : le devis
    complet, `maintenant` ET `entreprise.verifie_le` posés sur chacun de
    ces dix instants — minuit de Paris juste avant et juste après :
    `2026-03-28T22:59:59Z` / `23:00:00Z` (avant le passage à l'heure d'été),
    `2026-03-29T21:59:59Z` / `22:00:00Z` (après), `2026-10-24T21:59:59Z` /
    `22:00:00Z` (avant le retour à l'heure d'hiver), `2026-10-25T22:59:59Z`
    / `23:00:00Z` (après), `2026-12-31T22:59:59Z` / `23:00:00Z` (l'année
    change à Paris : `annee` 2026 → 2027). MESURÉ le 07/12 : PostgreSQL et
    `jourAParis` rendent le même jour sur ces dix instants. **Ce ne sont PAS
    les instants de 01:00 UTC proposés par PT** : le changement d'heure ne
    tombe pas à minuit, et ces instants donnent le même jour des deux côtés
    (MESURÉ) — ils n'éprouveraient rien.

**Les 500 lignes ne sont plus une situation de la parité** (soupçon CT) :
elles doubleraient la taille du fichier (`cas-remise.json` pèse déjà
702 666 octets, MESURÉ) sans rien prouver de plus sur l'ordre ou les
valeurs ; l'essai SQL les tient (cas 16).

### 5.3 Le contrôle : `verifier-apercu`, section J (nouvelle)

Chaque vérification nouvelle porte sa CONTRE-ÉPREUVE (« la vérification
n'est pas aveugle ») : un cas fabriqué qui doit la faire rougir.

- **J.1** pour chaque cas, le miroir (`rowToDevis`, `ligneDepuisBase`,
  `totauxDepuisBase`, `clientDepuisBase`, puis `faitsDuDevis` avec
  `maintenant` du cas) rend EXACTEMENT `base` (JSON aux clés triées ;
  MESURÉ sur le prototype : `comprendre/parite.mjs`, 0 écart sur 8
  situations). Contre-épreuve : une copie d'un cas dont UNE valeur de `base`
  est changée est vue différente.
- **J.2** `instantaneDeLaBase(base, …)` et `instantaneDuDevis(…)` rendent le
  même instantané, ou le même refus (D13 : la même phrase). Et, sur des
  faits FABRIQUÉS : version 2 → `base_en_retard` ; version 4 →
  `version_base` ; `lignes` absent, une clé en trop, `annee` en texte →
  `forme_base` ; un statut `'micro'` est rendu tel quel (S29).
- **J.3** composés PAR `composerLApercu` (PT-4), deux fois par cas : `{
  faitsDeLaBase: base, statut, mode: 'apercu', motifs: null, logo }` et `{
  <les entrées du miroir>, motifs: null, logo }`, avec le MÊME `maintenant` :
  les RÉSULTATS ENTIERS sont égaux (`html`, `document`, `places`, `faits`,
  `presentation`, `presentationEnregistree`, `presentationInconnue`), dans
  les trois présentations demandées ET sans présentation demandée (la
  présentation enregistrée) ; au moins un cas avec `presentation_devis`
  posée et un logo (les octets d'essai déjà employés par C.13), un cas sans
  `presentation_devis`, un cas avec un logo `{ chemin, echec }`.
- **J.4** la couverture : chaque situation de la liste fermée est présente,
  et ses prédicats tiennent (un lieu de B écarté, un orphelin écarté, le
  `created_at` vide en tête, chaque bord présent…). Contre-épreuve : un
  fichier fabriqué sans une situation fait rougir J.4.
- **J.5** le nombre `'version', N` écrit dans la fonction de `schema.sql` =
  `VERSION_INSTANTANE`.
- **J.6** les 144 chemins du cas complet + les 4 du téléphone = les 148 de
  `champs-instantane.json`.
- **J.7** `cheminsQuiDifferent` : deux objets égaux → `[]` ; une valeur
  changée → son chemin (avec l'indice de liste) ; une clé en trop ou en
  moins → son chemin ; une liste plus longue → son chemin ; `sauf` respecté
  (`jour`, `annee`).
- **A.6 étendue** (PT-15) : l'empreinte des faits du miroir sur les cas de
  `cas-instantane.json` entre dans ce qu'A.6 compare entre ses trois
  fuseaux et ses deux horloges fausses.

`npm run verifier` reste SANS base : la section J lit le FICHIER et le
TEXTE de `schema.sql` (J.5) ; le générateur ne tourne que dans `PARITES`
(son nom ne commence pas par `verifier-`).

### 5.4 Ce que la parité voit, et ce qu'elle ne voit pas

**Elle voit** : un chemin en trop ou en moins ; une valeur différente ; un
ordre de liste différent ; un filtre de liste qui diverge ; un horodatage
rendu dans un autre fuseau ; un nombre qui changerait de type ; une page qui
changerait (par `composerLApercu`) ; la RÈGLE du jour de Paris de la base
(la même expression que la fonction, appliquée par PostgreSQL à l'instant
fixé) contre celle du téléphone, aux dix bords.

**Elle ne voit pas** :
- **un filtre `pro_id` oublié dans la fonction** : sous la RLS, c'est une
  mutation équivalente (MESURÉ). Seul l'essai, cas 9 (l'enveloppe
  `definer`), le voit ;
- **le filtre « de l'entreprise » du MIROIR** (PT-14) : les lectures,
  faites par le jeton de A, sont déjà filtrées par la RLS ; retirer ce
  filtre du miroir est une mutation équivalente pour J. B.15 le garde côté
  téléphone ;
- **le lien entre les lectures du générateur et celles d'`api.js`** :
  elles sont recopiées, rien ne les relie (soupçon CT). Après le commit 3,
  le vrai aperçu ne passe plus par ces lectures ; le lien avec les VRAIES
  lectures est la comparaison d'Opus Dev (§4.1) ;
- **Hermes** (elle prouve `node`) ; **PostgreSQL 17** (tout est joué sur la
  16) ; **PostgREST** (son JSON vient des fonctions de PostgreSQL :
  DÉDUIT) — la comparaison d'Opus Dev et l'essai sur la vraie base (§9.4)
  les touchent ;
- **le jour réel** dans le fichier (il est fixé) : l'essai, cas 10, le
  tient ;
- un devis hors de la liste des situations.

---

## 6. Les textes de l'écran

Aucun texte de la PAGE ne change (§1, règle 3). L'écran gagne trois phrases
de refus et une ligne de « Détails de la fabrication » (Opus Dev). Elles
vivent dans `PHRASES_DE_LA_SEANCE` (`etapes-apercu.js`, que la saisie
importe sous le nom `PHRASES_LECTURE`), écrites UNE fois, et
`verifier-apercu` (G) les compare en toutes lettres.

| clé | phrase (exacte) | quand | bouton |
|---|---|---|---|
| `baseEnRetard` | « [lecture du devis] La base d’Opus n’est pas encore à jour pour l’aperçu des devis : ce n’est pas que ce devis ait un problème. » | la fonction absente (PGRST202, ou 42883 qui nomme `instantane_du_devis`) ; ou une version rendue PLUS ANCIENNE que celle de l'application (`base_en_retard`) | « Revenir au devis » |
| `versionBase` | « [lecture du devis] La base d’Opus est plus récente que cette version de l’application : mettez Opus à jour pour voir l’aperçu. » | une version rendue PLUS RÉCENTE (`version_base`) | « Revenir au devis » |
| `formeBase` | « [lecture du devis] La base d’Opus a répondu sous une forme que cette version de l’application ne sait pas lire : ce n’est pas que ce devis ait un problème. » | une forme inattendue (`forme_base`) | « Revenir au devis » |

Règles de ces phrases :

- **le subjonctif** (« ait », DR-11) ;
- **le préfixe « [lecture du devis] »** : sur un défaut qu'on ne reproduit
  pas, le message rapporté par l'artisan est la seule donnée (la règle
  d'`envoiTelephone`, CLAUDE.md) ;
- **aucun mot de la liste des mots interdits** (`scripts/donnees/
  mots-interdits.mjs`), ni « vérifié », ni « registre », ni « garanti » :
  le constructeur fait tourner la liste sur les trois phrases ;
- **« Revenir au devis » partout** : réessayer rendrait la même réponse
  (la règle d'E11 de M1) ;
- **la phrase de `versionBase` ne promet rien de plus que ce qui existe** :
  « mettez Opus à jour », comme OP016 (`erreurs.js`), sans délai ni lien.

**Dans Opus Dev, « Détails de la fabrication »** gagne une ligne, par
`detailsDeFabrication` (`etapes-apercu.js` l. 862), à partir de
`etat.controle`, posée juste après la ligne du logo :

| `controle` | ligne |
|---|---|
| `{ egal: true }` | « Base et téléphone : identiques » |
| `{ egal: false, chemins }` | « Base et téléphone : 1 chemin diffère — lignes[3].designation » ; « Base et téléphone : N chemins diffèrent — a, b, c, d, e » (cinq au plus), puis « et N autres » |
| `{ echec: '<lecture>' }` | « Base et téléphone : comparaison impossible (<la lecture>) » — le nom de la lecture, jamais son message |
| absent (un exemple, la démonstration, Android) | rien |

Le singulier sous deux, par `nombreLocal` (déjà dans le fichier). **Jamais
une valeur** : `detailsDeFabrication` ne reçoit pas le document (C-M13), et
un chemin ne porte que des noms de clés et des indices.

**`erreurs.js`** ne gagne aucune phrase : 42501, 57014, le réseau et le
délai passent par `messageClair` comme aujourd'hui ; OP027 est déjà
`REFUS_REMISE.OP027`.

**Les textes légaux ne changent pas** (aucune donnée nouvelle n'est
collectée ni transmise : la base calcule ce qu'elle gardait déjà). La
`VERSION` des conditions ne bouge pas.

---

## 7. Les contrôles

### 7.1 Ce qui change, contrôle par contrôle

| contrôle | commit | ce qui change | pourquoi |
|---|---|---|---|
| `verifier-juge-sql` | 0a, 2 | fige les sections 4 à 6 de `principal()` et le corps de `jouerParite` (0a) ; fige le bloc `if (VERIFIER)` de `generer-cas-remise.mjs` (0a) puis de `generer-cas-instantane.mjs` avec sa fonction `jourParLaBase` (2) | V1, CT-1, CT-2, S41 |
| `verifier-devis` | 0a, 1, 3 | (0a) l'épingle du cas 27b en deux requêtes ; (1) les deux ordres de droits dans la liste fermée, `instantane_du_devis` dans `FERMEE`, la porte rouverte avec la fonction comparée ENTIÈRE à une copie écrite dans le contrôle, OP027 levé deux fois avec la même phrase, un seul `.rpc('instantane_du_devis'…)` ; (3) les deux épingles de `fonctionAbsente` (l. 10321-10329) | §3.8, CT-3, CT-7 |
| `verifier-backoffice` | 0a | lit l'`alter … set default clock_timestamp()` du journal d'administration | C5 |
| `verifier-atelier` | 0b, 1, 2 | (0b) lance `lire-exports` sur un dossier vide et exige le code 1 ; (1) `FIGES.essais` 34 → 35 ; (2) `FIGES.parites` 1 → 2 | 4.1, CT-10, CT-5, CT-6 |
| `verifier-emetteur` | 1 | `instantane_du_devis` dans `LISTES` (avec sa raison) ; « aucune `definer` » reste | §3.8 |
| `verifier-legal` | 1 | `instantane_du_devis` dans `LISTES` ; l'engagement « aucun écran ne montre les prix d'un artisan à un autre » reste | §3.8 |
| `verifier-apercu` | 2, 3 | (2) la section J (J.1 à J.7) et l'extension d'A.6 ; (3) H.3 récrit pour la forme nouvelle de `lireLApercu` ; G : les trois raisons nouvelles, leurs phrases et leur bouton, la ligne « Base et téléphone », le champ `controle` recopié par la séance | §4, §5.3, §6 |
| `npm run essais-sql` | 1, 2 | l'essai 49-instantane (35e essai) ; les essais 46, 47 et 49 refigés en le décidant ; la parité `cas-instantane` (41e entrée) | §3.7, §3.8, §5.1 |
| `mesure-apercu`, `mesure-devis` (au navigateur, hors `npm run verifier`) | 3 | la démonstration passe par `faitsDeLaBase` : elles éprouvent le chemin nouveau ; aucune vérification ne change de texte (la page est la même) | §4.7 |

Ne changent pas : `verifier-tarifs` (règle 25 verte, MESURÉ), `verifier-
lectures` (MESURÉ par la v1), `verifier-imports` (aucun fichier ni module
nouveau dans `src/`), `verifier-mentions`, `lire-exports` (le poids se
relit, §8).

### 7.2 Le banc — chaque sabotage, et la COMMANDE qui doit rougir

Joué dans un `git clone` (avec `ln -s` vers `node_modules`), après la
construction et avant la relecture. Un sabotage n'est « refusé » que si la
commande nommée rend un code non nul ET que la vérification qui rougit est
celle qui est visée (CT-4). Chaque vérification NOUVELLE a aussi sa
**neutralisation** : on la retire en même temps que le défaut qu'elle garde,
et l'on note ce qui rougit encore (le procédé de M2, « neutralisées »).

**Étape 0** (commits 0a, 0b) :

| # | sabotage | commande | vérification visée |
|---|---|---|---|
| S1 | `rouges += 0;` à la l. 1479 de `jouer-essais-sql.mjs` | `npm run verifier-juge-sql` | la forme figée des sections 4-6 |
| S2 | `rouges += 0;` à la l. 1521 | idem | idem |
| S2b | `comparer(…)` retiré des l. 1475-1477 | idem | idem |
| S2c | le `pb.push(…)` de « ne correspond plus » retiré de `jouerParite` | idem | le corps figé de `jouerParite` |
| S3 | la l. 60 de `schema.sql` retirée (`revoke … mon_compte() from anon`) | `npm run essais-sql -- essais-section-49` | cas 27b (`definer_anon_attendu_aucune`) |
| S3b | 27b remis en union | `npm run verifier-devis` | l'épingle du cas 27b |
| S4 | `now()` à la l. 5355 | `npm run essais-sql -- essais-section-45` ET `npm run verifier-backoffice` | cas C12 ; la lecture de l'`alter` |
| S6 | `process.exit(0)` en dernière ligne de `lire-exports.mjs` | `npm run verifier-atelier` | l'épreuve sur dossier vide |
| S6b | `echecs += 0` (l. 103) | idem | idem |
| S39 | `if (false && actuel !== texte)` dans `generer-cas-remise.mjs` | `npm run verifier-juge-sql` | le bloc figé du générateur |

**La base** (commit 1) — la commande est `npm run essais-sql --
essais-section-49-instantane` sauf mention :

| # | sabotage | vérification visée |
|---|---|---|
| S7 | le filtre `pro_id` des lieux retiré | cas 9 (a) — égalité forte par l'enveloppe |
| S7 bis | celui des assurances | cas 9 (a) |
| S7 ter | celui de l'émetteur | cas 9 (a) (21000) |
| S7 quater | celui des tarifs | cas 9 (a) (21000) |
| S7 quinquies | celui de la preuve de TVA | cas 9 (a) (21000) |
| S7 sexies | celui de l'entreprise | cas 9 (a) (21000) |
| S8 | celui des signes | cas 9 (a) |
| S9 | celui des sous-traitants | cas 9 (a) |
| S7 septies | celui du client | **mutation équivalente** (nommée) — seule la forme ENTIÈRE dans `verifier-devis` la voit |
| S10 | la garde `est_mon_entreprise` retirée | cas 9 (d) ; `verifier-devis` (forme entière) |
| S11 | `security definer` | `verifier-emetteur`, `verifier-legal` ; cas 5 |
| S12 | le `revoke … from public` retiré | cas 5 ; essai 51d (L1) |
| S13 | `set timezone = 'UTC'` retiré | cas 11 |
| S14 | `select *` sur le devis | cas 12 (forme B) |
| S15 | un ordre de liste changé (`order by id` seul) | la parité (`npm run essais-sql -- essais-section-49-instantane parite-cas-instantane`, puis `npm run verifier-apercu`, J.1) ; cas 6-8 |
| S16 | le doublon de lieux gardé (`not exists` retiré) | la parité ; cas 6 |
| S17 | `labels` sans le filtre « travail coché » | la parité ; cas 7 |
| S18 | une sous-requête scalaire `limit 1` ajoutée | **mutation équivalente** — la forme entière |
| S19 | `'version', 4` | J.5 ; J.2 (`version_base`) |
| S20 | une clé renommée (`sous_traitants` → `sousTraitants`) | cas 2 ; J.1 ; la forme entière |
| S21 | un `min()` dans la déduplication | `npm run verifier-tarifs` (règle 25) |
| S22 | une seconde levée d'OP027 avec une autre phrase | `npm run verifier-devis` ; cas 3 |
| S23 | `verifie_le` rendu en horodatage UTC | la parité (J.1, bords) |
| S24 | `client.telephone` ajouté à l'objet client | cas 2 (en trop) |
| S25 | `coalesce(…, '[]')` retiré sur une liste toujours remplie dans l'essai | **mutation équivalente** sur ce décor — la forme entière |
| S38 | le jour en `current_date` (fuseau UTC de la fonction) | `npm run verifier-devis` (la forme ENTIÈRE). La parité et le cas 10 ne le voient qu'entre 22 h ou 23 h UTC et minuit UTC : le jour de la BASE est celui de l'instant réel (`now()` ne se fixe pas). Dit comme une limite (§7.3) |

**Le téléphone** (commit 3) — la commande est `npm run verifier-apercu`
sauf mention :

| # | sabotage | vérification visée |
|---|---|---|
| S26 | `lireLApercu` relit encore `api.unDevis` hors de `__DEV__` | H.3 |
| S27 | `instantaneDeLaBase` n'éprouve plus la version | J.2 |
| S28 | elle ne refuse plus une version PLUS RÉCENTE | J.2 |
| S28b | elle ne refuse plus une version PLUS ANCIENNE | J.2 |
| S29 | elle remplace le statut par `'essai'` | J.2 |
| S30 | `instantaneDuDevis` change d'un caractère (une clé de plus) | B.15, H.6, les deux références |
| S31 | `faitsDuDevis` laisse passer un lieu de B | A / B.15 |
| S32 | un `import … from '../data/devis-demo'` en haut d'`api.js` | H.4 (et `lire-exports` sur GitHub) |
| S33 | `fonctionAbsente` ne regarde plus le nom | `npm run verifier-devis` (les épingles) |
| S34 | le bouton de 42501 passé à « Réessayer » | H.3 |
| S35 | celui de 57014 passé à « Réessayer » | H.3 |
| S35b | `composerLApercu` ignore `faitsDeLaBase` | J.3 |
| S35c | `instantaneDeLaBase` accepte une clé en trop | J.2 |
| S35d | la comparaison d'Opus Dev sortie de `if (__DEV__) { … }` | H.3 ; H.4 |

**La parité** (commit 2) :

| # | sabotage | commande | vérification visée |
|---|---|---|---|
| S36 | un identifiant tiré au hasard dans le générateur | `node scripts/generer-cas-instantane.mjs --verifier`, deux fois | la stabilité (deux générations, un seul texte) ; la garde des horodatages |
| S37 | une situation retirée de la liste et du fichier | `npm run verifier-apercu` ; `npm run essais-sql -- parite-cas-instantane` | J.4 ; le nombre de cas figé dans l'oracle |
| S40 | l'entrée `parite-cas-instantane` retirée de `PARITES` | `npm run verifier-atelier` | `FIGES` |
| S41 | la conversion du jour du générateur (`jourParLaBase`) remplacée par `jourAParis` | `npm run verifier-juge-sql` | la forme figée de `jourParLaBase`. **C'est aujourd'hui une mutation équivalente pour le fichier** : les deux règles rendent le même jour sur les dix bords (MESURÉ), donc `cas-instantane.json` ne change pas d'un octet ; seule la forme figée garde la confrontation pour le jour où l'une des deux règles changerait |

**Les neutralisations** : pour chaque vérification nouvelle (J.1 à J.7,
cas 2, 6-12, 14-16, l'épreuve de `lire-exports`, les formes figées), la
retirer EN MÊME TEMPS que le défaut qu'elle garde, et noter ce qui rougit
encore. Celles qui ne laissent rien rouge sont listées dans `docs/A-FAIRE.md`
avec leur raison (comme les 63 de M2) : c'est la preuve que la vérification
est la SEULE garde de ce défaut.

### 7.3 Ce que les contrôles ne voient pas

- un défaut qui touche Hermes, PostgREST ou PostgreSQL 17 seulement : la
  comparaison d'Opus Dev (§4.1) et l'essai sur la vraie base (§9.4) ;
- un devis réel hors des situations : la comparaison d'Opus Dev, sur chaque
  brouillon du propriétaire (question 6 de l'iPhone) ;
- les trois mutations équivalentes (S7 septies, S18, S25), que seule la forme
  entière tient ; et S41, que seule la forme figée de `jourParLaBase` tient ;
- **le jour de la BASE n'est éprouvé qu'à l'instant réel** : `now()` ne se
  fixe pas, donc un jour calculé dans le mauvais fuseau (S38) ne se voit par
  l'essai ou la parité qu'entre 22 h ou 23 h UTC et minuit UTC ; la forme
  entière de la fonction (`verifier-devis`) est sa garde de tous les jours.
  Le jour du TÉLÉPHONE, lui, est éprouvé aux dix bords (§5.2) ;
- la vérification « forme entière » elle-même change avec la fonction : la
  changer se décide (règle 8).

---

## 8. Le poids

Le `.hbc` iOS reste sous son plafond de 8 127 733 octets ; il reste **49 648
octets** (GitHub sur `2799a30`, `src/` inchangé depuis `d759079`).

Ce que 2c-3a ajoute au paquet publié (DÉDUIT) : `instantaneDeLaBase`,
`cheminsQuiDifferent`, l'appel `instantaneDuDevisDeLaBase` et sa
démonstration (la démonstration est HORS de la branche `__DEV__`, comme
`motifsRefusRemiseDemo`), trois phrases, la nouvelle forme de
`lireLApercu`. Ce qu'il retire : quatre lectures et trois préfixes de
`lireLApercu`. **La comparaison d'Opus Dev est dans `if (__DEV__) { … }` :
elle quitte le paquet publié** (la forme de M0, tenue par H.4).

Une estimation n'est pas une mesure : la taille du `.hbc` n'est pas additive
(un seul littéral peut la déplacer d'environ ±11 Ko, M1). Le constructeur
**mesure** après le commit 3, dans le dépôt, avec `--clear`, et le compte
rendu dit la marge. **Sous 15 000 octets de marge, on s'arrête et l'on
prévient le propriétaire AVANT de pousser**, en cherchant d'abord quoi
alléger (règle 13). Le plafond n'est pas relevé.

---

## 9. Les commits et la livraison

### 9.1 Les commits, dans l'ordre

Chaque commit nomme ses fichiers UN PAR UN (jamais `git add -A`, jamais un
commit sans chemins), passe `npm run verifier` (le code de sortie, pas le
texte), `npm run essais-sql`, le linter (32, le cliquet), et dit ce qu'il
n'a pas vérifié. Ses messages finissent par les lignes d'attribution de la
session.

| commit | contenu | fichiers | effet sur le téléphone |
|---|---|---|---|
| **0a** | le filet des essais SQL (§2.1) : CT-6, V1 + CT-2, CT-1, C6 (+ `verifier-devis`), C5 | `scripts/jouer-essais-sql.mjs`, `scripts/verifier-juge-sql.mjs`, `scripts/verifier-devis.mjs`, `scripts/verifier-backoffice.mjs`, `supabase/essais-section-45.sql`, `supabase/essais-section-49.sql`, leurs oracles | aucun |
| **0b** | `lire-exports` éprouvé (§2.1) | `scripts/verifier-atelier.mjs` | aucun |
| **1** | la base : section 49.10 de `schema.sql` (la fonction, ses droits, son commentaire, rangés AVANT `mes_donnees()` et le balayage de la section 43), l'essai neuf et son oracle, son entrée dans `ESSAIS`, `FIGES.essais` 35, les essais 46, 47 et 49 refigés EN LE DÉCIDANT (le nom ajouté à leurs listes, la raison écrite), les listes de `verifier-devis`, `verifier-emetteur`, `verifier-legal` | `supabase/schema.sql`, `supabase/essais-section-49-instantane.sql`, `supabase/essais-section-46.sql`, `-47.sql`, `-49.sql`, `supabase/essais-attendus/…` (quatre oracles), `scripts/jouer-essais-sql.mjs`, `scripts/verifier-atelier.mjs`, `scripts/verifier-devis.mjs`, `scripts/verifier-emetteur.mjs`, `scripts/verifier-legal.mjs` | aucun (aucun fichier de `src/`) |
| **2** | la parité : `faitsDuDevis`, `instantaneDeLaBase`, `cheminsQuiDifferent` (personne ne les appelle encore à l'écran) ; le générateur et `cas-instantane.json` ; la section J et A.6 ; l'entrée `PARITES`, son oracle, `FIGES.parites` 2 ; le bloc et `jourParLaBase` figés | `src/lib/instantane-devis.js`, `scripts/generer-cas-instantane.mjs`, `supabase/cas-instantane.json`, `supabase/essais-attendus/parite-cas-instantane.txt`, `scripts/verifier-apercu.mjs`, `scripts/jouer-essais-sql.mjs`, `scripts/verifier-atelier.mjs`, `scripts/verifier-juge-sql.mjs` | aucun visible : `instantaneDuDevis` rend la même chose au caractère près (B.15, H.6, les deux références) ; un `git pull` à ce commit est sans danger |
| **3** | le téléphone : l'API, la démonstration, `lireLApercu`, `composerLApercu`, la séance, les trois phrases, la ligne de « Détails », H.3 et G, les deux épingles de `fonctionAbsente`, la « source » de `jour` et `annee` dans `champs-instantane.json` et son `_lisez_moi` | `src/lib/api.js`, `src/screens/SaisieDevisScreen.js`, `src/lib/composition-apercu.js`, `src/lib/etapes-apercu.js`, `supabase/champs-instantane.json`, `scripts/verifier-apercu.mjs`, `scripts/verifier-devis.mjs` (et `scripts/mesure-apercu.mjs` / `mesure-devis.mjs` s'il faut) | **l'aperçu appelle la fonction** : le message du commit commence par « NE PAS FAIRE git pull AVANT LA MIGRATION 2c-3a » |
| **4** | les corrections de la relecture unique (« Accélérer ») | selon | selon |
| **5** | la documentation : CLAUDE.md (une section « L'instantané calculé par la base — étape 2c-3a »), `docs/A-FAIRE.md` (« Après l'étape 2c-3a » : ce qui reste, les neutralisations, BS-12, l'essai 50 laissé en union et pourquoi, les questions de l'iPhone), `docs/PLAN-DEVIS.md` (10.33), l'archive du cahier (`docs/CAHIER-LOT-2C-3A.md`, avec en tête ce qui a changé depuis) | `CLAUDE.md`, `docs/…` | aucun |

Les commits 0a, 0b, 1 et 2 peuvent être poussés dès qu'ils sont verts :
aucun ne change ce que voit le téléphone, aucun ne demande la migration (le
commit 1 ne fait qu'écrire `schema.sql`, que GitHub rejoue sur une grappe
neuve).

### 9.2 L'ordre de la livraison

1. Les commits 0a à 3, puis la relecture unique, puis le commit 4.
2. **La migration construite** depuis le `schema.sql` FINAL (après le commit
   4), simulée deux fois sur l'imitation (`git show <dernier commit migré>:
   supabase/schema.sql`), toutes ses mesures refaites (§3.6).
3. **La question de livraison** au propriétaire (§9.3), et seulement sur sa
   réponse :
4. le relevé AVANT (`SupabaseLecture`, la forme) ; la migration (le
   connecteur `Supabase`, que le propriétaire valide dans sa fenêtre), sous
   forme gardée ; le relevé APRÈS ; **PostgREST** (401 · 42501 avec la clé
   publiable seule) ; les conseillers de sécurité ;
5. l'essai sur la vraie base (§9.4) ;
6. **seulement alors** : « `git pull`, puis `npx expo start -c` » au
   propriétaire. **Aucun module natif, aucun paquet nouveau, aucune
   reconstruction.** Les avertissements des commits 3 et 4 cessent de valoir
   (le dire dans CLAUDE.md : un message de commit ne se récrit pas) ;
7. les questions de l'iPhone (§10.2) ;
8. le commit 5.

### 9.3 La question de livraison (posée AU MOMENT de livrer, pas maintenant)

Elle porte ENSEMBLE, en mots simples, ce qui touche la vraie base (DR-7) :

> « La mise à jour de la base est prête. Elle ajoute une seule chose : un
> calcul qui lit les devis, sans rien écrire ni changer. Pour l'appliquer
> sans risque, Opus doit être FERMÉ sur votre iPhone et sur celui de votre
> frère. Ensuite, je fais un essai avec trois comptes jetables (deux
> artisans et un particulier, à des adresses « …@exemple-opus.test »),
> supprimés à la fin par le chemin de l'application ; pour inscrire les deux
> artisans, je réécris les deux preuves d'entreprise d'essai déjà dans la
> base (elles ont expiré le 07/12, et portent des numéros inventés). Vos
> propres devis ne sont ni lus ni touchés. »

Réponses proposées : « Oui, Opus est fermé (Recommandé) » — tout se fait,
dans cet ordre ; « Plus tard » — rien n'est appliqué, et le propriétaire ne
fait pas `git pull` ; « La mise à jour, sans l'essai » — la migration et ses
relevés seulement, et l'essai réel est dit « non fait » partout.

### 9.4 L'essai sur la vraie base (après la migration)

Par le chemin de l'application, sur le modèle de l'essai de M2 :

- **trois comptes jetables à Brest** : un artisan A et un concurrent B
  inscrits sur les deux preuves SIRET d'essai réécrites pour leurs adresses
  exactes (SIRET fictifs), un particulier P ; le régime réel de A déclaré
  avant son premier poste ; `enregistrer_vues` neutralisé au navigateur ;
  aucun jeton ni mot de passe dans les journaux ;
- **par `curl`** (la clé publiable et le jeton de chaque compte) :
  - un visiteur appelle la fonction → **401 · 42501** ;
  - A décrit « Mon entreprise » (une assurance, deux lieux de dépôt, un
    signe de qualité, un sous-traitant au SIRET fictif cherché absent du
    répertoire Sirene avant l'envoi), écrit un devis (des lignes à deux
    taux, une option, des déchets, des travaux d'énergie, la sous-traitance
    « Oui »), puis lit l'instantané → **200**, 14 clés, `version` 3, `jour`
    = le jour de Paris lu par la base dans le même instant (relevé par la
    forme) ;
  - **la parité sur la vraie base** : les lectures d'aujourd'hui faites par
    le jeton de A (`unDevis`, `monEmetteur`, `monEntreprise`, `ficheDuCarnet`
    reproduites), passées par le miroir à l'instant de l'appel, rendent
    EXACTEMENT les faits de la base, `jour` et `annee` compris (si l'essai
    ne tombe pas à cheval sur minuit à Paris ; sinon on rejoue) ; **le
    journal garde l'empreinte SHA-256 des deux côtés** (la leçon de 2b-6) ;
  - B sur le devis de A → **400 · OP027**, la phrase exacte ; A sur un
    identifiant inventé → la même ; P → la même ;
  - l'export RGPD de A, de B : inchangés dans leur forme (la fonction
    n'ajoute aucune donnée) ;
- **au navigateur** (un `.env` posé pour l'essai puis retiré, le relais de
  Supabase, `npx expo start --web -c` relancé AVANT, `__DEV__` vrai) :
  - l'aperçu du devis de A : **une seule requête** `rpc/instantane_du_devis`
    (200) et `rpc/motifs_refus_remise` (200) pour la lecture, plus les
    lectures de la comparaison d'Opus Dev ; « Détails de la fabrication » :
    « Base et téléphone : identiques » ;
  - la page : composée deux fois (le chemin de la base, et le miroir sur les
    mêmes lectures), **le même HTML** dans les trois présentations ;
  - la route de la fonction coupée (`page.route`, `route.abort`) →
    « [lecture du devis] … » et « Réessayer » ; relâchée, « Réessayer » →
    l'aperçu ;
  - la route qui rend 404 · PGRST202 → la phrase `baseEnRetard`, « Revenir
    au devis » ; une réponse à `version` 4 → `versionBase` ; une réponse à
    clé en trop → `formeBase` (fabriquées par `page.route`, la fonction de
    la base étant à jour) ;
- **le ménage** par le chemin de l'application (`preparer_suppression_compte`,
  puis `/functions/v1/compte`), reconnexion refusée ; **relevé ensuite par
  sa forme** : les comptes, fiches, publications, devis, lignes et fichiers
  revenus aux nombres d'avant, aucun compte `@exemple-opus.test`, les
  empreintes `id:xmin` des devis, des lignes, d'`emetteur` et des fiches pro
  du propriétaire IDENTIQUES à l'avant. Les deux preuves SIRET d'essai
  restent (le connecteur refuse un `delete`) ; elles expirent d'elles-mêmes.

**Le compte rendu se contrôle contre son journal** par un second agent, sans
faire confiance à l'auteur (la leçon de 2b-5 et de M2).

---

## 10. Ce qui ne sera pas vérifié, et les questions de l'iPhone

### 10.1 Ce qui ne sera PAS vérifié (à dire dans le compte rendu et le commit)

- **Hermes et PostgreSQL 17** : la parité est prouvée sous `node` 22 et
  PostgreSQL 16 ; la seule mesure sur la vraie chaîne est la ligne « Base et
  téléphone » d'Opus Dev (question 6) et l'essai sur la vraie base (§9.4,
  au navigateur, donc pas Hermes) ;
- **un vrai brouillon du propriétaire comparé par l'essai** : jamais (on ne
  lit pas ses données) ; seule la ligne « Base et téléphone », qu'il lit
  lui-même sur son iPhone, le dit — sans valeur ;
- **le jour de la base à minuit** : éprouvé seulement à l'instant réel
  (§7.3) ;
- **un appel sans paramètre** (PGRST202 sur un paramètre absent, soupçon
  BS) : `lireLApercu` n'appelle jamais la fonction sans identifiant (LU,
  l. 2278) ;
- **`pg_graphql`** (soupçon BS) : la fonction est `security invoker` et
  réservée à `authenticated` ; elle n'expose rien de plus que les tables
  qu'elle lit, déjà lisibles par leur titulaire (DÉDUIT, pas mesuré) ;
- **le temps d'un aperçu sur un réseau de chantier** : mesuré au navigateur
  seulement ;
- **une réponse de la fonction de 4 Mo** (500 lignes de 2 000 caractères) à
  travers PostgREST sur l'iPhone : mesurée en SQL (26 à 33 ms), pas sur le
  téléphone ;
- **Android** : exporté seulement (l'aperçu y dit « L’aperçu en pages A4 se
  fait sur iPhone. ») ;
- les mutations équivalentes (S7 septies, S18, S25, S41), tenues par des
  formes figées seulement.

### 10.2 Les questions de l'iPhone (après le `git pull`, dans Opus Dev)

1. **Ouvrez l'aperçu d'un de vos brouillons** : la page est-elle la même
   qu'avant — mêmes informations, même mise en page ? *(Après le
   01/01/2027, la page portera les repères de l'attestation décennale qui a
   pris fin, sans que cette étape y soit pour rien : `docs/A-FAIRE.md`
   l. 7703-7705.)*
2. **Le numéro en attente**, en haut à droite : « DEV-2026-···· » ? *(Le
   1er janvier 2027 à Paris, il deviendra « DEV-2027-···· » : c'est voulu.)*
3. **Les trois présentations** (Épuré, Classique, Compact), et votre logo
   s'il y en a un : rien n'a bougé ?
4. **Le mode avion, Opus Dev resté OUVERT** : ouvrez un aperçu → un message
   « [lecture du devis] … » et « Réessayer » ? Retirez le mode avion,
   touchez « Réessayer » → l'aperçu s'ouvre ? *(Une bande « Disconnected »
   ou une fenêtre « Could not connect to development server » vient des
   outils de développement, pas d'Opus : relancez `npx expo start -c` sur le
   PC, même Wi-Fi.)*
5. **« Exemple : 60 lignes » → « Détails de la fabrication »** : les neuf
   codes, inchangés — E1 `eca09b1c`, E5 `329616fc`, E60 `3c820a3c`, Eu
   `57b90ad1`, En `eb09f397`, Ec `8d46d808`, Ek `b93f90c3`, El `8421e301`,
   tampon `04bea5c4` ?
6. **Sur CHACUN de vos brouillons → « Détails de la fabrication »** : la
   ligne dit-elle « Base et téléphone : identiques » ? Si elle nomme des
   chemins, recopiez-les (ce ne sont que des noms de rubriques, aucune de vos
   données) : c'est un écart entre la base et le téléphone, à corriger
   avant 2c-3b.
7. **Le temps** : l'aperçu s'ouvre-t-il aussi vite qu'avant ? (La ligne
   « Durées » de « Détails » dit le temps de la lecture.)

---

## 11. Les questions au propriétaire

### 11.1 La seule question posée maintenant

**Pourquoi maintenant** : `docs/A-FAIRE.md` range la question J-V1 « à
poser AVANT 2c-3 » (l. 5911) et dit que tout le reste est à relire avant
2c-3 (l. 5905-5908) ; une réponse de juriste prend des jours ou des
semaines ; et la réponse change ce que 2c-3a construit (Opus écrit la
question pendant cette étape, ou non). Elle ne change rien d'autre à 2c-3a.

> **Question (« Juriste »)** : « Avant de pouvoir remettre un vrai devis, une
> question de droit doit être posée à un juriste ou à un avocat : un devis
> de fourniture et pose est-il une vente ou un service ? La réponse change
> ce que le devis doit dire du délai de rétractation. Avez-vous quelqu'un à
> qui l'envoyer maintenant ? »
>
> - **« Oui, préparez-la (Recommandé) »** — pendant cette étape, Opus écrit
>   la question en mots simples, avec les textes en jeu, prête à envoyer ;
>   vous l'envoyez. L'aperçu n'attend rien ; la réponse sera nécessaire
>   avant de remettre un vrai devis.
> - **« Pas encore »** — Opus construit quand même les étapes suivantes en
>   essai ; la question sera préparée plus tard, et aucun vrai devis ne
>   pourra être remis avant sa réponse.
> - **« Je n'ai personne »** — c'est noté : il faudra en trouver un avant le
>   premier vrai devis. Rien ne bloque les essais.

Si la réponse est « Oui » : la question s'écrit dans un fichier du dossier
de travail (pas dans le dépôt, tant que le propriétaire ne l'a pas
relue), d'après J-V1 et la liste du juriste de `docs/A-FAIRE.md`
(« Après l'étape 2c-2 »), avec les articles cités et le texte imprimé
aujourd'hui (l'information sur la rétractation, la demande de commencer) ;
le propriétaire la relit, puis l'envoie lui-même. Elle ne nomme aucun
client, aucune donnée.

### 11.2 Ce que la v2 tranche sans le demander

| décision | pourquoi c'est tranché | ce que le propriétaire en apprend |
|---|---|---|
| le jour de la page vient de la base, à l'heure de Paris | c'est ce que fait la fonction par construction, et le téléphone calculait déjà le jour de Paris (DR-1) | une information (§4.8) : seul un téléphone à l'horloge fausse verra une différence |
| base pas à jour → l'aperçu s'arrête et le dit, sans repli | la doctrine du projet : aucun repli silencieux (§4.1) | les trois phrases du §6 |
| 42501 et 57014 → « Revenir au devis » | réessayer rendrait la même réponse (PT-13, DR-15) | — |
| le cas 13 retiré ; les 500 lignes dans l'essai ; l'essai 50 en union ; BS-12 noté | des choix de contrôles, sans effet visible | dans le compte rendu |
| CONTROLES-3 à 2c-3b | 2c-3a ne touche ni le gabarit ni les empreintes (CT-8) | dans le compte rendu |
| la comparaison base / téléphone dans Opus Dev seulement | une mesure de développement, retirée du paquet publié (M0) | la question 6 de l'iPhone |

### 11.3 Les questions préparées pour le DÉBUT de 2c-3b (pas posées maintenant)

Elles ne changent rien à 2c-3a ; elles changent ce que 2c-3b fige. Posées
ensemble au début de 2c-3b (DR-14), dans ces mots (à revoir alors) :

1. **La forme du devis remis** (Q4 de la v1, DR-3, BS-3) : « Quand un devis
   est remis, Opus le fige pour qu'il ne change plus jamais. Deux façons :
   (A) chaque mention de la loi dans une case à elle — la base peut alors
   REFUSER un devis remis auquel il manque une mention, et répondre à « combien
   de devis remis n'ont pas de médiateur ? » ; c'est ce que prévoit le plan,
   et le nombre de cases est le nombre de mentions que la loi demande ; (B)
   tout le calcul d'aujourd'hui gardé d'un bloc — plus simple et plus
   rapide à construire, mais une mention manquante ne lève rien. Dans les
   deux cas, ce qui est figé ne se lit que par vous. » (Recommandé : A, la
   recommandation du plan ; à confirmer par une mesure du nombre de cases.)
2. **L'aperçu du 31 décembre** (1.5, DR-6) : « Un devis préparé le 31
   décembre et remis le 2 janvier aura le numéro de la nouvelle année. Faut-il
   que l'aperçu du 31 décembre le dise ? » (A : rien, l'aperçu montre l'année
   du jour, recommandé ; B : une phrase dans « Ce que montre cet aperçu »
   le 31 décembre ; C : l'aperçu montre l'année de la remise prévue — change
   les codes de l'iPhone.)
3. **La copie d'un fichier vers l'espace des logos** (M2, (b)) : fermer par
   une règle de l'espace, ou relire le fichier au moment de figer.
4. **Les conditions d'utilisation** : leur ré-acceptation et la phrase des
   déclarations de l'artisan, en 2c-3b ou en 2c-4 (la première étape où un
   texte part chez quelqu'un).
5. **Le TTC d'une option au centime** (1.1), **détacher une déclaration de
   TVA jointe** (T9), **« Revenir au devis » qui ramène en haut** (3.1),
   **une nouvelle version redemande-t-elle la confirmation du bâtiment
   neuf ?** (P23).

---

## Annexe — fichiers de travail (hors du dépôt)

Tous sous `/tmp/claude-0/-home-user-opus-project/a2127d61-1962-51f3-a8e4-0f0b428a2023/scratchpad/lot2c/2c-3a/` :

| fichier | ce qu'il contient |
|---|---|
| `cahier-v1.md` | la v1, remplacée par celui-ci |
| `critiques/critique-BS.md`, `-PT.md`, `-DR.md`, `-CT.md` | les quatre critiques de la v1 (et `critiques/BS-preuves/`) |
| `comprendre/` | les lectures du 07/12 (décor, lectures A, parité du prototype) |
| `cahier-proto/` | le prototype de la v1 : la fonction, la migration et sa simulation, les chemins en SQL, les pages comparées |
| `v2-verif/fn-instantane-v2.sql` | **la fonction de la v2** (corps md5 `fdd98dd8fbba427316cbf12b43598d08`, commentaire md5 `9436ed307fd0f390cadfc192e92ff6dd`, 0 barre oblique inverse) |
| `v2-verif/cas12-forme-b.sql` | la preuve de BS-1 (le `revoke` de colonne qui ferme vraiment) |
| `v2-verif/contre-epreuve-derivee.sql` | la copie dérivée de la vraie fonction (BS-2) |
| `v2-verif/entete.sql`, `commentaire.sql` | l'en-tête et le commentaire de la v2 |
| `v2-verif/*.log` | les journaux de la grappe privée (arrêtée, son dossier supprimé) et de `lire-exports` sur un dossier vide |

Aucun clone, aucune grappe ne reste : la grappe de `v2-verif/pg` a été
arrêtée par `pg_ctl stop` et son dossier supprimé ; le dépôt n'a pas été
touché (`git status` propre).
