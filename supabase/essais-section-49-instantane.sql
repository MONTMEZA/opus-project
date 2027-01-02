-- ==========================================================================
--  ESSAIS DE LA SECTION 49.10 — l'instantané d'un devis, calculé par la
--  base : `instantane_du_devis(p_devis)` (lot 2c, étape 2c-3a, cahier
--  2c-3a v2, §3.7)
--
--  À rejouer sur un PostgreSQL NEUF, après local-prelude.sql et schema.sql
--  (deux fois), DEPUIS LA RACINE DU DÉPÔT (le cas 2 lit
--  supabase/champs-instantane.json) :
--
--    psql -d opus -v ON_ERROR_STOP=0 -v VERBOSITY=verbose -f supabase/essais-section-49-instantane.sql
--
--  `npm run essais-sql` le fait tout seul, et juge sa sortie par son oracle
--  (supabase/essais-attendus/essais-section-49-instantane.txt).
--
--  Méthode : celle de tous les essais du projet. Chaque cas est dans son
--  propre `begin … rollback` ; le rôle et l'identité se posent par
--  `set local`, chacun dans son propre ordre, JAMAIS dans un bloc `do` (une
--  politique RLS n'y est pas appliquée). Chaque titre qui refuse annonce
--  « (attendu : ERROR … ) », et `npm run essais-sql` revérifie chaque
--  annonce (l'audit) ; l'essai écrit lui-même, à la fin, son compte de
--  refus : le compte vu doit l'égaler. Ses sorties sont des BOOLÉENS et des
--  COMPTES, jamais une date brute ni un identifiant tiré au hasard ; tous ses
--  identifiants sont écrits en dur (un ordre départagé par `id` ne doit pas
--  dépendre d'un tirage).
--
--  CE QUE CE FICHIER PROUVE, ET POURQUOI CHAQUE CAS EST LÀ
--  -------------------------------------------------------
--    0   la donnée EXISTE : le devis de A et ses 7 lignes ; ses lieux, ses
--        signes, ses sous-traitants ; et B présent dans CHAQUE table que la
--        fonction lit (une entreprise active, une fiche « Mon entreprise »,
--        des tarifs, une preuve de TVA, une assurance, un lieu, un signe, un
--        sous-traitant, une fiche client, un devis à une ligne) — sans lui,
--        un filtre `pro_id` retiré resterait invisible au cas 9 (critique
--        BS-2 du cahier, mesurée : 4 filtres sur 9 seulement) ;
--    1   A lit son instantané : 14 clés, la version 4 ; ses lignes dans
--        l'ordre `ordre, id` (deux lignes au même `ordre`) ;
--    2   les CHEMINS de la sortie = les 150 de champs-instantane.json moins
--        les quatre que le téléphone ajoute (`statut`, `mode`,
--        `versions.composition`, `versions.gabarit`), dans les deux sens.
--        Aucun chemin « jamais » (le téléphone, l'e-mail, les notes d'un
--        client ; l'origine du devis ; `created_at`, `modifie_le`,
--        `generation` du devis ; tout `pro_id`) n'est dans la liste : les
--        comparer EXACTEMENT les tient dehors ;
--    3   OP027, quatre fois, la même phrase : B sur le devis de A, A sur un
--        identifiant inventé, P (particulier), l'éditeur SQL sans jeton ;
--    4   un visiteur : 42501 ;
--    5   le catalogue : droits (ni PUBLIC, ni `anon`), `security invoker`,
--        `stable`, ses deux réglages, aucune dépendance enregistrée ;
--    6   les lieux de dépôt : choisis, de l'entreprise, distincts, dans
--        l'ordre du devis ; « Non » aux déchets : aucun ;
--    7   les signes de qualité : ceux qui portent un travail COCHÉ, triés
--        `created_at` puis `id` ; « Aucun de ces travaux » ou rien : aucun ;
--    8   les sous-traitants : seulement si la sous-traitance est « Oui » ;
--    9   UNE ENVELOPPE `security definer` (la forme de la remise de 2c-3b,
--        qui lira SANS la RLS) : elle rend EXACTEMENT l'appel direct ; B
--        y reçoit OP027 ; et des contre-épreuves DÉRIVÉES de la vraie
--        fonction (`pg_get_functiondef` + `replace` + `\gexec`, jamais
--        recopiées à la main) prouvent que chaque filtre retiré se VOIT par
--        l'enveloppe, et qu'une garde retirée laisserait B lire le devis de
--        A — ce que la RLS seule cacherait ; et B INSCRIT DANS
--        `administrateurs` y reçoit encore OP027 (9 e) : une porte
--        d'administration glissée dans la garde se VOIT (relecture BASE-1) ;
--    10  le jour : celui de Paris, posé par la base ; 10 bis : deux copies
--        DÉRIVÉES où `now()` (écrit UNE fois) devient deux instants de part
--        et d'autre d'un minuit de Paris qui change d'année — le jour et
--        l'année se jugent alors à toute heure, pas seulement de 23 h à
--        minuit UTC (relecture BASE-2) ; et deux de plus autour du minuit
--        de Paris d'un 14 juillet (UTC+2), où un décalage FIXE d'une heure
--        se trompe (épreuve des corrections) ;
--    11  le fuseau de la session ne change rien à la sortie ;
--    12  une colonne que la fonction NOMME, fermée pour de vrai (la table
--        retirée, les colonnes rendues une à une sauf elle) : 42501, un
--        refus ENTIER ; une colonne qu'elle ne nomme pas : rendu normal ;
--    14  une ligne de 2 000 caractères et une désignation Unicode rendues
--        telles quelles ;
--    15  un taux de TVA qui n'a plus de ligne n'apparaît pas ;
--    16  500 lignes (le plafond OP014), toutes rendues, dans l'ordre ;
--    17  A a DEUX devis : l'instantané de l'un ne porte ni les lignes ni la
--        ventilation de l'autre — en invoker, la RLS laisse A lire les deux,
--        et les filtres `devis_id = d.id` sont la seule barrière (banc
--        final, SB-lignes et SB-ventil) ;
--    18  (2c-5c, la version 4) un devis qui est une NOUVELLE VERSION : la
--        photo dit le numéro et le jour de Paris de l'ancien, jamais son
--        identifiant ; l'ancien supprimé, la photo ne change pas d'un
--        caractère. Un devis ordinaire porte les deux clés, vides.
--
--  Le cas 13 du cahier v1 est retiré : le cas 2 le contient (BS-6, PT-7).
--  Les SIRET sont FICTIFS, ceux de l'essai 49 ; les comptes sont préfixés
--  a3a00000.
-- ==========================================================================

\set QUIET on
\pset pager off

\set A       '''a3a00000-0000-4000-8000-00000000000a'''
\set B       '''a3a00000-0000-4000-8000-00000000000b'''
\set P       '''a3a00000-0000-4000-8000-00000000000e'''
\set D       '''d3a00000-0000-4000-8000-000000000001'''
\set DB      '''d3a00000-0000-4000-8000-000000000002'''
\set DA2     '''d3a00000-0000-4000-8000-000000000003'''
\set DA3     '''d3a00000-0000-4000-8000-000000000004'''
\set ANCIEN  '''d3a00000-0000-4000-8000-000000000005'''
\set INVENTE '''d3a00000-0000-4000-8000-0000000000ff'''

-- --------------------------------------------------------------------------
--  LE MÉNAGE DE TÊTE — le fichier se rejoue (en local seulement).
-- --------------------------------------------------------------------------
delete from auth.users where id::text like 'a3a00000-0000-4000-8000-%';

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

-- --------------------------------------------------------------------------
--  LE DÉCOR, en superutilisateur (comme l'éditeur SQL) : deux artisans A et
--  B, un particulier P ; « Mon entreprise » de A complète au régime réel ;
--  B présent dans CHAQUE table que la fonction lit.
-- --------------------------------------------------------------------------
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 (:A, 'a-3a@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00004900700016', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 (:B, 'b-3a@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00004910600016', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 (:P, 'p-3a@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Essais', 'ville', 'Lambesc (13)'));

-- « Mon entreprise » de A, au régime réel, et celle de B (en franchise).
insert into public.emetteur (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva,
   mediateur_nom, mediateur_adresse, mediateur_site, garantie_legale_texte,
   modalites_paiement_texte, modalites_execution_texte, reclamations_texte, presentation_devis)
values (:A, 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', 'reel',
  'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test',
  'Garantie de parfait achèvement.', 'Paiement à réception.', 'Aux dates convenues.', 'Par écrit.', 'classique');
insert into public.emetteur (pro_id, regime_tva, telephone) values (:B, 'franchise', '04 00 00 00 0B');

insert into public.tarifs_pro (pro_id, frais_deplacement_centimes) values (:A, 3500), (:B, 9999);

-- Une DÉCLARATION de TVA pour A ; une preuve de VIES pour B (SIREN
-- 000049106 : clé (12 + 3 × (49106 mod 97)) mod 97 = 84).
insert into public.preuves_tva (pro_id, siren, numero, source, declaration_texte)
values (:A, '000049007', 'FR78000049007', 'declaration',
        'Je certifie sur l’honneur que ce numéro est celui que l’administration fiscale a attribué à mon entreprise.');
insert into public.preuves_tva (pro_id, siren, numero, source) values (:B, '000049106', 'FR84000049106', 'vies');

-- Deux assurances pour A (la seconde recevra un `created_at` VIDE, plus
-- bas), une pour B.
insert into public.emetteur_assurances (id, pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau) values
 ('4a000000-0000-4000-8000-000000000001', :A, 'decennale', 'Assureur 1', '1 rue', 'France',
  'a3a00000-0000-4000-8000-00000000000a/att.pdf', '2999-01-01'),
 ('4a000000-0000-4000-8000-000000000002', :A, 'rc_pro', 'Assureur 2', '2 rue', 'France', null, null),
 ('4b000000-0000-4000-8000-000000000001', :B, 'decennale', 'Assureur B', '3 rue', 'France', null, null);

-- Trois lieux pour A (le troisième n'est pas choisi par le devis), un pour B.
insert into public.emetteur_lieux_depot (id, pro_id, raison_sociale, adresse, code_postal, ville, type_installation, libelle) values
 ('1a000000-0000-4000-8000-000000000001', :A, 'Déchèterie 1', '1 chemin', '13410', 'Lambesc', 'decheterie_pro', null),
 ('1a000000-0000-4000-8000-000000000002', :A, 'Plateforme 2', '2 chemin', '13410', 'Lambesc', 'autre', 'Plateforme de tri'),
 ('1a000000-0000-4000-8000-000000000003', :A, 'Non choisi', '3 chemin', '13410', 'Lambesc', 'tri', null),
 ('1b000000-0000-4000-8000-000000000001', :B, 'Lieu de B', '4 chemin', '13100', 'Aix', 'tri', null);

-- Quatre signes pour A, posés dans un ordre qui n'est NI celui des
-- identifiants NI celui des dates (le cas 7 juge le tri `created_at, id`) :
-- G2 et G1 recevront le MÊME `created_at`, G3 un plus ancien ; G4 ne porte
-- aucun travail coché. Un pour B, qui porte un travail coché par le devis
-- de A (il ne doit jamais y entrer).
insert into public.emetteur_labels (id, pro_id, organisme, intitule, reference, categories, valide_jusquau, justificatif_chemin) values
 ('2a000000-0000-4000-8000-000000000002', :A, 'Org', 'Label combles', 'R1', array['isolation_combles', 'fenetres'], '2999-01-01',
  'a3a00000-0000-4000-8000-00000000000a/cert1.pdf'),
 ('2a000000-0000-4000-8000-000000000001', :A, 'Org', 'Label chaudière', null, array['chaudiere'], '2001-01-01', null),
 ('2a000000-0000-4000-8000-000000000004', :A, 'Org', 'Label sans rapport', null, array['geothermie'], '2999-01-01', null),
 ('2a000000-0000-4000-8000-000000000003', :A, 'Org', 'Label chaudière ancien', null, array['chaudiere'], '2999-01-01', null),
 ('2b000000-0000-4000-8000-000000000001', :B, 'Org', 'Label de B', null, array['isolation_combles'], '2999-01-01', null);

-- Deux sous-traitants pour A, un pour B.
insert into public.emetteur_sous_traitants (id, pro_id, raison_sociale, siret, label_detient, label_categories,
                                            label_valide_jusquau, label_justificatif_chemin) values
 ('3a000000-0000-4000-8000-000000000001', :A, 'ST 1', '00004910600016', true, array['isolation_combles'], '2999-01-01',
  'a3a00000-0000-4000-8000-00000000000a/j1.pdf'),
 ('3a000000-0000-4000-8000-000000000002', :A, 'ST 2', '00004910600016', false, null, null, null),
 ('3b000000-0000-4000-8000-000000000001', :B, 'ST de B', '00004910600016', null, null, null, null);

-- Deux fiches du carnet de A, une de B.
insert into public.clients (id, pro_id, type, nom, siret, adresse, code_postal, ville) values
 ('c3a00000-0000-4000-8000-0000000000c1', :A, 'particulier', 'Client essai A', null, '4 rue de l''Essai', '13410', 'Lambesc'),
 ('c3a00000-0000-4000-8000-0000000000c2', :A, 'entreprise', 'SCI essai', '12345678900012', null, null, null),
 ('c3b00000-0000-4000-8000-0000000000c9', :B, 'particulier', 'Client de B', null, null, null, null);

-- DES `created_at` CHOISIS : `tient_le_label()` et `tient_l_assurance()`
-- posent `clock_timestamp()` pour TOUS les rôles (critique BS-7) ; seul
-- `session_replication_role = replica` les fait taire, le temps de ces seuls
-- ordres — un `replica` resté posé sauterait aussi `tient_le_devis` et le
-- recalcul, sans un mot. D'où le retour à `origin` AUSSITÔT, et deux
-- affirmations : ici, et au début de l'écriture du devis.
set local session_replication_role = replica;
update public.emetteur_labels set created_at = '2026-01-02 08:00:00+00'
 where id in ('2a000000-0000-4000-8000-000000000001', '2a000000-0000-4000-8000-000000000002');
update public.emetteur_labels set created_at = '2026-01-01 08:00:00+00'
 where id = '2a000000-0000-4000-8000-000000000003';
update public.emetteur_assurances set created_at = null where id = '4a000000-0000-4000-8000-000000000002';
set local session_replication_role = origin;
\set QUIET off
\echo ''
\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'
\echo '--- 0 a. le décor est revenu au mode origin avant de valider (attendu : t)'
select current_setting('session_replication_role') = 'origin' as origine_attendu_t;
\set QUIET on
commit;

-- LE DEVIS DE A, PAR LE CHEMIN D'UN CLIENT (droits de colonne,
-- déclencheurs, recalcul) : ses lieux citent un lieu de B, un orphelin et un
-- doublon ; ses sous-traitants citent celui de B ; deux lignes au même
-- `ordre` (le tri `ordre, id`).
begin;
\set QUIET off
\echo '--- 0 b. avant d écrire le devis, le mode est origin dans CETTE transaction (attendu : t)'
select current_setting('session_replication_role') = 'origin' as origine_devis_attendu_t;
\set QUIET on
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville, delai_execution,
  validite_jours, retenue_garantie_centiemes, remise_centiemes, acompte_centiemes, acompte_nature, acompte_a_la_signature,
  pour_qui, pour_qui_client, chantier_neuf_conso, chantier_neuf_tva, engage_decennale, cout_devis_centimes,
  dechets_concerne, dechets_quantite_milliemes, dechets_unite, dechets_flux, dechets_sur_place, dechets_lieux, dechets_cout_centimes,
  energie_travaux, energie_sans_label, energie_sous_traitance, energie_sous_traitants, generation)
values (:D, :A, 'manuelle',
  'c3a00000-0000-4000-8000-0000000000c1', 'Rénovation « salle d’eau »', '4 rue de l''Essai', '13410', 'Lambesc', 'Trois semaines',
  30, 500, 500, 3000, 'acompte', false, 'consommateur', 'c3a00000-0000-4000-8000-0000000000c1', true, false, true, 0,
  true, 2500, 'm3', array['bois', 'platre'], array['broyage'],
  array['1a000000-0000-4000-8000-000000000002', '1b000000-0000-4000-8000-000000000001', '1a000000-0000-4000-8000-000000000001',
        'deadbeef-0000-4000-8000-000000000000', '1a000000-0000-4000-8000-000000000002']::uuid[], 12000,
  array['isolation_combles', 'chaudiere'], array['chaudiere'], true,
  array['3a000000-0000-4000-8000-000000000002', '3b000000-0000-4000-8000-000000000001',
        '3a000000-0000-4000-8000-000000000001']::uuid[], 1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, generation) values
 ('f3a00000-0000-4000-8000-000000000001', :D, 1000, 'zone', 'Rez-de-chaussée', 2),
 ('f3a00000-0000-4000-8000-000000000002', :D, 2000, 'piece', 'Salle d’eau', 3);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, fourniture_non_comprise, urgence, generation) values
 ('f3a00000-0000-4000-8000-000000000004', :D, 3000, 'poste', 'Carrelage', 2500, 'm2', 4500, 2000, false, true, false, 4),
 ('f3a00000-0000-4000-8000-000000000003', :D, 3000, 'poste', 'Dépose', 1000, 'forfait', 15000, 1000, true, false, false, 5),
 ('f3a00000-0000-4000-8000-000000000005', :D, 4000, 'poste', 'Fuite', 1000, 'forfait', 9000, 1000, false, false, true, 6),
 ('f3a00000-0000-4000-8000-000000000006', :D, 5000, 'option', 'Faïence', 3333, 'm2', 2999, 550, false, false, false, 7);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, generation) values
 ('f3a00000-0000-4000-8000-000000000007', :D, 6000, 'reserve', 'Sous réserve de l’état du support.', 8);
commit;

-- LE DEVIS DE B, une ligne : sans lui, retirer le filtre des lignes ou de
-- la ventilation resterait invisible au cas 9.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, source, objet, generation) values (:DB, :B, 'manuelle', 'Devis de B', 1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, generation) values
 ('f3b00000-0000-4000-8000-000000000001', :DB, 1000, 'poste', 'Poste de B', 1000, 'u', 10000, 2000, 2);
commit;

\set champs `cat supabase/champs-instantane.json`
\set QUIET off

\echo '--- 0 c. le devis de A a 7 lignes et deux taux ventilés ; celui de B une ligne et un taux (attendu : 7 | 2 | 1 | 1)'
select (select count(*) from public.devis_lignes where devis_id = :D) as lignes_a_attendu_7,
       (select count(*) from public.devis_tva where devis_id = :D and nb_lignes > 0) as taux_a_attendu_2,
       (select count(*) from public.devis_lignes where devis_id = :DB) as lignes_b_attendu_1,
       (select count(*) from public.devis_tva where devis_id = :DB and nb_lignes > 0) as taux_b_attendu_1;

\echo '--- 0 d. lieux, signes, sous-traitants, assurances, fiches : ceux de A et un de B dans chaque table (attendu : 3 | 1 | 4 | 1 | 2 | 1 | 2 | 1 | 2 | 1)'
select (select count(*) from public.emetteur_lieux_depot where pro_id = :A) as lieux_a_attendu_3,
       (select count(*) from public.emetteur_lieux_depot where pro_id = :B) as lieux_b_attendu_1,
       (select count(*) from public.emetteur_labels where pro_id = :A) as signes_a_attendu_4,
       (select count(*) from public.emetteur_labels where pro_id = :B) as signes_b_attendu_1,
       (select count(*) from public.emetteur_sous_traitants where pro_id = :A) as sous_traitants_a_attendu_2,
       (select count(*) from public.emetteur_sous_traitants where pro_id = :B) as sous_traitants_b_attendu_1,
       (select count(*) from public.emetteur_assurances where pro_id = :A) as assurances_a_attendu_2,
       (select count(*) from public.emetteur_assurances where pro_id = :B) as assurances_b_attendu_1,
       (select count(*) from public.clients where pro_id = :A) as fiches_a_attendu_2,
       (select count(*) from public.clients where pro_id = :B) as fiches_b_attendu_1;

\echo '--- 0 e. A et B ont chacun une entreprise active, une fiche Mon entreprise, des tarifs, une preuve de TVA ; P n est pas pro (attendu : t ×8 | f)'
select exists (select 1 from public.entreprise_registre where pro_id = :A and retiree_le is null) as entreprise_a_attendu_t,
       exists (select 1 from public.entreprise_registre where pro_id = :B and retiree_le is null) as entreprise_b_attendu_t,
       exists (select 1 from public.emetteur where pro_id = :A) as emetteur_a_attendu_t,
       exists (select 1 from public.emetteur where pro_id = :B) as emetteur_b_attendu_t,
       exists (select 1 from public.tarifs_pro where pro_id = :A) as tarifs_a_attendu_t,
       exists (select 1 from public.tarifs_pro where pro_id = :B) as tarifs_b_attendu_t,
       exists (select 1 from public.preuves_tva where pro_id = :A) as preuve_a_attendu_t,
       exists (select 1 from public.preuves_tva where pro_id = :B) as preuve_b_attendu_t,
       exists (select 1 from public.professional_profiles where id = :P) as p_pro_attendu_f;

\echo '--- 0 f. les created_at choisis sont posés : deux signes au même instant, un plus ancien, une assurance sans date (attendu : t | t | t)'
select (select count(distinct created_at) from public.emetteur_labels
         where id in ('2a000000-0000-4000-8000-000000000001', '2a000000-0000-4000-8000-000000000002')) = 1 as meme_instant_attendu_t,
       (select created_at from public.emetteur_labels where id = '2a000000-0000-4000-8000-000000000003')
         < (select created_at from public.emetteur_labels where id = '2a000000-0000-4000-8000-000000000001') as plus_ancien_attendu_t,
       (select created_at is null from public.emetteur_assurances where id = '4a000000-0000-4000-8000-000000000002') as sans_date_attendu_t;


\echo ''
\echo '##### 1. A LIT SON INSTANTANÉ #####'
\echo '--- 1. un objet de 14 clés, la version 4, et ces clés-là (attendu : t | 14 | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select jsonb_typeof(r) = 'object' as objet_attendu_t,
       (select count(*) from jsonb_object_keys(r)) as cles_attendu_14,
       r -> 'version' = '4'::jsonb as version_attendu_t,
       (select array_agg(k order by k collate "C") from jsonb_object_keys(r) k)
         = array['annee', 'assurances', 'client', 'devis', 'emetteur', 'entreprise', 'jour', 'labels', 'lieux',
                 'lignes', 'preuve_tva', 'sous_traitants', 'tarifs', 'version'] as liste_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
-- Deux lignes au MÊME `ordre` (3000), Carrelage (…04) posée AVANT Dépose
-- (…03) : l'ordre physique et l'ordre `ordre, id` diffèrent.
\echo '--- 1 b. les lignes dans l ordre « ordre, id » : deux lignes au même ordre départagées par l identifiant (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg(e ->> 'id' order by n) from jsonb_array_elements(r -> 'lignes') with ordinality x(e, n))
         = array['f3a00000-0000-4000-8000-000000000001', 'f3a00000-0000-4000-8000-000000000002',
                 'f3a00000-0000-4000-8000-000000000003', 'f3a00000-0000-4000-8000-000000000004',
                 'f3a00000-0000-4000-8000-000000000005', 'f3a00000-0000-4000-8000-000000000006',
                 'f3a00000-0000-4000-8000-000000000007'] as ordre_puis_id_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;


\echo ''
\echo '##### 2. LES CHEMINS : ceux de champs-instantane.json, moins les quatre du téléphone #####'
-- Une CTE récursive parcourt la sortie : un objet donne `.clé`, une liste
-- d'objets `[]`, une liste de valeurs simples est une FEUILLE (comme
-- `devis.energie_travaux`). Le devis du décor remplit chaque liste et chaque
-- objet : un chemin manquant ne peut pas venir d'une liste vide.
\echo '--- 2. en trop : aucun ; en moins : aucun (attendu : 146 | 146 | (vide) | (vide))'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
with recursive i as (select public.instantane_du_devis(:D) as j),
arbre(chemin, v) as (
  select e.k, e.value from i, jsonb_each(i.j) e(k, value)
  union all
  select case when jsonb_typeof(a.v) = 'array' then a.chemin || '[].' || s.k else a.chemin || '.' || s.k end, s.value
    from arbre a
    cross join lateral (
      select e.key as k, e.value from jsonb_each(case when jsonb_typeof(a.v) = 'object' then a.v else '{}'::jsonb end) e
      union all
      select e2.key, e2.value
        from jsonb_array_elements(case when jsonb_typeof(a.v) = 'array' then a.v else '[]'::jsonb end) x(el)
        cross join lateral jsonb_each(case when jsonb_typeof(x.el) = 'object' then x.el else '{}'::jsonb end) e2
    ) s
),
feuilles as (
  select distinct chemin from arbre a
   where not (jsonb_typeof(a.v) = 'object')
     and not (jsonb_typeof(a.v) = 'array' and exists (select 1 from jsonb_array_elements(a.v) x(el) where jsonb_typeof(x.el) = 'object'))
),
attendus as (
  select c ->> 'chemin' as chemin from jsonb_array_elements((:'champs')::jsonb -> 'champs') c
   where c ->> 'chemin' not in ('statut', 'mode', 'versions.composition', 'versions.gabarit')
)
select (select count(*) from feuilles) as rendus_attendu_146,
       (select count(*) from attendus) as attendus_attendu_146,
       (select coalesce(string_agg(chemin, ', ' order by chemin collate "C"), '')
          from (select chemin from feuilles except select chemin from attendus) x) as en_trop_attendu_vide,
       (select coalesce(string_agg(chemin, ', ' order by chemin collate "C"), '')
          from (select chemin from attendus except select chemin from feuilles) x) as en_moins_attendu_vide;
