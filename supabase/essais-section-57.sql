-- ==========================================================================
--  ESSAIS DE LA SECTION 57 — la réponse du client à un devis validé, la fin
--  de validité, et « Mes devis » en cases (lot 2c, étape 2c-5a, cahier 2c-5
--  v2, §4)
--
--  À rejouer sur un PostgreSQL NEUF, après local-prelude.sql et schema.sql
--  (deux fois), depuis la racine du dépôt :
--
--    psql -d opus -v ON_ERROR_STOP=0 -v VERBOSITY=verbose -f supabase/essais-section-57.sql
--
--  `npm run essais-sql` le fait tout seul, et juge sa sortie par son oracle
--  (supabase/essais-attendus/essais-section-57.txt).
--
--  Méthode : celle de tous les essais du projet. Chaque cas est dans son
--  propre `begin … rollback`, SAUF le décor (les validations, les documents
--  rangés). Le rôle et l'identité se posent par `set local`, chacun dans son
--  propre ordre, JAMAIS dans un bloc `do` (un essai de RLS écrit dans un
--  `do` ne prouve RIEN). Chaque titre qui refuse annonce « (attendu : ERROR
--  … ) », et `npm run essais-sql` revérifie chaque annonce ; le code, le
--  DÉTAIL et la phrase de chaque refus d'OPUS sont jugés EN SQL
--  (`essai_57_tente`, une fonction de CET essai qui ATTRAPE une erreur et
--  rend son code, son détail et sa phrase). L'essai écrit lui-même, à la
--  fin, son compte de refus : le compte vu doit l'égaler.
--
--  AUCUNE DATE DU JOUR N'EST AFFICHÉE (CONTROLES-2) : une fin de validité
--  qui dépend du jour du passage se JUGE dans la session (`…_attendu_t`),
--  et l'oracle ne voit qu'un booléen. Les dates ÉCRITES ici sont toutes
--  passées (la règle de 2c-E : une date future écrite dans un essai le
--  ferait rougir le jour venu). Aucun oracle ne porte un numéro ni une
--  année (la règle de l'essai 55).
--
--  CE QUE CE FICHIER PROUVE, ET POURQUOI CHAQUE CAS EST LÀ
--  -------------------------------------------------------
--    0   la donnée EXISTE : A a cinq devis validés (D1, D2, D3, D5 rangés,
--        D4 non), un brouillon (D6) ; B un devis validé rangé (DB) ; aucune
--        réponse notée ;
--    1   les fonctions PURES, à des jours ÉCRITS : la fin de validité (les
--        bords de minuit de Paris en hiver ET en été, un 29 février, le
--        31/12/2025 à 23 h 30 UTC — S6, S8) ; les bornes d'un accord (S5) ;
--        chaque ligne de la règle de la case (S16, S45) ; l'objet
--        « rangement » (ses clés, la case sans réponse, `note_le` à la
--        microseconde quel que soit le fuseau de la session, l'accord
--        tardif) ;
--    2   QUI ÉCRIT : un visiteur rien ; `note_le` envoyé refusé sur la
--        requête entière (S3) ; `devis_id` ne se change pas ; B, P ne
--        lisent, ne changent, ne retirent rien chez A ;
--    3   LE DÉCLENCHEUR : la date posée par la base, à l'insertion ET en
--        modification (S41) ; S4 en superutilisateur ; chaque détail
--        d'OP035 (non_valide pour un brouillon, un devis d'un autre, inventé,
--        un particulier ; non_range ; avant ; futur), son code et sa
--        phrase ; la date et la façon VIDÉES hors « accepté » (BASE-6, S52) ;
--        les trois contraintes ; un doublon ; un accord TARDIF noté, pas
--        refusé (Q3 = A) ; le devis du 31/12/2025 à 23 h 30 UTC (S6) ;
--    4   L'ÉCRITURE TARDIVE (T12) : une modification ou un retrait qui
--        portent l'ancien `note_le` ne touchent rien ; la chaîne à six
--        décimales rendue par le rangement touche ; l'AJOUT tardif, non
--        couvert, joué (la réponse revient) ;
--    5   `rangement_du_devis` : chaque case, la fin, la case sans réponse ;
--        OP027 pour B, P, un devis inventé ; une enveloppe `security
--        definer` et une copie DÉRIVÉE sans la garde (S42) ;
--    6   « MES DEVIS » : l'ordre des cases et dans chaque case, les mêmes
--        valeurs d'`etat` qu'avant (S19), les deux clés nouvelles, les
--        `totaux`, la même case que la fiche pour CHAQUE devis (S43) ; à un
--        instant fixé, 40 jours plus tard (une copie DÉRIVÉE où `now()`
--        change) : « sans suite », et la fiche dit pareil ; une case COUPÉE
--        et ses vrais nombres, l'autre case toujours là (S18, S20) ; la
--        borne `p_limite` ; B ne voit que le sien, P rien ;
--    7   LA CASCADE : un devis supprimé emporte sa réponse ;
--    8   L'EXPORT : `reponses_a_mes_devis` (S21) ;
--    9   LE CATALOGUE : la politique `to authenticated` (S12), aucun droit
--        pour `anon` (S13), les colonnes de la clé étrangère et sa cascade
--        (S14, S15), les droits de colonne, les six fonctions (aucune
--        `security definer`, leurs volatilités, leurs réglages, leurs
--        droits), le déclencheur et sa fonction appelable par personne.
--
--  Les SIRET sont FICTIFS (00005700000010 et 00005701800012, clés de Luhn
--  justes, absents de tous les essais) ; les comptes sont préfixés a5700000.
-- ==========================================================================

\set QUIET on
\pset pager off

-- LA PAIRE (composition, gabarit) QUE LA BASE ACCEPTE SE LIT, elle ne s'écrit
-- pas (2c-5c, E0a) : une version de la page qui monte change
-- `rendus_acceptes()` seul, et cet essai continue d'éprouver ce qu'il
-- éprouve. `:RENDU` : les deux nombres, séparés par une virgule ; psql ne
-- remplace rien à l'intérieur d'une chaîne : dans un `format('…')`, c'est
-- `%s` et `:'RENDU'`.
-- Restent écrites en dur, exprès, les paires qu'une main pose dans
-- `devis_figes` (le chemin de l'éditeur SQL).
select (r ->> 'composition') || ', ' || (r ->> 'gabarit') as "RENDU"
  from jsonb_array_elements(public.rendus_acceptes()) r limit 1 \gset

\set A       '''a5700000-0000-4000-8000-00000000000a'''
\set B       '''a5700000-0000-4000-8000-00000000000b'''
\set P       '''a5700000-0000-4000-8000-00000000000e'''
\set C1      '''c5700000-0000-4000-8000-0000000000c1'''
\set CB      '''c5700000-0000-4000-8000-0000000000cb'''
\set D1      '''d5700000-0000-4000-8000-0000000000d1'''
\set D2      '''d5700000-0000-4000-8000-0000000000d2'''
\set D3      '''d5700000-0000-4000-8000-0000000000d3'''
\set D4      '''d5700000-0000-4000-8000-0000000000d4'''
\set D5      '''d5700000-0000-4000-8000-0000000000d5'''
\set D6      '''d5700000-0000-4000-8000-0000000000d6'''
\set DB      '''d5700000-0000-4000-8000-0000000000db'''
\set DV      '''d5700000-0000-4000-8000-0000000000e1'''
\set DN      '''d5700000-0000-4000-8000-0000000000e2'''
\set INVENTE '''d5700000-0000-4000-8000-0000000000ff'''
\set ETAG    '''"0123456789abcdef0123456789abcdef"'''

-- Les phrases des refus, écrites UNE fois : la base doit les rendre au
-- caractère près (les mêmes que la section 57.4 ; celles de l'écran,
-- `src/lib/erreurs.js`, viendront avec lui).
\set PH_NON_VALIDE 'On ne note la réponse que d’un devis validé. Rien n’a été enregistré.'
\set PH_NON_RANGE  'Le document de ce devis n’est pas encore rangé : rangez-le d’abord, puis notez la réponse de votre client. Rien n’a été enregistré.'
\set PH_FUTUR      'Cette date est après aujourd’hui : choisissez une autre date. Rien n’a été enregistré.'
\set PH_OP027      'Ce devis n’existe pas, ou il n’est pas le vôtre.'

-- --------------------------------------------------------------------------
--  LE MÉNAGE DE TÊTE — le fichier se rejoue (en local seulement).
-- --------------------------------------------------------------------------
delete from auth.users where id::text like 'a5700000-0000-4000-8000-%';
delete from storage.objects where name like 'a5700000-0000-4000-8000-%';
drop function if exists public.essai_57_tente(text);

insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00005700000010', 'ESSAIS 57 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005701800012', 'ESSAIS 57 B', false, '5499', true, null,
   '2 RUE DE L ESSAI 13100 AIX-EN-PROVENCE', '13100', 'AIX-EN-PROVENCE', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null)
