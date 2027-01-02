-- ==========================================================================
--  ESSAIS DE LA SECTION 56 — le document d'un devis validé : l'espace privé
--  `devis`, ses trois règles, « ranger le document », et « Mes devis » triés
--  par la base (lot 2c, étape 2c-3b-3, cahier 2c-3b v2, §5.5)
--
--  À rejouer sur un PostgreSQL NEUF, après local-prelude.sql et schema.sql
--  (deux fois), depuis la racine du dépôt :
--
--    psql -d opus -v ON_ERROR_STOP=0 -v VERBOSITY=verbose -f supabase/essais-section-56.sql
--
--  `npm run essais-sql` le fait tout seul, et juge sa sortie par son oracle
--  (supabase/essais-attendus/essais-section-56.txt).
--
--  Méthode : celle de tous les essais du projet. Chaque cas est dans son
--  propre `begin … rollback`, SAUF le décor (les validations, l'envoi des
--  documents) et le rangement de D1 (cas 5 d) : les cas suivants ont besoin
--  d'un document rangé. Le rôle et l'identité se posent par `set local`,
--  chacun dans son propre ordre, JAMAIS dans un bloc `do`. Chaque titre qui
--  refuse annonce « (attendu : ERROR … ) », et `npm run essais-sql`
--  revérifie chaque annonce ; le code ET la phrase de chaque refus d'OPUS
--  sont jugés EN SQL (`:LAST_ERROR_SQLSTATE`, `:LAST_ERROR_MESSAGE`, ou
--  `essai_56_tente`, une fonction de CET essai qui ATTRAPE une erreur et rend
--  son code et sa phrase). L'essai écrit lui-même, à la fin, son compte de
--  refus : le compte vu doit l'égaler.
--
--  LE STOCKAGE N'A PAS D'API ICI : le prélude imite la table
--  `storage.objects` (ses colonnes, son index, `storage.foldername`, les
--  droits), pas storage-api. L'ENVOI d'un fichier est donc la ligne que
--  storage-api insère SOUS LE RÔLE de l'appelant (c'est là que les règles
--  mordent) ; ses MÉTADONNÉES (type, taille, eTag), que storage-api écrit
--  ENSUITE sous son propre rôle, sont posées ici par le superutilisateur.
--  Les bornes de l'espace (type, taille) sont appliquées par storage-api :
--  ici, seules leurs VALEURS sont lues (cas 1 et 1 bis) ; c'est la relecture de
--  `ranger_le_document` qui est éprouvée (cas 5 c).
--
--  AUCUN ORACLE NE PORTE UN NUMÉRO NI UNE ANNÉE (la règle de l'essai 55) :
--  les comparaisons se font dans la session, et l'oracle ne voit qu'un
--  booléen.
--
--  CE QUE CE FICHIER PROUVE, ET POURQUOI CHAQUE CAS EST LÀ
--  -------------------------------------------------------
--    0   la donnée EXISTE : A a trois devis validés (D1, D3, D4) et un
--        brouillon (D2), B un devis validé (DB) ; leurs blocs ; le document
--        de D1 et celui de DB sont dans l'espace, celui de D3 et de D4 non ;
--    1   l'espace : privé, 10 485 760 octets, PDF seul ; et s'il existait
--        déjà, public, sans borne ni type, rejouer schema.sql le remet
--        ainsi (1 bis, le banc de 2c-3b-3) ;
--    2   L'ENVOI : le bon nom passe ; un brouillon, un devis inventé, un
--        sous-dossier, une extension en majuscules, le dossier d'un autre, B
--        dans le dossier de A, un particulier, un visiteur — refusés ; un
--        second envoi ORDINAIRE du même nom, et la sonde « upsert » d'un nom
--        qui existe — refusés (une adresse d'envoi SIGNÉE, créée avec
--        `x-upsert` avant le premier envoi, remplace, elle : c'est
--        storage-api, hors de portée ici — relecture STO-2 de 2c-3b-3) ;
--    3   LA LECTURE : A lit SES documents, B les siens, P et un visiteur rien
--        (sans erreur) ;
--    4   RIEN NE SE DÉPLACE NI NE SE REMPLACE ; B ne retire pas le document
--        de A ; un document de `documents` ne glisse pas vers `devis`, et ne
--        se retire pas (D5 tient pour les autres espaces). ATTENTION, la
--        relecture CTL-1 de 2c-3b-3 l'a MESURÉ : un `delete … where` qui lit
--        des colonnes applique AUSSI la règle de LECTURE ; en nommant le
--        document de A (4 d, 4 e), B et P sont refusés par elle, quelle que
--        soit la règle de suppression. C'est 4 d bis (B, SANS `where`) et
--        4 e bis (P, SANS `where`) qui éprouvent la règle de SUPPRESSION et
--        son dossier ;
--    5   RANGER : OP034 pour un brouillon ; OP034 pour un fichier absent, et
--        pour chaque métadonnée hors de forme (type, taille, eTag) — jamais
--        une erreur de conversion ni 23514 ; le bon : les quatre colonnes du
--        document, et RIEN d'autre du bloc ; une seconde fois : `deja`, rien
--        de récrit ; un autre fichier sous le même nom : récrit, même de la
--        même taille (5 f bis : seul l'eTag le distingue) ; l'export ;
--        OP027 d'abord (B sur un brouillon de A : OP027, pas OP034), pour un
--        devis inventé, pour un particulier ; un visiteur : 42501 ;
--    6   « MES DEVIS » : trois états dans l'ordre (à ranger, brouillons,
--        validés ; le plus récent d'abord, puis l'identifiant — 6 a bis),
--        la ligne ENTIÈRE du devis, « à ranger » quand le fichier a disparu
--        de `devis`, même si un fichier du même nom est dans un autre espace
--        (6 c bis), et quand le fichier sous le nom rangé n'est plus CELUI
--        qui a été rangé — un autre eTag et la même taille (6 c ter), ou le
--        même eTag et une autre taille (6 c quater) ; la borne
--        (201 au plus, 1 au moins ; depuis 2c-5a, la case COUPÉE à 28 —
--        section 57.6 —, donc la borne de 201 ne mord plus), B ne voit que
--        les siens, P rien, un visiteur 42501 ;
--    7   LA SUPPRESSION (Q2, le 10/12/2026) : A retire le document de D1
--        puis D1 en entier ; le bloc part, le compteur reste ;
--    8   des copies DÉRIVÉES de la vraie fonction (`pg_get_functiondef` +
--        `replace` + `\gexec`, jamais recopiées) : sans la garde
--        `est_mon_entreprise`, B lit le chemin du document de A ;
--    9   le catalogue : exactement trois règles nomment `devis` (envoi,
--        lecture, suppression), `to authenticated`, par `mes_entreprises()` ;
--        aucune UPDATE ni ALL ; leur texte EXACT (9 a bis) ; 13 règles sur
--        `storage.objects` ; les deux
--        fonctions (definer ou invoker, volatilité, réglage, droits,
--        `collate "C"`) ;
--    10  la non-régression des autres espaces ;
--    11  A supprime son compte : ses devis et leurs blocs partent, le
--        FICHIER reste — le ménage est à la fonction Edge `compte`.
--
--  Les SIRET sont FICTIFS (000056002 et 000056010, clés de Luhn justes,
--  absents de tous les essais) ; les comptes sont préfixés a5600000.
-- ==========================================================================

\set QUIET on
\pset pager off

-- LA PAIRE (composition, gabarit) QUE LA BASE ACCEPTE SE LIT, elle ne s'écrit
-- pas (2c-5c, E0a) : une version de la page qui monte change
-- `rendus_acceptes()` seul, et cet essai continue d'éprouver ce qu'il
-- éprouve. `:RENDU` : les deux nombres, séparés par une virgule ; psql ne
-- remplace rien à l'intérieur d'une chaîne : dans un `format('…')`, c'est
-- `%s` et `:'RENDU'`.
select (r ->> 'composition') || ', ' || (r ->> 'gabarit') as "RENDU"
  from jsonb_array_elements(public.rendus_acceptes()) r limit 1 \gset

\set A       '''a5600000-0000-4000-8000-00000000000a'''
\set B       '''a5600000-0000-4000-8000-00000000000b'''
\set P       '''a5600000-0000-4000-8000-00000000000e'''
\set C1      '''c5600000-0000-4000-8000-0000000000c1'''
\set CB      '''c5600000-0000-4000-8000-0000000000cb'''
\set D1      '''d5600000-0000-4000-8000-0000000000d1'''
\set D2      '''d5600000-0000-4000-8000-0000000000d2'''
\set D3      '''d5600000-0000-4000-8000-0000000000d3'''
\set D4      '''d5600000-0000-4000-8000-0000000000d4'''
\set DB      '''d5600000-0000-4000-8000-0000000000db'''
\set INVENTE '''d5600000-0000-4000-8000-0000000000ff'''
\set CH1     '''a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d1.pdf'''
\set CH2     '''a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d2.pdf'''
\set CH3     '''a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d3.pdf'''
\set CHB     '''a5600000-0000-4000-8000-00000000000b/d5600000-0000-4000-8000-0000000000db.pdf'''
\set ETAG    '''"0123456789abcdef0123456789abcdef"'''
\set ETAG2   '''"fedcba9876543210fedcba9876543210"'''

-- Les phrases des refus, écrites UNE fois : la base doit les rendre au
-- caractère près (les mêmes que `REFUS_VALIDATION`, src/lib/erreurs.js).
\set PH_OP027     'Ce devis n’existe pas, ou il n’est pas le vôtre.'
\set PH_OP034_NV  'Ce devis n’est pas validé : il n’a pas encore de document à ranger.'
\set PH_OP034_DOC 'Le document de ce devis n’est pas arrivé, ou il n’a pas le type d’un PDF : rangez-le de nouveau. Votre devis, lui, reste validé.'

-- --------------------------------------------------------------------------
--  LE MÉNAGE DE TÊTE — le fichier se rejoue (en local seulement). Le
--  stockage n'a pas de clé vers les comptes : ses objets se retirent à part.
-- --------------------------------------------------------------------------
delete from auth.users where id::text like 'a5600000-0000-4000-8000-%';
delete from storage.objects where name like 'a5600000-0000-4000-8000-%';
drop function if exists public.essai_56_tente(text);

insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00005600210008', 'ESSAIS 56 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005601010001', 'ESSAIS 56 B', false, '5499', true, null,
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
 (:A, 'a-56@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005600210008', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 (:B, 'b-56@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005601010001', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 (:P, 'p-56@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Essais', 'ville', 'Lambesc (13)'));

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
 ('4a560000-0000-4000-8000-000000000001', :A, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc',
  'France métropolitaine', 'a5600000-0000-4000-8000-00000000000a/attestation.pdf', '2999-12-31'),
 ('4b560000-0000-4000-8000-000000000001', :B, 'decennale', 'Assureur de B', '3 rue de l’Essai, 13100 Aix',
  'France métropolitaine', 'a5600000-0000-4000-8000-00000000000b/attestation.pdf', '2999-12-31');
insert into storage.objects (bucket_id, name, metadata) values
 ('documents', 'a5600000-0000-4000-8000-00000000000a/attestation.pdf', '{"size": 1234, "mimetype": "application/pdf"}'),
 ('documents', 'a5600000-0000-4000-8000-00000000000b/attestation.pdf', '{"size": 4321, "mimetype": "application/pdf"}');

-- La fonction de CET essai qui ATTRAPE une erreur et rend son code et sa
-- phrase (`security invoker` : l'ordre s'exécute sous le rôle de l'appelant).
create function public.essai_56_tente(p_sql text)
returns table (code text, message text)
language plpgsql
as $f$
begin
  execute p_sql;
  code := 'aucune'; message := '';
  return next;
exception when others then
  get stacked diagnostics code = returned_sqlstate, message = message_text;
  return next;
end;
$f$;
grant execute on function public.essai_56_tente(text) to authenticated;
commit;

-- QUATRE BROUILLONS DE A ET UN DE B, PAR LE CHEMIN D'UN CLIENT, chacun
-- complet (la liste « Pour le remettre » vide) : le décor de l'essai 55.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
  delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
select x, :A, 'manuelle', :C1, 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc',
       'Dans les 30 jours suivant la signature', 30, 'consommateur', :C1, 0, false, array['aucun'], 1
  from unnest(array[:D1, :D2, :D3, :D4]::uuid[]) x;
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation)
select ('f5600000-0000-4000-8000-0000000000' || right(x::text, 2))::uuid, x, 1000, 'poste', 'Ligne d’essai',
       1000, 'forfait', 100000, 0, false, 2
  from unnest(array[:D1, :D2, :D3, :D4]::uuid[]) x;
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
values ('f5600000-0000-4000-8000-0000000000db', :DB, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2);
commit;

-- A VALIDE D1, D3 ET D4 (une transaction : la même date, l'ordre de la
-- liste se départage par l'identifiant) ; B VALIDE DB. D2 reste brouillon.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.apercu_du_devis(:D1) ->> 'empreinte' as e1,
       public.apercu_du_devis(:D3) ->> 'empreinte' as e3,
       public.apercu_du_devis(:D4) ->> 'empreinte' as e4 \gset
select public.valider_devis(:D1, :'e1', :RENDU) is not null as v1,
       public.valider_devis(:D3, :'e3', :RENDU) is not null as v3,
       public.valider_devis(:D4, :'e4', :RENDU) is not null as v4 \gset
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select public.apercu_du_devis(:DB) ->> 'empreinte' as eb \gset
select public.valider_devis(:DB, :'eb', :RENDU) is not null as vb \gset
commit;

-- A ENVOIE LE DOCUMENT DE D1, B CELUI DE DB — la ligne, sous leur rôle ;
-- puis les métadonnées, posées comme storage-api les pose ensuite.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CH1, :A);
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CHB, :B);
commit;
update storage.objects
   set metadata = jsonb_build_object('eTag', :ETAG, 'size', 123456, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name in (:CH1, :CHB);

\set QUIET off
\echo ''
\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'
\echo '--- 0 a. A : trois devis validés et un brouillon ; B : un devis validé ; quatre blocs sans document (attendu : 3 | 1 | 1 | 4 | 0)'
select (select count(*) from public.devis where pro_id = :A and statut = 'remis') as valides_a_attendu_3,
       (select count(*) from public.devis where pro_id = :A and statut = 'brouillon') as brouillons_a_attendu_1,
       (select count(*) from public.devis where pro_id = :B and statut = 'remis') as valides_b_attendu_1,
       (select count(*) from public.devis_figes where pro_id in (:A, :B)) as blocs_attendu_4,
       (select count(*) from public.devis_figes where pro_id in (:A, :B) and document_chemin is not null) as ranges_attendu_0;
\echo '--- 0 b. les documents de D1 et de DB sont dans l espace, avec leurs métadonnées ; ni D2, ni D3, ni D4 (attendu : 2 | 2 | t)'
select (select count(*) from storage.objects where bucket_id = 'devis' and name like 'a5600000-0000-4000-8000-%') as documents_attendu_2,
       (select count(*) from storage.objects where bucket_id = 'devis' and metadata ->> 'eTag' = :ETAG) as metadonnees_attendu_2,
       not exists (select 1 from storage.objects
                    where bucket_id = 'devis'
                      and name in (:CH2, :CH3, 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.pdf'))
         as ni_d2_ni_d3_ni_d4_attendu_t;


\echo ''
\echo '##### 1. L ESPACE `devis` #####'
\echo '--- 1. privé, 10 485 760 octets, PDF seul (attendu : f | 10485760 | t)'
select public as public_attendu_f,
       file_size_limit as taille_attendu_10485760,
       allowed_mime_types = array['application/pdf'] as pdf_seul_attendu_t
  from storage.buckets where id = 'devis';

\echo '--- 1 bis. l espace existait DÉJÀ, public, sans borne ni type (créé à la main avant la migration) : rejouer schema.sql le remet privé, borné, PDF seul (attendu : f | 10485760 | t)'
-- Le banc de 2c-3b-3 (B8c) : sans l'`update` qui suit l'`insert … on
-- conflict do nothing` (56.1), un espace déjà là gardait ce qu'il avait —
-- et rien ne le voyait, la base de l'essai étant neuve. `\ir schema.sql`,
-- jamais une COPIE de 56.1 (la règle de l'essai 55, cas 20) ; ses sorties
-- sont masquées, une erreur s'afficherait quand même.
begin;
update storage.buckets set public = true, file_size_limit = null, allowed_mime_types = null where id = 'devis';
set local client_min_messages = warning;
\o /dev/null
\ir schema.sql
\o
select public as public_attendu_f,
       file_size_limit as taille_attendu_10485760,
       allowed_mime_types = array['application/pdf'] as pdf_seul_attendu_t
  from storage.buckets where id = 'devis';
rollback;

\echo ''
\echo '##### 2. QUI ENVOIE UN DOCUMENT #####'
\echo '--- 2 a. A envoie le document de D4, validé, au bon nom, avec returning comme storage-api (attendu : INSERT 0 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.pdf', :A)
returning bucket_id, name;
rollback;
\echo '--- 2 b. A envoie le document de D2, un BROUILLON (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CH2, :A);
rollback;
\echo '--- 2 c. A, dans son dossier, le nom d un devis inventé (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000ff.pdf', :A);
rollback;
\echo '--- 2 d. A, dans son dossier, un sous-dossier (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000a/x/d5600000-0000-4000-8000-0000000000d4.pdf', :A);
rollback;
\echo '--- 2 e. A, le document de D4 en « .PDF » (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.PDF', :A);
rollback;
\echo '--- 2 f. A envoie, dans le dossier de B, le nom de SON devis validé D4 (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000b/d5600000-0000-4000-8000-0000000000d4.pdf', :A);
rollback;
\echo '--- 2 g. B envoie le document de D4, dans le dossier de A (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.pdf', :B);
rollback;
\echo '--- 2 h. P, particulier, envoie dans SON dossier (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
insert into storage.objects (bucket_id, name, owner)
values ('devis', 'a5600000-0000-4000-8000-00000000000e/d5600000-0000-4000-8000-0000000000d4.pdf', :P);
rollback;
\echo '--- 2 i. un visiteur envoie le document de D4 (attendu : ERROR row-level security)'
begin;
set local role anon;
insert into storage.objects (bucket_id, name)
values ('devis', 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.pdf');
rollback;
\echo '--- 2 j. A envoie de nouveau le document de D1, déjà là : un second envoi ORDINAIRE ne remplace pas (attendu : ERROR duplicate key)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CH1, :A);
rollback;
\echo '--- 2 k. A remplace le document de D1 par la sonde « upsert » de storage-api (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CH1, :A)
on conflict (bucket_id, name) do update set owner = excluded.owner
returning bucket_id, name;
rollback;


\echo ''
\echo '##### 3. QUI LIT LES DOCUMENTS #####'
\echo '--- 3 a. A lit le document de D1, et pas celui de B (attendu : 1 | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select count(*) filter (where name = :CH1) as a_lit_le_sien_attendu_1,
       count(*) filter (where name = :CHB) as a_lit_celui_de_b_attendu_0
  from storage.objects where bucket_id = 'devis';
rollback;
\echo '--- 3 b. B lit le sien, et pas celui de A (attendu : 1 | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select count(*) filter (where name = :CHB) as b_lit_le_sien_attendu_1,
       count(*) filter (where name = :CH1) as b_lit_celui_de_a_attendu_0
  from storage.objects where bucket_id = 'devis';
rollback;
\echo '--- 3 c. P ne lit aucun document (attendu : 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
select count(*) as p_lit_attendu_0 from storage.objects where bucket_id = 'devis';
rollback;
\echo '--- 3 d. un visiteur ne lit aucun document, et SURTOUT sans erreur (attendu : 0)'
begin;
set local role anon;
select count(*) as visiteur_lit_attendu_0 from storage.objects where bucket_id = 'devis';
rollback;


\echo ''
\echo '##### 4. RIEN NE SE DÉPLACE NI NE SE REMPLACE ; CHACUN SON DOSSIER #####'
\echo '--- 4 a. A déplace le document de D1 vers un espace public (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update storage.objects set bucket_id = 'publications' where bucket_id = 'devis' and name = :CH1;
rollback;
\echo '--- 4 b. A renomme le document de D1 en celui de D4 (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update storage.objects set name = 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.pdf'
 where bucket_id = 'devis' and name = :CH1;
rollback;
\echo '--- 4 c. A change les métadonnées du document de D1 (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG2) where bucket_id = 'devis' and name = :CH1;
rollback;
-- 4 d et 4 e NOMMENT le document : leur `where` lit des colonnes, et
-- PostgreSQL applique alors AUSSI la règle de LECTURE — B et P ne « voient »
-- pas le document de A, donc rien n'est retiré, QUELLE QUE SOIT la règle de
-- suppression. La relecture CTL-1 de 2c-3b-3 l'a mesuré : cette règle
-- élargie (`… or auth.uid() is not null`), les 48 essais restaient verts.
-- 4 d bis et 4 e bis retirent SANS `where` : seule la règle de suppression
-- juge, et c'est son DOSSIER qui doit refuser.
\echo '--- 4 d. B retire le document de A, en le nommant (la règle de LECTURE refuse) (attendu : DELETE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
delete from storage.objects where bucket_id = 'devis' and name = :CH1;
rollback;
\echo '--- 4 e. P retire le document de A (attendu : DELETE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
delete from storage.objects where bucket_id = 'devis';
rollback;
\echo '--- 4 d bis. B retire TOUT ce qu il peut, SANS where : seule la règle de SUPPRESSION juge — son propre document seulement (attendu : DELETE 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
delete from storage.objects;
reset role;
\echo '--- 4 d ter. dans la même transaction : le document de A est toujours là, celui de B est parti (attendu : 1 | 0)'
select count(*) filter (where name = :CH1) as document_de_a_reste_attendu_1,
       count(*) filter (where name = :CHB) as document_de_b_parti_attendu_0
  from storage.objects where bucket_id = 'devis';
rollback;
\echo '--- 4 e bis. P retire TOUT ce qu il peut, SANS where : rien (attendu : DELETE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
delete from storage.objects;
rollback;
\echo '--- 4 f. un visiteur retire les documents (attendu : DELETE 0)'
begin;
set local role anon;
delete from storage.objects where bucket_id = 'devis';
rollback;
\echo '--- 4 g. A déplace son attestation (`documents`) VERS `devis`, au nom de D4 (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update storage.objects
   set bucket_id = 'devis', name = 'a5600000-0000-4000-8000-00000000000a/d5600000-0000-4000-8000-0000000000d4.pdf'
 where bucket_id = 'documents';
rollback;
\echo '--- 4 h. A retire son attestation : D5 tient pour `documents` (attendu : DELETE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from storage.objects where bucket_id = 'documents';
rollback;
\echo '--- 4 i. après tout cela, les deux documents sont là, avec leurs métadonnées (attendu : 2)'
select count(*) as documents_intacts_attendu_2
  from storage.objects where bucket_id = 'devis' and name in (:CH1, :CHB) and metadata ->> 'eTag' = :ETAG;


\echo ''
\echo '##### 5. RANGER LE DOCUMENT #####'
\echo '--- 5 a. A range D2, un BROUILLON (attendu : ERROR OP034)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.ranger_le_document(:D2) is not null as rendu;
rollback;
\echo '--- 5 a bis. le code et la phrase « pas validé » (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP034' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP034_NV' as phrase_attendu_t;
\echo '--- 5 b. A range D3, validé, dont le document n est pas arrivé (attendu : ERROR OP034)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.ranger_le_document(:D3) is not null as rendu;
rollback;
\echo '--- 5 b bis. le code, la phrase « pas arrivé », et le bloc de D3 n a pas bougé (attendu : t | t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP034' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP034_DOC' as phrase_attendu_t,
       (select document_chemin is null from public.devis_figes where devis_id = :D3) as bloc_intact_attendu_t;

-- 5 c : chaque métadonnée hors de forme, posée par le superutilisateur sur
-- le document de D3 (comme storage-api l'écrirait), puis A range. Jamais une
-- erreur de conversion (22P02), jamais 23514 : OP034 et sa phrase, et le
-- bloc de D3 sans document.
\echo '--- 5 c. un type annoncé autre que PDF (attendu : op034 | t | t)'
begin;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('devis', :CH3, :A, jsonb_build_object('eTag', :ETAG, 'size', 1234, 'mimetype', 'image/png'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code as code_attendu_op034, t.message = :'PH_OP034_DOC' as phrase_attendu_t,
       (select document_chemin is null from public.devis_figes where devis_id = :D3) as bloc_intact_attendu_t
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t;
rollback;
\echo '--- 5 c bis. une taille de 0 octet (attendu : op034 | t)'
begin;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('devis', :CH3, :A, jsonb_build_object('eTag', :ETAG, 'size', 0, 'mimetype', 'application/pdf'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code as code_attendu_op034, t.message = :'PH_OP034_DOC' as phrase_attendu_t
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t;
rollback;
\echo '--- 5 c ter. une taille de 10 485 761 octets, un de trop (attendu : op034 | t)'
begin;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('devis', :CH3, :A, jsonb_build_object('eTag', :ETAG, 'size', 10485761, 'mimetype', 'application/pdf'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code as code_attendu_op034, t.message = :'PH_OP034_DOC' as phrase_attendu_t
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t;
rollback;
\echo '--- 5 c quater. une taille qui n est pas un nombre, et une taille démesurée : jamais 22P02 ni 22003 (attendu : op034 | op034)'
begin;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('devis', :CH3, :A, jsonb_build_object('eTag', :ETAG, 'size', '12x', 'mimetype', 'application/pdf'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select t.code from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t) as lettres_attendu_op034;
reset role;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG, 'size', 99999999999999999999, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :CH3;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select t.code from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t) as demesuree_attendu_op034;
rollback;
\echo '--- 5 c quinquies. un eTag absent, puis d une autre forme : jamais 23514 (attendu : op034 | op034)'
begin;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('devis', :CH3, :A, jsonb_build_object('size', 1234, 'mimetype', 'application/pdf'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select t.code from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t) as sans_etag_attendu_op034;
reset role;
update storage.objects set metadata = jsonb_build_object('eTag', 'a b', 'size', 1234, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :CH3;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select t.code from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t) as etag_mal_forme_attendu_op034;
rollback;
\echo '--- 5 c sexies. aucune métadonnée du tout (attendu : op034 | t)'
begin;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CH3, :A);
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code as code_attendu_op034, t.message = :'PH_OP034_DOC' as phrase_attendu_t
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t;
rollback;
\echo '--- 5 c septies. un document du bon nom, mais dans un AUTRE espace (`documents`) (attendu : op034)'
begin;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('documents', :CH3, :A, jsonb_build_object('eTag', :ETAG, 'size', 1234, 'mimetype', 'application/pdf'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select t.code from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D3)) t) as autre_espace_attendu_op034;
rollback;

\echo '--- 5 d. A range D1 (committé) : le chemin, la taille, pas « déjà » ; les quatre colonnes du document, et RIEN d autre du bloc (attendu : t | t | t | t | t | t | t | t)'
begin;
\set QUIET on
select md5(f.instantane::text || f.empreinte || f.statut_document || f.composition || f.gabarit || f.pro_id) as bloc_avant
  from public.devis_figes f where f.devis_id = :D1 \gset
select generation as gen_d1_avant from public.devis where id = :D1 \gset
\set QUIET off
set local role authenticated;
set local request.jwt.claim.sub = :A;
-- L'appel, puis la lecture, en DEUX ordres : dans un seul `select`, le
-- bloc serait lu dans l'instantané d'AVANT l'appel.
\set QUIET on
select public.ranger_le_document(:D1)::text as r1 \gset
\set QUIET off
select (:'r1')::jsonb ->> 'chemin' = :CH1 as chemin_attendu_t,
       (:'r1')::jsonb -> 'octets' = '123456'::jsonb as octets_attendu_t,
       (:'r1')::jsonb -> 'deja' = 'false'::jsonb as pas_deja_attendu_t,
       f.document_chemin = :CH1 as colonne_chemin_attendu_t,
       f.document_octets = 123456 and f.document_etag = :ETAG as taille_et_etag_attendu_t,
       f.document_range_le = now() as range_maintenant_attendu_t,
       md5(f.instantane::text || f.empreinte || f.statut_document || f.composition || f.gabarit || f.pro_id) = :'bloc_avant' as reste_du_bloc_attendu_t,
       (select generation from public.devis where id = :D1) = :gen_d1_avant as devis_pas_recrit_attendu_t
  from public.devis_figes f where f.devis_id = :D1;
commit;
\set QUIET on
select document_range_le::text as range_d1 from public.devis_figes where devis_id = :D1 \gset
\set QUIET off
\echo '--- 5 e. une seconde fois, le même fichier : « déjà », la même réponse, rien de récrit (attendu : t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (r -> 'deja') = 'true'::jsonb as deja_attendu_t,
       (r ->> 'chemin') = :CH1 as meme_chemin_attendu_t,
       (r -> 'octets') = '123456'::jsonb as memes_octets_attendu_t,
       (select document_range_le::text from public.devis_figes where devis_id = :D1) = :'range_d1' as date_inchangee_attendu_t
  from (select public.ranger_le_document(:D1) as r) x;
rollback;
\echo '--- 5 f. un AUTRE fichier sous le même nom (retiré, puis envoyé de nouveau) : récrit, pas « déjà » (attendu : t | t | t | t)'
begin;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG2, 'size', 234567, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :CH1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.ranger_le_document(:D1)::text as r1f \gset
\set QUIET off
select (:'r1f')::jsonb -> 'deja' = 'false'::jsonb as pas_deja_attendu_t,
       f.document_etag = :ETAG2 as nouvel_etag_attendu_t,
       f.document_octets = 234567 as nouvelle_taille_attendu_t,
       f.document_range_le = now() and f.document_range_le::text <> :'range_d1' as nouvelle_date_attendu_t
  from public.devis_figes f where f.devis_id = :D1;
rollback;
\echo '--- 5 f bis. un autre fichier de la MÊME taille sous le même nom : récrit, pas « déjà » — seul l eTag le distingue (attendu : t | t | t)'
-- Le banc de 2c-3b-3 (B4b) : le cas 5 f change la taille ET l'eTag ; sans
-- la comparaison de l'eTag dans `deja`, il restait vert, et un document
-- remplacé par un autre de la même taille n'était jamais rangé de nouveau.
begin;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG2, 'size', 123456, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :CH1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.ranger_le_document(:D1)::text as r1g \gset
\set QUIET off
select (:'r1g')::jsonb -> 'deja' = 'false'::jsonb as pas_deja_attendu_t,
       f.document_etag = :ETAG2 as nouvel_etag_attendu_t,
       f.document_octets = 123456 as meme_taille_attendu_t
  from public.devis_figes f where f.devis_id = :D1;
rollback;
\echo '--- 5 g. l export de A porte le document rangé de D1 (le bloc est déjà dans `mes_devis_valides`) (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
with e as (select public.mes_donnees() as j)
select exists (select 1 from jsonb_array_elements(e.j -> 'mes_devis_valides') b
                where b ->> 'devis_id' = :D1 and b ->> 'document_chemin' = :CH1) as document_exporte_attendu_t,
       not exists (select 1 from jsonb_array_elements(e.j -> 'mes_devis_valides') b
                    where b ->> 'devis_id' = :DB) as rien_de_b_attendu_t
  from e;
rollback;
\echo '--- 5 h. B range D2, un BROUILLON de A : OP027 d abord, jamais OP034 (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.ranger_le_document(:D2) is not null as rendu;
rollback;
\echo '--- 5 h bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP027' as phrase_attendu_t;
\echo '--- 5 i. B sur D1 de A, rangé ; B sur un devis inventé ; P sur D1 : la même phrase, et rien de lu (attendu : op027 | t | op027 | t | op027 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select a.code as b_sur_d1_attendu_op027, a.message = :'PH_OP027' as phrase_d1_attendu_t,
       i.code as b_invente_attendu_op027, i.message = :'PH_OP027' as phrase_invente_attendu_t
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D1)) a,
       public.essai_56_tente(format('select public.ranger_le_document(%L)', :INVENTE)) i;
set local request.jwt.claim.sub = :P;
select t.code as p_sur_d1_attendu_op027, t.message = :'PH_OP027' as phrase_p_attendu_t
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D1)) t;
rollback;
\echo '--- 5 j. B range SON devis DB : rangé, pas « déjà » (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select (r -> 'deja') = 'false'::jsonb as pas_deja_attendu_t,
       (r ->> 'chemin') = :CHB as chemin_de_b_attendu_t
  from (select public.ranger_le_document(:DB) as r) x;
rollback;
\echo '--- 5 k. un visiteur range D1 (attendu : ERROR permission denied for function ranger_le_document)'
begin;
set local role anon;
select public.ranger_le_document(:D1) is not null as rendu;
rollback;


\echo ''
\echo '##### 6. « MES DEVIS », TRIÉS PAR LA BASE #####'
\echo '--- 6 a. A : à ranger d abord (D3, D4 : la même date, l identifiant), puis le brouillon (D2), puis le validé rangé (D1) (attendu : t | 4)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select array_agg((l.devis ->> 'id') || ':' || l.etat order by l.n)
         = array[:D3 || ':a_ranger', :D4 || ':a_ranger', :D2 || ':brouillon', :D1 || ':valide'] as ordre_attendu_t,
       count(*) as lignes_attendu_4
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
\echo '--- 6 a bis. dans un groupe, le plus RÉCENT d abord : deux brouillons de plus, écrits l un après l autre — le second, à l identifiant plus GRAND, passe devant le premier, puis D2 (attendu : t)'
-- Le banc de 2c-3b-3 (B15) : D1, D3 et D4 sont validés dans la même
-- transaction (la même date), et D2 est seul de son groupe ; l'ordre « le
-- plus récent d'abord » n'était éprouvé nulle part — trié à l'envers, ou par
-- l'identifiant seul, la liste restait verte. Deux ordres séparés : deux
-- `clock_timestamp()` différents.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, objet, generation)
values ('d5600000-0000-4000-8000-0000000000e1', :A, 'manuelle', 'Brouillon ancien', 1);
insert into public.devis (id, pro_id, source, objet, generation)
values ('d5600000-0000-4000-8000-0000000000e2', :A, 'manuelle', 'Brouillon récent', 1);
select array_agg((l.devis ->> 'id') || ':' || l.etat order by l.n)
         = array[:D3 || ':a_ranger', :D4 || ':a_ranger',
                 'd5600000-0000-4000-8000-0000000000e2:brouillon', 'd5600000-0000-4000-8000-0000000000e1:brouillon',
                 :D2 || ':brouillon', :D1 || ':valide'] as plus_recent_d_abord_attendu_t
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
-- 2c-5a (section 57.6, cahier 2c-5 v2, §4.6 et S19) : la ligne porte, EN
-- PLUS de toutes les colonnes du devis, deux clés — `rangement` (sa case)
-- et `totaux` (les vrais nombres de chaque case). Elles sont retirées avant
-- de compter : la ligne d'avant reste ENTIÈRE ; leur présence est jugée par
-- l'essai 57 (cas 6 b).
\echo '--- 6 b. la ligne ENTIÈRE du devis : toutes ses colonnes (sans `rangement` ni `totaux`, ajoutées par 2c-5a), son numéro pour un validé, aucun pour un brouillon (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select bool_and((select count(*) from jsonb_object_keys(l.devis - 'rangement' - 'totaux'))
                = (select count(*) from pg_attribute where attrelid = 'public.devis'::regclass and attnum > 0 and not attisdropped))
         as colonnes_entieres_attendu_t,
       bool_and(l.devis ->> 'numero' = (select numero from public.devis where id = (l.devis ->> 'id')::uuid))
         filter (where l.etat <> 'brouillon') as numero_attendu_t,
       bool_and(l.devis -> 'numero' = 'null'::jsonb) filter (where l.etat = 'brouillon') as brouillon_sans_numero_attendu_t
  from public.mes_devis_en_liste() l;
rollback;
\echo '--- 6 c. le fichier de D1 a disparu (le ménage, une main) : D1 repasse « à ranger », en tête par sa date et son identifiant (attendu : t)'
begin;
delete from storage.objects where bucket_id = 'devis' and name = :CH1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select array_agg((l.devis ->> 'id') || ':' || l.etat order by l.n)
         = array[:D1 || ':a_ranger', :D3 || ':a_ranger', :D4 || ':a_ranger', :D2 || ':brouillon'] as d1_a_ranger_attendu_t
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
\echo '--- 6 c bis. le fichier de D1 a disparu de `devis`, mais un fichier du MÊME nom est dans un AUTRE espace (`documents`, le dossier de A) : D1 reste « à ranger » (attendu : t)'
-- Le banc de 2c-3b-3 (B27) : sans `o.bucket_id = 'devis'` dans la
-- recherche du fichier, ce fichier-là suffisait, et D1 passait « validé »
-- sans document — rien ne le voyait.
begin;
delete from storage.objects where bucket_id = 'devis' and name = :CH1;
insert into storage.objects (bucket_id, name, owner, metadata)
values ('documents', :CH1, :A, jsonb_build_object('eTag', :ETAG, 'size', 123456, 'mimetype', 'application/pdf'));
set local role authenticated;
set local request.jwt.claim.sub = :A;
select array_agg((l.devis ->> 'id') || ':' || l.etat order by l.n)
         = array[:D1 || ':a_ranger', :D3 || ':a_ranger', :D4 || ':a_ranger', :D2 || ':brouillon'] as autre_espace_a_ranger_attendu_t
  from public.mes_devis_en_liste() with ordinality l(devis, etat, n);
rollback;
\echo '--- 6 c ter. A retire le document RANGÉ de D1, puis envoie un AUTRE fichier de la MÊME taille sous le même nom, sans le ranger : D1 repasse « à ranger » ; rangé, « validé » (attendu : DELETE 1, INSERT 0 1, puis t | t | t | t)'
-- Les relectures SEC-1 et STO-1 de 2c-3b-3 (MESURÉ) : sans l'eTag et la
-- taille dans la recherche du fichier (56.4), la liste disait « validé »
-- ici, pendant que le bloc décrivait l'ancien fichier — un rangement qui
-- n'a pas pu se faire (le fichier envoyé, l'appel coupé) ressemblait à un
-- rangement fait. L'essai d'avant rendait la MÊME sortie avec et sans la
-- correction : ce cas et 6 c quater sont sa seule garde de comportement.
-- La MÊME taille ici, exprès : seul l'eTag distingue les deux fichiers (le
-- banc de la correction l'a mesuré — avec une autre taille, l'eTag retiré
-- de la recherche restait vert) ; 6 c quater fait l'inverse.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from storage.objects where bucket_id = 'devis' and name = :CH1;
insert into storage.objects (bucket_id, name, owner) values ('devis', :CH1, :A);
reset role;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG2, 'size', 123456, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :CH1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select l.etat from public.mes_devis_en_liste() l where l.devis ->> 'id' = :D1) = 'a_ranger' as autre_fichier_a_ranger_attendu_t,
       (select f.document_etag = :ETAG and f.document_octets = 123456 from public.devis_figes f where f.devis_id = :D1)
         as bloc_decrit_l_ancien_attendu_t;