rollback;


\echo ''
\echo '##### 3. OP027 : LA MÊME PHRASE POUR LE DEVIS D UN AUTRE ET POUR UN DEVIS QUI N EXISTE PAS #####'
-- psql ne remet LAST_ERROR_SQLSTATE et LAST_ERROR_MESSAGE à jour qu'après un
-- ordre qui ÉCHOUE : sans la remise à vide avant chaque appel, un « bis »
-- relirait le refus du cas précédent si le sien cessait de refuser
-- (relecture BASE-4). `\set` n'écrit rien dans la sortie.
\echo '--- 3 a. B appelle l instantané du devis de A (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.instantane_du_devis(:D) is not null as rendu;
rollback;
\echo '--- 3 a bis. le refus de B : le code et la phrase exacte (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = 'Ce devis n’existe pas, ou il n’est pas le vôtre.' as phrase_attendu_t;

\echo '--- 3 b. A appelle l instantané d un identifiant inventé (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.instantane_du_devis(:INVENTE) is not null as rendu;
rollback;
\echo '--- 3 b bis. le refus de l identifiant inventé : le même code, la même phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = 'Ce devis n’existe pas, ou il n’est pas le vôtre.' as phrase_attendu_t;

\echo '--- 3 c. P, particulier, appelle l instantané du devis de A (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.instantane_du_devis(:D) is not null as rendu;
rollback;
\echo '--- 3 c bis. le refus de P : le même code, la même phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = 'Ce devis n’existe pas, ou il n’est pas le vôtre.' as phrase_attendu_t;