on conflict (siret) do update set expire_le = excluded.expire_le;

-- --------------------------------------------------------------------------
--  LE DÉCOR, en superutilisateur (comme l'éditeur SQL) : deux artisans A et
--  B complets (fiche, entreprise, « Mon entreprise » en franchise, tarifs,
--  une décennale et son fichier, une fiche client), un particulier P.
-- --------------------------------------------------------------------------
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 (:A, 'a-57@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005700000010', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 (:B, 'b-57@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005701800012', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 (:P, 'p-57@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Essais', 'ville', 'Lambesc (13)'));

insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville) values
 (:C1, :A, 'particulier', 'Client essai A', '4 rue de l''Essai', '13410', 'Lambesc'),
 (:CB, :B, 'particulier', 'Client essai B', '9 rue de l''Essai', '13100', 'Aix-en-Provence');

insert into public.emetteur
    (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva,
     mediateur_nom, mediateur_adresse, mediateur_site, garantie_legale_texte,
     modalites_paiement_texte, modalites_execution_texte, reclamations_texte)
  select x, 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', 'franchise',
         'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test',
         'Garantie de parfait achèvement, biennale et décennale.',
         'Paiement à réception de facture.', 'Travaux réalisés aux dates convenues.',
         'Par écrit, réponse sous quinze jours.'
    from unnest(array[:A, :B]::uuid[]) x;
insert into public.tarifs_pro (pro_id, frais_deplacement_centimes)
  select x, 3500 from unnest(array[:A, :B]::uuid[]) x;

insert into public.emetteur_assurances (id, pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau) values
 ('4a570000-0000-4000-8000-000000000001', :A, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc',
  'France métropolitaine', 'a5700000-0000-4000-8000-00000000000a/attestation.pdf', '2999-12-31'),
 ('4b570000-0000-4000-8000-000000000001', :B, 'decennale', 'Assureur de B', '3 rue de l’Essai, 13100 Aix',
  'France métropolitaine', 'a5700000-0000-4000-8000-00000000000b/attestation.pdf', '2999-12-31');
insert into storage.objects (bucket_id, name, metadata) values
 ('documents', 'a5700000-0000-4000-8000-00000000000a/attestation.pdf', '{"size": 1234, "mimetype": "application/pdf"}'),
 ('documents', 'a5700000-0000-4000-8000-00000000000b/attestation.pdf', '{"size": 4321, "mimetype": "application/pdf"}');

-- La fonction de CET essai qui ATTRAPE une erreur et rend son code, son
-- détail et sa phrase (`security invoker` : l'ordre s'exécute sous le rôle
-- de l'appelant).
create function public.essai_57_tente(p_sql text)
returns table (code text, detail text, message text)
language plpgsql
as $f$
begin
  execute p_sql;
  code := 'aucune'; detail := ''; message := '';
  return next;
exception when others then
  get stacked diagnostics code = returned_sqlstate, detail = pg_exception_detail, message = message_text;
  return next;
end;
$f$;
grant execute on function public.essai_57_tente(text) to authenticated;
commit;

-- SIX BROUILLONS DE A ET UN DE B, PAR LE CHEMIN D'UN CLIENT, chacun complet
-- (la liste « Pour le remettre » vide) : le décor de l'essai 56. D5 a une
-- validité de 10 jours : sa fin vient AVANT celle des autres (30 jours).
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
  delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
select x, :A, 'manuelle', :C1, 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc',
       'Dans les 30 jours suivant la signature', case when x = :D5 then 10 else 30 end, 'consommateur', :C1, 0, false,
       array['aucun'], 1
  from unnest(array[:D1, :D2, :D3, :D4, :D5, :D6]::uuid[]) x;
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation)
select ('f5700000-0000-4000-8000-0000000000' || right(x::text, 2))::uuid, x, 1000, 'poste', 'Ligne d’essai',
       1000, 'forfait', 100000, 0, false, 2
  from unnest(array[:D1, :D2, :D3, :D4, :D5, :D6]::uuid[]) x;
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
  delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
values (:DB, :B, 'manuelle', :CB, 'Cuisine', '9 rue de l''Essai', '13100', 'Aix-en-Provence',
        'Dans les 30 jours suivant la signature', 30, 'consommateur', :CB, 0, false, array['aucun'], 1);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation)
values ('f5700000-0000-4000-8000-0000000000db', :DB, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2);
commit;

-- A VALIDE D1 À D5 (une transaction : la même date) ; B VALIDE DB. D6 reste
-- brouillon.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.apercu_du_devis(:D1) ->> 'empreinte' as e1, public.apercu_du_devis(:D2) ->> 'empreinte' as e2,
       public.apercu_du_devis(:D3) ->> 'empreinte' as e3, public.apercu_du_devis(:D4) ->> 'empreinte' as e4,
       public.apercu_du_devis(:D5) ->> 'empreinte' as e5 \gset
select public.valider_devis(:D1, :'e1', :RENDU) is not null as v1, public.valider_devis(:D2, :'e2', :RENDU) is not null as v2,
       public.valider_devis(:D3, :'e3', :RENDU) is not null as v3, public.valider_devis(:D4, :'e4', :RENDU) is not null as v4,
       public.valider_devis(:D5, :'e5', :RENDU) is not null as v5 \gset
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select public.apercu_du_devis(:DB) ->> 'empreinte' as eb \gset
select public.valider_devis(:DB, :'eb', :RENDU) is not null as vb \gset
commit;

