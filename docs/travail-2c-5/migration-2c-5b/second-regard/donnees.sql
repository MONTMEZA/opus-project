-- Second regard : MES données, posées sur l'imitation AVANT la migration. Tout est inventé (SIRET à clés fictives,
-- adresses …@exemple-opus.test). Joué avec l'horloge du serveur au 30/12/2026 : ces devis sont donc validés en 2026.
\set A '''aaaa0000-0000-4000-8000-000000000001'''
\set B '''bbbb0000-0000-4000-8000-000000000002'''
\set C '''cccc0000-0000-4000-8000-000000000003'''
\set P '''eeee0000-0000-4000-8000-000000000004'''
\set Q '''eeee0000-0000-4000-8000-000000000005'''
\set CA '''c1000000-0000-4000-8000-0000000000a1'''
\set CA2 '''c1000000-0000-4000-8000-0000000000a2'''
\set CB '''c1000000-0000-4000-8000-0000000000b1'''
insert into public.preuves_siret (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune, statut_diffusion, maj_insee, source, expire_le, pour_email) values
 (:'SA', 'REGARD A', false, '5499', true, :'TA', '1 RUE DU REGARD 29200 BREST', '29200', 'BREST', 'O', '2026-01-02', 'registre', now() + interval '1 hour', null),
 (:'SB', 'REGARD B', false, '5499', true, null, '2 RUE DU REGARD 29200 BREST', '29200', 'BREST', 'O', '2026-01-02', 'registre', now() + interval '1 hour', null),
 (:'SC', 'REGARD C', false, '5499', true, null, '3 RUE DU REGARD 29200 BREST', '29200', 'BREST', 'O', '2026-01-02', 'registre', now() + interval '1 hour', null);
insert into auth.users (id, email, raw_user_meta_data) values
 (:A, 'sr-a@exemple-opus.test', jsonb_build_object('type','pro','siret',:'SA','nom','A','entreprise','Regard A','metiers',jsonb_build_array('macon'),'ville','Brest (29)')),
 (:B, 'sr-b@exemple-opus.test', jsonb_build_object('type','pro','siret',:'SB','nom','B','entreprise','Regard B','metiers',jsonb_build_array('plombier'),'ville','Brest (29)')),
 (:C, 'sr-c@exemple-opus.test', jsonb_build_object('type','pro','siret',:'SC','nom','C','entreprise','Regard C','metiers',jsonb_build_array('couvreur'),'ville','Brest (29)')),
 (:P, 'sr-p@exemple-opus.test', jsonb_build_object('type','particulier','nom','P','ville','Brest (29)')),
 (:Q, 'sr-q@exemple-opus.test', jsonb_build_object('type','particulier','nom','Q','ville','Brest (29)'));
insert into public.emetteur (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva, mediateur_nom, mediateur_adresse, mediateur_site,
   garantie_legale_texte, modalites_paiement_texte, modalites_execution_texte, reclamations_texte)
 select x.p, 'rcs', 'Brest', 250000, '02 61 91 00 00', 'sr@exemple-opus.test', x.r, 'Médiateur inventé', '5 rue du Regard, 29200 Brest', 'https://mediateur.exemple-opus.test',
   'Garanties légales.', 'À réception de facture.', 'Aux dates convenues.', 'Par écrit.' from (values (:A::uuid,'reel'),(:B::uuid,'franchise'),(:C::uuid,'franchise')) x(p,r);
insert into public.tarifs_pro (pro_id, frais_deplacement_centimes) select x, 4100 from unnest(array[:A,:B,:C]::uuid[]) x;
insert into public.emetteur_assurances (pro_id, nature, assureur_nom, assureur_coordonnees, couverture, attestation_chemin, valide_jusquau)
 select x, 'decennale', 'Assureur inventé', '6 rue du Regard, 29200 Brest', 'France métropolitaine', x || '/attestation-sr.pdf', '2031-06-30' from unnest(array[:A,:B,:C]::uuid[]) x;
insert into storage.objects (bucket_id, name, owner, metadata) select 'documents', x || '/attestation-sr.pdf', x, '{"size": 4321, "mimetype": "application/pdf"}' from unnest(array[:A,:B,:C]::uuid[]) x;
insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville, siret) values
 (:CA, :A, 'particulier', 'Client inventé un', '10 rue du Regard', '29200', 'Brest', null), (:CA2, :A, 'entreprise', 'Client inventé deux', '11 rue du Regard', '29200', 'Brest', null),
 (:CB, :B, 'particulier', 'Client inventé trois', '12 rue du Regard', '29200', 'Brest', null);
insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, statut) values ('ee100000-0000-4000-8000-0000000000a1', :P, :A, 'macon', 'Un mur à reprendre', 'Brest', 'accepte');
insert into public.posts (author_id, type, texte) select x, 'texte', 'Publication inventée' from unnest(array[:A,:B]::uuid[]) x;
insert into public.post_likes (post_id, user_id) select p.id, :Q from public.posts p;
insert into public.chantiers (pro_id, titre, ville) values (:A, 'Mur inventé', 'Brest');

-- DIX DEVIS DE A, trois de B, par le chemin d'un client.
begin; set local role authenticated; set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, client_id, quote_request_id, objet, lieu_adresse, lieu_code_postal, lieu_ville, delai_execution, retenue_garantie_centiemes,
   remise_centiemes, remise_centimes, acompte_centiemes, acompte_nature, validite_jours, pour_qui, pour_qui_client, chantier_neuf_conso, chantier_neuf_tva, engage_decennale, acompte_a_la_signature,
   cout_devis_centimes, dechets_concerne, energie_travaux, generation)
 select ('d0000000-0000-4000-8000-0000000000' || x.k)::uuid, :A, x.src, x.cl::uuid, x.qr::uuid, 'Objet ' || x.k, '20 rue du Regard', '29200', 'Brest', 'Sous trente jours', x.ret, x.rp, x.re, x.ac, x.an, x.v, x.pq, x.cl::uuid,
   x.neuf, false, x.dec, x.sig, 0, false, array['aucun'], 1
 from (values
  ('01','demande',:CA, 'ee100000-0000-4000-8000-0000000000a1', 500, 1000, null::int, 3000, 'acompte', 30, 'consommateur', false, true, false),
  ('02','manuelle',:CA2, null, null::int, null::int, 2500, 2000, 'arrhes', 45, 'professionnel', true, false, true),
  ('03','manuelle',:CA, null, null, null, null, null, null, 15, 'consommateur', null, false, null),
  ('04','manuelle',:CA, null, null, null, null, null, null, 30, 'consommateur', null, false, null),
  ('05','manuelle',:CA2, null, null, null, null, null, null, 60, 'professionnel', null, false, null),
  ('06','manuelle',:CA, null, null, null, null, null, null, 90, 'consommateur', null, false, null),
  ('07','manuelle',:CA, null, null, 500, null, null, null, 30, 'consommateur', null, false, null),
  ('08','manuelle',null, null, null, null, null, null, null, null, null, null, null, null)
 ) x(k, src, cl, qr, ret, rp, re, ac, an, v, pq, neuf, dec, sig);
insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, taux_tva_centiemes, offert, main_oeuvre, fourniture_non_comprise, urgence, generation)
 select ('d0000000-0000-4000-8000-0000000000' || k.k)::uuid, l.o, l.t, l.d, l.q, l.u, l.p, l.x, l.off, l.mo, l.f, l.urg and k.k = '02', 1 + l.n
 from (values ('01'),('02'),('03'),('04'),('05'),('06'),('07'),('08')) k(k),
  (values (1,1000,'piece','Séjour',null::bigint,null,null::bigint,null::int,false,false,false,false),
          (2,1000,'poste','Dépose',12500,'m2',1850,1000,false,true,false,true),
          (3,1000,'poste','Enduit',33300,'m2',2733,2000,false,false,true,false),
          (4,2000,'poste','Nettoyage offert',1000,'forfait',9000,2000,true,false,false,false),
          (5,3000,'option','Peinture',20000,'m2',1499,2000,false,false,false,false),
          (6,4000,'reserve','Accès à prévoir',null,null,null,null,false,false,false,false)) l(n,o,t,d,q,u,p,x,off,mo,f,urg)
 order by k.k, l.n;
commit;
begin; set local role authenticated; set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville, delai_execution, validite_jours, pour_qui, pour_qui_client, engage_decennale, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
 select ('db000000-0000-4000-8000-0000000000' || k)::uuid, :B, 'manuelle', :CB, 'B ' || k, '21 rue du Regard', '29200', 'Brest', 'Sous trente jours', 30, 'consommateur', :CB, false, 0, false, array['aucun'], 1 from unnest(array['01','02','03']) k;
insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, taux_tva_centiemes, generation)
 select ('db000000-0000-4000-8000-0000000000' || k)::uuid, 1000, 'poste', 'Poste de B', 1000, 'u', 45000, 0, 2 from unnest(array['01','02','03']) k;
commit;