\echo '--- 3 d. sans jeton, depuis l éditeur SQL : l entreprise de personne (attendu : ERROR OP027)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.instantane_du_devis(:D) is not null as rendu;
rollback;
\echo '--- 3 d bis. le refus sans jeton : le même code, la même phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = 'Ce devis n’existe pas, ou il n’est pas le vôtre.' as phrase_attendu_t;


\echo ''
\echo '##### 4. UN VISITEUR #####'
\echo '--- 4. sans compte, la fonction ne s exécute pas (attendu : ERROR 42501)'
begin;
set local role anon;
select public.instantane_du_devis(:D) is not null as rendu;
rollback;


\echo ''
\echo '##### 5. LE CATALOGUE #####'
-- `acldefault` : sans ACL écrite, PostgreSQL accorde `execute` à PUBLIC (le
-- piège de la section 38) — le relevé lit l'ACL EFFECTIVE.
\echo '--- 5. ni PUBLIC ni anon, authenticated et service_role ; invoker, stable, ses deux réglages, un commentaire, aucune dépendance (attendu : t | f | t | t | f | s | t | t | 0)'
select coalesce((select bool_and(a.grantee <> 0) from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a), false)
         as public_sans_droit_attendu_t,
       has_function_privilege('anon', p.oid, 'execute') as anon_attendu_f,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated_attendu_t,
       has_function_privilege('service_role', p.oid, 'execute') as service_role_attendu_t,
       p.prosecdef as definer_attendu_f,
       p.provolatile as volatilite_attendu_s,
       p.proconfig = array['search_path=public', 'TimeZone=UTC'] as reglages_attendu_t,
       obj_description(p.oid, 'pg_proc') is not null as commentaire_attendu_t,
       (select count(*) from pg_depend d where d.classid = 'pg_proc'::regclass and d.objid = p.oid
                                          and d.refclassid = 'pg_class'::regclass) as dependances_attendu_0
  from pg_proc p where p.oid = 'public.instantane_du_devis(uuid)'::regprocedure;