\set QUIET on
select public.ranger_le_document(:D1)::text as r6c \gset
\set QUIET off
select (:'r6c')::jsonb -> 'deja' = 'false'::jsonb as range_pas_deja_attendu_t,
       (select l.etat from public.mes_devis_en_liste() l where l.devis ->> 'id' = :D1) = 'valide' as range_valide_attendu_t;
rollback;
\echo '--- 6 c quater. le MÊME eTag, une AUTRE taille sous le nom rangé de D1 : « à ranger » — la taille compte aussi (attendu : t)'
begin;
update storage.objects set metadata = jsonb_build_object('eTag', :ETAG, 'size', 777, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name = :CH1;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select l.etat from public.mes_devis_en_liste() l where l.devis ->> 'id' = :D1) = 'a_ranger' as autre_taille_a_ranger_attendu_t;
rollback;
-- 2c-5a (section 57.6, cahier 2c-5 v2, §4.6, BASE-1, S18) : CE CAS CHANGE,
-- EXPRÈS. Avant, 205 brouillons poussaient le devis validé hors des 201
-- lignes (`valide_coupe`) : un artisan qui avait beaucoup de brouillons ne
-- voyait plus ses devis validés. Désormais la base coupe PAR CASE, à 28
-- cartes, et dit le vrai nombre de chaque case dans `totaux` : 2 à ranger,
-- 28 brouillons sur 206, et le validé TOUJOURS là — 31 lignes. Sept cases
-- de 28 font 196 lignes au plus : la borne de 201 ne mord plus, elle reste
-- une garde (`p_limite` coupe encore après les cases : 3, puis 0 et -5
-- ramenés à 1).
\echo '--- 6 d. la borne : 205 brouillons de plus — la case des brouillons coupée à 28 (son vrai nombre, 206, dans `totaux`), le validé TOUJOURS là ; 31, 31, 1, 1, 31, 3 (attendu : 31 | 31 | 1 | 1 | 31 | 3 | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, objet, generation)
select gen_random_uuid(), :A, 'manuelle', 'Brouillon ' || n, 1 from generate_series(1, 205) n;
select (select count(*) from public.mes_devis_en_liste()) as par_defaut_attendu_31,
       (select count(*) from public.mes_devis_en_liste(100000)) as cent_mille_attendu_31,
       (select count(*) from public.mes_devis_en_liste(0)) as zero_attendu_1,
       (select count(*) from public.mes_devis_en_liste(-5)) as negatif_attendu_1,
       (select count(*) from public.mes_devis_en_liste(null)) as vide_attendu_31,
       (select count(*) from public.mes_devis_en_liste(3)) as trois_attendu_3,
       (select array_agg(l.etat order by l.n) from public.mes_devis_en_liste(3) with ordinality l(devis, etat, n))
         = array['a_ranger', 'a_ranger', 'brouillon'] as a_ranger_en_tete_attendu_t,
       exists (select 1 from public.mes_devis_en_liste() l where l.etat = 'valide') as valide_toujours_la_attendu_t,
       (select bool_and((l.devis -> 'totaux' ->> 'brouillon')::int = 206) from public.mes_devis_en_liste() l)
         as vrai_nombre_des_brouillons_attendu_t;