-- LES DOCUMENTS DE D1, D2, D3, D5 (A) ET DE DB (B) : la ligne, sous leur
-- rôle ; les métadonnées, comme storage-api les pose ensuite ; puis
-- RANGÉS. Celui de D4 n'est jamais envoyé.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
select 'devis', :A || '/' || x || '.pdf', :A::uuid from unnest(array[:D1, :D2, :D3, :D5]) x;
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into storage.objects (bucket_id, name, owner) values ('devis', :B || '/' || :DB || '.pdf', :B);
commit;
update storage.objects
   set metadata = jsonb_build_object('eTag', :ETAG, 'size', 123456, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name like 'a5700000-0000-4000-8000-%';
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.ranger_le_document(:D1) is not null as r1, public.ranger_le_document(:D2) is not null as r2,
       public.ranger_le_document(:D3) is not null as r3, public.ranger_le_document(:D5) is not null as r5 \gset
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select public.ranger_le_document(:DB) is not null as rb \gset
commit;

\set QUIET off
\echo ''
\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'
\echo '--- 0 a. A : cinq devis validés, dont quatre rangés, et un brouillon ; B : un devis validé rangé ; aucune réponse notée (attendu : 5 | 4 | 1 | 1 | 0)'
select (select count(*) from public.devis where pro_id = :A and statut = 'remis') as valides_a_attendu_5,
       (select count(*) from public.devis_figes where pro_id = :A and document_chemin is not null) as ranges_a_attendu_4,
       (select count(*) from public.devis where pro_id = :A and statut = 'brouillon') as brouillons_a_attendu_1,
       (select count(*) from public.devis_figes where pro_id = :B and document_chemin is not null) as ranges_b_attendu_1,
       (select count(*) from public.devis_suites where pro_id in (:A, :B)) as reponses_attendu_0;
\echo '--- 0 b. D4 est le seul devis validé de A sans document rangé ; D5 a une validité de 10 jours (attendu : t | t)'
select (select array_agg(devis_id) from public.devis_figes where pro_id = :A and document_chemin is null) = array[:D4::uuid]
         as d4_seul_non_range_attendu_t,
       (select validite_jours from public.devis where id = :D5) = 10 as d5_dix_jours_attendu_t;


\echo ''
\echo '##### 1. LES FONCTIONS PURES, À DES JOURS ÉCRITS #####'
\echo '--- 1 a. la fin de validité : le jour de PARIS de la validation, plus N jours — au 31/12/2025 à 23 h 30 UTC (le 01/01 à Paris), un 10/12, les deux changements d heure, un 29 février (attendu : t ×7)'
select public.fin_de_validite('2025-12-31 23:30:00+00', 30) = date '2026-01-31' as reveillon_utc_attendu_t,
       public.fin_de_validite('2025-12-10 10:00:00+00', 30) = date '2026-01-09' as dix_decembre_attendu_t,
       public.fin_de_validite('2026-10-25 00:30:00+00', 5) = date '2026-10-30' as heure_d_hiver_attendu_t,
       public.fin_de_validite('2026-03-28 23:30:00+00', 1) = date '2026-03-30' as heure_d_ete_attendu_t,
       public.fin_de_validite('2024-02-28 12:00:00+00', 1) = date '2024-02-29' as vingt_neuf_fevrier_attendu_t,
       public.fin_de_validite(null, 30) is null as sans_date_attendu_t,
       public.fin_de_validite('2025-12-10 10:00:00+00', null) is null as sans_validite_attendu_t;
\echo '--- 1 b. les bords de minuit de Paris, EN HIVER (UTC+1) et EN ÉTÉ (UTC+2) : une seconde avant, puis à minuit (attendu : t ×4)'
select public.fin_de_validite('2025-12-31 22:59:59+00', 30) = date '2026-01-30' as hiver_avant_minuit_attendu_t,
       public.fin_de_validite('2025-12-31 23:00:00+00', 30) = date '2026-01-31' as hiver_minuit_attendu_t,
       public.fin_de_validite('2026-07-13 21:59:59+00', 1) = date '2026-07-14' as ete_avant_minuit_attendu_t,
       public.fin_de_validite('2026-07-13 22:00:00+00', 1) = date '2026-07-15' as ete_minuit_attendu_t;
\echo '--- 1 c. les bornes d un accord : avant le jour du devis, après le jour de l écriture ; les deux bords sont permis (attendu : avant | futur | t | t | t)'
select public.borne_de_l_accord('2026-01-01', '2025-12-31', '2026-02-10') as la_veille_du_devis_attendu_avant,
       public.borne_de_l_accord('2026-01-01', '2026-02-11', '2026-02-10') as le_lendemain_attendu_futur,
       public.borne_de_l_accord('2026-01-01', '2026-01-01', '2026-02-10') is null as le_jour_du_devis_attendu_t,
       public.borne_de_l_accord('2026-01-01', '2026-02-10', '2026-02-10') is null as le_jour_meme_attendu_t,
       public.borne_de_l_accord('2026-01-01', '2026-02-01', '2026-02-10') is null as apres_la_fin_permis_attendu_t;
\echo '--- 1 d. la règle de la case, ligne par ligne (attendu : brouillon | a_ranger | a_ranger | accepte | refuse | refuse | a_modifier | a_modifier | sans_suite | sans_suite | en_attente | en_attente | en_attente | brouillon)'
select public.zone_de('brouillon', false, null, null, '2026-02-10', false) as brouillon_attendu_brouillon,
       public.zone_de('remis', true, null, '2026-03-01', '2026-02-10', false) as a_ranger_attendu_a_ranger,
       public.zone_de('remis', true, 'accepte', '2026-03-01', '2026-02-10', false) as la_bande_avant_accepte_attendu_a_ranger,
       public.zone_de('remis', false, 'accepte', '2026-01-01', '2026-02-10', false) as accepte_meme_fini_attendu_accepte,
       public.zone_de('remis', false, 'refuse', '2026-03-01', '2026-02-10', false) as refuse_attendu_refuse,
       public.zone_de('remis', false, 'refuse', '2026-01-01', '2026-02-10', true) as refuse_fini_et_version_attendu_refuse,
       public.zone_de('remis', false, 'a_modifier', '2026-01-01', '2026-02-10', false) as a_modifier_fini_attendu_a_modifier,
       public.zone_de('remis', false, 'a_modifier', '2026-03-01', '2026-02-10', true) as a_modifier_version_court_attendu_a_modifier,
       public.zone_de('remis', false, 'a_modifier', '2026-01-01', '2026-02-10', true) as a_modifier_fini_version_attendu_sans_suite,
       public.zone_de('remis', false, null, '2026-02-09', '2026-02-10', false) as fini_hier_attendu_sans_suite,
       public.zone_de('remis', false, null, '2026-02-10', '2026-02-10', false) as dernier_jour_attendu_en_attente,
       public.zone_de('remis', false, null, '2026-03-01', '2026-02-10', true) as version_ne_change_rien_attendu_en_attente,
       public.zone_de('remis', false, null, null, '2026-02-10', false) as sans_fin_attendu_en_attente,
       public.zone_de('brouillon', true, 'accepte', '2026-01-01', '2026-02-10', true) as brouillon_d_abord_attendu_brouillon;
\echo '--- 1 e. l objet « rangement » : ses huit clés, la case sans réponse, la réponse et ses dates, aucun lien de version en 2c-5a (attendu : t ×8)'
with r as (select public.rangement_de('remis', false, '2025-12-31 23:30:00+00', 30, '2026-02-10',
                                      'accepte', '2026-01-20', 'message', '2026-01-21 09:14:03.123456+00', null, null) as j)
select (select array_agg(k order by k) from jsonb_object_keys(r.j) k)
         = array['fait_suite_a', 'fin_validite', 'jour', 'jour_du_devis', 'suite', 'version_plus_recente', 'zone', 'zone_sans_reponse']
         as huit_cles_attendu_t,
       r.j ->> 'zone' = 'accepte' and r.j ->> 'zone_sans_reponse' = 'sans_suite' as cases_attendu_t,
       r.j ->> 'jour' = '2026-02-10' and r.j ->> 'jour_du_devis' = '2026-01-01' and r.j ->> 'fin_validite' = '2026-01-31'
         as dates_attendu_t,
       (select array_agg(k order by k) from jsonb_object_keys(r.j -> 'suite') k)
         = array['accord_le', 'accord_moyen', 'accord_tardif', 'note_le', 'suite'] as cles_de_la_suite_attendu_t,
       r.j -> 'suite' ->> 'accord_le' = '2026-01-20' and r.j -> 'suite' ->> 'accord_moyen' = 'message'
         and r.j -> 'suite' -> 'accord_tardif' = 'false'::jsonb as accord_dans_la_validite_attendu_t,
       r.j -> 'suite' ->> 'note_le' = '2026-01-21T09:14:03.123456+00:00' as note_le_a_la_microseconde_attendu_t,
       (r.j -> 'suite' ->> 'note_le')::timestamptz = timestamptz '2026-01-21 09:14:03.123456+00' as note_le_revient_egale_attendu_t,
       r.j -> 'version_plus_recente' = 'null'::jsonb and r.j -> 'fait_suite_a' = 'null'::jsonb as aucun_lien_attendu_t
  from r;
\echo '--- 1 f. un accord arrivé APRÈS la fin de validité est rendu « tardif », jamais refusé ; sans réponse, aucune suite (attendu : t | t | t)'
select public.rangement_de('remis', false, '2025-12-31 23:30:00+00', 30, '2026-02-10',
                           'accepte', '2026-02-05', 'oral', '2026-02-06 08:00:00+00', null, null)
         -> 'suite' -> 'accord_tardif' = 'true'::jsonb as accord_tardif_attendu_t,
       public.rangement_de('remis', false, '2025-12-31 23:30:00+00', 30, '2026-01-31',
                           'accepte', '2026-01-31', 'oral', '2026-01-31 08:00:00+00', null, null)
         -> 'suite' -> 'accord_tardif' = 'false'::jsonb as le_dernier_jour_pas_tardif_attendu_t,
       public.rangement_de('remis', false, '2025-12-31 23:30:00+00', 30, '2026-02-10',
                           null, null, null, null, null, null) -> 'suite' = 'null'::jsonb as sans_reponse_attendu_t;
\echo '--- 1 g. dans une session à Kiritimati (UTC+14), `note_le` sort la MÊME chaîne (la fonction pose son fuseau) (attendu : t)'
begin;
set local timezone = 'Pacific/Kiritimati';
select public.rangement_de('remis', false, '2025-12-31 23:30:00+00', 30, '2026-02-10',
                           'refuse', null, null, '2026-01-21 09:14:03.123456+00', null, null)
         -> 'suite' ->> 'note_le' = '2026-01-21T09:14:03.123456+00:00' as meme_chaine_attendu_t;
rollback;


\echo ''
\echo '##### 2. QUI ÉCRIT, QUI LIT #####'
\echo '--- 2 a. un visiteur lit les réponses (attendu : ERROR permission denied for table devis_suites)'
begin;
set local role anon;
select count(*) from public.devis_suites;
rollback;
\echo '--- 2 b. un visiteur demande le rangement d un devis (attendu : ERROR permission denied for function rangement_du_devis)'
begin;
set local role anon;
select public.rangement_du_devis(:D1);
rollback;
\echo '--- 2 c. A envoie `note_le` : la requête ENTIÈRE est refusée (attendu : ERROR permission denied for table devis_suites)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, note_le) values (:D1, :A, 'refuse', '2001-01-01 00:00:00+00');
rollback;
\echo '--- 2 d. A change `devis_id` de sa réponse (attendu : ERROR permission denied for table devis_suites)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
update public.devis_suites set devis_id = :D2 where devis_id = :D1;
rollback;
\echo '--- 2 e. A note « refusé » sur D1 ; B ne la lit pas, ne la change pas, ne la retire pas ; P ne lit rien (attendu : INSERT 0 1, UPDATE 0, DELETE 0, puis 0 | 0 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
set local request.jwt.claim.sub = :B;
update public.devis_suites set suite = 'accepte', accord_le = (now() at time zone 'Europe/Paris')::date, accord_moyen = 'oral'
 where devis_id = :D1;
delete from public.devis_suites where devis_id = :D1;
select (select count(*) from public.devis_suites) as b_lit_attendu_0,
       (select count(*) from public.devis_suites where pro_id = :A) as b_lit_chez_a_attendu_0;
reset role;
select (select suite from public.devis_suites where devis_id = :D1) = 'refuse' as reponse_de_a_intacte_attendu_t;
rollback;
\echo '--- 2 f. P, un particulier, ne lit rien (attendu : 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
set local request.jwt.claim.sub = :P;
select count(*) as p_lit_attendu_0 from public.devis_suites;
rollback;


\echo ''
\echo '##### 3. LE DÉCLENCHEUR #####'
\echo '--- 3 a. A note D1 « accepté », aujourd hui, par écrit : la date de la NOTE est posée par la base (attendu : INSERT 0 1, puis t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select now() as avant \gset
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'message');
select (select note_le between :'avant'::timestamptz and clock_timestamp() from public.devis_suites where devis_id = :D1)
         as note_le_posee_attendu_t,
       (select suite = 'accepte' and accord_moyen = 'message' and accord_le = (now() at time zone 'Europe/Paris')::date
          from public.devis_suites where devis_id = :D1) as accord_range_attendu_t;