\echo ''
\echo '##### 6. LES LIEUX DE DÉPÔT #####'
\echo '--- 6 a. le devis cite L2, le lieu de B, L1, un orphelin et L2 encore : il rend L2 puis L1 (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg(e ->> 'id' order by n) from jsonb_array_elements(r -> 'lieux') with ordinality x(e, n))
         = array['1a000000-0000-4000-8000-000000000002', '1a000000-0000-4000-8000-000000000001'] as l2_puis_l1_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
\echo '--- 6 b. Non aux déchets : aucun lieu, même si le devis en cite (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set dechets_concerne = false, generation = generation + 1 where id = :D;
select r -> 'lieux' = '[]'::jsonb as aucun_lieu_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
\echo '--- 6 c. sans réponse aux déchets : la liste filtrée, comme Oui (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set dechets_concerne = null, generation = generation + 1 where id = :D;
select (select array_agg(e ->> 'id' order by n) from jsonb_array_elements(r -> 'lieux') with ordinality x(e, n))
         = array['1a000000-0000-4000-8000-000000000002', '1a000000-0000-4000-8000-000000000001'] as liste_filtree_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;


\echo ''
\echo '##### 7. LES SIGNES DE QUALITÉ #####'
\echo '--- 7 a. Aucun de ces travaux : aucun signe (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_travaux = array['aucun'], generation = generation + 1 where id = :D;
select r -> 'labels' = '[]'::jsonb as aucun_signe_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
\echo '--- 7 b. travaux non dits : aucun signe (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_travaux = null, generation = generation + 1 where id = :D;
select r -> 'labels' = '[]'::jsonb as aucun_signe_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
\echo '--- 7 c. combles et chaudière cochés : G3 (plus ancien), puis G1 et G2 au même instant, par identifiant ; ni G4 ni le signe de B (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg(e ->> 'id' order by n) from jsonb_array_elements(r -> 'labels') with ordinality x(e, n))
         = array['2a000000-0000-4000-8000-000000000003', '2a000000-0000-4000-8000-000000000001',
                 '2a000000-0000-4000-8000-000000000002'] as g3_g1_g2_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;