rollback;
\echo '--- 6 e. B ne voit que le sien (« à ranger » : son document est là, pas rangé) ; P rien (attendu : t | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select array_agg((l.devis ->> 'id') || ':' || l.etat) = array[:DB || ':a_ranger'] as b_voit_le_sien_attendu_t
  from public.mes_devis_en_liste() l;
set local request.jwt.claim.sub = :P;
select count(*) as p_voit_attendu_0 from public.mes_devis_en_liste();
rollback;
\echo '--- 6 f. un visiteur (attendu : ERROR permission denied for function mes_devis_en_liste)'
begin;
set local role anon;
select count(*) from public.mes_devis_en_liste();
rollback;


\echo ''
\echo '##### 7. LA SUPPRESSION D UN DEVIS VALIDÉ, EN ENTIER (Q2, le 10/12/2026) #####'
\echo '--- 7 a. A retire le document de D1 (attendu : DELETE 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from storage.objects where bucket_id = 'devis' and name = :CH1;
\echo '--- 7 b. puis D1 lui-même (attendu : DELETE 1)'
delete from public.devis where id = :D1;
\echo '--- 7 c. le bloc est parti, le compteur reste, le document de B aussi (attendu : 0 | t | 1)'
reset role;
select (select count(*) from public.devis_figes where devis_id = :D1) as bloc_attendu_0,
       (select sum(dernier) from public.devis_compteurs where pro_id = :A) = 3 as compteur_reste_attendu_t,
       (select count(*) from storage.objects where bucket_id = 'devis' and name = :CHB) as document_de_b_attendu_1;
