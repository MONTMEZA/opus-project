-- ==========================================================================
--  ESSAIS DE LA SECTION 54 ET DE 46.1 BIS — le logo des devis et la
--  présentation enregistrée (M2, modèles et logo, cahier M2 §2.6)
--
--  À rejouer sur un PostgreSQL NEUF, après local-prelude.sql et schema.sql
--  (deux fois) :
--
--    psql -d opus -v ON_ERROR_STOP=0 -f supabase/essais-section-54.sql
--
--  Méthode : celle de tous les essais du projet. Chaque cas est dans son
--  propre `begin … rollback` ; le rôle et l'identité se posent par
--  `set local`, chacun dans son propre ordre, JAMAIS dans un bloc `do` (une
--  politique RLS n'y est pas appliquée). Une écriture refusée par une
--  politique répond « 0 ligne » sans erreur (`UPDATE 0`, `DELETE 0`), ou
--  « new row violates row-level security policy » : chaque titre annonce ce
--  qu'il attend, et `npm run essais-sql` revérifie chaque annonce.
--
--  CE QUE CE FICHIER PROUVE, ET POURQUOI CHAQUE CAS EST LÀ
--  -------------------------------------------------------
--    0   la donnée EXISTE (un « 0 » ailleurs ne prouve rien sans elle) :
--        A et B pros, P particulier, D pro ET administrateur — le cas du
--        compte principal du propriétaire —, la fiche « Mon entreprise » de
--        A, et quatre fichiers : un logo de A, un document de A, un avatar
--        et un document de P, une pièce jointe entre A et B ;
--    1   l'espace `logos` : privé, 2 Mio, PNG et JPEG (la CONFIGURATION ;
--        le refus de storage-api se juge à l'essai réel) ;
--    2   qui ENVOIE : A dans son dossier (avec `returning`, la sonde de
--        storage-api), et personne d'autre — ni A chez B, ni un particulier
--        chez lui, ni un visiteur ;
--    2 bis  la FORME du nom, tenue par la politique d'envoi : ni sous-dossier,
--        ni nom libre, ni `.png.html`, ni `.jpeg`, ni `.svg` (critique BS1) ;
--    3   qui LIT le logo de A : A seul — pas B, pas P, pas un visiteur, et
--        PAS l'administrateur D, qui lit pourtant le document de A (la règle
--        de la section 25) : la différence que disent les textes ;
--    4   personne ne déplace, ne renomme, ne retire ni ne remplace un logo,
--        pas même son titulaire ;
--    4 bis  pas davantage B, sur le logo de A ; et un document de A ne se
--        déplace pas VERS `logos` (critique BS4) ;
--    5   les politiques qui nomment `logos` : exactement deux, l'envoi (avec
--        la forme du nom) et la lecture, `to authenticated` ;
--    6   `presentation_devis` : trois clés, vide = `null`, rognée ;
--    7   `logo_chemin` : le seul bon chemin, et sept refus ; des blancs =
--        `null` ;
--    8   B n'écrit ni le choix ni le logo de A ;
--    9   l'ANCIENNE application enregistre sa fiche sans les deux colonnes :
--        rien ne s'efface ;
--    10  l'export RGPD de A porte les deux colonnes, celui de B rien de A ;
--    11  A supprime son compte : la fiche part, le FICHIER reste (le ménage
--        est à la fonction Edge `compte`) ;
--    12  `tient_l_emetteur` garde ses droits, et aucune fonction de
--        déclencheur n'est appelable ;
--    13  NON-RÉGRESSION des autres espaces (critique BS5) : les politiques
--        neuves appellent `mes_entreprises()`, et une panne de ce droit
--        casserait TOUT le stockage d'un compte connecté. Ici, tout marche
--        comme avant, et un visiteur ne reçoit aucune erreur.
--
--  Les SIRET sont FICTIFS, à clé de Luhn juste, propres à ce fichier ; les
--  comptes sont préfixés a5400000.
-- ==========================================================================

\set QUIET on
\pset pager off

\set A    '''a5400000-0000-4000-8000-00000000000a'''
\set B    '''a5400000-0000-4000-8000-00000000000b'''
\set D    '''a5400000-0000-4000-8000-00000000000d'''
\set P    '''a5400000-0000-4000-8000-000000000001'''
\set CONV '''c5400000-0000-4000-8000-000000000001'''

-- Ménage d'un passage précédent : le fichier se rejoue.
delete from public.administrateurs where user_id = :D;
delete from storage.objects where name like 'a5400000-%';
delete from auth.users where id::text like 'a5400000-0000-4000-8000-%';
delete from public.preuves_siret where siret in ('00005400700018', '00005401500011', '00005402300015');

insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00005400700018', 'ESSAIS 54 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 29200 BREST', '29200', 'BREST', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005401500011', 'ESSAIS 54 B', false, '5499', true, null,
   '2 RUE DE L ESSAI 29200 BREST', '29200', 'BREST', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005402300015', 'ESSAIS 54 D', false, '5499', true, null,
   '3 RUE DE L ESSAI 29200 BREST', '29200', 'BREST', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null);

insert into auth.users (id, email, raw_user_meta_data) values
 (:A, 'a5400@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005400700018', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Brest (29)')),
 (:B, 'b5400@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005401500011', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Brest (29)')),
 (:D, 'd5400@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005402300015', 'nom', 'D Essais',
   'entreprise', 'D Essais', 'metiers', jsonb_build_array('electricien'), 'ville', 'Brest (29)')),
 (:P, 'p5400@exemple-opus.test', '{"type":"particulier","nom":"P Essais","ville":"Brest (29)"}'::jsonb);
-- D est AUSSI administrateur : le compte principal du propriétaire l'est.
insert into public.administrateurs (user_id, note) values (:D, 'essais section 54');

-- La fiche « Mon entreprise » de A, posée en superutilisateur.
insert into public.emetteur (pro_id, telephone) values (:A, '02 98 00 00 00');

-- Une conversation entre B (client) et A (professionnel) : la règle des
-- pièces jointes exige que le deuxième dossier du chemin la désigne.
insert into public.conversations (id, client_id, professional_id) values (:CONV, :B, :A);

-- Les fichiers, posés en superutilisateur (les règles d'ENVOI se jugent au
-- cas 2 ; ici, ce qui compte est ce qu'on peut ensuite en faire).
insert into storage.objects (bucket_id, name, owner) values
  ('logos',          :A || '/logo-1764700000000.png',        :A),
  ('documents',      :A || '/kbis-1.pdf',                    :A),
  ('documents',      :P || '/justificatif-1.pdf',            :P),
  ('avatars',        :P || '/avatar-1.jpg',                  :P),
  ('pieces-jointes', :A || '/' || :CONV || '/devis-1.pdf',   :A);

\set QUIET off

\echo ''
\echo '##### 0. LA DONNÉE EXISTE #####'

\echo '--- 0 a. A, B et D sont pros, P ne l est pas, D est administrateur (attendu : t | t | t | f | t)'
select exists (select 1 from public.professional_profiles where id = :A) as a_pro_attendu_t,
       exists (select 1 from public.professional_profiles where id = :B) as b_pro_attendu_t,
       exists (select 1 from public.professional_profiles where id = :D) as d_pro_attendu_t,
       exists (select 1 from public.professional_profiles where id = :P) as p_pro_attendu_f,
       exists (select 1 from public.administrateurs where user_id = :D) as d_admin_attendu_t;

\echo '--- 0 b. la fiche de A existe, sans présentation ni logo (attendu : 1 | (vide) | (vide))'
select count(*) as fiches_a_attendu_1,
       max(presentation_devis) as presentation_attendu_null,
       max(logo_chemin) as logo_attendu_null
  from public.emetteur where pro_id = :A;

\echo '--- 0 c. les cinq fichiers existent (attendu : 5)'
select count(*) as fichiers_attendu_5 from storage.objects where name like 'a5400000-%';

\echo ''
\echo '##### 1. L ESPACE `logos` #####'

\echo '--- 1. privé, 2 097 152 octets, PNG et JPEG (attendu : f | 2097152 | {image/png,image/jpeg})'
select public as public_attendu_f,
       file_size_limit as limite_attendu_2097152,
       allowed_mime_types = array['image/png', 'image/jpeg'] as types_attendu_t
  from storage.buckets where id = 'logos';

\echo ''
\echo '##### 2. QUI ENVOIE UN LOGO #####'

\echo '--- 2 a. A envoie dans SON dossier, au bon nom, avec returning comme la sonde (attendu : INSERT 0 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000001.png', 'a5400000-0000-4000-8000-00000000000a')
returning bucket_id, name;
rollback;

\echo '--- 2 b. A envoie dans le dossier de B (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000b/logo-1764700000002.png', 'a5400000-0000-4000-8000-00000000000a');
rollback;

\echo '--- 2 c. P, particulier, envoie dans SON dossier (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-000000000001';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-000000000001/logo-1764700000003.png', 'a5400000-0000-4000-8000-000000000001');
rollback;