\echo ''
\echo '##### 8. LES SOUS-TRAITANTS #####'
\echo '--- 8 a. sous-traitance Non, des identifiants cités : aucun (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_sous_traitance = false, generation = generation + 1 where id = :D;
select r -> 'sous_traitants' = '[]'::jsonb as aucun_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
\echo '--- 8 b. sous-traitance non dite : aucun (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_sous_traitance = null, generation = generation + 1 where id = :D;
select r -> 'sous_traitants' = '[]'::jsonb as aucun_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
\echo '--- 8 c. sous-traitance Oui : S2 puis S1, dans l ordre du devis, sans celui de B (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg(e ->> 'id' order by n) from jsonb_array_elements(r -> 'sous_traitants') with ordinality x(e, n))
         = array['3a000000-0000-4000-8000-000000000002', '3a000000-0000-4000-8000-000000000001'] as s2_puis_s1_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;


\echo ''
\echo '##### 9. UNE ENVELOPPE SECURITY DEFINER : les filtres tiennent quand la RLS ne joue plus #####'
-- La remise de 2c-3b sera une fonction `security definer` : sur la vraie
-- base, son propriétaire (`postgres`) a `rolbypassrls`, et la RLS ne
-- filtrera plus rien. Les filtres `pro_id = v_pro` et `devis_id = d.id` de
-- la fonction seront alors la SEULE barrière. L'enveloppe d'essai (son
-- propriétaire est le superutilisateur de cet essai) et ses copies sont
-- créées dans CETTE transaction, et annulées avec elle. Les copies sont
-- DÉRIVÉES de la vraie fonction par `pg_get_functiondef` + `replace` (un
-- filtre retiré, rien d'autre), jamais recopiées à la main : elles suivront
-- la fonction quand 2c-3b la changera.
--
-- Le filtre du client (`c.pro_id = v_pro`) est une MUTATION ÉQUIVALENTE : le
-- client est lu par sa clé, et OP013 interdit d'en nommer un autre. Il est
-- nommé ici, pas éprouvé — la forme ENTIÈRE de la fonction, comparée par
-- `verifier-devis`, en est la seule garde.
begin;
create function public.essai_env_instantane(p uuid) returns jsonb
  language sql security definer set search_path = public
  as $$ select public.instantane_du_devis(p) $$;
grant execute on function public.essai_env_instantane(uuid) to authenticated;
create temp table essai_filtres (nom text, filtre text, sans text) on commit drop;
insert into essai_filtres values
  ('assurances',     'where a.pro_id = v_pro',                            'where true'),
  ('emetteur',       'where e.pro_id = v_pro',                            'where true'),
  ('tarifs',         'where t.pro_id = v_pro',                            'where true'),
  ('preuve_tva',     'where v.pro_id = v_pro',                            'where true'),
  ('entreprise',     'where r.pro_id = v_pro and r.retiree_le is null',   'where r.retiree_le is null'),
  ('lieux',          'on l.id = u.id and l.pro_id = v_pro',               'on l.id = u.id'),
  ('labels',         'where g.pro_id = v_pro and g.categories && v_coches', 'where g.categories && v_coches'),
  ('sous_traitants', 'on s.id = u.id and s.pro_id = v_pro',               'on s.id = u.id'),
  ('lignes',         'where l.devis_id = d.id',                           'where true'),
  ('ventilation',    'where t.devis_id = d.id and t.nb_lignes > 0',       'where t.nb_lignes > 0'),
  ('sans_garde',     'and public.est_mon_entreprise(x.pro_id)',           'and true');
\echo '--- 9 c. dans la vraie fonction, son nom et chaque texte remplacé existent UNE fois (attendu : t ×12)'
select (select (length(f) - length(replace(f, 'public.instantane_du_devis(', ''))) / length('public.instantane_du_devis(') = 1) as nom_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'assurances') as assurances_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'emetteur') as emetteur_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'tarifs') as tarifs_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'preuve_tva') as preuve_tva_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'entreprise') as entreprise_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'lieux') as lieux_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'labels') as labels_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'sous_traitants') as sous_traitants_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'lignes') as lignes_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'ventilation') as ventilation_present_attendu_t,
       bool_and((length(f) - length(replace(f, filtre, ''))) / length(filtre) = 1) filter (where nom = 'sans_garde') as garde_presente_attendu_t
  from essai_filtres, (select pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure) as f) g
 group by f;