rollback;


\echo ''
\echo '##### 8. CE QUE LA GARDE TIENT VRAIMENT : une copie DÉRIVÉE #####'
-- Le procédé de l'essai 55, cas 17 : `pg_get_functiondef` + `replace` +
-- `\gexec`, jamais recopiée à la main ; le texte remplacé est d'abord
-- trouvé UNE fois. La copie est annulée avec sa transaction.
\echo '--- 8. dans la vraie fonction, la garde et le nom existent UNE fois chacun (attendu : t | t)'
select (length(f) - length(replace(f, 'and public.est_mon_entreprise(x.pro_id)', '')))
         / length('and public.est_mon_entreprise(x.pro_id)') = 1 as garde_une_fois_attendu_t,
       (length(f) - length(replace(f, 'public.ranger_le_document(', ''))) / length('public.ranger_le_document(') = 1
         as nom_une_fois_attendu_t
  from (select pg_get_functiondef('public.ranger_le_document(uuid)'::regprocedure) f) g;
begin;
select replace(replace(pg_get_functiondef('public.ranger_le_document(uuid)'::regprocedure),
                       'public.ranger_le_document(', 'public.essai_ranger_sans_garde('),
               'and public.est_mon_entreprise(x.pro_id)', 'and true'),
       'grant execute on function public.essai_ranger_sans_garde(uuid) to authenticated' \gexec