\echo '--- 2 d. un visiteur envoie dans le dossier de A (attendu : ERROR row-level security)'
begin;
set local role anon;
insert into storage.objects (bucket_id, name)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000004.png');
rollback;

\echo ''
\echo '##### 2 bis. LA FORME DU NOM (critique BS1) #####'

\echo '--- 2 bis a. A, dans son dossier, un sous-dossier (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/a/b/c/d/x.png', 'a5400000-0000-4000-8000-00000000000a');
rollback;

\echo '--- 2 bis b. A, dans son dossier, un nom libre (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/page.html', 'a5400000-0000-4000-8000-00000000000a');
rollback;

\echo '--- 2 bis c. A, dans son dossier, logo-….png.html (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000005.png.html', 'a5400000-0000-4000-8000-00000000000a');
rollback;

\echo '--- 2 bis d. A, dans son dossier, un .jpeg (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000006.jpeg', 'a5400000-0000-4000-8000-00000000000a');
rollback;

\echo '--- 2 bis e. A, dans son dossier, un .svg (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000007.svg', 'a5400000-0000-4000-8000-00000000000a');
rollback;

\echo ''
\echo '##### 3. QUI LIT LE LOGO DE A #####'

\echo '--- 3 a. A lit son logo (attendu : 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
select count(*) as a_lit_attendu_1 from storage.objects where bucket_id = 'logos';
rollback;

\echo '--- 3 b. B ne lit pas le logo de A (attendu : 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
select count(*) as b_lit_attendu_0 from storage.objects where bucket_id = 'logos';
rollback;

\echo '--- 3 c. P ne lit pas le logo de A (attendu : 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-000000000001';
select count(*) as p_lit_attendu_0 from storage.objects where bucket_id = 'logos';
rollback;

\echo '--- 3 d. un visiteur ne lit pas le logo de A, sans erreur (attendu : 0)'
begin;
set local role anon;
select count(*) as visiteur_lit_attendu_0 from storage.objects where bucket_id = 'logos';
rollback;

\echo '--- 3 e. D, administrateur, ne lit PAS le logo de A, et lit pourtant son document (attendu : 0 | 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000d';
select (select count(*) from storage.objects where bucket_id = 'logos') as admin_lit_logo_attendu_0,
       (select count(*) from storage.objects
         where bucket_id = 'documents' and name like 'a5400000-0000-4000-8000-00000000000a/%') as admin_lit_document_attendu_1;
rollback;

\echo ''
\echo '##### 4. PERSONNE NE DÉPLACE, NE RENOMME, NE RETIRE NI NE REMPLACE UN LOGO #####'

\echo '--- 4 a. A déplace son logo vers un espace public (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update storage.objects set bucket_id = 'publications' where bucket_id = 'logos';
rollback;

\echo '--- 4 b. A renomme son logo (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update storage.objects set name = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000099.png' where bucket_id = 'logos';
rollback;

\echo '--- 4 c. A retire son logo (attendu : DELETE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
delete from storage.objects where bucket_id = 'logos';
rollback;

\echo '--- 4 d. A remplace son logo par la sonde upsert de storage-api (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png', 'a5400000-0000-4000-8000-00000000000a')
on conflict (bucket_id, name) do update set owner = excluded.owner
returning bucket_id, name;
rollback;

\echo ''
\echo '##### 4 bis. NI B SUR LE LOGO DE A, NI UN DOCUMENT VERS `logos` (critique BS4) #####'

\echo '--- 4 bis a. B déplace le logo de A (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
update storage.objects set bucket_id = 'publications' where bucket_id = 'logos';
rollback;

\echo '--- 4 bis b. B renomme le logo de A (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
update storage.objects set name = 'a5400000-0000-4000-8000-00000000000b/logo-1764700000099.png' where bucket_id = 'logos';
rollback;

\echo '--- 4 bis c. B supprime le logo de A (attendu : DELETE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
delete from storage.objects where bucket_id = 'logos';
rollback;