-- Chaque copie (`essai_instantane_<nom>`), puis son enveloppe
-- (`essai_env_<nom>`), puis leurs droits : `\gexec` exécute les colonnes
-- de gauche à droite, rangée par rangée.
select replace(replace(pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure),
                       'public.instantane_du_devis(', 'public.essai_instantane_' || nom || '('), filtre, sans),
       format('create function public.essai_env_%s(p uuid) returns jsonb language sql security definer '
              'set search_path = public as %L', nom, 'select public.essai_instantane_' || nom || '(p)'),
       format('grant execute on function public.essai_instantane_%1$s(uuid), public.essai_env_%1$s(uuid) to authenticated', nom)
  from essai_filtres order by nom \gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
\echo '--- 9 a. sous A, l enveloppe rend EXACTEMENT l appel direct : les dix filtres tiennent sans la RLS (attendu : t)'
select public.essai_env_instantane(:D) = public.instantane_du_devis(:D) as enveloppe_egale_attendu_t;
\echo '--- 9 c bis. sans le filtre d une LISTE, la copie rend autre chose par l enveloppe (attendu : f ×6)'
select public.essai_env_assurances(:D) = public.instantane_du_devis(:D) as assurances_egale_attendu_f,
       public.essai_env_lieux(:D) = public.instantane_du_devis(:D) as lieux_egale_attendu_f,
       public.essai_env_labels(:D) = public.instantane_du_devis(:D) as labels_egale_attendu_f,
       public.essai_env_sous_traitants(:D) = public.instantane_du_devis(:D) as sous_traitants_egale_attendu_f,
       public.essai_env_lignes(:D) = public.instantane_du_devis(:D) as lignes_egale_attendu_f,
       public.essai_env_ventilation(:D) = public.instantane_du_devis(:D) as ventilation_egale_attendu_f;