set local role authenticated;
set local request.jwt.claim.sub = :B;
\echo '--- 8 a. la copie SANS la garde : B reçoit le chemin du document de A — il FUIT ; c est ce que la garde protège (attendu : t | t)'
select (r ->> 'chemin') = :CH1 as chemin_de_a_fuit_attendu_t,
       (r -> 'deja') = 'true'::jsonb as deja_attendu_t
  from (select public.essai_ranger_sans_garde(:D1) as r) x;
\echo '--- 8 b. la VRAIE fonction, dans la même transaction : OP027 (attendu : op027)'
select t.code as vraie_fonction_attendu_op027
  from public.essai_56_tente(format('select public.ranger_le_document(%L)', :D1)) t;
rollback;


\echo ''
\echo '##### 9. LE CATALOGUE #####'
\echo '--- 9 a. exactement trois règles nomment l espace `devis` : l envoi, la lecture, la suppression, to authenticated, par mes_entreprises() ; ni UPDATE ni ALL (attendu : 3 | 1 | 1 | 1 | 3 | 0)'
select count(*) as politiques_attendu_3,
       count(*) filter (where policyname = 'envoi de mes devis' and cmd = 'INSERT' and roles = '{authenticated}'
                          and with_check like '%statut = ''remis''%'
                          and with_check like '%^[0-9a-f-]{36}/[0-9a-f-]{36}[.]pdf$%') as envoi_attendu_1,
       count(*) filter (where policyname = 'lecture de mes devis' and cmd = 'SELECT' and roles = '{authenticated}') as lecture_attendu_1,
       count(*) filter (where policyname = 'suppression de mes devis' and cmd = 'DELETE' and roles = '{authenticated}') as suppression_attendu_1,
       count(*) filter (where (coalesce(qual, '') || coalesce(with_check, '')) like '%mes_entreprises()%') as par_mes_entreprises_attendu_3,
       count(*) filter (where cmd in ('UPDATE', 'ALL')) as update_ou_all_attendu_0
  from pg_policies
 where schemaname = 'storage' and tablename = 'objects'
   and (coalesce(qual, '') || coalesce(with_check, '')) like '%''devis''::text%';