\echo '--- 4 bis d. B remplace le logo de A par la sonde upsert (attendu : ERROR row-level security)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
insert into storage.objects (bucket_id, name, owner)
values ('logos', 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png', 'a5400000-0000-4000-8000-00000000000b')
on conflict (bucket_id, name) do update set owner = excluded.owner
returning bucket_id, name;
rollback;

\echo '--- 4 bis e. A déplace un de ses documents VERS `logos` (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update storage.objects set bucket_id = 'logos', name = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000098.png'
 where bucket_id = 'documents' and name = 'a5400000-0000-4000-8000-00000000000a/kbis-1.pdf';
rollback;

\echo '--- 4 e. après tout cela, le logo de A est toujours là, à sa place (attendu : 1)'
select count(*) as logo_en_place_attendu_1
  from storage.objects where bucket_id = 'logos' and name = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png';

\echo ''
\echo '##### 5. LES POLITIQUES QUI NOMMENT `logos` #####'

\echo '--- 5. exactement deux : l envoi (avec la forme du nom) et la lecture, to authenticated ; ni UPDATE, ni DELETE, ni ALL (attendu : 2 | 1 | 1 | 0)'
select count(*) as politiques_attendu_2,
       count(*) filter (where cmd = 'INSERT' and roles = '{authenticated}'
                          and with_check like '%logo-[0-9]{13}[.](png|jpg)$%') as envoi_avec_forme_attendu_1,
       count(*) filter (where cmd = 'SELECT' and roles = '{authenticated}') as lecture_attendu_1,
       count(*) filter (where cmd in ('UPDATE', 'DELETE', 'ALL')) as update_delete_all_attendu_0
  from pg_policies
 where schemaname = 'storage' and tablename = 'objects'
   and (coalesce(qual, '') || coalesce(with_check, '')) like '%logos%';

\echo ''
\echo '##### 6. `presentation_devis` #####'

\echo '--- 6 a. une présentation inconnue (attendu : ERROR emetteur_presentation_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set presentation_devis = 'moderne' where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 6 b. les trois clés, puis vide, puis « classique » entouré de blancs (attendu : epure | classique | compact | (vide) | classique)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set presentation_devis = 'epure' where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning presentation_devis as cle_attendu_epure;
update public.emetteur set presentation_devis = 'classique' where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning presentation_devis as cle_attendu_classique;
update public.emetteur set presentation_devis = 'compact' where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning presentation_devis as cle_attendu_compact;
update public.emetteur set presentation_devis = '' where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning presentation_devis as vide_attendu_null;
update public.emetteur set presentation_devis = E' classique\t' where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning presentation_devis as rognee_attendu_classique;
rollback;

\echo ''
\echo '##### 7. `logo_chemin` #####'

\echo '--- 7 a. le bon chemin, dans le dossier de A (attendu : UPDATE 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 b. le dossier de B (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'a5400000-0000-4000-8000-00000000000b/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 c. un second niveau (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'a5400000-0000-4000-8000-00000000000a/x/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 d. une remontée « .. » (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'a5400000-0000-4000-8000-00000000000a/../logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 e. un .svg (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.svg'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 f. un .jpeg (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.jpeg'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 g. une adresse https (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'https://exemple.test/a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 h. l identifiant en majuscules (attendu : ERROR emetteur_logo_chemin_check)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = 'A5400000-0000-4000-8000-00000000000A/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 7 i. des blancs seuls deviennent vides ; un bon chemin entouré de blancs est rogné (attendu : (vide) | le chemin)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur set logo_chemin = E' \t\r\n ' where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning logo_chemin as blancs_attendu_null;
update public.emetteur set logo_chemin = E'\ta5400000-0000-4000-8000-00000000000a/logo-1764700000000.jpg\n'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a'
returning logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.jpg' as rogne_attendu_t;
rollback;

\echo ''
\echo '##### 8. B N ÉCRIT NI LE CHOIX NI LE LOGO DE A #####'

\echo '--- 8 a. B lit la fiche de A (attendu : 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
select count(*) as b_lit_la_fiche_attendu_0 from public.emetteur where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 8 b. B écrit la présentation de A (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
update public.emetteur set presentation_devis = 'compact' where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo '--- 8 c. B écrit le logo de A (attendu : UPDATE 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
update public.emetteur set logo_chemin = null where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo ''
\echo '##### 9. L ANCIENNE APPLICATION N EFFACE RIEN #####'

\echo '--- 9. A choisit Classique et son logo, puis l ancienne application enregistre la fiche sans ces colonnes (attendu : classique | t | 02 98 11 11 11)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur
   set presentation_devis = 'classique', logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
insert into public.emetteur (pro_id, telephone) values ('a5400000-0000-4000-8000-00000000000a', '02 98 11 11 11')
on conflict (pro_id) do update set telephone = excluded.telephone;
select presentation_devis as presentation_attendu_classique,
       logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png' as logo_garde_attendu_t,
       telephone as telephone_change
  from public.emetteur where pro_id = 'a5400000-0000-4000-8000-00000000000a';
rollback;

\echo ''
\echo '##### 10. L EXPORT RGPD #####'

\echo '--- 10 a. l export de A porte les deux colonnes (attendu : compact | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
update public.emetteur
   set presentation_devis = 'compact', logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
select public.mes_donnees() -> 'mon_entreprise' ->> 'presentation_devis' as export_presentation_attendu_compact,
       (public.mes_donnees() -> 'mon_entreprise' ->> 'logo_chemin')
         = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png' as export_logo_attendu_t;
rollback;

\echo '--- 10 b. A a choisi Compact et son logo ; B enregistre SA fiche : son export porte la sienne, et rien de A (attendu : t | epure | t)'
begin;
-- La fiche de A porte un choix et un logo PENDANT l'export de B (posés en
-- superutilisateur, dans la même transaction) : sinon « rien de A » ne
-- prouverait rien.
update public.emetteur
   set presentation_devis = 'compact', logo_chemin = 'a5400000-0000-4000-8000-00000000000a/logo-1764700000000.png'
 where pro_id = 'a5400000-0000-4000-8000-00000000000a';
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
insert into public.emetteur (pro_id, presentation_devis) values ('a5400000-0000-4000-8000-00000000000b', 'epure');
select (public.mes_donnees() -> 'mon_entreprise' ->> 'pro_id') = 'a5400000-0000-4000-8000-00000000000b' as sa_fiche_attendu_t,
       public.mes_donnees() -> 'mon_entreprise' ->> 'presentation_devis' as son_choix_attendu_epure,
       position('logo-1764700000000' in public.mes_donnees()::text) = 0 as aucun_logo_de_a_attendu_t;
rollback;

\echo ''
\echo '##### 11. A SUPPRIME SON COMPTE #####'

\echo '--- 11. la fiche part, le FICHIER reste — le ménage est à la fonction Edge compte (attendu : t | 0 | 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
select public.preparer_suppression_compte() is not null as prepare_attendu_t;
reset role;
select (select count(*) from public.emetteur where pro_id = 'a5400000-0000-4000-8000-00000000000a') as fiche_attendu_0,
       (select count(*) from storage.objects
         where bucket_id = 'logos' and name like 'a5400000-0000-4000-8000-00000000000a/%') as fichier_attendu_1;
rollback;

\echo ''
\echo '##### 12. LES DROITS #####'

\echo '--- 12 a. `tient_l_emetteur` : exécutable par postgres et service_role seuls (attendu : f | f)'
select has_function_privilege('anon', 'public.tient_l_emetteur()', 'execute') as anon_attendu_f,
       has_function_privilege('authenticated', 'public.tient_l_emetteur()', 'execute') as authentifie_attendu_f;

\echo '--- 12 b. aucune fonction de déclencheur appelable par anon ou authenticated (attendu : 0)'
select count(*) as appelables_attendu_0
  from pg_proc p join pg_namespace n on n.oid = p.pronamespace
 where n.nspname = 'public' and p.prorettype = 'pg_catalog.trigger'::regtype
   and (has_function_privilege('anon', p.oid, 'execute')
     or has_function_privilege('authenticated', p.oid, 'execute'));

\echo ''
\echo '##### 13. NON-RÉGRESSION DES AUTRES ESPACES (critique BS5) #####'

\echo '--- 13 a. P lit son document (attendu : 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-000000000001';
select count(*) as p_lit_son_document_attendu_1 from storage.objects where bucket_id = 'documents';
rollback;

\echo '--- 13 b. P envoie un avatar dans son dossier (attendu : INSERT 0 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-000000000001';
insert into storage.objects (bucket_id, name, owner)
values ('avatars', 'a5400000-0000-4000-8000-000000000001/avatar-2.jpg', 'a5400000-0000-4000-8000-000000000001')
returning bucket_id, name;
rollback;

\echo '--- 13 c. B lit la pièce jointe de sa conversation avec A (attendu : 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000b';
select count(*) as b_lit_la_piece_jointe_attendu_1 from storage.objects where bucket_id = 'pieces-jointes';
rollback;

\echo '--- 13 d. A lit son document et son logo dans la même requête (attendu : 2)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = 'a5400000-0000-4000-8000-00000000000a';
select count(*) as a_lit_document_et_logo_attendu_2 from storage.objects where bucket_id in ('documents', 'logos');
rollback;

\echo '--- 13 e. un visiteur lit storage.objects : aucune ligne, et SURTOUT aucune erreur (attendu : 0)'
begin;
set local role anon;
select count(*) as visiteur_lit_attendu_0 from storage.objects;
rollback;

\echo ''
\echo '##### FIN #####'