savepoint s9;
\echo '--- 9 b. sous B, l enveloppe refuse le devis de A : la garde tient sans la RLS (attendu : ERROR OP027)'
set local request.jwt.claim.sub = :B;
select public.essai_env_instantane(:D) is not null as rendu;
rollback to savepoint s9;
\echo '--- 9 c ter. sans le filtre de la fiche Mon entreprise, la copie en lit deux (attendu : ERROR 21000)'
select public.essai_env_emetteur(:D) is not null as rendu;
rollback to savepoint s9;
\echo '--- 9 c quater. sans le filtre des tarifs, la copie en lit deux (attendu : ERROR 21000)'
select public.essai_env_tarifs(:D) is not null as rendu;
rollback to savepoint s9;
\echo '--- 9 c quinquies. sans le filtre de la preuve de TVA, la copie en lit deux (attendu : ERROR 21000)'
select public.essai_env_preuve_tva(:D) is not null as rendu;
rollback to savepoint s9;
\echo '--- 9 c sexies. sans le filtre de l entreprise, la copie en lit deux (attendu : ERROR 21000)'
select public.essai_env_entreprise(:D) is not null as rendu;
rollback to savepoint s9;
\echo '--- 9 d. une copie SANS la garde : par l enveloppe, B LIT l objet du devis de A (attendu : t)'
set local request.jwt.claim.sub = :B;
select (public.essai_env_sans_garde(:D) -> 'devis' ->> 'objet') is not null as b_lit_l_objet_attendu_t;
\echo '--- 9 d bis. la même copie appelée SANS l enveloppe : la RLS seule cache l oubli (attendu : ERROR OP027)'
select public.essai_instantane_sans_garde(:D) is not null as rendu;
rollback to savepoint s9;
-- B INSCRIT DANS `administrateurs` (relecture BASE-1) : une porte
-- d'administration glissée dans la garde (« … or public.est_admin() »)
-- passait le cas 9, qui n'appelait qu'avec un artisan ordinaire. L'insertion
-- se fait hors du rôle `authenticated` (aucune politique d'écriture), puis on
-- y revient ; le savepoint défait l'une et l'autre.
\echo '--- 9 e. B inscrit dans administrateurs : est_admin le reconnaît (attendu : t)'
reset role;
insert into public.administrateurs (user_id, note) values (:B, 'essai 49-instantane, cas 9 e');
set local role authenticated;
set local request.jwt.claim.sub = :B;
select public.est_admin() as b_administrateur_attendu_t;
\echo '--- 9 e bis. par l enveloppe, B administrateur reçoit encore OP027 sur le devis de A (attendu : ERROR OP027)'
select public.essai_env_instantane(:D) is not null as rendu;
rollback to savepoint s9;
rollback;


\echo ''
\echo '##### 10. LE JOUR #####'
\echo '--- 10. le jour de Paris, dans la même transaction ; l année est un nombre, celle de ce jour (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (r ->> 'jour')::date = (now() at time zone 'Europe/Paris')::date as jour_de_paris_attendu_t,
       jsonb_typeof(r -> 'annee') = 'number' as annee_nombre_attendu_t,
       (r ->> 'annee')::int = extract(year from (r ->> 'jour')::date)::int as annee_du_jour_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;
-- Le cas 10 compare la sortie à la bonne formule, mais à l'INSTANT RÉEL, où
-- le jour d'UTC et celui de Paris coïncident presque toujours : un
-- `current_date` (le jour d'UTC, la fonction pose `TimeZone=UTC`) ne s'y
-- voyait que de 23 h à minuit UTC (relecture BASE-2). Deux copies DÉRIVÉES de
-- la vraie fonction (`pg_get_functiondef` + `replace` + `\gexec`, comme au
-- cas 9), où `now()` devient deux instants fixes autour du minuit de Paris
-- du passage à l'année 2026 : le jour ET l'année se jugent à toute heure.
-- Des dates PASSÉES, exprès : une date future écrite dans un essai y
-- protégerait de la normalisation, ce jour-là, les dates que la base pose
-- (CLAUDE.md, 2c-E).
\echo '--- 10 bis a. dans la vraie fonction, now() est écrit une fois (attendu : t)'
select (length(f) - length(replace(f, 'now()', ''))) / length('now()') = 1 as now_une_fois_attendu_t
  from (select pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure) as f) g;
begin;
select replace(replace(pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure),
                       'public.instantane_du_devis(', 'public.essai_jour_' || nom || '('), 'now()', instant),
       format('grant execute on function public.essai_jour_%s(uuid) to authenticated', nom)
  from (values ('avant', '''2025-12-31 22:59:59.999999+00''::timestamptz'),
               ('minuit', '''2025-12-31 23:00:00+00''::timestamptz'),
               ('ete_avant', '''2025-07-14 21:59:59.999999+00''::timestamptz'),
               ('ete_minuit', '''2025-07-14 22:00:00+00''::timestamptz')) v(nom, instant)
 order by nom \gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
\echo '--- 10 bis b. une microseconde avant minuit à Paris, le jour 31/12/2025 et l année 2025 ; à minuit, le jour 01/01/2026 et l année 2026 (attendu : t | t | t | t)'
select public.essai_jour_avant(:D) ->> 'jour' = '2025-12-31' as jour_veille_attendu_t,
       public.essai_jour_avant(:D) -> 'annee' = '2025'::jsonb as annee_veille_attendu_t,
       public.essai_jour_minuit(:D) ->> 'jour' = '2026-01-01' as jour_minuit_attendu_t,
       public.essai_jour_minuit(:D) -> 'annee' = '2026'::jsonb as annee_minuit_attendu_t;
-- L'ÉTÉ (UTC+2) : un décalage FIXE d'une heure (« now() + 1 h », un fuseau
-- comme Africa/Lagos) tombe juste en hiver et faux en été. Deux instants
-- autour du minuit de Paris du 14 au 15/07/2025 le voient à toute heure
-- (épreuve des corrections de 2c-3a).
\echo '--- 10 bis c. en été, une microseconde avant minuit à Paris, le jour 14/07/2025 ; à minuit, le jour 15/07/2025 (attendu : t | t)'
select public.essai_jour_ete_avant(:D) ->> 'jour' = '2025-07-14' as jour_ete_veille_attendu_t,
       public.essai_jour_ete_minuit(:D) ->> 'jour' = '2025-07-15' as jour_ete_minuit_attendu_t;
rollback;


\echo ''
\echo '##### 11. LE FUSEAU DE LA SESSION #####'
\echo '--- 11. une session à l heure de Paris rend le même instantané qu une session en UTC (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.instantane_du_devis(:D)::text as instantane_utc \gset
\set QUIET off
set local timezone = 'Europe/Paris';
select current_setting('TimeZone') = 'Europe/Paris' as session_a_paris_attendu_t,
       public.instantane_du_devis(:D) = (:'instantane_utc')::jsonb as identique_attendu_t,
       (public.instantane_du_devis(:D) -> 'devis' ->> 'chantier_neuf_conso_le') is not null as horodatage_rendu_attendu_t;
rollback;


\echo ''
\echo '##### 12. UNE COLONNE FERMÉE, POUR DE VRAI #####'
-- `revoke select (objet)` ne retirerait RIEN tant que `authenticated` peut
-- lire la table entière (CLAUDE.md, 29/09 ; re-mesuré par la critique BS-1) :
-- on retire la TABLE, puis on rend les colonnes une à une, sauf une, et
-- `has_column_privilege` en témoigne.
\echo '--- 12 a. devis fermé, puis rendu colonne par colonne SAUF objet (attendu : f | t)'
begin;
revoke select on public.devis from authenticated;
select format('grant select (%s) on public.devis to authenticated', string_agg(quote_ident(attname), ', ' order by attnum))
  from pg_attribute where attrelid = 'public.devis'::regclass and attnum > 0 and not attisdropped and attname <> 'objet' \gexec
select has_column_privilege('authenticated', 'public.devis', 'objet', 'select') as objet_lisible_attendu_f,
       has_column_privilege('authenticated', 'public.devis', 'generation', 'select') as generation_lisible_attendu_t;
\echo '--- 12 b. A appelle l instantané : une colonne qu elle NOMME est fermée, l appel échoue EN ENTIER (attendu : ERROR 42501)'
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.instantane_du_devis(:D) is not null as rendu;
rollback;
\echo '--- 12 c. devis fermé, puis rendu colonne par colonne SAUF generation, qu elle ne nomme pas (attendu : f | t)'
begin;
revoke select on public.devis from authenticated;
select format('grant select (%s) on public.devis to authenticated', string_agg(quote_ident(attname), ', ' order by attnum))
  from pg_attribute where attrelid = 'public.devis'::regclass and attnum > 0 and not attisdropped and attname <> 'generation' \gexec
select has_column_privilege('authenticated', 'public.devis', 'generation', 'select') as generation_lisible_attendu_f,
       has_column_privilege('authenticated', 'public.devis', 'objet', 'select') as objet_lisible_attendu_t;
\echo '--- 12 d. A appelle l instantané : rendu normal, objet compris (attendu : t)'
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (public.instantane_du_devis(:D) -> 'devis' ->> 'objet') = 'Rénovation « salle d’eau »' as rendu_attendu_t;
rollback;


\echo ''
\echo '##### 14. DES DÉSIGNATIONS LONGUES ET UNICODE #####'
-- Les caractères qu'on ne voit pas sont écrits par `chr()` (aucun caractère
-- invisible dans ce fichier) : une espace insécable AU MILIEU (le
-- déclencheur rogne les bouts), deux accents combinants, un émoji hors du
-- plan de base.
\echo '--- 14. 2 000 caractères, et une désignation Unicode, rendues telles quelles (attendu : 2 | t | 2000 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_lignes (id, devis_id, ordre, type, designation, generation) values
 ('f3a00000-0000-4000-8000-0000000000a1', :D, 7000, 'reserve', repeat('é', 1999) || 'x', 100),
 ('f3a00000-0000-4000-8000-0000000000a2', :D, 7100, 'reserve',
  'Mur' || chr(160) || 'porteur de' || chr(769) || 'ja' || chr(768) || ' vu ' || chr(129521), 101);
select (select count(*) from jsonb_array_elements(r -> 'lignes') e
         where e ->> 'id' in ('f3a00000-0000-4000-8000-0000000000a1', 'f3a00000-0000-4000-8000-0000000000a2')) as rendues_attendu_2,
       (select bool_and(e ->> 'designation' = l.designation)
          from jsonb_array_elements(r -> 'lignes') e
          join public.devis_lignes l on l.id = (e ->> 'id')::uuid
         where l.id in ('f3a00000-0000-4000-8000-0000000000a1', 'f3a00000-0000-4000-8000-0000000000a2')) as telles_quelles_attendu_t,
       (select char_length(e ->> 'designation') from jsonb_array_elements(r -> 'lignes') e
         where e ->> 'id' = 'f3a00000-0000-4000-8000-0000000000a1') as longueur_attendu_2000,
       (select strpos(e ->> 'designation', chr(129521)) > 0 and strpos(e ->> 'designation', chr(160)) > 0
           and strpos(e ->> 'designation', chr(769)) > 0
          from jsonb_array_elements(r -> 'lignes') e
         where e ->> 'id' = 'f3a00000-0000-4000-8000-0000000000a2') as caracteres_gardes_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;


\echo ''
\echo '##### 15. LA VENTILATION #####'
\echo '--- 15. Carrelage, la seule ligne à 20 %, retiré : la base garde le taux à zéro ligne, l instantané ne le rend plus (attendu : t | 0 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg((e ->> 'taux_tva_centiemes')::int order by n)
          from jsonb_array_elements(public.instantane_du_devis(:D) -> 'devis' -> 'ventilation') with ordinality x(e, n))
         = array[2000, 1000] as avant_deux_taux_attendu_t;
delete from public.devis_lignes where id = 'f3a00000-0000-4000-8000-000000000004';
select (select nb_lignes from public.devis_tva where devis_id = :D and taux_tva_centiemes = 2000) as temoin_vingt_attendu_0,
       (select array_agg((e ->> 'taux_tva_centiemes')::int order by n)
          from jsonb_array_elements(r -> 'devis' -> 'ventilation') with ordinality x(e, n)) = array[1000] as sans_le_taux_vide_attendu_t
  from (select public.instantane_du_devis(:D) as r) y;
rollback;


\echo ''
\echo '##### 16. CINQ CENTS LIGNES, LE PLAFOND OP014 #####'
-- Leur NOMBRE et leur ordre, jamais un temps : un temps rendrait l'essai
-- instable (il se mesure à la construction, et se dit dans le compte rendu).
\echo '--- 16. 493 lignes de plus, par le chemin d un client : 500 en base, 500 rendues, la première et la dernière dans l ordre (attendu : 500 | 500 | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, generation)
select ('f3a10000-0000-4000-8000-' || lpad(g::text, 12, '0'))::uuid, :D, 10000 + g, 'poste',
       'Poste numéro ' || g || ' avec une désignation assez longue pour peser', 1000, 'u', 1000 + g, 2000, 1000 + g
  from generate_series(1, 493) g;
\set QUIET off
select (select count(*) from public.devis_lignes where devis_id = :D) as en_base_attendu_500,
       jsonb_array_length(r -> 'lignes') as rendues_attendu_500,
       r -> 'lignes' -> 0 ->> 'id' = 'f3a00000-0000-4000-8000-000000000001' as premiere_attendu_t,
       r -> 'lignes' -> 499 ->> 'id' = 'f3a10000-0000-4000-8000-000000000493' as derniere_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
rollback;


\echo ''
\echo '##### 17. DEUX DEVIS DU MÊME ARTISAN #####'
-- En invoker (aujourd'hui), la RLS laisse A lire les lignes et la
-- ventilation de TOUS ses devis : les filtres `l.devis_id = d.id` et
-- `t.devis_id = d.id` sont la seule barrière, sans aucune fonction
-- `security definer`. Le banc final de 2c-3a les a vus gardés par le cas 9
-- (l'enveloppe) et par la forme seulement : aucun cas n'avait un artisan à
-- deux devis, la parité non plus (SB-lignes, SB-ventil). Le second devis
-- porte une ligne à 5,5 %, un taux que le premier ne ventile pas (son
-- option à 5,5 % reste hors de la ventilation).
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, objet, generation) values (:DA2, :A, 'manuelle', 'Second devis de A', 1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, generation) values
 ('f3a20000-0000-4000-8000-000000000001', :DA2, 1000, 'poste', 'Poste du second devis', 1000, 'u', 5000, 550, 2);
\echo '--- 17 a. A lit deux devis ; le second a une ligne et un taux ventilé à 5,5 % (attendu : 2 | 1 | t)'
select (select count(*) from public.devis where pro_id = :A) as devis_de_a_attendu_2,
       (select count(*) from public.devis_lignes where devis_id = :DA2) as lignes_du_second_attendu_1,
       exists (select 1 from public.devis_tva where devis_id = :DA2 and taux_tva_centiemes = 550 and nb_lignes > 0)
         as taux_du_second_attendu_t;
\echo '--- 17 b. l instantané du premier : ses 7 lignes, ni la ligne ni le taux du second (attendu : 7 | f | t)'
select jsonb_array_length(r -> 'lignes') as lignes_du_premier_attendu_7,
       exists (select 1 from jsonb_array_elements(r -> 'lignes') e where e ->> 'id' = 'f3a20000-0000-4000-8000-000000000001')
         as ligne_du_second_attendu_f,
       (select array_agg((e ->> 'taux_tva_centiemes')::int order by n)
          from jsonb_array_elements(r -> 'devis' -> 'ventilation') with ordinality x(e, n)) = array[2000, 1000]
         as ventilation_du_premier_attendu_t
  from (select public.instantane_du_devis(:D) as r) x;
\echo '--- 17 c. l instantané du second : sa ligne seule, son taux seul (attendu : t | t)'
select (select array_agg(e ->> 'id' order by n) from jsonb_array_elements(r -> 'lignes') with ordinality x(e, n))
         = array['f3a20000-0000-4000-8000-000000000001'] as sa_ligne_seule_attendu_t,
       (select array_agg((e ->> 'taux_tva_centiemes')::int order by n)
          from jsonb_array_elements(r -> 'devis' -> 'ventilation') with ordinality x(e, n)) = array[550]
         as son_taux_seul_attendu_t
  from (select public.instantane_du_devis(:DA2) as r) x;
rollback;


\echo ''
\echo '##### 18. UN DEVIS QUI EST UNE NOUVELLE VERSION (2c-5c, la photo en version 4) #####'
-- L'ANCIEN est posé à la main, déjà validé : le 14 juillet à 22 h 30 UTC,
-- donc le 15 à minuit et demi, à Paris — le jour que la photo doit dire.
-- Sous `replica`, parce que seule `valider_devis` sait valider ; le retour à
-- `origin` est vérifié avant d'écrire la nouvelle version, dont le
-- déclencheur de la section 58 copie le numéro et le jour.
begin;
set local session_replication_role = replica;
insert into public.devis (id, pro_id, source, objet, statut, annee, rang, numero, remis_le, generation)
values (:ANCIEN, :A, 'manuelle', 'Le devis remplacé', 'remis', 2026, 12, 'DEV-2026-0012', '2026-07-14 22:30:00+00', 1);
set local session_replication_role = origin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, objet, remplace_id, generation) values (:DA3, :A, 'manuelle', 'La nouvelle version', :ANCIEN, 1);
\echo '--- 18 a. le témoin : les déclencheurs jouent de nouveau, et la nouvelle version porte bien l identifiant de l ancien (attendu : t | t)'
select current_setting('session_replication_role') = 'origin' as origine_attendu_t,
       (select remplace_id from public.devis where id = :DA3) = :ANCIEN as lien_attendu_t;
\echo '--- 18 b. sa photo dit le numéro et le jour de PARIS de l ancien, et son identifiant n y est nulle part (attendu : t | t | t | t)'
select r -> 'devis' -> 'remplace_numero' = '"DEV-2026-0012"'::jsonb as numero_attendu_t,
       r -> 'devis' -> 'remplace_jour' = '"2026-07-15"'::jsonb as jour_de_paris_attendu_t,
       not (r -> 'devis' ? 'remplace_id') as sans_la_cle_attendu_t,
       position(:ANCIEN in r::text) = 0 as nulle_part_attendu_t
  from (select public.instantane_du_devis(:DA3) as r) x;
\echo '--- 18 c. un devis ordinaire, et l ancien lui-même : les deux clés sont là, vides (attendu : t | t)'
select (public.instantane_du_devis(:D) -> 'devis') @> '{"remplace_numero": null, "remplace_jour": null}'::jsonb as ordinaire_attendu_t,
       (public.instantane_du_devis(:ANCIEN) -> 'devis') @> '{"remplace_numero": null, "remplace_jour": null}'::jsonb as ancien_attendu_t;
\echo '--- 18 d. l ancien supprimé, la photo de la nouvelle version ne change pas d un caractère (attendu : DELETE 1, puis t)'
select md5(public.instantane_du_devis(:DA3)::text) as avant \gset
delete from public.devis where id = :ANCIEN;
select md5(public.instantane_du_devis(:DA3)::text) = :'avant' as identique_attendu_t;
rollback;


\echo ''
\echo 'FIN — 13 refus attendus'