\echo '--- 9 a bis. le texte EXACT de chacune, blancs réduits : le DOSSIER est dans la suppression et dans la lecture, pas seulement le nom de mes_entreprises() (attendu : t | t | t)'
-- 9 a ne fait que CHERCHER `mes_entreprises()` : la règle de suppression
-- élargie (`… or auth.uid() is not null`), ou son dossier remplacé, le
-- laissaient vert (relecture CTL-1 de 2c-3b-3). Le texte est celui que
-- rend `pg_policies` sous le `search_path` d'un essai.
select bool_or(policyname = 'envoi de mes devis' and qual is null
               and regexp_replace(with_check, '[[:space:]]+', ' ', 'g')
                   = '((bucket_id = ''devis''::text) AND ((storage.foldername(name))[1] IN ( SELECT (e.e)::text AS e FROM mes_entreprises() e(e))) AND (name ~ ''^[0-9a-f-]{36}/[0-9a-f-]{36}[.]pdf$''::text) AND (EXISTS ( SELECT 1 FROM devis d WHERE ((d.statut = ''remis''::text) AND (((((d.pro_id)::text || ''/''::text) || (d.id)::text) || ''.pdf''::text) = objects.name)))))')
         as envoi_texte_exact_attendu_t,
       bool_or(policyname = 'lecture de mes devis' and with_check is null
               and regexp_replace(qual, '[[:space:]]+', ' ', 'g')
                   = '((bucket_id = ''devis''::text) AND ((storage.foldername(name))[1] IN ( SELECT (e.e)::text AS e FROM mes_entreprises() e(e))))')
         as lecture_texte_exact_attendu_t,
       bool_or(policyname = 'suppression de mes devis' and with_check is null
               and regexp_replace(qual, '[[:space:]]+', ' ', 'g')
                   = '((bucket_id = ''devis''::text) AND ((storage.foldername(name))[1] IN ( SELECT (e.e)::text AS e FROM mes_entreprises() e(e))))')
         as suppression_texte_exact_attendu_t
  from pg_policies where schemaname = 'storage' and tablename = 'objects';
