-- ==========================================================================
--  ESSAIS DE LA SECTION 49.9 — « Ce qu'il manque pour remettre ce devis »
--  (lot 2b, étape 2b-1, 05/11/2026) : `motifs_refus_remise(p_devis)` — et
--  ce que l'étape 2b-2 (09/11/2026) y a ajouté : « à quel titre », le
--  chantier neuf et sa date (49.4 ter) — et l'étape 2b-3 (12/11/2026) : la
--  réparation urgente (49.3 bis), l'acompte à la signature et l'attestation
--  décennale (49.4 quater, rangs 10 et 11) — et l'étape 2b-4 (16/11/2026) :
--  le prix du devis lui-même (49.4 quinquies, rang 12) — et l'étape 2b-5
--  (21/11/2026) : les déchets du chantier (49.4 sexies, rang 13) — et
--  l'étape 2b-6 (24/11/2026) : les travaux d'énergie et le label RGE
--  (49.4 septies, rang 14)
--
--  À lancer sur un PostgreSQL ordinaire, après `local-prelude.sql` puis
--  `schema.sql` rejoué DEUX fois :
--
--      psql -h /tmp -p 5433 -U postgres -d opus_essai \
--           -v ON_ERROR_STOP=0 -f supabase/essais-section-49-remise.sql
--
--  LE DÉCOR EST CELUI DE L'ESSAI 49 — les mêmes comptes (préfixe a4900000),
--  les mêmes SIRET FICTIFS (vérifiés absents du répertoire Sirene le
--  21/10/2026, voir l'en-tête de `essais-section-49.sql`), le même ménage de
--  tête : les trois fichiers 49 peuvent se jouer l'un après l'autre sur la
--  même base. A est une SARL en siège (5499), SANS n° de TVA connu.
--
--  CINQUANTE-TROIS CAS ATTENDENT UNE ERREUR, et c'est le but : un essai de
--  sécurité qui ne montre aucun refus n'éprouve rien. Joué comme ci-dessus
--  sur une base neuve, ce fichier écrit EXACTEMENT 53 lignes `psql:… ERROR`
--  (`… 2>&1 | grep -c '^psql:.*ERROR:'` → 53). Un autre compte est un ÉCHEC,
--  même quand toutes les colonnes valent `t`. Les onze de 2b-1, tous au cas
--  12, puis les deux de 2b-2 (cas 15 g et 18 b), puis les six de 2b-3 (cas
--  19 a à f), puis les deux de 2b-4 (cas 25 h), puis les dix-sept de 2b-5
--  (cas 26 e), puis les quinze de 2b-6 (cas 27 d) :
--
--     1  12 a   A demande la liste du devis de B             → OP027
--     2  12 b   A, un identifiant inventé                     → OP027
--     3  12 c   A, un identifiant vide                        → OP027
--     4  12 d   P (particulier) demande la liste du devis de A → OP027
--     5  12 e   P, un identifiant inventé                     → OP027
--     6  12 f   par une fonction security definer : le devis de B → OP027
--     7  12 f   …et un identifiant inventé                    → OP027
--     8  12 g   par la clé de service, jeton de A : le devis de B → OP027
--     9  12 g   …et un identifiant inventé                    → OP027
--    10  12 g   par la clé de service SANS jeton : le devis de A → OP027
--    11  12 h   un visiteur (anon)  → « permission denied for function motifs_refus_remise »
--    12  15 g   une réponse « à quel titre » inconnue        → devis_pour_qui_check (23514)
--    13  18 b   le téléphone écrit la date du « Oui »         → « permission denied for table devis »
--    14  19 a   une OPTION marquée « réparation urgente »     → devis_ligne_urgence_check (23514)
--    15  19 b   une ZONE marquée urgente                       → devis_ligne_urgence_check (23514)
--    16  19 c   une PIÈCE marquée urgente                      → devis_ligne_urgence_check (23514)
--    17  19 d   une RÉSERVE marquée urgente                    → devis_ligne_urgence_check (23514)
--    18  19 e   un poste urgent changé en OPTION (update)      → devis_ligne_urgence_check (23514)
--    19  19 f   une zone urgente ET mal formée (une quantité)  → devis_ligne_forme_check (23514), nommée d'abord
--    20  25 h   le prix du devis lui-même à −1                 → devis_cout_check (23514)
--    21  25 h   le prix du devis lui-même à 100 001 centimes   → devis_cout_check (23514)
--    22  26 e   un tri VIDE (`'{}'`)                           → devis_dechets_flux_check (23514)
--    23  26 e   « sur le chantier » VIDE                       → devis_dechets_sur_place_check (23514)
--    24  26 e   des lieux VIDES                                → devis_dechets_lieux_check (23514)
--    25  26 e   un tri à DEUX dimensions                       → devis_dechets_flux_check (23514)
--    26  26 e   « sur le chantier » à deux dimensions          → devis_dechets_sur_place_check (23514)
--    27  26 e   des lieux à deux dimensions                    → devis_dechets_lieux_check (23514)
--    28  26 e   un tri dont la borne basse vaut 0              → devis_dechets_flux_check (23514)
--    29  26 e   « sur le chantier », borne basse 0             → devis_dechets_sur_place_check (23514)
--    30  26 e   des lieux, borne basse 0                       → devis_dechets_lieux_check (23514)
--    31  26 e   {aucune,papier} : « aucune » n'est pas seule   → devis_dechets_flux_check (23514)
--    32  26 e   {broyage} dans le tri                          → devis_dechets_flux_check (23514)
--    33  26 e   un lieu VIDE dans la liste                     → devis_dechets_lieux_check (23514)
--    34  26 e   onze lieux                                     → devis_dechets_lieux_check (23514)
--    35  26 e   un coût estimé de 0                            → devis_dechets_cout_check (23514)
--    36  26 e   une quantité de 0                              → devis_dechets_quantite_check (23514)
--    37  26 e   une unité « kg »                               → devis_dechets_unite_check (23514)
--    38  26 e   « Aucun dépôt » écrit FAUX                     → devis_dechets_sans_depot_check (23514)
--    39  27 d   des travaux d'énergie VIDES (`'{}'`)           → devis_energie_travaux_check (23514)
--    40  27 d   {aucun,chaudiere} : « aucun » n'est pas seul   → devis_energie_travaux_check (23514)
--    41  27 d   {menuiseries}, hors de la liste               → devis_energie_travaux_check (23514)
--    42  27 d   l'ancienne clé {entretien_chauffage}          → devis_energie_travaux_check (23514)
--    43  27 d   des travaux à DEUX dimensions                  → devis_energie_travaux_check (23514)
--    44  27 d   des travaux, borne basse 0                     → devis_energie_travaux_check (23514)
--    45  27 d   un travail VIDE dans la liste                  → devis_energie_travaux_check (23514)
--    46  27 d   une déclaration VIDE (`'{}'`)                  → devis_energie_sans_label_check (23514)
--    47  27 d   {aucun} déclaré sans label                     → devis_energie_sans_label_check (23514)
--    48  27 d   {menuiseries} déclaré                          → devis_energie_sans_label_check (23514)
--    49  27 d   un élément VIDE dans la déclaration            → devis_energie_sans_label_check (23514)
--    50  27 d   une déclaration à DEUX dimensions              → devis_energie_sans_label_check (23514)
--    51  27 d   des sous-traitants VIDES (`'{}'`)              → devis_energie_sous_traitants_check (23514)
--    52  27 d   onze sous-traitants                            → devis_energie_sous_traitants_check (23514)
--    53  27 d   un sous-traitant VIDE dans la liste            → devis_energie_sous_traitants_check (23514)
--
--  ET CHACUN EST JUGÉ EN SQL, pas à l'œil (la leçon de RBM-1, lot 2a) :
--  `:ERROR`, `LAST_ERROR_SQLSTATE` et `LAST_ERROR_MESSAGE` sont relevés
--  juste après l'ordre, puis comparés, la transaction annulée, au code et au
--  message attendus — le MÊME message pour les dix OP027. Un refus qui
--  manque laisse un `f`, pas seulement une ligne de moins. Les cent
--  cinquante-neuf variables (trente-trois de 2b-1, six de 2b-2, dix-huit de
--  2b-3, six de 2b-4, cinquante et une de 2b-5, quarante-cinq de 2b-6) sont
--  DÉCLARÉES D'AVANCE (« jamais relevé ») : un cas retiré
--  entier laisse un `f` à sa place, au lieu d'une erreur de syntaxe qui
--  remplacerait la sienne dans le compte (constat T01 de la vérification du
--  lot 2b-1 : le cas 12 h retiré, le fichier écrivait encore 11 erreurs).
--
--  ET IL JUGE EXACTEMENT 472 VALEURS, ANNONCÉES ICI (`VALEURS_ANNONCEES`),
--  puis une 473e qui les compte (cas 28) : chaque valeur jugée passe par
--  `pg_temp.v(…)`, qui avance une séquence temporaire — qu'aucun `rollback`
--  n'annule. Une valeur qui ne s'est pas calculée (un ordre en erreur, une
--  transaction déjà annulée, un cas retiré) manque au compte, et le cas 28
--  vaut `f`. Joué comme ci-dessus, le juge relit 473 colonnes `…_attendu_`
--  et AUCUN écart ; une autre somme est un ÉCHEC.
--
--  CE QUE 2b-6 A AJOUTÉ (24/11/2026) : `devis_complet` RÉPOND « AUCUN DE CES
--  TRAVAUX » aux travaux d'énergie (`energie_travaux = {aucun}`) — sans lui,
--  la réponse vide, `devis_energie` (rang 14, une prudence) sortait dans
--  CHAQUE cas qui part d'un devis complet, et leurs attendus perdaient leur
--  sens (la leçon de 2b-3, 2b-4 et 2b-5). Le devis du cas 10 reçoit le même
--  `{aucun}`, et le dit : il reste « les neuf rangs ». Les cas 13, 23 et 26 d
--  (D4-c) restent SANS réponse, et `devis_energie` entre dans leurs listes
--  attendues : la preuve D4-c couvre ainsi le rang 14 contre l'origine. Le
--  cas 24 devient « LES QUATORZE RANGS À LA FOIS » (VINGT-DEUX clés sur
--  quatorze rangs, les trois phrases du rang 14 au caractère près, chacune
--  sous 200 caractères). Le cas 14 c est ROUVERT, en le décidant : le corps
--  nomme désormais AUSSI `emetteur_labels` et `emetteur_sous_traitants` (UNE
--  lecture chacune, filtrée par `g.pro_id = v_pro` et `s.pro_id = v_pro` : la
--  porte reste étroite), et ses mots interdits gagnent ceux du badge public
--  (`rge`, `rge_declare`, `rge_expire`, `rge_url`, `rge_numero` : décision Q5)
--  et de l'identité d'un signe ou d'un sous-traitant (`label_categories`,
--  `raison_sociale`, `siret`, `organisme`, `intitule`, `reference`) ; sa
--  phrase sur les lieux de dépôt renvoie au cas 26 c, et non plus au 27 c,
--  qu'elle nommait avant la renumérotation de 2b-5. Un cas nouveau, 27 (« les
--  travaux d'énergie ») — les 58 situations des annexes B.1 et B.3 du cahier
--  2b-6, sous la forme de ce fichier (`prepare … execute`, `set local role`
--  dans son propre ordre, jamais dans un `do`) : a. les travaux et la
--  déclaration, allumés et éteints par le chemin d'un client, A rangeant ses
--  signes de qualité lui-même — un signe valable SANS certificat qui empêche
--  la déclaration de taire le point, un signe expiré déclarable, le jour de
--  PARIS, les deux travaux comptés par prudence, les quatre réponses « à quel
--  titre », les totaux INCHANGÉS ; b. les sous-traitants — aucun choisi, un
--  complet, un incomplet, un identifiant INVENTÉ, un doublon, celui de B, « Non »
--  avec des identifiants restés, B qui ne lit ni n'écrit rien chez A, un
--  sous-traitant RETIRÉ qui laisse un identifiant ORPHELIN ; b bis. la croisée
--  retirée dans la transaction : un sous-traitant labellisé sans date compte
--  encore incomplet (`is not true`, la seconde barrière) ; c. les filtres
--  `g.pro_id = v_pro` et `s.pro_id = v_pro` prouvés par une ENVELOPPE
--  `security definer` (sous la RLS, retirer ces filtres passerait au vert) ;
--  d. les quinze refus des trois contraintes, JUGÉS EN SQL ; e. les bornes
--  acceptées. Cent sept valeurs de plus (364 → 471), quinze refus de plus
--  (38 → 53). Le compte est devenu le cas 28. PUIS LA RELECTURE (banc des
--  sabotages, S9b) : une valeur de plus au cas 27 a, « 29 bis » — une
--  petite entreprise HORS de son activité, les travaux PAS DITS, ne reçoit
--  aucun motif du rang 14. Sans lui, cette réponse ajoutée au SEUL bloc du
--  rang 14 (pas à sa lecture) faisait sortir `devis_energie`, et ni cet
--  essai ni la parité ne le voyaient (471 → 472, aucun refus de plus).
--
--  CE QUE 2b-5 A AJOUTÉ (21/11/2026) : `devis_complet` RÉPOND « NON » AUX
--  DÉCHETS (`dechets_concerne = false`) — sans lui, la réponse vide comptant
--  « Oui » par prudence (le modèle de la décennale), le motif `devis_dechets`
--  (rang 13) sortait dans CHAQUE cas qui part d'un devis complet, et leurs
--  attendus perdaient leur sens (la leçon de 2b-3 et de 2b-4). Le devis du
--  cas 10 reçoit le même « Non », et le dit : il reste « les neuf rangs ».
--  Les cas 13 et 23 (D4-c) restent SANS réponse, et `devis_dechets` entre
--  dans leurs listes attendues : la preuve D4-c couvre ainsi le motif nouveau
--  contre l'origine. Le cas 24 devient « LES TREIZE RANGS À LA FOIS »
--  (DIX-NEUF clés sur treize rangs, les deux phrases du rang 13 au caractère
--  près, chacune sous 200 caractères). Le cas 14 c est ROUVERT, en le
--  décidant : le corps nomme désormais AUSSI `emetteur_lieux_depot` (UNE
--  lecture, filtrée par `l.pro_id = v_pro` : la porte reste étroite), et
--  `dechets_sur_place` entre dans ses mots interdits — ce qui reste sur le
--  chantier ne complète JAMAIS le tri, la fonction ne le lit donc pas. Un
--  cas nouveau, 26 (« les déchets », que le cahier 2b-5 appelait « cas 27 » :
--  le compte occupait le 26, et le précédent de 2b-4 veut que le cas nouveau
--  prenne sa place et que le compte passe en dernier — sans trou dans les
--  numéros, qu'on lirait comme un cas retiré) : a. chaque rubrique allumée
--  et éteinte par le chemin d'un client, les deux clés, leur rang, leur
--  nature, leur phrase, « sur le chantier » qui ne complète jamais le tri,
--  `{aucune}` qui le remplit, « Aucun dépôt » qui remplace les lieux, « Non »
--  qui tait tout SANS RIEN effacer, l'ordre [6, 13] et [12, 13], la réponse
--  « professionnel » qui ne le lève pas, et le coût hors des totaux ; b. le
--  lieu d'un AUTRE artisan et un identifiant INVENTÉ qui ne comptent pas (la
--  même réponse : aucun oracle), un doublon compté une fois, un lieu retiré
--  qui laisse un identifiant ORPHELIN dans le devis et fait revenir le
--  point, B qui ne lit ni n'écrit rien chez A ; c. le filtre
--  `l.pro_id = v_pro` prouvé par une ENVELOPPE `security definer` (le
--  modèle du cas 22 : sous la RLS, retirer ce filtre passerait au vert) ;
--  d. D4-c ; e. les dix-sept refus des contraintes, JUGÉS EN SQL — le
--  tableau vide, deux dimensions et une borne basse 0 pour les TROIS
--  tableaux, `{aucune,papier}`, `{broyage}` dans le tri, un lieu vide, onze
--  lieux, un coût de 0, une quantité de 0, une unité inconnue, « Aucun
--  dépôt » écrit faux ; f. les bornes acceptées. Soixante-treize valeurs de
--  plus (288 → 361), dix-sept refus de plus (21 → 38). Le compte est devenu
--  le cas 27. PUIS LA DÉCISION DROIT-R2 DU PROPRIÉTAIRE (21/11, « Le
--  signaler ») : « Aucun dépôt » ne remplit plus la rubrique des lieux quand
--  le tri nomme une sorte qui part à part — trois valeurs de plus au cas
--  26 a (le bois et le plâtre à part rallument le point, un lieu de A qui
--  existe l'éteint, `{aucune}` remis l'éteint), aucun refus de plus
--  (361 → 364).
--
--  CE QUE 2b-4 A AJOUTÉ (16/11/2026) : `devis_complet` DIT AUSSI « GRATUIT »
--  (`cout_devis_centimes = 0`) — sans lui, le prix du devis vide comptant
--  comme le motif `devis_cout` (rang 12, une PRUDENCE, réponse Q2 du
--  propriétaire), TOUS les cas qui partent d'un devis complet le gagnaient,
--  et leurs attendus perdaient leur sens (la leçon de la décennale en 2b-3).
--  Le devis du cas 10 reçoit le même 0, et le dit : il reste « les neuf
--  rangs ». Les cas 13 et 23 (D4-c) restent SANS prix, et `devis_cout` entre
--  dans leurs listes attendues : la preuve D4-c couvre ainsi le motif nouveau
--  contre l'origine, sans rien de plus. Le cas 24 devient « LES DOUZE RANGS
--  À LA FOIS » (DIX-SEPT clés sur douze rangs). Un cas nouveau, 25 : le
--  motif allumé et éteint par le chemin d'un client (vide, 0, 3 000), son
--  rang, sa nature, sa phrase, l'ordre [6, 12] et [11, 12], la réponse
--  « professionnel » qui ne le lève pas, un AUTRE artisan qui écrit le prix
--  du devis de A (0 ligne, sans erreur), et la contrainte `devis_cout_check`
--  — −1 et 100 001 refusés, JUGÉS EN SQL ; 0 et 100 000 acceptés. Le cas
--  14 c ne change pas : sa liste des tables nommées et ses mots interdits
--  (`tarifs_pro`, `clients`…) prouvent que la branche ne lit que le devis.
--  Vingt et une valeurs de plus (267 → 288), deux refus de plus (19 → 21).
--  Le compte est devenu le cas 26.
--
--  CE QUE 2b-3 A AJOUTÉ (12/11/2026) : LA FICHE D'ESSAI DE A REÇOIT, DANS LE
--  DÉCOR COMMUN, UNE DÉCENNALE JOINTE ET VALABLE (jusqu'au 31/12/2999) —
--  sans elle, une réponse décennale vide comptant « Oui » (P1 = A), TOUS les
--  cas d'avant gagnaient `devis_decennale`, et leurs attendus perdaient leur
--  sens (relecture BASE, I1). Posée dans le décor et non à côté de
--  `fiche_a` : les cas 3 c, 11, 13 et 16 lisent la liste sans `fiche_a`. Les
--  attendus d'avant NE CHANGENT PAS ; les cas de la décennale la retirent
--  dans leur transaction. Le cas 14 c nomme désormais aussi
--  `emetteur_assurances`, et `chantier_neuf_conso` est sorti de ses mots
--  interdits le temps que le motif de l'acompte la lise — il y est REVENU
--  le 13/11 (voir plus bas). Et six cas
--  nouveaux — 19 : la réparation urgente, un POSTE seulement (cinq refus de
--  `devis_ligne_urgence_check`, et `devis_ligne_forme_check` nommée devant
--  elle) ; 20 : `devis_acompte_signature`, toutes les branches de la règle ;
--  21 : les trois clés du rang 11, le jour de PARIS éprouvé sous deux AUTRES
--  fuseaux (21 b ; depuis 2c-5c, à côté d'une attestation sans date) ;
--  22 : la décennale d'une AUTRE entreprise, par une
--  enveloppe `security definer` (I2 : sous la RLS, l'oubli du filtre
--  `a.pro_id = v_pro` passerait au vert) ; 23 : D4-c, l'urgence est un fait
--  de ligne, jamais l'origine ; 24 : les onze rangs à la fois, le contrat de
--  SEIZE clés. Quatre-vingts valeurs de plus (187 → 267), six refus de
--  plus (13 → 19). Le compte est devenu le cas 25.
--
--  CE QUE LA DÉCISION DU PROPRIÉTAIRE DU 13/11 A CHANGÉ (relecture droit
--  D1, réponse R1 « Interdire « à la signature » ») : le « Oui » à la
--  question des DROITS du chantier (`chantier_neuf_conso`) NE PERMET PLUS
--  « à la signature » — pour la construction d'un logement, le code de la
--  construction peut laisser au client dix jours pour se rétracter et
--  interdire tout paiement avant (CCH, L. 271-1 et L. 271-2). La fonction ne
--  lit donc plus cette réponse du tout : le cas 14 c l'interdit de nouveau
--  dans le corps (la PROPRIÉTÉ qui en découle : elle ne peut ni permettre ni
--  bloquer aucun motif), et le cas 20 attend `devis_acompte_signature` là
--  où il attendait « — » pour le bâtiment neuf. Aucune valeur ni aucun
--  refus de plus : 267 valeurs, 19 refus.
--
--  CE QUE 2b-2 A AJOUTÉ (09/11/2026) : `devis_complet` donne sa réponse « à
--  quel titre » POUR SON CLIENT (sinon `devis_pour_qui` sortirait partout) ;
--  le contrat du cas 10 passe à DOUZE clés sur neuf rangs ; le cas 13 (D4-c)
--  part sans réponse et la donne à l'état 2 ; le cas 14 c interdit aussi
--  `clients` et `chantier_neuf_conso` dans le corps ; et quatre cas
--  nouveaux — 15 : `devis_pour_qui`, la réponse liée à SON client, la base
--  qui ne mute rien, l'exclusion avec `devis_client` ; 16 : le filtre et les
--  natures de l'entreprise selon la réponse valable, les rangs À TROUS ;
--  17 : `devis_taux_reduit_neuf`, une clé par ligne, les deux clés du réel
--  qui ALTERNENT ; 18 : la date du « Oui » au chantier neuf. Cinquante-sept
--  valeurs de plus (130 → 187), deux refus de plus (11 → 13). Le compte,
--  toujours en dernier, est devenu le cas 19.
--
--  CE QUE LA RELECTURE DE 2b-1 A CHANGÉ (05/11/2026, au soir) : le motif de
--  rang 3 est coupé en DEUX clés (TXT-1) — `devis_taux_franchise` (la loi)
--  et `devis_taux_sans_tva` (une prudence : l'autoliquidation le permet) — ;
--  `devis_client` et `devis_lignes` sont des RÈGLES D'OPUS (décision D-C du
--  propriétaire, TXT-4) ; `regime_tva` est une prudence (TXT-7) ; les
--  phrases du lieu, du délai, de la validité et de la réduction disent le
--  droit plus exactement (TXT-5, TXT-6, BASE-3) ; et le cas 5 FIGE qu'un
--  délai fait d'un seul U+3000 passe pour écrit (BASE-1 : la liste vérifie
--  une présence, pas un sens). Quatre valeurs de plus (126 → 130).
--
--  LES RÈGLES DE L'ESSAI 49 VALENT ICI : chaque cas dans son `begin …
--  rollback`, construisant son propre état ; chaque ordre qui doit échouer
--  est le DERNIER de sa transaction, ou suivi d'un `rollback to savepoint`
--  (cas 12 f, dit) ; AUCUN CAS DE RLS DANS UN BLOC `do` — `set local role
--  authenticated;` puis `set local request.jwt.claim.sub = :A;`, chacun dans
--  son propre ordre ; chaque « aucun motif » est précédé, dans la même
--  transaction, de la preuve que la donnée existe.
--
--  CHAQUE MOTIF EST ALLUMÉ PUIS ÉTEINT PAR LE CHEMIN D'UN CLIENT : les
--  écritures passent par les droits de colonne de 49.7, par
--  `tient_le_devis()` et par l'horloge du devis (chaque écriture porte un
--  numéro plus grand que le précédent — 49.5 bis).
--
--  Les valeurs se jugent par des colonnes `…_attendu_t` : un `f`, ou une
--  colonne vide, est un ÉCHEC. `motifs(id, attendu)` rend les clés dans
--  l'ordre de sortie, séparées par des virgules, « — » quand il n'y en a
--  AUCUNE.
-- ==========================================================================

\set VERBOSITY verbose
\set SHOW_CONTEXT never
\pset footer off

\set A '''a4900000-0000-4000-8000-00000000000a'''
\set B '''a4900000-0000-4000-8000-00000000000b'''
\set P '''a4900000-0000-4000-8000-00000000000e'''
\set C1 '''c4900000-0000-4000-8000-0000000000c1'''
\set CB '''c4900000-0000-4000-8000-0000000000cb'''
\set C2 '''c4900000-0000-4000-8000-0000000000c2'''
\set QA '''e4900000-0000-4000-8000-00000000a0a1'''
\set QB '''e4900000-0000-4000-8000-00000000a0b1'''
\set SA '''e4900000-0000-4000-8000-00000000b0a1'''
\set SB '''e4900000-0000-4000-8000-00000000b0b1'''
\set D1 '''d4930000-0000-4000-8000-0000000000d1'''
\set DX '''d4930000-0000-4000-8000-0000000000d7'''
\set DY '''d4930000-0000-4000-8000-0000000000d8'''
\set DZ '''d4930000-0000-4000-8000-0000000000d9'''
\set DB '''d4930000-0000-4000-8000-0000000000db'''
\set DI '''d4930000-0000-4000-8000-0000000000ff'''
\set L1 '''f4930000-0000-4000-8000-000000000001'''
\set L2 '''f4930000-0000-4000-8000-000000000002'''
\set L3 '''f4930000-0000-4000-8000-000000000003'''
\set L4 '''f4930000-0000-4000-8000-000000000004'''
\set L5 '''f4930000-0000-4000-8000-000000000005'''
\set L6 '''f4930000-0000-4000-8000-000000000006'''
\set L7 '''f4930000-0000-4000-8000-000000000007'''
-- 2b-5 : les lieux de dépôt des déchets — de A, de B (deux), et un identifiant INVENTÉ.
\set LA '''b4930000-0000-4000-8000-0000000001a1'''
\set LB '''b4930000-0000-4000-8000-0000000001b1'''
\set LC '''b4930000-0000-4000-8000-0000000001c1'''
\set LX '''b4930000-0000-4000-8000-0000000001ff'''
-- 2b-6 : les signes de qualité de A (deux) et de B, les sous-traitants de A (deux) et
-- de B, et un identifiant de sous-traitant INVENTÉ.
\set GA1 '''b4940000-0000-4000-8000-0000000002a1'''
\set GA2 '''b4940000-0000-4000-8000-0000000002a2'''
\set GB1 '''b4940000-0000-4000-8000-0000000002b1'''
\set TA1 '''b4940000-0000-4000-8000-0000000003a1'''
\set TA2 '''b4940000-0000-4000-8000-0000000003a2'''
\set TB1 '''b4940000-0000-4000-8000-0000000003b1'''
\set TX '''b4940000-0000-4000-8000-0000000003ff'''
-- 2b-6 : les trois phrases du rang 14, au caractère près (celles de MOTIFS_DEVIS).
\set PH_ENERGIE 'Dites quels travaux d’énergie de la liste ce devis comporte, ou « Aucun de ces travaux ». La loi demande alors si vous détenez un label RGE ; Opus ne sait pas encore si ce devis en relève.'
\set PH_MENTIONS 'Dites si vous détenez un label RGE pour les travaux d’énergie cochés, et si un sous-traitant fera tout ou partie de ce devis : la loi le demande pour un client qui commande à titre privé.'
\set PH_PRUDENCE 'Dites si vous détenez un label RGE pour les travaux cochés, et si un sous-traitant fera tout ou partie de ce devis. La loi le demande à titre privé ; Opus ne sait pas encore si elle vise ce cas.'

-- Le message d'OP027, écrit une fois : celui que tous les refus doivent porter.
\set MSG_OP027 'Ce devis n’existe pas, ou il n’est pas le vôtre.'

-- LE NOMBRE DE VALEURS JUGÉES, ANNONCÉ (voir l'en-tête) : 472. Toute valeur
-- jugée passe par `pg_temp.v(…)`, qui avance une SÉQUENCE temporaire — une
-- séquence n'est pas annulée par `rollback` : une valeur calculée dans un
-- cas annulé compte, une valeur qui n'a pas pu se calculer (un ordre en
-- erreur, une transaction déjà annulée, une variable indéfinie) ne compte
-- pas. Le jugement final (cas 28) compare le compte à l’annonce.
\set VALEURS_ANNONCEES 472
create temporary sequence essai_valeurs;
-- `security definer` : la séquence appartient à `postgres`, et la valeur se
-- calcule aussi sous `authenticated`, `service_role` et `anon`. Elle vit dans
-- `pg_temp` : le relevé des fonctions `security definer` du cas 14 e (et de
-- l'essai 49, cas 27 b) ne regarde pas les schémas `pg_*`.
create function pg_temp.v(x anyelement) returns anyelement
language plpgsql volatile security definer as $v$
begin
  perform nextval('pg_temp.essai_valeurs');
  return x;
end;
$v$;
create function pg_temp.valeurs_jugees() returns bigint
language sql volatile as $c$
  select case when is_called then last_value else 0 end from pg_temp.essai_valeurs;
$c$;

-- LES CINQUANTE-TROIS REFUS ATTENDUS, DÉCLARÉS D'AVANCE : un cas retiré ne rend pas son
-- jugement illisible (une variable indéfinie ferait échouer l'ordre — une
-- AUTRE erreur à la place de la sienne, et six valeurs de moins), il laisse
-- un `f` à sa place.
\set e12a_err 'jamais relevé'
\set e12a_code 'jamais relevé'
\set e12a_msg 'jamais relevé'
\set e12b_err 'jamais relevé'
\set e12b_code 'jamais relevé'
\set e12b_msg 'jamais relevé'
\set e12c_err 'jamais relevé'
\set e12c_code 'jamais relevé'
\set e12c_msg 'jamais relevé'
\set e12d_err 'jamais relevé'
\set e12d_code 'jamais relevé'
\set e12d_msg 'jamais relevé'
\set e12e_err 'jamais relevé'
\set e12e_code 'jamais relevé'
\set e12e_msg 'jamais relevé'
\set e12f1_err 'jamais relevé'
\set e12f1_code 'jamais relevé'
\set e12f1_msg 'jamais relevé'
\set e12f2_err 'jamais relevé'
\set e12f2_code 'jamais relevé'
\set e12f2_msg 'jamais relevé'
\set e12g1_err 'jamais relevé'
\set e12g1_code 'jamais relevé'
\set e12g1_msg 'jamais relevé'
\set e12g2_err 'jamais relevé'
\set e12g2_code 'jamais relevé'
\set e12g2_msg 'jamais relevé'
\set e12g3_err 'jamais relevé'
\set e12g3_code 'jamais relevé'
\set e12g3_msg 'jamais relevé'
\set e12h_err 'jamais relevé'
\set e12h_code 'jamais relevé'
\set e12h_msg 'jamais relevé'
\set e15g_err 'jamais relevé'
\set e15g_code 'jamais relevé'
\set e15g_msg 'jamais relevé'
\set e18b_err 'jamais relevé'
\set e18b_code 'jamais relevé'
\set e18b_msg 'jamais relevé'
\set e19a_err 'jamais relevé'
\set e19a_code 'jamais relevé'
\set e19a_msg 'jamais relevé'
\set e19b_err 'jamais relevé'
\set e19b_code 'jamais relevé'
\set e19b_msg 'jamais relevé'
\set e19c_err 'jamais relevé'
\set e19c_code 'jamais relevé'
\set e19c_msg 'jamais relevé'
\set e19d_err 'jamais relevé'
\set e19d_code 'jamais relevé'
\set e19d_msg 'jamais relevé'
\set e19e_err 'jamais relevé'
\set e19e_code 'jamais relevé'
\set e19e_msg 'jamais relevé'
\set e19f_err 'jamais relevé'
\set e19f_code 'jamais relevé'
\set e19f_msg 'jamais relevé'
\set e25h1_err 'jamais relevé'
\set e25h1_code 'jamais relevé'
\set e25h1_msg 'jamais relevé'
\set e25h2_err 'jamais relevé'
\set e25h2_code 'jamais relevé'
\set e25h2_msg 'jamais relevé'
\set e26a_err 'jamais relevé'
\set e26a_code 'jamais relevé'
\set e26a_msg 'jamais relevé'
\set e26b_err 'jamais relevé'
\set e26b_code 'jamais relevé'
\set e26b_msg 'jamais relevé'
\set e26c_err 'jamais relevé'
\set e26c_code 'jamais relevé'
\set e26c_msg 'jamais relevé'
\set e26d_err 'jamais relevé'
\set e26d_code 'jamais relevé'
\set e26d_msg 'jamais relevé'
\set e26e_err 'jamais relevé'
\set e26e_code 'jamais relevé'
\set e26e_msg 'jamais relevé'
\set e26f_err 'jamais relevé'
\set e26f_code 'jamais relevé'
\set e26f_msg 'jamais relevé'
\set e26g_err 'jamais relevé'
\set e26g_code 'jamais relevé'
\set e26g_msg 'jamais relevé'
\set e26h_err 'jamais relevé'
\set e26h_code 'jamais relevé'
\set e26h_msg 'jamais relevé'
\set e26i_err 'jamais relevé'
\set e26i_code 'jamais relevé'
\set e26i_msg 'jamais relevé'
\set e26j_err 'jamais relevé'
\set e26j_code 'jamais relevé'
\set e26j_msg 'jamais relevé'
\set e26k_err 'jamais relevé'
\set e26k_code 'jamais relevé'
\set e26k_msg 'jamais relevé'
\set e26l_err 'jamais relevé'
\set e26l_code 'jamais relevé'
\set e26l_msg 'jamais relevé'
\set e26m_err 'jamais relevé'
\set e26m_code 'jamais relevé'
\set e26m_msg 'jamais relevé'
\set e26n_err 'jamais relevé'
\set e26n_code 'jamais relevé'
\set e26n_msg 'jamais relevé'
\set e26o_err 'jamais relevé'
\set e26o_code 'jamais relevé'
\set e26o_msg 'jamais relevé'
\set e26p_err 'jamais relevé'
\set e26p_code 'jamais relevé'
\set e26p_msg 'jamais relevé'
\set e26q_err 'jamais relevé'
\set e26q_code 'jamais relevé'
\set e26q_msg 'jamais relevé'
\set e27a_err 'jamais relevé'
\set e27a_code 'jamais relevé'
\set e27a_msg 'jamais relevé'
\set e27b_err 'jamais relevé'
\set e27b_code 'jamais relevé'
\set e27b_msg 'jamais relevé'
\set e27c_err 'jamais relevé'
\set e27c_code 'jamais relevé'
\set e27c_msg 'jamais relevé'
\set e27d_err 'jamais relevé'
\set e27d_code 'jamais relevé'
\set e27d_msg 'jamais relevé'
\set e27e_err 'jamais relevé'
\set e27e_code 'jamais relevé'
\set e27e_msg 'jamais relevé'
\set e27f_err 'jamais relevé'
\set e27f_code 'jamais relevé'
\set e27f_msg 'jamais relevé'
\set e27g_err 'jamais relevé'
\set e27g_code 'jamais relevé'
\set e27g_msg 'jamais relevé'
\set e27h_err 'jamais relevé'
\set e27h_code 'jamais relevé'
\set e27h_msg 'jamais relevé'
\set e27i_err 'jamais relevé'
\set e27i_code 'jamais relevé'
\set e27i_msg 'jamais relevé'
\set e27j_err 'jamais relevé'
\set e27j_code 'jamais relevé'
\set e27j_msg 'jamais relevé'
\set e27k_err 'jamais relevé'
\set e27k_code 'jamais relevé'
\set e27k_msg 'jamais relevé'
\set e27l_err 'jamais relevé'
\set e27l_code 'jamais relevé'
\set e27l_msg 'jamais relevé'
\set e27m_err 'jamais relevé'
\set e27m_code 'jamais relevé'
\set e27m_msg 'jamais relevé'
\set e27n_err 'jamais relevé'
\set e27n_code 'jamais relevé'
\set e27n_msg 'jamais relevé'
\set e27o_err 'jamais relevé'
\set e27o_code 'jamais relevé'
\set e27o_msg 'jamais relevé'

-- --------------------------------------------------------------------------
--  LE MÉNAGE DE TÊTE — le fichier se rejoue (en local seulement).
-- --------------------------------------------------------------------------
delete from auth.users where id::text like 'a4900000-%';

insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00004900700016', 'ESSAIS 49 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00004910600016', 'ESSAIS 49 B', false, '5499', true, null,
   '2 RUE DE L ESSAI 13100 AIX-EN-PROVENCE', '13100', 'AIX-EN-PROVENCE', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null)
on conflict (siret) do update set expire_le = excluded.expire_le;

-- Deux artisans, un particulier ; une fiche du carnet de chacun ; une
-- demande de devis et une urgence de P à A, ACCEPTÉES (le cas 13 en a
-- besoin). Le tout VALIDÉ : c'est le décor commun.
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 (:A,'a4900@exemple-opus.test',jsonb_build_object('type','pro','siret','00004900700016','nom','A Essais','entreprise','A Essais','metiers',jsonb_build_array('macon'),'ville','Lambesc (13)')),
 (:B,'b4900@exemple-opus.test',jsonb_build_object('type','pro','siret','00004910600016','nom','B Essais','entreprise','B Essais','metiers',jsonb_build_array('plombier'),'ville','Aix (13)')),
 (:P,'p4900@exemple-opus.test',jsonb_build_object('type','particulier','nom','P Essais','ville','Lambesc (13)'));
insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville) values
 (:C1, :A, 'particulier', 'Client essai A', '4 rue de l''Essai', '13410', 'Lambesc'),
 (:CB, :B, 'particulier', 'Client essai B', '9 rue de l''Essai', '13100', 'Aix-en-Provence');
insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, budget, statut) values
 (:QA, :P, :A, 'macon', 'Refaire la salle de bain', 'Lambesc', 'environ 2 000 €', 'accepte'),
 (:QB, :P, :B, 'plombier', 'Changer un chauffe-eau', 'Lambesc', null, 'accepte');
insert into public.sos_requests (id, client_id, professional_id, metier_key, probleme_key, statut) values
 (:SA, :P, :A, 'plomberie', 'fuite', 'acceptee'),
 (:SB, :P, :B, 'plomberie', 'fuite', 'acceptee');
-- 2b-3 (relecture BASE, I1) : LA DÉCENNALE DE A, JOINTE ET VALABLE (une date
-- FIXE et lointaine, jamais relative : l'essai ne vieillit pas). Sans elle,
-- une réponse décennale vide comptant « Oui », tous les cas d'avant
-- gagnaient `devis_decennale` (rang 11). Les cas 21 à 24 la retirent dans
-- leur transaction.
insert into public.emetteur_assurances (pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau)
values (:A, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'France métropolitaine',
        :A || '/attestation.pdf', '2999-12-31');
commit;

-- LA FICHE « MON ENTREPRISE » DE A, COMPLÈTE, au régime passé en paramètre
-- (posée en superutilisateur, comme dans l'essai 46). En franchise, avec ses
-- frais de déplacement, il ne manque RIEN à l'entreprise de A : tout motif
-- qui reste est un motif du DEVIS.
prepare fiche_a(text) as
  insert into public.emetteur
    (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva,
     mediateur_nom, mediateur_adresse, mediateur_site, garantie_legale_texte,
     modalites_paiement_texte, modalites_execution_texte, reclamations_texte)
  values
    (:A, 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', $1,
     'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test',
     'Garantie de parfait achèvement, biennale et décennale.',
     'Paiement à réception de facture.', 'Travaux réalisés aux dates convenues.',
     'Par écrit, réponse sous quinze jours.');
prepare frais_a as
  insert into public.tarifs_pro (pro_id, frais_deplacement_centimes) values (:A, 3500);

-- UN DEVIS DE A OÙ RIEN NE MANQUE (horloge 1) : client, lieu, délai, validité
-- — et, depuis 2b-2, la réponse « à quel titre » (à titre privé), DONNÉE
-- POUR SON CLIENT (`pour_qui_client = client_id`) : sans elle, le motif
-- `devis_pour_qui` sortirait, et le cas 0 tomberait. Et, depuis 2b-4, le
-- prix du devis lui-même : GRATUIT (0) — sans lui, `devis_cout` (rang 12)
-- sortirait partout. Et, depuis 2b-5, la réponse aux DÉCHETS : « Non »
-- (`dechets_concerne = false`) — sans elle, la réponse vide comptant
-- « Oui » par prudence, `devis_dechets` (rang 13) sortirait partout. Et,
-- depuis 2b-6, la réponse aux TRAVAUX D'ÉNERGIE : « Aucun de ces travaux »
-- (`energie_travaux = {aucun}`) — sans elle, la réponse vide, `devis_energie`
-- (rang 14) sortirait partout.
prepare devis_complet(uuid) as
  insert into public.devis (id, pro_id, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
                            delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes,
                            dechets_concerne, energie_travaux, generation)
  values ($1, :A, :C1, 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc',
          'Dans les 30 jours suivant la signature', 30, 'consommateur', :C1, 0, false, array['aucun'], 1);
-- UNE SECONDE FICHE DU CARNET DE A (une entreprise), posée DANS les cas 2b-2
-- qui en ont besoin, en superutilisateur, et annulée avec eux.
prepare client_c2 as
  insert into public.clients (id, pro_id, type, nom, ville)
  values (:C2, :A, 'entreprise', 'Entreprise essai A', 'Lambesc');
-- Une ligne CHIFFRÉE : (id, devis, ordre, type, prix en centimes, taux, offert, numéro d'écriture).
prepare chiffree(uuid, uuid, integer, text, bigint, integer, boolean, bigint) as
  insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite,
                                   prix_unitaire_centimes, taux_tva_centiemes, offert, generation)
  values ($1, $2, $3, $4, 'Ligne d’essai', 1000, 'forfait', $5, $6, $7, $8);
-- 2b-3 : une ASSURANCE de A (nature, chemin de l'attestation ou vide, date de fin
-- ou vide), posée en superutilisateur dans les cas de la décennale.
prepare assurance_a(text, text, date) as
  insert into public.emetteur_assurances (pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                          attestation_chemin, valide_jusquau)
  values (:A, $1, 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'France métropolitaine', $2, $3);
-- Une ligne SANS chiffre (zone, pièce, réserve) : (id, devis, ordre, type, numéro).
prepare titre(uuid, uuid, integer, text, bigint) as
  insert into public.devis_lignes (id, devis_id, ordre, type, designation, generation)
  values ($1, $2, $3, $4, 'Titre d’essai', $5);
-- 2b-5 : un LIEU DE DÉPÔT des déchets (id, entreprise), complet, posé dans les cas
-- qui en ont besoin — en superutilisateur, ou par l'artisan lui-même (sa politique).
prepare lieu_de(uuid, uuid) as
  insert into public.emetteur_lieux_depot (id, pro_id, raison_sociale, adresse, code_postal, ville, type_installation)
  values ($1, $2, 'Déchèterie d’essai', '1 rue de l’Essai', '13410', 'Lambesc', 'decheterie_publique');
-- 2b-6 : un SIGNE DE QUALITÉ (id, entreprise, travaux couverts, date de fin, chemin du
-- certificat ou vide) et un SOUS-TRAITANT (id, entreprise, son label : vide, faux ou vrai ;
-- ses travaux, sa date, son justificatif), posés dans les cas qui en ont besoin — en
-- superutilisateur, ou par l'artisan lui-même (sa politique). Le SIRET d'un
-- sous-traitant est celui de B, FICTIF : un sous-traitant est une AUTRE entreprise.
prepare label_de(uuid, uuid, text[], date, text) as
  insert into public.emetteur_labels (id, pro_id, organisme, intitule, categories, valide_jusquau, justificatif_chemin)
  values ($1, $2, 'Organisme d’essai', 'Label d’essai', $3, $4, $5);
prepare sous_traitant_de(uuid, uuid, boolean, text[], date, text) as
  insert into public.emetteur_sous_traitants (id, pro_id, raison_sociale, siret, label_detient, label_categories,
                                              label_valide_jusquau, label_justificatif_chemin)
  values ($1, $2, 'Sous-traitant d’essai', '00004910600016', $3, $4, $5, $6);
-- 2b-6 : le motif du rang 14, EXACT — une seule ligne, sa clé, sa nature, sa phrase au
-- caractère près, et aucune ligne désignée.
prepare rang14(uuid, text, text, text) as
  select pg_temp.v(count(*) = 1 and bool_and(m.cle = $2 and m.nature = $3 and m.phrase = $4 and m.ligne_id is null))
           as rang_14_exact_attendu_t
    from public.motifs_refus_remise($1) m where m.rang = 14;

-- Ce qu'on relit : les clés, dans l'ordre de SORTIE de la fonction, et leur
-- comparaison à l'attendu (« — » = aucune ligne).
prepare motifs(uuid, text) as
  select coalesce(string_agg(m.cle, ',' order by m.o), '—') as cles,
         pg_temp.v(coalesce(string_agg(m.cle, ',' order by m.o), '—') = $2) as motifs_attendu_t
    from public.motifs_refus_remise($1) with ordinality as m(rang, cle, phrase, nature, ligne_id, o);
-- LA LISTE ENTIÈRE, « rang:clé=nature » dans l'ordre de sortie (2b-2, cas 16) :
-- le rang, la clé ET la nature, ensemble — un trou dans les rangs se lit.
prepare liste(uuid, text) as
  select coalesce(string_agg(m.rang || ':' || m.cle || '=' || m.nature, ',' order by m.o), '—') as lue,
         pg_temp.v(coalesce(string_agg(m.rang || ':' || m.cle || '=' || m.nature, ',' order by m.o), '—') = $2)
           as liste_attendu_t
    from public.motifs_refus_remise($1) with ordinality as m(rang, cle, phrase, nature, ligne_id, o);
-- Les lignes désignées par les motifs de LIGNE (le rang 3 : ses deux clés,
-- `devis_taux_franchise` et `devis_taux_sans_tva`), dans l'ordre de sortie.
-- Toute la liste est lue (pas seulement les motifs de ligne) : un motif qui
-- n'est pas de ligne et qui porterait une ligne serait vu.
prepare fautives(uuid, text) as
  select pg_temp.v(coalesce(string_agg(m.ligne_id::text, ',' order by m.o)
                    filter (where m.rang = 3), '—') = $2) as lignes_attendu_t,
         pg_temp.v(count(*) filter (where m.rang = 3 and m.ligne_id is null)) as sans_ligne_attendu_0,
         pg_temp.v(count(*) filter (where m.rang <> 3 and m.ligne_id is not null)) as ligne_en_trop_attendu_0
    from public.motifs_refus_remise($1) with ordinality as m(rang, cle, phrase, nature, ligne_id, o);
-- LES TROIS LISTES du cas 13 : chacune réduite à sa SIGNATURE complète —
-- rang, clé, nature, phrase, et l'ORDRE de la ligne désignée (pas son
-- identifiant, qui change d'un devis à l'autre) —, comparées entre elles, et
-- les clés de la première comparées à l'attendu.
prepare trois_listes(uuid, uuid, uuid, text) as
  with sig as (
    select v.n,
           (select coalesce(string_agg(concat_ws('|', m.rang, m.cle, m.nature, m.phrase,
                                                 coalesce((select l.ordre::text from public.devis_lignes l
                                                            where l.id = m.ligne_id), '-')),
                                       ' ¶ ' order by m.o), '—')
              from public.motifs_refus_remise(v.id) with ordinality as m(rang, cle, phrase, nature, ligne_id, o)) as s,
           (select coalesce(string_agg(m.cle, ',' order by m.o), '—')
              from public.motifs_refus_remise(v.id) with ordinality as m(rang, cle, phrase, nature, ligne_id, o)) as cles
      from (values (1, $1), (2, $2), (3, $3)) as v(n, id))
  select (select cles from sig where n = 1) as cles_de_x,
         pg_temp.v((select cles from sig where n = 1) = $4) as cles_attendu_t,
         pg_temp.v(count(distinct s) = 1 and count(*) = 3) as x_y_z_identiques_attendu_t
    from sig;


-- ==========================================================================
\echo ''
\echo '=== 0. LA DONNÉE EXISTE — un devis de A où rien ne manque : A le lit, la fonction ne rend AUCUNE ligne ==='
\echo '    attendu : devis 1, lignes 1, cles « — » (motifs_attendu_t t), lignes_rendues 0'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v((select count(*) from public.devis where id = :D1)) as devis_attendu_1,
       pg_temp.v((select count(*) from public.devis_lignes where devis_id = :D1)) as lignes_attendu_1,
       pg_temp.v((select count(*) from public.motifs_refus_remise(:D1))) as lignes_rendues_attendu_0;
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 1. devis_client — allumé (client retiré), puis éteint (client remis) ==='
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
execute motifs(:D1, '—');
update public.devis set client_id = null, generation = 3 where id = :D1;
execute motifs(:D1, 'devis_client');
update public.devis set client_id = :C1, generation = 4 where id = :D1;
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 2. devis_lignes — ni un titre, ni une réserve, ni une OPTION ne sont un poste ; un poste OFFERT en est un ==='
\echo '    attendu : devis_lignes ×5 (sans ligne, zone, pièce, réserve, option), puis « — » (poste offert),'
\echo '              puis devis_lignes (le poste retiré), puis « — » (un poste payant)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute motifs(:D1, 'devis_lignes');
execute titre(:L1, :D1, 1000, 'zone', 2);
execute motifs(:D1, 'devis_lignes');
execute titre(:L2, :D1, 2000, 'piece', 3);
execute motifs(:D1, 'devis_lignes');
execute titre(:L3, :D1, 3000, 'reserve', 4);
execute motifs(:D1, 'devis_lignes');
execute chiffree(:L4, :D1, 4000, 'option', 22000, 0, false, 5);
execute motifs(:D1, 'devis_lignes');
execute chiffree(:L5, :D1, 5000, 'poste', 4500, 0, true, 6);
execute motifs(:D1, '—');
delete from public.devis_lignes where id = :L5;
execute motifs(:D1, 'devis_lignes');
execute chiffree(:L6, :D1, 6000, 'poste', 100000, 0, false, 7);
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 3 a. devis_taux_franchise (LA LOI) en FRANCHISE — UNE ligne par ligne fautive (poste ET option, offerte comprise), dans l’ordre « ordre, id » ==='
\echo '    lignes : zone (sans taux) ; L1 poste 0 % (juste) ; L2 poste 20 % ordre 2000 ; L3 option 10 % ordre 3000 ;'
\echo '             L4 poste OFFERT 5,5 % ordre 4000 ; L5 poste 20 % ordre 1500 (écrit APRÈS, rangé AVANT) ;'
\echo '             L6 option 20 % ordre 4000 (même ordre que L4 : L4 < L6 par identifiant)'
\echo '    attendu : cinq devis_taux_franchise désignant L5, L2, L3, L4, L6, nature loi et la phrase du contrat ;'
\echo '              puis chaque ligne remise à 0 → « — »'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute titre(:L7, :D1, 500, 'zone', 2);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 3);
execute chiffree(:L2, :D1, 2000, 'poste', 10000, 2000, false, 4);
execute chiffree(:L3, :D1, 3000, 'option', 10000, 1000, false, 5);
execute chiffree(:L4, :D1, 4000, 'poste', 4500, 550, true, 6);
execute chiffree(:L5, :D1, 1500, 'poste', 10000, 2000, false, 7);
execute chiffree(:L6, :D1, 4000, 'option', 10000, 2000, false, 8);
execute motifs(:D1, 'devis_taux_franchise,devis_taux_franchise,devis_taux_franchise,devis_taux_franchise,devis_taux_franchise');
execute fautives(:D1, concat_ws(',', :L5::text, :L2::text, :L3::text, :L4::text, :L6::text));
select pg_temp.v(count(*) = 5 and bool_and(nature = 'loi'
         and phrase = 'En franchise de TVA, aucune ligne ne porte de TVA : corrigez le taux de cette ligne.'))
         as franchise_la_loi_attendu_t
  from public.motifs_refus_remise(:D1) where rang = 3;
update public.devis_lignes set taux_tva_centiemes = 0, generation = 9  where id = :L2;
update public.devis_lignes set taux_tva_centiemes = 0, generation = 10 where id = :L3;
update public.devis_lignes set taux_tva_centiemes = 0, generation = 11 where id = :L4;
update public.devis_lignes set taux_tva_centiemes = 0, generation = 12 where id = :L5;
execute fautives(:D1, :L6::text);
update public.devis_lignes set taux_tva_centiemes = 0, generation = 13 where id = :L6;
execute motifs(:D1, '—');
rollback;

\echo ''
\echo '=== 3 b. devis_taux_sans_tva (UNE PRUDENCE) au RÉEL — une ligne chiffrée à 0 (poste offert, option) est fautive ; 20 % est juste ==='
\echo '    (la loi permet une ligne sans TVA dans quelques cas — la sous-traitance en autoliquidation, CGI 283 2 nonies —'
\echo '     qu’Opus ne sait pas encore imprimer : ce n’est pas « la loi », c’est une prudence)'
\echo '    attendu : devis_taux_sans_tva ×2 (L2, L3), nature prudence et la phrase du contrat, puis conso_tva_intra de'
\echo '              l’entreprise (A n’a aucun n° de TVA) ;'
\echo '              les deux lignes passées à 20 % et 10 % → il ne reste que conso_tva_intra'
-- ==========================================================================
begin;
execute fiche_a('reel');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 2000, false, 2);
execute chiffree(:L2, :D1, 2000, 'poste', 4500, 0, true, 3);
execute chiffree(:L3, :D1, 3000, 'option', 10000, 0, false, 4);
execute motifs(:D1, 'devis_taux_sans_tva,devis_taux_sans_tva,conso_tva_intra');
execute fautives(:D1, concat_ws(',', :L2::text, :L3::text));
select pg_temp.v(count(*) = 2 and bool_and(nature = 'prudence'
         and phrase = 'Au régime réel, une ligne sans TVA n’est possible que dans quelques cas, comme la sous-traitance en autoliquidation, qu’Opus ne sait pas encore imprimer : corrigez le taux de cette ligne.'))
         as reel_sans_tva_prudence_attendu_t
  from public.motifs_refus_remise(:D1) where rang = 3;
update public.devis_lignes set taux_tva_centiemes = 2000, generation = 5 where id = :L2;
update public.devis_lignes set taux_tva_centiemes = 1000, generation = 6 where id = :L3;
execute motifs(:D1, 'conso_tva_intra');
rollback;

\echo ''
\echo '=== 3 c. RÉGIME NON DÉCLARÉ — aucune ligne n’est fautive (le motif regime_tva de l’entreprise le dit), avec ou sans fiche ==='
\echo '    attendu, deux fois : taux_regime 0 ; regime_tva 1'
-- ==========================================================================
begin;
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 2000, false, 2);
execute chiffree(:L2, :D1, 2000, 'option', 10000, 0, false, 3);
select pg_temp.v(count(*) filter (where rang = 3)) as taux_regime_sans_fiche_attendu_0,
       pg_temp.v(count(*) filter (where cle = 'regime_tva')) as regime_tva_attendu_1
  from public.motifs_refus_remise(:D1);
reset role;
execute fiche_a(null);
set local role authenticated;
select pg_temp.v(count(*) filter (where rang = 3)) as taux_regime_fiche_sans_regime_attendu_0,
       pg_temp.v(count(*) filter (where cle = 'regime_tva')) as regime_tva_attendu_1
  from public.motifs_refus_remise(:D1);
rollback;


-- ==========================================================================
\echo ''
\echo '=== 4. devis_lieu — des BLANCS ne sont pas un lieu (espaces, insécable, espace sans chasse) ; un seul des trois suffit ==='
\echo '    attendu : les trois colonnes rangées vides (null) ; devis_lieu ; puis « — » avec la ville seule,'
\echo '              le code postal seul, l’adresse seule'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis
   set lieu_adresse = '   ', lieu_code_postal = ' ' || chr(160) || chr(8239),
       lieu_ville = chr(160) || chr(8203) || ' ', generation = 3
 where id = :D1;
select pg_temp.v(lieu_adresse is null and lieu_code_postal is null and lieu_ville is null) as ranges_vides_attendu_t
  from public.devis where id = :D1;
execute motifs(:D1, 'devis_lieu');
update public.devis set lieu_ville = 'Lambesc', generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set lieu_ville = null, lieu_code_postal = '13410', generation = 5 where id = :D1;
execute motifs(:D1, '—');
update public.devis set lieu_code_postal = null, lieu_adresse = '4 rue de l''Essai', generation = 6 where id = :D1;
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 5. devis_delai — des blancs ne sont pas un délai ; c’est une RÈGLE D’OPUS (réponse du 05/11) ==='
\echo '    attendu : delai rangé vide ; devis_delai, nature regle_opus, rang 5 ; puis « — » ;'
\echo '    puis un délai fait d’un SEUL U+3000 (espace idéographique, HORS de la classe de blancs du projet) : rangé tel'
\echo '    quel, et la liste ne dit PAS devis_delai — elle vérifie une présence, pas un sens (relecture de 2b-1, BASE-1).'
\echo '    Ce cas FIGE le comportement d’aujourd’hui : il changera, avec lui, le jour où la classe sera élargie dans'
\echo '    toutes ses copies (lot de consolidation) ; c’est 2c qui refusera à l’impression un délai sans lettre ni chiffre.'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set delai_execution = ' ' || chr(160) || ' ', generation = 3 where id = :D1;
select pg_temp.v(delai_execution is null) as range_vide_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_delai');
select pg_temp.v(rang = 5 and nature = 'regle_opus' and ligne_id is null) as rang_nature_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_delai';
update public.devis set delai_execution = 'Deux semaines', generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set delai_execution = chr(12288), generation = 5 where id = :D1;
select pg_temp.v(delai_execution = chr(12288)) as u3000_range_tel_quel_attendu_t from public.devis where id = :D1;
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 6. devis_validite — allumé (validité retirée), puis éteint (15 jours) ==='
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set validite_jours = null, generation = 3 where id = :D1;
execute motifs(:D1, 'devis_validite');
update public.devis set validite_jours = 15, generation = 4 where id = :D1;
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 7. devis_acompte_nature — en %, puis en euros ; pas d’acompte, pas de motif ==='
\echo '    attendu : « — » (aucun acompte) ; devis_acompte_nature (30 %) ; « — » (acompte) ;'
\echo '              devis_acompte_nature (100,00 €) ; « — » (arrhes) ; « — » (acompte retiré, nature retirée)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
execute motifs(:D1, '—');
update public.devis set acompte_centiemes = 3000, generation = 3 where id = :D1;
execute motifs(:D1, 'devis_acompte_nature');
update public.devis set acompte_nature = 'acompte', generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set acompte_centiemes = null, acompte_centimes = 10000, acompte_nature = null, generation = 5 where id = :D1;
execute motifs(:D1, 'devis_acompte_nature');
update public.devis set acompte_nature = 'arrhes', generation = 6 where id = :D1;
execute motifs(:D1, '—');
update public.devis set acompte_centimes = null, acompte_nature = null, generation = 7 where id = :D1;
execute motifs(:D1, '—');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 8. devis_acompte_ramene — EN EUROS seulement : la demande dépasse l’acompte appliqué ==='
\echo '    deux postes de 500,00 € en franchise : TTC 100 000 c'
\echo '    attendu : 2 000,00 € → ramené (acompte appliqué 100 000) ; 1 000,00 € (= TTC) → « — » ;'
\echo '              un poste retiré (TTC 50 000) → ramené SANS toucher à l’acompte ; 100 % → « — » ;'
\echo '              2 000,00 € sans nature → devis_acompte_nature PUIS devis_acompte_ramene (ordre des rangs)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 50000, 0, false, 2);
execute chiffree(:L2, :D1, 2000, 'poste', 50000, 0, false, 3);
update public.devis set acompte_centimes = 200000, acompte_nature = 'acompte', generation = 4 where id = :D1;
select pg_temp.v(acompte_ttc_centimes = 100000) as acompte_applique_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_acompte_ramene');
update public.devis set acompte_centimes = 100000, generation = 5 where id = :D1;
execute motifs(:D1, '—');
delete from public.devis_lignes where id = :L2;
select pg_temp.v(acompte_ttc_centimes = 50000) as acompte_ramene_par_le_retrait_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_acompte_ramene');
update public.devis set acompte_centimes = null, acompte_centiemes = 10000, generation = 6 where id = :D1;
execute motifs(:D1, '—');
update public.devis set acompte_centiemes = null, acompte_centimes = 200000, acompte_nature = null, generation = 7 where id = :D1;
execute motifs(:D1, 'devis_acompte_nature,devis_acompte_ramene');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 9. devis_reduction_ramenee — EN EUROS seulement : la demande dépasse la réduction appliquée ==='
\echo '    un poste de 1 000,00 € HT : brut 100 000 c'
\echo '    attendu : 2 000,00 € → ramenée (appliquée 100 000) ; 1 000,00 € (= brut) → « — » ; 500,00 € → « — » ;'
\echo '              100 % → « — » ; sans aucun poste, 0,01 € → devis_lignes PUIS devis_reduction_ramenee'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set remise_centimes = 200000, generation = 3 where id = :D1;
select pg_temp.v(remise_ht_centimes = 100000) as reduction_appliquee_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_reduction_ramenee');
update public.devis set remise_centimes = 100000, generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set remise_centimes = 50000, generation = 5 where id = :D1;
execute motifs(:D1, '—');
update public.devis set remise_centimes = null, remise_centiemes = 10000, generation = 6 where id = :D1;
select pg_temp.v(remise_ht_centimes = 100000) as cent_pour_cent_attendu_t from public.devis where id = :D1;
execute motifs(:D1, '—');
delete from public.devis_lignes where id = :L1;
update public.devis set remise_centiemes = null, remise_centimes = 1, generation = 7 where id = :D1;
execute motifs(:D1, 'devis_lignes,devis_reduction_ramenee');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 10. LES NEUF RANGS À LA FOIS — rangs 1 à 9, natures, phrases au CARACTÈRE près, aucune ligne en trop ==='
\echo '    un devis NEUF de A (franchise, entreprise complète) : aucun client, aucun lieu, ni délai, ni validité ;'
\echo '    une OPTION à 20 % (fautive en franchise, et pas un poste) ; un acompte de 50,00 € sans nature'
\echo '    (ramené : le TTC vaut 0) ; une réduction de 1,00 € (ramenée : le brut vaut 0) ; 2b-4 : le prix du devis'
\echo '    lui-même GRATUIT (0), 2b-5 : « Non » aux déchets, et 2b-6 : « Aucun » aux travaux d’énergie, pour rester'
\echo '    les NEUF rangs (les rangs 12, 13 et 14 sont éprouvés aux cas 24 à 27)'
\echo '    attendu : rangs 1,2,3,4,5,6,7,8,9 (le rang 3 sous sa clé de franchise) ; chaque phrase = celle du contrat'
\echo '              (annexe B.2 du cahier 2b, revue le 05/11 au soir, plus les deux clés de 2b-2 : DOUZE clés sur neuf rangs) ;'
\echo '              ligne_id posée sur le seul motif 3 ; aucune phrase ne porte de chiffre, d’euro,'
\echo '              d’apostrophe droite, d’espace insécable ni de barre oblique inverse'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
-- 2b-4 : gratuit, 2b-5 : « Non » aux déchets, et 2b-6 : « Aucun » aux
-- travaux d'énergie, pour rester les NEUF rangs.
insert into public.devis (id, pro_id, acompte_centimes, remise_centimes, cout_devis_centimes, dechets_concerne,
                          energie_travaux, generation)
values (:D1, :A, 5000, 100, 0, false, array['aucun'], 1);
execute chiffree(:L1, :D1, 1000, 'option', 10000, 2000, false, 2);
execute motifs(:D1, 'devis_client,devis_lignes,devis_taux_franchise,devis_lieu,devis_delai,devis_validite,devis_acompte_nature,devis_acompte_ramene,devis_reduction_ramenee');
with m as (select * from public.motifs_refus_remise(:D1) with ordinality as x(rang, cle, phrase, nature, ligne_id, o)),
     contrat(rang, cle, nature, phrase) as (values
  (1, 'devis_client',            'regle_opus', 'Ce devis ne s’adresse encore à personne : choisissez le client. La loi demande son nom pour un dépannage, une réparation ou un entretien signé dans vos locaux, et pour les services à la personne ; Opus le demande pour tous vos devis.'),
  (1, 'devis_pour_qui',          'regle_opus', 'Dites à quel titre ce client commande : selon la réponse, la loi ne demande pas les mêmes mentions sur le devis. Opus le demande pour tous vos devis.'),
  (2, 'devis_lignes',            'regle_opus', 'Ce devis ne chiffre encore aucun travail : ajoutez au moins un poste. La loi demande de décrire les travaux et leur prix pour un devis à un particulier ; Opus le demande pour tous vos devis.'),
  (3, 'devis_taux_franchise',    'loi',        'En franchise de TVA, aucune ligne ne porte de TVA : corrigez le taux de cette ligne.'),
  (3, 'devis_taux_sans_tva',     'prudence',   'Au régime réel, une ligne sans TVA n’est possible que dans quelques cas, comme la sous-traitance en autoliquidation, qu’Opus ne sait pas encore imprimer : corrigez le taux de cette ligne.'),
  (3, 'devis_taux_reduit_neuf',  'prudence',   'Mettez cette ligne au taux normal, ou changez votre réponse dans « Le chantier » : vous avez répondu que ces travaux font partie d’un chantier qui crée un bâtiment neuf.'),
  (4, 'devis_lieu',              'prudence',   'Écrivez le lieu des travaux. La loi le demande pour un dépannage, une réparation ou un entretien signé dans vos locaux, et pour les services à la personne ; Opus ne sait pas encore si ce devis en est un.'),
  (5, 'devis_delai',             'regle_opus', 'Écrivez le délai d’exécution des travaux. La loi le demande pour la plupart des devis à un particulier ; Opus le demande pour tous vos devis.'),
  (6, 'devis_validite',          'prudence',   'Choisissez la durée de validité du devis. La loi la demande pour un dépannage, une réparation ou un entretien signé dans vos locaux, et pour les services à la personne ; Opus ne sait pas encore si ce devis en est un.'),
  (7, 'devis_acompte_nature',    'prudence',   'Dites si la somme demandée d’avance est un acompte ou des arrhes : leurs effets ne sont pas les mêmes, et Opus ne choisit pas à votre place.'),
  (8, 'devis_acompte_ramene',    'prudence',   'L’acompte en euros dépasse le total du devis : Opus l’a ramené. Corrigez-le pour que le devis dise ce que vous voulez.'),
  (9, 'devis_reduction_ramenee', 'prudence',   'La réduction en euros dépasse le total des postes : Opus l’a ramenée. Corrigez-la pour que le devis dise ce que vous voulez.'))
select pg_temp.v((select count(*) from m)) as lignes_attendu_9,
       pg_temp.v((select string_agg(rang::text, ',' order by o) from m) = '1,2,3,4,5,6,7,8,9') as rangs_dans_l_ordre_attendu_t,
       pg_temp.v((select count(*) from m join contrat c using (rang)
         where m.cle = c.cle and m.nature = c.nature and m.phrase = c.phrase)) as conformes_au_contrat_attendu_9,
       pg_temp.v((select bool_and((m.ligne_id is not null) = (m.rang = 3)) from m)) as ligne_id_seulement_au_3_attendu_t,
       pg_temp.v((select ligne_id = :L1 from m where rang = 3)) as la_bonne_ligne_attendu_t,
       pg_temp.v((select bool_and(phrase !~ '[0-9€]' and position('''' in phrase) = 0
                        and position(chr(160) in phrase) = 0 and position(chr(8239) in phrase) = 0
                        and position(chr(92) in phrase) = 0) from m)) as phrases_propres_attendu_t,
       pg_temp.v((select pg_typeof(rang)::text from m limit 1) = 'smallint') as rang_smallint_attendu_t;
rollback;


-- ==========================================================================
\echo ''
\echo '=== 11 a. LES MOTIFS DE L’ENTREPRISE — rang 100 + position, clé et phrase = les deux moitiés coupées au PREMIER « : » ==='
\echo '    A sans fiche « Mon entreprise » ni frais : ses 11 motifs, dans l’ordre d’emetteur_incomplet(A),'
\echo '    rangs 101 à 111 ; frais_deplacement en regle_opus, regime_tva en prudence (relecture de 2b-1, TXT-7 : aucune'
\echo '    loi ne demande de déclarer son régime à Opus), les autres en loi — registre compris ; aucun ligne_id ;'
\echo '    et « cle: phrase » recomposée = l’élément d’emetteur_incomplet, au caractère près'
-- ==========================================================================
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 2000, false, 2);
with m as (select * from public.motifs_refus_remise(:D1) with ordinality as x(rang, cle, phrase, nature, ligne_id, o)
            where x.rang >= 100),
     e as (select * from unnest(public.emetteur_incomplet(:A)) with ordinality as y(motif, pos))
select pg_temp.v((select count(*) from m)) as motifs_entreprise_attendu_11,
       pg_temp.v((select count(*) from m join e on e.pos = m.rang - 100
         where m.cle || ': ' || m.phrase = e.motif)) as recomposes_attendu_11,
       pg_temp.v((select string_agg(rang::text, ',' order by o) from m)
         = '101,102,103,104,105,106,107,108,109,110,111') as rangs_attendu_t,
       pg_temp.v((select string_agg(cle || '=' || nature, ',' order by o) from m)
         = 'registre=loi,capital=loi,conso_telephone=loi,conso_email=loi,regime_tva=prudence,conso_mediateur=loi,'
           'conso_garantie_legale=loi,conso_modalites_paiement=loi,conso_modalites_execution=loi,'
           'conso_reclamations=loi,frais_deplacement=regle_opus') as cles_natures_attendu_t,
       pg_temp.v((select count(*) filter (where ligne_id is not null) from m)) as ligne_id_attendu_0,
       pg_temp.v((select count(*) filter (where phrase ~ '^\s' or phrase = '') from m)) as phrases_mal_coupees_attendu_0;
-- Et les motifs du DEVIS viennent AVANT : ici il n'y en a aucun.
select pg_temp.v(count(*) filter (where rang < 100)) as motifs_du_devis_attendu_0
  from public.motifs_refus_remise(:D1);
rollback;

\echo ''
\echo '=== 11 b. LES TROIS RÈGLES D’OPUS DE L’ENTREPRISE (réponse du 05/11) — entreprise lue il y a plus d’un an,'
\echo '          régime réel sans n° de TVA, aucun frais déclaré : nature regle_opus pour les trois ==='
\echo '    attendu : entreprise_ancienne=regle_opus,conso_tva_intra=regle_opus,frais_deplacement=regle_opus'
-- ==========================================================================
begin;
execute fiche_a('reel');
update public.entreprise_registre set verifie_le = now() - interval '400 days'
 where pro_id = :A and retiree_le is null;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 2000, false, 2);
select pg_temp.v(string_agg(cle || '=' || nature, ',' order by rang)
         = 'entreprise_ancienne=regle_opus,conso_tva_intra=regle_opus,frais_deplacement=regle_opus')
         as trois_regles_d_opus_attendu_t,
       string_agg(cle || '=' || nature, ',' order by rang) as lues
  from public.motifs_refus_remise(:D1);
rollback;

\echo ''
\echo '=== 11 c. LA PROFESSION RÉGLEMENTÉE — une PRUDENCE (Opus ne sait pas encore écrire titre, État et ordre) ==='
\echo '    A devient architecte (posé en superutilisateur) ; attendu : conso_profession_reglementee=prudence, seul'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
update public.professional_profiles set metiers = array['architecte'] where id = :A;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(string_agg(cle || '=' || nature, ',' order by rang)
         = 'conso_profession_reglementee=prudence') as prudence_attendu_t,
       string_agg(cle || '=' || nature, ',' order by rang) as lues
  from public.motifs_refus_remise(:D1);
rollback;


-- ==========================================================================
\echo ''
\echo '=== 12. OP027 — LE MÊME CODE ET LE MÊME MESSAGE, D’OÙ QU’ON APPELLE (critique B1) ==='
\echo '    Chaque refus est le dernier ordre de sa transaction (ou suivi d’un rollback to savepoint, 12 f),'
\echo '    relevé aussitôt par :ERROR, LAST_ERROR_SQLSTATE et LAST_ERROR_MESSAGE, et JUGÉ après l’annulation.'
-- ==========================================================================

\echo ''
\echo '--- 12 a. A demande la liste du devis de B → OP027 (refus 1/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, generation) values (:DB, :B, 1);
select pg_temp.v(count(*)) as b_lit_son_devis_attendu_1 from public.devis where id = :DB;
select pg_temp.v(count(*) > 0) as b_a_sa_liste_attendu_t from public.motifs_refus_remise(:DB);
set local request.jwt.claim.sub = :A;
select * from public.motifs_refus_remise(:DB);
\set e12a_err :ERROR
\set e12a_code :LAST_ERROR_SQLSTATE
\set e12a_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 12 b. A, un identifiant inventé → OP027 (refus 2/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select * from public.motifs_refus_remise(:DI);
\set e12b_err :ERROR
\set e12b_code :LAST_ERROR_SQLSTATE
\set e12b_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 12 c. A, un identifiant vide → OP027 (refus 3/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select * from public.motifs_refus_remise(null);
\set e12c_err :ERROR
\set e12c_code :LAST_ERROR_SQLSTATE
\set e12c_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 12 d. P (particulier, sans fiche pro) demande la liste du devis de A → OP027 (refus 4/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
select pg_temp.v(count(*) > 0) as a_a_sa_liste_attendu_t from public.motifs_refus_remise(:D1);
set local request.jwt.claim.sub = :P;
select * from public.motifs_refus_remise(:D1);
\set e12d_err :ERROR
\set e12d_code :LAST_ERROR_SQLSTATE
\set e12d_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 12 e. P, un identifiant inventé → OP027 (refus 5/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
select * from public.motifs_refus_remise(:DI);
\set e12e_err :ERROR
\set e12e_code :LAST_ERROR_SQLSTATE
\set e12e_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 12 f. DEPUIS UNE FONCTION security definer — comme la remise de 2c l’appellera. L’enveloppe est'
\echo '          créée ET retirée dans la même transaction (le rollback la retire : sinon l’essai 49, cas 27b,'
\echo '          compterait une definer de plus). Le devis de A passe (attendu t), puis, derrière deux'
\echo '          savepoints : le devis de B → OP027 (refus 6/38), un identifiant inventé → OP027 (refus 7/38)'
begin;
create function public.essai_remise_enveloppe(p uuid)
returns table (cle text)
language plpgsql
security definer
set search_path = public
as $enveloppe$
begin
  return query select m.cle from public.motifs_refus_remise(p) m;
end;
$enveloppe$;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, generation) values (:DB, :B, 1);
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
select pg_temp.v(count(*) > 0) as a_passe_par_l_enveloppe_attendu_t from public.essai_remise_enveloppe(:D1);
savepoint s1;
select * from public.essai_remise_enveloppe(:DB);
\set e12f1_err :ERROR
\set e12f1_code :LAST_ERROR_SQLSTATE
\set e12f1_msg :LAST_ERROR_MESSAGE
rollback to savepoint s1;
savepoint s2;
select * from public.essai_remise_enveloppe(:DI);
\set e12f2_err :ERROR
\set e12f2_code :LAST_ERROR_SQLSTATE
\set e12f2_msg :LAST_ERROR_MESSAGE
rollback to savepoint s2;
rollback;
select pg_temp.v(count(*)) as enveloppe_retiree_attendu_0 from pg_proc where proname = 'essai_remise_enveloppe';

\echo '--- 12 g. PAR LA CLÉ DE SERVICE (bypassrls) — jeton de A : son devis passe (attendu t), le devis de B → OP027'
\echo '          (refus 8/38), un identifiant inventé → OP027 (refus 9/38) ; SANS jeton, le devis de A lui-même'
\echo '          → OP027 (refus 10/38) : la clé de service n’est l’entreprise de personne'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, generation) values (:DB, :B, 1);
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
set local role service_role;
select pg_temp.v(count(*) > 0) as service_jeton_a_son_devis_attendu_t from public.motifs_refus_remise(:D1);
select * from public.motifs_refus_remise(:DB);
\set e12g1_err :ERROR
\set e12g1_code :LAST_ERROR_SQLSTATE
\set e12g1_msg :LAST_ERROR_MESSAGE
rollback;
begin;
set local role service_role;
set local request.jwt.claim.sub = :A;
select * from public.motifs_refus_remise(:DI);
\set e12g2_err :ERROR
\set e12g2_code :LAST_ERROR_SQLSTATE
\set e12g2_msg :LAST_ERROR_MESSAGE
rollback;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
set local role service_role;
set local request.jwt.claim.sub = '';
select * from public.motifs_refus_remise(:D1);
\set e12g3_err :ERROR
\set e12g3_code :LAST_ERROR_SQLSTATE
\set e12g3_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 12 h. UN VISITEUR (anon) → « permission denied for function motifs_refus_remise » (refus 11/38)'
begin;
set local role anon;
select * from public.motifs_refus_remise(:DI);
\set e12h_err :ERROR
\set e12h_code :LAST_ERROR_SQLSTATE
\set e12h_msg :LAST_ERROR_MESSAGE
rollback;

\echo ''
\echo '--- 12 i. LE JUGEMENT : dix OP027 au MÊME message, et le refus du visiteur (attendu : t partout)'
select pg_temp.v(:'e12a_err'  = 'true' and :'e12a_code'  = 'OP027' and :'e12a_msg'  = :'MSG_OP027') as a_devis_de_b_attendu_t,
       pg_temp.v(:'e12b_err'  = 'true' and :'e12b_code'  = 'OP027' and :'e12b_msg'  = :'MSG_OP027') as b_invente_attendu_t,
       pg_temp.v(:'e12c_err'  = 'true' and :'e12c_code'  = 'OP027' and :'e12c_msg'  = :'MSG_OP027') as c_vide_attendu_t,
       pg_temp.v(:'e12d_err'  = 'true' and :'e12d_code'  = 'OP027' and :'e12d_msg'  = :'MSG_OP027') as d_particulier_attendu_t,
       pg_temp.v(:'e12e_err'  = 'true' and :'e12e_code'  = 'OP027' and :'e12e_msg'  = :'MSG_OP027') as e_particulier_invente_attendu_t;
select pg_temp.v(:'e12f1_err' = 'true' and :'e12f1_code' = 'OP027' and :'e12f1_msg' = :'MSG_OP027') as f_definer_devis_de_b_attendu_t,
       pg_temp.v(:'e12f2_err' = 'true' and :'e12f2_code' = 'OP027' and :'e12f2_msg' = :'MSG_OP027') as f_definer_invente_attendu_t,
       pg_temp.v(:'e12g1_err' = 'true' and :'e12g1_code' = 'OP027' and :'e12g1_msg' = :'MSG_OP027') as g_service_devis_de_b_attendu_t,
       pg_temp.v(:'e12g2_err' = 'true' and :'e12g2_code' = 'OP027' and :'e12g2_msg' = :'MSG_OP027') as g_service_invente_attendu_t,
       pg_temp.v(:'e12g3_err' = 'true' and :'e12g3_code' = 'OP027' and :'e12g3_msg' = :'MSG_OP027') as g_service_sans_jeton_attendu_t,
       pg_temp.v(:'e12h_err'  = 'true' and :'e12h_code'  = '42501'
         and :'e12h_msg' = 'permission denied for function motifs_refus_remise') as h_visiteur_attendu_t;


-- ==========================================================================
\echo ''
\echo '=== 13. D4-c — AUCUN MOTIF NE DÉPEND DE L’ORIGINE : trois devis identiques sauf leurs liens et la façon dont'
\echo '        ils ont été ouverts (manuelle ; demande + urgence ; urgence seule) rendent la MÊME liste ==='
\echo '    état 1 : pas de réponse « à quel titre » (2b-2), une ligne fautive (option à 20 % en franchise), délai et'
\echo '             validité vides, acompte de 30 % sans nature ; puis P bloque A, toujours dans l’état 1 — la liste ne'
\echo '             le voit pas (c’est la REMISE de 2c qui refusera) ; état 2 : tout corrigé, la réponse donnée.'
\echo '             2b-4 : les trois devis restent SANS prix du devis lui-même — devis_cout (rang 12) est dans les'
\echo '             trois listes, et la preuve D4-c le couvre contre l’origine.'
\echo '             2b-5 : ils restent aussi SANS réponse aux déchets — devis_dechets (rang 13, prudence) est dans les'
\echo '             trois listes, et la preuve D4-c couvre de même le motif nouveau contre l’origine.'
\echo '             2b-6 : et SANS réponse aux travaux d’énergie — devis_energie (rang 14, prudence) clôt les trois'
\echo '             listes : la preuve D4-c couvre le rang 14 contre l’origine.'
\echo '             attendu : non vide, non vide, devis_cout,devis_dechets,devis_energie, et X = Y = Z à chaque fois (t ×3)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, client_id, quote_request_id, sos_request_id, source, objet,
                          lieu_adresse, lieu_code_postal, lieu_ville, acompte_centiemes, generation) values
 (:DX, :A, :C1, null, null, 'manuelle', 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc', 3000, 1),
 (:DY, :A, :C1, :QA,  :SA,  'demande',  'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc', 3000, 1),
 (:DZ, :A, :C1, null, :SA,  'urgence',  'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc', 3000, 1);
select pg_temp.v(string_agg(source || ':' || (quote_request_id is not null) || ':' || (sos_request_id is not null), ',' order by id)
         = 'manuelle:false:false,demande:true:true,urgence:false:true') as origines_differentes_attendu_t
  from public.devis where id in (:DX, :DY, :DZ);
execute chiffree('f4930000-0000-4000-8000-0000000000a1', :DX, 1000, 'poste',  100000, 0,    false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000a2', :DX, 2000, 'option', 10000,  2000, false, 3);
execute chiffree('f4930000-0000-4000-8000-0000000000b1', :DY, 1000, 'poste',  100000, 0,    false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000b2', :DY, 2000, 'option', 10000,  2000, false, 3);
execute chiffree('f4930000-0000-4000-8000-0000000000c1', :DZ, 1000, 'poste',  100000, 0,    false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000c2', :DZ, 2000, 'option', 10000,  2000, false, 3);
\echo '-- état 1 (attendu : cles_attendu_t t, x_y_z_identiques_attendu_t t)'
execute trois_listes(:DX, :DY, :DZ, 'devis_pour_qui,devis_taux_franchise,devis_delai,devis_validite,devis_acompte_nature,devis_cout,devis_dechets,devis_energie');
\echo '-- état 1, après que P a bloqué A (attendu : t, t — la liste ne voit pas le blocage)'
set local request.jwt.claim.sub = :P;
insert into public.blocages (bloqueur_id, bloque_id) values (:P, :A);
set local request.jwt.claim.sub = :A;
execute trois_listes(:DX, :DY, :DZ, 'devis_pour_qui,devis_taux_franchise,devis_delai,devis_validite,devis_acompte_nature,devis_cout,devis_dechets,devis_energie');
\echo '-- état 2, tout corrigé sur les trois devis SAUF le prix du devis lui-même, les déchets et les travaux d’énergie (attendu : cles « devis_cout,devis_dechets,devis_energie », t, t)'
update public.devis set delai_execution = 'Deux semaines', validite_jours = 30, acompte_nature = 'arrhes',
                        pour_qui = 'consommateur', pour_qui_client = :C1, generation = 4
 where id in (:DX, :DY, :DZ);
update public.devis_lignes set taux_tva_centiemes = 0, generation = 5 where type = 'option' and devis_id in (:DX, :DY, :DZ);
execute trois_listes(:DX, :DY, :DZ, 'devis_cout,devis_dechets,devis_energie');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 14. LE CATALOGUE — la forme, les droits, ce que le corps lit et ce qu’il ne lit JAMAIS ==='
-- ==========================================================================
\echo '--- 14 a. une seule fonction de ce nom (aucune surcharge), sa signature et son type de retour (attendu : t partout)'
select pg_temp.v((select count(*) from pg_proc p join pg_namespace n on n.oid = p.pronamespace
         where p.proname = 'motifs_refus_remise') = 1) as une_seule_attendu_t,
       pg_temp.v(pg_get_function_identity_arguments(p.oid) = 'p_devis uuid') as argument_attendu_t,
       pg_temp.v(pg_get_function_result(p.oid)
         = 'TABLE(rang smallint, cle text, phrase text, nature text, ligne_id uuid)') as retour_attendu_t,
       pg_temp.v(p.proretset) as ensemble_attendu_t,
       pg_temp.v(not p.prosecdef) as invoker_attendu_t,
       pg_temp.v(p.provolatile = 's') as stable_attendu_t,
       pg_temp.v((select l.lanname from pg_language l where l.oid = p.prolang) = 'plpgsql') as plpgsql_attendu_t,
       pg_temp.v(p.proconfig = array['search_path=public']) as search_path_attendu_t,
       pg_temp.v(obj_description(p.oid, 'pg_proc') ~ 'Section 49\.9') as commentaire_attendu_t
  from pg_proc p
 where p.oid = 'public.motifs_refus_remise(uuid)'::regprocedure;

\echo '--- 14 b. les droits : ni PUBLIC, ni visiteur ; un compte connecté et la clé de service, oui (attendu : t | f | t | t)'
select pg_temp.v(p.proacl::text !~ '(^\{|,)=X') as pas_public_attendu_t,
       pg_temp.v(has_function_privilege('anon', p.oid, 'execute')) as anon_attendu_f,
       pg_temp.v(has_function_privilege('authenticated', p.oid, 'execute')) as connecte_attendu_t,
       pg_temp.v(has_function_privilege('service_role', p.oid, 'execute')) as service_attendu_t
  from pg_proc p
 where p.oid = 'public.motifs_refus_remise(uuid)'::regprocedure;

\echo '--- 14 c. LE CORPS, commentaires et chaînes retirés : il ne nomme QUE devis, devis_lignes, emetteur et, depuis'
\echo '          2b-3, emetteur_assurances (plus est_mon_entreprise et emetteur_incomplet), et AUCUN des mots de l’origine'
\echo '          ni des lectures entières (D4-c, critique B5) — ni, depuis 2b-2, `clients` (le type de la fiche ne décide de'
\echo '          rien) ; ni `chantier_neuf_conso`, de nouveau depuis le 13/11 : sortie en 2b-3 pour le motif de l’acompte,'
\echo '          elle n’y permet plus rien (CCH L. 271-1, L. 271-2) ; et, depuis 2b-5, emetteur_lieux_depot (les lieux de'
\echo '          dépôt, UNE lecture filtrée par pro_id — cas 26 c) entre dans la liste, et dechets_sur_place, qui ne'
\echo '          complète JAMAIS le tri, dans les mots interdits ; et, depuis 2b-6, emetteur_labels et'
\echo '          emetteur_sous_traitants (les signes de qualité et les sous-traitants, UNE lecture chacune, filtrée par'
\echo '          pro_id — cas 27 c) entrent dans la liste, et les mots du badge public (rge, rge_declare, rge_expire,'
\echo '          rge_url, rge_numero) et de l’identité d’un signe ou d’un sous-traitant (label_categories,'
\echo '          raison_sociale, siret, organisme, intitule, reference) dans les mots interdits — attendu : la liste'
\echo '          exacte, puis 0 | 0 | 0 | t'
with corps as (
  select regexp_replace(
           regexp_replace(
             regexp_replace(
               regexp_replace(p.prosrc, '"([a-z_][a-z0-9_]*)"', '\1', 'g'),
             '/\*.*?\*/', ' ', 'g'),
           '--[^\n]*', '', 'g'),
         '''(?:[^'']|'''')*''', '''''', 'g') as src,
         p.prosrc as brut
    from pg_proc p where p.oid = 'public.motifs_refus_remise(uuid)'::regprocedure
)
select pg_temp.v((select string_agg(distinct x[1], ',' order by x[1])
          from regexp_matches(src, 'public\s*\.\s*([a-z_][a-z0-9_]*)', 'g') as x)
         = 'devis,devis_lignes,emetteur,emetteur_assurances,emetteur_incomplet,emetteur_labels,emetteur_lieux_depot,emetteur_sous_traitants,est_mon_entreprise') as nomme_exactement_attendu_t,
       pg_temp.v((select count(*) from regexp_matches(src,
          '\m(quote_request_id|sos_request_id|source|quote_requests|sos_requests|callback_requests|demandes|demande_reponses|peut_faire_un_devis|to_jsonb|row_to_json|jsonb_populate_record|hstore|devis_tva|tarifs_pro|users|professional_profiles|preuves_tva|entreprise_registre|clients|chantier_neuf_conso|dechets_sur_place|rge|rge_declare|rge_expire|rge_url|rge_numero|label_categories|raison_sociale|siret|organisme|intitule|reference)\M',
          'gi'))) as mots_interdits_attendu_0,
       pg_temp.v((select count(*) from regexp_matches(src, '(%\s*rowtype|select\s+\*|\.\s*\*)', 'gi'))) as lectures_entieres_attendu_0,
       pg_temp.v((select count(*) from regexp_matches(brut, '''(qr|visite|dossier)''', 'gi'))) as mots_d_origine_attendu_0,
       pg_temp.v(position(chr(92) in brut) = 0 and position(chr(160) in brut) = 0 and position(chr(8239) in brut) = 0)
         as aucune_sequence_ni_insecable_attendu_t
  from corps;

\echo '--- 14 d. la base ne l’enregistre comme dépendante d’AUCUNE table (plpgsql, pas un corps SQL standard : attendu 0)'
select pg_temp.v(count(*)) as dependances_attendu_0
  from pg_depend d
 where d.classid = 'pg_proc'::regclass
   and d.objid = 'public.motifs_refus_remise(uuid)'::regprocedure
   and d.refclassid = 'pg_class'::regclass;

\echo '--- 14 e. les deux listes security definer NE BOUGENT PAS (essai 49, cas 27b et 27c ; essai 50, cas 13i) :'
\echo '          33 ouvertes, 32 fermées, et motifs_refus_remise dans aucune (attendu : 33 | 32 | 0)'
\echo '          (32 et non plus 31 depuis 2c-3b-1 : valider_devis, l exception nommée de C16, s y ajoute ; 33 depuis'
\echo '          2c-3b-3 : ranger_le_document, la seconde exception nommée de C16 ; la liste nominative est dans'
\echo '          l essai 49, cas 27b bis)'
select pg_temp.v(count(*) filter (where has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute')))
         as definer_ouvertes_attendu_33,
       pg_temp.v(count(*) filter (where not (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))))
         as definer_fermees_attendu_32,
       pg_temp.v(count(*) filter (where p.proname = 'motifs_refus_remise')) as elle_n_y_est_pas_attendu_0
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname not in ('pg_catalog', 'information_schema') and n.nspname !~ '^pg_' and p.prosecdef;

-- ==========================================================================
\echo ''
\echo '=== 15. « À QUEL TITRE ? » (2b-2) — devis_pour_qui : rang 1, une RÈGLE D’OPUS, EXCLUSIF de devis_client ; la'
\echo '        réponse ne vaut que pour SON client, et la base ne MUTE rien (49.4 ter) ==='
\echo '    a. la réponse retirée → devis_pour_qui (rang 1, regle_opus, la phrase du contrat, aucune ligne) ; remise → « — »'
\echo '    b. la réponse donnée pour un AUTRE client (le témoin vaut C2, le client C1) → devis_pour_qui'
\echo '    c. le client passe à C2, la réponse reste pour C1 → devis_pour_qui, et la réponse est INTACTE ; retour à C1 → « — »'
\echo '    d. client vide : témoin vide → devis_client SEUL ; témoin C1 → devis_client SEUL (jamais les deux)'
\echo '    e. les quatre réponses, chacune donnée pour C1 → « — » ×4 (l’entreprise de A est complète)'
\echo '    f. la fiche C1 SUPPRIMÉE par A : client_id passe à vide (set null), la réponse et son témoin RESTENT tels quels,'
\echo '       et la liste dit devis_client'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
execute client_c2;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
execute motifs(:D1, '—');
update public.devis set pour_qui = null, generation = 3 where id = :D1;
execute motifs(:D1, 'devis_pour_qui');
select pg_temp.v(count(*) = 1 and bool_and(rang = 1 and nature = 'regle_opus' and ligne_id is null
         and phrase = 'Dites à quel titre ce client commande : selon la réponse, la loi ne demande pas les mêmes mentions sur le devis. Opus le demande pour tous vos devis.')) as pour_qui_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_pour_qui';
update public.devis set pour_qui = 'consommateur', generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set pour_qui_client = :C2, generation = 5 where id = :D1;
execute motifs(:D1, 'devis_pour_qui');
update public.devis set pour_qui_client = :C1, client_id = :C2, generation = 6 where id = :D1;
execute motifs(:D1, 'devis_pour_qui');
select pg_temp.v(pour_qui = 'consommateur' and pour_qui_client = :C1 and client_id = :C2) as reponse_intacte_attendu_t
  from public.devis where id = :D1;
update public.devis set client_id = :C1, generation = 7 where id = :D1;
execute motifs(:D1, '—');
update public.devis set client_id = null, pour_qui_client = null, generation = 8 where id = :D1;
execute motifs(:D1, 'devis_client');
update public.devis set pour_qui_client = :C1, generation = 9 where id = :D1;
execute motifs(:D1, 'devis_client');
update public.devis set client_id = :C1, pour_qui = 'non_professionnel', generation = 10 where id = :D1;
execute motifs(:D1, '—');
update public.devis set pour_qui = 'professionnel_hors_activite', generation = 11 where id = :D1;
execute motifs(:D1, '—');
update public.devis set pour_qui = 'professionnel', generation = 12 where id = :D1;
execute motifs(:D1, '—');
update public.devis set pour_qui = 'consommateur', generation = 13 where id = :D1;
execute motifs(:D1, '—');
delete from public.clients where id = :C1;
select pg_temp.v(client_id is null and pour_qui = 'consommateur' and pour_qui_client = :C1) as fiche_partie_reponse_restee_attendu_t
  from public.devis where id = :D1;
execute motifs(:D1, 'devis_client');
rollback;

\echo '--- 15 g. une réponse INCONNUE → devis_pour_qui_check (refus 12/38), jugé en SQL juste après'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
update public.devis set pour_qui = 'autre', generation = 2 where id = :D1;
\set e15g_err :ERROR
\set e15g_code :LAST_ERROR_SQLSTATE
\set e15g_msg :LAST_ERROR_MESSAGE
rollback;
select pg_temp.v(:'e15g_err' = 'true' and :'e15g_code' = '23514'
         and :'e15g_msg' = 'new row for relation "devis" violates check constraint "devis_pour_qui_check"')
         as reponse_inconnue_refusee_attendu_t;


-- ==========================================================================
\echo ''
\echo '=== 16. LE FILTRE ET LES NATURES DE L’ENTREPRISE SELON LA RÉPONSE VALABLE (2b-2) ==='
\echo '    A devient (en superutilisateur) un entrepreneur individuel architecte, établissement qui n’est pas le siège,'
\echo '    adresse non transmise, au RNE, au régime réel : ses DOUZE… treize motifs sont relus d’abord (la donnée existe).'
\echo '    attendu, rang:clé=nature dans l’ordre de sortie :'
\echo '      consommateur, hors de son activité : les treize, les conso_ en loi (conso_tva_intra regle_opus) ;'
\echo '      non_professionnel : les treize, les conso_ en PRUDENCE (conso_tva_intra toujours regle_opus) ;'
\echo '      professionnel : 101, 102, 103 et 112 SEULEMENT — les deux adresses gardées en prudence, des TROUS dans les rangs ;'
\echo '      professionnel donné pour un AUTRE client, ou client vidé (témoin C1), ou fiche supprimée : rien n’est filtré'
-- ==========================================================================
begin;
update public.entreprise_registre set forme_juridique = '1000', est_ei = true, est_siege = false, adresse = null
 where pro_id = :A and retiree_le is null;
update public.professional_profiles set metiers = array['architecte'] where id = :A;
insert into public.emetteur (pro_id, registre, regime_tva) values (:A, 'rne', 'reel');
execute client_c2;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select pg_temp.v(string_agg(split_part(m, ': ', 1), ',' order by o)
         = 'conso_adresse_etablissement,nom_ei,conso_adresse_siege,conso_telephone,conso_email,conso_tva_intra,'
           'conso_mediateur,conso_garantie_legale,conso_modalites_paiement,conso_modalites_execution,'
           'conso_reclamations,frais_deplacement,conso_profession_reglementee') as treize_motifs_existent_attendu_t
  from unnest(public.emetteur_incomplet(:A)) with ordinality as u(m, o);
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 2000, false, 2);
execute liste(:D1, '101:conso_adresse_etablissement=loi,102:nom_ei=loi,103:conso_adresse_siege=loi,104:conso_telephone=l'
         || 'oi,105:conso_email=loi,106:conso_tva_intra=regle_opus,107:conso_mediateur=loi,108:conso_garantie_leg'
         || 'ale=loi,109:conso_modalites_paiement=loi,110:conso_modalites_execution=loi,111:conso_reclamations=lo'
         || 'i,112:frais_deplacement=regle_opus,113:conso_profession_reglementee=prudence');
update public.devis set pour_qui = 'professionnel_hors_activite', generation = 3 where id = :D1;
execute liste(:D1, '101:conso_adresse_etablissement=loi,102:nom_ei=loi,103:conso_adresse_siege=loi,104:conso_telephone=l'
         || 'oi,105:conso_email=loi,106:conso_tva_intra=regle_opus,107:conso_mediateur=loi,108:conso_garantie_leg'
         || 'ale=loi,109:conso_modalites_paiement=loi,110:conso_modalites_execution=loi,111:conso_reclamations=lo'
         || 'i,112:frais_deplacement=regle_opus,113:conso_profession_reglementee=prudence');
update public.devis set pour_qui = 'non_professionnel', generation = 4 where id = :D1;
execute liste(:D1, '101:conso_adresse_etablissement=prudence,102:nom_ei=loi,103:conso_adresse_siege=prudence,104:conso_t'
         || 'elephone=prudence,105:conso_email=prudence,106:conso_tva_intra=regle_opus,107:conso_mediateur=pruden'
         || 'ce,108:conso_garantie_legale=prudence,109:conso_modalites_paiement=prudence,110:conso_modalites_exec'
         || 'ution=prudence,111:conso_reclamations=prudence,112:frais_deplacement=regle_opus,113:conso_profession'
         || '_reglementee=prudence');
update public.devis set pour_qui = 'professionnel', generation = 5 where id = :D1;
execute liste(:D1, '101:conso_adresse_etablissement=prudence,102:nom_ei=loi,103:conso_adresse_siege=prudence,112:frais_d'
         || 'eplacement=regle_opus');
-- les rangs gardés sont 100 + LEUR position dans emetteur_incomplet : un trou, jamais une renumérotation
with m as (select * from public.motifs_refus_remise(:D1) where rang > 100),
     e as (select * from unnest(public.emetteur_incomplet(:A)) with ordinality as y(motif, pos))
select pg_temp.v((select count(*) from m join e on e.pos = m.rang - 100 where m.cle || ': ' || m.phrase = e.motif)
         = (select count(*) from m) and (select count(*) from m) = 4) as rangs_d_origine_attendu_t;
update public.devis set pour_qui_client = :C2, generation = 6 where id = :D1;
execute liste(:D1, '1:devis_pour_qui=regle_opus,101:conso_adresse_etablissement=loi,102:nom_ei=loi,103:conso_adresse_sie'
         || 'ge=loi,104:conso_telephone=loi,105:conso_email=loi,106:conso_tva_intra=regle_opus,107:conso_mediateu'
         || 'r=loi,108:conso_garantie_legale=loi,109:conso_modalites_paiement=loi,110:conso_modalites_execution=l'
         || 'oi,111:conso_reclamations=loi,112:frais_deplacement=regle_opus,113:conso_profession_reglementee=prud'
         || 'ence');
update public.devis set pour_qui_client = :C1, client_id = null, generation = 7 where id = :D1;
execute liste(:D1, '1:devis_client=regle_opus,101:conso_adresse_etablissement=loi,102:nom_ei=loi,103:conso_adresse_siege'
         || '=loi,104:conso_telephone=loi,105:conso_email=loi,106:conso_tva_intra=regle_opus,107:conso_mediateur='
         || 'loi,108:conso_garantie_legale=loi,109:conso_modalites_paiement=loi,110:conso_modalites_execution=loi'
         || ',111:conso_reclamations=loi,112:frais_deplacement=regle_opus,113:conso_profession_reglementee=pruden'
         || 'ce');
update public.devis set client_id = :C1, generation = 8 where id = :D1;
execute liste(:D1, '101:conso_adresse_etablissement=prudence,102:nom_ei=loi,103:conso_adresse_siege=prudence,112:frais_d'
         || 'eplacement=regle_opus');
update public.devis set pour_qui = null, generation = 9 where id = :D1;
execute liste(:D1, '1:devis_pour_qui=regle_opus,101:conso_adresse_etablissement=loi,102:nom_ei=loi,103:conso_adresse_sie'
         || 'ge=loi,104:conso_telephone=loi,105:conso_email=loi,106:conso_tva_intra=regle_opus,107:conso_mediateu'
         || 'r=loi,108:conso_garantie_legale=loi,109:conso_modalites_paiement=loi,110:conso_modalites_execution=l'
         || 'oi,111:conso_reclamations=loi,112:frais_deplacement=regle_opus,113:conso_profession_reglementee=prud'
         || 'ence');
update public.devis set pour_qui = 'professionnel', generation = 10 where id = :D1;
delete from public.clients where id = :C1;
execute liste(:D1, '1:devis_client=regle_opus,101:conso_adresse_etablissement=loi,102:nom_ei=loi,103:conso_adresse_siege'
         || '=loi,104:conso_telephone=loi,105:conso_email=loi,106:conso_tva_intra=regle_opus,107:conso_mediateur='
         || 'loi,108:conso_garantie_legale=loi,109:conso_modalites_paiement=loi,110:conso_modalites_execution=loi'
         || ',111:conso_reclamations=loi,112:frais_deplacement=regle_opus,113:conso_profession_reglementee=pruden'
         || 'ce');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 17. devis_taux_reduit_neuf (2b-2) — au RÉEL, une ligne à 10 % ou 5,5 % quand l’artisan a répondu « Oui » à la'
\echo '        question TVA de « Le chantier » : UNE clé par ligne, et les deux clés du réel ALTERNENT dans l’ordre'
\echo '    lignes : zone L7 (sans taux) ; L1 poste 20 % (juste) ; L2 poste 10 % ordre 2000 ; L5 poste 0 % ordre 2500 ;'
\echo '             L6 poste 5,5 % ordre 3000 ; L3 OPTION 5,5 % ordre 4000 ; L4 poste OFFERT 10 % ordre 5000'
\echo '    attendu : question vide, « Non », ou seule la question des DROITS à « Oui » → devis_taux_sans_tva sur L5 seulement ;'
\echo '              « Oui » → L2 neuf, L5 sans TVA, L6 neuf, L3 neuf, L4 neuf (alignés), nature prudence, la phrase du contrat ;'
\echo '              en franchise → cinq devis_taux_franchise, aucun neuf ; régime vide → aucun motif de ligne ;'
\echo '              au réel, tout passé à 20 % → il ne reste que conso_tva_intra'
-- ==========================================================================
begin;
execute fiche_a('reel');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute titre(:L7, :D1, 500, 'zone', 2);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 2000, false, 3);
execute chiffree(:L2, :D1, 2000, 'poste', 10000, 1000, false, 4);
execute chiffree(:L5, :D1, 2500, 'poste', 10000, 0, false, 5);
execute chiffree(:L6, :D1, 3000, 'poste', 10000, 550, false, 6);
execute chiffree(:L3, :D1, 4000, 'option', 10000, 550, false, 7);
execute chiffree(:L4, :D1, 5000, 'poste', 4500, 1000, true, 8);
execute motifs(:D1, 'devis_taux_sans_tva,conso_tva_intra');
execute fautives(:D1, :L5::text);
update public.devis set chantier_neuf_tva = false, generation = 9 where id = :D1;
execute motifs(:D1, 'devis_taux_sans_tva,conso_tva_intra');
update public.devis set chantier_neuf_tva = null, chantier_neuf_conso = true, generation = 10 where id = :D1;
execute motifs(:D1, 'devis_taux_sans_tva,conso_tva_intra');
update public.devis set chantier_neuf_tva = true, chantier_neuf_conso = null, generation = 11 where id = :D1;
execute motifs(:D1, 'devis_taux_reduit_neuf,devis_taux_sans_tva,devis_taux_reduit_neuf,devis_taux_reduit_neuf,devis_taux_reduit_neuf,conso_tva_intra');
execute fautives(:D1, concat_ws(',', :L2::text, :L5::text, :L6::text, :L3::text, :L4::text));
select pg_temp.v(string_agg(ligne_id::text || '=' || cle, ',' order by o)
         = concat_ws(',', :L2::text || '=devis_taux_reduit_neuf', :L5::text || '=devis_taux_sans_tva',
                     :L6::text || '=devis_taux_reduit_neuf', :L3::text || '=devis_taux_reduit_neuf',
                     :L4::text || '=devis_taux_reduit_neuf')) as cles_alignees_sur_les_lignes_attendu_t
  from public.motifs_refus_remise(:D1) with ordinality as m(rang, cle, phrase, nature, ligne_id, o) where rang = 3;
select pg_temp.v(count(*) = 4 and bool_and(nature = 'prudence' and phrase = 'Mettez cette ligne au taux normal, ou changez votre réponse dans « Le chantier » : vous avez répondu que ces travaux font partie d’un chantier qui crée un bâtiment neuf.')) as reduit_neuf_prudence_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_taux_reduit_neuf';
reset role;
update public.emetteur set regime_tva = 'franchise' where pro_id = :A;
set local role authenticated;
execute motifs(:D1, 'devis_taux_franchise,devis_taux_franchise,devis_taux_franchise,devis_taux_franchise,devis_taux_franchise');
execute fautives(:D1, concat_ws(',', :L1::text, :L2::text, :L6::text, :L3::text, :L4::text));
reset role;
update public.emetteur set regime_tva = null where pro_id = :A;
set local role authenticated;
select pg_temp.v(count(*) filter (where rang = 3)) as regime_vide_aucune_ligne_attendu_0,
       pg_temp.v(count(*) filter (where cle = 'regime_tva')) as regime_tva_attendu_1
  from public.motifs_refus_remise(:D1);
reset role;
update public.emetteur set regime_tva = 'reel' where pro_id = :A;
set local role authenticated;
update public.devis_lignes set taux_tva_centiemes = 2000, generation = 12 where id = :L2;
update public.devis_lignes set taux_tva_centiemes = 2000, generation = 13 where id = :L5;
update public.devis_lignes set taux_tva_centiemes = 2000, generation = 14 where id = :L6;
update public.devis_lignes set taux_tva_centiemes = 2000, generation = 15 where id = :L3;
update public.devis_lignes set taux_tva_centiemes = 2000, generation = 16 where id = :L4;
execute motifs(:D1, 'conso_tva_intra');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 18. LA DATE DU « OUI » AU CHANTIER NEUF (2b-2, tient_le_devis, point 1 bis) — posée par la BASE quand la réponse'
\echo '        DEVIENT vraie, gardée ensuite, effacée quand elle cesse de l’être ; une date envoyée est ignorée ==='
\echo '    attendu : vide à la naissance ; posée au « Oui » ; GARDÉE par une autre écriture, par le recalcul d’une ligne,'
\echo '              par un « Oui » renvoyé, par une date de 2001 écrite en superutilisateur, par la cascade d’une fiche'
\echo '              supprimée ; effacée par « Non » et par vide ; un nouveau « Oui » en pose une PLUS RÉCENTE ; à'
\echo '              l’insertion en superutilisateur, une date envoyée est remplacée (Oui) ou vidée (sinon)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
select pg_temp.v(chantier_neuf_conso_le is null) as vide_a_la_naissance_attendu_t from public.devis where id = :D1;
update public.devis set chantier_neuf_conso = true, generation = 2 where id = :D1;
select chantier_neuf_conso_le as date_oui from public.devis where id = :D1 \gset
select pg_temp.v(chantier_neuf_conso_le is not null and chantier_neuf_conso_le >= now()
         and chantier_neuf_conso_le <= clock_timestamp()) as posee_par_la_base_attendu_t
  from public.devis where id = :D1;
update public.devis set objet = 'Extension', generation = 3 where id = :D1;
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 4);
update public.devis set chantier_neuf_conso = true, generation = 5 where id = :D1;
select pg_temp.v(chantier_neuf_conso_le = :'date_oui'::timestamptz) as gardee_par_trois_ecritures_attendu_t
  from public.devis where id = :D1;
reset role;
update public.devis set chantier_neuf_conso_le = '2001-01-01', generation = 6 where id = :D1;
set local role authenticated;
select pg_temp.v(chantier_neuf_conso_le = :'date_oui'::timestamptz) as date_de_2001_ignoree_attendu_t
  from public.devis where id = :D1;
update public.devis set chantier_neuf_conso = false, generation = 7 where id = :D1;
select pg_temp.v(chantier_neuf_conso_le is null) as effacee_par_non_attendu_t from public.devis where id = :D1;
update public.devis set chantier_neuf_conso = true, generation = 8 where id = :D1;
select chantier_neuf_conso_le as date_oui2 from public.devis where id = :D1 \gset
select pg_temp.v(chantier_neuf_conso_le > :'date_oui'::timestamptz) as nouvelle_date_plus_recente_attendu_t
  from public.devis where id = :D1;
delete from public.clients where id = :C1;
select pg_temp.v(client_id is null and chantier_neuf_conso is true
         and chantier_neuf_conso_le = :'date_oui2'::timestamptz) as gardee_par_la_cascade_attendu_t
  from public.devis where id = :D1;
update public.devis set chantier_neuf_conso = null, generation = 9 where id = :D1;
select pg_temp.v(chantier_neuf_conso_le is null) as effacee_par_vide_attendu_t from public.devis where id = :D1;
reset role;
insert into public.devis (id, pro_id, chantier_neuf_conso, chantier_neuf_conso_le, generation)
values (:DX, :A, true, '2001-01-01', 1), (:DY, :A, false, '2001-01-01', 1), (:DZ, :A, null, '2001-01-01', 1);
select pg_temp.v(count(*) filter (where id = :DX and chantier_neuf_conso_le >= now())
         + count(*) filter (where id in (:DY, :DZ) and chantier_neuf_conso_le is null) = 3) as insertion_date_envoyee_attendu_t
  from public.devis where id in (:DX, :DY, :DZ);
rollback;

\echo '--- 18 b. le TÉLÉPHONE écrit la date → « permission denied for table devis » (refus 13/38), jugé en SQL juste après'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
update public.devis set chantier_neuf_conso = true, chantier_neuf_conso_le = '2001-01-01', generation = 2 where id = :D1;
\set e18b_err :ERROR
\set e18b_code :LAST_ERROR_SQLSTATE
\set e18b_msg :LAST_ERROR_MESSAGE
rollback;
select pg_temp.v(:'e18b_err' = 'true' and :'e18b_code' = '42501'
         and :'e18b_msg' = 'permission denied for table devis') as date_ecrite_par_le_telephone_refusee_attendu_t;

-- ==========================================================================
\echo ''
\echo '=== 19. LA RÉPARATION URGENTE (2b-3, 49.3 bis) — un POSTE seulement, par une contrainte À PART (devis_ligne_urgence_check) ==='
\echo '    a. la donnée existe : un poste naît ÉTEINT (le défaut) ; A l’allume, en crée un né urgent, puis l’éteint, par'
\echo '       le chemin d’un client (droits de colonne insert ET update) ; la liste n’en dit rien (« — » ×2)'
\echo '    puis six refus, chacun le dernier ordre de sa transaction, jugés en SQL (refus 14 à 19 / 21)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(urgence is false) as nait_eteinte_attendu_t from public.devis_lignes where id = :L1;
update public.devis_lignes set urgence = true, generation = 3 where id = :L1;
select pg_temp.v(urgence is true) as allumee_par_le_client_attendu_t from public.devis_lignes where id = :L1;
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite,
                                 prix_unitaire_centimes, taux_tva_centiemes, urgence, generation)
values (:L2, :D1, 2000, 'poste', 'Ligne d’essai urgente', 1000, 'forfait', 5000, 0, true, 4);
select pg_temp.v(count(*) = 2 and bool_and(urgence)) as deux_postes_urgents_attendu_t
  from public.devis_lignes where devis_id = :D1;
execute motifs(:D1, '—');
update public.devis_lignes set urgence = false, generation = 5 where id = :L1;
select pg_temp.v(urgence is false) as eteinte_par_le_client_attendu_t from public.devis_lignes where id = :L1;
execute motifs(:D1, '—');
rollback;

\echo '--- 19 a. une OPTION marquée urgente → devis_ligne_urgence_check (refus 14/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite,
                                 prix_unitaire_centimes, taux_tva_centiemes, urgence, generation)
values (:L1, :D1, 1000, 'option', 'Option d’essai', 1000, 'forfait', 5000, 0, true, 2);
\set e19a_err :ERROR
\set e19a_code :LAST_ERROR_SQLSTATE
\set e19a_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 19 b. une ZONE marquée urgente → devis_ligne_urgence_check (refus 15/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, urgence, generation)
values (:L1, :D1, 1000, 'zone', 'Zone d’essai', true, 2);
\set e19b_err :ERROR
\set e19b_code :LAST_ERROR_SQLSTATE
\set e19b_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 19 c. une PIÈCE marquée urgente → devis_ligne_urgence_check (refus 16/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, urgence, generation)
values (:L1, :D1, 1000, 'piece', 'Pièce d’essai', true, 2);
\set e19c_err :ERROR
\set e19c_code :LAST_ERROR_SQLSTATE
\set e19c_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 19 d. une RÉSERVE marquée urgente → devis_ligne_urgence_check (refus 17/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, urgence, generation)
values (:L1, :D1, 1000, 'reserve', 'Réserve d’essai', true, 2);
\set e19d_err :ERROR
\set e19d_code :LAST_ERROR_SQLSTATE
\set e19d_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 19 e. un POSTE urgent changé en OPTION par update (l’application ne change jamais un type ; un client modifié'
\echo '          le peut, `type` est dans grant update) → devis_ligne_urgence_check (refus 18/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite,
                                 prix_unitaire_centimes, taux_tva_centiemes, urgence, generation)
values (:L1, :D1, 1000, 'poste', 'Poste d’essai urgent', 1000, 'forfait', 5000, 0, true, 2);
update public.devis_lignes set type = 'option', generation = 3 where id = :L1;
\set e19e_err :ERROR
\set e19e_code :LAST_ERROR_SQLSTATE
\set e19e_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 19 f. une ZONE urgente ET mal formée (une quantité) → devis_ligne_forme_check, nommée la PREMIÈRE dans l’ordre'
\echo '          alphabétique — la preuve, côté base, que CONTRAINTES_LIGNE range « urgence » en dernier (refus 19/38)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, urgence, generation)
values (:L1, :D1, 1000, 'zone', 'Zone d’essai', 1000, true, 2);
\set e19f_err :ERROR
\set e19f_code :LAST_ERROR_SQLSTATE
\set e19f_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 19 g. LE JUGEMENT : cinq refus de devis_ligne_urgence_check (23514), et devis_ligne_forme_check nommée devant elle (attendu : t ×6)'
select pg_temp.v(:'e19a_err' = 'true' and :'e19a_code' = '23514'
         and :'e19a_msg' = 'new row for relation "devis_lignes" violates check constraint "devis_ligne_urgence_check"') as a_option_urgente_attendu_t,
       pg_temp.v(:'e19b_err' = 'true' and :'e19b_code' = '23514'
         and :'e19b_msg' = 'new row for relation "devis_lignes" violates check constraint "devis_ligne_urgence_check"') as b_zone_urgente_attendu_t,
       pg_temp.v(:'e19c_err' = 'true' and :'e19c_code' = '23514'
         and :'e19c_msg' = 'new row for relation "devis_lignes" violates check constraint "devis_ligne_urgence_check"') as c_piece_urgente_attendu_t,
       pg_temp.v(:'e19d_err' = 'true' and :'e19d_code' = '23514'
         and :'e19d_msg' = 'new row for relation "devis_lignes" violates check constraint "devis_ligne_urgence_check"') as d_reserve_urgente_attendu_t,
       pg_temp.v(:'e19e_err' = 'true' and :'e19e_code' = '23514'
         and :'e19e_msg' = 'new row for relation "devis_lignes" violates check constraint "devis_ligne_urgence_check"') as e_poste_change_en_option_attendu_t,
       pg_temp.v(:'e19f_err' = 'true' and :'e19f_code' = '23514'
         and :'e19f_msg' = 'new row for relation "devis_lignes" violates check constraint "devis_ligne_forme_check"') as f_forme_nommee_d_abord_attendu_t;


-- ==========================================================================
\echo ''
\echo '=== 20. « À LA SIGNATURE » (2b-3, rang 10, devis_acompte_signature, une PRUDENCE) — permis seulement pour un client qui'
\echo '        commande pour son entreprise, ou TOUTES les lignes chiffrées urgentes pour un client à titre privé ou une'
\echo '        association ; JAMAIS par le bâtiment neuf (décision du 13/11, CCH L. 271-1 et L. 271-2) ; jamais sans acompte ==='
\echo '    attendu, dans l’ordre : — (vide) ; — (faux) ; devis_acompte_signature (vrai : rang 10, prudence, la phrase) ;'
\echo '      — (tout urgent, consommateur) ; devis_acompte_signature (une option) ; — (l’option retirée) ;'
\echo '      devis_acompte_signature (un poste OFFERT non urgent) ; — (marqué) ; devis_acompte_signature (un poste non urgent) ;'
\echo '      — (professionnel) ; devis_acompte_signature (chantier neuf, question des droits : ne permet plus, 13/11) ;'
\echo '      devis_acompte_signature (chantier : non) ;'
\echo '      — (tout urgent) ; — (une pièce ajoutée : un titre n’est jamais urgent, il ne compte pas) ;'
\echo '      devis_pour_qui,devis_acompte_signature (réponse vide ET tout urgent : la garde du « is not true ») ;'
\echo '      devis_pour_qui,devis_acompte_signature (réponse donnée pour un AUTRE client) ;'
\echo '      devis_acompte_signature (petite entreprise hors de son activité, tout urgent) ; — (non_professionnel, tout urgent) ;'
\echo '      — (consommateur) ; devis_acompte_signature (en EUROS, petite entreprise) ; — (sans acompte : l’échéance GARDÉE) ;'
\echo '      devis_lignes,devis_acompte_signature (aucune ligne) ×2 (un titre n’est pas une ligne chiffrée)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
execute client_c2;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set acompte_centiemes = 3000, acompte_nature = 'acompte', generation = 3 where id = :D1;
execute motifs(:D1, '—');
update public.devis set acompte_a_la_signature = false, generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set acompte_a_la_signature = true, generation = 5 where id = :D1;
select pg_temp.v(acompte_a_la_signature is true) as a_la_signature_ecrite_par_le_client_attendu_t
  from public.devis where id = :D1;
execute motifs(:D1, 'devis_acompte_signature');
select pg_temp.v(count(*) = 1 and bool_and(rang = 10 and nature = 'prudence' and ligne_id is null
         and phrase = 'Choisissez « Dès le 8e jour » pour l’acompte ou les arrhes : signé chez le client, ce devis pourrait n’autoriser aucun paiement avant, et Opus ne sait pas où il le sera.')) as signature_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_acompte_signature';
update public.devis_lignes set urgence = true, generation = 6 where id = :L1;
execute motifs(:D1, '—');
execute chiffree(:L2, :D1, 2000, 'option', 10000, 0, false, 7);
execute motifs(:D1, 'devis_acompte_signature');
delete from public.devis_lignes where id = :L2;
execute motifs(:D1, '—');
execute chiffree(:L3, :D1, 3000, 'poste', 4500, 0, true, 8);
execute motifs(:D1, 'devis_acompte_signature');
update public.devis_lignes set urgence = true, generation = 9 where id = :L3;
execute motifs(:D1, '—');
execute chiffree(:L4, :D1, 4000, 'poste', 10000, 0, false, 10);
execute motifs(:D1, 'devis_acompte_signature');
update public.devis set pour_qui = 'professionnel', generation = 11 where id = :D1;
execute motifs(:D1, '—');
-- Le bâtiment neuf ne permet PLUS « à la signature » (décision du
-- propriétaire du 13/11) : le motif reste.
update public.devis set pour_qui = 'consommateur', chantier_neuf_conso = true, generation = 12 where id = :D1;
execute motifs(:D1, 'devis_acompte_signature');
update public.devis set chantier_neuf_conso = false, generation = 13 where id = :D1;
execute motifs(:D1, 'devis_acompte_signature');
update public.devis_lignes set urgence = true, generation = 14 where id = :L4;
select pg_temp.v(count(*) filter (where type in ('poste', 'option')) = 3 and bool_and(urgence))
         as toutes_les_lignes_chiffrees_urgentes_attendu_t
  from public.devis_lignes where devis_id = :D1;
execute motifs(:D1, '—');
-- Un TITRE (une pièce) n'entre pas dans « tout urgent » : il n'est jamais
-- urgent (49.5), et ne doit pas faire revenir le motif (sabotage s8 de la
-- phase de la base : le filtre `type in ('poste', 'option')` retiré passait
-- au vert sans ce cas — un titre est faux, donc « pas toutes »).
execute titre(:L6, :D1, 500, 'piece', 15);
execute motifs(:D1, '—');
update public.devis set pour_qui = null, generation = 16 where id = :D1;
execute motifs(:D1, 'devis_pour_qui,devis_acompte_signature');
update public.devis set pour_qui = 'consommateur', pour_qui_client = :C2, generation = 17 where id = :D1;
execute motifs(:D1, 'devis_pour_qui,devis_acompte_signature');
update public.devis set pour_qui = 'professionnel_hors_activite', pour_qui_client = :C1, generation = 18 where id = :D1;
execute motifs(:D1, 'devis_acompte_signature');
update public.devis set pour_qui = 'non_professionnel', generation = 19 where id = :D1;
execute motifs(:D1, '—');
update public.devis set pour_qui = 'consommateur', generation = 20 where id = :D1;
execute motifs(:D1, '—');
update public.devis set pour_qui = 'professionnel_hors_activite', acompte_centiemes = null, acompte_centimes = 5000,
                        generation = 21 where id = :D1;
execute motifs(:D1, 'devis_acompte_signature');
update public.devis set acompte_centimes = null, acompte_nature = null, generation = 22 where id = :D1;
execute motifs(:D1, '—');
select pg_temp.v(acompte_a_la_signature is true) as echeance_gardee_sans_acompte_attendu_t from public.devis where id = :D1;
update public.devis set pour_qui = 'consommateur', acompte_centiemes = 3000, acompte_nature = 'acompte', generation = 23
 where id = :D1;
delete from public.devis_lignes where devis_id = :D1;
execute motifs(:D1, 'devis_lignes,devis_acompte_signature');
execute titre(:L5, :D1, 500, 'zone', 24);
execute motifs(:D1, 'devis_lignes,devis_acompte_signature');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 21. L’ATTESTATION DÉCENNALE (2b-3, rang 11) — UNE clé au plus : devis_decennale (pas de réponse, prudence),'
\echo '        devis_attestation_date (« Oui », jointe SANS date, prudence), devis_attestation (« Oui », rien de joint ou des'
\echo '        dates passées, LA LOI) ; « Non » : rien n’est lu. La décennale du décor est retirée d’abord (la donnée existe) ==='
\echo '    attendu, dans l’ordre : 0 assurance ; devis_decennale (rang, nature, phrase) ; devis_attestation (idem) ; — (« Non ») ;'
\echo '      devis_attestation_date (idem) ; devis_decennale SEUL (réponse vidée, même assurance) ;'
\echo '      devis_attestation_date (une sans date + une passée) ; devis_attestation (il ne reste que la passée) ;'
\echo '      devis_attestation (+ une décennale SANS fichier datée 2999, + une RC pro jointe et valable) ;'
\echo '      — (une décennale jointe valable jusqu’au jour de Paris, dans la même transaction) ; trois décennales ;'
\echo '      — (une sans date en plus) ; — (« Non »)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
delete from public.emetteur_assurances where pro_id = :A;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(count(*)) as aucune_assurance_attendu_0 from public.emetteur_assurances where pro_id = :A;
execute motifs(:D1, 'devis_decennale');
select pg_temp.v(count(*) = 1 and bool_and(rang = 11 and nature = 'prudence' and ligne_id is null
         and phrase = 'Joignez dans « Mon entreprise » votre attestation décennale et sa date de fin, ou répondez « Non » dans « Le chantier » si ces travaux ne peuvent pas engager votre décennale.')) as decennale_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_decennale';
update public.devis set engage_decennale = true, generation = 3 where id = :D1;
select pg_temp.v(engage_decennale is true) as oui_ecrit_par_le_client_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_attestation');
select pg_temp.v(count(*) = 1 and bool_and(rang = 11 and nature = 'loi' and ligne_id is null
         and phrase = 'Joignez dans « Mon entreprise » votre attestation décennale et sa date de fin : la loi demande de la joindre à ce devis, puisque ses travaux peuvent engager cette garantie.')) as attestation_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_attestation';
update public.devis set engage_decennale = false, generation = 4 where id = :D1;
execute motifs(:D1, '—');
update public.devis set engage_decennale = true, generation = 5 where id = :D1;
reset role;
execute assurance_a('decennale', :A || '/attestation-sans-date.pdf', null);
set local role authenticated;
execute motifs(:D1, 'devis_attestation_date');
select pg_temp.v(count(*) = 1 and bool_and(rang = 11 and nature = 'prudence' and ligne_id is null
         and phrase = 'Écrivez dans « Mon entreprise » la date de fin de votre attestation décennale : sans elle, Opus ne sait pas si l’attestation jointe est encore valable.')) as attestation_date_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_attestation_date';
update public.devis set engage_decennale = null, generation = 6 where id = :D1;
execute motifs(:D1, 'devis_decennale');
update public.devis set engage_decennale = true, generation = 7 where id = :D1;
reset role;
execute assurance_a('decennale', :A || '/attestation-hier.pdf', (now() at time zone 'Europe/Paris')::date - 1);
set local role authenticated;
execute motifs(:D1, 'devis_attestation_date');
reset role;
delete from public.emetteur_assurances where pro_id = :A and valide_jusquau is null;
set local role authenticated;
execute motifs(:D1, 'devis_attestation');
reset role;
execute assurance_a('decennale', null, '2999-12-31');
execute assurance_a('rc_pro', :A || '/rc-pro.pdf', '2999-12-31');
set local role authenticated;
execute motifs(:D1, 'devis_attestation');
reset role;
execute assurance_a('decennale', :A || '/attestation-jour.pdf', (now() at time zone 'Europe/Paris')::date);
set local role authenticated;
execute motifs(:D1, '—');
select pg_temp.v(count(*) filter (where nature = 'decennale')) as trois_decennales_attendu_3
  from public.emetteur_assurances where pro_id = :A;
reset role;
execute assurance_a('decennale', :A || '/attestation-sans-date-2.pdf', null);
set local role authenticated;
execute motifs(:D1, '—');
update public.devis set engage_decennale = false, generation = 8 where id = :D1;
execute motifs(:D1, '—');
rollback;

-- 2c-5c (E0a) : À CÔTÉ D'UNE ATTESTATION SANS DATE, exprès. « Prévenir sans
-- bloquer » va laisser passer une attestation FINIE jointe seule : seule à
-- être là, elle rendrait « — » qu'elle finisse aujourd'hui ou hier, et un
-- `current_date` partout, dans « valable » comme dans « finie », passerait
-- sans un mot, à toute heure (mesuré le 02/01/2027 sur un prototype de cette
-- règle). La « sans date », elle, demande toujours sa date tant qu'aucune
-- n'est valable : ce cas reste la garde de `>=` (S3) et du jour de Paris
-- (S4), avant comme après cette règle.
\echo '--- 21 b. LE JOUR DE PARIS, ÉPROUVÉ ET NON LU (relecture BASE, M5) — la fonction tourne sous un AUTRE fuseau, une'
\echo '          attestation SANS DATE jointe à côté : Kiritimati (UTC+14), l’autre finit AUJOURD’HUI à Paris → — ; puis UTC−12'
\echo '          (Etc/GMT+12), l’autre finissait HIER à Paris → devis_attestation_date. Avec `current_date`, l’un des deux rougit'
\echo '          À TOUTE HEURE : le premier quand Paris a passé midi environ, le second avant (attendu : t, —, devis_attestation_date, t)'
begin;
execute fiche_a('franchise');
execute frais_a;
delete from public.emetteur_assurances where pro_id = :A;
execute assurance_a('decennale', :A || '/attestation-sans-date.pdf', null);
execute assurance_a('decennale', :A || '/attestation-jour.pdf', (now() at time zone 'Europe/Paris')::date);
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set engage_decennale = true, generation = 3 where id = :D1;
set local timezone = 'Pacific/Kiritimati';
select pg_temp.v(current_setting('TimeZone') = 'Pacific/Kiritimati') as fuseau_kiritimati_attendu_t;
select current_date as jour_du_fuseau, (now() at time zone 'Europe/Paris')::date as jour_de_paris;
execute motifs(:D1, '—');
reset role;
update public.emetteur_assurances set valide_jusquau = (now() at time zone 'Europe/Paris')::date - 1
 where pro_id = :A and valide_jusquau is not null;
set local role authenticated;
set local timezone = 'Etc/GMT+12';
select current_date as jour_du_fuseau, (now() at time zone 'Europe/Paris')::date as jour_de_paris;
execute motifs(:D1, 'devis_attestation_date');
select pg_temp.v((now() at time zone 'Pacific/Kiritimati')::date <> (now() at time zone 'Europe/Paris')::date
              or (now() at time zone 'Etc/GMT+12')::date <> (now() at time zone 'Europe/Paris')::date)
         as la_paire_departage_a_cette_heure_attendu_t;
rollback;


-- ==========================================================================
\echo ''
\echo '=== 22. LA DÉCENNALE D’UNE AUTRE ENTREPRISE NE COMPTE PAS — éprouvé par une ENVELOPPE security definer (relecture'
\echo '        BASE, I2) : comme la remise de 2c l’appellera, la RLS ne filtre plus, et seul `a.pro_id = v_pro` sépare A de B ==='
\echo '    A sans décennale, B avec une décennale jointe et valable. attendu : 1 ; devis_decennale (par l’enveloppe) ;'
\echo '    devis_attestation (par l’enveloppe, « Oui ») ; devis_attestation (appel direct) ; puis l’enveloppe retirée (0)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
delete from public.emetteur_assurances where pro_id = :A;
insert into public.emetteur_assurances (pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau)
values (:B, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13100 Aix-en-Provence', 'France métropolitaine',
        :B || '/attestation.pdf', '2999-12-31');
select pg_temp.v(count(*)) as decennale_valable_de_b_attendu_1
  from public.emetteur_assurances
 where pro_id = :B and nature = 'decennale' and attestation_chemin is not null and valide_jusquau >= current_date;
create function public.essai_remise_enveloppe(p uuid)
returns table (cle text)
language plpgsql
security definer
set search_path = public
as $enveloppe$
begin
  return query select m.cle from public.motifs_refus_remise(p) m;
end;
$enveloppe$;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = 'devis_decennale') as enveloppe_sans_reponse_attendu_t
  from public.essai_remise_enveloppe(:D1);
update public.devis set engage_decennale = true, generation = 3 where id = :D1;
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = 'devis_attestation') as enveloppe_oui_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute motifs(:D1, 'devis_attestation');
rollback;
select pg_temp.v(count(*)) as enveloppe_retiree_22_attendu_0 from pg_proc where proname = 'essai_remise_enveloppe';


-- ==========================================================================
\echo ''
\echo '=== 23. D4-c, ENCORE (2b-3) — l’urgence est un FAIT DE LIGNE, jamais l’origine : trois devis identiques sauf leurs liens et'
\echo '        la façon dont ils ont été ouverts (manuelle ; demande + urgence ; urgence seule), « à la signature », un acompte,'
\echo '        à titre privé, A sans décennale, rendent la MÊME liste ==='
\echo '    2b-4 : les trois devis restent SANS prix du devis lui-même — devis_cout (rang 12) —, 2b-5, SANS réponse aux'
\echo '    déchets — devis_dechets (rang 13, prudence) —, et, 2b-6, SANS réponse aux travaux d’énergie — devis_energie'
\echo '    (rang 14, prudence) clôt chaque liste ;'
\echo '    état 1 : un poste urgent et un poste NON urgent → devis_acompte_signature,devis_decennale,devis_cout,devis_dechets,'
\echo '    devis_energie ; état 2 : les deux urgents → devis_decennale,devis_cout,devis_dechets,devis_energie ; état 3 : « Non »'
\echo '    à la décennale → devis_cout,devis_dechets,devis_energie (t, t à chaque fois)'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
delete from public.emetteur_assurances where pro_id = :A;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, client_id, quote_request_id, sos_request_id, source, objet,
                          lieu_adresse, lieu_code_postal, lieu_ville, delai_execution, validite_jours,
                          acompte_centiemes, acompte_nature, acompte_a_la_signature, pour_qui, pour_qui_client, generation) values
 (:DX, :A, :C1, null, null, 'manuelle', 'Fuite', '4 rue de l''Essai', '13410', 'Lambesc', 'Aujourd’hui', 30,
  3000, 'acompte', true, 'consommateur', :C1, 1),
 (:DY, :A, :C1, :QA,  :SA,  'demande',  'Fuite', '4 rue de l''Essai', '13410', 'Lambesc', 'Aujourd’hui', 30,
  3000, 'acompte', true, 'consommateur', :C1, 1),
 (:DZ, :A, :C1, null, :SA,  'urgence',  'Fuite', '4 rue de l''Essai', '13410', 'Lambesc', 'Aujourd’hui', 30,
  3000, 'acompte', true, 'consommateur', :C1, 1);
select pg_temp.v(string_agg(source || ':' || (quote_request_id is not null) || ':' || (sos_request_id is not null), ',' order by id)
         = 'manuelle:false:false,demande:true:true,urgence:false:true') as origines_differentes_23_attendu_t
  from public.devis where id in (:DX, :DY, :DZ);
execute chiffree('f4930000-0000-4000-8000-0000000000a1', :DX, 1000, 'poste', 15000, 0, false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000a2', :DX, 2000, 'poste', 9000,  0, false, 3);
execute chiffree('f4930000-0000-4000-8000-0000000000b1', :DY, 1000, 'poste', 15000, 0, false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000b2', :DY, 2000, 'poste', 9000,  0, false, 3);
execute chiffree('f4930000-0000-4000-8000-0000000000c1', :DZ, 1000, 'poste', 15000, 0, false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000c2', :DZ, 2000, 'poste', 9000,  0, false, 3);
update public.devis_lignes set urgence = true, generation = 4 where ordre = 1000 and devis_id in (:DX, :DY, :DZ);
\echo '-- état 1 (attendu : t, t)'
execute trois_listes(:DX, :DY, :DZ, 'devis_acompte_signature,devis_decennale,devis_cout,devis_dechets,devis_energie');
\echo '-- état 2 (attendu : t, t)'
update public.devis_lignes set urgence = true, generation = 5 where ordre = 2000 and devis_id in (:DX, :DY, :DZ);
execute trois_listes(:DX, :DY, :DZ, 'devis_decennale,devis_cout,devis_dechets,devis_energie');
\echo '-- état 3 (attendu : devis_cout,devis_dechets,devis_energie, t, t)'
update public.devis set engage_decennale = false, generation = 6 where id in (:DX, :DY, :DZ);
execute trois_listes(:DX, :DY, :DZ, 'devis_cout,devis_dechets,devis_energie');
rollback;


-- ==========================================================================
\echo ''
\echo '=== 24. LES QUATORZE RANGS À LA FOIS (2b-3, 2b-4, 2b-5, 2b-6) — le devis du cas 10, plus « à la signature », A sans'
\echo '        décennale, le prix du devis lui-même VIDE, les déchets et les travaux d’énergie SANS réponse : rangs 1 à 14,'
\echo '        chaque phrase celle du contrat (VINGT-DEUX clés sur quatorze rangs), ligne_id posée sur le seul motif 3 ; aucune'
\echo '        phrase ne porte d’euro, d’apostrophe droite, d’espace insécable ni de barre oblique, et le seul chiffre est'
\echo '        le « 8e » de « Dès le 8e jour » (le libellé de la pastille) ==='
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
delete from public.emetteur_assurances where pro_id = :A;
set local role authenticated;
set local request.jwt.claim.sub = :A;
-- 2b-5 : aucune réponse aux déchets (vide = « Oui », par prudence) : devis_dechets, rang 13.
-- 2b-6 : aucune réponse aux travaux d'énergie : devis_energie, rang 14.
insert into public.devis (id, pro_id, acompte_centimes, remise_centimes, acompte_a_la_signature, generation)
values (:D1, :A, 5000, 100, true, 1);
execute chiffree(:L1, :D1, 1000, 'option', 10000, 2000, false, 2);
execute motifs(:D1, 'devis_client,devis_lignes,devis_taux_franchise,devis_lieu,devis_delai,devis_validite,devis_acompte_nature,devis_acompte_ramene,devis_reduction_ramenee,devis_acompte_signature,devis_decennale,devis_cout,devis_dechets,devis_energie');
with m as (select * from public.motifs_refus_remise(:D1) with ordinality as x(rang, cle, phrase, nature, ligne_id, o)),
     contrat(rang, cle, nature, phrase) as (values
  (1, 'devis_client',            'regle_opus', 'Ce devis ne s’adresse encore à personne : choisissez le client. La loi demande son nom pour un dépannage, une réparation ou un entretien signé dans vos locaux, et pour les services à la personne ; Opus le demande pour tous vos devis.'),
  (1, 'devis_pour_qui',          'regle_opus', 'Dites à quel titre ce client commande : selon la réponse, la loi ne demande pas les mêmes mentions sur le devis. Opus le demande pour tous vos devis.'),
  (2, 'devis_lignes',            'regle_opus', 'Ce devis ne chiffre encore aucun travail : ajoutez au moins un poste. La loi demande de décrire les travaux et leur prix pour un devis à un particulier ; Opus le demande pour tous vos devis.'),
  (3, 'devis_taux_franchise',    'loi',        'En franchise de TVA, aucune ligne ne porte de TVA : corrigez le taux de cette ligne.'),
  (3, 'devis_taux_sans_tva',     'prudence',   'Au régime réel, une ligne sans TVA n’est possible que dans quelques cas, comme la sous-traitance en autoliquidation, qu’Opus ne sait pas encore imprimer : corrigez le taux de cette ligne.'),
  (3, 'devis_taux_reduit_neuf',  'prudence',   'Mettez cette ligne au taux normal, ou changez votre réponse dans « Le chantier » : vous avez répondu que ces travaux font partie d’un chantier qui crée un bâtiment neuf.'),
  (4, 'devis_lieu',              'prudence',   'Écrivez le lieu des travaux. La loi le demande pour un dépannage, une réparation ou un entretien signé dans vos locaux, et pour les services à la personne ; Opus ne sait pas encore si ce devis en est un.'),
  (5, 'devis_delai',             'regle_opus', 'Écrivez le délai d’exécution des travaux. La loi le demande pour la plupart des devis à un particulier ; Opus le demande pour tous vos devis.'),
  (6, 'devis_validite',          'prudence',   'Choisissez la durée de validité du devis. La loi la demande pour un dépannage, une réparation ou un entretien signé dans vos locaux, et pour les services à la personne ; Opus ne sait pas encore si ce devis en est un.'),
  (7, 'devis_acompte_nature',    'prudence',   'Dites si la somme demandée d’avance est un acompte ou des arrhes : leurs effets ne sont pas les mêmes, et Opus ne choisit pas à votre place.'),
  (8, 'devis_acompte_ramene',    'prudence',   'L’acompte en euros dépasse le total du devis : Opus l’a ramené. Corrigez-le pour que le devis dise ce que vous voulez.'),
  (9, 'devis_reduction_ramenee', 'prudence',   'La réduction en euros dépasse le total des postes : Opus l’a ramenée. Corrigez-la pour que le devis dise ce que vous voulez.'),
  (10, 'devis_acompte_signature', 'prudence',  'Choisissez « Dès le 8e jour » pour l’acompte ou les arrhes : signé chez le client, ce devis pourrait n’autoriser aucun paiement avant, et Opus ne sait pas où il le sera.'),
  (11, 'devis_attestation',       'loi',       'Joignez dans « Mon entreprise » votre attestation décennale et sa date de fin : la loi demande de la joindre à ce devis, puisque ses travaux peuvent engager cette garantie.'),
  (11, 'devis_attestation_date',  'prudence',  'Écrivez dans « Mon entreprise » la date de fin de votre attestation décennale : sans elle, Opus ne sait pas si l’attestation jointe est encore valable.'),
  (11, 'devis_decennale',         'prudence',  'Joignez dans « Mon entreprise » votre attestation décennale et sa date de fin, ou répondez « Non » dans « Le chantier » si ces travaux ne peuvent pas engager votre décennale.'),
  (12, 'devis_cout',              'prudence',  'Dites si le devis lui-même est gratuit ou payant. La loi le demande au moins pour un dépannage, une réparation ou un entretien signé dans vos locaux ; Opus ne sait pas encore si ce devis en est un.'),
  (13, 'devis_dechets',           'prudence',  'Dites ce que deviendront les déchets : quantité, tri, lieux, coût. La loi le demande pour construire, rénover ou démolir un bâtiment, ou pour jardiner ; Opus ne sait pas encore si ce devis en relève.'),
  (13, 'devis_dechets_rubriques', 'loi',       'Dites ce que deviendront les déchets : quantité, tri, lieux, coût. La loi le demande pour construire, rénover ou démolir un bâtiment, ou pour jardiner, puisque vous avez répondu « Oui ».'),
  (14, 'devis_energie',           'prudence',  'Dites quels travaux d’énergie de la liste ce devis comporte, ou « Aucun de ces travaux ». La loi demande alors si vous détenez un label RGE ; Opus ne sait pas encore si ce devis en relève.'),
  (14, 'devis_energie_mentions',  'loi',       'Dites si vous détenez un label RGE pour les travaux d’énergie cochés, et si un sous-traitant fera tout ou partie de ce devis : la loi le demande pour un client qui commande à titre privé.'),
  (14, 'devis_energie_mentions_prudence', 'prudence', 'Dites si vous détenez un label RGE pour les travaux cochés, et si un sous-traitant fera tout ou partie de ce devis. La loi le demande à titre privé ; Opus ne sait pas encore si elle vise ce cas.'))
select pg_temp.v((select count(*) from m)) as lignes_attendu_14,
       pg_temp.v((select string_agg(rang::text, ',' order by o) from m) = '1,2,3,4,5,6,7,8,9,10,11,12,13,14') as rangs_dans_l_ordre_attendu_t,
       pg_temp.v((select count(*) from m join contrat c using (rang)
         where m.cle = c.cle and m.nature = c.nature and m.phrase = c.phrase)) as conformes_au_contrat_attendu_14,
       pg_temp.v((select count(*) from contrat) = 22 and (select count(distinct rang) from contrat) = 14) as vingt_deux_cles_quatorze_rangs_attendu_t,
       pg_temp.v((select bool_and((m.ligne_id is not null) = (m.rang = 3)) from m)) as ligne_id_seulement_au_3_attendu_t,
       pg_temp.v((select bool_and(position('€' in phrase) = 0 and position('''' in phrase) = 0
                        and position(chr(160) in phrase) = 0 and position(chr(8239) in phrase) = 0
                        and position(chr(92) in phrase) = 0
                        and replace(phrase, 'Dès le 8e jour', '') !~ '[0-9]') from contrat)) as phrases_propres_attendu_t,
       pg_temp.v((select bool_and(char_length(phrase) <= 200) from contrat where rang >= 10)) as phrases_courtes_attendu_t;
rollback;


-- ==========================================================================
\echo ''
\echo '=== 25. LE PRIX DU DEVIS LUI-MÊME (2b-4, 49.4 quinquies, rang 12, devis_cout, une PRUDENCE — réponse Q2) — vide = le'
\echo '        motif ; 0 (gratuit) et un montant (payant) le taisent pareil ; il ne lit ni la réponse « à quel titre », ni'
\echo '        l’origine, ni les tarifs (cas 14 c) ; la contrainte devis_cout_check borne la colonne de 0 à 100 000 centimes ==='
\echo '    a-d, f. allumé et éteint par le chemin d’un client, sur un devis où rien d’autre ne manque :'
\echo '      0 (le décor) → « — » ; vide → devis_cout (rang 12, prudence, la phrase, aucune ligne) ; 3 000 → « — », les'
\echo '      totaux INCHANGÉS (hors des totaux) ; vide ET la validité vide → 6 puis 12 ; vide pour un client'
\echo '      « professionnel » → toujours 12:devis_cout=prudence (le motif ne lit pas la réponse)'
\echo '    attendu : t | « — » | t | devis_cout | t | t | « — » | t | t | t'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(cout_devis_centimes = 0) as gratuit_ecrit_par_le_client_attendu_t from public.devis where id = :D1;
execute motifs(:D1, '—');
update public.devis set cout_devis_centimes = null, generation = 3 where id = :D1;
select pg_temp.v(cout_devis_centimes is null) as vide_ecrit_par_le_client_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_cout');
select pg_temp.v(count(*) = 1 and bool_and(rang = 12 and nature = 'prudence' and ligne_id is null
         and phrase = 'Dites si le devis lui-même est gratuit ou payant. La loi le demande au moins pour un dépannage, une réparation ou un entretien signé dans vos locaux ; Opus ne sait pas encore si ce devis en est un.'))
         as cout_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_cout';
update public.devis set cout_devis_centimes = 3000, generation = 4 where id = :D1;
select pg_temp.v(cout_devis_centimes = 3000) as payant_ecrit_par_le_client_attendu_t from public.devis where id = :D1;
execute motifs(:D1, '—');
select pg_temp.v(total_ht_centimes = 100000 and total_tva_centimes = 0 and total_ttc_centimes = 100000
                 and total_ttc_options_centimes = 100000
                 and (select string_agg(t.taux_tva_centiemes || ':' || t.base_centimes || ':' || t.tva_centimes, ',')
                        from public.devis_tva t where t.devis_id = :D1 and t.nb_lignes > 0) = '0:100000:0')
         as hors_des_totaux_attendu_t
  from public.devis where id = :D1;
update public.devis set cout_devis_centimes = null, validite_jours = null, generation = 5 where id = :D1;
execute liste(:D1, '6:devis_validite=prudence,12:devis_cout=prudence');
update public.devis set validite_jours = 30, pour_qui = 'professionnel', generation = 6 where id = :D1;
execute liste(:D1, '12:devis_cout=prudence');
rollback;

\echo '    e. vide ET la décennale sans réponse, A sans aucune attestation → 11 puis 12 (attendu : 0 | t)'
begin;
execute fiche_a('franchise');
execute frais_a;
delete from public.emetteur_assurances where pro_id = :A;
select pg_temp.v(count(*)) as aucune_assurance_25_attendu_0 from public.emetteur_assurances where pro_id = :A;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set cout_devis_centimes = null, generation = 3 where id = :D1;
execute liste(:D1, '11:devis_decennale=prudence,12:devis_cout=prudence');
rollback;

\echo '    g. l’artisan B écrit le prix du devis de A → 0 ligne, SANS erreur (la RLS), et rien ne change chez A'
\echo '       (attendu : devis_cout | 0 | t | devis_cout)'
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set cout_devis_centimes = null, generation = 3 where id = :D1;
execute motifs(:D1, 'devis_cout');
set local request.jwt.claim.sub = :B;
with u as (update public.devis set cout_devis_centimes = 0, generation = 9 where id = :D1 returning 1)
select pg_temp.v(count(*)) as b_ecrit_le_prix_de_a_attendu_0 from u;
set local request.jwt.claim.sub = :A;
select pg_temp.v(cout_devis_centimes is null and generation = 3) as rien_n_a_change_chez_a_attendu_t
  from public.devis where id = :D1;
execute motifs(:D1, 'devis_cout');
rollback;

\echo '--- 25 h1. le prix du devis lui-même à −1 → devis_cout_check (refus 20/38), jugé en SQL plus bas'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
update public.devis set cout_devis_centimes = -1, generation = 2 where id = :D1;
\set e25h1_err :ERROR
\set e25h1_code :LAST_ERROR_SQLSTATE
\set e25h1_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 25 h2. le prix du devis lui-même à 100 001 centimes → devis_cout_check (refus 21/38), jugé en SQL plus bas'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
update public.devis set cout_devis_centimes = 100001, generation = 2 where id = :D1;
\set e25h2_err :ERROR
\set e25h2_code :LAST_ERROR_SQLSTATE
\set e25h2_msg :LAST_ERROR_MESSAGE
rollback;

\echo '--- 25 h3. LES BORNES ACCEPTÉES : 0 à la création (le droit d’insertion porte la colonne) et 100 000 en'
\echo '          modification (1 000,00 €, le plafond des tarifs) ; puis LE JUGEMENT des deux refus (attendu : t ×5)'
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(cout_devis_centimes = 0) as zero_accepte_a_la_creation_attendu_t from public.devis where id = :D1;
update public.devis set cout_devis_centimes = 100000, generation = 3 where id = :D1;
select pg_temp.v(cout_devis_centimes = 100000) as cent_mille_accepte_attendu_t from public.devis where id = :D1;
execute motifs(:D1, '—');
rollback;
select pg_temp.v(:'e25h1_err' = 'true' and :'e25h1_code' = '23514'
         and :'e25h1_msg' = 'new row for relation "devis" violates check constraint "devis_cout_check"')
         as moins_un_refuse_attendu_t,
       pg_temp.v(:'e25h2_err' = 'true' and :'e25h2_code' = '23514'
         and :'e25h2_msg' = 'new row for relation "devis" violates check constraint "devis_cout_check"')
         as cent_mille_un_refuse_attendu_t;


-- ==========================================================================
\echo ''
\echo '=== 26. LES DÉCHETS DU CHANTIER (2b-5, 49.4 sexies, rang 13) — UNE clé au plus : devis_dechets (réponse VIDE,'
\echo '        prudence) ou devis_dechets_rubriques (réponse « Oui », la loi) ; « Non » tait tout. Une rubrique manque :'
\echo '        la quantité ou son unité ; le tri (« sur le chantier » n’y compte JAMAIS) ; un lieu choisi qui EXISTE chez A'
\echo '        (ou « Aucun dépôt ») ; le coût. Les contraintes des huit colonnes, JUGÉES EN SQL ==='
\echo '    a. allumé et éteint par le chemin d’un client, sur un devis où rien d’autre ne manque : « Non » (le décor) →'
\echo '       « — » ; vide → devis_dechets (rang 13, prudence, la phrase, aucune ligne) ; « Oui » → devis_dechets_rubriques'
\echo '       (rang 13, la loi, la phrase) ; il reste tant qu’UNE rubrique manque, et part quand les quatre sont là — les'
\echo '       totaux INCHANGÉS (le coût est hors des totaux) ; chacune retirée SEULE le rallume ; « sur le chantier » ne'
\echo '       remplace pas le tri, {aucune} le remplit ; « Aucun dépôt » remplace les lieux SI le tri ne nomme aucune sorte'
\echo '       (DROIT-R2 : le bois et le plâtre à part le rallument, un lieu de A qui existe l’éteint) ; « Non » le tait SANS RIEN'
\echo '       effacer ; les rangs dans l’ordre (6 puis 13 ; 12 puis 13) ; la réponse « professionnel » ne le lève pas'
\echo '    attendu : t partout, et les listes annoncées'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute lieu_de(:LA, :A);
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(dechets_concerne is false) as non_dans_le_decor_attendu_t from public.devis where id = :D1;
select pg_temp.v(count(*)) as le_lieu_de_a_existe_attendu_1 from public.emetteur_lieux_depot where id = :LA;
execute motifs(:D1, '—');
update public.devis set dechets_concerne = null, generation = 3 where id = :D1;
select pg_temp.v(dechets_concerne is null) as vide_ecrit_par_le_client_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_dechets');
select pg_temp.v(count(*) = 1 and bool_and(rang = 13 and nature = 'prudence' and ligne_id is null
         and phrase = 'Dites ce que deviendront les déchets : quantité, tri, lieux, coût. La loi le demande pour construire, rénover ou démolir un bâtiment, ou pour jardiner ; Opus ne sait pas encore si ce devis en relève.'))
         as vide_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_dechets';
update public.devis set dechets_concerne = true, generation = 4 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
select pg_temp.v(count(*) = 1 and bool_and(rang = 13 and nature = 'loi' and ligne_id is null
         and phrase = 'Dites ce que deviendront les déchets : quantité, tri, lieux, coût. La loi le demande pour construire, rénover ou démolir un bâtiment, ou pour jardiner, puisque vous avez répondu « Oui ».'))
         as oui_rang_nature_phrase_attendu_t
  from public.motifs_refus_remise(:D1) where cle = 'devis_dechets_rubriques';
\echo '-- les rubriques une à une : le point reste tant qu’une manque (attendu : devis_dechets_rubriques ×3, puis « — »)'
update public.devis set dechets_quantite_milliemes = 2500, dechets_unite = 'm3', generation = 5 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_flux = array['papier', 'bois'], generation = 6 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_lieux = array[:LA]::uuid[], generation = 7 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_cout_centimes = 45000, generation = 8 where id = :D1;
execute motifs(:D1, '—');
select pg_temp.v(total_ht_centimes = 100000 and total_tva_centimes = 0 and total_ttc_centimes = 100000
                 and total_ttc_options_centimes = 100000
                 and (select string_agg(t.taux_tva_centiemes || ':' || t.base_centimes || ':' || t.tva_centimes, ',')
                        from public.devis_tva t where t.devis_id = :D1 and t.nb_lignes > 0) = '0:100000:0')
         as cout_hors_des_totaux_attendu_t
  from public.devis where id = :D1;
\echo '-- chacune retirée SEULE le rallume (attendu : rubriques, « — », rubriques, « — »)'
update public.devis set dechets_quantite_milliemes = null, generation = 9 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_quantite_milliemes = 2500, generation = 10 where id = :D1;
execute motifs(:D1, '—');
update public.devis set dechets_unite = null, generation = 11 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_unite = 't', generation = 12 where id = :D1;
execute motifs(:D1, '—');
\echo '-- le tri : vide → rubriques ; « sur le chantier » seul ne le remplace PAS → rubriques ; {aucune} le remplit → « — »'
update public.devis set dechets_flux = null, generation = 13 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_sur_place = array['broyage', 'compostage'], generation = 14 where id = :D1;
select pg_temp.v(dechets_sur_place = array['broyage', 'compostage'] and dechets_flux is null)
         as sur_place_ecrit_tri_vide_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_flux = array['aucune'], generation = 15 where id = :D1;
execute motifs(:D1, '—');
\echo '-- les lieux : aucun → rubriques ; « Aucun dépôt » (le tri dit {aucune}) → « — » ; sans lui → rubriques ; le lieu remis → « — »'
update public.devis set dechets_lieux = null, generation = 16 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_sans_depot = true, generation = 17 where id = :D1;
execute motifs(:D1, '—');
\echo '-- DROIT-R2 (décision du 21/11 : « Le signaler ») : « Aucun dépôt » ne remplit les lieux que si le tri ne nomme'
\echo '   aucune sorte — le bois et le plâtre à part → rubriques ; un lieu de A qui existe → « — » ; le lieu retiré et'
\echo '   {aucune} remis → « — » (attendu : rubriques, « — », « — »)'
update public.devis set dechets_flux = array['bois', 'platre'], generation = 18 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_lieux = array[:LA]::uuid[], generation = 19 where id = :D1;
execute motifs(:D1, '—');
update public.devis set dechets_lieux = null, dechets_flux = array['aucune'], generation = 20 where id = :D1;
execute motifs(:D1, '—');
update public.devis set dechets_sans_depot = null, generation = 21 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_lieux = array[:LA]::uuid[], generation = 22 where id = :D1;
execute motifs(:D1, '—');
\echo '-- le coût retiré → rubriques ; « Non » le tait, et la base n’efface RIEN de ce qui est écrit'
update public.devis set dechets_cout_centimes = null, generation = 23 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_concerne = false, generation = 24 where id = :D1;
execute motifs(:D1, '—');
select pg_temp.v(dechets_quantite_milliemes = 2500 and dechets_unite = 't' and dechets_flux = array['aucune']
                 and dechets_sur_place = array['broyage', 'compostage'] and dechets_lieux = array[:LA]::uuid[]
                 and dechets_cout_centimes is null and dechets_sans_depot is null)
         as non_garde_ce_qui_est_ecrit_attendu_t from public.devis where id = :D1;
\echo '-- les rangs dans l’ordre : 6 puis 13 ; 12 puis 13 ; et la réponse « professionnel » ne le lève pas'
update public.devis set dechets_concerne = true, validite_jours = null, generation = 25 where id = :D1;
execute liste(:D1, '6:devis_validite=prudence,13:devis_dechets_rubriques=loi');
update public.devis set dechets_concerne = null, validite_jours = 30, cout_devis_centimes = null, generation = 26 where id = :D1;
execute liste(:D1, '12:devis_cout=prudence,13:devis_dechets=prudence');
update public.devis set cout_devis_centimes = 0, pour_qui = 'professionnel', generation = 27 where id = :D1;
execute liste(:D1, '13:devis_dechets=prudence');
rollback;

\echo '    b. CE QUI NE COMPTE PAS : le lieu de B écrit dans un devis de A (accepté, jamais compté), un identifiant'
\echo '       INVENTÉ (la même réponse : aucun oracle), un DOUBLON (accepté, compté une fois), puis le lieu de A RETIRÉ —'
\echo '       l’identifiant reste dans le devis, ORPHELIN, et le point REVIENT ; B ne lit pas les lieux de A et n’y écrit'
\echo '       rien (attendu : t, rubriques, rubriques, t, « — », t, rubriques, 0, 0, t)'
begin;
execute fiche_a('franchise');
execute frais_a;
execute lieu_de(:LB, :B);
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute lieu_de(:LA, :A);
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set dechets_concerne = true, dechets_quantite_milliemes = 2500, dechets_unite = 'm3',
                        dechets_flux = array['mineral'], dechets_cout_centimes = 45000,
                        dechets_lieux = array[:LB]::uuid[], generation = 3 where id = :D1;
select pg_temp.v(dechets_lieux = array[:LB]::uuid[]) as lieu_de_b_ecrit_attendu_t from public.devis where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_lieux = array[:LX]::uuid[], generation = 4 where id = :D1;
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_lieux = array[:LA, :LA]::uuid[], generation = 5 where id = :D1;
select pg_temp.v(dechets_lieux = array[:LA, :LA]::uuid[]) as doublon_accepte_attendu_t from public.devis where id = :D1;
execute motifs(:D1, '—');
update public.devis set dechets_lieux = array[:LA]::uuid[], generation = 6 where id = :D1;
delete from public.emetteur_lieux_depot where id = :LA;
select pg_temp.v((select count(*) from public.emetteur_lieux_depot where id = :LA) = 0
                 and (select dechets_lieux = array[:LA]::uuid[] and generation = 6 from public.devis where id = :D1))
         as orphelin_garde_par_le_devis_attendu_t;
execute motifs(:D1, 'devis_dechets_rubriques');
set local request.jwt.claim.sub = :B;
execute lieu_de(:LC, :B);
select pg_temp.v((select count(*) from public.emetteur_lieux_depot where pro_id = :A)) as b_lit_les_lieux_de_a_attendu_0;
with u as (update public.devis set dechets_lieux = array[:LC]::uuid[], generation = 9 where id = :D1 returning 1)
select pg_temp.v(count(*)) as b_ecrit_les_lieux_du_devis_de_a_attendu_0 from u;
set local request.jwt.claim.sub = :A;
select pg_temp.v(dechets_lieux = array[:LA]::uuid[] and generation = 6) as rien_n_a_change_chez_a_26_attendu_t
  from public.devis where id = :D1;
rollback;

\echo '    c. LE FILTRE `l.pro_id = v_pro`, éprouvé par une ENVELOPPE security definer (le modèle du cas 22) : comme la'
\echo '       remise de 2c l’appellera, la RLS ne filtre plus, et seul ce filtre sépare le lieu de B de ceux de A'
\echo '       (attendu : rubriques par l’enveloppe ET en direct avec le lieu de B ; « — » des deux côtés avec celui de A ;'
\echo '       puis l’enveloppe retirée, 0)'
begin;
execute fiche_a('franchise');
execute frais_a;
execute lieu_de(:LB, :B);
execute lieu_de(:LA, :A);
select pg_temp.v(count(*)) as deux_lieux_attendu_2 from public.emetteur_lieux_depot where id in (:LA, :LB);
create function public.essai_remise_enveloppe(p uuid)
returns table (cle text)
language plpgsql
security definer
set search_path = public
as $enveloppe$
begin
  return query select m.cle from public.motifs_refus_remise(p) m;
end;
$enveloppe$;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set dechets_concerne = true, dechets_quantite_milliemes = 2500, dechets_unite = 'm3',
                        dechets_flux = array['mineral'], dechets_cout_centimes = 45000,
                        dechets_lieux = array[:LB]::uuid[], generation = 3 where id = :D1;
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = 'devis_dechets_rubriques') as enveloppe_lieu_de_b_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute motifs(:D1, 'devis_dechets_rubriques');
update public.devis set dechets_lieux = array[:LA]::uuid[], generation = 4 where id = :D1;
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = '—') as enveloppe_lieu_de_a_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute motifs(:D1, '—');
rollback;
select pg_temp.v(count(*)) as enveloppe_retiree_26_attendu_0 from pg_proc where proname = 'essai_remise_enveloppe';

\echo '    d. D4-c, ENCORE (2b-5) — les déchets ne dépendent pas de l’origine : trois devis identiques sauf leurs liens'
\echo '       et la façon dont ils ont été ouverts (manuelle ; demande + urgence ; urgence seule) rendent la MÊME liste —'
\echo '       vide → devis_dechets ; « Oui » et la quantité seule → devis_dechets_rubriques ; tout rempli → « — » (t, t ×3) ;'
\echo '       2b-6 : les trois devis restent SANS réponse aux travaux d’énergie — devis_energie (rang 14) suit chaque liste'
begin;
execute fiche_a('franchise');
execute frais_a;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute lieu_de(:LA, :A);
insert into public.devis (id, pro_id, client_id, quote_request_id, sos_request_id, source, objet,
                          lieu_adresse, lieu_code_postal, lieu_ville, delai_execution, validite_jours,
                          pour_qui, pour_qui_client, cout_devis_centimes, generation) values
 (:DX, :A, :C1, null, null, 'manuelle', 'Muret', '4 rue de l''Essai', '13410', 'Lambesc', 'Deux semaines', 30,
  'consommateur', :C1, 0, 1),
 (:DY, :A, :C1, :QA,  :SA,  'demande',  'Muret', '4 rue de l''Essai', '13410', 'Lambesc', 'Deux semaines', 30,
  'consommateur', :C1, 0, 1),
 (:DZ, :A, :C1, null, :SA,  'urgence',  'Muret', '4 rue de l''Essai', '13410', 'Lambesc', 'Deux semaines', 30,
  'consommateur', :C1, 0, 1);
select pg_temp.v(string_agg(source || ':' || (quote_request_id is not null) || ':' || (sos_request_id is not null), ',' order by id)
         = 'manuelle:false:false,demande:true:true,urgence:false:true') as origines_differentes_26_attendu_t
  from public.devis where id in (:DX, :DY, :DZ);
execute chiffree('f4930000-0000-4000-8000-0000000000a1', :DX, 1000, 'poste', 100000, 0, false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000b1', :DY, 1000, 'poste', 100000, 0, false, 2);
execute chiffree('f4930000-0000-4000-8000-0000000000c1', :DZ, 1000, 'poste', 100000, 0, false, 2);
\echo '-- état 1, sans réponse (attendu : t, t)'
execute trois_listes(:DX, :DY, :DZ, 'devis_dechets,devis_energie');
\echo '-- état 2, « Oui » et la quantité seule (attendu : t, t)'
update public.devis set dechets_concerne = true, dechets_quantite_milliemes = 1500, dechets_unite = 't', generation = 3
 where id in (:DX, :DY, :DZ);
execute trois_listes(:DX, :DY, :DZ, 'devis_dechets_rubriques,devis_energie');
\echo '-- état 3, tout rempli (attendu : devis_energie, t, t)'
update public.devis set dechets_flux = array['mineral', 'dangereux'], dechets_lieux = array[:LA]::uuid[],
                        dechets_cout_centimes = 30000, generation = 4
 where id in (:DX, :DY, :DZ);
execute trois_listes(:DX, :DY, :DZ, 'devis_energie');
rollback;

\echo '    e. LES CONTRAINTES, chacune refusée SOUS SON NOM (23514) derrière un savepoint — les TROIS tableaux : vide'
\echo '       (refus 22 à 24/38), deux dimensions (25 à 27/38), borne basse 0 (28 à 30/38) ; {aucune,papier} et {broyage}'
\echo '       dans le tri (31, 32/38) ; un lieu vide, et onze lieux (33, 34/38) ; un coût de 0 (35/38), une quantité de 0'
\echo '       (36/38), une unité « kg » (37/38), « Aucun dépôt » écrit faux (38/38) — jugés en SQL plus bas'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
savepoint s;
update public.devis set dechets_flux = '{}', generation = 2 where id = :D1;
\set e26a_err :ERROR
\set e26a_code :LAST_ERROR_SQLSTATE
\set e26a_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_sur_place = '{}', generation = 2 where id = :D1;
\set e26b_err :ERROR
\set e26b_code :LAST_ERROR_SQLSTATE
\set e26b_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_lieux = '{}', generation = 2 where id = :D1;
\set e26c_err :ERROR
\set e26c_code :LAST_ERROR_SQLSTATE
\set e26c_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_flux = '{{papier},{bois}}', generation = 2 where id = :D1;
\set e26d_err :ERROR
\set e26d_code :LAST_ERROR_SQLSTATE
\set e26d_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_sur_place = '{{broyage},{compostage}}', generation = 2 where id = :D1;
\set e26e_err :ERROR
\set e26e_code :LAST_ERROR_SQLSTATE
\set e26e_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_lieux = array[array[:LA], array[:LB]]::uuid[], generation = 2 where id = :D1;
\set e26f_err :ERROR
\set e26f_code :LAST_ERROR_SQLSTATE
\set e26f_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_flux = '[0:0]={papier}', generation = 2 where id = :D1;
\set e26g_err :ERROR
\set e26g_code :LAST_ERROR_SQLSTATE
\set e26g_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_sur_place = '[0:0]={broyage}', generation = 2 where id = :D1;
\set e26h_err :ERROR
\set e26h_code :LAST_ERROR_SQLSTATE
\set e26h_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_lieux = '[0:0]={b4930000-0000-4000-8000-0000000001a1}', generation = 2 where id = :D1;
\set e26i_err :ERROR
\set e26i_code :LAST_ERROR_SQLSTATE
\set e26i_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_flux = array['aucune', 'papier'], generation = 2 where id = :D1;
\set e26j_err :ERROR
\set e26j_code :LAST_ERROR_SQLSTATE
\set e26j_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_flux = array['broyage'], generation = 2 where id = :D1;
\set e26k_err :ERROR
\set e26k_code :LAST_ERROR_SQLSTATE
\set e26k_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_lieux = array[:LA, null]::uuid[], generation = 2 where id = :D1;
\set e26l_err :ERROR
\set e26l_code :LAST_ERROR_SQLSTATE
\set e26l_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_lieux = array(select gen_random_uuid() from generate_series(1, 11)), generation = 2 where id = :D1;
\set e26m_err :ERROR
\set e26m_code :LAST_ERROR_SQLSTATE
\set e26m_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_cout_centimes = 0, generation = 2 where id = :D1;
\set e26n_err :ERROR
\set e26n_code :LAST_ERROR_SQLSTATE
\set e26n_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_quantite_milliemes = 0, generation = 2 where id = :D1;
\set e26o_err :ERROR
\set e26o_code :LAST_ERROR_SQLSTATE
\set e26o_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_unite = 'kg', generation = 2 where id = :D1;
\set e26p_err :ERROR
\set e26p_code :LAST_ERROR_SQLSTATE
\set e26p_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set dechets_sans_depot = false, generation = 2 where id = :D1;
\set e26q_err :ERROR
\set e26q_code :LAST_ERROR_SQLSTATE
\set e26q_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
rollback;

\echo '    f. LES BORNES ACCEPTÉES — 1 et 999 999 999 centimes, 1 et 99 999 999 millièmes, « t », les QUATORZE sortes,'
\echo '       {aucune} seul, dix lieux, {broyage,compostage}, « Aucun dépôt » vrai — puis LE JUGEMENT des dix-sept refus'
\echo '       (attendu : t ×19)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
update public.devis set dechets_cout_centimes = 1, dechets_quantite_milliemes = 1, dechets_unite = 't',
                        dechets_flux = array['papier', 'metal', 'plastique', 'verre', 'textiles', 'bois', 'mineral',
                                             'platre', 'menuiseries', 'membranes', 'laines', 'terres', 'verts', 'dangereux'],
                        dechets_lieux = array(select gen_random_uuid() from generate_series(1, 10)),
                        dechets_sur_place = array['broyage', 'compostage'], dechets_sans_depot = true, generation = 2
 where id = :D1;
select pg_temp.v(dechets_cout_centimes = 1 and dechets_quantite_milliemes = 1 and dechets_unite = 't'
                 and cardinality(dechets_flux) = 14 and cardinality(dechets_lieux) = 10
                 and cardinality(dechets_sur_place) = 2 and dechets_sans_depot is true)
         as bornes_basses_et_listes_acceptees_attendu_t from public.devis where id = :D1;
update public.devis set dechets_cout_centimes = 999999999, dechets_quantite_milliemes = 99999999,
                        dechets_flux = array['aucune'], generation = 3 where id = :D1;
select pg_temp.v(dechets_cout_centimes = 999999999 and dechets_quantite_milliemes = 99999999
                 and dechets_flux = array['aucune']) as bornes_hautes_et_aucune_seule_acceptees_attendu_t
  from public.devis where id = :D1;
rollback;
select pg_temp.v(:'e26a_err' = 'true' and :'e26a_code' = '23514'
         and :'e26a_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_flux_check"')
         as tri_vide_refuse_attendu_t,
       pg_temp.v(:'e26b_err' = 'true' and :'e26b_code' = '23514'
         and :'e26b_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_sur_place_check"')
         as sur_place_vide_refuse_attendu_t,
       pg_temp.v(:'e26c_err' = 'true' and :'e26c_code' = '23514'
         and :'e26c_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_lieux_check"')
         as lieux_vide_refuse_attendu_t,
       pg_temp.v(:'e26d_err' = 'true' and :'e26d_code' = '23514'
         and :'e26d_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_flux_check"')
         as tri_deux_dimensions_refuse_attendu_t,
       pg_temp.v(:'e26e_err' = 'true' and :'e26e_code' = '23514'
         and :'e26e_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_sur_place_check"')
         as sur_place_deux_dimensions_refuse_attendu_t,
       pg_temp.v(:'e26f_err' = 'true' and :'e26f_code' = '23514'
         and :'e26f_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_lieux_check"')
         as lieux_deux_dimensions_refuse_attendu_t,
       pg_temp.v(:'e26g_err' = 'true' and :'e26g_code' = '23514'
         and :'e26g_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_flux_check"')
         as tri_borne_zero_refuse_attendu_t,
       pg_temp.v(:'e26h_err' = 'true' and :'e26h_code' = '23514'
         and :'e26h_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_sur_place_check"')
         as sur_place_borne_zero_refuse_attendu_t,
       pg_temp.v(:'e26i_err' = 'true' and :'e26i_code' = '23514'
         and :'e26i_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_lieux_check"')
         as lieux_borne_zero_refuse_attendu_t;
select pg_temp.v(:'e26j_err' = 'true' and :'e26j_code' = '23514'
         and :'e26j_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_flux_check"')
         as aucune_et_papier_refuse_attendu_t,
       pg_temp.v(:'e26k_err' = 'true' and :'e26k_code' = '23514'
         and :'e26k_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_flux_check"')
         as broyage_dans_le_tri_refuse_attendu_t,
       pg_temp.v(:'e26l_err' = 'true' and :'e26l_code' = '23514'
         and :'e26l_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_lieux_check"')
         as lieu_vide_refuse_attendu_t,
       pg_temp.v(:'e26m_err' = 'true' and :'e26m_code' = '23514'
         and :'e26m_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_lieux_check"')
         as onze_lieux_refuses_attendu_t,
       pg_temp.v(:'e26n_err' = 'true' and :'e26n_code' = '23514'
         and :'e26n_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_cout_check"')
         as cout_zero_refuse_attendu_t,
       pg_temp.v(:'e26o_err' = 'true' and :'e26o_code' = '23514'
         and :'e26o_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_quantite_check"')
         as quantite_zero_refusee_attendu_t,
       pg_temp.v(:'e26p_err' = 'true' and :'e26p_code' = '23514'
         and :'e26p_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_unite_check"')
         as unite_kg_refusee_attendu_t,
       pg_temp.v(:'e26q_err' = 'true' and :'e26q_code' = '23514'
         and :'e26q_msg' = 'new row for relation "devis" violates check constraint "devis_dechets_sans_depot_check"')
         as sans_depot_faux_refuse_attendu_t;


-- ==========================================================================
\echo ''
\echo '=== 27. LES TRAVAUX D’ÉNERGIE ET LE LABEL RGE (2b-6, 49.4 septies, rang 14) — UNE clé au plus : devis_energie'
\echo '        (les travaux PAS DITS, prudence), devis_energie_mentions (à titre privé, la loi) ou'
\echo '        devis_energie_mentions_prudence ; « Aucun de ces travaux » tait tout ; les deux réponses « entreprise »'
\echo '        aussi. Une rubrique manque : un travail coché qu’aucun signe de qualité valable et JOINT de A ne couvre,'
\echo '        et que A ne déclare pas sans label (un signe valable SANS certificat empêche la déclaration de le taire) ;'
\echo '        la sous-traitance pas dite ; « Oui » et aucun sous-traitant de A, ou l’un d’eux incomplet ==='
\echo '    a. LES TRAVAUX ET LA DÉCLARATION, allumés et éteints par le chemin d’un client — A range, change et retire'
\echo '       ses signes de qualité lui-même (sa politique) ; le jour de PARIS pour la date de fin ; les deux travaux'
\echo '       comptés par prudence (photovoltaïque, désembouage) ; les quatre réponses « à quel titre » ; les'
\echo '       totaux INCHANGÉS (le label ne touche pas la TVA)'
\echo '    attendu : t partout, et les listes annoncées'
-- ==========================================================================
begin;
execute fiche_a('franchise');
execute frais_a;
execute client_c2;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
select pg_temp.v(energie_travaux = array['aucun'] and energie_sans_label is null and energie_sous_traitance is null
                 and energie_sous_traitants is null) as aucun_dans_le_decor_attendu_t from public.devis where id = :D1;
select pg_temp.v(total_ht_centimes = 100000 and total_ttc_centimes = 100000) as totaux_de_depart_attendu_t
  from public.devis where id = :D1;
\echo '-- 01. « Aucun de ces travaux » (le décor) : rien'
execute liste(:D1, '—');
\echo '-- 00. les travaux PAS DITS : devis_energie (rang 14, prudence, la phrase, aucune ligne)'
update public.devis set energie_travaux = null, generation = 3 where id = :D1;
execute liste(:D1, '14:devis_energie=prudence');
execute rang14(:D1, 'devis_energie', 'prudence', :'PH_ENERGIE');
\echo '-- 02. les combles, rien d’autre : devis_energie_mentions (la loi, la phrase)'
update public.devis set energie_travaux = array['isolation_combles'], generation = 4 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
execute rang14(:D1, 'devis_energie_mentions', 'loi', :'PH_MENTIONS');
\echo '-- V18. la sous-traitance « Non », la déclaration VIDE DE VALEUR, les combles non couverts : la loi (`is not true`)'
update public.devis set energie_sous_traitance = false, generation = 5 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 03. les combles DÉCLARÉS sans label : rien'
update public.devis set energie_sans_label = array['isolation_combles'], generation = 6 where id = :D1;
execute liste(:D1, '—');
\echo '-- 04. la sous-traitance pas dite : la loi revient'
update public.devis set energie_sous_traitance = null, generation = 7 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.devis set energie_sous_traitance = false, generation = 8 where id = :D1;
execute liste(:D1, '—');
\echo '-- 01 bis. « Aucun » avec la déclaration et des sous-traitants RESTÉS : rien (la lecture ne tourne pas)'
update public.devis set energie_travaux = array['aucun'], energie_sous_traitance = true, energie_sous_traitants = array[:TX]::uuid[], generation = 9 where id = :D1;
select pg_temp.v(energie_sans_label = array['isolation_combles'] and energie_sous_traitants = array[:TX]::uuid[])
         as restes_sous_aucun_attendu_t from public.devis where id = :D1;
execute liste(:D1, '—');
\echo '-- V07. les combles déclarés, les fenêtres ajoutées : la loi (la déclaration ne vaut que pour ce qu’elle nomme)'
update public.devis set energie_travaux = array['isolation_combles', 'fenetres'], energie_sous_traitance = false, energie_sous_traitants = null, generation = 10 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V11. une clé déclarée pour un travail DÉCOCHÉ reste, sans effet : rien'
update public.devis set energie_travaux = array['isolation_combles'], energie_sans_label = array['isolation_combles', 'ventilation'], generation = 11 where id = :D1;
execute liste(:D1, '—');
\echo '-- V10. la ventilation déclarée, puis la ventilation ET les combles cochés : la loi'
update public.devis set energie_travaux = array['ventilation', 'isolation_combles'], energie_sans_label = array['ventilation'], generation = 12 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 05. un signe de qualité de A qui couvre les combles, JOINT et valable : rien'
update public.devis set energie_travaux = array['isolation_combles'], energie_sans_label = null, generation = 13 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
execute label_de(:GA1, :A, array['isolation_combles'], '2999-12-31', :A || '/label-1.pdf');
select pg_temp.v(count(*)) as le_signe_de_a_existe_attendu_1 from public.emetteur_labels where id = :GA1;
execute liste(:D1, '—');
\echo '-- 35. …et la déclaration en plus, inutile : rien'
update public.devis set energie_sans_label = array['isolation_combles'], generation = 14 where id = :D1;
execute liste(:D1, '—');
\echo '-- V01. le signe valable SANS certificat, et la déclaration : la loi (on ne déclare pas ne pas détenir ce qu’on a dit détenir)'
update public.emetteur_labels set justificatif_chemin = null where id = :GA1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 06. …sans la déclaration : la loi'
update public.devis set energie_sans_label = null, generation = 15 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V06. un SECOND signe, complet, couvre les combles : rien, même avec la déclaration'
execute label_de(:GA2, :A, array['isolation_combles'], '2999-12-31', :A || '/label-2.pdf');
update public.devis set energie_sans_label = array['isolation_combles'], generation = 16 where id = :D1;
execute liste(:D1, '—');
delete from public.emetteur_labels where id = :GA2;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V02. le signe JOINT mais expiré HIER (jour de Paris), et la déclaration : rien (un label à date passée est déclarable)'
update public.emetteur_labels set justificatif_chemin = :A || '/label-1.pdf', valide_jusquau = (now() at time zone 'Europe/Paris')::date - 1 where id = :GA1;
execute liste(:D1, '—');
\echo '-- 07. …sans la déclaration : la loi'
update public.devis set energie_sans_label = null, generation = 17 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 08. le signe valable jusqu’au jour de Paris : rien'
update public.emetteur_labels set valide_jusquau = (now() at time zone 'Europe/Paris')::date where id = :GA1;
execute liste(:D1, '—');
\echo '-- V03. le signe expiré ET sans certificat, et la déclaration : rien'
update public.emetteur_labels set valide_jusquau = (now() at time zone 'Europe/Paris')::date - 1, justificatif_chemin = null where id = :GA1;
update public.devis set energie_sans_label = array['isolation_combles'], generation = 18 where id = :D1;
execute liste(:D1, '—');
\echo '-- 09. un signe d’une AUTRE catégorie (la ventilation) : la loi'
update public.emetteur_labels set categories = array['ventilation'], valide_jusquau = '2999-12-31',
                                  justificatif_chemin = :A || '/label-1.pdf' where id = :GA1;
update public.devis set energie_sans_label = null, generation = 19 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 11. les combles ET la ventilation, le signe couvre la ventilation : la loi ; 10. les combles déclarés : rien'
update public.devis set energie_travaux = array['isolation_combles', 'ventilation'], generation = 20 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.devis set energie_sans_label = array['isolation_combles'], generation = 21 where id = :D1;
execute liste(:D1, '—');
\echo '-- 12. deux signes qui couvrent chacun un des deux travaux : rien'
update public.devis set energie_sans_label = null, generation = 22 where id = :D1;
execute label_de(:GA2, :A, array['isolation_combles'], '2999-12-31', :A || '/label-2.pdf');
execute liste(:D1, '—');
\echo '-- V04. la ventilation non portée et les combles sans certificat, les DEUX déclarés : la loi ; V05. la ventilation seule déclarée : la loi'
delete from public.emetteur_labels where id = :GA2;
update public.emetteur_labels set categories = array['isolation_combles'], justificatif_chemin = null where id = :GA1;
update public.devis set energie_sans_label = array['isolation_combles', 'ventilation'], generation = 23 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.devis set energie_sans_label = array['ventilation'], generation = 24 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V08. l’extérieur couvert puis expiré, les combles seuls déclarés : la loi'
update public.emetteur_labels set categories = array['isolation_exterieur'], justificatif_chemin = :A || '/label-1.pdf',
                                  valide_jusquau = (now() at time zone 'Europe/Paris')::date - 1 where id = :GA1;
update public.devis set energie_travaux = array['isolation_combles', 'isolation_exterieur'], energie_sans_label = array['isolation_combles'], generation = 25 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V09. tout était couvert, le signe RETIRÉ, aucune déclaration : la loi'
update public.emetteur_labels set categories = array['isolation_combles'], valide_jusquau = '2999-12-31' where id = :GA1;
update public.devis set energie_travaux = array['isolation_combles'], energie_sans_label = null, generation = 26 where id = :D1;
execute liste(:D1, '—');
delete from public.emetteur_labels where id = :GA1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V12, V13. le photovoltaïque SEUL, puis le désembouage seul, « Non » : devis_energie_mentions_prudence (la phrase)'
update public.devis set energie_travaux = array['photovoltaique'], generation = 27 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions_prudence=prudence');
execute rang14(:D1, 'devis_energie_mentions_prudence', 'prudence', :'PH_PRUDENCE');
update public.devis set energie_travaux = array['desembouage'], generation = 28 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions_prudence=prudence');
\echo '-- V14. le photovoltaïque, la sous-traitance pas dite : la loi (la sous-traitance qui manque)'
update public.devis set energie_travaux = array['photovoltaique'], energie_sous_traitance = null, generation = 29 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V15. le photovoltaïque et les combles, rien : la loi ; V16. les combles déclarés : la prudence ; V17. le photovoltaïque déclaré : rien'
update public.devis set energie_sous_traitance = false, energie_travaux = array['photovoltaique', 'isolation_combles'], generation = 30 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.devis set energie_sans_label = array['isolation_combles'], generation = 31 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions_prudence=prudence');
update public.devis set energie_travaux = array['photovoltaique'], energie_sans_label = array['photovoltaique'], generation = 32 where id = :D1;
execute liste(:D1, '—');
\echo '-- 27, 28, V19. pour une association, une copropriété, une société civile : les travaux pas dits → devis_energie ;'
\echo '--     les combles, rien → la prudence ; le photovoltaïque → la prudence'
update public.devis set pour_qui = 'non_professionnel', energie_travaux = null, energie_sans_label = null, generation = 33 where id = :D1;
execute liste(:D1, '14:devis_energie=prudence');
update public.devis set energie_travaux = array['isolation_combles'], generation = 34 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions_prudence=prudence');
update public.devis set energie_travaux = array['photovoltaique'], generation = 35 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions_prudence=prudence');
\echo '-- 29, 30, 34. « pour son entreprise » (les deux réponses) : rien, les travaux dits ou non'
update public.devis set pour_qui = 'professionnel', energie_travaux = null, generation = 36 where id = :D1;
execute liste(:D1, '—');
\echo '-- 29 bis. une petite entreprise HORS de son activité, les travaux PAS DITS : rien (relecture de 2b-6, banc S9b : sans'
\echo '--     ce cas, cette réponse ajoutée au SEUL bloc du rang 14 faisait sortir devis_energie, et rien ne le voyait)'
update public.devis set pour_qui = 'professionnel_hors_activite', generation = 37 where id = :D1;
execute liste(:D1, '—');
update public.devis set pour_qui = 'professionnel_hors_activite', energie_travaux = array['isolation_combles'], generation = 38 where id = :D1;
execute liste(:D1, '—');
update public.devis set pour_qui = 'professionnel', generation = 39 where id = :D1;
execute liste(:D1, '—');
\echo '-- 31. la réponse VIDE, les combles : devis_pour_qui, puis la prudence'
update public.devis set pour_qui = null, generation = 40 where id = :D1;
execute liste(:D1, '1:devis_pour_qui=regle_opus,14:devis_energie_mentions_prudence=prudence');
\echo '-- 32. la réponse donnée pour un AUTRE client, les travaux pas dits : devis_pour_qui, puis devis_energie'
update public.devis set pour_qui = 'consommateur', energie_travaux = null, generation = 41 where id = :D1;
execute liste(:D1, '14:devis_energie=prudence');
update public.devis set client_id = :C2, generation = 42 where id = :D1;
execute liste(:D1, '1:devis_pour_qui=regle_opus,14:devis_energie=prudence');
\echo '-- 33. sans client : devis_client, puis devis_energie'
update public.devis set client_id = null, generation = 43 where id = :D1;
execute liste(:D1, '1:devis_client=regle_opus,14:devis_energie=prudence');
select pg_temp.v(total_ht_centimes = 100000 and total_ttc_centimes = 100000) as totaux_inchanges_attendu_t
  from public.devis where id = :D1;
rollback;

\echo '    b. LES SOUS-TRAITANTS : « Oui » et aucun choisi ; un complet sans label ; sans réponse sur son label ; un label'
\echo '       valable et joint ; expiré hier ; jusqu’au jour de Paris ; sans justificatif ; un complet ET un incomplet ; un'
\echo '       identifiant INVENTÉ ; un doublon ; le sous-traitant de B (la RLS) ; « Non » avec des identifiants RESTÉS ;'
\echo '       B ne lit ni n’écrit rien chez A ; un sous-traitant RETIRÉ laisse un identifiant orphelin, et le point revient'
\echo '    attendu : t partout, et les listes annoncées'
begin;
execute fiche_a('franchise');
execute frais_a;
execute sous_traitant_de(:TB1, :B, false, null, null, null);
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
\echo '-- 15. « Oui », aucun sous-traitant choisi : la loi'
update public.devis set energie_travaux = array['isolation_combles'], energie_sans_label = array['isolation_combles'], energie_sous_traitance = true, generation = 3 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 16. un sous-traitant de A, complet, sans label : rien'
execute sous_traitant_de(:TA1, :A, false, null, null, null);
update public.devis set energie_sous_traitants = array[:TA1]::uuid[], generation = 4 where id = :D1;
execute liste(:D1, '—');
\echo '-- 17. son label pas dit : la loi'
update public.emetteur_sous_traitants set label_detient = null where id = :TA1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 18. un label valable et JOINT : rien'
update public.emetteur_sous_traitants set label_detient = true, label_categories = array['isolation_combles'],
       label_valide_jusquau = '2999-12-31', label_justificatif_chemin = :A || '/st-1.pdf' where id = :TA1;
execute liste(:D1, '—');
\echo '-- 19. expiré HIER (jour de Paris) : la loi ; jusqu’au jour de Paris : rien'
update public.emetteur_sous_traitants set label_valide_jusquau = (now() at time zone 'Europe/Paris')::date - 1 where id = :TA1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.emetteur_sous_traitants set label_valide_jusquau = (now() at time zone 'Europe/Paris')::date where id = :TA1;
execute liste(:D1, '—');
\echo '-- 20. sans justificatif : la loi (réponse P13) ; le justificatif remis : rien'
update public.emetteur_sous_traitants set label_valide_jusquau = '2999-12-31', label_justificatif_chemin = null where id = :TA1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.emetteur_sous_traitants set label_justificatif_chemin = :A || '/st-1.pdf' where id = :TA1;
execute liste(:D1, '—');
\echo '-- 21. un complet ET un incomplet (son label pas dit) : la loi'
execute sous_traitant_de(:TA2, :A, null, null, null, null);
update public.devis set energie_sous_traitants = array[:TA1, :TA2]::uuid[], generation = 5 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 25. un doublon du même complet : rien (compté DISTINCT)'
update public.devis set energie_sous_traitants = array[:TA1, :TA1]::uuid[], generation = 6 where id = :D1;
execute liste(:D1, '—');
\echo '-- 24. un identifiant INVENTÉ seul : la loi ; avec le complet : rien (aucun oracle)'
update public.devis set energie_sous_traitants = array[:TX]::uuid[], generation = 7 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
update public.devis set energie_sous_traitants = array[:TA1, :TX]::uuid[], generation = 8 where id = :D1;
execute liste(:D1, '—');
\echo '-- 22. le sous-traitant de B, seul : la loi (la RLS ne le montre pas, et le filtre ne le compte pas)'
update public.devis set energie_sous_traitants = array[:TB1]::uuid[], generation = 9 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 26. « Non » avec des identifiants RESTÉS : rien'
update public.devis set energie_sous_traitance = false, generation = 10 where id = :D1;
select pg_temp.v(energie_sous_traitance is false and energie_sous_traitants = array[:TB1]::uuid[])
         as identifiants_restes_sous_non_attendu_t from public.devis where id = :D1;
execute liste(:D1, '—');
\echo '-- B ne lit ni n’écrit rien chez A (0, 0, 0), et rien n’a changé'
set local request.jwt.claim.sub = :B;
select pg_temp.v((select count(*) from public.emetteur_sous_traitants where pro_id = :A)) as b_lit_les_sous_traitants_de_a_attendu_0;
with u as (update public.emetteur_sous_traitants set label_detient = false where pro_id = :A returning 1)
select pg_temp.v(count(*)) as b_ecrit_un_sous_traitant_de_a_attendu_0 from u;
with u as (update public.devis set energie_sous_traitants = array[:TB1]::uuid[], energie_sous_traitance = true,
                                   generation = 11 where id = :D1 returning 1)
select pg_temp.v(count(*)) as b_ecrit_les_sous_traitants_du_devis_de_a_attendu_0 from u;
set local request.jwt.claim.sub = :A;
select pg_temp.v(energie_sous_traitance is false and generation = 10) as rien_n_a_change_chez_a_27_attendu_t
  from public.devis where id = :D1;
\echo '-- le sous-traitant complet RETIRÉ par A : son identifiant reste ORPHELIN dans le devis, et le point revient'
update public.devis set energie_sous_traitance = true, energie_sous_traitants = array[:TA1]::uuid[], generation = 12 where id = :D1;
execute liste(:D1, '—');
delete from public.emetteur_sous_traitants where id = :TA1;
select pg_temp.v(energie_sous_traitants = array[:TA1]::uuid[]) as orphelin_garde_par_le_devis_27_attendu_t
  from public.devis where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
rollback;

\echo '    b bis. V22 — un sous-traitant labellisé SANS date ne peut pas exister (la croisée) ; elle RETIRÉE dans la'
\echo '       transaction, la forme `is not true` du rang 14 le compte encore incomplet (la seconde barrière) : la loi'
begin;
execute fiche_a('franchise');
execute frais_a;
alter table public.emetteur_sous_traitants drop constraint emetteur_sous_traitant_complet_check;
insert into public.emetteur_sous_traitants (id, pro_id, raison_sociale, siret, label_detient, label_categories,
                                            label_justificatif_chemin)
values (:TA1, :A, 'Sous-traitant d’essai', '00004910600016', true, array['isolation_combles'], :A || '/st-1.pdf');
select pg_temp.v(label_detient is true and label_valide_jusquau is null) as labellise_sans_date_pose_attendu_t
  from public.emetteur_sous_traitants where id = :TA1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
update public.devis set energie_travaux = array['isolation_combles'], energie_sans_label = array['isolation_combles'], energie_sous_traitance = true, energie_sous_traitants = array[:TA1]::uuid[], generation = 3 where id = :D1;
execute liste(:D1, '14:devis_energie_mentions=loi');
rollback;

\echo '    c. LES FILTRES `g.pro_id = v_pro` ET `s.pro_id = v_pro`, éprouvés par une ENVELOPPE security definer (le'
\echo '       modèle des cas 22 et 26 c) : comme la remise de 2c l’appellera, la RLS ne filtre plus, et seuls ces filtres'
\echo '       séparent le signe et le sous-traitant de B de ceux de A (attendu : la loi par l’enveloppe ET en direct'
\echo '       avec le signe complet de B, puis avec son sous-traitant ; « — » des deux côtés avec le signe SANS certificat'
\echo '       de B et la déclaration de A, puis avec le signe complet de A ; puis l’enveloppe retirée, 0)'
begin;
execute fiche_a('franchise');
execute frais_a;
execute label_de(:GB1, :B, array['isolation_combles'], '2999-12-31', :B || '/label-b.pdf');
execute sous_traitant_de(:TB1, :B, false, null, null, null);
select pg_temp.v((select count(*) from public.emetteur_labels where id = :GB1)
                 + (select count(*) from public.emetteur_sous_traitants where id = :TB1)) as deux_lignes_de_b_attendu_2;
create function public.essai_remise_enveloppe(p uuid)
returns table (cle text)
language plpgsql
security definer
set search_path = public
as $enveloppe$
begin
  return query select m.cle from public.motifs_refus_remise(p) m;
end;
$enveloppe$;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
execute chiffree(:L1, :D1, 1000, 'poste', 100000, 0, false, 2);
\echo '-- 13, 14. le signe complet de B ne couvre pas les combles de A'
update public.devis set energie_travaux = array['isolation_combles'], energie_sous_traitance = false, generation = 3 where id = :D1;
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = 'devis_energie_mentions') as enveloppe_signe_de_b_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- 22, 23. le sous-traitant de B ne compte pas pour A'
update public.devis set energie_sans_label = array['isolation_combles'], energie_sous_traitance = true, energie_sous_traitants = array[:TB1]::uuid[], generation = 4 where id = :D1;
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = 'devis_energie_mentions') as enveloppe_sous_traitant_de_b_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute liste(:D1, '14:devis_energie_mentions=loi');
\echo '-- V20, V21. le signe de B SANS certificat n’empêche pas la déclaration de A'
reset role;
update public.emetteur_labels set justificatif_chemin = null where id = :GB1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_sous_traitance = false, generation = 5 where id = :D1;
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = '—') as enveloppe_signe_sans_certificat_de_b_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute liste(:D1, '—');
\echo '-- le signe complet de A, sans déclaration : rien des deux côtés'
update public.devis set energie_sans_label = null, generation = 6 where id = :D1;
execute label_de(:GA1, :A, array['isolation_combles'], '2999-12-31', :A || '/label-1.pdf');
select pg_temp.v(coalesce(string_agg(cle, ','), '—') = '—') as enveloppe_signe_de_a_attendu_t
  from public.essai_remise_enveloppe(:D1);
execute liste(:D1, '—');
rollback;
select pg_temp.v(count(*)) as enveloppe_retiree_27_attendu_0 from pg_proc where proname = 'essai_remise_enveloppe';

\echo '    d. LES CONTRAINTES, chacune refusée SOUS SON NOM (23514) derrière un savepoint — les travaux : vide, {aucun,'
\echo '       chaudiere}, {menuiseries}, l’ancienne clé {entretien_chauffage}, deux dimensions, borne basse 0, un élément'
\echo '       vide (refus 39 à 45/53) ; la déclaration : vide, {aucun}, {menuiseries}, un élément vide, deux dimensions'
\echo '       (46 à 50/53) ; les sous-traitants : vide, onze, un élément vide (51 à 53/53) — jugés en SQL plus bas'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
savepoint s;
update public.devis set energie_travaux = '{}', generation = 2 where id = :D1;
\set e27a_err :ERROR
\set e27a_code :LAST_ERROR_SQLSTATE
\set e27a_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_travaux = array['aucun', 'chaudiere'], generation = 2 where id = :D1;
\set e27b_err :ERROR
\set e27b_code :LAST_ERROR_SQLSTATE
\set e27b_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_travaux = array['menuiseries'], generation = 2 where id = :D1;
\set e27c_err :ERROR
\set e27c_code :LAST_ERROR_SQLSTATE
\set e27c_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_travaux = array['entretien_chauffage'], generation = 2 where id = :D1;
\set e27d_err :ERROR
\set e27d_code :LAST_ERROR_SQLSTATE
\set e27d_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_travaux = '{{chaudiere},{ventilation}}', generation = 2 where id = :D1;
\set e27e_err :ERROR
\set e27e_code :LAST_ERROR_SQLSTATE
\set e27e_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_travaux = '[0:0]={chaudiere}', generation = 2 where id = :D1;
\set e27f_err :ERROR
\set e27f_code :LAST_ERROR_SQLSTATE
\set e27f_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_travaux = array['chaudiere', null], generation = 2 where id = :D1;
\set e27g_err :ERROR
\set e27g_code :LAST_ERROR_SQLSTATE
\set e27g_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sans_label = '{}', generation = 2 where id = :D1;
\set e27h_err :ERROR
\set e27h_code :LAST_ERROR_SQLSTATE
\set e27h_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sans_label = array['aucun'], generation = 2 where id = :D1;
\set e27i_err :ERROR
\set e27i_code :LAST_ERROR_SQLSTATE
\set e27i_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sans_label = array['menuiseries'], generation = 2 where id = :D1;
\set e27j_err :ERROR
\set e27j_code :LAST_ERROR_SQLSTATE
\set e27j_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sans_label = array['chaudiere', null], generation = 2 where id = :D1;
\set e27k_err :ERROR
\set e27k_code :LAST_ERROR_SQLSTATE
\set e27k_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sans_label = '{{chaudiere},{ventilation}}', generation = 2 where id = :D1;
\set e27l_err :ERROR
\set e27l_code :LAST_ERROR_SQLSTATE
\set e27l_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sous_traitants = '{}', generation = 2 where id = :D1;
\set e27m_err :ERROR
\set e27m_code :LAST_ERROR_SQLSTATE
\set e27m_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sous_traitants = array(select gen_random_uuid() from generate_series(1, 11)), generation = 2 where id = :D1;
\set e27n_err :ERROR
\set e27n_code :LAST_ERROR_SQLSTATE
\set e27n_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
update public.devis set energie_sous_traitants = array[:TX, null]::uuid[], generation = 2 where id = :D1;
\set e27o_err :ERROR
\set e27o_code :LAST_ERROR_SQLSTATE
\set e27o_msg :LAST_ERROR_MESSAGE
rollback to savepoint s;
rollback;

\echo '    e. LES BORNES ACCEPTÉES — les dix-neuf travaux, la déclaration de trois clés dont les deux de prudence, dix'
\echo '       sous-traitants ; {desembouage} seul ; {aucun} seul — puis LE JUGEMENT des quinze refus (attendu : t ×18)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
execute devis_complet(:D1);
update public.devis set energie_travaux = array['chaudiere', 'solaire_thermique', 'bois_chaudiere', 'bois_poele', 'pac_chauffage',
                                                 'pac_eau_chaude', 'emetteurs_electriques', 'ventilation', 'fenetres', 'fenetres_toit',
                                                 'isolation_interieur', 'isolation_exterieur', 'isolation_toiture', 'isolation_combles',
                                                 'isolation_plancher', 'geothermie', 'renovation_ensemble', 'photovoltaique', 'desembouage'],
                        energie_sans_label = array['isolation_combles', 'photovoltaique', 'desembouage'],
                        energie_sous_traitance = true,
                        energie_sous_traitants = array(select gen_random_uuid() from generate_series(1, 10)), generation = 2
 where id = :D1;
select pg_temp.v(cardinality(energie_travaux) = 19 and cardinality(energie_sans_label) = 3
                 and cardinality(energie_sous_traitants) = 10 and energie_sous_traitance is true)
         as dix_neuf_travaux_et_dix_sous_traitants_acceptes_attendu_t from public.devis where id = :D1;
update public.devis set energie_travaux = array['desembouage'], generation = 3 where id = :D1;
select pg_temp.v(energie_travaux = array['desembouage']) as desembouage_seul_accepte_attendu_t from public.devis where id = :D1;
update public.devis set energie_travaux = array['aucun'], generation = 4 where id = :D1;
select pg_temp.v(energie_travaux = array['aucun']) as aucun_seul_accepte_attendu_t from public.devis where id = :D1;
rollback;
select pg_temp.v(:'e27a_err' = 'true' and :'e27a_code' = '23514'
         and :'e27a_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as travaux_vides_refuses_attendu_t,
       pg_temp.v(:'e27b_err' = 'true' and :'e27b_code' = '23514'
         and :'e27b_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as aucun_et_chaudiere_refuses_attendu_t,
       pg_temp.v(:'e27c_err' = 'true' and :'e27c_code' = '23514'
         and :'e27c_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as menuiseries_refusees_attendu_t,
       pg_temp.v(:'e27d_err' = 'true' and :'e27d_code' = '23514'
         and :'e27d_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as ancienne_cle_refusee_attendu_t,
       pg_temp.v(:'e27e_err' = 'true' and :'e27e_code' = '23514'
         and :'e27e_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as travaux_deux_dimensions_refuses_attendu_t,
       pg_temp.v(:'e27f_err' = 'true' and :'e27f_code' = '23514'
         and :'e27f_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as travaux_borne_zero_refuses_attendu_t,
       pg_temp.v(:'e27g_err' = 'true' and :'e27g_code' = '23514'
         and :'e27g_msg' = 'new row for relation "devis" violates check constraint "devis_energie_travaux_check"')
         as travail_vide_refuse_attendu_t,
       pg_temp.v(:'e27h_err' = 'true' and :'e27h_code' = '23514'
         and :'e27h_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sans_label_check"')
         as declaration_vide_refusee_attendu_t,
       pg_temp.v(:'e27i_err' = 'true' and :'e27i_code' = '23514'
         and :'e27i_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sans_label_check"')
         as aucun_declare_refuse_attendu_t,
       pg_temp.v(:'e27j_err' = 'true' and :'e27j_code' = '23514'
         and :'e27j_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sans_label_check"')
         as menuiseries_declarees_refusees_attendu_t,
       pg_temp.v(:'e27k_err' = 'true' and :'e27k_code' = '23514'
         and :'e27k_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sans_label_check"')
         as declaration_element_vide_refusee_attendu_t,
       pg_temp.v(:'e27l_err' = 'true' and :'e27l_code' = '23514'
         and :'e27l_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sans_label_check"')
         as declaration_deux_dimensions_refusee_attendu_t,
       pg_temp.v(:'e27m_err' = 'true' and :'e27m_code' = '23514'
         and :'e27m_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sous_traitants_check"')
         as sous_traitants_vides_refuses_attendu_t,
       pg_temp.v(:'e27n_err' = 'true' and :'e27n_code' = '23514'
         and :'e27n_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sous_traitants_check"')
         as onze_sous_traitants_refuses_attendu_t,
       pg_temp.v(:'e27o_err' = 'true' and :'e27o_code' = '23514'
         and :'e27o_msg' = 'new row for relation "devis" violates check constraint "devis_energie_sous_traitants_check"')
         as sous_traitant_vide_refuse_attendu_t;

-- ==========================================================================
\echo ''
\echo '=== 28. LE COMPTE — chaque valeur annoncée a été JUGÉE (attendu : t, et VALEURS_ANNONCEES) ==='
\echo '    Un cas retiré, un ordre qui échoue à la place d’un autre, une transaction déjà annulée : des valeurs'
\echo '    manquent, et ceci vaut f. C’est la 473e colonne « …_attendu_ » du fichier.'
-- ==========================================================================
select pg_temp.valeurs_jugees() = :VALEURS_ANNONCEES as toutes_les_valeurs_jugees_attendu_t,
       pg_temp.valeurs_jugees() as valeurs_jugees;

\set VERBOSITY default
\set SHOW_CONTEXT errors
