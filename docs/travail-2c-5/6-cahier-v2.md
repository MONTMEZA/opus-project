# Cahier de l'étape 2c-5 — classer les devis validés, et la nouvelle version (v2)

> **Cahier v2, écrit le 27/12/2026** sur `5d44ce4` (le cahier v1 et les trois
> lectures ; les quatre critiques ne sont pas encore commitées). Il
> **REMPLACE** le cahier v1 (`docs/travail-2c-5/4-cahier-v1.md`) et se lit
> SEUL. Il corrige la v1 par les quatre critiques adverses du même jour, qui
> existent toutes les quatre (aucune ne manque) :
>
> - « droit et textes » : `docs/travail-2c-5/5-critique-droit.md` — 2 graves,
>   10 moyens, 7 mineurs (DROIT-1 à DROIT-19) ;
> - « base et technique » : `docs/travail-2c-5/5-critique-base.md` — 2 graves,
>   7 moyens, 12 mineurs (BASE-1 à BASE-21) ;
> - « écran et expérience » : `docs/travail-2c-5/5-critique-ecran.md` —
>   5 graves, 13 moyens, 10 mineurs (ECRAN-1 à ECRAN-28) ;
> - « contrôles, essais, banc » : `docs/travail-2c-5/5-critique-controles.md`
>   — 1 grave, 9 moyens, 4 mineurs (CONTROLES-1 à CONTROLES-14).
>
> Et par les trois lectures qui avaient fait la v1 :
> `docs/travail-2c-5/1-lecture-plan.md` (« lecture 1 »),
> `docs/travail-2c-5/2-lecture-code.md` (« lecture 2 »),
> `docs/travail-2c-5/3-lecture-droit.md` (« lecture 3 »).
>
> **Les questions au propriétaire** sont dans
> `docs/travail-2c-5/7-questions.md` : sept questions, écrites pour lui, la
> réponse recommandée en premier, et à part les deux phrases des conditions
> d'utilisation à approuver mot pour mot et ce qui va au juriste. **Ce cahier
> ne décide rien à la place du propriétaire** : chaque question du §2 dit ce
> que CHAQUE réponse change dans le travail ; le reste du cahier décrit la
> réponse recommandée, et marque `[Qn]` chaque endroit qu'une autre réponse
> changerait.
>
> **Ce que la v2 a revérifié elle-même** (en plus de ce que les critiques ont
> lu et mesuré, qu'elle cite) :
>
> - **la vraie base**, par le connecteur de lecture, par sa FORME seulement
>   (MESURÉ le 27/12) : 0 devis `remis`, 3 brouillons, 0 bloc figé, 1 ligne
>   marquée « réparation urgente », ni `pg_cron` ni `pg_net`, aucune table
>   `devis_suites`, aucune colonne `remplace…` sur `devis`,
>   `mes_devis_en_liste` en langage `sql`, PostgreSQL 17.12,
>   les noms des 52 colonnes de `devis` et des 18 de `devis_lignes` (§4.6) ;
> - **sur une grappe PostgreSQL 16 privée** (`/dev/shm/v2pg`, socket privée,
>   aucun port, arrêtée à la fin ; scripts et journaux dans
>   `/tmp/claude-0/s/356276643999/scratchpad/2c-5-v2/`, hors du dépôt) :
>   `timezone(text, timestamptz)` est déclarée IMMUABLE (`provolatile = i`) ;
>   une fonction `fin_de_validite` rend le bon jour sur quatre paires
>   (31/12/2025 23 h 30 UTC + 30 → 31/01/2026 ; 10/12/2026 + 30 → 09/01/2027 ;
>   25/10/2026 00 h 30 UTC + 5 → 30/10/2026 ; 28/03/2026 23 h 30 UTC + 1 →
>   30/03/2026) ; la contrainte de l'accord de la v1 laisse passer deux lignes
>   fausses et celle de la v2 aucune (BASE-6) ; une contrainte `check` qui lit
>   `now()` est acceptée (BASE-10) ; et la règle de la case écrite en fonction
>   SQL pure, sur 20 000 lignes : **4 à 9 ms** dépliée (sans `set
>   search_path`), **58 ms** avec `set search_path = public` (m2.sql, m3.log) ;
> - **les 78 textes que propose la v2** (puis 13 de plus, `eprouver-v2b.log`,
>   §5.6), jugés par le script de la critique
>   du droit, recopié (`eprouver-v2.mjs`, `eprouver-v2.log`) : 0 passage pour
>   la règle de 4b sur les 78 (1 sur les 13 de `eprouver-v2b.log` : « artisan »,
>   dans la branche du contrat, qui le porte déjà, LU `legal.js:2668`), 0 pour
>   les racines de 2c-4 ; pour la règle de 2c-5, 9
>   passages, tous dans des phrases que la v2 écrit EN TOUTES LETTRES dans la
>   liste des phrases permises (§6.3) ;
> - **dans le code**, sur `5d44ce4` : `src/components/Calendrier.js:73`,
>   `:155` (un `minimum`, aucun `maximum`) ; `src/components/FeuilleBas.js:66`
>   (`hauteurMax = '80%'`) ; `src/screens/FicheDevisValide.js:214-244` (l'effet
>   de lecture, sur `[id, relire]`) et `:252-296` (les branches du geste du
>   document) ; `src/OpusApp.js:4599-4613` (`rangerDevis`, et `revenirDuDevis`
>   qui RELIT « Mes devis ») ; `src/lib/devis.js:9078-9088` (la règle de
>   2c-3b-4a : « jamais une date de fin calculée ») et `:9417-9444`
>   (`ficheDuDevisValide`) ; `src/lib/api.js:3885` (la liste est demandée avec
>   `p_limite: PLAFOND_LISTE + 1`) ; `supabase/schema.sql:20381-20403`
>   (`mes_devis_en_liste`, langage `sql`) et `:13876-13878`
>   (`chantier_neuf_conso` : « Vide ou false = Non ») ;
>   `scripts/verifier-legal.mjs:4892-4936` (la phrase de 2c-4 doit être JUSTE
>   APRÈS « page, et le garde. » ET finir la CGU) ;
>   `scripts/generer-cas-validation.mjs:662-673` (la garde d'écriture ne
>   refuse qu'un horodatage, pas une date seule) ;
>   `scripts/verifier-atelier.mjs:244`, `:394`, `:513` (deux copies du
>   plafond, et `FIGES`) ;
> - **le droit** : C. conso. L. 223-1 et L. 223-2, version en vigueur depuis le
>   11/08/2026 (LU, clone Tricoteuses de la lecture « droit » de 2c-4,
>   `…/scratchpad/2c-4/sources/conso/…/article_l223-1.md`, jamais comparé à
>   Légifrance, 403 au conteneur).
>
> **Aucune ligne de code de 2c-5 n'est écrite par ce cahier**, rien n'a été
> écrit sur la vraie base, et le dépôt n'est modifié que par ce fichier et
> `7-questions.md`.
>
> Étiquettes : **LU** (fichier:ligne, ou source datée), **MESURÉ** (commande,
> relevé ou journal nommé), **DÉDUIT** (raisonnement, non éprouvé). Méthode :
> **« Accélérer »** (décision du 08/11/2026) — une seule relecture adverse par
> sous-étape construite ; seul un défaut qui perd des données, affiche un fait
> faux ou touche à la sécurité relance un tour.

---

## Ce qui a changé depuis la v1

**82 constats : 76 retenus, 6 retenus en partie, 0 écarté.** Les six « en
partie » (DROIT-12, BASE-1, BASE-17, ECRAN-19, ECRAN-24, CONTROLES-6) gardent le
défaut et le corrigent, mais ne suivent pas une proposition de détail ; la
raison est dite à chacun, et elle se vérifie. **Les dix graves sont traités.**
Plusieurs critiques ont trouvé le même défaut par des chemins différents : la
colonne « recoupe » le dit, et la correction est UNE.

### Les dix graves

| constat | recoupe | décision | ce qui change |
|---|---|---|---|
| DROIT-1 — refuser un accord arrivé après la fin de validité ne refuse que l'artisan honnête, pousse à déclarer une fausse date, et laisse un vrai contrat en « Sans suite » | ECRAN-12 | **retenu** (LU C. civ. 1113, 1117, 1118 al. 3, 1121 par la critique ; lecture 3 §3.2 disait déjà que l'artisan peut accepter l'offre tardive) | Q3 réécrite : la réponse recommandée devient **permettre la note, après une confirmation** qui dit le droit (`tardif`, §5.6) ; une mention « après la fin de validité » se CALCULE (aucune colonne). La garde `caduc` n'existe que si Q3 = B, et alors elle arrive AVEC « Faire une nouvelle version » (2c-5b), et sa borne est la plus tardive (prorogation au jour ouvrable) (§2, §4.3, §4.4) |
| DROIT-2 — « Ce devis remplace le devis n° … », imprimé d'office, est une rétractation de l'offre avant sa fin (1116) | BASE-2 (en partie : avec la v1, la page de la nouvelle version d'un devis accepté aurait dit « remplace ») | **retenu** | Q5 réécrite : la recommandée devient **« Ce devis fait suite au devis n° … du … »**, qui informe sans rien retirer ; « remplace » ne s'écrirait que sous conditions (réponse C), et au juriste (J-C5 réécrite). La confirmation de « Faire une nouvelle version » dit « vous restez tenu par lui jusqu’au … » ; §1.3 aussi |
| BASE-1 — la coupe GLOBALE à 201 fait disparaître des cases entières, et leurs nombres avec elles | ECRAN-3 | **retenu en partie** (MESURÉ par la critique : sur un an simulé, « Acceptés », « Refusés », « Sans suite » rendus à 0 carte) | T16 : une coupe **PAR CASE** (28 au plus, 7 × 28 = 196 ≤ 201) et la carte des totaux de TOUTES les cases dans chaque ligne ; une case ne dit jamais « Aucun devis … » quand son total est positif, elle dit combien ne sont pas affichés (§4.5, §5.2). Elle rouvre la décision du 15/12 sur les 200 places : **dit au propriétaire** (§1.3), mais PAS reposé comme une question, alors que la critique le demandait : il n'y a pas de huitième question, et « À savoir » (7-questions.md) l'invite à répondre s'il veut autre chose. Ce qu'il perd : au-delà de 28 par case, un devis validé ne s'ouvre plus depuis « Mes devis », seulement depuis « Ses devis » de la fiche de son client (20 au plus, LU `api.js:4613-4630`) |
| BASE-2 — « pas de nouvelle version d'un devis accepté » n'est gardé qu'à la création : refaire, PUIS noter l'ancien accepté, PUIS valider la nouvelle passe | — | **retenu** (MESURÉ par la critique : `valider_devis` rend un numéro) | T25 : une seconde garde au PASSAGE brouillon → `remis` de la nouvelle version, dans un déclencheur à part (`tient_la_version_du_devis`, OP036 `ancien_accepte`) ; noter « accepté » un devis qui a déjà une nouvelle version reste PERMIS (le client peut accepter l'offre qui court) (§4.6) |
| ECRAN-1 — les six cases ne tiennent pas sur une rangée : à 320 ET à 393 points, trois seulement se voient | — | **retenu** (MESURÉ par la critique sous Chromium : cumul 89 · 187 · 283 · 376 · 461 · 558 points) | T36 : une **grille de deux rangées de trois cases** de même largeur, 96 points réservés, qui ne saute jamais (§5.2). La réponse C de Q1 (trois cases d'octobre) est retirée : elle redemandait une décision prise le 09/11 |
| ECRAN-2 — la case choisie se perd à chaque devis ouvert ; « Nouveau devis » ramène là où le brouillon n'est pas | ECRAN-25 | **retenu** (LU `OpusApp.js:5259` `key={screen}`, `:4604-4613`) | T35 : la case choisie vit dans `OpusApp` ; au retour d'un devis, on choisit **la case où ce devis se trouve maintenant**, et la liste défile jusqu'à lui (§5.2, §5.7) |
| ECRAN-3 — une case vide sous « Refusés (12) », un pied faux | BASE-1 | **retenu** | voir BASE-1 ; le pied de la v1 (« les 200 devis les plus utiles ») disparaît |
| ECRAN-4 — « Retirer la réponse » promet « En attente » quand le devis ira dans « Sans suite » | DROIT-13 | **retenu** | la base rend `zone_sans_reponse` dans le `rangement` : la confirmation nomme la case réelle (`retirer`, `retirerSansSuite`, §5.6) |
| ECRAN-5 — la suppression d'un devis noté accepté dirait aussi « votre client peut encore l'accepter » | DROIT-11 | **retenu** | T32 : UNE phrase par cas, jamais deux ; « Si votre client l’a déjà… » (§5.6) |
| CONTROLES-1 — la parité range des dates du jour : GitHub rougit le lendemain | BASE-5 | **retenu** (MESURÉ par la critique : la garde d'écriture laisse passer `{"jour":"2026-12-28"}` ; relu `generer-cas-validation.mjs:662-673`) | §7.5 : toute date réduite à sa forme RELATIVE (`J`, `J+30`, `J-40`) ; la garde refuse aussi une date seule ; le jumeau reçoit le jour du cas ; les gestes « dans le passé » se posent dans le décor ; une épreuve sous `libfaketime` à +1 et +40 jours |

### Droit et textes

| constat | décision | ce qui change |
|---|---|---|
| DROIT-1, DROIT-2 | **retenus** | voir les graves |
| DROIT-3 — « Remplacé par » et « Sans suite » dès que la nouvelle version est validée : un fait qu'Opus ne connaît pas | **retenu** | T27 : l'ancienne garde sa case jusqu'à la fin de SA validité, avec la mention « Une version plus récente existe : … » ; la ligne 4 de la règle de la v1 disparaît (§4.4) |
| DROIT-4 — « ce qui le prouve, c'est ce qu'il vous a signé ou écrit » dit plus que la loi, dans les deux sens | **retenu** | CGU et `aide` réécrites : « ce qui peut le prouver, c’est d’abord… » ; « Opus ne sait pas si elle est exacte » au lieu de « ne la contrôle pas » (MESURÉ par la critique : aucun mot interdit) |
| DROIT-5 — la CGU promettait de garder tout devis « tant que vous ne le supprimez pas » | **retenu** | la phrase ne garde que la limite : « Opus ne garde aucun devis au-delà de votre compte. » ; la durée de fait reste dans « Combien de temps » (une information, pas un engagement) |
| DROIT-6 — « c’est un contrat » affirmé par Opus ; « travaux différents » renvoyés à un nouveau devis | **retenu** | OP036 `accepte` et `suppressionAccepte` au conditionnel (« si votre client l’a accepté, c’est un contrat ») ; « pour des travaux en plus » seulement ; « c’est un contrat » entre dans la règle de vocabulaire, la forme conditionnelle permise en toutes lettres |
| DROIT-7 — la copie d'Opus n'est pas « l'écrit qui constate » le contrat | **retenu** | `suppressionAccepte` et la phrase de la suppression du compte disent « avec ce que votre client vous a signé ou écrit » et « hors d’Opus » ; plus de chemin « Envoyer à votre client, puis Enregistrer dans Fichiers » (ECRAN-17) |
| DROIT-8 — « de vive voix » : pour un particulier, ce n'est pas qu'une affaire de preuve (L. 221-9, L. 242-1) | **retenu** | `oral` réécrit ; une quatrième façon, « D’une autre façon » (1113 al. 2) [Q2] ; au juriste J-C16 |
| DROIT-9 — « pour relancer, vous l'appelez », alors que L. 223-1 interdit le démarchage téléphonique sans consentement depuis le 11/08/2026 | **retenu** (revérifié : LU L. 223-1, vigueur 11/08/2026) | « un appel » retiré du §0 et de T18 ; aucun texte d'Opus n'incite à appeler ; au juriste J-C18 ; le bouton « Appeler » de la fiche d'un client, hors de 2c-5, à noter dans `docs/A-FAIRE.md` (pas encore fait : LU le 27/12, aucune entrée n'y nomme ce bouton ni L. 223-1) ; et la v2 ajoute L. 223-2 (le contrat doit mentionner l'interdiction quand le professionnel recueille le numéro) : J-C20 |
| DROIT-10 — « Refaire » recopie la « réparation urgente », qui retire au client ses quatorze jours sans que l'artisan l'ait revue | **retenu** | T22 : `urgence` remis à faux sur chaque ligne, `acompte_a_la_signature` laissé vide (le cas le plus protecteur, comme `chantier_neuf_conso`) ; la saisie le dit ; **dit au propriétaire** (§1.3) ; au juriste J-C17 |
| DROIT-11 — « votre client peut encore l'accepter », sans savoir s'il a le devis | **retenu** | « Si votre client l’a déjà, … » (T32) |
| DROIT-12 — sans « rétracté » ni trace d'un accord passé, la purge future effacera des contrats | **retenu en partie** | la trace (une colonne `accepte_une_fois_le`, posée par la base, jamais effacée) n'est PAS posée en 2c-5a **si Q6 = A** : la purge se construit avant le premier vrai devis (Q6), donc la colonne qui naîtra avec elle existera dès le premier vrai devis ; aucun vrai devis ne perd sa trace (DÉDUIT de Q6 = A). §3.5 écrit la condition : **la purge ne se construit pas sans cette colonne ou une valeur `retracte`**. Si Q6 = B, la colonne entre en 2c-5a |
| DROIT-13 — `retirer` dit faux, `changerAccepte` dit trop peu | **retenu** | avec ECRAN-4 ; « S’il l’a vraiment accepté, le contrat existe : changer la note ne le défait pas. » |
| DROIT-14 — la règle de vocabulaire telle que décrite rougit sur les textes du cahier | **retenu** | OP035 `futur` réécrit (« après aujourd’hui ») ; « annulé » en formes exactes ; liste `PERMISES_2C5` écrite avant la règle (§6.3) ; MESURÉ sur les 78 textes de la v2 |
| DROIT-15 — la place de la phrase dans la CGU : deux contrôles de 2c-4 | **retenu** | la phrase de 2c-5a se place JUSTE AVANT celle de 2c-4, qui reste la dernière (son « à la fin » du 22/12 tient) ; le fragment d'adjacence de `PHRASES_2C4` se recopie EN LE DISANT ; les trois empreintes nommées (§6.2, §7.3) |
| DROIT-16 — la purge : « dix ans » faux, le devis payant, le CEPD | **retenu** | §3.5 |
| DROIT-17 — « Les clients que vous enregistrez » ne nomme pas la réponse notée | **retenu** | la branche du contrat la nomme, décidé contre `EMPREINTES_2C4` (§6.1) |
| DROIT-18 — un devis à la validité dépassée sans réponse : le dire | **retenu** | `ficheFinie` : « Si votre client vous avait donné son accord avant, notez-le. » |
| DROIT-19 — au juriste : cinq questions de plus | **retenu** | J-C15 à J-C19, J-C5 réécrite, et J-C20 (L. 223-2) (§6.5) |

### Base et technique

| constat | décision | ce qui change |
|---|---|---|
| BASE-1, BASE-2 | **retenus** | voir les graves |
| BASE-3 — `mes_devis_en_liste` (langage SQL, corps contrôlé à la création) ne peut pas appeler une fonction de la section 57 depuis la section 56 | **retenu** (MESURÉ par la critique ; revérifié : langage `sql` sur la vraie base) | 56.4 déménage EN ENTIER dans la section 57, après la table et les fonctions pures ; sa forme figée se recopie EN LE DISANT (§4.5) |
| BASE-4 — `rangement_du_devis` tourne pour CHAQUE devis, pas 201 au plus (recoupe CONTROLES-7) | **retenu** | T15 : la liste lit en jointures (`devis_figes`, `devis_suites`, la version plus récente) et appelle une règle PURE, `zone_de(…)` ; `rangement_du_devis` (la fiche) appelle la MÊME règle |
| BASE-5 — une horloge cachée : la parité ne voit ni « Sans suite » ni `caduc` (recoupe CONTROLES-1, -2) | **retenu** | le jour en PARAMÈTRE de chaque fonction pure (`zone_de`, `borne_de_l_accord`) ; les déclencheurs et `rangement_du_devis` lisent `now()` UNE fois ; `rangement` rend aussi `jour_du_devis` |
| BASE-6 — la contrainte de l'accord laisse un refus porter une date | **retenu** (MESURÉ par la critique, et rejoué par la v2) | le déclencheur VIDE `accord_le` et `accord_moyen` hors `accepte` ; la contrainte s'écrit en entier (§4.1) |
| BASE-7 — les numéros d'horloge doivent MONTER ligne à ligne ; 0,79 s pour 500 lignes | **retenu** (MESURÉ par la critique) | `generation` du devis = l'heure du serveur en millisecondes `G` ; ligne n = `G + n` ; un cas d'essai (§4.6) ; la durée corrigée |
| BASE-8 — des identifiants neufs inversent une égalité d'`ordre` : un poste passe devant son titre | **retenu** (MESURÉ par la critique : 474 fois sur 1 000) | `refaire_devis` renumérote `ordre` ; l'essai compare l'ORDRE des lignes |
| BASE-9 — toucher `tient_le_devis` coûte une forme figée et le transport | **retenu** | un déclencheur À PART, `tient_la_version_du_devis` (sans barre oblique) ; `refaire_devis` rattrape OP013, OP017, OP020 et relève OP036 ; **`tient_le_devis` ne change pas**, la phrase d'OP017 non plus (son défaut existant, à noter dans `docs/A-FAIRE.md` : il n'y est pas, LU le 27/12 — seule l'entrée du plafond y est, l. 2109-2117) |
| BASE-10 — la raison de T6 est fausse | **retenu** (MESURÉ par la critique et par la v2) | T6 dit la vraie raison : les bornes lisent une AUTRE table, et une contrainte doit garder sa réponse dans le temps |
| BASE-11 — « rangé » a deux définitions | **retenu** | T4 et T38 : la base juge par `document_chemin` (rangé au moins une fois) ; la liste juge « à ranger » par le fichier, et le montre dans une bande au-dessus de la grille, hors des cases |
| BASE-12 — l'export compte 53 clés ; aucun contrôle ne refuse une table oubliée (recoupe CONTROLES-10) | **retenu** | « 53 » ; T39 : un contrôle nouveau dans l'essai 51d ; J1 quater et l'empreinte de `mes_donnees` nommés (§7.3) |
| BASE-13 — d'autres listes fermées rougiront (recoupe CONTROLES-3) | **retenu** | le tableau « contrôles fermés qui changent » (§7.3) |
| BASE-14 — `note_le` se renvoie TEL QUEL (recoupe CONTROLES-5) | **retenu** | T12 : `note_le` gardé comme une CHAÎNE, jamais par `new Date()` |
| BASE-15 — « Refaire » rejoué en même temps n'est pas idempotent | **retenu** | `refaire_devis` rend la version EXISTANTE quel que soit `p_nouveau`, et rattrape `unique_violation` pour la relire |
| BASE-16 — les colonnes des LIGNES copiées ne sont classées nulle part | **retenu** | la classification « copiée / remise à sa valeur de départ / jamais copiée » vaut aussi pour `devis_lignes`, calculée depuis `schema.sql` |
| BASE-17 — `chantier_neuf_conso` laissé vide : rien ne le redemande | **retenu en partie** | l'écran le DIT (`refaire_devis` rend `neuf_non_recopie`) ; mais aucun motif nouveau n'oblige à répondre : vide vaut « Non » (LU `schema.sql:13876-13878`), le cas qui laisse au client ses droits ; un motif de plus serait une règle d'Opus nouvelle, que le propriétaire n'a pas décidée |
| BASE-18 — la règle n'a pas à partir dans le paquet publié | **retenu** | le miroir (`zoneDe`, `finDeValidite`, `bornesDeLAccord`) vit dans `src/data/devis-demo.js` (chargé sous `__DEV__`) ; l'application publiée lit la case, la fin, le jour et `zone_sans_reponse` dans la base |
| BASE-19 — `storage.protect_delete` a une porte, qu'il ne faut pas prendre | **retenu** | §3.5 précisé (MESURÉ par la critique) |
| BASE-20 — 2c-5c : le triplet {3, 5, 6} gardé ne sert plus à rien | **retenu** | §4.7 ne le présente plus comme « pour l'ancienne application » |
| BASE-21 — un devis validé ne se force pas par l'éditeur SQL | **retenu** | l'essai passe par `set local session_replication_role = replica` dans son `begin … rollback` (§4.11) |

### Écran et expérience

| constat | décision | ce qui change |
|---|---|---|
| ECRAN-1 à ECRAN-5 | **retenus** | voir les graves |
| ECRAN-6 — la fiche ne sait pas se relire après une note posée par `OpusApp` | **retenu** | T20 : la réponse affichée vient de la ligne RENDUE par l'écriture (`.select()` : une ligne, ou 0 « modifiée entre-temps » ; `.single()` seulement pour la création, §4.3), tenue par `ReponseDuDevis` ; le mode ne se ferme pas pendant l'écriture ; vibration et annonce |
| ECRAN-7 — le bloc pousse « Envoyer à votre client » sous la barre d'onglets à 320 × 568 | **retenu** (MESURÉ par la critique : y = 424 et 499) | la validité et la réponse notée sont deux LIGNES de la carte (sans appui) ; un bouton bordé « Noter la réponse de votre client » APRÈS « Rouvrir le document » ; `mesure-devis` mesure la place du bouton plein |
| ECRAN-8 — la feuille ne tient pas dans une `FeuilleBas` ; le calendrier n'a pas de borne haute | **retenu** (revérifié : LU `Calendrier.js:73`, `:155` ; `FeuilleBas.js:66`) | T37 : un mode PLEIN ÉCRAN qui remplace le contenu de la fiche (comme le volet de l'envoi), pied FIXE ; `Calendrier` gagne `maximum` sans changer un pixel ailleurs ; ouverture sur le mois de la borne haute |
| ECRAN-9 — les mentions des cartes sont coupées, la date part la première | **retenu** (MESURÉ par la critique) | des mentions de 170 points au plus (§5.2) |
| ECRAN-10 — VoiceOver n'entendrait ni la case ni la mention | **retenu** | la mention entre dans `libelleCarteDevisValide` ; `aria-selected` sur les cases ; le bouton dit l'état et le geste |
| ECRAN-11 — « 1 document à ranger » ne mène nulle part | **retenu** | T38 : les cartes « à ranger » s'épinglent dans une bande au-dessus de la grille, quelle que soit la case ; au navigateur, la bande dit « sur iPhone » |
| ECRAN-12 — avant « Refaire », le refus `caduc` renvoie retaper tout le devis | **retenu** | si Q3 = B, `caduc` n'arrive qu'avec 2c-5b, avec un bouton « Faire une nouvelle version » à côté, et une phrase courte |
| ECRAN-13 — « Refaire » : l'attente, la reprise, deux portes | **retenu** | T34 : « Préparation de la nouvelle version… » ; l'identifiant gardé jusqu'à la réussite ; une seule porte quand une version existe ; le bouton s'appelle « Faire une nouvelle version » |
| ECRAN-14 — T22 vide « Pour les droits de votre client » sans le dire | **retenu** | la saisie le dit (`neufNonRecopie`), comme les urgences et la signature (DROIT-10) |
| ECRAN-15 — la validité dite deux fois ; une règle de 2c-3b-4a renversée sans le dire | **retenu** | une seule ligne, « Validé le … · valable jusqu’au … (30 jours) » ; le renversement est DIT (T7, §1.3) ; plus de « inclus » |
| ECRAN-16 — dans Opus Dev, la grille tomberait sous huit boutons d'exemples | **retenu** (MESURÉ par la critique : première carte à y = 666) | la grille juste sous le titre et « Nouveau devis » ; les exemples d'Opus Dev en pied de liste ; l'oracle de `mesure-devis` change dans le même commit |
| ECRAN-17 — « Envoyer, puis Enregistrer dans Fichiers » : jamais relevé, absent là où on en aurait besoin | **retenu** | le texte n'en dépend plus (« Gardez-en d’abord une copie hors d’Opus ») ; une question de l'iPhone |
| ECRAN-18 — « Validité dépassée » sur un devis noté accepté | **retenu** | la ligne calculée ne s'affiche que sans réponse ou sur « à modifier » |
| ECRAN-19 — « Accepter » a déjà un sens dans « Pour moi » | **retenu en partie** | les choix de la réponse disent « Accepté », « Refusé », « Modifications demandées », sous le titre « Qu’a répondu votre client ? » ; mais le nom de la case reste « Acceptés » : c'est le mot du propriétaire lui-même (09/11), et aucune question n'est posée pour lui |
| ECRAN-20 — des tournures à simplifier | **retenu** | « Vous l’avez noté accepté le … : accord du …, par écrit. » ; « Aucune réponse notée » ; « Par écrit (e-mail, SMS…) » |
| ECRAN-21 — « Hier » fermé sans phrase ; une date sans nom | **retenu** | `hierFerme` ; `changerAccepte` dit « accord du … » |
| ECRAN-22 — une case vide ne dit pas où est le reste | **retenu** | les vides disent où arrive un devis ; aucune grille quand l'artisan n'a aucun devis |
| ECRAN-23 — « Refaire » disparaît sans phrase | **retenu** | sur un devis noté accepté, une phrase (`pasDeVersion`) ; sur un devis « à ranger », le geste est PERMIS (une erreur vue juste après la validation au navigateur est le cas le plus naturel) |
| ECRAN-24 — sur « à modifier », l'action suivante n'est pas mise en avant | **retenu en partie** | « Faire une nouvelle version » vient juste après « Envoyer à votre client » sur un devis « à modifier » ; mais « Envoyer » GARDE son style plein : le changer touche les places de l'envoi figées par 4b.19 pour un défaut mineur ; à mesurer à la construction, et à décider alors en le disant |
| ECRAN-25 — le devis qu'on vient de valider tombe en bas de « En attente » | **retenu** | réglé par T35 (la liste défile jusqu'au devis s'il est parmi les 28 cartes de sa case ; sinon l'écran dit où il est) |
| ECRAN-26 — la démonstration ne fait pas vivre tous les gestes | **retenu** | §5.8 : un devis rangé du jour, un « à ranger » expiré, une liste coupée, un brouillon de nouvelle version, un devis qui a une version plus récente |
| ECRAN-27 — « Mes devis : les brouillons de chiffrage » | **retenu** | l'étiquette change, et les sélecteurs de `mesure-devis` dans le même commit |
| ECRAN-28 — les questions de l'iPhone ne vérifient pas ce qui risque le plus | **retenu** | §10 |

### Contrôles, essais, banc

| constat | décision | ce qui change |
|---|---|---|
| CONTROLES-1 | **retenu** | voir les graves |
| CONTROLES-2 — l'essai 57 : ce qu'il affichera ne se figera pas ; comment poser un devis du passé | **retenu** | §4.11 : cellules `…_attendu_t` pour une date du jour ; devis du passé par le chemin de l'éditeur SQL ; `now()` lu une fois ; dates attendues écrites en toutes lettres. Avec les fonctions pures à paramètre jour (BASE-5), les copies dérivées ne servent plus qu'à la forme |
| CONTROLES-3 — huit contrôles fermés rougiront, le cahier n'en nommait qu'un | **retenu** (MESURÉ par la critique) | §7.3, une ligne par contrôle ; les deux ordres d'écriture de `refaire_devis` comparés ENTIERS dans 12 ter |
| CONTROLES-4 — `remplace_id` dans le droit `insert` ; « le seul écrivain » ne voit pas `devis_suites` | **retenu** | exception NOMMÉE et unique ; un cas « par l'API, sans `refaire_devis` » ; « le seul écrivain » et l'interdiction d'`upsert` étendus à `devis_suites` |
| CONTROLES-5 — l'écriture tardive : trois trous | **retenu** (MESURÉ par la critique : `new Date` perd les microsecondes) | T12 : la chaîne intacte, éprouvée avec six décimales ; l'AJOUT tardif dit non couvert, joué par l'essai ; la procédure tient le verrou ; S4 joué par un rôle sans droits de colonne ; S41 |
| CONTROLES-6 — la fin de validité écrite quatre fois | **retenu en partie** | UNE fonction SQL `fin_de_validite`, appelée par la liste, `rangement_du_devis` et le déclencheur ; des paires littérales dans l'essai et dans `verifier-devis` ; S8 et S16 en forme « deux côtés ». **Elle porte `set search_path = public`**, contrairement à la proposition : c'est la règle du projet (relu : 138 `set search_path` pour 136 `create or replace function` dans `schema.sql`), et le coût mesuré est faible (MESURÉ par la v2 : 58 ms sur 20 000 lignes, contre 4 à 9 ms dépliée) |
| CONTROLES-7 — la case se calcule pour TOUS les devis | **retenu** (MESURÉ par la critique : 5,0 à 5,6 s de plus à 20 000 devis avec un rangement `plpgsql` par ligne) | la règle ensembliste (jointures + fonction pure) ; une mesure à 1 000, 5 000 et 20 000 devis sous la RLS, hors de l'oracle ; un sabotage |
| CONTROLES-8 — l'ordre de T16 a une seconde écriture au téléphone | **retenu** | T40 : `rangerDansMesDevis` ne range plus que les BROUILLONS et ajuste la carte des totaux ; il ne réordonne jamais un devis validé ; la liste est RELUE au retour (elle l'est déjà, LU `OpusApp.js:4604-4613`) |
| CONTROLES-9 — 2c-5c monte l'instantané et la composition ensemble | **retenu** | 2c-5c en DEUX commits (§3.4, §4.7) |
| CONTROLES-10 | **retenu** | voir BASE-12 |
| CONTROLES-11 — le banc : une attribution fausse, des sabotages invisibles à un client | **retenu** | §8 : S1 réattribué ; S12, S13, S14 « vus seulement par le catalogue », et trois vérifications de catalogue ; S4 en superutilisateur ; S17 par une propriété d'imports ; « dix neutralisations » devenues une liste ; quatre sabotages de plus |
| CONTROLES-12 — l'essai sur la vraie base ne fait pas passer « changer » et « retirer » par l'application | **retenu** | §9.1 : noter, changer, retirer AU NAVIGATEUR, les filtres `note_le=eq.…` relevés ; un « tardif » simulé ; la fin de validité des deux côtés, journalisée |
| CONTROLES-13 — la règle de vocabulaire refusera des phrases du cahier ; un contrôle qui ne trouve rien | **retenu** | `PERMISES_2C5` ; le contrôle « statut » éprouvé par trois sabotages |
| CONTROLES-14 — deux formes figées à recopier (4b.17 et 4b.19) ; des questions qui ne regardent pas ce qui pourrait casser | **retenu** | T20 nomme 4b.17 et 4b.19 ; une question de non-régression de l'envoi ; la question du calendrier posée deux jours après |

### Ce que la v2 change sans qu'une critique l'ait demandé

- **Le nom du geste** : « Refaire » devient « Faire une nouvelle version »
  partout (ECRAN-13 le proposait pour le bouton ; la v2 l'étend à la base des
  textes, et la fonction garde le nom `refaire_devis`).
- **La réponse C de Q1** (« À relancer / En cours / Classés ») est retirée :
  elle redemande ce que le propriétaire a décidé le 09/11 (les quatre cases,
  LU `docs/PLAN-DEVIS.md:3949`, lecture 1 §1.8).
- **L. 223-2** (J-C20) : trouvé en relisant L. 223-1 pour DROIT-9.
- **« Faire une nouvelle version » est permis sur un devis « à ranger »**
  (ECRAN-23 laissait le choix).
- **La règle de la case est réécrite** pour suivre DROIT-3 (une ancienne
  version garde sa case jusqu'à la fin de SA validité) et BASE-11 (la bande
  « à ranger ») : §4.4.

---

## 0. En une page — pour le propriétaire

**Ce que 2c-5 apporte à l'artisan.** Aujourd'hui, un devis validé reste
« Validé » pour toujours : Opus ne sait pas ce que le client a répondu, et
« Mes devis » finira en cimetière. Avec 2c-5 :

1. **Vous notez la réponse de votre client** sur un devis validé dont le
   document est rangé : « Accepté », « Refusé », ou « Modifications
   demandées ». Pour un accord, vous dites aussi QUAND il vous est arrivé et
   de quelle façon [Q2]. Vous pouvez changer ou retirer cette note : c'est
   votre classement. Si l'accord est arrivé après la fin de validité, Opus
   vous dit ce que cela change avant de le noter [Q3].
2. **« Mes devis » se classe en cases**, sur deux rangées de trois :
   Brouillons · En attente · À modifier / Acceptés · Refusés · Sans suite
   [Q1]. Chaque case dit combien elle contient. « En attente » met en tête
   les devis dont la validité finit bientôt : ce sont ceux à relancer. Un
   document à ranger s'affiche au-dessus des cases, quelle que soit celle que
   vous regardez. Quand vous ouvrez un devis puis revenez, vous retrouvez la
   case où il est.
3. **Opus calcule la fin de validité** de chaque devis (la date du devis plus
   le nombre de jours que vous avez écrit) et la montre sur la fiche et la
   carte.
4. **« Faire une nouvelle version »** prépare un nouveau brouillon avec les
   mêmes lignes et les mêmes conditions, que vous modifiez puis validez : il
   prend un NOUVEAU numéro. L'ancien devis ne change pas, et tant qu'il est
   valable, vous restez tenu par lui : si votre client l'accepte, le contrat
   se forme sur lui. Les lignes « réparation urgente », la réponse « bâtiment
   neuf » et le paiement « à la signature » ne sont pas recopiés : la saisie
   vous le dit.
5. **La page de la nouvelle version dit** « Ce devis fait suite au devis n° …
   du … » [Q5].

**Ce que 2c-5 n'apporte PAS**, et c'est voulu :

- **la signature de votre client dans Opus** : c'est un lot à part, après
  2c-5 (votre décision du 09/11). Quand vous notez « Accepté », c'est VOTRE
  déclaration : elle classe vos devis, elle ne prouve pas l'accord de votre
  client. Ce qui peut le prouver, c'est d'abord ce qu'il vous a signé ou
  écrit — gardez-le ;
- **aucune facture**, aucun chantier créé, aucun tableau de bord ;
- **aucun envoi ni aucune relance automatique** : Opus n'écrit jamais à votre
  client. La case « En attente » vous dit lesquels relancer ; vous les
  relancez vous-même, par exemple en renvoyant le devis par « Envoyer à votre
  client ». Opus ne vous conseille pas d'appeler : un appel non demandé peut
  être interdit (une question au juriste) ;
- **aucune date de fin du délai de rétractation** ni du délai avant
  paiement : elle dépend de la réponse d'un juriste (J-V1) ;
- **la suppression automatique au bout d'un an** des devis jamais acceptés
  (votre décision du 17/10) : ce cahier recommande de la construire plus tard,
  avec l'écran qui fera ré-accepter les conditions d'utilisation [Q6]. Il n'y
  a rien à effacer : la vraie base ne porte aucun devis validé (MESURÉ le
  27/12).

**Le découpage proposé** (§3) :

| sous-étape | ce qu'elle livre | migration | essai iPhone |
|---|---|---|---|
| **2c-5a** | noter la réponse ; la fin de validité ; « Mes devis » en cases ; la bande « à ranger » | oui (une table, des fonctions pures, la liste recréée, l'export) | oui |
| **2c-5b** | « Faire une nouvelle version », reliée à l'ancienne ; [si Q3 = B] le refus d'un accord tardif | oui (trois colonnes, un déclencheur, une fonction) | oui |
| **2c-5c** | la page de la nouvelle version : « Ce devis fait suite au devis n° … » [si Q5 = A ou C] | oui (l'instantané en version 4), en deux commits | oui |
| **2c-5d** | la purge à un an [seulement si Q6 = B] | oui | — |

**Avant de construire, une décision de poids** [Q7] : l'application publiée
n'a plus que 26 091 octets de marge sous l'alarme que le projet s'est fixée,
et 2c-5 en coûtera probablement de 40 000 à 70 000 (§11). On vous prévient
donc AVANT, comme le 14/12.

**Ce qui reste en essai** : tout. Chaque page porte « Document d’essai — sans
valeur ». **Aucun vrai devis pour un vrai client** avant la réponse d'un
juriste à J-V1 et l'écran de ré-acceptation des conditions d'utilisation.
Chaque essai sur votre iPhone qui valide un devis prend un vrai numéro pour
toujours (§1.3).

---

## 1. Les décisions déjà prises, et leur source

### 1.1 Celles du propriétaire (elles font foi)

Mot pour mot quand le document le donne ainsi (lecture 1 §2 ; ses numéros de
ligne valent pour `5a7847f`, et le plan n'a pas changé depuis).

| date | décision | ce qu'elle impose à 2c-5 | source |
|---|---|---|---|
| 17/10 | « Un an, puis effacé » (un devis jamais accepté) | une purge, son mécanisme, un paragraphe de la politique de confidentialité ; le point de départ n'est pas dit | LU `docs/PLAN-DEVIS.md:3416` |
| 17/10 | « On rencontre le client sur place […] Très souvent le client qui accepte le retourne signé par e-mail. Des fois ça arrive de le faire en papier et le faire signer sur place, mais c'est très rare. » | l'accord par écrit (e-mail) est le cas ordinaire | LU `docs/PLAN-DEVIS.md:3420-3424` |
| 19/10 | les règles D1 à D12 | D5 (ce qui est posé après la validation ne vit pas dans la ligne `devis`), D6 (le particulier ne lit jamais la ligne `devis`), D9 (`accepte` est un fait tracé par le pro), D10 (une nouvelle version recopie les liens d'origine), D11 (une clé `on delete set null` d'un devis validé ne passe qu'à vide) | LU `docs/PLAN-DEVIS.md:3509`, `:3546-3561` |
| 08/11 | « Accélérer » | une relecture par sous-étape | LU `docs/PLAN-DEVIS.md:3918` |
| 09/11 | le tri des devis : « « en attente », puis « à modifier », « accepté », « refusé », rangés dans des zones à part ; rien n'est perdu, l'artisan peut revenir dessus et changer » ; « à modifier » fait une NOUVELLE version, reliée à la première | **le cœur de 2c-5** : des cases, un classement réversible, la nouvelle version | LU `docs/PLAN-DEVIS.md:3949` (le mot à mot d'origine n'est pas établi, lecture 1 §2) |
| 09/11 | le moment de la signature : « les devis restent « en attente », et l'artisan les classe lui-même » | aucune question « quand a-t-il été signé ? » ; le cas le plus protecteur pour tous | LU `docs/PLAN-DEVIS.md:3948` |
| 09/11 | la signature par le client dans Opus : « après 2c, en lot à part » | hors de 2c-5 | LU `docs/PLAN-DEVIS.md:3950` |
| 25/11 | « Oui, que des essais » | `STATUT` reste `'essai'` ; aucun vrai devis | LU `docs/PLAN-DEVIS.md:4334` |
| 26/11 | « DEV-2026-0001 (Recommandé) » | une nouvelle version prend son propre numéro au compteur, sans suffixe | LU `docs/PLAN-DEVIS.md:4521` ; `supabase/schema.sql:14364` |
| 07/12 | J-V1 (« un devis de fourniture et pose est-il une vente ou un service ? ») : « Pas encore » | aucun vrai devis ; aucune date de rétractation calculée | LU `docs/PLAN-DEVIS.md:5000-5004` |
| 10/12 | Q1 « Valider et numéroter (Recommandé) » | « Validé » reste le mot de l'écran ; `remis` reste le nom interne | LU CLAUDE.md, « Valider et numéroter un devis — étape 2c-3b » |
| 10/12 | Q2 « Oui, avec confirmation (Recommandé) » : supprimer un devis validé | un devis validé se supprime en entier, avec son document ; son numéro n'est jamais redonné. **Prise avant que « accepté » existe** : Q4 | idem |
| 10/12 | Q3 « Phrase maintenant, écran après (Recommandé) » | l'écran de ré-acceptation des conditions est une petite étape à part, avant le premier vrai devis | idem |
| 10/12 | Q4 « Ta présentation seulement (Recommandé) » | une nouvelle version se valide, elle aussi, dans la présentation enregistrée | idem |
| 14/12 | « Relever l'alarme (Recommandé) » | alarme à 8 227 733 octets ; sous 15 000 octets de marge, on prévient AVANT | LU `scripts/lire-exports.mjs:161-163`, `scripts/verifier-atelier.mjs:244` |
| 15/12 | les 200 places de « Mes devis » : « Plus tard (Recommandé) » | **rouverte par les cases** (BASE-1) : la coupe devient PAR CASE, sans nouvelle question (§1.3) | LU `docs/A-FAIRE.md:8848-8857` |
| 15/12 | « Validé en noir (Recommandé) » ; « Afficher le nom figé » | la pastille « Validé » reste noire ; la carte d'un devis validé lit le nom FIGÉ du client | LU `docs/PLAN-DEVIS.md:5254-5256` |
| 22/12 | Q2 de 2c-4, « Rien n'est gardé (Recommandé) » | **aucune date d'envoi** : 2c-5 ne s'appuie sur aucune ; aucun texte ne dit « envoyé » ni « reçu » | LU `docs/PLAN-DEVIS.md:5352`, `:5489-5490` |
| 22/12 | la phrase de 2c-4 « à la fin » de la CGU « Vos devis » (« Oui, cette phrase ») | elle reste la DERNIÈRE de la CGU : la phrase de 2c-5a se place avant elle (§6.2) | LU `docs/travail-2c-4/7-questions.md` ; `src/data/legal.js:1740-1744` |
| 22/12 | Q6 de 2c-4, le formulaire de rétractation à part : « Plus tard (Recommandé) » | hors de 2c-5 | LU `docs/PLAN-DEVIS.md:5358` |

**Une décision voisine, à ne pas confondre** (lecture 3 §2.1) : la case
« client d'accord » écartée le 22/12 visait l'accord du client pour RECEVOIR
le devis par courriel (L. 221-8), pas l'acceptation du devis. Elle ne couvre
pas 2c-5 ; mais sa raison vaut à l'identique : une note posée par l'artisan
ne prouve pas que le client a dit oui.

### 1.2 Ce que ce cahier tranche, sans question (avec sa raison)

Ce qui dépend d'une question est marqué `[Qn]`.

| n° | décision | raison |
|---|---|---|
| T1 | **La réponse du client vit dans une table à part, `devis_suites`**, une ligne au plus par devis validé ; **`devis.statut` garde exactement deux valeurs**, `brouillon` et `remis` | `fige_le_devis` refuse toute modification d'un devis validé, statut compris, sauf la cascade D11 (LU `schema.sql:19757-19800`, confirmé par BASE « ce qui est juste ») ; `remis` est lu à la lettre par la base et une vingtaine de fois dans le téléphone (lecture 2 §1.4) ; `ouvrirUnDevis` n'ouvre que `brouillon` ou `remis` (LU `OpusApp.js:4663-4670`). D5 dit la même chose |
| T2 | **Trois réponses, en liste fermée : `accepte`, `refuse`, `a_modifier`** ; « en attente » = aucune ligne. **Aucune valeur `expire` rangée, aucune `retracte`** | « expiré » se CALCULE (T7) ; un état rangé deviendrait faux le lendemain sans un travail planifié, qui n'existe pas (`pg_cron` absent, MESURÉ). La rétractation après un accord est rare, et sa trace est une condition de la purge (§3.5, DROIT-12) |
| T3 | **La réponse est réversible par l'artisan** ; aucune ligne d'historique en 2c-5 [Q6] | « rien n'est perdu, l'artisan peut revenir dessus et changer » (09/11). Changer ou retirer « Accepté » demande une confirmation qui dit qu'un contrat formé ne se défait pas par une note (DROIT-13). La trace d'un accord passé (`accepte_une_fois_le`) naîtra avec la purge, avant le premier vrai devis [si Q6 = B : dès 2c-5a] |
| T4 | **Une réponse ne se note que sur un devis VALIDÉ dont le document a été rangé au moins une fois** (le bloc figé porte un `document_chemin`) ; jamais sur un brouillon ni sur un devis jamais rangé | un devis jamais rangé n'a pas pu être donné au client : « Envoyer à votre client » n'existe que pour un document rangé (LU `FicheDevisValide.js:280-286`). Garde tenue par la BASE (OP035 `non_range`). **Une seule définition** (BASE-11) : la base juge par `document_chemin` ; la liste montre « à ranger » d'après le FICHIER (T38) — un devis rangé dont le fichier a disparu va dans la bande, et sa réponse reste |
| T5 | **« Accepté » porte deux dates de natures différentes** : `accord_le` (une date que l'artisan DÉCLARE : le jour où l'accord du client lui est arrivé) et `note_le` (un horodatage posé par la BASE, `clock_timestamp()`, à chaque écriture) ; plus la façon, `accord_moyen` [Q2]. « Refusé » et « Modifications demandées » ne portent que `note_le` | pour un accord arrivé dans la validité, `accord_le` est la date du contrat (C. civ. 1121, lecture 3) ; pour un accord arrivé APRÈS (Q3 = A), ce n'est pas la date du contrat : le contrat se forme quand l'artisan accepte à son tour (DROIT-1, DÉDUIT de 1118 al. 3 et 1121 ; au juriste J-C15). La règle « un fait qui engage est daté par la base » vise `note_le` |
| T6 | **Les bornes de `accord_le` sont tenues par la base, dans un déclencheur** : pas avant le jour de Paris de la validation (`avant`) ; pas après le jour de Paris de l'écriture (`futur`) ; [si Q3 = B] pas après le dernier jour de validité, prorogé au jour ouvrable (`caduc`) | la vraie raison (BASE-10, MESURÉ par la critique et par la v2 : PostgreSQL accepte une contrainte `check` qui lit `now()`) : les bornes lisent une AUTRE table (`remis_le`, `validite_jours` du devis), ce qu'une contrainte `check` ne peut pas faire, et une contrainte doit garder sa réponse dans le temps (une restauration la rejuge) |
| T7 | **La fin de validité se calcule, elle n'est jamais rangée** : dernier jour = le jour de Paris de `remis_le` + `validite_jours` jours ; aucune prorogation au jour ouvrable [sauf la borne `caduc` si Q3 = B]. **Une seule écriture, dans la base** : `fin_de_validite(remis_le, validite_jours)` ; le téléphone LIT la fin que la base rend, et ne la recalcule que dans la démonstration | la page imprime « Validité de l’offre : N jours à compter de la date du devis » (LU `src/lib/document-devis.js:795`) ; date + N est la borne la PLUS TARDIVE des deux lectures possibles (le jour du devis compte ou non), la règle de la lecture 3 « en cas de doute, la borne la plus tardive » ; MESURÉ par la v2 sur quatre paires, dont deux changements d'heure. **Cela renverse une règle de 2c-3b-4a** (« jamais une date de fin calculée (la règle de calcul est au juriste) », LU `devis.js:9078-9081`) : DIT au propriétaire (§1.3), et J-C2 reste au juriste |
| T8 | **Aucune acceptation tacite ni automatique** | C. civ. 1120 : le silence ne vaut pas acceptation (LU, lecture 3 §1.1) |
| T9 | **Aucune acceptation partielle** : les options choisies ne se notent pas en 2c-5 | C. civ. 1118 al. 3 ; J-C4, plus tard (§13) |
| T10 | **Aucun motif de refus** | minimisation (RGPD 5.1.c) |
| T11 | **Droits de COLONNE, RLS, déclencheurs `security invoker`** ; aucune fonction `security definer` nouvelle | la discipline de 49.7 ; confirmé par BASE (les balayages 42 bis et 43 couvrent la table et les déclencheurs nouveaux) |
| T12 | **Une modification ou un retrait tardifs ne gagnent pas** : conditionnés par `note_le` ; 0 ligne → « modifiée entre-temps », et l'écran relit. **`note_le` voyage comme une CHAÎNE**, jamais par `new Date()` (qui perd les microsecondes : MESURÉ par la critique). **Un AJOUT tardif n'est pas couvert** : une note restée en route qui arrive après un retrait RECRÉE la réponse ; elle se voit, et se retire de nouveau (le trou déjà écrit pour la base de postes, lot P) | BASE-14, CONTROLES-5 ; le précédent du lot P (`rowToPoste` garde `modifieLe` tel que reçu, éprouvé avec des microsecondes, LU par la critique) |
| T13 | **Rien pour `anon` ; un particulier ne lit rien** ; la ligne part avec son devis (clé étrangère composée `(devis_id, pro_id)` vers `devis (id, pro_id)`, `on delete cascade`, index `idx_devis_id_pro`) et avec le compte | D6 ; MESURÉ par la critique : B qui pose une réponse sur le devis de A reçoit le même refus qu'avec un devis inventé (aucun oracle) |
| T14 | **« Mes devis » reste UNE lecture, `mes_devis_en_liste`, même signature, mêmes valeurs d'`etat`** ; ce qui est nouveau arrive DANS l'objet `devis` de chaque ligne, sous deux clés : `rangement` (la case et ses faits) et `totaux` (le nombre de devis de CHAQUE case, compté avant la coupe). **Elle déménage EN ENTIER dans la section 57** | changer la forme de retour demanderait `drop function`, que le connecteur refuse ; `create or replace` sous la même signature garde l'OID, les droits et le commentaire (MESURÉ par la critique) ; un téléphone en retard ignore une clé inconnue. Langage `sql` : son corps est contrôlé à sa création, donc elle vient APRÈS ce qu'elle appelle (BASE-3) |
| T15 | **La règle de la case s'écrit UNE fois, en fonction SQL PURE** : `zone_de(statut, a_ranger, suite, fin, jour, plus_recente)` ; la liste l'appelle sur des JOINTURES ; `rangement_du_devis` (la fiche) l'appelle sur les mêmes faits ; une fonction pure `rangement_de(…)` construit l'objet rendu, pour les deux | BASE-4, BASE-5, CONTROLES-7 : un rangement `plpgsql` par ligne coûtait environ 0,3 ms par devis (MESURÉ par la critique) ; une règle pure, 58 ms sur 20 000 lignes (MESURÉ par la v2). Le jour est un PARAMÈTRE : l'essai et la parité l'appellent à n'importe quel jour, sans copie dérivée |
| T16 | **L'ordre et la coupe** : les cases dans l'ordre à ranger, brouillons, en attente, à modifier, acceptés, refusés, sans suite ; dans « En attente », la fin de validité la plus proche d'abord ; dans « Sans suite », la fin la plus récente d'abord ; ailleurs, le plus récent d'abord (`note_le`, ou `modifie_le` d'un brouillon). **28 lignes au plus PAR CASE** (7 × 28 = 196, sous la borne de 201 de la signature) ; les totaux de chaque case comptés AVANT la coupe, transportés dans `totaux` | BASE-1, ECRAN-3 (MESURÉ par la critique avec 30 par case : 161 lignes, 18 à 22 ms, 288 Ko). « En attente » triée par fin de validité EST la liste « à relancer » du plan, sans date d'envoi |
| T17 | **Une case coupée dit combien ne sont pas affichés** (« 12 devis de cette case ne sont pas affichés : les plus anciens. ») ; une case ne dit JAMAIS « Aucun devis … » quand son total est positif | ECRAN-3 ; la règle « une troncature se dit » (« Pour moi », 05/10) |
| T18 | **« À relancer » n'est pas un geste** : la case « En attente » triée par fin de validité, et « Valable encore N jours » à 7 jours ou moins. Relancer, c'est l'artisan ; **aucun texte d'Opus ne conseille d'appeler**, aucune notification, aucun message au client | Opus ne garde aucune date d'envoi (22/12) ; L. 223-1 interdit le démarchage téléphonique sans consentement depuis le 11/08/2026 et rend nul le contrat qui en résulte (LU) — qu'un appel de suivi d'un devis demandé en soit un n'est pas établi : J-C18 (DROIT-9) |
| T19 | **Les textes de 2c-5 vivent dans un fichier pur à eux**, `src/lib/reponse-devis.js` (`TEXTES_DE_LA_REPONSE`), qui n'importe que des fichiers purs ; **l'application publiée n'y prend que des textes et des petites mises en forme** (une date « AAAA-MM-JJ » en « JJ/MM/AAAA », `joursEntre`) | BASE-18 : la règle (`zoneDe`, `finDeValidite`, `bornesDeLAccord`) ne part pas dans le paquet publié ; son miroir vit dans `src/data/devis-demo.js`, chargé sous `__DEV__` (et `lire-exports` marque déjà ce fichier comme donnée de développement, LU par CONTROLES) |
| T20 | **La fiche d'un devis validé montre la réponse par un composant `ReponseDuDevis`** ; les gestes passent par des rappels d'`OpusApp` (comme `onSupprime`) qui RENDENT la ligne écrite ; **la réponse affichée vient de la ligne rendue par l'écriture** (`.select()` ; `.single()` seulement pour la création : sur une écriture conditionnée, 0 ligne veut dire « modifiée entre-temps », §4.3), pas d'une relecture de la fiche ; `OpusApp` ne relit que « Mes devis ». **Deux formes figées se recopient, décidées et dites dans le message du commit : 4b.19 (un import) et 4b.17 (l'ordre des boutons de la fiche rangée)** | l'effet de lecture de la fiche dépend de `[id, relire]`, un état interne qu'`OpusApp` ne touche pas (LU `FicheDevisValide.js:214-244`) ; une clé sur la fiche la ferait clignoter (ECRAN-6) ; « un upsert partiel doit rendre la ligne ENTIÈRE » (M2) ; CONTROLES-14 |
| T21 | **« Faire une nouvelle version » est une fonction de la base**, `refaire_devis(p_devis uuid, p_nouveau uuid) returns jsonb`, `security invoker`, atomique ; elle rend `{ id, existante, neuf_non_recopie, urgences_retirees, signature_retiree }` ; si une nouvelle version de `p_devis` existe déjà, elle la REND, quel que soit `p_nouveau` (BASE-15) ; `generation` du devis = l'heure du serveur en millisecondes `G`, ligne n = `G + n` (BASE-7) ; `ordre` renuméroté (BASE-8) ; OP013, OP017, OP020 rattrapés et relevés en OP036 (BASE-9) | tout ou rien ; 500 lignes en 0,79 s (MESURÉ par la critique sur PostgreSQL 16) ; un second appui rend la version existante, jamais une seconde |
| T22 | **Ce que la nouvelle version recopie**, par une classification calculée depuis `schema.sql` de CHAQUE colonne de `devis` ET de `devis_lignes` (« copiée », « remise à sa valeur de départ », « jamais copiée ») : l'en-tête (objet, lieu, délai, retenue, réduction, acompte et sa nature, validité, « à quel titre » ET son témoin, la question TVA du chantier, la décennale, le prix du devis lui-même, les déchets, l'énergie), le client, les liens d'origine et la `source` ; les lignes (types, désignations, quantités, prix, taux, unités, « Offert », main-d'œuvre, fourniture non comprise, surfaces). **Remis à leur valeur de départ** : `chantier_neuf_conso` (vide), `acompte_a_la_signature` (vide), `urgence` (faux sur chaque ligne). **Jamais copiés** : `statut`, le numéro, sa date, les totaux (recalculés), les dates, `generation`, `id` | DROIT-10, BASE-16, BASE-17, ECRAN-14 : chacune des trois réponses remises à zéro retire au client un droit (rétractation, sept jours) ; une nouvelle version, faite après un temps de discussion, n'est très probablement plus une urgence (DÉDUIT) ; vide, c'est le cas le plus protecteur (LU `schema.sql:13876-13878` : « Vide ou false = Non »). La saisie le DIT (§5.5). **DIT au propriétaire** (§1.3) |
| T23 | **Le lien vers l'ancienne version : `remplace_id` SANS clé étrangère**, plus `remplace_numero` et `remplace_jour`, copiés par la BASE ; tenus par un déclencheur À PART, `tient_la_version_du_devis` (aucune barre oblique) ; **`tient_le_devis` et `fige_le_devis` ne changent pas** ; un devis n'a qu'une nouvelle version à la fois (index unique partiel) | avec une clé `on delete set null`, supprimer l'ancienne quand la nouvelle est validée rendrait OP003 (MESURÉ par la critique) ; BASE-9 : `tient_le_devis` a une forme figée et le piège du transport du connecteur |
| T24 | **La nouvelle version prend un NOUVEAU numéro à SA validation** ; aucun suffixe, aucune colonne « numéro de version » | `devis_remis_check` impose la forme exacte du numéro (LU `schema.sql:14359-14364`) |
| T25 | **Pas de nouvelle version d'un devis noté accepté** — gardé DEUX fois : à la création (OP036 `accepte`) ET au passage brouillon → `remis` de la nouvelle (OP036 `ancien_accepte`). **Noter « Accepté » un devis qui a déjà une nouvelle version reste permis** : alors la nouvelle ne se valide plus, et l'écran le dit | un devis accepté est un contrat, qui ne se change que du consentement des deux (C. civ. 1193) ; BASE-2 ; le client peut accepter l'offre qui court (1116), Opus ne l'en empêche pas |
| T26 | **Les liens d'origine sont recopiés (D10)** ; si la base en refuse un, la nouvelle version n'est pas préparée, avec SA phrase (OP036 `lien_autre`, `demande_pleine`, `blocage`), et l'écran propose « Nouveau devis » | BASE-9 ; recopier sans le lien contournerait en silence la politesse du blocage. La phrase d'OP017, fausse quand les vingt devis sont validés (LU `schema.sql:15022-15040`), ne change PAS en 2c-5 : à noter dans `docs/A-FAIRE.md` (il n'y est pas, LU le 27/12) |
| T27 | **L'ancienne version ne change jamais** ; « Une version plus récente existe : DEV-…, validée le … » est une LECTURE ; **l'ancienne garde sa case jusqu'à la fin de SA validité**, puis va dans « Sans suite » si une version plus récente est validée ou si elle n'a aucune réponse | DROIT-3 : valider la nouvelle version ne retire pas l'ancienne (1116), et Opus ne sait pas si la nouvelle est chez le client (22/12) |
| T28 | **Aucune date de fin de rétractation ni de paiement** n'est affichée | J-V1, N2 ; une date fausse pourrait faire encaisser trop tôt (L. 221-10, L. 242-1) |
| T29 | **Deux codes : OP035** (une réponse refusée, `detail` : `non_valide`, `non_range`, `avant`, `futur` [+ `caduc` si Q3 = B]) et **OP036** (une nouvelle version refusée, `detail` : `non_valide`, `accepte`, `ancien_accepte`, `lien_autre`, `demande_pleine`, `blocage`) ; [si Q4 = B] OP037 ; **le prochain code libre devient OP037** (OP038 si Q4 = B) | un code par geste, un détail par cause (le procédé d'OP022) ; refus DÉFINITIFS (jamais « Réessayer ») |
| T30 | **La démonstration fait vivre les trois réponses, la validité finie, la bande « à ranger », une case coupée et la nouvelle version** (§5.8), par les jumeaux de `src/data/devis-demo.js`, prouvés par la parité (dates RELATIVES, §7.5) | la règle du projet ; ECRAN-26 |
| T31 | **Aucune trace d'envoi n'est réintroduite** ; aucun texte ne dit « envoyé », « reçu » ou « parvenu » d'Opus | Q2 du 22/12 ; noter un accord n'est pas une trace d'envoi |
| T32 | **La confirmation de suppression dit UNE phrase selon le cas** : sans réponse ou « à modifier », validité en cours → « Si votre client l’a déjà, le supprimer d’Opus ne retire pas votre offre… » ; « Accepté » → la phrase de Q4 ; « Refusé » ou validité finie → rien de plus | ECRAN-5, DROIT-11 ; pour un devis refusé, que le client puisse encore accepter n'est pas établi (J-C11) |
| T33 | **La copie de l'accord du client n'est pas rangée dans Opus en 2c-5** [Q2] ; les textes disent de la garder hors d'Opus | une règle nouvelle de l'espace `devis`, son ménage, l'export et du poids (lecture 1 C13) ; c'est le pendant de la signature dans Opus |
| T34 | **Le geste s'appelle « Faire une nouvelle version »** ; quand une nouvelle version existe, la fiche n'a plus ce bouton, mais « Ouvrir la nouvelle version » ; l'identifiant choisi par le téléphone est gardé jusqu'à la réussite | ECRAN-13 ; le mot du propriétaire (09/11) |
| T35 | **La case choisie vit dans `OpusApp`** ; au retour d'un devis, la case est celle où ce devis se trouve maintenant (lue dans le `rangement` que la fiche a lu : la liste relue ne le contient pas toujours), et la liste défile jusqu'à lui **s'il est parmi les 28 cartes de sa case** ; sinon — le cas ordinaire d'un devis qu'on vient de valider quand « En attente » en compte plus de 28, puisque cette case n'affiche pas ceux dont la validité finit le plus tard (`partielsAttente`, §5.6 ; DÉDUIT de T16) — l'écran le dit au lieu de défiler vers rien (la forme se décide à la construction, avec son cas dans `mesure-devis`) ; `zoneParDefaut` ne sert qu'à la première ouverture | ECRAN-2, ECRAN-25 : chaque changement d'écran démonte le bloc (`key={screen}`, LU `OpusApp.js:5259`) |
| T36 | **Une grille de deux rangées de trois cases** de même largeur [Q1], 96 points réservés | ECRAN-1 (MESURÉ par la critique : 90,7 points par case à 320 ; « En attente (124) » tient en 77,3) |
| T37 | **La réponse se note dans un mode PLEIN ÉCRAN qui remplace le contenu de la fiche** (comme le volet de l'envoi), « ‹ Devis » en haut, « Enregistrer » dans un pied FIXE ; la grille du calendrier EN LIGNE, jamais une `FeuilleDates` dans une `FeuilleBas` ; `Calendrier` gagne une propriété `maximum` | ECRAN-8 (LU `Calendrier.js:73`, `:155` ; `FeuilleBas.js:66`) ; deux `Modal` empilées laissent un voile qui avale les touches (CLAUDE.md, la Place des pros) |
| T38 | **Un devis « à ranger » s'épingle dans une BANDE au-dessus de la grille**, quelle que soit la case choisie ; il n'entre dans aucune des six cases (`zone = 'a_ranger'`) ; au navigateur, la bande dit qu'il se range sur iPhone | ECRAN-11, BASE-11 |
| T39 | **Un contrôle nouveau : chaque table de `public` est dans l'export ou dans une liste FERMÉE d'exceptions**, chacune avec sa raison | BASE-12, CONTROLES-10 : aucun contrôle ne le faisait (LU par les deux critiques) ; `devis_suites` est la première table depuis 2c-3b-1 |
| T40 | **`rangerDansMesDevis` ne range plus que les BROUILLONS**, et ajuste la carte `totaux` (+1, −1) ; il ne réordonne jamais un devis validé ; la liste est RELUE au retour (`revenirDuDevis`, LU `OpusApp.js:4604-4613`) | CONTROLES-8 ; la case d'un devis validé ne vient que de la base |

### 1.3 À dire au propriétaire, pas à lui demander

- **Chaque essai sur votre iPhone qui valide un devis prend un vrai numéro
  pour toujours.** Le compteur 2026 de votre compte vaut 2 depuis l'essai du
  27/12 (MESURÉ, `docs/travail-2c-4/10-essai-iphone-2c-4b.md`) : le prochain
  devis validé portera `DEV-2026-0003` avant le 1er janvier, `DEV-2027-0001`
  après. L'essai de 2c-5b valide DEUX devis (l'ancien et la nouvelle
  version) : deux numéros de plus.
- **Votre attestation décennale est à renouveler** : valable au 01/01/2027,
  plus au 26/01/2027 (relevé par la forme le 27/12, même fichier). Pour les
  essais de janvier, répondez « Non » à la question décennale, ou rangez
  d'abord la nouvelle dans « Mon entreprise ».
- **Noter « Accepté » ne prouve pas l'accord de votre client** (C. civ. 1363 :
  « Nul ne peut se constituer de titre à soi-même »). Cela classe vos devis,
  et plus tard empêchera qu'un devis accepté soit effacé au bout d'un an. Ce
  qui peut le prouver, c'est d'abord ce que votre client a signé ou écrit :
  gardez-le.
- **Tant qu'un devis est valable, vous restez tenu par lui**, même si vous en
  faites une nouvelle version, et même si vous le supprimez d'Opus : si votre
  client l'a et l'accepte avant sa fin, le contrat se forme sur lui
  (C. civ. 1116). Pour ne pas rester engagé longtemps, choisissez une
  validité courte (DROIT-2).
- **La date de fin de validité affichée est un CALCUL d'Opus** : la date du
  devis plus le nombre de jours. Jusqu'ici, Opus ne montrait que « valable
  30 jours » (une règle écrite en 2c-3b-4a, en attendant le juriste). La date
  affichée est la plus tardive des deux lectures possibles ; un juriste
  pourrait dire qu'elle finit un jour plus tôt (J-C2).
- **Une nouvelle version ne recopie pas** les lignes « réparation urgente »,
  la réponse « bâtiment neuf » ni le paiement « à la signature » : chacun
  retire un droit à votre client, et une nouvelle version, faite après une
  discussion, n'est plus une urgence. La saisie vous le dit ; vous les
  remettez si c'est toujours vrai.
- **« Mes devis » montre 28 devis au plus par case** (aujourd'hui : 200 en tout, les documents à ranger et les brouillons
  d'abord, puis les devis validés les plus récents ; LU `schema.sql:20399-20402`) : avec des cases, une coupe sur toute la liste faisait disparaître
  des cases entières. Une case coupée dit combien ne sont pas affichés. Cela
  revient sur votre réponse du 15/12 (« Plus tard ») ; c'est la correction
  d'un défaut, pas une question nouvelle.
- **Le mot « ranger » garde son sens** : « Ranger le document » (2c-3b, le PDF
  mis à l'abri) n'a rien à voir avec classer un devis dans une case. Les
  textes de 2c-5 disent « case » ou « classer », jamais « ranger » pour une
  case.

### 1.4 Le « lot 4 » d'octobre : ce que 2c-5 en reprend, et ce qu'il laisse

2c-5 est l'héritière du « lot 4 — Le cycle de vie : relancer, accepter,
refuser, expirer, refaire » (LU `docs/PLAN-DEVIS.md:2244-2300`), écrit en
octobre avant tout le code (lecture 1 §1.2 et §3).

| lot 4 | dans 2c-5 |
|---|---|
| statut étendu sur `devis` + liste blanche du verrou (L1, L2) | **non** : T1 |
| `signe_le` et ses bornes (L3) | repris sous le nom `accord_le` (T5, T6), seulement pour « Accepté » |
| `acceptation_recue_le` posée par la base (L4) | `note_le` (T5) — la date de la NOTE |
| `mention_accord` (L5) | **non** : la page imprime déjà « Bon pour accord sur le devis n° … » (2c-2) |
| `refuse_le` (L6) | `note_le` suffit |
| `remplace_id`, `version` (L7) | `remplace_id` + deux copies (T23) ; pas de « version » (T24) |
| l'acompte en % ou en € (L8) | **fait** au lot 2a |
| `devis-delais.js` : J+14, J+7, caducité (L9) | caducité oui (T7, dans la base) ; J+14 et J+7 **non** (T28) |
| refuser d'accepter un devis caduc (L10) | Q3 (la recommandée PERMET, avec une confirmation) |
| pastilles « À relancer / En cours / Classés » (L11) | remplacées par les cases du 09/11 (Q1) |
| aucune acceptation tacite ni partielle ; « jamais signé électroniquement » (L12-L14) | **tenus** (T8, T9, §6.3) |
| « À relancer » (L15) | T18 |
| « supprimer un devis remis est refusé » (L21) | **contredit** par Q2 du 10/12 ; pour un devis accepté : Q4 |
| la purge à un an, l'archive, le téléchargement à la suppression du compte (10.3) | Q6 |

---

## 2. Les questions au propriétaire, et ce que CHAQUE réponse change

Sept questions ; le texte qu'il lira est dans `docs/travail-2c-5/7-questions.md`
(sans jargon). Ici : ce que chaque réponse change dans le travail. Le reste du
cahier décrit la réponse recommandée ; chaque endroit qu'une autre réponse
changerait porte `[Qn]`. Elles se répondent toutes AVANT 2c-5a, sauf Q5, qui
peut attendre la fin de 2c-5b.

### Q1 — Les cases de « Mes devis »

Le 09/11, il a nommé quatre cases ; deux cas n'en ont pas : un devis resté sans
réponse dont la validité est finie, et l'ancienne version d'un devis dont une
version plus récente est validée, une fois la validité de l'ancienne finie.

| réponse | ce qu'elle change |
|---|---|
| **A. Six cases, avec « Sans suite » (Recommandé)** | la valeur `sans_suite` de `zone_de` (lignes 5 et 6 de la règle, §4.4) ; une grille de deux rangées de trois (Brouillons · En attente · À modifier / Acceptés · Refusés · Sans suite) ; « En attente » ne garde que ce qui court encore, donc ce qu'il faut relancer ; la mention de chaque carte de « Sans suite » dit pourquoi (« Validité finie le … », « Une version plus récente existe ») |
| B. Cinq cases, sans « Sans suite » | la ligne 6 rend `en_attente` et la ligne 5 garde `a_modifier` ; un devis à la validité finie reste dans « En attente », APRÈS ceux qui courent, avec « Validité finie le … » ; la grille a trois puis deux cases ; un texte de moins (`videSansSuite`), un de plus (`partielsAttente` dit « les plus anciens » pour les devis finis) ; la règle de la future purge devra lire la fin de validité au lieu de la case |

La réponse C de la v1 (les trois cases d'octobre) est retirée : elle
redemandait ce qu'il a décidé le 09/11.

### Q2 — Ce que l'artisan note quand son client accepte

| réponse | ce qu'elle change |
|---|---|
| **A. Le jour où l'accord lui est arrivé et de quelle façon ; la copie de l'accord reste dans sa messagerie (Recommandé)** | `accord_le` et `accord_moyen` (`message`, `papier`, `oral`, `autre`) ; leurs bornes (OP035 `avant`, `futur`) ; la mention « accord du … » ; Q3 a un objet ; la CGU dit « et le jour où vous avez eu son accord » |
| B. La même chose, et il joint dans Opus la copie de l'accord (un PDF, une photo) | en plus : une colonne `accord_chemin` ; une règle d'envoi de l'espace privé `devis` pour `<entreprise>/<devis>-accord.<pdf|jpg|png>` (l'espace n'accepte aujourd'hui que le PDF d'un devis validé, LU section 56), donc ses types ouverts aux images ; le ménage de la fonction `compte` (elle vide déjà l'espace `devis`, à éprouver) ; une ligne de l'export ; la suppression du fichier avec le devis ; une sous-étape de plus dans les essais et le banc ; du poids. Ce cahier ne le détaille pas : il faudrait un cahier de plus |
| C. Seulement « Accepté », sans jour ni façon | ni `accord_le` ni `accord_moyen` : la contrainte de l'accord disparaît, OP035 n'a plus que `non_valide` et `non_range` ; **Q3 tombe** (rien à juger) ; la mention dit « Noté accepté le … » (la date de la NOTE) ; la CGU perd « et le jour où vous avez eu son accord » ; la future purge ne saura pas quand le contrat s'est formé |

### Q3 — Un accord arrivé APRÈS la fin de validité (si Q2 = A ou B)

L'exemple : un devis valable jusqu'au 09/01 ; le client répond « d'accord » le 15/01.
Le droit (LU C. civ. 1113, 1117, 1118 al. 3, 1121, DROIT-1) : l'offre est
tombée le 09/01 ; la réponse du client vaut très probablement une offre
NOUVELLE de sa part, aux conditions du devis ; le contrat se forme si
l'artisan l'accepte à son tour (un message, ou des travaux commencés), sur
les termes de ce devis-là. Opus ne peut pas savoir quand l'accord est arrivé :
il croit ce que l'artisan déclare.

| réponse | ce qu'elle change |
|---|---|
| **A. Opus le note, après une confirmation qui dit ce que cela change, et la mention le garde (Recommandé)** | aucune borne `caduc` ; quand `accord_le` dépasse la fin, l'écran montre le texte `tardif` avant d'enregistrer (« … la réponse de votre client peut valoir une nouvelle proposition de sa part… Le contrat ne se forme que si vous l’acceptez à votre tour : dites-le-lui par écrit. Le noter accepté ? ») ; la base rend `accord_tardif` (calculé, jamais rangé) et la fiche dit « …, après la fin de validité (le …) » ; le devis va dans « Acceptés » ; au juriste, J-C15 (quelle date pour ce contrat ? quelle forme pour l'acceptation de l'artisan ?) |
| B. Opus refuse de le noter « accepté », et propose une nouvelle version | la borne `caduc` d'OP035, **seulement avec 2c-5b** (avant elle, le refus renverrait l'artisan retaper tout le devis, ECRAN-12) ; la phrase `op035_caduc` et un bouton « Faire une nouvelle version » à côté ; la borne prorogée au premier jour ouvrable quand le dernier jour tombe un samedi, un dimanche ou un jour férié (la lecture la plus tardive, faute de réponse à J-C2) — donc une fonction des jours fériés (fixes, et lundi de Pâques, Ascension, lundi de Pentecôte calculés), son essai et sa parité ; un accord tardif réellement accepté par l'artisan reste sans case juste (« Sans suite ») : la future purge l'effacerait — le défaut que DROIT-1 a mesuré, que cette réponse accepte en le sachant |

### Q4 — Supprimer un devis noté accepté

Le 10/12, il a permis de supprimer un devis validé ; « accepté » n'existait pas.

| réponse | ce qu'elle change |
|---|---|
| **A. Permis, avec une confirmation plus forte (Recommandé)** | un texte (`suppressionAccepte`, §5.6), qui remplace celui de l'offre (T32) ; rien dans la base |
| B. Interdit tant qu'il est noté accepté | un déclencheur `before delete` sur `devis` qui refuse (OP037, un code de plus) la suppression d'un devis dont la réponse est `accepte`, SAUF pendant la cascade du compte (la ligne `users` déjà absente : le discriminant de la section 31) ; à éprouver contre la suppression du compte, d'un brouillon, d'un devis refusé ; l'écran retire « Supprimer ce devis » et dit qu'il faut d'abord retirer la note ; la confirmation de suppression du compte le dit aussi ; une ligne de plus dans les contrôles fermés (12 ter, `FERMEE`) |
| C. Comme aujourd'hui | la confirmation de 2c-3b-4a sans rien de plus ; le texte `suppressionAccepte` n'existe pas |

### Q5 — Ce que dit la page de la nouvelle version (2c-5c)

| réponse | ce qu'elle change |
|---|---|
| **A. « Ce devis fait suite au devis n° … du … » (Recommandé)** | 2c-5c existe : l'instantané en version 4 (deux chemins), la composition en version 6, une phrase d'Opus dans `OPUS` (`src/data/mentions-devis.js`), une migration (le triplet), deux commits, un exemple d'Opus Dev ; la phrase INFORME sans retirer l'ancienne offre ; la confirmation de « Faire une nouvelle version » dit « … la page de la nouvelle version dira qu’elle fait suite à celui-ci » |
| B. Rien sur la page | 2c-5c n'existe pas ; aucune page ne change ; la fiche et « Mes devis » seuls le disent, et la confirmation dit « dites à votre client à quel devis vous répondez » |
| C. « Ce devis remplace le devis n° … du … » dans certains cas, « fait suite » sinon | « remplace » retire l'ancienne offre (1116 al. 1 et 2 ; l'al. 3 dit la responsabilité de l'artisan ; DROIT-2) ; « sûr » n'est pas établi : qu'un refus ou « à modifier » mette fin à l'offre attend J-C11 et J-C19 : il ne s'imprimerait que si, le jour de la validation de la nouvelle version, l'ancienne est notée « refusé » ou « à modifier », ou que sa validité est finie ; l'instantané garde en plus la réponse et la fin de l'ancienne À CE JOUR-LÀ (quatre chemins au lieu de deux), et `valider_devis` les fige ; trois phrases au juriste (J-C5, J-C11 : un refus met-il fin à l'offre ?, J-C19 : « à modifier » met-il fin à l'offre ?) |

### Q6 — La suppression automatique au bout d'un an des devis jamais acceptés

Sa décision du 17/10 tient ; la question est QUAND la construire.

| réponse | ce qu'elle change |
|---|---|
| **A. Plus tard, dans l'étape de l'écran de ré-acceptation des conditions, avant le premier vrai devis (Recommandé)** | rien en 2c-5 ; §3.5 dit ce qu'elle demandera, dont la trace d'un accord passé (`accepte_une_fois_le`), qui naîtra avec elle et existera donc dès le premier vrai devis (DROIT-12) ; les textes ne disent aucune durée |
| B. Maintenant, une sous-étape 2c-5d | dès 2c-5a, la colonne `accepte_une_fois_le` (posée par la base au premier « Accepté », jamais effacée) ; puis 2c-5d : une fonction de sélection, une fonction Edge `purge`, `pg_cron` et `pg_net` installés par une migration, un secret dans Vault posé par lui, la notification avant l'effacement, les textes de « Combien de temps » et de la CGU, la règle des durées de `verifier-legal` réécrite, et un écran de ré-acceptation (CEPD 07/2020 §40 et §110 : la seule publication ne suffit pas, DROIT-16) — donc, en fait, l'étape de ré-acceptation avancée dans 2c-5 |

### Q7 — Le poids de l'application publiée

Il reste 26 091 octets sous l'alarme (8 227 733) ; 2c-5 en coûtera
probablement de 40 000 à 70 000 (§11). Ce n'est pas une limite d'Apple.

| réponse | ce qu'elle change |
|---|---|
| **A. Relever l'alarme de 100 000 octets, à 8 327 733 (Recommandé)** | trois lignes, dans le même commit, en le disant : `scripts/lire-exports.mjs:163`, `scripts/verifier-atelier.mjs:244` (la déclaration attendue) et `:394` (le faux paquet à plafond + 1) ; la règle « sous 15 000 octets, on prévient AVANT » ne change pas |
| B. D'abord un lot à part qui sort la démonstration de la version publiée | un lot avant 2c-5a (environ 100 000 octets gagnés, MESURÉ le 11/12, à remesurer) ; un gros remaniement d'`api.js` ; et une décision de produit (Opus publié sans `.env` n'aurait plus de démonstration) |
| C. Réduire 2c-5 | moins d'écran : par exemple sans le calendrier (seulement « Aujourd’hui » et « Hier ») et sans la case « Sans suite » ; chaque retrait se redécide alors (Q1, Q2) |

### À part : deux phrases à approuver mot pour mot, et le juriste

La phrase de la CGU « Vos devis » pour 2c-5a (§6.2), avant le commit des
textes de 2c-5a ; celle de 2c-5b, avant le commit des textes de 2c-5b. Et ce
qui va au juriste (§6.5) : rien ne bloque un devis d'essai.

---

## 3. Le périmètre et le découpage

### 3.1 Dedans, dehors

| | dans 2c-5 ? | où, ou pourquoi pas |
|---|---|---|
| noter « Accepté / Refusé / Modifications demandées », réversible | oui | 2c-5a |
| la fin de validité calculée par la base, et montrée | oui | 2c-5a |
| « Mes devis » en cases, avec leurs nombres, coupées par case | oui | 2c-5a |
| la bande des documents à ranger | oui | 2c-5a |
| « à relancer » | oui, comme l'ordre de « En attente » (T18) | 2c-5a |
| « Faire une nouvelle version », reliée | oui | 2c-5b |
| refuser un accord tardif | si Q3 = B | 2c-5b |
| la page de la nouvelle version | si Q5 = A ou C | 2c-5c |
| la purge à un an | si Q6 = B | 2c-5d ; sinon l'étape de ré-acceptation (§3.5) |
| la copie de l'accord rangée dans Opus | si Q2 = B | 2c-5a, avec un cahier de plus |
| la date de fin de rétractation et du paiement | non | T28 (J-V1) |
| la signature du client dans Opus | non | lot à part (09/11) |
| la facture, le chantier, le tableau de bord | non | modules 3, §12, 4 |
| l'agent qui relance, toute notification au client | non | T18 |
| « rétracté », les options choisies, l'avenant | non | §13 |
| l'écran de ré-acceptation des conditions | non | petite étape à part (Q3 du 10/12) |
| le téléchargement des devis à la suppression du compte | non (un texte seulement, §6.1) | avec la purge (§3.5) |
| la phrase fausse d'OP017 quand les vingt devis sont validés | non | un défaut existant, `docs/A-FAIRE.md` (BASE-9) |

### 3.2 2c-5a — la réponse du client, la fin de validité, « Mes devis » en cases

**But.** Qu'un artisan classe ses devis validés, voie lesquels relancer, et
que la base tienne chaque règle (T1 à T20, T28 à T33, T35 à T40).

**La migration A** (une seule) — une section 57, nouvelle, rangée avant
l'export et le balayage de la section 43 :

1. les fonctions PURES : `fin_de_validite`, `borne_de_l_accord`, `zone_de`,
   `rangement_de` (§4.4) ;
2. la table `devis_suites`, sa RLS, ses droits, son déclencheur (§4.1 à §4.3) ;
3. `rangement_du_devis` (la fiche) ;
4. `mes_devis_en_liste`, DÉMÉNAGÉE de 56.4 et recréée sous la même signature
   (§4.5) ;
5. `mes_donnees()` avec une clé de plus (§4.9) ; [si Q6 = B] la colonne
   `accepte_une_fois_le` ;
6. le balayage de la section 43 rejoué.

Aucun ordre qui commence par `drop`, `delete` ou `truncate` ; aucune ligne
réécrite ; aucun corps qui commence une ligne par `delete` (le connecteur lit
le TEXTE).

**L'écran** : `src/lib/reponse-devis.js` (textes et mises en forme) ; le
miroir dans `src/data/devis-demo.js` ; « Mes devis » en grille
(`src/screens/DevisScreen.js`) ; la fiche (`src/screens/FicheDevisValide.js` :
un import, l'ordre des boutons — 4b.19 et 4b.17 recopiés, T20) et son bloc
`src/components/ReponseDuDevis.js` ; le mode plein écran de la réponse ;
`src/components/Calendrier.js` (`maximum`) ; `src/lib/api.js`
(`noterLaReponse`, `changerLaReponse`, `retirerLaReponse`, `unDevisValide`
étendu, la liste et ses jumeaux) ; `src/OpusApp.js` (la case choisie, les
rappels) ; `src/lib/erreurs.js` (OP035) ; `src/lib/devis.js` (la confirmation
de suppression, `rangerDansMesDevis`) ; `src/screens/ProfilOwnScreen.js`
(l'étiquette, ECRAN-27).

**Les textes légaux** (§6), la phrase de la CGU approuvée, `VERSION`. **Les
contrôles** (§7), le banc (§8), la relecture unique, l'essai sur la vraie base
(§9.1), l'iPhone (§10.1).

### 3.3 2c-5b — « Faire une nouvelle version »

**But.** Qu'un devis validé, non accepté, se décline en une nouvelle version
reliée, sans jamais toucher l'ancien (T21 à T27, T34).

**La migration B** :

1. dans la section 49, EN PLACE (49.4 nonies) : `remplace_id`,
   `remplace_numero`, `remplace_jour`, leur contrainte, leur index unique
   partiel ; `remplace_id` dans le droit `insert` de 49.7, et lui seul ;
2. le déclencheur À PART `tient_la_version_du_devis` (§4.6) ;
3. `refaire_devis` ;
4. `rangement_du_devis` et `mes_devis_en_liste` recréées (la version plus
   récente lue par une jointure) ;
5. [si Q3 = B] la borne `caduc` et la fonction des jours ouvrables,
   `tient_la_suite_du_devis` recréé ;
6. le balayage de la section 43.

**`tient_le_devis` ne change pas**, ni la phrase d'OP017 (BASE-9) : aucune
barre oblique inverse dans la migration B, donc aucun piège du transport
(DÉDUIT ; à vérifier sur le texte construit, et la garde md5 se calcule de
toute façon sur le texte REÇU).

**L'écran** : « Faire une nouvelle version » sur la fiche, sa confirmation,
son attente ; « Ouvrir la nouvelle version » ; la saisie de la nouvelle
version (sa ligne d'en-tête, et les trois phrases de ce qui n'est pas
recopié) ; la fiche de l'ancienne (« Nouvelle version en préparation »,
« Une version plus récente existe ») ; « Mes devis » (une mention) ; OP036 ;
la démonstration. **Les textes légaux** : « Ce que nous collectons » (le
numéro et la date du devis auquel une nouvelle version fait suite) et la
phrase de 2c-5b dans la CGU, donc `VERSION` monte une fois de plus.

**Les contrôles** (§7), le banc (§8), la relecture unique, l'essai sur la
vraie base (§9.2), l'iPhone (§10.2).

### 3.4 2c-5c — la page de la nouvelle version (si Q5 = A ou C)

**But.** Que la page d'une nouvelle version imprime « Ce devis fait suite au
devis n° DEV-2026-0003 du 12/12/2026. » sous son numéro, et que rien d'autre
ne change sur aucune page.

**En DEUX commits** (CONTROLES-9), après UNE migration C :

- **la migration C** : `instantane_du_devis` en version 4 (deux chemins de
  plus dans l'objet `devis`) ; `rendus_acceptes()` gagne `{4, 5, 6}` (le triplet qu'enverrait une
  application arrêtée entre les commits C1 et C2 ; si C1 et C2 partent
  ensemble, aucune application publiée ne l'enverra, et le message de la
  migration le dit : CONTROLES-9 demandait de le décider et de le dire) et
  `{4, 6, 6}` ; `{3, 5, 6}` reste, mais ne sert plus à rien (BASE-20 : après
  la migration, la base rend la version 4, et l'ancienne application refuse
  l'aperçu par `version_base`) ; le retirer serait une décision à part ;
- **commit C1** : l'application lit la version 4, la composition reste 5 :
  B.15 prouve, par un script, qu'aucun document ne change ;
- **commit C2** : la composition passe à 6 (la phrase) ; le gabarit reste 6
  si la ligne réutilise une classe existante, sinon 7 et `CODES_DU_GABARIT`
  gagne son entrée, et le triplet devient `{4, 6, 7}`.

**Les deux règles de livraison de 2c-3b** : la migration part AVANT le
`git pull` ; le nombre de devis « à ranger » de la vraie base est compté
avant (0 le 27/12 : aucun bloc figé), et le message du commit le dit.
**Entre la migration et le `git pull`, l'ancienne application refuse
l'aperçu de tous les devis** (`version_base`, 2c-3a) : le `git pull` suit
aussitôt. [si Q5 = B] 2c-5c n'existe pas. [si Q5 = C] quatre chemins au lieu
de deux, et la composition choisit la phrase.

**Les contrôles** (§7.7), le banc (S39, S40), la relecture unique, l'essai sur
la vraie base (§9.3), l'iPhone (§10.3).

### 3.5 La purge à un an — reportée (si Q6 = A), et ce qu'elle demandera

**Pourquoi la reporter :**

- **rien à purger** : 0 devis validé sur la vraie base (MESURÉ le 27/12) ; le
  premier vrai devis ne peut pas exister avant J-V1 et l'écran de
  ré-acceptation ;
- **rien ne s'exécute tout seul** : `pg_cron` et `pg_net` ne sont pas
  installés (MESURÉ le 27/12) ;
- **la base refuse d'effacer un fichier par SQL** (`storage.protect_delete`,
  « Use the Storage API instead ») ; il a une porte,
  `storage.allow_delete_query`, **qu'il ne faut pas prendre** : elle effacerait
  la ligne de `storage.objects` sans effacer le fichier, qui resterait,
  orphelin et facturé (MESURÉ par la critique, BASE-19). La purge passera
  donc par une fonction Edge, avec l'API du stockage ;
- **c'est le geste le plus large du projet** : effacer, sans personne, des
  PDF et des devis ;
- **la règle doit être écrite et acceptée** : Opus est sous-traitant
  (RGPD 28.3.a) ; la durée est un moyen essentiel, que la seule publication
  d'une modification ne suffit pas à imposer (CEPD 07/2020 §40 et §110, LU par
  DROIT-16) : il faut l'écran de ré-acceptation, ou une notification
  approuvée ;
- **le danger** : un devis accepté que l'artisan n'a pas noté, ou un
  « accepté » changé par erreur, serait effacé.

**Ce qu'elle demandera, le jour venu** :

1. **la trace d'un accord passé** : `accepte_une_fois_le`, posée par la base
   au premier « Accepté », jamais effacée par un changement de réponse
   (DROIT-12) — elle naît AVANT la purge, et la purge ne se construit pas sans
   elle ; et peut-être une réponse « rétracté » (J-C12) ;
2. **les devis payants** : un devis dont le prix (`cout_devis_centimes > 0`,
   2b-4) a été payé est un contrat à lui seul (DÉDUIT, DROIT-16) : la purge
   doit le savoir (J-C7) ;
3. les décisions : le point de départ de l'année (recommandé : la fin de
   validité) ; les brouillons concernés ou non ; prévenir un mois avant, par
   une notification qui nomme le devis ;
4. une fonction de sélection exécutable par le seul rôle de service ; une
   fonction Edge qui retire le PDF par l'API du stockage, PUIS le devis, et dit
   ce qu'elle n'a pas pu faire (« Ménage incomplet ») ; `pg_cron` et `pg_net`
   installés par une migration (une décision) ; le secret dans Vault ;
5. les textes : « Combien de temps », la CGU, « Les clients que vous
   enregistrez », `CE_QUI_RESTE_D_UN_CLIENT` — en disant « plusieurs
   années », jamais « dix ans » (D. 213-2 compte dix ans après l'exécution
   quand elle n'est pas immédiate, LU par DROIT-16 ; et la règle des durées
   de `verifier-legal` le refuse) ; la règle « aucune durée près de « devis » »
   réécrite EN LE DISANT (la seule durée permise : celle que la purge tient) ;
6. le téléchargement proposé à la suppression du compte (RGPD 28.3.g) ;
7. au juriste : J-C7, J-C8, J-C9.

### 3.6 L'ordre de livraison, et les commits

Pour chaque sous-étape, dans cet ordre (**chaque étape finie est commitée ET
poussée aussitôt**, la règle posée après la perte du 16/12, avec « NE PAS
FAIRE git pull AVANT LA MIGRATION 2c-5x » dans le titre tant que la migration
n'est pas appliquée) :

1. la base dans `schema.sql`, son essai, `npm run essais-sql` ;
2. les fonctions pures, le miroir et leurs vérifications ;
3. l'API et la démonstration (les jumeaux), la parité régénérée par la vraie
   fonction ;
4. l'écran ;
5. les textes légaux et `VERSION` (après l'accord du propriétaire sur la
   phrase de la CGU) ;
6. les contrôles restants ; la vérification d'ensemble (les 60 contrôles, le
   linter, les quatre exports et `lire-exports`, le poids, `mesure-devis` en
   passage complet, `npm run essais-sql -- --comme-github`) ;
7. le banc des sabotages (§8), puis la relecture unique (quatre angles, un
   contradicteur par constat) et ses corrections ;
8. la migration sur la vraie base (§4.12) ;
9. l'essai sur la vraie base (§9) et le relevé de fin, contrôlé par un second
   agent contre son journal ;
10. le `git pull` du propriétaire, puis l'essai sur son iPhone (§10) ;
11. la documentation de fin (CLAUDE.md, `docs/A-FAIRE.md`,
    `docs/PLAN-DEVIS.md` 10.36).

**Aucun module natif, aucun paquet nouveau, aucune reconstruction** (DÉDUIT :
la grille, le mode plein écran et le calendrier réutilisent des composants
existants). Sur le PC : `git pull`, puis `npx expo start -c`.

---

## 4. La base

### 4.1 La réponse du client : la table `devis_suites` (2c-5a)

Une section nouvelle, **57**, rangée avant l'export (`mes_donnees()` reste la
dernière fonction du fichier) et avant le balayage de la section 43. Elle
commence par les fonctions PURES (§4.4), puis la table, puis
`rangement_du_devis`, puis `mes_devis_en_liste` (§4.5) : une fonction en
langage `sql` est contrôlée à sa création, elle vient donc après ce qu'elle
appelle (BASE-3).

| colonne | type | qui la pose | pourquoi |
|---|---|---|---|
| `devis_id` | `uuid`, clé primaire | l'artisan (le devis qu'il classe) | une réponse au plus par devis (T1) |
| `pro_id` | `uuid not null` | l'artisan ; la clé étrangère composée la rend juste | la RLS et la cascade |
| `suite` | `text not null` | l'artisan | `accepte`, `refuse`, `a_modifier` (T2) |
| `accord_le` | `date` | l'artisan, pour `accepte` seulement ; VIDÉE par la base sinon | le jour où l'accord lui est arrivé (T5) ; bornée par le déclencheur (T6) [Q2 = C : absente] |
| `accord_moyen` | `text` | l'artisan, pour `accepte` seulement ; VIDÉE sinon | `message`, `papier`, `oral`, `autre` [Q2 = C : absente] |
| `note_le` | `timestamptz not null` | **la base** (`clock_timestamp()`, à CHAQUE écriture) | le moment de la note (T5), et la valeur qui conditionne une écriture tardive (T12) |
| [Q6 = B] `accepte_une_fois_le` | `timestamptz` | **la base**, au premier `accepte` ; jamais effacée par un changement | la trace d'un accord passé, que lira la purge (DROIT-12) |

- **La clé étrangère** : `(devis_id, pro_id)` vers `public.devis (id,
  pro_id)` `on delete cascade` (l'index `idx_devis_id_pro`) ; la réponse part
  avec le devis (Q2 du 10/12) et avec le compte.
- **Les contraintes, toutes en `_check`** (sinon `src/lib/erreurs.js`, qui
  reconnaît une contrainte à son suffixe, rendrait un message anonyme) :
  - `devis_suite_check` : `suite in ('accepte', 'refuse', 'a_modifier')` ;
  - `devis_suite_accord_check` — **écrite en entier** (BASE-6 ; celle de la v1
    laissait passer deux lignes fausses, MESURÉ par la critique et par la v2) :

    ```sql
    check ((suite = 'accepte' and accord_le is not null and accord_moyen is not null)
        or (suite <> 'accepte' and accord_le is null and accord_moyen is null))
    ```

    Le déclencheur VIDE `accord_le` et `accord_moyen` hors `accepte` (passer
    d'« Accepté » à « Refusé » ne laisse pas une date d'accord derrière lui) :
    la contrainte est donc la seconde garde, contre l'éditeur SQL.
    MESURÉ par la v2 : elle refuse les trois lignes fausses, garde les deux
    justes ;
  - `devis_suite_moyen_check` : `accord_moyen is null or accord_moyen in
    ('message', 'papier', 'oral', 'autre')` (« D’une autre façon » : un
    acompte versé, des travaux laissés commencer, C. civ. 1113 al. 2,
    DROIT-8).
- **[Q2 = B]** une colonne `accord_chemin` de plus, et ce que dit §2 (Q2).

### 4.2 Les états, et les transitions (une liste fermée, dans les deux sens)

L'état d'un devis VALIDÉ, vu par 2c-5, est fait de trois choses
indépendantes : la **réponse notée** (aucune, `accepte`, `refuse`,
`a_modifier`) ; la **validité** (en cours ou finie, CALCULÉE) ; en 2c-5b,
**une version plus récente** (en préparation ou validée, CALCULÉ).
`devis.statut` ne bouge jamais (T1).

| de | vers | qui | permis ? | garde de la base |
|---|---|---|---|---|
| aucune | `accepte` | l'artisan | oui, si le document a été rangé | OP035 `non_valide`, `non_range`, `avant`, `futur` [Q3 = B : `caduc`] |
| aucune | `refuse`, `a_modifier` | l'artisan | oui, si le document a été rangé | OP035 `non_valide`, `non_range` |
| `accepte` | `refuse`, `a_modifier` | l'artisan | **oui** (T3), après une confirmation (`changerAccepte`) | aucune de plus ; la base vide la date et la façon |
| `refuse`, `a_modifier` | `accepte` | l'artisan | oui | comme « aucune → `accepte` » (DROIT-1, point 4 : les deux cas pareils) |
| `refuse` ↔ `a_modifier` | | l'artisan | oui | aucune |
| `accepte` | `accepte` (autre jour, autre façon) | l'artisan | oui | les bornes de `accord_le` |
| toute réponse | aucune (« Retirer la réponse notée ») | l'artisan | **oui** (T3), après une confirmation qui nomme la case réelle | aucune |
| validité en cours | finie | le temps | calculé ; **jamais l'inverse**, jamais une réponse posée par le temps (T8) | — |
| validité finie, aucune réponse | `accepte`, avec un accord tardif | l'artisan | [Q3 = A] oui, après la confirmation `tardif` ; [Q3 = B] non | [Q3 = B] OP035 `caduc` |
| (2c-5b) | « une version plus récente existe » | Opus | calculé, jamais écrit ; ne change ni la réponse ni le devis | — |
| `accepte` | « Faire une nouvelle version » | l'artisan | **non** (T25) | OP036 `accepte` |
| une nouvelle version existe, l'ancienne passe à `accepte` | | l'artisan | oui (le client peut accepter l'offre qui court) | la nouvelle ne se valide plus : OP036 `ancien_accepte` |

**Ce qui ne revient jamais en arrière** : un devis validé ne redevient jamais
brouillon ; une validité finie ne redevient jamais en cours (elle ne dépend que
de dates figées) ; un numéro n'est jamais redonné. Une nouvelle version
supprimée (Q2 du 10/12) libère son ancienne : « Faire une nouvelle version »
y redevient possible.

### 4.3 Qui écrit : droits de colonne, RLS, et `tient_la_suite_du_devis()`

- **La RLS** : une politique `for all to authenticated`, `using` et `with
  check` `pro_id in (select public.mes_entreprises())` (la forme non corrélée
  du lot 1). **`for all`, c'est quatre portes** : ici les quatre sont voulues
  (lire, créer, changer, retirer SA réponse). Rien pour `anon`. L'essai relit
  `pg_policies.roles = {authenticated}` (S12, CONTROLES-11).
- **Les droits** : `revoke all … from anon` ; `revoke all … from
  authenticated`, puis `grant select, delete`, `grant insert (devis_id,
  pro_id, suite, accord_le, accord_moyen)`, `grant update (suite, accord_le,
  accord_moyen)`. `note_le` n'est dans aucun droit : un client qui l'envoie
  rend 42501 sur la requête ENTIÈRE. Ni `truncate`, ni `references`, ni
  `trigger`. La table naît sans MAINTAIN (M1d) : ses droits se relisent EN
  VALEUR ABSOLUE après la migration. **Jamais d'`upsert`** : on insère une
  fois, puis on modifie (le piège du lot T) ; `verifier-devis` l'interdit sur
  `devis_suites` comme sur les tables du devis (CONTROLES-4).
- **Le déclencheur** `tient_la_suite_du_devis()`, `before insert or update`,
  `security invoker`, `set search_path = public` — `now()` lu UNE fois :

  ```sql
  v_jour := (now() at time zone 'Europe/Paris')::date;
  if tg_op = 'UPDATE' then
    new.devis_id := old.devis_id;
    new.pro_id := old.pro_id;
  end if;
  select d.statut, d.remis_le, d.validite_jours, f.document_chemin
    into v_statut, v_remis, v_validite, v_chemin
    from public.devis d
    left join public.devis_figes f on f.devis_id = d.id
   where d.id = new.devis_id and d.pro_id = new.pro_id;
  -- absent (pas à l'appelant, ou inventé) ou pas « remis » : OP035 non_valide
  -- aucun document rangé (v_chemin vide) : OP035 non_range
  if new.suite is distinct from 'accepte' then
    new.accord_le := null;
    new.accord_moyen := null;
  else
    v_borne := public.borne_de_l_accord(
                 (v_remis at time zone 'Europe/Paris')::date, v_validite,
                 new.accord_le, v_jour);
    -- v_borne non vide : OP035 avec ce détail (avant, futur ; [Q3 = B] caduc)
  end if;
  new.note_le := clock_timestamp();
  -- [Q6 = B] : new.accepte_une_fois_le := coalesce(old.accepte_une_fois_le, ...)
  ```

  Le déclencheur relit `devis` et `devis_figes` sous la RLS de l'appelant :
  la réponse du devis d'un autre n'a rien à relire, donc OP035 `non_valide`,
  la même réponse que pour un devis inventé (aucun oracle ; MESURÉ par la
  critique). Un déclencheur `before` passe avant la vérification de la clé
  étrangère : c'est pourquoi S14 n'est vu que par le catalogue (§8).
- **Aucune fonction `security definer`** (T11).
- **Une écriture tardive** (T12) : changer = `update … where devis_id = $1
  and note_le = $2`, retirer = `delete … where devis_id = $1 and note_le =
  $2`, `$2` étant la CHAÎNE reçue de la base, intacte (avec ses
  microsecondes : `new Date()` les perd, MESURÉ par la critique). L'API
  demande `.select()`, jamais `.single()` sur une écriture conditionnée :
  0 ligne se lit « modifiée entre-temps », pas comme une erreur ; l'écran le
  dit (`entreTemps`) et relit. Une création alors qu'une réponse existe déjà
  rend 23505 : l'écran relit. **Un ajout tardif** (une note restée en route
  qui arrive après un retrait) recrée la réponse : non couvert, dit, joué par
  l'essai (T12).

### 4.4 La fin de validité, et la règle de la case — des fonctions PURES

Toutes `immutable`, `set search_path = public`, en langage `sql`, sans aucune
lecture de table ; le jour est un PARAMÈTRE (BASE-5). Elles portent `set
search_path` comme toute fonction du projet (le conseiller de sécurité de
Supabase signale une fonction sans `search_path` fixé — connu de sa
documentation, non relu ici) : PostgreSQL ne les déplie plus, et la règle de
la case coûte **58 ms sur 20 000 lignes** au lieu de 4 à 9 (MESURÉ par la v2,
`m3.log`) — un coût faible, assumé (CONTROLES-6, en partie).

**`fin_de_validite(p_remis timestamptz, p_jours integer) returns date`** :

```sql
select (p_remis at time zone 'Europe/Paris')::date + p_jours
```

Une addition de `date` : aucun changement d'heure ne s'y glisse ; le seul
piège est le jour de départ (un devis validé le 31/12 à 23 h 30 UTC l'est le
01/01 à Paris). `timezone(text, timestamptz)` est déclarée immuable (MESURÉ).
MESURÉ par la v2 sur quatre paires : 31/12/2025 23 h 30 UTC + 30 →
31/01/2026 ; 10/12/2026 10 h UTC + 30 → 09/01/2027 ; 25/10/2026 0 h 30 UTC + 5
→ 30/10/2026 ; 28/03/2026 23 h 30 UTC + 1 → 30/03/2026. Vide si l'un des deux
est vide (un devis validé a toujours sa validité : le motif `devis_validite`
bloque la validation ; l'essai force le cas vide par l'éditeur SQL dans un
`begin … rollback`, et rien ne lève). **Une seule écriture** : la liste,
`rangement_du_devis` et le déclencheur l'appellent ; le téléphone lit la fin
que la base rend ; seul le miroir de la démonstration la recalcule, prouvé
égal par la parité.

**`borne_de_l_accord(p_jour_du_devis date, p_validite integer, p_accord
date, p_jour date) returns text`** : `'avant'` si `p_accord <
p_jour_du_devis` ; `'futur'` si `p_accord > p_jour` ; [Q3 = B] `'caduc'` si
`p_accord` dépasse le premier jour ouvrable qui suit ou égale `p_jour_du_devis
+ p_validite` ; sinon vide. [Q3 = A] l'accord tardif n'est pas une borne : il
est rendu par `rangement_de` (`accord_tardif`, quand `p_accord > fin`).

**`zone_de(p_statut text, p_a_ranger boolean, p_suite text, p_fin date,
p_jour date, p_plus_recente boolean) returns text`** — la règle de la case,
UNE fois :

```sql
select case
  when p_statut = 'brouillon'        then 'brouillon'
  when p_a_ranger is true            then 'a_ranger'
  when p_suite = 'accepte'           then 'accepte'
  when p_suite = 'refuse'            then 'refuse'
  when p_suite = 'a_modifier'        then
       case when p_fin < p_jour and p_plus_recente is true
            then 'sans_suite' else 'a_modifier' end
  when p_fin < p_jour                then 'sans_suite'   -- [Q1 = B] 'en_attente'
  else 'en_attente'
end
```

| ordre | condition | case | pourquoi |
|---|---|---|---|
| 1 | brouillon | `brouillon` | |
| 2 | validé, document à ranger | `a_ranger` (la bande, hors des six cases) | T38, BASE-11 |
| 3 | réponse `accepte` | `accepte` | la réponse notée passe avant ce que calcule Opus : c'est son classement |
| 4 | réponse `refuse` | `refuse` | |
| 5 | réponse `a_modifier` | `sans_suite` si la validité est finie ET une version plus récente est validée ; sinon `a_modifier` | tant que l'artisan n'a pas répondu à la demande de modifications, il a quelque chose à faire |
| 6 | aucune réponse, validité finie | `sans_suite` [Q1 = B : `en_attente`, après ceux qui courent] | le silence ne vaut ni oui ni non (T8) |
| 7 | sinon | `en_attente` | une version plus récente validée N'Y CHANGE RIEN tant que l'ancienne court (T27, DROIT-3) |

La ligne « une nouvelle version validée le remplace → Sans suite » de la v1
disparaît (DROIT-3). En 2c-5a, `p_plus_recente` vaut toujours faux (la colonne
`remplace_id` n'existe pas encore) : `zone_de` est écrite UNE fois, avec son
paramètre, et ne change pas en 2c-5b.

**`rangement_de(…) returns jsonb`**, pure : construit l'objet rendu à
l'écran, pour la liste ET la fiche (une seule forme) :

```json
{ "zone": "en_attente", "jour": "2026-12-28", "jour_du_devis": "2026-12-10",
  "fin_validite": "2027-01-09", "zone_sans_reponse": "en_attente",
  "suite": null,
  "version_plus_recente": null,
  "fait_suite_a": null }
```

- `jour` : le jour de Paris que la base a utilisé (la parité juge le miroir
  à ce jour-là) ; `jour_du_devis` : celui de la validation ;
- `zone_sans_reponse` : la case où irait le devis si la réponse était
  retirée (`zone_de` avec `p_suite` vide) — c'est elle que nomme la
  confirmation de « Retirer » (ECRAN-4) ;
- `suite`, quand il y en a une : `{ "suite": "accepte", "accord_le":
  "2027-01-05", "accord_moyen": "message", "note_le":
  "2027-01-12T09:14:03.123456+00:00", "accord_tardif": false }` — `note_le`
  est une CHAÎNE, renvoyée telle quelle dans le filtre d'une écriture
  conditionnée ;
- (2c-5b) `version_plus_recente` : vide, ou `{ "id", "numero", "statut",
  "jour" }` de la version qui le suit (un brouillon « en préparation », ou un
  devis validé) ; `fait_suite_a` : vide, ou `{ "id", "numero", "jour",
  "existe" }` de l'ancienne (`existe` faux quand elle a été supprimée :
  « (supprimé d’Opus) »).

### 4.5 « Mes devis » : `mes_devis_en_liste` et `rangement_du_devis`

**`mes_devis_en_liste(p_limite integer default 201) returns table (devis
jsonb, etat text)`**, déménagée EN ENTIER de 56.4 dans la section 57 et
recréée par `create or replace` : même signature, même langage `sql`, mêmes
réglages, mêmes droits (retirée à `public` et `anon`, rendue à
`authenticated`), **mêmes valeurs d'`etat`** (`a_ranger`, `brouillon`,
`valide`, calculées exactement comme aujourd'hui, LU `schema.sql:20389-20398`).
Ce qui change, ensembliste (BASE-4, CONTROLES-7) :

1. une seule requête, des JOINTURES : `devis`, `devis_figes` (comme
   aujourd'hui), `devis_suites` (`left join`), et en 2c-5b la version plus
   récente (`left join public.devis v on v.remplace_id = d.id`, sous la RLS) ;
   `now()` lu UNE fois (`v_jour`, dans une expression commune) ;
2. pour chaque devis : `fin_de_validite(…)`, puis `zone_de(…)` ;
3. un rang PAR CASE (`row_number() over (partition by zone order by …)`) et
   le nombre de chaque case (`count(*) over (partition by zone)`), calculés
   AVANT la coupe ; l'ordre dans chaque case (T16) : `a_ranger` par
   `remis_le` décroissant ; `brouillon` par `modifie_le` décroissant ;
   `en_attente` par fin de validité CROISSANTE (ce qui finit bientôt d'abord,
   donc ce qu'il faut relancer) ; `a_modifier`, `accepte`, `refuse` par
   `note_le` décroissant ; `sans_suite` par fin décroissante ; puis `id` ;
4. **28 lignes au plus par case** (7 × 28 = 196, sous la borne de 201 de la
   signature, qui ne coupe donc plus rien) ; les cases dans l'ordre
   `a_ranger`, `brouillon`, `en_attente`, `a_modifier`, `accepte`, `refuse`,
   `sans_suite` ;
5. l'objet `devis` d'aujourd'hui (`to_jsonb(d)`), inchangé, plus deux clés :
   `rangement` (`rangement_de(…)`) et `totaux` (les sept cases, toujours
   toutes, avec leur nombre compté avant la coupe — un même objet dans chaque
   ligne).

**Le coût** : la critique a MESURÉ une coupe de 30 par case (161 lignes,
18 à 22 ms, 288 Ko) ; un rangement `plpgsql` appelé par ligne coûtait 5,0 à
5,6 s de plus à 20 000 devis — d'où la règle ensembliste. **À mesurer à la
construction** : 1 000, 5 000 et 20 000 devis sous la RLS, hors de l'oracle
(§4.11). Le test « à ranger » sur `storage.objects` existe déjà pour chaque
devis (aujourd'hui, le tri le demande pour tous) : 2c-5 n'en ajoute pas.

**La forme ENTIÈRE figée par `verifier-devis` (l. 6062) se recopie, en le
disant dans le message du commit.** **Pourquoi pas une fonction neuve** :
l'ancienne application l'appelle ; changer la forme de retour demanderait
`drop function`, que le connecteur refuse ; une clé inconnue est ignorée par
`rowToDevis` (LU `devis.js:1982`).

**`rangement_du_devis(p_devis uuid) returns jsonb`** (la fiche), `plpgsql`,
`stable`, `security invoker`, `set search_path = public` ; retirée à
`public` et `anon`, rendue à `authenticated`. Un devis absent ou d'un autre :
OP027 (la phrase d'`instantane_du_devis`). Elle lit les mêmes faits que la
liste, pour un devis, `now()` UNE fois, et rend `rangement_de(…)`. **Le test
« à ranger » y est écrit une seconde fois** (une fonction appelée par ligne le
rendrait plus lent) : `verifier-devis` exige les deux expressions IDENTIQUES
au caractère près, et l'essai compare, pour CHAQUE devis, la case de la liste
et celle de la fiche (CONTROLES-11). `api.unDevisValide` l'appelle (son NOM
ne change pas : 4b.19 (d) reste vert). **Mais `unDevisValide` ne sert pas
qu'à la fiche** : `relireLeBloc` (l'envoi, son corps figé, LU
`api.js:4366-4370`, `verifier-devis.mjs:24330`) et `relireLeDevisValide` (la
chaîne de validation, LU `api.js:4207`, `validation-devis.js:614`, `:653`)
l'appellent aussi. Un échec de `rangement_du_devis` (le réseau, ou OP027
d'un devis disparu, que `unDevisValide` rend aujourd'hui `null`) ne doit
donc JAMAIS faire échouer ni changer leur issue : le rangement vaut alors
`null`, et la fiche dit qu'elle n'a pas pu le lire ; sinon une lecture À
PART pour la fiche, et la liste des `api.<nom>` de 4b.19 recopiée en le
disant (DÉDUIT).

### 4.6 « Faire une nouvelle version » : trois colonnes, un déclencheur, une fonction (2c-5b)

**Les colonnes**, dans la section 49, EN PLACE (49.4 nonies) : `remplace_id
uuid`, `remplace_numero text`, `remplace_jour date`, nullables, sans défaut ;
`devis_remplace_check` (les trois ensemble ou aucune, et `remplace_id <> id`) ;
`idx_devis_remplace`, unique, sur `(remplace_id)` `where remplace_id is not
null`. **Aucune clé étrangère** (T23). `remplace_id` entre dans le droit
`insert` de 49.7 — **la seule exception NOMMÉE** dans `DROITS_DE_COLONNE`
(`verifier-devis` l. 3298, l. 5810-5835), et un cas de l'essai l'éprouve
« par l'API, sans `refaire_devis` » (CONTROLES-4) ; jamais dans `update` ; les
deux copies n'entrent dans aucun droit. La liste fermée des `add column`
(12 bis) les accueille EN LE DÉCIDANT.

**Le déclencheur À PART `tient_la_version_du_devis()`**, `before insert or
update` sur `devis`, `security invoker`, `set search_path = public`, sans
aucune barre oblique inverse ; son nom (`trg_tient_la_version_du_devis`) le
range, dans l'ordre alphabétique où PostgreSQL appelle les déclencheurs,
après `trg_fige_le_devis` et avant `trg_tient_le_devis` (DÉDUIT ; aucun des
deux ne lit ces trois colonnes, et l'essai le vérifie) :

1. à l'INSERTION, quand `remplace_id` n'est pas vide : il relit l'ancienne
   version sous la RLS ; absente, pas à l'artisan, ou pas `remis` → OP036
   `non_valide` ; notée `accepte` → OP036 `accepte` ; puis il pose
   `remplace_numero := ancienne.numero` et `remplace_jour := (ancienne.remis_le
   at time zone 'Europe/Paris')::date` (ce que le client aurait envoyé ne
   compte pas — il serait d'ailleurs refusé par les droits) ;
2. en MODIFICATION : les trois reprennent leur ancienne valeur ;
3. **au passage brouillon → `remis`** (c'est `valider_devis` qui l'écrit) :
   si l'ancienne version est notée `accepte`, il refuse, OP036
   `ancien_accepte` (BASE-2 : sans cette seconde garde, faire une nouvelle
   version, PUIS noter l'ancienne acceptée, PUIS valider la nouvelle passait,
   MESURÉ par la critique). Il lit `devis_suites` avec les droits de
   `valider_devis` (`security definer`) : la RLS n'y joue pas, le filtre sur
   l'identifiant de l'ancienne suffit (DÉDUIT ; l'essai le joue).

**`tient_le_devis` et `fige_le_devis` ne changent pas** (BASE-9) ; la
garde S de l'essai 55 et les md5 relevés sur la vraie base le prouvent (§4.8).

**`refaire_devis(p_devis uuid, p_nouveau uuid) returns jsonb`**, `plpgsql`,
`security invoker`, `set search_path = public` ; retirée à `public` et
`anon`, rendue à `authenticated` :

1. **une version existe déjà** (un devis de l'artisan dont `remplace_id =
   p_devis`) → la rendre, `existante: true`, QUEL QUE SOIT `p_nouveau`
   (BASE-15 : deux appuis, ou deux appareils) ;
2. l'ancienne, sous la RLS : absente → OP027 ; pas `remis` → OP036
   `non_valide` (et le déclencheur le redit) ;
3. `G := (extract(epoch from clock_timestamp()) * 1000)::bigint` ;
4. `insert into public.devis` : `id = p_nouveau`, `generation = G`,
   `remplace_id = p_devis`, et la liste NOMMÉE des colonnes « copiées »
   (ci-dessous) ;
5. `insert into public.devis_lignes … select` : un identifiant neuf par
   ligne, `ordre = row_number() over (order by ordre, id) * 1000` (le pas
   `PAS_ORDRE`, LU `devis.js:1502` ; BASE-8 : des identifiants neufs
   inversaient une égalité d'`ordre`, un poste passait devant son titre 474
   fois sur 1 000, MESURÉ par la critique), `generation = G + n` (n le rang :
   les numéros MONTENT ligne à ligne, BASE-7), `urgence = false`, les colonnes
   « copiées » des lignes ;
6. les refus que les gardes existantes lèvent pendant les insertions sont
   RATTRAPÉS et relevés : OP013 → OP036 `lien_autre`, OP017 → OP036
   `demande_pleine`, OP020 → OP036 `blocage` (tout est annulé : la fonction
   est atomique) ; `unique_violation` (23505, l'index unique ou la clé
   primaire) → relire et rendre la version existante ;
7. rendre `{ "id", "existante": false, "neuf_non_recopie": <l'ancienne avait
   « Oui » au bâtiment neuf>, "urgences_retirees": <le nombre de lignes
   urgentes>, "signature_retiree": <l'ancienne avait « À la signature »> }`.

Mesuré par la critique sur PostgreSQL 16 : 500 lignes en 0,79 s (le recalcul
du lot 1 à chaque ligne). Son texte ne contient aucun ordre qui commence par
`drop` ou `delete`.

**La classification de CHAQUE colonne** (BASE-16, DROIT-10, ECRAN-14),
calculée depuis `schema.sql` par `verifier-devis` : une colonne ajoutée
demain sans être classée fait rougir. Sur les 52 colonnes de `devis` et les
18 de `devis_lignes` (relevées sur la vraie base par la forme le 27/12) :

| table | copiées | remises à leur valeur de départ | jamais copiées |
|---|---|---|---|
| `devis` | `pro_id` (l'appelant), `client_id`, `quote_request_id`, `sos_request_id`, `source`, `objet`, `lieu_adresse`, `lieu_code_postal`, `lieu_ville`, `delai_execution`, `retenue_garantie_centiemes`, `remise_centiemes`, `remise_centimes`, `acompte_centiemes`, `acompte_centimes`, `acompte_nature`, `validite_jours`, `pour_qui`, `pour_qui_client`, `chantier_neuf_tva`, `engage_decennale`, `cout_devis_centimes`, les huit `dechets_*`, les quatre `energie_*` (34) | `chantier_neuf_conso` et `acompte_a_la_signature` : **vides** (2) | `id` (`p_nouveau`), `statut` (`brouillon`), les six totaux (recalculés), `generation` (`G`), `created_at`, `modifie_le`, `chantier_neuf_conso_le`, `annee`, `rang`, `numero`, `remis_le` (16) ; et `remplace_*`, posées par la base |
| `devis_lignes` | `type`, `designation`, `quantite_milliemes`, `unite`, `prix_unitaire_centimes`, `taux_tva_centiemes`, `offert`, `main_oeuvre`, `fourniture_non_comprise`, `surface_sol_milliemes`, `surface_murs_milliemes` (11) | `urgence` : **faux** ; `ordre` : renuméroté (2) | `id` (neuf), `devis_id`, `total_centimes` (recalculé par la base), `generation` (`G + n`), `modifie_le` (5) |

Pourquoi les trois remises : chacune retire au client un droit — la
rétractation (`chantier_neuf_conso`, la réparation urgente), le délai avant
paiement (`acompte_a_la_signature`) ; vide ou faux, c'est le cas le plus
protecteur (LU `schema.sql:13876-13878`, « Vide ou false = Non ») ; une
nouvelle version, faite après une discussion, n'est très probablement plus
une urgence (DÉDUIT ; au juriste, J-C17). Les déclarations de l'énergie
(`energie_sans_label`) et la réponse décennale SONT recopiées : elles
décrivent les mêmes travaux et les mêmes labels de l'artisan, et la liste
« Pour le remettre » les rejuge à la validation. **La saisie dit chacune des
trois remises** (`neufNonRecopie`, `urgencesRetirees`, `signatureRetiree`) ;
aucun motif nouveau n'oblige à répondre de nouveau (BASE-17, en partie : un
motif de plus serait une règle d'Opus que le propriétaire n'a pas décidée).

**L'instantané ne change pas en 2c-5b** : il construit l'objet `devis` par une
liste NOMMÉE, où les trois colonnes n'entrent pas ; aucune page ne bouge,
aucune version ne monte.

### 4.7 La page de la nouvelle version : l'instantané en version 4 (2c-5c, si Q5 = A ou C)

- `instantane_du_devis` : `'version', 4`, et `remplace_numero`,
  `remplace_jour` dans l'objet `devis` (`supabase/champs-instantane.json` :
  148 → 150 chemins) [Q5 = C : quatre chemins, la réponse et la fin de
  l'ancienne au jour de la validation, figés par `valider_devis`] ;
- `rendus_acceptes()` : `{4, 5, 6}` (commit C1) et `{4, 6, 6}` (commit C2) ou
  `{4, 6, 7}` ; `{3, 5, 6}` reste sans servir (BASE-20) ;
- dans l'application : `VERSION_INSTANTANE = 4` (C1), puis
  `VERSION_COMPOSITION = 6` (C2) ; le miroir `faitsDuDevis` ;
  `CLES_IMBRIQUEES` ;
- la phrase, une rédaction d'Opus dans `OPUS` : « Ce devis fait suite au
  devis n° DEV-2026-0003 du 12/12/2026. », sous le numéro, pour l'aperçu
  comme pour la page validée ; un exemple d'Opus Dev, « Exemple : nouvelle
  version », et sa douzième empreinte dans « Détails de la fabrication » ;
- la règle de livraison 2 : `select count(*) from public.devis_figes where
  document_chemin is null` avant la migration, dit dans le message du commit.

### 4.8 Le figeage n'est pas touché — et comment on le prouve

`fige_le_devis`, `fige_le_bloc`, `fige_la_ligne_de_devis`,
`fige_la_ventilation`, `valider_devis`, `ranger_le_document`,
`empreinte_de_l_apercu` et `tient_le_devis` gardent leur corps (les md5
relevés sur la vraie base avant et après chaque migration, égaux au dépôt).
L'essai 55 et l'essai 56 rendent ce qu'ils rendaient, sauf l'ordre de la liste
(essai 56, cas 6 d), relu et refigé EN LE DISANT. `verifier-devis`
l. 4541-4558 (« exactement `brouillon` et `remis` ») et `STATUTS` (l. 4162),
`ETATS_DE_LA_LISTE` (l. 18232) restent verts : ce sont eux qui refuseront
qu'on glisse un jour `accepte` dans `devis.statut`.

### 4.9 L'export, la suppression du devis, la suppression du compte

- **L'export** (`mes_donnees()`) : une clé de plus, `reponses_a_mes_devis`
  (les lignes de `devis_suites` de l'appelant, triées `note_le, devis_id`) —
  **53 clés deviennent 54** (BASE-12 ; la v1 disait 63) ; l'essai 51d (J1
  quater, l. 512) et l'empreinte de `mes_donnees` (`verifier-lectures`
  l. 1309) changent EN LE DISANT. Les trois colonnes de 2c-5b voyagent seules
  avec `devis_emis`. `mes_donnees()` reste la dernière fonction.
- **Un contrôle nouveau** (T39, BASE-12, CONTROLES-10) : dans l'essai 51d,
  chaque table de `public` est soit lue par `mes_donnees()`, soit dans une
  liste FERMÉE d'exceptions écrite dans l'essai, chacune avec sa raison (les
  tables du catalogue des métiers, les journaux de l'administration, les
  compteurs…, à relever à la construction). Aucun contrôle ne le faisait.
- **Supprimer un devis** (Q2 du 10/12) : la réponse part en cascade ; si
  c'est l'ancienne version d'un autre devis, la nouvelle garde
  `remplace_numero` et `remplace_jour` (aucune clé étrangère, donc aucun
  OP003 sur une nouvelle version validée) ; sa fiche dit « (supprimé
  d’Opus) ». [Q4 = B] le déclencheur `before delete` qui refuse un devis noté
  accepté (OP037), sauf pendant la cascade du compte.
- **Supprimer le compte** : `preparer_suppression_compte()` ne change pas ;
  la cascade emporte les devis, donc les réponses ; l'essai
  `essais-suppression-compte.sql` gagne une réponse posée, puis 0.

### 4.10 Les codes

Phrases dans `src/lib/erreurs.js`, mot pour mot, à montrer au propriétaire ;
les dates sont des exemples.

| code | phrase |
|---|---|
| OP035 `non_valide` | « On ne note la réponse que d’un devis validé. Rien n’a été enregistré. » |
| OP035 `non_range` | « Le document de ce devis n’est pas encore rangé : rangez-le d’abord, puis notez la réponse de votre client. Rien n’a été enregistré. » |
| OP035 `avant` | « Cette date est avant celle du devis (le 10/12/2026) : choisissez une autre date. Rien n’a été enregistré. » |
| OP035 `futur` | « Cette date est après aujourd’hui : choisissez une autre date. Rien n’a été enregistré. » |
| [Q3 = B] OP035 `caduc` | « Ce devis n’était plus valable le 15/01/2027 (il l’était jusqu’au 09/01/2027). Pour garder ce prix, faites une nouvelle version. Rien n’a été enregistré. » (et le bouton « Faire une nouvelle version » à côté) |
| OP036 `non_valide` | « On ne fait une nouvelle version que d’un devis validé. Rien n’a été préparé. » |
| OP036 `accepte` | « Vous avez noté ce devis accepté : si votre client l’a accepté, c’est un contrat, qui ne se change qu’avec son accord. Pour des travaux en plus, faites un nouveau devis : il ne remplace pas celui-ci. Rien n’a été préparé. » |
| OP036 `ancien_accepte` | « Le devis n° DEV-2026-0003, auquel celui-ci fait suite, est noté accepté : cette nouvelle version ne se valide pas. Supprimez ce brouillon, ou retirez d’abord la réponse notée sur le devis n° DEV-2026-0003. Rien n’a été validé. » |
| OP036 `lien_autre` | « Une fiche ou une demande liée à ce devis n’est plus à vous : faites plutôt un nouveau devis. Rien n’a été préparé. » |
| OP036 `demande_pleine` | « La demande liée à ce devis a déjà vingt devis : la nouvelle version ne peut pas y être liée. Faites plutôt un nouveau devis. Rien n’a été préparé. » |
| OP036 `blocage` | « Ce devis est lié à une personne avec qui un blocage existe : la nouvelle version ne peut pas lui être liée. Rien n’a été préparé. » |
| [Q4 = B] OP037 | « Ce devis est noté accepté : il ne se supprime pas. Retirez d’abord la réponse notée si vous vous êtes trompé. Rien n’a été supprimé. » |

OP035 et OP036 entrent dans les refus DÉFINITIFS (`estUnRefusDefinitif`) :
jamais « Réessayer ». OP027 est repris tel quel. **Le prochain code libre
devient OP037** (OP038 si Q4 = B).

La phrase d'`ancien_accepte` corrige la v2 elle-même (« dont celui-ci fait
suite » n'est pas français) : à remesurer par la règle de vocabulaire à la
construction, comme la phrase `collecte5b` (§6.1).

### 4.11 Les essais SQL

| essai ou procédure | sous-étape | ce qu'il prouve |
|---|---|---|
| `supabase/essais-section-57.sql` (nouveau) | 2c-5a | cas 0 (la donnée existe) ; la RLS par `set local role` HORS d'un bloc `do` (B ne lit, n'écrit, ne retire rien chez A ; `anon` refusé ; un particulier ne lit rien) ; le catalogue : `pg_policies.roles = {authenticated}` (S12), aucun droit pour `anon` (S13), les colonnes de la clé étrangère (S14), aucune fonction `security definer` nouvelle, aucune fonction de déclencheur ouverte ; les droits (`note_le` refusé, 42501) ; les trois contraintes ; chaque détail d'OP035 ; la date posée par la base, à l'insertion ET en modification (S41) ; la date et la façon vidées hors `accepte` (BASE-6) ; la cascade ; l'export ; **les fonctions pures appelées à des jours ÉCRITS** (le dernier jour, le lendemain, un minuit de Paris en hiver et en été, un devis validé le 31/12/2025 à 23 h 30 UTC : `'2026-01-31'` attendu, en toutes lettres) ; `zone_de` pour chaque ligne de la règle ; `mes_devis_en_liste` : l'ordre, les totaux vrais quand une case est coupée, les mêmes valeurs d'`etat`, **la même case que `rangement_du_devis` pour chaque devis** ; l'écriture tardive (0 ligne, avec une chaîne à six décimales) ; l'ajout tardif (la réponse revient) ; une enveloppe `security definer` créée et annulée DANS l'essai, qui prouve que le filtre de `rangement_du_devis` tient sans la RLS (la méthode du cas 9 de 2c-3a) |
| comment juger une date du jour | 2c-5a | une fin de validité qui dépend du jour du passage ne s'AFFICHE pas (le normaliseur la refuserait comme « inexpliquée », LU `jouer-essais-sql.mjs:489-528`) : elle se juge dans une cellule `…_attendu_t` (`r->>'fin_validite' = ((now() at time zone 'Europe/Paris')::date + 30)::text`) (CONTROLES-2) |
| les devis du passé | 2c-5a | posés par le chemin de l'éditeur SQL, dans un `begin … rollback` : un compteur qui couvre le rang, un bloc à la bonne empreinte, puis `statut = 'remis'` et un `remis_le` littéral, l'année de Paris (le précédent : cas 11 g et 11 g ter de l'essai 55) ; sinon `set local session_replication_role = replica` dans la même transaction (BASE-21) |
| la liste à un instant fixé | 2c-5a | `mes_devis_en_liste` REMPLACÉE dans la transaction par une copie dérivée où `now()` (écrit exactement une fois, ce que le cas vérifie d'abord) devient un instant écrit (`pg_get_functiondef` + `replace` + `\gexec`), puis annulée avec elle (CONTROLES-2) |
| procédure `reponse-tardive` (deux sessions) | 2c-5a | la session 1 tient le verrou d'une modification ; la session 2, qui porte l'ancien `note_le`, ATTEND, puis rend 0 ligne quand la condition est réévaluée (CONTROLES-5) |
| `supabase/essais-section-49-refaire.sql` (nouveau) | 2c-5b | la copie EXACTE (chaque colonne nommée, chaque ligne, l'ORDRE des lignes ; les totaux recalculés égaux à ceux de l'ancienne) ; les remises (`chantier_neuf_conso`, `acompte_a_la_signature`, `urgence`) et ce que rend la fonction ; les numéros d'horloge qui montent, et la première écriture de l'artisan sur le brouillon acceptée (aucun OP015) ; les liens et la `source` ; OP036 (chacun de ses détails, par les rattrapages) ; tout échoue d'un bloc (aucune ligne laissée) ; le renvoi rend la version existante, quel que soit `p_nouveau` ; `remplace_id` par l'API sans `refaire_devis` ; la seconde garde (`ancien_accepte`) au passage à `remis` ; la suppression de l'ancienne ne touche pas une nouvelle VALIDÉE ; `remplace_*` immuables ; la nouvelle version validée prend le rang suivant du compteur ; `rangement_du_devis` d'une ancienne et d'une nouvelle |
| procédure `refaire-deux-fois` (deux sessions) | 2c-5b | deux appels simultanés : les deux rendent la MÊME version |
| essai 49-instantane, parité de l'instantané | 2c-5c | la version 4, 150 chemins dans les deux sens |
| `essais-suppression-compte.sql` | 2c-5a | une réponse posée, puis 0 |
| essais 55, 56, 51d | toutes | rendent ce qu'ils rendaient, sauf ce qui est dit (essai 56 cas 6 d ; essai 51d J1 quater, et le contrôle de T39) |

`FIGES` (`scripts/verifier-atelier.mjs:513`) : `{ essais: 37, procedures: 9,
parites: 3 }` devient `{ 38, 10, 3 }` en 2c-5a, puis `{ 39, 11, 3 }` en 2c-5b,
EN LE DÉCIDANT. Chaque essai annonce son nombre exact d'erreurs ; chaque
oracle se fige par `npm run essais-sql -- --figer <essai>`.

### 4.12 La règle de livraison, et la migration de chaque sous-étape

- **Avant chaque migration** : l'accord du propriétaire, **Opus fermé sur
  son iPhone et sur l'autre iPhone qui utilise un compte pro** ; un relevé par
  la FORME (0 requête active, 0 transaction ouverte, 0 session illisible ;
  PostgreSQL 17.12 ; les objets touchés identiques à l'imitation). **La
  migration passe AVANT le `git pull`.**
- **Construite** par un script qui prend chaque morceau dans `schema.sql` ;
  aucun ordre qui commence par `drop`, `delete` ou `truncate` (politiques et
  contraintes posées sous condition dans des blocs `do`) ;
  `set local lock_timeout = '5s'` ; **simulée** deux fois sur une imitation
  de la vraie base, avec l'empreinte du catalogue d'une base neuve ;
  **gardée** par le md5 de son texte REÇU ; **relevée** après (les md5 des
  corps, les droits en valeur absolue, aucune ligne réécrite par l'empreinte
  `id:xmin`).
- **Les verrous** (à mesurer sur PostgreSQL 16) : la migration A crée une
  clé étrangère vers `devis` (SHARE ROW EXCLUSIVE sur `devis`) et recrée
  `mes_donnees()` (ACCESS SHARE sur les tables qu'elle nomme) ; la migration B
  ajoute des colonnes à `devis` (ACCESS EXCLUSIVE) : une lecture d'un devis en
  cours la fait renoncer en 5 s, sans rien appliquer.
- **Ce que voit l'ancienne application** (DÉDUIT) : après A, la même liste,
  deux clés ignorées, un ordre différent, **et jamais le pied « tronqué »**
  (elle ne le dit qu'à 201 lignes, la liste en rend 196 au plus) — d'où le
  `git pull` aussitôt ; après B, rien de changé ; après C, l'aperçu et la
  validation refusés jusqu'au `git pull` (§3.4).

---

## 5. L'écran

### 5.1 `src/lib/reponse-devis.js` (nouveau, pur) et le miroir

**`src/lib/reponse-devis.js`** n'importe que des fichiers purs (`formats.js`).
Il part dans le paquet publié, donc il ne porte QUE ce que l'écran affiche
(T19, BASE-18) :

- `TEXTES_DE_LA_REPONSE` (§5.6) et `ZONES` (les six cases dans l'ordre de la
  grille, et la bande) ;
- des mises en forme : une date « AAAA-MM-JJ » en « JJ/MM/AAAA » (par
  chaînes, jamais `new Date()` sur une date seule) ; `joursEntre` ;
  `mentionDeLaCarte(rangement)`, `ligneDeValidite(rangement, validiteJours)`,
  `ligneDeLaReponse(rangement)` — qui LISENT la case, la fin et le jour
  rendus par la base ;
- `zoneParDefaut(totaux)` (« En attente » si elle n'est pas vide, sinon la
  première case non vide, sinon « Brouillons ») — à la PREMIÈRE ouverture
  seulement (T35) ;
- `etatInitialDeLaReponse(rangement)` : rien de choisi d'avance ;
- `bornesDuCalendrier(rangement)` → `{ minimum: jour_du_devis, maximum:
  jour }` (deux dates que la base a rendues ; aucune règle recalculée).

**Le miroir**, dans `src/data/devis-demo.js` (chargé sous `__DEV__`, absent du
paquet publié) : `finDeValidite`, `zoneDe`, `bornesDeLAccord`, `rangementDe`,
et les jumeaux des gestes (noter, changer, retirer, la liste, la fiche ; en
2c-5b, « Faire une nouvelle version »). Prouvé égal à la base par la parité
(§7.5). Une propriété du graphe des imports le garde : `zoneDe` n'est
importée que par `devis-demo.js` et les contrôles, jamais par un écran (S17,
CONTROLES-11).

### 5.2 « Mes devis », en grille de cases

- **L'en-tête** : le titre, « Nouveau devis », puis la grille ; les exemples
  d'Opus Dev passent en PIED de liste (ECRAN-16 : sous huit boutons
  d'exemples, la première carte tombait à y = 666, MESURÉ par la critique) ;
  l'oracle des exemples de `mesure-devis` change dans le même commit (la
  leçon payée trois fois).
- **La grille** (T36, ECRAN-1) : deux rangées de trois cases de même largeur,
  96 points réservés, qui ne sautent jamais : « Brouillons (3) · En attente
  (2) · À modifier (1) » / « Acceptés (4) · Refusés (1) · Sans suite (2) »
  [Q1 = B : trois puis deux]. Chaque case est un bouton d'au moins 44 points
  de haut, avec `aria-selected` ; son nombre vient de `totaux` (compté par la
  base AVANT la coupe) ; une case à 0 reste à sa place. MESURÉ par la critique
  sous Chromium : 90,7 points par case à 320 points de large ; « En attente
  (124) » tient en 77,3. **Aucune grille quand l'artisan n'a aucun devis** :
  une phrase dit ce qu'est « Mes devis » et où arrive un devis (ECRAN-22).
- **La case choisie** vit dans `OpusApp` (T35, ECRAN-2) : elle survit à
  l'ouverture d'un devis ; au retour, la case est celle où ce devis se trouve
  MAINTENANT (lue dans son `rangement` relu), et la liste défile jusqu'à lui
  (ECRAN-25 : le devis qu'on vient de valider n'est plus perdu en bas de « En
  attente » — sauf quand la case compte plus de 28 devis : il est alors parmi
  ceux qu'elle n'affiche pas, ceux dont la validité finit le plus tard
  (`partielsAttente`, §5.6) ; T35 dit ce que l'écran fait alors) ; « Nouveau devis » ramène dans « Brouillons ».
- **La bande « à ranger »** (T38, ECRAN-11) : au-dessus de la grille,
  quelle que soit la case, la ou les cartes dont le document est à ranger,
  sous « 1 document à ranger » ; au navigateur, la phrase `bandeSurIphone`.
- **Les cartes** gardent leur forme (le numéro, l'objet, le nom FIGÉ du
  client, le total figé, la pastille « Validé » noire) ; une mention de plus,
  **170 points au plus** (ECRAN-9 : la date partait la première, MESURÉ par
  la critique), qui entre aussi dans l'étiquette VoiceOver
  (`libelleCarteDevisValide`, ECRAN-10) :

  | case | mention |
  |---|---|
  | En attente | « Valable jusqu’au 09/01/2027 » ; à 7 jours ou moins : « Valable encore 3 jours » ; la veille : « Valable jusqu’à demain » ; le dernier jour : « Dernier jour de validité » ; et, si une version plus récente existe, celle-ci passe avant : « Une version plus récente existe » |
  | À modifier | « Modifications demandées » ; en 2c-5b, si un brouillon de nouvelle version existe : « Nouvelle version en préparation » |
  | Acceptés | « Accord du 05/01/2027 » |
  | Refusés | « Refusé (noté le 12/01/2027) » |
  | Sans suite | « Validité finie le 09/01/2027 » |
  | Brouillons (2c-5b) | « Fait suite à DEV-2026-0003 » |

  « Validité finie » ne s'affiche jamais sur un devis noté accepté ou refusé
  (ECRAN-18).
- **Une case vide** dit où arrive un devis (`vides`, §5.6) ; **une case
  coupée** dit combien ne sont pas affichés (`partiels`, et pour « En
  attente » `partielsAttente`) ; une case ne dit JAMAIS « Aucun devis … »
  quand son total est positif (T17). Le pied de 2c-3b-4a (`piedTronque`)
  disparaît.
- **`rangerDansMesDevis`** (T40, CONTROLES-8) : ne range plus que les
  BROUILLONS (le retour d'une saisie), et ajuste `totaux` (+1 dans
  « Brouillons », −1 quand un brouillon est supprimé) ; un devis validé n'y
  est jamais réordonné : la liste est RELUE au retour (`revenirDuDevis`, LU
  `OpusApp.js:4604-4613`).
- **`ProfilOwnScreen`** : « Mes devis : les brouillons de chiffrage » devient
  « Mes devis » (ECRAN-27) ; les sélecteurs de `mesure-devis` changent dans le
  même commit.

### 5.3 La fiche d'un devis validé

Sous le numéro, la date, le client, l'objet et le total (inchangés), deux
LIGNES de la carte, sans appui (ECRAN-7 : un bloc appuyable poussait
« Envoyer à votre client » à y = 424 et 499 à 320 × 568, sous la barre
d'onglets, MESURÉ par la critique) :

1. **la validité**, une ligne : « Validé le 21/12/2026 · valable jusqu’au
   20/01/2027 (30 jours) » ; finie, sans réponse : « Validité finie le
   09/01/2027. Si votre client vous avait donné son accord avant, notez-le. »
   (DROIT-18) ; sur un devis noté accepté ou refusé, seulement « Validé le …
   (valable 30 jours) » (ECRAN-18) ;
2. **la réponse notée**, une ligne : « Aucune réponse notée » ; « Vous l’avez
   noté accepté le 12/01/2027 : accord du 05/01/2027, par écrit. » ; [Q3 = A]
   « … après la fin de validité (le 09/01/2027). » ; « Vous l’avez noté refusé
   le 12/01/2027. » ; « Modifications demandées : noté le 12/01/2027. » ;
   document jamais rangé : « Vous pourrez noter sa réponse quand le document
   de ce devis sera rangé. » ;
3. (2c-5b) **la version**, une ligne appuyable de 44 points quand il y a où
   aller : « Nouvelle version en préparation — l’ouvrir » ; « Une version plus
   récente existe : DEV-2027-0001, validée le 15/01/2027 — l’ouvrir » ; sur
   une nouvelle version : « Nouvelle version du devis n° DEV-2026-0003 du
   12/12/2026. » (« (supprimé d’Opus) » s'il n'existe plus).

**Les boutons**, dans cet ordre (un seul bouton plein, la règle de 2c-4) :
« Envoyer à votre client » (plein) ; « Rouvrir le document » (bordé) ;
**« Noter la réponse de votre client »** ou « Changer la réponse notée »
(bordé ; absent tant que le document n'a jamais été rangé) ; (2c-5b) « Faire
une nouvelle version » (bordé) ou « Ouvrir la nouvelle version » quand elle
existe (T34) — sur un devis « à modifier », il vient juste après « Envoyer à
votre client » (ECRAN-24, en partie : « Envoyer » garde son style plein, car
le changer toucherait les places de l'envoi figées par 4b.19 ; à mesurer à la
construction) ; absent sur un devis noté accepté, et remplacé par la phrase
`pasDeVersion` (ECRAN-23) ; PERMIS sur un devis « à ranger » ; « Supprimer ce
devis » (bordé rouge). `mesure-devis` mesure la place du bouton plein à
320 × 568.

**L'ordre de la fiche rangée est figé par 4b.17** (`verifier-devis`
l. 24361, l. 24466) et ses imports par **4b.19** (l. 24569, l. 24836) : les
deux formes se recopient, décidées et dites dans le message du commit
(CONTROLES-14) ; aucun effet ni aucun `api.<nom>` de plus dans la fiche (les
gestes passent par des rappels d'`OpusApp`, T20).

### 5.4 Le mode « Qu’a répondu votre client ? » (plein écran)

Il REMPLACE le contenu de la fiche (comme le volet de l'envoi, T37,
ECRAN-8) : « ‹ Devis » en haut, « Enregistrer » dans un pied FIXE ; aucun
champ à taper, donc aucun clavier ; il ne s'ouvre jamais pendant une
préparation d'envoi (le verrou de la fiche) :

- trois choix (boutons radio, rien de choisi d'avance) : « Accepté » ·
  « Refusé » · « Modifications demandées » (ECRAN-19, en partie : la case
  garde le nom « Acceptés », le mot du propriétaire) ;
- sous « Accepté » [Q2 = A ou B] :
  - « Quand avez-vous eu son accord ? » : « Aujourd’hui » · « Hier » · « Une
    autre date » — rien de choisi d'avance ; « Hier » fermé quand le devis a
    été validé aujourd'hui, avec sa phrase (`hierFerme`, ECRAN-21) ; « Une
    autre date » déplie la grille du `Calendrier` EN LIGNE (jamais une
    `FeuilleDates` dans une `FeuilleBas` : deux `Modal` empilées laissent un
    voile qui avale les touches), ouverte sur le mois de la borne haute,
    bornée par `minimum` (le jour du devis) et **`maximum`** (aujourd'hui),
    la propriété nouvelle de `Calendrier` (LU `Calendrier.js:73`, `:155` :
    seul `minimum` existe), qui ne change aucun pixel ailleurs ;
  - « De quelle façon ? » : « Par écrit (e-mail, SMS…) » · « Sur papier,
    signé » · « De vive voix » · « D’une autre façon » ; sous « De vive voix »,
    le texte `oral` (DROIT-8) ;
  - [Q3 = A] si le jour choisi dépasse la fin de validité, « Enregistrer »
    montre d'abord la confirmation `tardif` ;
  - l'aide, toujours (`aide`) ;
- « Enregistrer » n'écrit rien tant qu'un choix manque, et une ligne dit
  lequel (`manque`) ; pendant l'écriture : « Enregistrement… », et le mode ne
  se ferme pas ; à la réussite, la fiche affiche la réponse lue dans la ligne
  RENDUE par l'écriture (T20), une vibration et une annonce VoiceOver ;
- changer une réponse « Accepté » : `changerAccepte` ; retirer : la
  confirmation nomme la case réelle, lue dans `zone_sans_reponse` (`retirer`,
  `retirerSansSuite`, `retirerAccepte`, ECRAN-4, DROIT-13) ;
- un refus de la base (OP035) : sa phrase, dans le mode, qui reste ouvert ;
  une coupure réseau : `messageClair`, et « Réessayer » ; « modifiée
  entre-temps » : `entreTemps`, puis la fiche se relit.

### 5.5 « Faire une nouvelle version » (2c-5b)

- **La confirmation** (une `FeuilleBas`, sans champ) : `versionTitre`,
  `versionCorps` ; « Préparer la nouvelle version » · « Annuler ». [Q5 = A] la
  fin du corps ajoute « La page de la nouvelle version dira qu’elle fait suite
  à celui-ci. » ; [Q5 = B] « Dites à votre client à quel devis vous
  répondez. ».
- **L'attente** (T34, ECRAN-13) : « Préparation de la nouvelle version… » ;
  l'identifiant choisi par le téléphone (`nouvelIdentifiant`) est GARDÉ jusqu'à
  la réussite (un second appui, ou une reprise après une coupure, renvoie le
  même ; et la base rend de toute façon la version existante).
- **Puis** : `OpusApp` ouvre la saisie du brouillon par la porte existante
  (`ouvrirUnDevis({ id, statut: 'brouillon' })`), qui montre en tête
  `versionDe`, puis, selon ce que la base a rendu, `neufNonRecopie`,
  `urgencesRetirees`, `signatureRetiree` (DROIT-10, ECRAN-14).
- **Une version existe déjà** : le bouton s'appelle « Ouvrir la nouvelle
  version » et l'ouvre (une seule porte).
- **Un refus** (OP036 et ses détails) : sa phrase, et « Nouveau devis » à
  côté.

### 5.6 Les textes, mot pour mot (`TEXTES_DE_LA_REPONSE`, à montrer au propriétaire)

Les 78 textes de la v2 ont été jugés par le script de la critique du droit
(MESURÉ, `eprouver-v2.log`) : aucun passage pour la règle de 4b ni pour les
racines de 2c-4 ; pour la règle de 2c-5 (§6.3), neuf passages, tous dans des
phrases écrites EN TOUTES LETTRES dans `PERMISES_2C5`. Les dates sont des
exemples.

| clé | texte |
|---|---|
| `zones` | « Brouillons », « En attente », « À modifier », « Acceptés », « Refusés », « Sans suite » |
| `aucune` | « Aucune réponse notée » |
| `pasEncore` | « Vous pourrez noter sa réponse quand le document de ce devis sera rangé. » |
| `noteAccepte` | « Vous l’avez noté accepté le 12/01/2027 : accord du 05/01/2027, par écrit. » (« par écrit », « sur papier », « de vive voix », « d’une autre façon ») |
| `noteAccepteTardif` [Q3 = A] | « Vous l’avez noté accepté le 20/01/2027 : accord du 15/01/2027, par écrit, après la fin de validité (le 09/01/2027). » |
| `noteRefuse` | « Vous l’avez noté refusé le 12/01/2027. » |
| `noteAModifier` | « Modifications demandées : noté le 12/01/2027. » |
| `noter`, `changer` | « Noter la réponse de votre client », « Changer la réponse notée » |
| `titre` | « Qu’a répondu votre client ? » |
| `choix` | « Accepté », « Refusé », « Modifications demandées » |
| `quand` | « Quand avez-vous eu son accord ? » ; « Aujourd’hui », « Hier », « Une autre date » |
| `facon` | « De quelle façon ? » ; « Par écrit (e-mail, SMS…) », « Sur papier, signé », « De vive voix », « D’une autre façon » |
| `oral` | « De vive voix : pour un particulier, la loi demande souvent un contrat écrit, signé par lui ou qu’il accepte d’avoir par message. Demandez-lui de vous confirmer son accord par écrit. » |
| `aide` | « Cette note est la vôtre : elle sert à classer vos devis. Elle ne prouve pas l’accord de votre client : ce qui peut le prouver, c’est d’abord ce qu’il vous a lui-même signé ou écrit. Gardez-le. » |
| `hierFerme` | « Ce devis a été validé aujourd’hui : son accord ne peut pas dater d’hier. » |
| `tardif` [Q3 = A] | « Ce devis n’était plus valable le 15/01/2027 (il l’était jusqu’au 09/01/2027) : la réponse de votre client peut valoir une nouvelle proposition de sa part, aux conditions de ce devis. Le contrat ne se forme que si vous l’acceptez à votre tour : dites-le-lui par écrit. Le noter accepté ? » |
| `manque` | « Choisissez sa réponse. » ; « Choisissez quand vous avez eu son accord. » ; « Choisissez de quelle façon. » |
| `changerAccepte` | « Vous l’aviez noté accepté (accord du 05/01/2027). Le noter autrement ? S’il l’a vraiment accepté, le contrat existe : changer la note ne le défait pas. » |
| `retirer` | « Retirer la réponse notée ? Ce devis ira dans « En attente ». » |
| `retirerSansSuite` | « Retirer la réponse notée ? Ce devis ira dans « Sans suite » : sa validité est finie. » |
| `retirerAccepte` | « Retirer la réponse notée ? S’il l’a vraiment accepté, le contrat existe : retirer la note ne le défait pas. » |
| `entreTemps` | « Cette réponse a été modifiée entre-temps : la voici. » |
| `faireVersion`, `ouvrirVersion` | « Faire une nouvelle version », « Ouvrir la nouvelle version » |
| `versionTitre` | « Faire une nouvelle version de ce devis ? » |
| `versionCorps` | « Opus prépare un brouillon avec les mêmes lignes et les mêmes conditions. Vous le modifiez, puis vous le validez : il aura un nouveau numéro. Ce devis-ci ne change pas : si votre client l’a déjà, il peut encore l’accepter jusqu’au 09/01/2027, et vous restez tenu par lui. » |
| `versionOui`, `versionAttente` | « Préparer la nouvelle version », « Préparation de la nouvelle version… » |
| `versionDe`, `versionDeSupprime` | « Nouvelle version du devis n° DEV-2026-0003 du 12/12/2026. » ; « … (supprimé d’Opus). » |
| `neufNonRecopie` | « Votre réponse à « Pour les droits de votre client » n’a pas été recopiée : répondez de nouveau dans « Le chantier ». » |
| `urgencesRetirees` | « 2 lignes « réparation urgente » ne sont pas reprises : marquez-les de nouveau si l’urgence demeure. » |
| `signatureRetiree` | « Le paiement « À la signature » n’a pas été repris : choisissez-le de nouveau s’il est permis. » |
| `plusRecente`, `enPreparation` | « Une version plus récente existe : DEV-2027-0001, validée le 15/01/2027 — l’ouvrir » ; « Nouvelle version en préparation — l’ouvrir » |
| `faitSuite` | « Fait suite au devis n° DEV-2026-0003 du 12/12/2026 » |
| `pasDeVersion` | « Noté accepté : pour des travaux en plus, faites un nouveau devis. » |
| `suppressionOffre` (T32) | « Si votre client l’a déjà, le supprimer d’Opus ne retire pas votre offre : jusqu’au 09/01/2027, il peut encore l’accepter. » |
| `suppressionAccepte` [Q4 = A] | « Vous l’avez noté accepté : si votre client l’a accepté, c’est un contrat, que la loi peut vous obliger à conserver plusieurs années, avec ce que votre client vous a signé ou écrit. Gardez-en d’abord une copie hors d’Opus. » |
| `suppressionCompte` | « Vos devis partent avec votre compte, ceux que vous avez notés acceptés aussi : gardez d’abord, hors d’Opus, une copie de ceux que vous devez conserver, avec ce que vos clients vous ont signé ou écrit. » |
| `vides` | « Aucun devis en attente : un devis validé vient ici tant que vous n’avez pas noté la réponse de votre client. » ; « Aucun devis à modifier. Quand votre client demande des modifications, notez-le sur la fiche du devis. » ; « Aucun devis noté accepté. » ; « Aucun devis noté refusé. » ; « Aucun devis sans suite. Un devis vient ici quand sa validité est finie sans réponse notée. » ; « Aucun brouillon. » |
| `partiels`, `partielsAttente` | « 12 devis de cette case ne sont pas affichés : les plus anciens. » ; « 12 devis de cette case ne sont pas affichés : ceux dont la validité finit le plus tard. » |
| `bande`, `bandeSurIphone` | « 1 document à ranger » ; « Sur iPhone, ouvrez ces devis pour ranger leur document. » |
| `mentions` | « Valable jusqu’au 09/01/2027 » ; « Valable encore 3 jours » ; « Valable jusqu’à demain » ; « Dernier jour de validité » ; « Modifications demandées » ; « Accord du 05/01/2027 » ; « Refusé (noté le 12/01/2027) » ; « Validité finie le 09/01/2027 » ; « Fait suite à DEV-2026-0003 » ; « Une version plus récente existe » ; « Nouvelle version en préparation » |
| `ficheValableJusquau`, `ficheFinie` | « Validé le 21/12/2026 · valable jusqu’au 20/01/2027 (30 jours) » ; « Validité finie le 09/01/2027. Si votre client vous avait donné son accord avant, notez-le. » |

Treize textes écrits après ce premier passage (« Valable jusqu’à demain »,
« Retirer la réponse notée ? » sans destination — pour un devis dont le
document est à ranger —, la phrase corrigée d'`ancien_accepte`, `collecte5b`
corrigée, la branche du contrat de DROIT-17, OP037, les deux mentions de
version, la façon « d’une autre façon », les deux fins de `versionCorps`, la
ligne de validité d'un devis noté, et la phrase de la page de 2c-5c) ont été
jugés par le même script (MESURÉ, `eprouver-v2b.log`) : aucun passage pour les
règles de 2c-4 et de 2c-5 ; un seul pour la règle de 4b, « artisan », dans la
branche du contrat de « Les clients que vous enregistrez » — qui porte déjà ce
mot aujourd'hui (LU `legal.js:2668`) alors que les contrôles passent (GitHub,
`ac1e2f5`) : la règle de 4b ne la juge donc pas (DÉDUIT ; à revoir par
`npm run verifier-legal` à la construction).

### 5.7 `OpusApp`

- **La case choisie** (`zoneDeMesDevis`), et le retour à la case du devis
  (T35) ;
- trois rappels, passés à la fiche comme `onSupprime` : `noterLaReponse`,
  `retirerLaReponse` et (2c-5b) `faireUneNouvelleVersion` ; chacun prend le
  verrou du devis (`VERROU_DES_DEVIS`), écrit, RENVOIE la ligne écrite à la
  fiche, puis relit « Mes devis » ;
- `ouvrirUnDevis` ne change pas (LU `OpusApp.js:4663-4670`) : un devis
  validé, quelle que soit sa case, ouvre sa fiche.

### 5.8 La démonstration

Des graines aux dates CALCULÉES depuis aujourd'hui (jamais une date figée) :
un devis rangé du jour, en attente ; un dont la validité finit dans 2 jours ;
un noté accepté (accord d'il y a 3 jours, par écrit) ; un à modifier ; un
refusé ; un à la validité finie, sans réponse ; un « à ranger » à la validité
finie (il est dans la bande) ; assez de devis acceptés pour qu'une case soit
COUPÉE ; en 2c-5b, un brouillon de nouvelle version et un devis qui a une
version plus récente validée (ECRAN-26). « Noter », « Changer », « Retirer »
et « Faire une nouvelle version » vivent en mémoire, par les jumeaux, prouvés
par la parité (§7.5). Aucun nom réel, aucun numéro attribué (`verifier-demo`).

### 5.9 Le navigateur et Android

Noter une réponse et « Faire une nouvelle version » sont des écritures de la
base, sans module natif : ils marchent au navigateur et sur Android (DÉDUIT) —
noter une réponse, seulement sur un devis dont le document a déjà été rangé,
donc par l'iPhone (T4, OP035 `non_range` ; BASE-11) : un devis validé au
navigateur ne se note pas tant que l'iPhone n'a pas rangé son document.
La bande « à ranger » y dit que le document se range sur iPhone. Une nouvelle
version validée au navigateur s'arrête, comme aujourd'hui, à « Son document se
fabrique sur iPhone » ; sur Android, l'aperçu ne s'ouvre pas (inchangé).

---

## 6. Les textes légaux

### 6.1 Ce qui change dans `src/data/legal.js`

Rien n'est encore écrit dans `legal.js` ; les phrases ci-dessous ont été
jugées par le script de la critique (MESURÉ, §5.6), pas par
`npm run verifier-legal`.

| où | avec 2c-5 | phrase proposée |
|---|---|---|
| « Ce que nous collectons » (la phrase des devis) | **incomplet** dès 2c-5a | « … et, si vous la notez, la réponse de votre client à un devis validé (accepté, refusé, ou des modifications demandées), le jour où vous avez eu son accord et de quelle façon, et la date à laquelle Opus a enregistré votre note » [Q2 = C : sans « le jour… façon »] ; en 2c-5b : « … et, pour une nouvelle version, le numéro et la date du devis auquel elle fait suite » (corrigé : « dont elle fait suite » n'est pas français) |
| « Pourquoi, et sur quelle base » | incomplet | « Noter la réponse de votre client à un devis validé, et garder cette note : exécution du contrat. » |
| « Ce que nous ne collectons pas » | vrai, à dire | « Opus ne recueille pas la signature de votre client : quand vous notez qu’il a accepté un devis, c’est votre déclaration. » |
| « Combien de temps » | **toujours vrai** (aucune purge, si Q6 = A) ; la phrase existante est exigée par `verifier-legal` l. 1534-1537 | ajouter : « Une réponse que vous notez suit son devis. » — aucune durée (la règle l. 1539-1547) |
| « Les clients que vous enregistrez », la branche du contrat (LU `legal.js:2668`) | ne nomme pas la réponse notée (DROIT-17, RGPD 28.3 : « le type de données ») | « Le carnet de clients d’un artisan, les devis qu’il prépare, la réponse de ses clients qu’il y note et, quand une phrase y nomme un client, sa base de postes, contiennent des données personnelles sur des tiers. » — décidé contre la copie figée de `verifier-legal` l. 1826 et contre `EMPREINTES_2C4`, EN LE DISANT |
| CGU « Vos devis » | **incomplet** | §6.2, à approuver |
| l'écran de suppression du compte (`CE_QUI_EST_GARDE`, ou à côté) | rien sur les devis de l'artisan | `suppressionCompte` (§5.6) |
| `VERSION` (`legal.js:32`, aujourd'hui `'2026-12-22'`) | monte | §6.4 |

**Ce qui ne change pas** : « Vous pouvez le supprimer ; son numéro n’est
redonné à aucun autre devis de ce compte » ; les deux phrases de 2c-4 ;
`CE_QUI_RESTE_D_UN_CLIENT`. **Aucune durée** près du mot « devis » :
« plusieurs années » est écrit SANS chiffre (la règle de `verifier-legal`
l. 1539-1547 ; la durée exacte dépend de chaque artisan, L. 213-1, D. 213-2,
peut-être L. 123-22 ; DROIT-16).

### 6.2 Les phrases de la CGU « Vos devis », à approuver mot pour mot

**Pour 2c-5a**, à placer **JUSTE AVANT** la phrase de 2c-4 (« Avec « Envoyer à
votre client »… »), qui reste la DERNIÈRE de la CGU — son « à la fin » du
22/12 tient (DROIT-15) — donc entre « … sur chaque page, et le garde. » et
« Avec « Envoyer à votre client »… » :

> « Vous pouvez noter la réponse de votre client à un devis validé :
> accepté, refusé, ou des modifications demandées, et le jour où vous avez eu
> son accord. Cette note est la vôtre : Opus ne sait pas si elle est exacte,
> et elle ne prouve pas l’accord de votre client ; ce qui peut le prouver,
> c’est d’abord ce qu’il vous a lui-même signé ou écrit : gardez-le. Opus ne
> garde aucun devis au-delà de votre compte. »

[Q2 = C] sans « , et le jour où vous avez eu son accord ».

Ce qui a changé depuis la v1, et pourquoi : « Opus ne sait pas si elle est
exacte » au lieu de « Opus ne la contrôle pas », et « ce qui peut le prouver,
c’est d’abord » au lieu de « ce qui le prouve, c’est » (DROIT-4 : la v1 disait
plus que la loi, dans les deux sens) ; la dernière phrase ne promet plus de
garder un devis « tant que vous ne le supprimez pas » (DROIT-5 : une promesse
que la purge future contredirait) — elle ne garde que la limite.

**Pour 2c-5b**, juste après la précédente (donc toujours avant celle de
2c-4) :

> « « Faire une nouvelle version » prépare un nouveau brouillon à partir d’un
> devis validé : il prend un nouveau numéro quand vous le validez, et l’ancien
> devis ne change pas ; tant qu’il est valable, votre client, s’il l’a déjà,
> peut encore l’accepter. »

**Les contrôles de 2c-4 que la place touche** (DROIT-15, CONTROLES-3) :
`PHRASES_2C4` (`verifier-legal` l. 4892-4927) exige la phrase de 2c-4 « juste
après » le fragment « page, et le garde. » : ce fragment d'adjacence se
recopie, EN LE DISANT, pour devenir la fin de la phrase de 2c-5 (ou de 2c-5b) ;
« la phrase approuvée FINIT la CGU » (l. 4934-4936, `endsWith('n’en garde
aucune trace.')`) reste vrai et VERT ; la comparaison mot pour mot (l. 4578,
l. 4587) gagne la phrase.

### 6.3 Ce qu'Opus n'écrit jamais — la règle de vocabulaire de 2c-5

Une liste FERMÉE des textes de 2c-5 (`TEXTES_2C5` : les clés de
`TEXTES_DE_LA_REPONSE`, les phrases d'OP035 et d'OP036, les phrases du §6.1 et
du §6.2), sur le modèle des règles de 4b et de 2c-4. **`PERMISES_2C5`, la
liste des phrases permises, s'écrit AVANT la règle** (DROIT-14, CONTROLES-13) :
les neuf passages MESURÉS sur les textes de la v2 sont des phrases voulues.

| mot ou tournure | pourquoi | permis en toutes lettres |
|---|---|---|
| « signé électroniquement », « signature électronique », « e-signature », « signé dans Opus » | Opus ne recueille aucune signature (C. civ. 1367) | — |
| « horodaté », « horodatage » | un mot du droit de la confiance numérique ; la base date une NOTE | — |
| « preuve », « prouve », « prouver » dans une affirmation d'Opus | C. civ. 1363 | « elle ne prouve pas l’accord de votre client » ; « ce qui peut le prouver, c’est d’abord… » (CGU et `aide`) |
| « valeur juridique », « valeur légale », « valeur probante », « opposable », « fait foi » | ce n'est pas à Opus de le dire | — |
| « certifié », « authentifié », « authentique » | C. civ. 1369 ; « certifi » déjà interdit en 4b | — |
| « coffre-fort », « archivé », « archivage » | Opus ne promet aucune durée au-delà du compte | — |
| « votre client a accepté », « accepté par le client », « contrat signé », « contrat conclu », « c’est un contrat », dits comme un fait | Opus ne le sait pas (DROIT-6) | « si votre client l’a accepté, c’est un contrat » (`op036_accepte`, `suppressionAccepte`) ; « S’il l’a vraiment accepté, le contrat existe » (`changerAccepte`, `retirerAccepte`) |
| « envoyé », « reçu », « parvenu » d'Opus | T31 | « le jour où vous avez eu son accord » |
| « annulé », « annuler », « annulation » pour une offre (en formes exactes, DROIT-14) | on n'annule pas une offre qui n'est pas un contrat | le bouton « Annuler » d'une confirmation |
| « expiré » pour un refus, « refusé » pour un silence | C. civ. 1120 (T8) | — |
| « ranger », « rangé », « rangez » appliqués à une case | le sens de 2c-3b (le document) | `pasEncore`, `op035_non_range`, `bande`, `bandeSurIphone` |
| une durée (« N ans », « dix ans ») près de « devis » | la règle l. 1539-1547 | « plusieurs années » (`suppressionAccepte`) |
| « appelez », « appeler », « un appel » dans un texte qui parle de relancer | L. 223-1 (DROIT-9) | — |

Le contrôle est éprouvé en lui donnant chaque mot interdit, et en lui donnant
une phrase permise changée d'un mot. **Et chaque phrase permise doit servir**,
comme dans `PERMISES_2C4` (`fantomesPermises`, LU `verifier-legal.mjs:5146` :
une phrase permise qui ne couvre plus rien fait rougir le contrôle). Or trois
phrases de ce tableau ne seraient attrapées par aucune règle : « le jour où
vous avez eu son accord » et « S’il l’a vraiment accepté, le contrat existe »
ne portent aucun mot interdit (MESURÉ, `eprouver-v2.log` : aucun passage), et
« plusieurs années » n'est pas attrapé par la règle des durées (LU
`verifier-legal.mjs:1543` : « plusieurs » n'y est pas, et la phrase de
`suppressionAccepte` ne contient pas le mot « devis ») ; « Annuler » ne sert
que si le bouton entre dans `TEXTES_2C5`. `PERMISES_2C5` ne garde que les
passages que la VRAIE règle attrape, mesurés à la construction.

### 6.4 La `VERSION`

Elle monte à la date du commit des textes de 2c-5a, jamais plus loin que le
lendemain, jamais la même qu'un texte précédent (LU `legal.js:87-91`) ; un bloc
d'historique « LA RÉPONSE DU CLIENT (étape 2c-5a) » dit ce qui change DE FOND
(une donnée collectée de plus, une phrase de la CGU) et « LA MÊME LIMITE »
(aucun écran ne fait encore ré-accepter les conditions). 2c-5b la remonte. Une
date du lendemain ne se refuse par aucun contrôle : elle se tient au commit
(la leçon de 2b-5).

### 6.5 Au juriste (à joindre à « Au juriste », `docs/A-FAIRE.md`)

Rien ne bloque un devis d'essai ; tout est à relire avant un vrai devis,
comme J-V1.

- **J-C1** — que vaut, contre un client particulier, la note « accepté » de
  l'artisan (C. civ. 1363) ? un courriel du client « je valide » (1366, 1362) ?
- **J-C2** — « N jours à compter de la date du devis » : le jour du devis
  compte-t-il ? une fin un dimanche ou un jour férié est-elle prorogée ? (T7 :
  date + N, la lecture la plus tardive des deux, sans prorogation)
- **J-C3** — un accord arrivé après la fin de validité : une offre nouvelle du
  client (1118 al. 3) ? (Q3)
- **J-C4** — une acceptation qui choisit des options est-elle « dans les termes
  de l'offre » (1118) ? le « Bon pour accord … d’un montant de … » imprimé porte
  le total sans les options
- **J-C5** (réécrite, DROIT-2) — « Ce devis fait suite au devis n° … » est-il
  neutre ? « remplace », imprimé avant la fin de l'ancienne offre, en est-il
  la rétractation (1116 al. 1 et 2 ; al. 3 pour la responsabilité) ? (Q5)
- **J-C6** — changer un devis accepté : un avenant (1193), quelle forme ?
- **J-C10** — Opus doit-il empêcher la suppression d'un devis noté accepté, ou
  seulement avertir ? (Q4)
- **J-C11** — un refus met-il fin à l'offre ? un client qui a refusé peut-il
  encore accepter avant la fin de validité ? (T3 : Opus le permet ; T32 : la
  suppression d'un devis refusé ne dit rien de plus)
- **J-C12** — un contrat accepté puis rétracté : combien de temps le garder ?
  faut-il une réponse « rétracté » ?
- **J-C15** (nouvelle, DROIT-1, DROIT-19) — quand l'artisan accepte la réponse
  tardive de son client : quelle est la date du contrat ? quelle forme pour son
  acceptation (un message suffit-il, faut-il une nouvelle version) ?
- **J-C16** (nouvelle, DROIT-8) — un accord de vive voix, hors établissement
  ou à distance : L. 221-9, L. 221-13, L. 242-1 — le contrat est-il nul faute
  d'écrit ?
- **J-C17** (nouvelle, DROIT-10) — les lignes « réparation urgente » d'une
  nouvelle version : l'urgence d'origine vaut-elle encore ? (Opus ne les
  recopie pas)
- **J-C18** (nouvelle, DROIT-9) — appeler un client qui a demandé un devis pour
  le relancer est-il un démarchage téléphonique interdit (L. 223-1, en vigueur
  le 11/08/2026) ? et le relancer par courriel (L. 34-5 du code des postes et
  des communications électroniques, NON LU) ?
- **J-C19** (nouvelle) — « des modifications demandées » met-il fin à
  l'offre, comme un refus ? (Q5 = C)
- **J-C20** (nouvelle) — L. 223-2 a deux phrases : quand un professionnel
  recueille le téléphone d'un consommateur — dans le carnet de clients, ou
  par une demande de devis —, il l'informe que toute sollicitation
  commerciale par téléphone suppose son consentement préalable (sauf un
  contrat en cours) ; et quand ce recueil se fait à la conclusion du contrat,
  le contrat mentionne qu'il est interdit de démarcher un consommateur par
  téléphone sans son consentement préalable. Qui informe, et où, avec Opus ?
  Le devis doit-il porter la mention ? (LU L. 223-2, vigueur 11/08/2026, en
  relisant L. 223-1)
- pour la purge, plus tard : **J-C7** (Opus sous-traitant peut-il imposer
  l'effacement à un an ? le départ ? un devis payant payé ?), **J-C8**
  (L. 213-1 et un devis signé renvoyé par courriel), **J-C9** (L. 123-22 et un
  devis accepté) ;
- et, toujours : **J-V1** (vente ou service ?), dont dépend toute date de
  rétractation (T28).

---

## 7. Les contrôles

### 7.1 `scripts/verifier-devis.mjs` — deux sections, « 2c-5a » et « 2c-5b »

- **le miroir FAIT TOURNER** (`devis-demo.js`) : `finDeValidite` dans trois
  fuseaux (Paris, les Antilles, Kiritimati) et sous deux horloges fausses, sur
  les paires LITTÉRALES de l'essai (le dernier jour, le lendemain, le
  31/12/2025 à 23 h 30 UTC, le 29/02/2028, les deux changements d'heure)
  (CONTROLES-6) ; `zoneDe` pour chaque ligne de la règle ; `bornesDeLAccord` ;
- **`reponse-devis.js` FAIT TOURNER** : chaque mise en forme, `zoneParDefaut`,
  `etatInitialDeLaReponse` (rien de choisi), `bornesDuCalendrier` ;
- **`note_le` voyage intacte** (CONTROLES-5) : `rowToReponse` la garde comme
  une CHAÎNE, et le contrôle fait tourner la lecture PUIS le filtre de
  `changerLaReponse` et de `retirerLaReponse` avec une valeur à six décimales
  (le modèle de `verifier-postes`, LU l. 1828-1845, l. 2225-2238) ; le jumeau
  aussi ; aucun `new Date(` sur `note_le` dans `src/` (lecture de l'arbre) ;
- **les écritures** : la forme de `noterLaReponse` (un `insert`), de
  `changerLaReponse` et de `retirerLaReponse` (le filtre sur `note_le`,
  `.select()` et pas `.single()`) ; aucune colonne hors des droits ; aucun
  `upsert` sur `devis_suites` ;
- **les textes** : `TEXTES_DE_LA_REPONSE` mot pour mot (une copie en toutes
  lettres) ; aucune clé que rien ne rend ;
- **la base, lue dans `schema.sql`** : les formes ENTIÈRES de `fin_de_validite`,
  `borne_de_l_accord`, `zone_de`, `rangement_de`, `rangement_du_devis`,
  `tient_la_suite_du_devis`, `mes_devis_en_liste` (recopiée EN LE DISANT,
  l. 6062) et, en 2c-5b, de `tient_la_version_du_devis` et `refaire_devis` ;
  `now()` UNE fois dans chaque corps qui le lit ; le test « à ranger » écrit à
  l'identique dans la liste et dans `rangement_du_devis` ;
- **`devis.statut` reste `brouillon` / `remis`** : `devis_statut_check`
  (l. 4541-4558), `STATUTS` (l. 4162), `ETATS_DE_LA_LISTE` (l. 18232)
  inchangés ; aucune écriture de `statut: 'accepte'` ou `'refuse'` dans `src/`,
  sous ses trois formes (le littéral, une variable, le raccourci `{ statut }`),
  le contrôle éprouvé par un sabotage de chaque forme (CONTROLES-13 : un
  contrôle qui ne trouve jamais rien s'éprouve en lui donnant ce qu'il cherche) ;
- **le graphe des imports** : `zoneDe`, `finDeValidite`, `bornesDeLAccord`
  importées seulement par `devis-demo.js` et les contrôles (S17) ;
- **la fiche** : 4b.17 et 4b.19 recopiés (T20), en le disant ;
- **(2c-5b)** chaque colonne de `devis` ET de `devis_lignes` classée « copiée »,
  « remise à sa valeur de départ » ou « jamais copiée », calculée depuis
  `schema.sql` ; `refaire_devis` copie exactement la liste « copiée » ;
  l'identifiant de la nouvelle version vient de `nouvelIdentifiant` et est
  gardé jusqu'à la réussite ; aucun bouton « Faire une nouvelle version » sur
  un devis noté accepté (lecture de l'arbre de la fiche).

### 7.2 `scripts/verifier-legal.mjs`

- la règle de vocabulaire de 2c-5 et `PERMISES_2C5` (§6.3), éprouvée par chaque
  mot interdit ;
- la CGU « Vos devis » mot pour mot, la phrase nouvelle à sa place (§6.2) ;
- « LA COLLECTE NOMME LES DEVIS, colonne par colonne » (l. 1549-1550,
  l. 3225-3234) étendue aux colonnes de `devis_suites` et, en 2c-5b, aux trois
  colonnes de `devis`, EN LE DÉCIDANT ;
- `DEVIS_NOMME` (l. 835) et `CLASSEMENT` (l. 2842) : `devis_suites` y est
  rangée EN LE DÉCIDANT (le trait de soulignement est une lettre de mot) ;
- `LISTES` (l. 934-993) : les fonctions nouvelles qui lisent les tables du
  devis y entrent, avec leur raison ;
- la règle des durées (l. 1539-1547) et « Combien de temps » (l. 1534-1537)
  restent telles quelles, et passent sur les textes nouveaux.

### 7.3 Les contrôles FERMÉS qui changent (CONTROLES-3, BASE-13)

Chacun est une décision figée : annoncé, il se met à jour avec sa raison,
dite dans le message du commit ; découvert en route, il se « réparerait »
pour passer au vert.

| contrôle | ligne | ce qui change | sous-étape |
|---|---|---|---|
| `verifier-devis` 12 bis — la liste fermée des `add column` | l. 3533 | les trois colonnes `remplace_*` (et, si Q6 = B, aucune : `accepte_une_fois_le` est sur `devis_suites`, une table neuve) | 5b |
| `verifier-devis` 12 ter — qui ÉCRIT les tables du devis, dans TOUT le fichier | l. 3705-3813 | `refaire_devis` : ses DEUX ordres d'écriture (`insert into public.devis`, `insert into public.devis_lignes … select`) comparés ENTIERS, comme `valider_devis` | 5b |
| `verifier-devis` — la liste fermée des `grant` / `revoke` | vers l. 4958 | ceux de `devis_suites`, des fonctions nouvelles, et le `grant insert (remplace_id)` | 5a, 5b |
| `verifier-devis` — `DROITS_DU_DEVIS` | l. 4917 | `devis_suites` | 5a |
| `verifier-devis` — `DROITS_DE_COLONNE` | l. 3298, l. 5810-5835 | `remplace_id`, seule exception NOMMÉE du droit `insert` | 5b |
| `verifier-devis` — « le seul écrivain » et l'interdiction d'`upsert` | l. 5837-5885 | étendus à `devis_suites` (CONTROLES-4) | 5a |
| `verifier-devis` — `FERMEE`, les fonctions `security invoker` qui nomment les tables du devis | l. 5049 | `rangement_du_devis`, `tient_la_suite_du_devis`, `mes_devis_en_liste` (déménagée), puis `tient_la_version_du_devis`, `refaire_devis` | 5a, 5b |
| `verifier-devis` — la forme de `mes_devis_en_liste` | l. 6062 | recopiée, en le disant | 5a, 5b |
| `verifier-devis` — `rangerDansMesDevis` | l. 19130-19163 | les brouillons seulement, `totaux` ajusté (T40) | 5a |
| `verifier-devis` — 4b.17 et 4b.19 | l. 24361, l. 24466 ; l. 24569, l. 24836 | l'ordre des boutons ; un import (T20) | 5a, 5b |
| `verifier-legal` — `LISTES`, `CLASSEMENT`, `DEVIS_NOMME`, la CGU, `PHRASES_2C4` | §7.2, §6.2 | comme dit | 5a, 5b |
| `verifier-legal` — `EMPREINTES_2C4` | l. 4947-4958 | « Pourquoi, et sur quelle base », « Ce que nous ne collectons pas », « Les clients que vous enregistrez » | 5a |
| `verifier-legal` — les empreintes des sections | l. 2523-2699 | « Ce que nous collectons », « Combien de temps », `CE_QUI_EST_GARDE` | 5a, 5b |
| `verifier-legal` — la copie figée de la branche du contrat | l. 1826 | DROIT-17 | 5a |
| `verifier-lectures` — les fonctions `security definer` | l. 1056-1080 | **inchangée** (T11) | — |
| `verifier-lectures` — l'empreinte de `mes_donnees` | l. 1309 | la clé `reponses_a_mes_devis` | 5a |
| essai 51d — J1 quater, les clés de l'export | l. 512 | 53 → 54, et le contrôle de T39 | 5a |
| essai 56 — l'ordre de la liste | cas 6 d | refigé, en le disant | 5a |
| `verifier-atelier` — `FIGES` | l. 513 | `{38, 10, 3}`, puis `{39, 11, 3}` | 5a, 5b |
| `verifier-atelier` et `lire-exports` — le plafond [Q7 = A] | l. 244, l. 394 ; l. 163 | 8 327 733, les trois ensemble | avant 5a |

### 7.4 Les autres contrôles

- **`verifier-etats`** : les phrases d'OP035 et d'OP036 en toutes lettres ;
  refus définitifs ; aucun `e.message` affiché ;
- **`verifier-imports`** : `reponse-devis.js` n'importe que des fichiers purs ;
  `ReponseDuDevis.js` ne charge aucun module natif ; le graphe de S17 ;
- **`verifier-demo`** : les graines de 2c-5 sans nom réel ni numéro attribué ;
- **`verifier-cibles`** : les cases de la grille et les boutons d'au moins
  44 points ;
- **`verifier-atelier`** : le cliquet du linter (32) ; aucune alerte
  `no-undef`.

### 7.5 Les parités, et `npm run essais-sql`

- **`parite-cas-validation`** (`scripts/generer-cas-validation.mjs`) rejoue les
  gestes nouveaux par les VRAIES fonctions (noter chacune des trois réponses,
  changer, retirer, chaque détail d'OP035, une écriture tardive, `zone_de` et
  `rangement_du_devis` pour chaque case ; en 2c-5b, « Faire une nouvelle
  version », OP036, la case d'une ancienne version), puis par les jumeaux.
  **Les dates y sont RELATIVES** (CONTROLES-1, BASE-5 : sinon GitHub rougit le
  LENDEMAIN, MESURÉ par la critique) : toute date du jour réduite à sa forme
  `J`, `J+30`, `J-40` avant d'être rangée ; la garde d'écriture du générateur
  (LU l. 662-673) refuse aussi une date SEULE (« AAAA-MM-JJ ») ; le jumeau
  reçoit le jour du cas, jamais l'horloge ; et le contrôle se rejoue sous
  libfaketime, à +1 et à +40 jours, sans rougir ;
- **`parite-cas-instantane`** (2c-5c) : régénérée par la vraie fonction en
  version 4 ;
- **`npm run essais-sql`** : 49 entrées aujourd'hui, 51 après 2c-5a, 53 après
  2c-5b ; `--comme-github` après chaque commit qui touche `supabase/`.

### 7.6 `scripts/lire-exports.mjs` (le job `verifier` de GitHub)

- le plafond, selon Q7 ; la règle des 15 000 inchangée ;
- une marque des textes de 2c-5 (« Qu’a répondu votre client ? », en UTF-16)
  DANS le `.hbc` iOS publié ; `zoneDe` et les graines de la démonstration
  ABSENTES du paquet publié (une marque prise dans une CHAÎNE de
  `devis-demo.js`, la règle de M0).

### 7.7 Au navigateur (hors de `npm run verifier`)

- **`mesure-devis`**, en démonstration, en vrais événements tactiles, à
  393 × 852 et à 320 × 568 : la grille (96 points, chaque case de 44 au moins,
  les nombres, la case par défaut, le retour à la case du devis, la liste qui
  défile jusqu'à lui) ; la bande « à ranger » ; chaque mention de carte (170
  points au plus) ; une case coupée et sa phrase ; la fiche (les deux lignes,
  la place du bouton plein à 320 × 568) ; le mode de la réponse (rien de
  choisi, « Hier » fermé et sa phrase, les jours fermés du calendrier COMPTÉS
  des deux côtés, le pied fixe) ; noter, changer (la confirmation), retirer (la
  case nommée) ; un refus OP035 (une réponse fabriquée par une route) ; (2c-5b)
  « Faire une nouvelle version » qui ouvre la saisie avec ses phrases ;
- **la mesure du coût de la liste** (CONTROLES-7) : 1 000, 5 000 et 20 000
  devis sous la RLS, sur PostgreSQL 16, hors de l'oracle, dite dans le message
  du commit ;
- **un exemple ajouté à « Mes devis » change, DANS LE MÊME COMMIT, l'oracle
  des exemples** (« Exemple : nouvelle version », 2c-5c ; et le déménagement
  des exemples en pied de liste, 2c-5a) ;
- **(2c-5c)** `mesure-apercu` : la phrase sous le numéro dans les trois
  présentations ; `verifier-apercu` : A.6, B.15 (C1 : la preuve, par un
  script, qu'aucun document ne change ; C2 : refigée sous la composition
  montée), les références des pages (les cas existants identiques, le cas
  « nouvelle version » ajouté par `--figer-reference`), H.6 (onze empreintes
  inchangées, une douzième) ; `verifier-mentions` : la phrase dans `OPUS`.

---

## 8. Le banc de sabotages prévu

Chaque sabotage se pose dans un `git clone` sous `/dev/shm` (jamais dans le
dépôt ; on arrête ce qu'on a lancé par son numéro, jamais `pkill -f`), puis se
rejoue ; il doit être refusé par la vérification visée. Un sabotage à deux
écritures se joue sous les DEUX. Puis les NEUTRALISATIONS (le défaut ET la
vérification qui le garde, retirés ensemble) disent ce qui n'a qu'une garde.
Le banc se joue après la construction de chaque sous-étape, avant sa
relecture. « Vu seulement par le catalogue » veut dire qu'aucun client ne peut
le voir : la vérification est une lecture du catalogue dans l'essai.

| n° | défaut posé | sous-étape | qui doit le refuser |
|---|---|---|---|
| S1 | `accepte` ajouté à `devis_statut_check` (dans la section 49, puis hors d'elle) | 5a | `verifier-devis` l. 4541-4558 (dans la section 49) ; la règle « chaque contrainte retirée et reposée une fois, dans la section 49 » (hors d'elle, MESURÉ par la critique) ; essai 55 |
| S2 | une colonne `suite` sur `devis`, écrite sur un devis validé | 5a | essai 57 (OP003) ; 12 bis (MESURÉ par la critique) |
| S3 | `note_le` dans le droit `insert` | 5a | essai 57 (42501) ; `verifier-devis` (les droits) |
| S4 | le déclencheur garde le `note_le` envoyé | 5a | essai 57, en écrivant comme `postgres` (un client est refusé avant, par le droit de colonne) |
| S5 | la borne `futur` retirée | 5a | essai 57 (les fonctions pures à des jours écrits) ; parité |
| S6 | la borne `avant` jugée au jour d'UTC (`remis_le::date`) | 5a | essai 57 (le devis du 31/12/2025 à 23 h 30 UTC) |
| S7 | [Q3 = B] la borne `caduc` écrite `>=` (le dernier jour refusé) | 5b | essai 49-refaire ; `verifier-devis` |
| S8 | la fin de validité = jour + N − 1 : (a) dans la base et le miroir ensemble ; (b) dans le miroir seul | 5a | (a) les paires LITTÉRALES de l'essai et de `verifier-devis` ; (b) la parité |
| S9 | `finDeValidite` du miroir par `new Date('AAAA-MM-JJ')` | 5a | `verifier-devis` (les Antilles rendent la veille) |
| S10 | OP035 `non_range` retiré | 5a | essai 57 |
| S11 | la réponse d'un brouillon acceptée | 5a | essai 57 |
| S12 | la politique écrite `to public` | 5a | vu seulement par le catalogue : essai 57 (`pg_policies.roles = {authenticated}`) |
| S13 | `revoke all … from anon` retiré | 5a | vu seulement par le catalogue : essai 57 ; `verifier-devis` (les droits) |
| S14 | la clé étrangère réduite à `devis_id` seul | 5a | vu seulement par le catalogue : essai 57 (les colonnes de la clé dans `pg_constraint`) — un client est refusé avant, par le déclencheur |
| S15 | la clé `on delete restrict` | 5a | essai 57 (la suppression du devis) ; `essais-suppression-compte` |
| S16 | la règle de la case réordonnée (la validité avant la réponse) : (a) dans `zone_de` ; (b) dans le miroir seul | 5a | (a) essai 57 ; `verifier-devis` (la forme) ; (b) la parité |
| S17 | « Mes devis » recalcule la case au téléphone au lieu de lire `rangement.zone` | 5a | `verifier-devis` (le graphe des imports) — invisible en démonstration, où le miroir rend la même case |
| S18 | les totaux comptés APRÈS la coupe | 5a | essai 57 (une case coupée) |
| S19 | une valeur nouvelle d'`etat` (`accepte`) rendue par la liste | 5a | `verifier-devis` (la forme, `ETATS_DE_LA_LISTE`) ; essai 56 |
| S20 | la coupe redevenue GLOBALE (201) | 5a | essai 57 (une case vidée par la coupe) ; `verifier-devis` (la forme) |
| S21 | l'export sans `reponses_a_mes_devis` | 5a | essai 57 ; essai 51d (J1 quater, et le contrôle de T39) |
| S22 | une fonction `security definer` pour noter | 5a | `verifier-lectures` (la liste fermée) ; essai 49 (cas 27 b) |
| S23 | `retirerLaReponse` sans le filtre `note_le` | 5a | `verifier-devis` (la forme et l'exécution) |
| S24 | le mode pré-choisit « Aujourd’hui » | 5a | `verifier-devis` (l'état initial) ; `mesure-devis` |
| S25 | « signé électroniquement » ou « horodaté » dans un texte de 2c-5 | 5a | `verifier-legal` (la règle de 2c-5) |
| S26 | « dix ans » près de « devis » | 5a | `verifier-legal` (l. 1539-1547) |
| S27 | un mot changé dans la CGU | 5a | `verifier-legal` (mot pour mot) |
| S28 | un `api.<nom>` ou un effet de plus dans la fiche, sans recopie | 5a | 4b.19 |
| S29 | OP035 qui propose « Réessayer » | 5a | `verifier-etats` |
| S30 | un jumeau `zoneDe` qui diverge de la base | 5a | la parité |
| S31 | `refaire_devis` copie `chantier_neuf_conso`, ou `urgence`, ou `acompte_a_la_signature` | 5b | essai 49-refaire ; `verifier-devis` (la classification) |
| S32 | `refaire_devis` oublie une colonne copiée (ex. `dechets_lieux`) ; (forme 2) une colonne ajoutée à `devis` ou à `devis_lignes` sans être classée | 5b | essai 49-refaire ; `verifier-devis` |
| S33 | « Faire une nouvelle version » permis sur un devis noté accepté | 5b | essai 49-refaire (OP036 `accepte`) ; `verifier-devis` (aucun bouton) |
| S34 | `refaire_devis` rattrape OP020 et fait la version sans le lien | 5b | essai 49-refaire (OP036 `blocage`, aucune ligne laissée) |
| S35 | `remplace_id` avec une clé `on delete set null` | 5b | essai 49-refaire (supprimer l'ancienne quand la nouvelle est validée : OP003) |
| S36 | `remplace_numero` dans le droit `insert` | 5b | essai 49-refaire (42501) ; `verifier-devis` |
| S37 | l'index de `remplace_id` non unique | 5b | procédure `refaire-deux-fois` |
| S38 | `refaire_devis` rend une seconde version quand `p_nouveau` diffère | 5b | essai 49-refaire (le renvoi) ; procédure |
| S39 | (2c-5c) la phrase imprimée sur toutes les pages | 5c | B.15 et les références ; `verifier-mentions` |
| S40 | (2c-5c) `VERSION_INSTANTANE` monté sans le triplet | 5c | `verifier-apercu` (K.5, A.6) ; essai 55 (OP028, OP033) |
| S41 | `note_le` posée à l'INSERTION seulement | 5a | procédure `reponse-tardive` ; essai 57 (la date après une modification) |
| S42 | le filtre `pro_id` de `rangement_du_devis` retiré | 5a | essai 57 (l'enveloppe `security definer`) — sous la RLS, une mutation équivalente |
| S43 | la case de la liste différente de celle de `rangement_du_devis` (le test « à ranger » changé d'un côté) | 5a | essai 57 (les deux comparées pour chaque devis) ; `verifier-devis` (les deux expressions identiques) |
| S44 | `refaire_devis` laisse une horloge refusée à la première écriture de l'artisan (OP015) | 5b | essai 49-refaire (une écriture de l'artisan juste après) |
| S45 | un devis noté accepté dont le document redevient « à ranger » : la case `accepte` passe avant la bande | 5a | essai 57 (la bande) ; `verifier-devis` (l'ordre de `zone_de`) |
| S46 | la seconde garde (`ancien_accepte`) retirée | 5b | essai 49-refaire (le scénario de BASE-2) |
| S47 | la seconde garde limitée aux appels directs (`pg_trigger_depth() > 1`) | 5b | essai 49-refaire (par `valider_devis`) |
| S48 | `ordre` non renuméroté | 5b | essai 49-refaire (l'ORDRE des lignes) |
| S49 | une date seule (« AAAA-MM-JJ ») rangée dans `cas-validation.json` | 5a | la garde du générateur ; libfaketime +1 jour |
| S50 | `zone_de` appelée deux fois par ligne dans la liste | 5a | la mesure du coût (hors `npm run verifier`), et la forme figée |
| S51 | `note_le` converti par `new Date()` dans `rowToReponse` | 5a | `verifier-devis` (l'exécution à six décimales) |
| S52 | la date et la façon gardées hors `accepte` (le déclencheur ne vide plus) | 5a | essai 57 (la contrainte refuse en modification ; BASE-6) |

**Les neutralisations** (la vérification visée retirée avec le défaut) :
S3, S5, S8 (a), S10, S16 (a), S17, S23, S24, S31, S34, S41, S43, S46, S51 —
quatorze, listées. Une neutralisation qui reste verte dit que sa vérification
est la SEULE garde : le compte rendu du banc la nomme.

---

## 9. L'essai sur la vraie base

Pour chaque sous-étape, après sa migration : avec l'accord du propriétaire,
Opus fermé, par le chemin de l'application (`curl`, la clé publiable et le
jeton de chaque compte ; le navigateur par `page.route`), trois comptes
jetables `…@exemple-opus.test` à Brest — un artisan A (régime réel), un
artisan B, un particulier P —, les deux preuves SIRET d'essai déjà en base
(SIRET fictifs) réécrites pour eux, avec l'accord du propriétaire ;
`enregistrer_vues` neutralisé ; aucun jeton journalisé ; **chaque comparaison
garde ses DEUX côtés (des empreintes SHA-256), jamais un booléen seul** ; les
écritures de devis avec un numéro en millisecondes croissant. Les devis de A
se valident au navigateur (la chaîne s'arrête à « Son document se fabrique
sur iPhone »), puis leur document part par `curl`, comme l'iPhone, et
`ranger_le_document` (la méthode de l'essai de 2c-3b-4b). Le journal est
contrôlé par un second agent, sans faire confiance à l'auteur.

### 9.1 2c-5a

1. un visiteur sur `devis_suites`, `rangement_du_devis` et la liste : **401 ·
   42501** ;
2. A valide et range trois devis, en valide un quatrième sans le ranger, garde
   un brouillon ; `mes_devis_en_liste` : les cases, l'ordre, les `totaux`, les
   valeurs d'`etat` d'avant, la bande ; et `rangement_du_devis` de chaque devis
   rend la même case ;
3. **la fin de validité, des deux côtés, journalisée** : celle que rend la
   base, et `fin_de_validite` recalculée à la main sur `remis_le` relu ;
4. **au navigateur**, A note « Accepté » (aujourd'hui, par écrit) : une
   écriture dans `devis_suites`, la ligne rendue, la case « Acceptés », la fiche
   qui dit le jour et la façon, `note_le` posée par la base ;
5. **au navigateur**, A CHANGE la réponse (la confirmation), puis la RETIRE
   (la confirmation nomme « En attente ») : les filtres `note_le=eq.…` relevés
   dans les requêtes, la chaîne envoyée égale à celle que la base a rendue
   (CONTROLES-12) ;
6. par `curl` : `note_le` envoyé → **403 · 42501**, la requête entière ;
   `accord_le` avant la validation → **OP035 `avant`** ; demain → **OP035
   `futur`** ; sur le devis « à ranger » → **OP035 `non_range`** ; sur le
   brouillon → **OP035 `non_valide`** ; un refus avec une date d'accord → la
   base la vide (BASE-6) ; `accepte` sans façon → **`devis_suite_accord_check`** ;
7. une modification avec un `note_le` périmé → **0 ligne** — par `curl`, et
   AU NAVIGATEUR (une route qui retarde la requête de « Changer » jusqu'après
   une autre écriture : 0 ligne, la phrase `entreTemps`, la fiche relue ;
   CONTROLES-12) ; l'AJOUT tardif
   (une réponse insérée après un retrait) → elle revient : dit, et retirée de
   nouveau ;
8. **un accord « tardif » simulé** [Q3 = A] : impossible sur la vraie base le
   jour même (rien ne peut vieillir un devis validé) ; la confirmation `tardif`
   s'éprouve au navigateur par une réponse fabriquée (une route qui rend un
   `rangement` à la validité finie), et la règle par l'essai SQL ;
9. B lit, change, retire la réponse de A → `[]`, 0 ligne ; il en pose une sur
   le devis de A → OP035 `non_valide` ; `rangement_du_devis` d'un devis de A →
   **OP027** ; P : rien ;
10. un devis de A supprimé : sa réponse part ; l'export de A porte
    `reponses_a_mes_devis` (54 clés), celui de B rien de A ;
11. le ménage par le chemin de l'application ; le relevé de fin, par la forme.

**Ce que la vraie base ne permet PAS de jouer le jour même** : la validité
finie (une validité vaut au moins 1 jour, et le figeage refuse de toucher
`remis_le`) ; donc ni « Sans suite », ni l'accord tardif réel [ni `caduc`, si
Q3 = B]. Éprouvés par les fonctions pures aux jours écrits (§4.11), la
démonstration et des réponses fabriquées au navigateur. Dit comme tel.

### 9.2 2c-5b

1. A fait une nouvelle version d'un devis en attente : `refaire_devis` rend
   l'objet ; la version relue par l'API égale l'ancienne, colonne classée par
   colonne classée et ligne par ligne, dans le même ORDRE (empreintes des deux
   côtés), sauf ce qui ne se copie pas ; une ligne urgente de l'ancienne est
   faux dans la nouvelle, et `urgences_retirees` le dit ;
2. A écrit aussitôt une ligne dans le brouillon : acceptée (aucun OP015) ;
3. un second appel, avec un autre `p_nouveau` : la MÊME version ;
4. sur un devis noté accepté : **OP036 `accepte`** ;
5. **le scénario de BASE-2** : une nouvelle version préparée, PUIS l'ancienne
   notée « Accepté », PUIS la validation de la nouvelle → **OP036
   `ancien_accepte`**, rien de validé ; la note retirée, la validation passe :
   le numéro suivant du compteur de A ;
6. l'ancienne, dont la validité court encore, reste dans « En attente » avec
   « Une version plus récente existe » ; sa fiche dit « … validée le … —
   l'ouvrir » ;
7. l'ancienne supprimée : la nouvelle, validée, reste intacte (aucun OP003) et
   garde `remplace_numero` ; sa fiche dit « (supprimé d’Opus) » ;
8. P dépose une demande, A l'accepte, fait un devis lié, le valide et le
   range ; P bloque A ; « Faire une nouvelle version » → **OP036 `blocage`**, et
   rien n'est préparé ;
9. le ménage ; le relevé de fin.

### 9.3 2c-5c

1. l'aperçu d'une nouvelle version : la phrase sous le numéro, dans les trois
   présentations ; l'aperçu d'un devis ordinaire : la même page qu'avant
   (empreintes des deux côtés) ;
2. `rendus_acceptes()` porte les triplets ; la nouvelle version se valide (le
   triplet nouveau) ;
3. le relevé de fin.

---

## 10. Les questions de l'iPhone

À poser au propriétaire après le `git pull` de chaque sous-étape, dans Opus
Dev, sur la vraie base, **sur des brouillons d'essai créés exprès**, envoyés à
lui-même s'il les envoie. **Avant** : chaque devis d'essai validé prend un vrai
numéro pour toujours (`DEV-2026-0003` avant le 1er janvier, `DEV-2027-0001`
après) ; son attestation décennale n'est plus valable au 26/01/2027 : répondre
« Non » à la question décennale, ou ranger d'abord la nouvelle (§1.3).

### 10.1 Après 2c-5a

1. « Mes devis » : vois-tu les six cases sur deux rangées, avec leurs nombres,
   SANS faire défiler, la première carte visible en dessous ?
2. Le devis d'essai validé et rangé est-il dans « En attente », avec « Valable
   jusqu’au … » ? Ouvre-le puis reviens : es-tu toujours dans « En attente »,
   sur ce devis ?
3. « Nouveau devis », puis reviens : le brouillon est-il dans « Brouillons »,
   et es-tu sur cette case ?
4. Sur la fiche : « Validé le … · valable jusqu’au … (30 jours) », puis
   « Aucune réponse notée » ? « Envoyer à votre client » et « Rouvrir le
   document » sont-ils toujours là, et marchent-ils comme avant (ouvre la
   feuille de partage, puis touche « Annuler ») ?
5. « Noter la réponse de votre client » : l'écran « Qu’a répondu votre
   client ? » s'ouvre-t-il, rien de choisi ? « Enregistrer » est-il visible
   en bas, sans faire défiler ?
6. Sur un devis validé AUJOURD'HUI : « Accepté », puis « Une autre date » :
   seul aujourd'hui est-il ouvert, et « Hier » est-il fermé, avec sa phrase ?
   Puis, deux jours au moins après la validation d'un devis d'essai : les
   jours avant sa date et après aujourd'hui sont-ils fermés, ceux d'entre les
   deux ouverts (CONTROLES-14 : un devis du jour ne distingue pas les deux
   bornes) ?
7. « Aujourd’hui », « Par écrit (e-mail, SMS…) », « Enregistrer » : le devis
   passe-t-il dans « Acceptés » ? La fiche dit-elle « Vous l’avez noté accepté
   le … : accord du …, par écrit. » ?
8. Change la réponse en « Refusé » : la confirmation dit-elle « … changer la
   note ne le défait pas » ? Puis « Retirer la réponse notée » : la
   confirmation nomme-t-elle « En attente » ?
9. En mode avion, « Enregistrer » : le message est-il en français, et rien
   n'a-t-il changé ?
10. Avec VoiceOver (facultatif) : la carte d'un devis dit-elle sa mention
    (« Valable jusqu’au … ») ?
11. Supprime le devis d'essai : la confirmation dit-elle « Si votre client
    l’a déjà, le supprimer d’Opus ne retire pas votre offre… » ?
12. *(facultatif, DEUX jours plus tard)* un devis d'essai validé et rangé
    avec une validité de 1 jour : est-il passé dans « Sans suite », avec
    « Validité finie le … » ?
13. Dans la feuille de partage d'« Envoyer à votre client » (2c-4) : vois-tu
    « Enregistrer dans Fichiers » ? (la réponse décide si un texte peut un jour
    le citer ; aujourd'hui aucun ne le fait, ECRAN-17)

### 10.2 Après 2c-5b

1. Sur la fiche d'un devis d'essai en attente : vois-tu « Faire une nouvelle
   version » ? Touche-le : la confirmation, « Préparation de la nouvelle
   version… », puis la saisie avec « Nouvelle version du devis n° … » en tête et
   les mêmes lignes, dans le même ordre ?
2. Si l'ancien avait une ligne « réparation urgente » : la saisie dit-elle
   qu'elle n'est pas reprise ?
3. Reviens sur l'ancien : le bouton dit-il « Ouvrir la nouvelle version », et
   rouvre-t-il le même brouillon ?
4. Change une ligne, valide la nouvelle version : un nouveau numéro ? L'ancien
   est-il toujours dans « En attente », avec « Une version plus récente
   existe » ?
5. Sur un devis noté accepté : « Faire une nouvelle version » est-il absent,
   et la phrase « Noté accepté : pour des travaux en plus, faites un nouveau
   devis. » est-elle là ?
6. Supprime l'ancien : la nouvelle version s'ouvre-t-elle toujours, avec
   « (supprimé d’Opus) » ? Puis supprime-la (deux numéros consommés, à dire).

### 10.3 Après 2c-5c

1. L'aperçu de la nouvelle version porte-t-il « Ce devis fait suite au devis
   n° … du … » sous son numéro, dans les trois présentations ?
2. L'aperçu d'un autre brouillon : la même page qu'avant ?
3. « Exemple : nouvelle version » → « Détails de la fabrication » : les onze
   codes d'avant inchangés, et le douzième égal à celui calculé ici ?

---

## 11. Le poids

- **Aujourd'hui** : le `.hbc` iOS publié pèse **8 201 642 octets** (GitHub,
  `ac1e2f5` ; `src/` n'a pas changé depuis, MESURÉ lecture 2 §7.1), soit
  **26 091 sous l'alarme** de 8 227 733, et **11 091 au-dessus de la règle
  « sous 15 000 octets, on prévient AVANT »**.
- **Ce que 2c-5 coûtera** (DÉDUIT, par comparaison : « Mes devis » en trois
  états et la fiche, en 2c-3b-4a, ont coûté +47 059) :

  | sous-étape | estimation | ce qui pèse |
  |---|---|---|
  | 2c-5a | 28 000 à 45 000 | la grille, la bande, le mode de la réponse, la propriété `maximum` du calendrier, le bloc de la fiche, une soixantaine de textes (deux octets par caractère accentué en UTF-16), l'API ; le miroir, lui, ne pèse rien (`__DEV__`) |
  | 2c-5b | 10 000 à 20 000 | le bouton, sa confirmation, l'attente, les trois phrases de la saisie, l'API |
  | 2c-5c | 2 000 à 5 000 | une phrase et sa place dans la composition |
  | **total** | **40 000 à 70 000** | la taille du `.hbc` n'est pas additive (des sauts de ±11 000 octets pour un seul littéral, mesurés en M1 bis) |

- **Ce qui ne pèse rien** sur le téléphone : le SQL, les essais, les contrôles,
  le miroir, les graines et les jumeaux de la démonstration, les exemples
  d'Opus Dev.
- **Donc** : 2c-5a franchira l'alarme : **la décision se prend AVANT la
  construction** (Q7). Si Q7 = A, l'alarme passe à 8 327 733 (environ 126 000
  de marge, puis 55 000 à 85 000 après 2c-5) ; si la marge retombe sous
  15 000 un jour, on prévient de nouveau AVANT.
- **La mesure** : au début de 2c-5a, puis à chaque sous-étape — les quatre
  exports et `lire-exports`, `--clear`, le vrai `node_modules` (jamais un lien),
  un `TMPDIR` sous `/dev/shm`, le même d'une mesure à l'autre (Hermes écrit ce
  chemin dans le `.hbc`, la leçon de 2c-3b-4b).

---

## 12. Les risques, et ce qui ne se vérifie pas ici

### 12.1 Ce qui pourrait arrêter une sous-étape

- **le poids** (Q7) ;
- **une lecture d'un devis en cours** pendant la migration B (ACCESS
  EXCLUSIVE sur `devis`) : 55P03 en 5 s, rien d'appliqué, Opus fermé ;
- **le coût de la liste** au-delà de quelques milliers de devis : mesuré à la
  construction (§7.7) ; si la règle ensembliste ne suffit pas, une lecture par
  case (une fonction neuve) se défendrait — une décision à part ;
- **la migration C** casse l'aperçu de l'ancienne application jusqu'au
  `git pull` (§3.4).

### 12.2 Ce qui pourrait tromper sans rien casser

- **un artisan qui note « Accepté » croit avoir une preuve** : chaque texte dit
  le contraire (§5.4, §6.2) ; c'est le risque principal de l'étape, et il est
  de langage ;
- **deux offres en même temps** : une nouvelle version ne retire pas
  l'ancienne, et la confirmation le dit (« vous restez tenu par lui ») ;
- **une suppression qui ne retire pas l'offre** : la confirmation le dit
  (T32) ;
- **une date de fin calculée** que le juriste lirait un jour plus tôt (J-C2) :
  la lecture la plus tardive est prise ;
- **deux horloges à minuit** : la case vient de la base ; le téléphone ne
  recalcule rien (T19) — sauf la démonstration ;
- **une recopie de 4b.17, de 4b.19 ou de la forme de la liste fige aussi son
  défaut** (la leçon de 2b-6) : la forme recopiée se relit avant d'être
  figée ;
- **le mot « ranger »** pris pour un classement (§1.3, §6.3) ;
- **une case coupée** : un artisan à plus de 28 devis acceptés ne voit plus ses
  plus anciens ; la case le dit (T17).

### 12.3 Ce qui ne se vérifie PAS ici (dit comme tel)

- **la validité finie, l'accord tardif réel et « Sans suite » sur la vraie
  base** : rien ne peut vieillir un devis validé (§9.1) — les fonctions pures
  aux jours écrits, la démonstration et des réponses fabriquées seulement ;
- **sur l'iPhone** : la grille au doigt, le calendrier borné au pouce, le pied
  fixe du mode, VoiceOver (« sélectionné » ou « selected »), le texte agrandi ;
- **Hermes** : `reponse-devis.js` ne tourne que sous `node` ; sur l'iPhone, la
  case et la fin viennent de la BASE ;
- **PostgreSQL 17** : la vraie base est en 17.12 ; les essais, les verrous et
  le coût de la liste sont mesurés en 16 ;
- **le droit** : aucune phrase nouvelle n'a été lue par un juriste ni par le
  propriétaire une à une ; les sources viennent de LEGI (par la lecture 3 et
  les critiques), jamais comparées à Légifrance (403 au conteneur) ;
  L. 34-5 du code des postes et des communications électroniques n'a pas été
  lu (J-C18).

---

## 13. Ce qui reste ouvert après 2c-5

- **la purge à un an** (si Q6 = A), avec ce qu'elle demandera (§3.5) — dont la
  trace d'un accord passé, née AVANT elle ; **avant que le premier vrai devis
  puisse avoir un an** ;
- **la copie de l'accord du client** rangée dans Opus (si Q2 = A) : avec le lot
  de la signature ;
- **la signature du client dans Opus** : le lot à part (09/11) ;
- **« rétracté »** (J-C12), **les options choisies** (J-C4), **l'avenant ou
  « Nouveau devis pour ce chantier »** sur un devis accepté (J-C6) ;
- **la date de fin de validité imprimée sur la page** (« valable jusqu’au
  … ») : elle lèverait l'ambiguïté de J-C2 pour le client aussi ; c'est un
  changement de la page validée (les deux règles de livraison) ;
- **les dates de rétractation et de paiement** (J-V1, J-C14) ;
- **la phrase d'OP017**, fausse quand les vingt devis d'une demande sont
  validés (LU `schema.sql:15022-15040`) : un défaut existant, pas corrigé en
  2c-5 (BASE-9), à noter dans `docs/A-FAIRE.md` ;
- **le bouton « Appeler »** de la fiche d'un client (hors de 2c-5) : J-C18 dira
  s'il faut le revoir (DROIT-9), à noter dans `docs/A-FAIRE.md` ;
- **le style d'« Envoyer à votre client » sur un devis « à modifier »**
  (ECRAN-24) : mesuré à la construction, décidé alors en le disant ;
- **la question des factures** (« la facture aux particuliers d'abord, ou tout
  ensemble »), reposée « à la fin du lot 4 » (LU `docs/A-FAIRE.md:1848-1849`,
  échéance du 01/09/2027) : **à poser à la fin de 2c-5** ;
- **l'écran de ré-acceptation des conditions** : la `VERSION` aura encore
  monté deux fois ;
- **sortir le code de la démonstration du paquet publié** (Q7 B), avant les
  factures ;
- **CONTRE-SEC-1 côté base, SEC-3, CTL-8** (des migrations reportées de 2c-3b) :
  elles pourraient voyager avec une migration de 2c-5, mais ce cahier ne les y
  met pas — une décision à part ;
- **le tableau de bord** : les cases sont lisibles par la base ; ses compteurs
  naîtront avec lui ;
- **« Ses devis »** sur la fiche d'un client, et la ligne d'un devis dans
  « Pour moi » : elles ne disent pas encore la réponse notée.

---

## Annexe — les fichiers que 2c-5 touche

| fichier | 2c-5a | 2c-5b | 2c-5c |
|---|---|---|---|
| `supabase/schema.sql` | section 57 (fonctions pures, `devis_suites`, `rangement_du_devis`, `mes_devis_en_liste` déménagée) ; `mes_donnees()` | section 49 en place (colonnes, index, 49.7) ; section 57 (`tient_la_version_du_devis`, `refaire_devis`, `rangement_du_devis` et la liste recréées) | `instantane_du_devis`, `rendus_acceptes()` |
| `supabase/essais-*.sql`, procédures, oracles | essai 57, `reponse-tardive`, suppression-compte, essai 56 (cas 6 d), essai 51d (J1 quater, T39) | essai 49-refaire, `refaire-deux-fois` | essai 49-instantane |
| `supabase/cas-validation.json`, `cas-instantane.json`, `champs-instantane.json` | cas-validation (dates relatives) | cas-validation | cas-instantane, champs (150) |
| `src/lib/reponse-devis.js` (nouveau) | oui | oui | — |
| `src/data/devis-demo.js` | le miroir, les graines, les jumeaux | la nouvelle version | — |
| `src/lib/api.js` | `noterLaReponse`, `changerLaReponse`, `retirerLaReponse`, `rowToReponse`, `unDevisValide`, la liste | `faireUneNouvelleVersion` | — |
| `src/lib/erreurs.js` | OP035 | OP036 | — |
| `src/lib/devis.js` | la confirmation de suppression (T32, Q4), `rangerDansMesDevis` (T40), `libelleCarteDevisValide` | — | — |
| `src/screens/DevisScreen.js` | la grille, la bande, les mentions, les exemples en pied | la mention d'une nouvelle version | l'exemple |
| `src/screens/FicheDevisValide.js` | un import, l'ordre des boutons (4b.17, 4b.19) | — | — |
| `src/components/ReponseDuDevis.js` (nouveau) | les deux lignes, le bouton, le mode de la réponse | la version, « Faire une nouvelle version » | — |
| `src/components/Calendrier.js` | `maximum` | — | — |
| `src/screens/SaisieDevisScreen.js` | — | la ligne « Nouvelle version du devis n° … » et les trois phrases | — |
| `src/screens/ProfilOwnScreen.js` | l'étiquette | — | — |
| `src/OpusApp.js` | la case choisie, les rappels | `faireUneNouvelleVersion` | — |
| `src/data/legal.js` | §6.1, §6.2, `VERSION` | « Ce que nous collectons », la CGU, `VERSION` | — |
| `src/lib/instantane-devis.js`, `document-devis.js`, `src/data/mentions-devis.js`, `composition-apercu.js` | — | — | la version 4, la phrase |
| `scripts/verifier-devis.mjs`, `verifier-legal.mjs`, `verifier-lectures.mjs`, `verifier-etats.mjs`, `verifier-atelier.mjs`, `verifier-imports.mjs`, `verifier-demo.mjs`, `verifier-cibles.mjs`, `lire-exports.mjs`, `mesure-devis.mjs` | oui | oui | `verifier-apercu`, `verifier-mentions`, `mesure-apercu` |
| `scripts/generer-cas-validation.mjs`, `jouer-essais-sql.mjs` | oui (la garde des dates seules) | oui | `generer-cas-instantane.mjs` |
| `CLAUDE.md`, `docs/A-FAIRE.md`, `docs/PLAN-DEVIS.md` (10.36) | à la fin de chaque sous-étape | | |

Aucun module natif, aucun paquet nouveau, aucune reconstruction d'Opus Dev ;
la fonction Edge `compte` ne change pas (si Q2 = A et Q6 = A).