\echo '--- 9 b. treize règles sur storage.objects, une seule UPDATE (« remplacement de mes fichiers », fermée) (attendu : 13 | 1)'
select count(*) as regles_attendu_13,
       count(*) filter (where cmd = 'UPDATE' and qual = 'false' and with_check = 'false') as update_fermee_attendu_1
  from pg_policies where schemaname = 'storage' and tablename = 'objects';
\echo '--- 9 c. ranger_le_document : definer, volatile, search_path, authenticated seul, `collate "C"` (attendu : t | v | t | t | f | t | t)'
select p.prosecdef as definer_attendu_t,
       p.provolatile as volatilite_attendu_v,
       p.proconfig = array['search_path=public'] as reglage_attendu_t,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated_attendu_t,
       has_function_privilege('anon', p.oid, 'execute') as anon_attendu_f,
       not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) as pas_public_attendu_t,
       position('collate "C"' in pg_get_functiondef(p.oid)) > 0 as collate_c_attendu_t
  from pg_proc p where p.oid = 'public.ranger_le_document(uuid)'::regprocedure;
\echo '--- 9 d. mes_devis_en_liste : invoker, stable, search_path, authenticated seul, `collate "C"` (attendu : f | s | t | t | f | t | t)'
select p.prosecdef as definer_attendu_f,
       p.provolatile as volatilite_attendu_s,
       p.proconfig = array['search_path=public'] as reglage_attendu_t,
       has_function_privilege('authenticated', p.oid, 'execute') as authenticated_attendu_t,
       has_function_privilege('anon', p.oid, 'execute') as anon_attendu_f,
       not exists (select 1 from aclexplode(p.proacl) a where a.grantee = 0) as pas_public_attendu_t,
       position('collate "C"' in pg_get_functiondef(p.oid)) > 0 as collate_c_attendu_t
  from pg_proc p where p.oid = 'public.mes_devis_en_liste(integer)'::regprocedure;