rollback;
\echo '--- 3 b. en MODIFICATION aussi, la base repose la date (S41) ; « refusé » VIDE la date et la façon de l accord (BASE-6) (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
select note_le as n1 from public.devis_suites where devis_id = :D1 \gset
update public.devis_suites set suite = 'refuse' where devis_id = :D1;
select (select note_le > :'n1'::timestamptz from public.devis_suites where devis_id = :D1) as note_le_reposee_attendu_t,
       (select accord_le is null and accord_moyen is null from public.devis_suites where devis_id = :D1)
         as accord_vide_attendu_t;
rollback;
\echo '--- 3 c. « refusé » ENVOYÉ avec une date et une façon : la base les vide (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'a_modifier', (now() at time zone 'Europe/Paris')::date, 'oral');
select (select accord_le is null and accord_moyen is null from public.devis_suites where devis_id = :D1) as vide_attendu_t;
rollback;
\echo '--- 3 d. S4 : le superutilisateur envoie un `note_le` de 2001 — la base le remplace (attendu : t)'
begin;
insert into public.devis_suites (devis_id, pro_id, suite, note_le) values (:D1, :A, 'refuse', '2001-01-01 00:00:00+00');
select (select note_le > now() - interval '1 day' from public.devis_suites where devis_id = :D1) as remplacee_attendu_t;
rollback;
\echo '--- 3 e. OP035 non_valide : un brouillon (D6), le devis de A par B (au nom de A, puis au sien), un devis inventé, un particulier — le même refus (attendu : t ×5)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP035', 'non_valide', :'PH_NON_VALIDE') as brouillon_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite) values (%L, %L, %L)', :D6, :A, 'refuse')) t;
select (t.code, t.detail, t.message) = ('OP035', 'non_valide', :'PH_NON_VALIDE') as invente_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite) values (%L, %L, %L)', :INVENTE, :A, 'refuse')) t;
set local request.jwt.claim.sub = :B;
select (t.code, t.detail, t.message) = ('OP035', 'non_valide', :'PH_NON_VALIDE') as b_au_nom_de_a_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite) values (%L, %L, %L)', :D1, :A, 'refuse')) t;
select (t.code, t.detail, t.message) = ('OP035', 'non_valide', :'PH_NON_VALIDE') as b_au_sien_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite) values (%L, %L, %L)', :D1, :B, 'refuse')) t;
set local request.jwt.claim.sub = :P;
select (t.code, t.detail, t.message) = ('OP035', 'non_valide', :'PH_NON_VALIDE') as particulier_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite) values (%L, %L, %L)', :D1, :P, 'refuse')) t;
rollback;
\echo '--- 3 f. OP035 non_range : D4, validé, dont le document n a jamais été rangé (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP035', 'non_range', :'PH_NON_RANGE') as non_range_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite) values (%L, %L, %L)', :D4, :A, 'refuse')) t;
rollback;
\echo '--- 3 g. OP035 avant : la veille du jour du devis, la date du devis dite dans la phrase ; OP035 futur : demain (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message)
         = ('OP035', 'avant', 'Cette date est avant celle du devis (le '
                              || to_char((now() at time zone 'Europe/Paris')::date, 'DD/MM/YYYY')
                              || ') : choisissez une autre date. Rien n’a été enregistré.') as avant_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) '
                                    'values (%L, %L, %L, %L, %L)', :D1, :A, 'accepte',
                                    (now() at time zone 'Europe/Paris')::date - 1, 'message')) t;
