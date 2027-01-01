-- LES DONNÉES de l'imitation, jouées APRÈS le décor de l'essai 58 (trois comptes, deux artisans
-- complets, sept devis). Tout y est inventé. Joué en superutilisateur, comme l'éditeur SQL.
\set ON_ERROR_STOP 1
\set A  '''a5800000-0000-4000-8000-00000000000a'''
\set B  '''a5800000-0000-4000-8000-00000000000b'''
\set P  '''a5800000-0000-4000-8000-00000000000e'''
\set S1 '''d5800000-0000-4000-8000-0000000000a1'''
\set S2 '''d5800000-0000-4000-8000-0000000000a2'''
\set S3 '''d5800000-0000-4000-8000-0000000000a3'''
\set SB '''d5800000-0000-4000-8000-0000000000ab'''
\set E1 '''d5800000-0000-4000-8000-0000000000e1'''
\set E2 '''d5800000-0000-4000-8000-0000000000e2'''
-- Trois réponses notées par A, par le chemin de l'application ; E1 reste sans réponse.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
  values (:S1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'message');
insert into public.devis_suites (devis_id, pro_id, suite) values (:S2, :A, 'a_modifier'), (:E2, :A, 'refuse');
commit;
-- Deux brouillons de plus : un de A (une réduction, un acompte, deux taux), un de B, vide.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, objet, remise_centiemes, acompte_centimes, acompte_nature, generation)
  values ('d5800000-0000-4000-8000-0000000000b1', :A, 'manuelle', 'Essai', 500, 10000, 'acompte', 1);
insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, taux_tva_centiemes, generation)
  values ('d5800000-0000-4000-8000-0000000000b1', 1000, 'poste', 'Essai', 2500, 'm2', 4200, 2000, 2),
         ('d5800000-0000-4000-8000-0000000000b1', 2000, 'poste', 'Essai', 1000, 'u', 9900, 1000, 3);
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (pro_id, source, objet, generation) values (:B, 'manuelle', 'Essai', 1);
commit;
-- Le document de S3 remplacé depuis son rangement : « à ranger ».
update storage.objects set metadata = metadata || '{"eTag": "\"ffffffffffffffffffffffffffffffff\""}'::jsonb
 where bucket_id = 'devis' and name = :A || '/' || :S3 || '.pdf';
-- Le reste de la base : une publication, des « j'aime », un commentaire, un chantier, un poste, une annonce.
insert into public.posts (id, author_id, type, texte) values
  ('b5800000-0000-4000-8000-000000000001', :A, 'texte', 'Essai'), ('b5800000-0000-4000-8000-000000000002', :B, 'texte', 'Essai');
insert into public.post_likes (post_id, user_id) values ('b5800000-0000-4000-8000-000000000001', :P), ('b5800000-0000-4000-8000-000000000001', :B);
insert into public.comments (post_id, author_id, texte) values ('b5800000-0000-4000-8000-000000000001', :P, 'Essai');
insert into public.chantiers (pro_id, titre) values (:A, 'Chantier d’essai');
insert into public.notifications (user_id, type, texte) values (:A, 'verification', 'Essai'), (:B, 'verification', 'Essai');
-- L'imitation ne garde aucun outil de l'essai : pg_dump doit rester celui du schéma.
drop function public.essai_58_tente(text);
drop function public.essai_58_ecarts(jsonb, jsonb);
drop function public.essai_58_remettre(uuid, timestamptz, integer);
drop function public.essai_58_ancien(uuid, timestamptz, integer);