\echo ''
\echo '##### 10. NON-RÉGRESSION DES AUTRES ESPACES #####'
\echo '--- 10 a. A lit son attestation (attendu : 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select count(*) as a_lit_son_attestation_attendu_1 from storage.objects where bucket_id = 'documents';
rollback;
\echo '--- 10 b. A envoie un logo dans son dossier (attendu : INSERT 0 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5600000-0000-4000-8000-00000000000a/logo-1764700000001.png', :A)
returning bucket_id, name;
rollback;
\echo '--- 10 c. P envoie un avatar dans son dossier (attendu : INSERT 0 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
insert into storage.objects (bucket_id, name, owner)
values ('avatars', 'a5600000-0000-4000-8000-00000000000e/avatar-1.jpg', :P)
returning bucket_id, name;
rollback;
\echo '--- 10 d. un visiteur lit storage.objects : aucune ligne, et SURTOUT aucune erreur (attendu : 0)'
begin;
set local role anon;
select count(*) as visiteur_lit_attendu_0 from storage.objects;
rollback;


\echo ''
\echo '##### 11. A SUPPRIME SON COMPTE #####'
\echo '--- 11. ses devis et leurs blocs partent, le FICHIER reste — le ménage est à la fonction Edge compte (attendu : 0 | 0 | 1)'
begin;
delete from auth.users where id = :A;
select (select count(*) from public.devis where pro_id = :A) as devis_attendu_0,
       (select count(*) from public.devis_figes where pro_id = :A) as blocs_attendu_0,
       (select count(*) from storage.objects where bucket_id = 'devis' and name = :CH1) as fichier_reste_attendu_1;
rollback;


\echo ''
\set QUIET on
drop function if exists public.essai_56_tente(text);
\set QUIET off
\echo 'FIN — 15 refus attendus'