select (t.code, t.detail, t.message) = ('OP035', 'futur', :'PH_FUTUR') as futur_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) '
                                    'values (%L, %L, %L, %L, %L)', :D1, :A, 'accepte',
                                    (now() at time zone 'Europe/Paris')::date + 1, 'message')) t;
rollback;
\echo '--- 3 h. les mêmes bornes en MODIFICATION : passer de « refusé » à « accepté » demain (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
select (t.code, t.detail) = ('OP035', 'futur') as futur_en_modification_attendu_t
  from public.essai_57_tente(format('update public.devis_suites set suite = %L, accord_le = %L, accord_moyen = %L where devis_id = %L',
                                    'accepte', (now() at time zone 'Europe/Paris')::date + 1, 'oral', :D1)) t;
rollback;
\echo '--- 3 i. « accepté » sans façon (attendu : ERROR devis_suite_accord_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le) values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date);
rollback;
\echo '--- 3 j. une réponse inconnue (attendu : ERROR devis_suite_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'expire');
rollback;
\echo '--- 3 k. une façon inconnue (attendu : ERROR devis_suite_moyen_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'pigeon');
rollback;
\echo '--- 3 l. une seconde réponse sur le même devis (attendu : ERROR duplicate key)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'a_modifier');
rollback;
\echo '--- 3 m. l éditeur SQL ne fait pas glisser une réponse vers un autre devis : `devis_id` reprend son ancienne valeur (attendu : t)'
begin;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
update public.devis_suites set devis_id = :D2 where devis_id = :D1;
select (select array_agg(devis_id) from public.devis_suites where pro_id = :A) = array[:D1::uuid] as reste_sur_d1_attendu_t;
rollback;
-- LES DEUX DEVIS « DU PASSÉ », posés par le chemin de l'éditeur SQL
-- (`session_replication_role = replica` : les déclencheurs qui figent et
-- les clés étrangères se taisent, les contraintes `check` restent — le
-- précédent des essais 49-instantane et 55, BASE-21) :
--   DV validé le 31/12/2025 à 23 h 30 UTC — le 01/01/2026 à Paris, 30 jours ;
--   DN validé le 10/12/2025 à 10 h UTC, 30 jours : sa validité est finie.
-- Leurs documents sont rangés, leurs fichiers présents.
\echo '--- 3 n. S6 : DV, validé le 31/12/2025 à 23 h 30 UTC (le 01/01/2026 à Paris) — un accord daté du 31/12/2025 est AVANT le devis ; celui du 01/01/2026, non (attendu : t | t)'
begin;
set local session_replication_role = replica;
insert into public.devis (id, pro_id, source, client_id, objet, validite_jours, statut, numero, annee, rang, remis_le, generation)
values (:DV, :A, 'manuelle', :C1, 'Devis du réveillon', 30, 'remis', 'DEV-2026-0901', 2026, 901, '2025-12-31 23:30:00+00', 1);
insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit,
                                document_chemin, document_octets, document_etag, document_range_le)
values (:DV, :A, '{}'::jsonb, md5('essai 57 DV'), 'essai', 5, 6,
        :A || '/' || :DV || '.pdf', 123456, :ETAG, '2026-01-01 08:00:00+00');
set local session_replication_role = origin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail) = ('OP035', 'avant') as veille_de_paris_avant_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) '
                                    'values (%L, %L, %L, %L, %L)', :DV, :A, 'accepte', '2025-12-31', 'message')) t;
select t.code = 'aucune' as jour_de_paris_permis_attendu_t
  from public.essai_57_tente(format('insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) '
                                    'values (%L, %L, %L, %L, %L)', :DV, :A, 'accepte', '2026-01-01', 'message')) t;
rollback;
\echo '--- 3 o. un accord TARDIF (Q3 = A) : DN, dont la validité a fini le 09/01/2026, noté accepté avec un accord du 15/01/2026 — NOTÉ, pas refusé ; la fiche dit « tardif » et « Acceptés » (attendu : INSERT 0 1, puis t | t | t)'
begin;
set local session_replication_role = replica;
insert into public.devis (id, pro_id, source, client_id, objet, validite_jours, statut, numero, annee, rang, remis_le, generation)
values (:DN, :A, 'manuelle', :C1, 'Devis ancien', 30, 'remis', 'DEV-2025-0902', 2025, 902, '2025-12-10 10:00:00+00', 1);
insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit,
                                document_chemin, document_octets, document_etag, document_range_le)
values (:DN, :A, '{}'::jsonb, md5('essai 57 DN'), 'essai', 5, 6,
        :A || '/' || :DN || '.pdf', 123456, :ETAG, '2025-12-10 11:00:00+00');
insert into storage.objects (bucket_id, name, owner, metadata)
values ('devis', :A || '/' || :DN || '.pdf', :A, jsonb_build_object('eTag', :ETAG, 'size', 123456, 'mimetype', 'application/pdf'));
set local session_replication_role = origin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) values (:DN, :A, 'accepte', '2026-01-15', 'message');
select r ->> 'fin_validite' = '2026-01-09' as fin_ecrite_attendu_t,
       r -> 'suite' -> 'accord_tardif' = 'true'::jsonb as tardif_attendu_t,
       r ->> 'zone' = 'accepte' and r ->> 'zone_sans_reponse' = 'sans_suite' as accepte_sinon_sans_suite_attendu_t
  from (select public.rangement_du_devis(:DN) as r) x;
rollback;


\echo ''
\echo '##### 4. L ÉCRITURE TARDIVE (T12) #####'
\echo '--- 4 a. une modification et un retrait qui portent l ANCIEN `note_le` ne touchent rien ; la chaîne rendue par le rangement, à la microseconde, touche et revient égale (attendu : UPDATE 0, DELETE 0, UPDATE 1, puis t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
select public.rangement_du_devis(:D1) -> 'suite' ->> 'note_le' as ancienne \gset
update public.devis_suites set suite = 'a_modifier' where devis_id = :D1;
select public.rangement_du_devis(:D1) -> 'suite' ->> 'note_le' as recente \gset
update public.devis_suites set suite = 'refuse' where devis_id = :D1 and note_le = :'ancienne';
delete from public.devis_suites where devis_id = :D1 and note_le = :'ancienne';
select :'recente' <> :'ancienne' and :'recente'::timestamptz = (select note_le from public.devis_suites where devis_id = :D1)
         as la_chaine_revient_egale_attendu_t;
update public.devis_suites set suite = 'refuse' where devis_id = :D1 and note_le = :'recente';
select (select suite from public.devis_suites where devis_id = :D1) = 'refuse' as la_recente_a_touche_attendu_t;
rollback;
\echo '--- 4 b. l AJOUT tardif n est pas couvert : une note restée en route, arrivée APRÈS un retrait, RECRÉE la réponse — elle se voit, et se retire de nouveau (attendu : DELETE 1, INSERT 0 1, DELETE 1, puis 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
delete from public.devis_suites where devis_id = :D1;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
delete from public.devis_suites where devis_id = :D1;
select count(*) as reponses_attendu_0 from public.devis_suites where devis_id = :D1;
rollback;


\echo ''
\echo '##### 5. LE RANGEMENT D UN DEVIS (la fiche) #####'
\echo '--- 5 a. D1 sans réponse : « en attente », le jour de Paris, celui du devis, la fin à 30 jours, la case sans réponse, aucune suite (attendu : t ×5)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select r ->> 'zone' = 'en_attente' as en_attente_attendu_t,
       r ->> 'jour' = ((now() at time zone 'Europe/Paris')::date)::text as jour_de_paris_attendu_t,
       r ->> 'jour_du_devis' = ((select remis_le from public.devis where id = :D1) at time zone 'Europe/Paris')::date::text
         as jour_du_devis_attendu_t,
       r ->> 'fin_validite' = (((select remis_le from public.devis where id = :D1) at time zone 'Europe/Paris')::date + 30)::text
         as fin_trente_jours_attendu_t,
       r ->> 'zone_sans_reponse' = 'en_attente' and r -> 'suite' = 'null'::jsonb as sans_reponse_attendu_t
  from (select public.rangement_du_devis(:D1) as r) x;
rollback;
\echo '--- 5 b. les autres cases : accepté, refusé, à modifier ; la bande (D4) ; un brouillon (D6) sans fin ; la case sans réponse reste « en attente » (attendu : t ×6)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
insert into public.devis_suites (devis_id, pro_id, suite) values (:D2, :A, 'refuse'), (:D3, :A, 'a_modifier');
select public.rangement_du_devis(:D1) ->> 'zone' = 'accepte' as accepte_attendu_t,
       public.rangement_du_devis(:D2) ->> 'zone' = 'refuse' as refuse_attendu_t,
       public.rangement_du_devis(:D3) ->> 'zone' = 'a_modifier' as a_modifier_attendu_t,
       public.rangement_du_devis(:D4) ->> 'zone' = 'a_ranger' as la_bande_attendu_t,
       public.rangement_du_devis(:D6) ->> 'zone' = 'brouillon' and public.rangement_du_devis(:D6) -> 'fin_validite' = 'null'::jsonb
         as brouillon_sans_fin_attendu_t,
       public.rangement_du_devis(:D1) ->> 'zone_sans_reponse' = 'en_attente' as sans_reponse_en_attente_attendu_t;
rollback;
\echo '--- 5 c. le fichier rangé de D1 a disparu : la bande, et sa réponse « accepté » reste notée (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
reset role;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG, 'size', 777, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :A || '/' || :D1 || '.pdf';
set local role authenticated;
set local request.jwt.claim.sub = :A;
select r ->> 'zone' = 'a_ranger' and r -> 'suite' ->> 'suite' = 'accepte' as bande_et_reponse_attendu_t
  from (select public.rangement_du_devis(:D1) as r) x;
rollback;
\echo '--- 5 d. OP027 : B sur le devis de A, P, un devis inventé (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select (t.code, t.message) = ('OP027', :'PH_OP027') as b_attendu_t
  from public.essai_57_tente(format('select public.rangement_du_devis(%L)', :D1)) t;
set local request.jwt.claim.sub = :P;
select (t.code, t.message) = ('OP027', :'PH_OP027') as p_attendu_t
  from public.essai_57_tente(format('select public.rangement_du_devis(%L)', :D1)) t;
set local request.jwt.claim.sub = :A;
select (t.code, t.message) = ('OP027', :'PH_OP027') as invente_attendu_t
  from public.essai_57_tente(format('select public.rangement_du_devis(%L)', :INVENTE)) t;
rollback;
-- UNE ENVELOPPE SECURITY DEFINER (la méthode du cas 9 de l'essai
-- 49-instantane) : sous elle, la RLS ne joue plus, et la garde
-- `est_mon_entreprise` écrite dans la lecture est la SEULE barrière. La
-- copie sans la garde est DÉRIVÉE de la vraie fonction (`pg_get_functiondef`
-- + `replace` + `\gexec`), jamais recopiée ; le texte remplacé est d'abord
-- trouvé UNE fois. Tout est annulé avec la transaction.
\echo '--- 5 e. dans la vraie fonction, son nom et la garde existent UNE fois chacun (attendu : t | t)'
select (length(f) - length(replace(f, 'public.rangement_du_devis(', ''))) / length('public.rangement_du_devis(') = 1
         as nom_une_fois_attendu_t,
       (length(f) - length(replace(f, 'and public.est_mon_entreprise(d.pro_id)', '')))
         / length('and public.est_mon_entreprise(d.pro_id)') = 1 as garde_une_fois_attendu_t
  from (select pg_get_functiondef('public.rangement_du_devis(uuid)'::regprocedure) f) g;
begin;
create function public.essai_env_rangement(p uuid) returns jsonb
  language sql security definer set search_path = public as $$ select public.rangement_du_devis(p) $$;
grant execute on function public.essai_env_rangement(uuid) to authenticated;
select replace(replace(pg_get_functiondef('public.rangement_du_devis(uuid)'::regprocedure),
                       'public.rangement_du_devis(', 'public.essai_rangement_sans_garde('),
               'and public.est_mon_entreprise(d.pro_id)', 'and true'),
       'create function public.essai_env_sans_garde(p uuid) returns jsonb language sql security definer '
         || 'set search_path = public as $e$ select public.essai_rangement_sans_garde(p) $e$',
       'grant execute on function public.essai_rangement_sans_garde(uuid), public.essai_env_sans_garde(uuid) to authenticated'
\gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
\echo '--- 5 f. sous A, l enveloppe rend EXACTEMENT l appel direct (attendu : t)'
select public.essai_env_rangement(:D1) = public.rangement_du_devis(:D1) as enveloppe_egale_attendu_t;
set local request.jwt.claim.sub = :B;
\echo '--- 5 g. sous B, par l enveloppe, la VRAIE fonction refuse le devis de A : la garde tient sans la RLS (attendu : op027)'
select t.code as vraie_fonction_attendu_op027
  from public.essai_57_tente(format('select public.essai_env_rangement(%L)', :D1)) t;
\echo '--- 5 h. la copie SANS la garde, par l enveloppe : B LIT le rangement du devis de A — c est ce que la garde protège (attendu : t)'
select public.essai_env_sans_garde(:D1) ->> 'zone' = 'en_attente' as b_lit_la_case_de_a_attendu_t;
rollback;


\echo ''
\echo '##### 6. « MES DEVIS » EN CASES #####'
\echo '--- 6 a. A, sans réponse : la bande (D4), le brouillon (D6), puis « en attente » — la fin la plus PROCHE d abord (D5, 10 jours), puis l identifiant ; les MÊMES valeurs d etat qu avant (attendu : t | 6)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select array_agg((l.devis ->> 'id') || ':' || l.etat || ':' || (l.devis -> 'rangement' ->> 'zone') order by l.n)
         = array[:D4 || ':a_ranger:a_ranger', :D6 || ':brouillon:brouillon', :D5 || ':valide:en_attente',
                 :D1 || ':valide:en_attente', :D2 || ':valide:en_attente', :D3 || ':valide:en_attente'] as ordre_attendu_t,
       count(*) as lignes_attendu_6
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
\echo '--- 6 b. la ligne d AVANT, plus DEUX clés : toutes les colonnes du devis, `rangement` et `totaux` (les sept cases, comptées) (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select bool_and((select count(*) from jsonb_object_keys(l.devis - 'rangement' - 'totaux'))
                = (select count(*) from pg_attribute where attrelid = 'public.devis'::regclass and attnum > 0 and not attisdropped))
         as colonnes_entieres_attendu_t,
       bool_and(l.devis ? 'rangement' and l.devis ? 'totaux') as deux_cles_attendu_t,
       bool_and(l.devis -> 'totaux' = '{"a_ranger": 1, "brouillon": 1, "en_attente": 4, "a_modifier": 0, "accepte": 0, "refuse": 0, "sans_suite": 0}'::jsonb)
         as totaux_attendu_t
  from public.mes_devis_en_liste() l;
rollback;
\echo '--- 6 c. avec trois réponses : l ordre des cases — à ranger, brouillon, en attente, à modifier, acceptés, refusés ; dans « acceptés », la note la plus RÉCENTE d abord (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D3, :A, 'a_modifier');
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'message');
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:D2, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'oral');
select array_agg((l.devis ->> 'id') || ':' || (l.devis -> 'rangement' ->> 'zone') order by l.n)
         = array[:D4 || ':a_ranger', :D6 || ':brouillon', :D5 || ':en_attente', :D3 || ':a_modifier',
                 :D2 || ':accepte', :D1 || ':accepte'] as ordre_des_cases_attendu_t,
       bool_and(l.devis -> 'totaux' = '{"a_ranger": 1, "brouillon": 1, "en_attente": 1, "a_modifier": 1, "accepte": 2, "refuse": 0, "sans_suite": 0}'::jsonb)
         as totaux_attendu_t
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
\echo '--- 6 d. pour CHAQUE devis de A, la liste et la fiche rendent le MÊME rangement (S43) (attendu : t | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D2, :A, 'refuse'), (:D3, :A, 'a_modifier');
select bool_and(l.devis -> 'rangement' = public.rangement_du_devis((l.devis ->> 'id')::uuid)) as meme_rangement_attendu_t,
       count(*) filter (where l.devis -> 'rangement' is distinct from public.rangement_du_devis((l.devis ->> 'id')::uuid))
         as differences_attendu_0
  from public.mes_devis_en_liste() l;
rollback;
-- LA LISTE ET LA FICHE À UN INSTANT FIXÉ, 40 JOURS PLUS TARD : copies
-- DÉRIVÉES (`pg_get_functiondef` + `replace` + `\gexec`), où `now()` —
-- écrit exactement UNE fois dans chacune, ce que le cas vérifie d'abord —
-- devient `now() + 40 jours`. Elles REMPLACENT les vraies dans la
-- transaction, et partent avec elle (CONTROLES-2).
\echo '--- 6 e. dans chacune des deux vraies fonctions, `now()` est écrit UNE fois (attendu : t | t)'
select (length(l) - length(replace(l, 'now()', ''))) / length('now()') = 1 as liste_une_fois_attendu_t,
       (length(f) - length(replace(f, 'now()', ''))) / length('now()') = 1 as fiche_une_fois_attendu_t
  from (select pg_get_functiondef('public.mes_devis_en_liste(integer)'::regprocedure) l,
               pg_get_functiondef('public.rangement_du_devis(uuid)'::regprocedure) f) g;
\echo '--- 6 f. 40 jours plus tard : les quatre devis « en attente » sont « sans suite », la fin la plus RÉCENTE d abord ; « à modifier » le reste (aucune version) ; la fiche dit pareil (attendu : t | t | t)'
begin;
select replace(pg_get_functiondef('public.mes_devis_en_liste(integer)'::regprocedure), 'now()', '(now() + interval ''40 days'')'),
       replace(pg_get_functiondef('public.rangement_du_devis(uuid)'::regprocedure), 'now()', '(now() + interval ''40 days'')')
\gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D3, :A, 'a_modifier');
select array_agg((l.devis ->> 'id') || ':' || (l.devis -> 'rangement' ->> 'zone') order by l.n)
         = array[:D4 || ':a_ranger', :D6 || ':brouillon', :D3 || ':a_modifier',
                 :D1 || ':sans_suite', :D2 || ':sans_suite', :D5 || ':sans_suite'] as sans_suite_attendu_t,
       bool_and(l.devis -> 'rangement' = public.rangement_du_devis((l.devis ->> 'id')::uuid)) as fiche_dit_pareil_attendu_t,
       bool_and(l.devis -> 'totaux' = '{"a_ranger": 1, "brouillon": 1, "en_attente": 0, "a_modifier": 1, "accepte": 0, "refuse": 0, "sans_suite": 3}'::jsonb)
         as totaux_attendu_t
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
\echo '--- 6 g. une case COUPÉE : 40 brouillons de plus — 28 cartes de brouillons, leur VRAI nombre (41), et « en attente » toujours là, avec les siens (S18, S20) (attendu : 28 | t | t | 33)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, objet, generation)
select gen_random_uuid(), :A, 'manuelle', 'Brouillon ' || n, 1 from generate_series(1, 40) n;
select count(*) filter (where l.etat = 'brouillon') as cartes_de_brouillons_attendu_28,
       bool_and((l.devis -> 'totaux' ->> 'brouillon')::int = 41) as vrai_nombre_attendu_t,
       count(*) filter (where l.devis -> 'rangement' ->> 'zone' = 'en_attente') = 4 as en_attente_toujours_la_attendu_t,
       count(*) as lignes_attendu_33
  from public.mes_devis_en_liste() l;
rollback;
\echo '--- 6 h. la borne `p_limite` coupe ENCORE après les cases : 3, puis 0 ramené à 1, puis 100 000 ramené à 201 (attendu : t | 1 | 6)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg(l.etat order by l.n) from public.mes_devis_en_liste(3) with ordinality l(devis, etat, n))
         = array['a_ranger', 'brouillon', 'valide'] as trois_attendu_t,
       (select count(*) from public.mes_devis_en_liste(0)) as zero_attendu_1,
       (select count(*) from public.mes_devis_en_liste(100000)) as cent_mille_attendu_6;
rollback;
\echo '--- 6 i. B ne voit que le sien (en attente, sa propre carte des totaux) ; P rien (attendu : t | t | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select array_agg((l.devis ->> 'id') || ':' || l.etat || ':' || (l.devis -> 'rangement' ->> 'zone')) = array[:DB || ':valide:en_attente']
         as b_voit_le_sien_attendu_t,
       bool_and(l.devis -> 'totaux' = '{"a_ranger": 0, "brouillon": 0, "en_attente": 1, "a_modifier": 0, "accepte": 0, "refuse": 0, "sans_suite": 0}'::jsonb)
         as totaux_de_b_attendu_t
  from public.mes_devis_en_liste() l;
set local request.jwt.claim.sub = :P;
select count(*) as p_voit_attendu_0 from public.mes_devis_en_liste();
rollback;


\echo ''
\echo '##### 7. LA CASCADE #####'
\echo '--- 7. A note D1 « refusé », puis supprime D1 (Q2 du 10/12) : sa réponse part avec lui (attendu : INSERT 0 1, DELETE 1, puis 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D1, :A, 'refuse');
delete from public.devis where id = :D1;
reset role;
select count(*) as reponse_de_d1_attendu_0 from public.devis_suites where devis_id = :D1;
rollback;


\echo ''
\echo '##### 8. L EXPORT #####'
\echo '--- 8. l export de A porte `reponses_a_mes_devis`, sa réponse ; celui de B, rien de A (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:D2, :A, 'refuse');
select (e.j -> 'reponses_a_mes_devis' -> 0 ->> 'devis_id') = :D2 and jsonb_array_length(e.j -> 'reponses_a_mes_devis') = 1
         as export_de_a_attendu_t
  from (select public.mes_donnees() as j) e;
set local request.jwt.claim.sub = :B;
select (e.j -> 'reponses_a_mes_devis') = '[]'::jsonb as export_de_b_vide_attendu_t
  from (select public.mes_donnees() as j) e;
rollback;


\echo ''
\echo '##### 9. LE CATALOGUE #####'
\echo '--- 9 a. une seule politique, `for all to authenticated`, par `mes_entreprises()`, des deux côtés (S12) (attendu : 1 | t | t)'
select count(*) as politiques_attendu_1,
       bool_and(roles = array['authenticated']::name[] and cmd = 'ALL') as to_authenticated_attendu_t,
       bool_and(qual like '%mes_entreprises()%' and with_check like '%mes_entreprises()%') as mes_entreprises_attendu_t
  from pg_policies where schemaname = 'public' and tablename = 'devis_suites';
\echo '--- 9 b. aucun droit pour `anon` (S13) ; pour `authenticated` : lire et retirer, créer avec cinq colonnes, changer trois — jamais `note_le`, ni TRUNCATE, REFERENCES, TRIGGER (attendu : t ×6)'
select not (has_table_privilege('anon', 'public.devis_suites', 'select') or has_table_privilege('anon', 'public.devis_suites', 'insert')
            or has_table_privilege('anon', 'public.devis_suites', 'update') or has_table_privilege('anon', 'public.devis_suites', 'delete')
            or has_any_column_privilege('anon', 'public.devis_suites', 'select, insert, update, references')) as anon_rien_attendu_t,
       has_table_privilege('authenticated', 'public.devis_suites', 'select')
         and has_table_privilege('authenticated', 'public.devis_suites', 'delete') as lire_retirer_attendu_t,
       (select array_agg(attname order by attname) from pg_attribute
         where attrelid = 'public.devis_suites'::regclass and attnum > 0 and not attisdropped
           and has_column_privilege('authenticated', 'public.devis_suites', attname, 'insert'))
         = array['accord_le', 'accord_moyen', 'devis_id', 'pro_id', 'suite']::name[] as creer_cinq_attendu_t,
       (select array_agg(attname order by attname) from pg_attribute
         where attrelid = 'public.devis_suites'::regclass and attnum > 0 and not attisdropped
           and has_column_privilege('authenticated', 'public.devis_suites', attname, 'update'))
         = array['accord_le', 'accord_moyen', 'suite']::name[] as changer_trois_attendu_t,
       not has_table_privilege('authenticated', 'public.devis_suites', 'insert')
         and not has_table_privilege('authenticated', 'public.devis_suites', 'update') as pas_de_droit_de_table_attendu_t,
       not (has_table_privilege('authenticated', 'public.devis_suites', 'truncate')
            or has_table_privilege('authenticated', 'public.devis_suites', 'references')
            or has_table_privilege('authenticated', 'public.devis_suites', 'trigger')) as ni_truncate_ni_rien_attendu_t;
\echo '--- 9 c. la clé étrangère : (devis_id, pro_id) vers devis (id, pro_id), en cascade (S14, S15) ; la RLS est active (attendu : t | t | t)'
select (select array_agg(a.attname order by k.ord) from unnest(c.conkey) with ordinality k(n, ord)
          join pg_attribute a on a.attrelid = c.conrelid and a.attnum = k.n) = array['devis_id', 'pro_id']::name[]
         and (select array_agg(a.attname order by k.ord) from unnest(c.confkey) with ordinality k(n, ord)
                join pg_attribute a on a.attrelid = c.confrelid and a.attnum = k.n) = array['id', 'pro_id']::name[]
         and c.confrelid = 'public.devis'::regclass as colonnes_de_la_cle_attendu_t,
       c.confdeltype = 'c' as cascade_attendu_t,
       (select relrowsecurity from pg_class where oid = 'public.devis_suites'::regclass) as rls_attendu_t
  from pg_constraint c where c.conrelid = 'public.devis_suites'::regclass and c.contype = 'f';
\echo '--- 9 d. les trois contraintes, toutes en `_check` (attendu : t)'
select array_agg(conname order by conname) = array['devis_suite_accord_check', 'devis_suite_check', 'devis_suite_moyen_check']::name[]
         as trois_contraintes_attendu_t
  from pg_constraint where conrelid = 'public.devis_suites'::regclass and contype = 'c';
\echo '--- 9 e. les six fonctions de la section : aucune `security definer` ; leurs volatilités ; `search_path` partout, `UTC` pour le rangement ; exécutables par `authenticated`, jamais par `anon` ni PUBLIC (attendu : t ×5)'
with f as (select p.oid, p.proname, p.prosecdef, p.provolatile, p.proconfig
             from pg_proc p where p.pronamespace = 'public'::regnamespace
              and p.proname in ('fin_de_validite', 'borne_de_l_accord', 'zone_de', 'rangement_de', 'rangement_du_devis',
                                'mes_devis_en_liste'))
select count(*) = 6 as six_fonctions_attendu_t,
       bool_and(not prosecdef) as aucune_definer_attendu_t,
       string_agg(proname || ':' || provolatile::text, ', ' order by proname)
         = 'borne_de_l_accord:i, fin_de_validite:i, mes_devis_en_liste:s, rangement_de:i, rangement_du_devis:s, zone_de:i'
         as volatilites_attendu_t,
       bool_and(proconfig @> array['search_path=public']) and bool_and(proconfig @> array['TimeZone=UTC']) filter (where proname = 'rangement_de')
         as reglages_attendu_t,
       bool_and(has_function_privilege('authenticated', oid, 'execute') and not has_function_privilege('anon', oid, 'execute')
                and not exists (select 1 from aclexplode(coalesce((select proacl from pg_proc where oid = f.oid), '{}'::aclitem[])) a
                                 where a.grantee = 0)) as droits_attendu_t
  from f;
\echo '--- 9 f. le déclencheur : avant l insertion et la modification, ligne par ligne ; sa fonction, `security invoker`, appelable par personne (attendu : t | t | t)'
select (select count(*) from pg_trigger t where t.tgrelid = 'public.devis_suites'::regclass and not t.tgisinternal
          and t.tgname = 'trg_tient_la_suite_du_devis'
          and t.tgtype & 2 = 2 and t.tgtype & 1 = 1 and t.tgtype & 4 = 4 and t.tgtype & 16 = 16 and t.tgtype & 8 = 0) = 1
         as avant_insertion_et_modification_attendu_t,
       not (select prosecdef from pg_proc where oid = 'public.tient_la_suite_du_devis()'::regprocedure) as invoker_attendu_t,
       not has_function_privilege('authenticated', 'public.tient_la_suite_du_devis()', 'execute')
         and not has_function_privilege('anon', 'public.tient_la_suite_du_devis()', 'execute') as appelable_par_personne_attendu_t;

\echo '--- 9 g. (correcteur de 2c-5a, banc D8 et D9) les deux contraintes de la réponse, EN ENTIER : un refus ne porte ni date ni façon (BASE-6), et les quatre façons, « autre » comprise (attendu : t | t)'
select conname, pg_get_constraintdef(oid) as definition
  from pg_constraint
 where conrelid = 'public.devis_suites'::regclass and conname in ('devis_suite_accord_check', 'devis_suite_moyen_check')
 order by conname;
select (select pg_get_constraintdef(oid) from pg_constraint
         where conrelid = 'public.devis_suites'::regclass and conname = 'devis_suite_accord_check')
         = 'CHECK ((((suite = ''accepte''::text) AND (accord_le IS NOT NULL) AND (accord_moyen IS NOT NULL)) OR ((suite <> ''accepte''::text) AND (accord_le IS NULL) AND (accord_moyen IS NULL))))'
         as accord_en_entier_attendu_t,
       (select pg_get_constraintdef(oid) from pg_constraint
         where conrelid = 'public.devis_suites'::regclass and conname = 'devis_suite_moyen_check')
         = 'CHECK (((accord_moyen IS NULL) OR (accord_moyen = ANY (ARRAY[''message''::text, ''papier''::text, ''oral''::text, ''autre''::text]))))'
         as quatre_facons_attendu_t;

\echo ''
\echo '##### FIN — 8 refus attendus #####'
