-- ==========================================================================
--  ESSAIS DE LA SECTION 58 — « Faire une nouvelle version » d'un devis
--  validé (lot 2c, étape 2c-5b ; le plan de 2c-5b, étape 2, et sa
--  préparation 3, §6.1)
--
--  À rejouer sur un PostgreSQL NEUF, après local-prelude.sql et schema.sql
--  (deux fois), depuis la racine du dépôt :
--
--    psql -d opus -v ON_ERROR_STOP=0 -v VERBOSITY=verbose -f supabase/essais-section-58.sql
--
--  `npm run essais-sql` le fait tout seul, et juge sa sortie par son oracle
--  (supabase/essais-attendus/essais-section-58.txt). Ce que DEUX SESSIONS
--  font ensemble (deux appuis, l'ancien ou le compte supprimés pendant la
--  copie) ne se joue pas ici : les procédures `refaire-deux-fois` et
--  `refaire-contre-suppression` de scripts/jouer-essais-sql.mjs le tiennent.
--
--  Méthode : celle de l'essai 57. Chaque cas est dans son propre `begin …
--  rollback`, SAUF le décor. Le rôle et l'identité se posent par `set local`,
--  chacun dans son propre ordre, JAMAIS dans un bloc `do`. Le code, le DÉTAIL
--  et la phrase de chaque refus d'OPUS sont jugés EN SQL (`essai_58_tente`,
--  qui ATTRAPE une erreur et la rend). Le fichier écrit lui-même son compte
--  de refus, ici et à sa fin : **4 refus attendus** (« psql:… ERROR ») ; une
--  garde coupée se voit au compte, pas seulement à un « f ».
--
--  AUCUN NUMÉRO NI AUCUNE DATE DE L'ANNÉE EN COURS N'EST AFFICHÉ : les devis
--  validés aujourd'hui portent l'année du jour, donc leurs numéros se JUGENT
--  dans la session, jamais dans l'oracle. Les dates ÉCRITES ici sont passées
--  (la règle de 2c-E).
--
--  POURQUOI DEUX ANCIENS REMPLIS. La parité ne voit que ce qu'un geste a
--  écrit : au banc de préparation, seize défauts de la base la laissaient
--  verte (une colonne oubliée, deux colonnes échangées, un « Non » effacé…).
--  E1 et E2 remplissent donc CHAQUE colonne de `devis` et de `devis_lignes`,
--  d'une valeur différente de ses voisines, en deux exemplaires (réduction et
--  acompte en %, puis en euros ; « Oui », puis « Non »), et la comparaison se
--  fait colonne par colonne depuis le CATALOGUE : une colonne ajoutée demain
--  et rangée nulle part fait rougir le cas 1 a.
--
--  CE QUE CE FICHIER PROUVE
--  ------------------------
--    0   la donnée EXISTE : trois devis de A validés par le chemin de
--        l'application et rangés (S1 à S3), un brouillon (S4), les deux
--        anciens remplis (E1, E2), un devis validé de B (SB) ;
--    1   LA COPIE EXACTE : E1 et E2 remplissent chaque colonne ; ce que rend
--        la fonction ; les SEULES colonnes qui changent, une par une ; les
--        lignes dans l'ordre de la page, à égalité d'`ordre` aussi, et leur
--        nouvelle numérotation ; la marque « réparation urgente » seule
--        retirée ; les totaux et la ventilation ; l'ANCIEN jamais écrit, et
--        tenu pendant la copie ; les deux réponses remises, dans leurs neuf
--        états ; une copie DÉRIVÉE sans le départage par identifiant ;
--    2   LE JOUR DE L'ANCIEN, à l'heure de Paris, l'hiver et l'été, au bord
--        de minuit ; une copie DÉRIVÉE en UTC ;
--    3   LES REFUS : un visiteur ; OP027, la même phrase pour le devis d'un
--        autre et un devis inventé ; cinq détails d'OP036, chacun sans une
--        ligne laissée ; ce qui n'est PAS refusé ;
--    4   L'APPEL DIRECT : `remplace_numero`, `remplace_jour` et le lien en
--        modification fermés au téléphone ; l'insertion sans
--        `refaire_devis` ; le propriétaire de la table ne trompe pas le
--        déclencheur ; un devis validé reste OP003 ;
--    5   UNE SEULE VERSION : le second appel, un identifiant vide, déjà pris,
--        ou celui de l'ancien ; celle qui existe passe avant tout refus ;
--    6   LA SECONDE GARDE, par `valider_devis` : `ancien_accepte`, aucun
--        numéro consommé, puis la validation quand la note est retirée ;
--    7   LA VIE D'UNE VERSION : l'ancien supprimé, la version supprimée, une
--        chaîne de trois, celle du milieu supprimée, le client de la demande
--        qui part, le compte de l'artisan qui part, l'export ;
--    8   L'HORLOGE : un téléphone en retard d'une heure ;
--    9   « MES DEVIS » : la case de l'ancien selon sa version ; la fiche dit
--        ce que la liste dit, plus la clé `ancien` ;
--   10   SANS LA RLS : des enveloppes `security definer`, et des copies
--        DÉRIVÉES sans les gardes ;
--   11   LE CATALOGUE : les droits, `security invoker`, les déclencheurs et
--        leur ordre, la contrainte, l'index unique et partiel.
--
--  Les SIRET sont FICTIFS (00005800800004 et 00005801600007, clés de Luhn
--  justes, absents de tous les essais) ; les comptes sont préfixés a5800000.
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

\set A       '''a5800000-0000-4000-8000-00000000000a'''
\set B       '''a5800000-0000-4000-8000-00000000000b'''
\set P       '''a5800000-0000-4000-8000-00000000000e'''
\set C1      '''c5800000-0000-4000-8000-0000000000c1'''
\set C2      '''c5800000-0000-4000-8000-0000000000c2'''
\set CB      '''c5800000-0000-4000-8000-0000000000cb'''
\set QA      '''e5800000-0000-4000-8000-00000000a0a1'''
\set UA      '''e5800000-0000-4000-8000-00000000b0a1'''
\set S1      '''d5800000-0000-4000-8000-0000000000a1'''
\set S2      '''d5800000-0000-4000-8000-0000000000a2'''
\set S3      '''d5800000-0000-4000-8000-0000000000a3'''
\set S4      '''d5800000-0000-4000-8000-0000000000a4'''
\set SB      '''d5800000-0000-4000-8000-0000000000ab'''
\set E1      '''d5800000-0000-4000-8000-0000000000e1'''
\set E2      '''d5800000-0000-4000-8000-0000000000e2'''
\set N1      '''d5800000-0000-4000-8000-0000000000f1'''
\set N2      '''d5800000-0000-4000-8000-0000000000f2'''
\set N3      '''d5800000-0000-4000-8000-0000000000f3'''
\set INVENTE '''d5800000-0000-4000-8000-0000000000ff'''
\set ETAG    '''"0123456789abcdef0123456789abcdef"'''

-- Les phrases des refus, écrites UNE fois (le plan de 2c-5b, §3.2) : la base
-- doit les rendre au caractère près.
\set PH_OP027      'Ce devis n’existe pas, ou il n’est pas le vôtre.'
\set PH_NON_VALIDE 'On ne fait une nouvelle version que d’un devis validé. Rien n’a été préparé.'
\set PH_ACCEPTE    'Vous avez noté ce devis accepté : si votre client l’a accepté, c’est un contrat, qui ne se change qu’avec son accord. Pour des travaux en plus, faites un nouveau devis : il ne remplace pas celui-ci. Rien n’a été préparé.'
\set PH_LIEN       'Une fiche ou une demande liée à ce devis n’est plus à vous : faites plutôt un nouveau devis. Rien n’a été préparé.'
\set PH_PLEINE     'La demande ou l’urgence liée à ce devis a déjà vingt devis : la nouvelle version ne peut pas y être liée. Faites plutôt un nouveau devis. Rien n’a été préparé.'
\set PH_BLOCAGE    'Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : la nouvelle version ne peut pas y être rattachée. Rien n’a été préparé.'
\set PH_ANCIEN     'Le devis n° %s, auquel celui-ci fait suite, est noté accepté : cette nouvelle version ne se valide pas. Supprimez ce brouillon, ou retirez d’abord la réponse notée sur le devis n° %s. Rien n’a été validé.'

-- --------------------------------------------------------------------------
--  LE MÉNAGE DE TÊTE — le fichier se rejoue (en local seulement).
-- --------------------------------------------------------------------------
delete from auth.users where id::text like 'a5800000-0000-4000-8000-%';
delete from storage.objects where name like 'a5800000-0000-4000-8000-%';
drop function if exists public.essai_58_tente(text);
drop function if exists public.essai_58_ecarts(jsonb, jsonb);
drop function if exists public.essai_58_remettre(uuid, timestamptz, integer);
drop function if exists public.essai_58_ancien(uuid, timestamptz, integer);

insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00005800800004', 'ESSAIS 58 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2025-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005801600007', 'ESSAIS 58 B', false, '5499', true, null,
   '2 RUE DE L ESSAI 13100 AIX-EN-PROVENCE', '13100', 'AIX-EN-PROVENCE', 'O', '2025-09-02',
   'registre', now() + interval '1 hour', null)
on conflict (siret) do update set expire_le = excluded.expire_le;

-- --------------------------------------------------------------------------
--  LE DÉCOR, en superutilisateur (comme l'éditeur SQL) : deux artisans
--  complets (« Mon entreprise » en franchise, tarifs, une décennale et son
--  fichier, des fiches client), un particulier P, sa demande et son urgence
--  acceptées par A.
-- --------------------------------------------------------------------------
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 (:A, 'a-58@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005800800004', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 (:B, 'b-58@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005801600007', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 (:P, 'p-58@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Essais', 'ville', 'Lambesc (13)'));

insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville) values
 (:C1, :A, 'particulier', 'Client essai A', '4 rue de l''Essai', '13410', 'Lambesc'),
 (:C2, :A, 'particulier', 'Second client A', '6 rue de l''Essai', '13410', 'Lambesc'),
 (:CB, :B, 'particulier', 'Client essai B', '9 rue de l''Essai', '13100', 'Aix-en-Provence');
insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, budget, statut)
values (:QA, :P, :A, 'macon', 'Refaire la salle de bain', 'Lambesc', 'environ 2 000 €', 'accepte');
insert into public.sos_requests (id, client_id, professional_id, metier_key, probleme_key, statut)
values (:UA, :P, :A, 'plomberie', 'fuite', 'acceptee');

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
insert into public.emetteur_assurances (pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau)
  select x, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'France métropolitaine',
         x || '/attestation.pdf', '2999-12-31'
    from unnest(array[:A, :B]::uuid[]) x;
insert into storage.objects (bucket_id, name, metadata)
  select 'documents', x || '/attestation.pdf', '{"size": 1234, "mimetype": "application/pdf"}'
    from unnest(array[:A, :B]::uuid[]) x;

-- LES OUTILS DE CET ESSAI, qui partent avec lui.
-- 1. Un ordre tenté : son code, son détail, sa phrase (`security invoker` :
--    il s'exécute sous le rôle de l'appelant).
create function public.essai_58_tente(p_sql text)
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
grant execute on function public.essai_58_tente(text) to authenticated;
-- 2. Les colonnes qui diffèrent entre deux lignes, d'après les lignes
--    elles-mêmes : aucune liste écrite, une colonne neuve y entre seule.
create function public.essai_58_ecarts(a jsonb, b jsonb)
returns text[]
language sql
immutable
as $f$
  select coalesce(array_agg(k order by k), '{}') from jsonb_object_keys(a || b) k where a -> k is distinct from b -> k
$f$;
-- 3. Un devis passé « validé et rangé » à une date CHOISIE, comme l'éditeur
--    SQL le pourrait : `session_replication_role = replica` fait taire les
--    déclencheurs qui figent (les contraintes `check` restent). Le précédent
--    des essais 49-instantane, 55 et 57.
create function public.essai_58_remettre(p_devis uuid, p_remis timestamptz, p_rang integer)
returns void
language plpgsql
as $f$
declare
  v_annee integer := extract(year from (p_remis at time zone 'Europe/Paris'))::integer;
  v_pro   uuid;
begin
  perform set_config('session_replication_role', 'replica', true);
  update public.devis
     set statut = 'remis', remis_le = p_remis, annee = v_annee, rang = p_rang,
         numero = 'DEV-' || v_annee || '-' || lpad(p_rang::text, 4, '0')
   where id = p_devis
  returning pro_id into strict v_pro;
  insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit,
                                  document_chemin, document_octets, document_etag, document_range_le)
  values (p_devis, v_pro, '{}'::jsonb, md5(p_devis::text), 'essai', 5, 6,
          v_pro || '/' || p_devis || '.pdf', 123456, '"0123456789abcdef0123456789abcdef"', p_remis);
  insert into storage.objects (bucket_id, name, owner, metadata)
  values ('devis', v_pro || '/' || p_devis || '.pdf', v_pro,
          jsonb_build_object('eTag', '"0123456789abcdef0123456789abcdef"', 'size', 123456, 'mimetype', 'application/pdf'));
  perform set_config('session_replication_role', 'origin', true);
end;
$f$;
-- 4. Un ancien réduit au minimum, validé et rangé à une date choisie.
create function public.essai_58_ancien(p_devis uuid, p_remis timestamptz, p_rang integer)
returns void
language plpgsql
as $f$
begin
  perform set_config('session_replication_role', 'replica', true);
  insert into public.devis (id, pro_id, source, client_id, objet, validite_jours, generation)
  values (p_devis, 'a5800000-0000-4000-8000-00000000000a', 'manuelle', 'c5800000-0000-4000-8000-0000000000c1',
          'Ancien ' || p_rang, 30, 1);
  perform public.essai_58_remettre(p_devis, p_remis, p_rang);
end;
$f$;
commit;

-- LES DEVIS SIMPLES, PAR LE CHEMIN D'UN CLIENT, chacun complet (la liste
-- « Pour le remettre » vide) : le décor de l'essai 57.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
  delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
select x, :A, 'manuelle', :C1, 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc',
       'Dans les 30 jours suivant la signature', 30, 'consommateur', :C1, 0, false, array['aucun'], 1
  from unnest(array[:S1, :S2, :S3, :S4]::uuid[]) x;
insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation)
select x, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2
  from unnest(array[:S1, :S2, :S3, :S4]::uuid[]) x;
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
  delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
values (:SB, :B, 'manuelle', :CB, 'Cuisine', '9 rue de l''Essai', '13100', 'Aix-en-Provence',
        'Dans les 30 jours suivant la signature', 30, 'consommateur', :CB, 0, false, array['aucun'], 1);
insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation)
values (:SB, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2);
commit;

-- LES DEUX ANCIENS REMPLIS, créés en BROUILLON par le chemin d'un client
-- (les totaux sont donc ceux de la BASE), chaque colonne d'une valeur à elle.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis
       (id, pro_id, source, client_id, quote_request_id, sos_request_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
        delai_execution, retenue_garantie_centiemes, remise_centiemes, remise_centimes, acompte_centiemes, acompte_centimes,
        acompte_nature, validite_jours, pour_qui, pour_qui_client, chantier_neuf_conso, chantier_neuf_tva, engage_decennale,
        acompte_a_la_signature, cout_devis_centimes, dechets_concerne, dechets_quantite_milliemes, dechets_unite, dechets_flux,
        dechets_sur_place, dechets_lieux, dechets_sans_depot, dechets_cout_centimes, energie_travaux, energie_sans_label,
        energie_sous_traitance, energie_sous_traitants, generation)
values (:E1, :A, 'demande', :C1, :QA, null, 'Rénovation du rez-de-chaussée', '12 chemin des Pins', '13100', 'Rognes',
        'Trois semaines à partir du 5', 300, 1250, null, 2750, null,
        'arrhes', 45, 'professionnel_hors_activite', :C2, true, true, false,
        true, 4200, true, 1700, 't', array['bois', 'platre'],
        array['compostage'], array['1a580000-0000-4000-8000-000000000001', '1a580000-0000-4000-8000-000000000002']::uuid[], true, 8800,
        array['ventilation', 'fenetres'], array['fenetres'],
        false, array['2a580000-0000-4000-8000-000000000001', '2a580000-0000-4000-8000-000000000002']::uuid[], 1),
       (:E2, :A, 'urgence', :C2, null, :UA, 'Fuite sous l’évier', '7 place du Marché', '13410', 'Charleval',
        'Sous huit jours', 450, null, 5000, null, 60000,
        'acompte', 20, 'non_professionnel', :C1, false, false, true,
        false, 1900, true, 2600, 'm3', array['metal'],
        array['broyage'], array['1a580000-0000-4000-8000-000000000003']::uuid[], null, 7300,
        array['chaudiere'], array['chaudiere'],
        false, array['2a580000-0000-4000-8000-000000000003']::uuid[], 1);
-- Les lignes de E1, écrites DE LA DERNIÈRE À LA PREMIÈRE : la page les range
-- par `ordre` puis par `id`, l'inverse de leur création. Quatre d'entre elles
-- ont le MÊME `ordre` (2000) : une pièce et trois de ses postes.
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, main_oeuvre, fourniture_non_comprise, urgence,
                                 surface_sol_milliemes, surface_murs_milliemes, generation)
select ('f5800000-0000-4000-8000-0000000000' || l.cle)::uuid, :E1, l.ordre, l.type, l.designation, l.quantite, l.unite, l.prix,
       l.taux, l.offert, l.main_oeuvre, l.fnc, l.urgence, l.sol, l.murs, 1 + row_number() over (order by l.cle desc)
  from (values
    ('10', 1000, 'zone',    'Rez-de-chaussée',             null::bigint, null,      null::bigint, null::integer, false, false, false, false, null::bigint, null::bigint),
    ('21', 2000, 'piece',   'Cuisine',                     null,         null,      null,         null,          false, false, false, false, 12500,        31200),
    ('22', 2000, 'poste',   'Dépose de l’ancien évier',    2000,         'h',       4500,         1000,          false, true,  false, true,  null,         null),
    ('23', 2000, 'poste',   'Cloison en plaques',          14300,        'm2',      3900,         2000,          false, false, false, false, null,         null),
    ('24', 2000, 'poste',   'Pose de la crédence',         1800,         'm',       6100,         550,           false, false, true,  false, null,         null),
    ('30', 3000, 'reserve', 'Support humide à vérifier',   null,         null,      null,         null,          false, false, false, false, null,         null),
    ('41', 4000, 'piece',   'Salon',                       null,         null,      null,         null,          false, false, false, false, 24700,        52400),
    ('42', 5000, 'poste',   'Nettoyage de fin de chantier', 1000,        'forfait', 8000,         2000,          true,  false, false, false, null,         null),
    ('43', 6000, 'poste',   'Recherche de la fuite',       3000,         'u',       7200,         1000,          false, false, false, true,  null,         null),
    ('44', 7000, 'option',  'Peinture du plafond',         24700,        'm2',      1700,         2000,          false, true,  true,  false, null,         null)
  ) as l(cle, ordre, type, designation, quantite, unite, prix, taux, offert, main_oeuvre, fnc, urgence, sol, murs)
 order by l.cle desc;
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, generation)
values ('f5800000-0000-4000-8000-000000000051', :E2, 10, 'poste', 'Remplacement du siphon', 1000, 'u', 90000, 1000, 2),
       ('f5800000-0000-4000-8000-000000000052', :E2, 20, 'poste', 'Reprise du joint', 2000, 'u', 15000, 2000, 3);
commit;
-- E1 validé le 31/12/2024 à 23 h 30 UTC (le 01/01/2025 à Paris, l'hiver) ;
-- E2 le 13/07/2025 à 22 h 30 UTC (le 14/07 à Paris, l'été).
begin;
select public.essai_58_remettre(:E1, '2024-12-31 23:30:00+00', 801), public.essai_58_remettre(:E2, '2025-07-13 22:30:00+00', 802) \g /dev/null
commit;

-- A VALIDE S1, S2, S3 (S4 reste brouillon) ; B VALIDE SB : le vrai chemin.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.apercu_du_devis(:S1) ->> 'empreinte' as e1, public.apercu_du_devis(:S2) ->> 'empreinte' as e2,
       public.apercu_du_devis(:S3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:S1, :'e1', :RENDU) ->> 'numero' as num_s1, public.valider_devis(:S2, :'e2', :RENDU) is not null as v2,
       public.valider_devis(:S3, :'e3', :RENDU) is not null as v3 \gset
insert into storage.objects (bucket_id, name, owner)
select 'devis', :A || '/' || x || '.pdf', :A::uuid from unnest(array[:S1, :S2, :S3]) x;
commit;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select public.apercu_du_devis(:SB) ->> 'empreinte' as eb \gset
select public.valider_devis(:SB, :'eb', :RENDU) is not null as vb \gset
commit;
update storage.objects
   set metadata = jsonb_build_object('eTag', :ETAG, 'size', 123456, 'mimetype', 'application/pdf')
 where bucket_id = 'devis' and name like 'a5800000-0000-4000-8000-%' and metadata is null;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.ranger_le_document(:S1) is not null as r1, public.ranger_le_document(:S2) is not null as r2,
       public.ranger_le_document(:S3) is not null as r3 \gset
commit;
-- Le planificateur connaît ces petites tables comme il connaît les grandes.
analyze public.devis, public.devis_lignes;

\set QUIET off
\echo ''
\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'
\echo '--- 0 a. A : trois devis validés et rangés par le vrai chemin, deux anciens remplis, un brouillon ; B : un devis validé ; aucune version, aucune réponse notée (attendu : 5 | 5 | 1 | 1 | 0 | 0)'
select (select count(*) from public.devis where pro_id = :A and statut = 'remis') as valides_a_attendu_5,
       (select count(*) from public.devis_figes where pro_id = :A and document_chemin is not null) as ranges_a_attendu_5,
       (select count(*) from public.devis where pro_id = :A and statut = 'brouillon') as brouillons_a_attendu_1,
       (select count(*) from public.devis where pro_id = :B and statut = 'remis') as valides_b_attendu_1,
       (select count(*) from public.devis where remplace_id is not null) as versions_attendu_0,
       (select count(*) from public.devis_suites) as reponses_attendu_0;


\echo ''
\echo '##### 1. LA COPIE EXACTE #####'
\echo '--- 1 a. E1 et E2 remplissent CHAQUE colonne de `devis`, d’après le catalogue : seules les trois colonnes du lien sont vides dans les deux (une colonne ajoutée demain rougit ici) (attendu : t)'
with c as (select a.attname::text as col from pg_attribute a
            where a.attrelid = 'public.devis'::regclass and a.attnum > 0 and not a.attisdropped),
     v as (select c.col, to_jsonb(e1) ->> c.col as v1, to_jsonb(e2) ->> c.col as v2
             from c, public.devis e1, public.devis e2 where e1.id = :E1 and e2.id = :E2)
select array_agg(col order by col) filter (where v1 is null and v2 is null) = array['remplace_id', 'remplace_jour', 'remplace_numero']
         as vides_dans_les_deux_attendu_t
  from v;
\echo '--- 1 b. aucune valeur n’est celle de sa voisine : deux colonnes du même type ne portent jamais les mêmes valeurs dans E1 ET dans E2 (sinon les échanger ne se verrait pas) ; les deux réponses remises se jugent au cas 1 l (attendu : t | t)'
with c as (select a.attname::text as col, a.atttypid from pg_attribute a
            where a.attrelid = 'public.devis'::regclass and a.attnum > 0 and not a.attisdropped
              and a.attname not in ('remplace_id', 'remplace_numero', 'remplace_jour', 'chantier_neuf_conso', 'acompte_a_la_signature')),
     v as (select c.*, to_jsonb(e1) -> c.col as v1, to_jsonb(e2) -> c.col as v2
             from c, public.devis e1, public.devis e2 where e1.id = :E1 and e2.id = :E2)
select not exists (select 1 from v x join v y on y.col > x.col and y.atttypid = x.atttypid and y.v1 = x.v1 and y.v2 = x.v2)
         as toutes_differentes_attendu_t,
       (select source from public.devis where id = :E1) = 'demande' and (select source from public.devis where id = :E2) = 'urgence'
         as source_pas_par_defaut_attendu_t;
\echo '--- 1 c. les dix lignes de E1 remplissent chaque colonne de `devis_lignes`, et deux colonnes du même type ne portent jamais la même suite de valeurs (attendu : t | t | 10)'
with c as (select a.attname::text as col, a.atttypid from pg_attribute a
            where a.attrelid = 'public.devis_lignes'::regclass and a.attnum > 0 and not a.attisdropped),
     v as (select c.col, c.atttypid, jsonb_agg(to_jsonb(l) -> c.col order by l.id) as valeurs,
                  bool_or(to_jsonb(l) -> c.col not in ('null'::jsonb, 'false'::jsonb)) as remplie
             from c, public.devis_lignes l where l.devis_id = :E1 group by c.col, c.atttypid)
select (select bool_and(remplie) from v) as chaque_colonne_remplie_attendu_t,
       not exists (select 1 from v x join v y on y.col > x.col and y.atttypid = x.atttypid and y.valeurs = x.valeurs)
         as toutes_differentes_attendu_t,
       (select count(*) from public.devis_lignes where devis_id = :E1) as lignes_attendu_10;

\echo '--- 1 d. A refait E1 : la fonction rend EXACTEMENT { id, statut, existante }, avec l’identifiant proposé ; les SEULES colonnes qui changent sont nommées (attendu : t | t)'
begin;
-- La page range par `ordre`, puis `id`. Un parcours d'index rendrait cet
-- ordre par CHANCE, même si la fonction l'oubliait : il est éteint ici.
set local enable_indexscan = off;
set local enable_indexonlyscan = off;
set local enable_bitmapscan = off;
select md5(string_agg(x, '|' order by x)) as avant
  from (select 'd' || d.xmin || d::text from public.devis d where d.id = :E1
        union all select 'l' || l.xmin || l::text from public.devis_lignes l where l.devis_id = :E1
        union all select 't' || t.xmin || t::text from public.devis_tva t where t.devis_id = :E1
        union all select 'f' || f.xmin || f::text from public.devis_figes f where f.devis_id = :E1
        union all select 'c' || c.xmin || c::text from public.devis_compteurs c where c.pro_id = :A) as s(x) \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) = jsonb_build_object('id', :N1, 'statut', 'brouillon', 'existante', false) as rend_attendu_t;
reset role;
select array_to_string(public.essai_58_ecarts(to_jsonb(a), to_jsonb(n)), ', ') as colonnes_qui_changent,
       public.essai_58_ecarts(to_jsonb(a), to_jsonb(n))
         = array['acompte_a_la_signature', 'annee', 'chantier_neuf_conso', 'chantier_neuf_conso_le', 'created_at', 'generation', 'id',
                 'modifie_le', 'numero', 'rang', 'remis_le', 'remplace_id', 'remplace_jour', 'remplace_numero', 'statut']
         as rien_d_autre_attendu_t
  from public.devis a, public.devis n where a.id = :E1 and n.id = :N1;
\echo '--- 1 e. la nouvelle version de E1 : le lien, le numéro et le jour de l’ancien ; ni numéro, ni date, ni confirmation du bâtiment neuf, ni « À la signature » (attendu : t | t | t | t)'
select n.remplace_id = :E1 and n.remplace_numero = 'DEV-2025-0801' and n.remplace_jour = '2025-01-01' as lien_attendu_t,
       n.statut = 'brouillon' and n.numero is null and n.annee is null and n.rang is null and n.remis_le is null as sans_numero_attendu_t,
       n.chantier_neuf_conso is null and n.chantier_neuf_conso_le is null as neuf_a_redire_attendu_t,
       n.acompte_a_la_signature is null as signature_a_redire_attendu_t
  from public.devis n where n.id = :N1;
\echo '--- 1 f. ses dix lignes, dans l’ordre de la PAGE de l’ancien (à égalité d’`ordre`, la pièce reste devant ses postes), `ordre` renuméroté ; colonne par colonne, seule la marque « urgente » a changé (attendu : t ×4)'
with a as (select row_number() over (order by l.ordre, l.id) as n, l.* from public.devis_lignes l where l.devis_id = :E1),
     b as (select row_number() over (order by l.ordre, l.id) as n, l.* from public.devis_lignes l where l.devis_id = :N1)
select b.n as rang, b.ordre, b.designation,
       array_to_string(public.essai_58_ecarts(to_jsonb(a) - array['n', 'id', 'devis_id', 'ordre', 'generation', 'modifie_le'],
                                              to_jsonb(b) - array['n', 'id', 'devis_id', 'ordre', 'generation', 'modifie_le']), ', ')
         as ce_qui_change
  from a full join b using (n) order by n;
with a as (select row_number() over (order by l.ordre, l.id) as n, l.* from public.devis_lignes l where l.devis_id = :E1),
     b as (select row_number() over (order by l.ordre, l.id) as n, l.* from public.devis_lignes l where l.devis_id = :N1)
select bool_and(public.essai_58_ecarts(to_jsonb(a) - array['n', 'id', 'devis_id', 'ordre', 'generation', 'modifie_le'],
                                       to_jsonb(b) - array['n', 'id', 'devis_id', 'ordre', 'generation', 'modifie_le'])
                = case when a.urgence then array['urgence'] else '{}'::text[] end) and count(*) = 10 as seule_l_urgence_change_attendu_t
  from a full join b using (n);
select (select array_agg(l.designation order by l.ordre, l.id) from public.devis_lignes l where l.devis_id = :N1)
         = array['Rez-de-chaussée', 'Cuisine', 'Dépose de l’ancien évier', 'Cloison en plaques', 'Pose de la crédence',
                 'Support humide à vérifier', 'Salon', 'Nettoyage de fin de chantier', 'Recherche de la fuite', 'Peinture du plafond']
         as ordre_de_la_page_attendu_t,
       (select array_agg(l.ordre order by l.ordre, l.id) from public.devis_lignes l where l.devis_id = :N1)
         = array[1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000, 9000, 10000] as renumerotee_attendu_t,
       (select not bool_or(l.urgence) from public.devis_lignes l where l.devis_id = :N1)
         and (select count(*) = 2 from public.devis_lignes l where l.devis_id = :E1 and l.urgence) as aucune_urgente_attendu_t;
\echo '--- 1 g. les totaux et la ventilation par taux, RECALCULÉS par la base, égalent ceux de l’ancien (attendu : t | t)'
select (a.total_ht_centimes, a.total_tva_centimes, a.total_ttc_centimes, a.remise_ht_centimes, a.acompte_ttc_centimes, a.total_ttc_options_centimes)
         = (n.total_ht_centimes, n.total_tva_centimes, n.total_ttc_centimes, n.remise_ht_centimes, n.acompte_ttc_centimes, n.total_ttc_options_centimes)
         and n.total_ttc_centimes > 0 as totaux_egaux_attendu_t,
       (select jsonb_agg(to_jsonb(t) - 'devis_id' order by t.taux_tva_centiemes) from public.devis_tva t where t.devis_id = :E1)
         = (select jsonb_agg(to_jsonb(t) - 'devis_id' order by t.taux_tva_centiemes) from public.devis_tva t where t.devis_id = :N1)
         as ventilation_egale_attendu_t
  from public.devis a, public.devis n where a.id = :E1 and n.id = :N1;
\echo '--- 1 h. l’ANCIEN n’a pas été écrit — ni lui, ni ses lignes, ni sa ventilation, ni sa copie figée, ni le compteur (les mêmes lignes, jusqu’à leur `xmin`) ; il a été TENU pendant la copie, par cette transaction (attendu : t | t)'
select md5(string_agg(x, '|' order by x)) = :'avant' as ancien_intact_attendu_t
  from (select 'd' || d.xmin || d::text from public.devis d where d.id = :E1
        union all select 'l' || l.xmin || l::text from public.devis_lignes l where l.devis_id = :E1
        union all select 't' || t.xmin || t::text from public.devis_tva t where t.devis_id = :E1
        union all select 'f' || f.xmin || f::text from public.devis_figes f where f.devis_id = :E1
        union all select 'c' || c.xmin || c::text from public.devis_compteurs c where c.pro_id = :A) as s(x);
select xmax::text::bigint = txid_current() % 4294967296 as tenu_pendant_la_copie_attendu_t from public.devis where id = :E1;
rollback;

\echo '--- 1 i. E2, l’autre forme (réduction et acompte en EUROS, « Non » et « Dès le 8e jour » CHOISIS) : ces deux réponses restent, aucune colonne de plus ne change, les totaux sont les mêmes (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E2, :N2) ->> 'id' = :N2 as rend_attendu_t;
reset role;
select array_to_string(public.essai_58_ecarts(to_jsonb(a), to_jsonb(n)), ', ') as colonnes_qui_changent,
       public.essai_58_ecarts(to_jsonb(a), to_jsonb(n))
         = array['annee', 'created_at', 'generation', 'id', 'modifie_le', 'numero', 'rang', 'remis_le', 'remplace_id', 'remplace_jour',
                 'remplace_numero', 'statut'] as rien_d_autre_attendu_t,
       n.remise_centimes = 5000 and n.acompte_centimes = 60000 and n.chantier_neuf_conso is false and n.acompte_a_la_signature is false
         and n.remplace_jour = '2025-07-14' as formes_en_euros_et_non_gardes_attendu_t
  from public.devis a, public.devis n where a.id = :E2 and n.id = :N2;
rollback;

\echo '--- 1 j. l’horloge de la copie : celle du SERVEUR (à une minute près), un numéro à soi pour chaque ligne, dans l’ordre de la page, et l’en-tête au plus haut (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) is not null as fait \gset
select abs(n.generation - extract(epoch from clock_timestamp()) * 1000) < 60000 as heure_du_serveur_attendu_t,
       (select count(distinct l.generation) = 10 and array_agg(l.generation order by l.ordre) = array_agg(l.generation order by l.generation)
          from public.devis_lignes l where l.devis_id = :N1) as une_par_ligne_attendu_t,
       n.generation = (select max(l.generation) from public.devis_lignes l where l.devis_id = :N1) as en_tete_au_plus_haut_attendu_t
  from public.devis n where n.id = :N1;
rollback;

-- UNE COPIE DÉRIVÉE de la vraie fonction (`pg_get_functiondef` + `replace` +
-- `\gexec`), jamais recopiée : sans le départage par identifiant, l'ordre de
-- la page se perd. C'est ce qui prouve que 1 f le voit.
\echo '--- 1 k. contre-épreuve : le départage « x.ordre, x.id » est écrit UNE fois ; sans lui, les lignes au même `ordre` ne sont plus dans l’ordre de la page (attendu : t | t)'
begin;
set local enable_indexscan = off;
set local enable_indexonlyscan = off;
set local enable_bitmapscan = off;
select (length(f) - length(replace(f, 'order by x.ordre, x.id', ''))) / length('order by x.ordre, x.id') = 1 as une_fois_attendu_t
  from (select pg_get_functiondef('public.refaire_devis(uuid, uuid)'::regprocedure) f) g;
select replace(pg_get_functiondef('public.refaire_devis(uuid, uuid)'::regprocedure), 'order by x.ordre, x.id', 'order by x.ordre')
\gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) is not null as fait \gset
select (select array_agg(l.designation order by l.ordre, l.id) from public.devis_lignes l where l.devis_id = :N1)
         is distinct from (select array_agg(l.designation order by l.ordre, l.id) from public.devis_lignes l where l.devis_id = :E1)
         as l_ordre_se_perd_attendu_t;
rollback;

\echo '--- 1 l. les deux réponses remises, dans leurs neuf états : seul « Oui » s’efface, un « Non » et un vide restent ; aucune date de confirmation posée (attendu : 9 | t)'
begin;
select set_config('session_replication_role', 'replica', true) as r \gset
insert into public.devis (id, pro_id, objet, validite_jours, chantier_neuf_conso, acompte_a_la_signature, generation)
select ('d5800000-0000-4000-8000-0000000001' || i || j)::uuid, :A, 'Réponses ' || i || j, 30,
       (array[null, true, false])[i], (array[null, true, false])[j], 1
  from generate_series(1, 3) i, generate_series(1, 3) j;
select count(public.essai_58_remettre(('d5800000-0000-4000-8000-0000000001' || i || j)::uuid, '2025-03-03 10:00:00+00', 800 + 10 * i + j)) as poses
  from generate_series(1, 3) i, generate_series(1, 3) j \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select count(public.refaire_devis(d.id, null)) as refaits
  from public.devis d where d.pro_id = :A and d.objet like 'Réponses %' and d.statut = 'remis' \gset
select a.chantier_neuf_conso as neuf, a.acompte_a_la_signature as signature, n.chantier_neuf_conso as neuf_apres, n.acompte_a_la_signature as signature_apres
  from public.devis a join public.devis n on n.remplace_id = a.id where a.objet like 'Réponses %' order by a.objet;
select count(*) as versions_attendu_9,
       bool_and(n.chantier_neuf_conso is not distinct from nullif(a.chantier_neuf_conso, true)
                and n.acompte_a_la_signature is not distinct from nullif(a.acompte_a_la_signature, true)
                and n.chantier_neuf_conso_le is null) as seul_oui_s_efface_attendu_t
  from public.devis a join public.devis n on n.remplace_id = a.id where a.objet like 'Réponses %';
rollback;

\echo '--- 1 m. un devis au plafond de 500 lignes se refait : 500 lignes, 500 numéros d’horloge (attendu : 500 | 500 | 500000)'
begin;
select public.essai_58_ancien(:N3, '2025-03-03 10:00:00+00', 850) \g /dev/null
select set_config('session_replication_role', 'replica', true) as r \gset
insert into public.devis_lignes (devis_id, ordre, type, designation, generation) select :N3, n, 'zone', 'Zone ' || n, n from generate_series(1, 500) n;
select set_config('session_replication_role', 'origin', true) as r \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:N3, :N1) is not null as fait \gset
select count(*) as lignes_attendu_500, count(distinct generation) as numeros_attendu_500, max(ordre) as dernier_ordre_attendu_500000
  from public.devis_lignes where devis_id = :N1;
rollback;


\echo ''
\echo '##### 2. LE JOUR DE L’ANCIEN, À L’HEURE DE PARIS #####'
\echo '--- 2 a. quatre anciens au bord de minuit de Paris, l’HIVER (UTC+1) et l’ÉTÉ (UTC+2) : une seconde avant, puis à minuit (attendu : t | t | t | t)'
begin;
select public.essai_58_ancien(('d5800000-0000-4000-8000-00000000020' || n)::uuid, x, 860 + n::integer)
  from unnest(array['2025-02-10 22:59:59+00', '2025-02-10 23:00:00+00', '2025-06-10 21:59:59+00', '2025-06-10 22:00:00+00']::timestamptz[])
       with ordinality u(x, n) \g /dev/null
set local role authenticated;
set local request.jwt.claim.sub = :A;
select count(public.refaire_devis(('d5800000-0000-4000-8000-00000000020' || n)::uuid, null)) as faits from generate_series(1, 4) n \gset
select bool_or(remplace_numero = 'DEV-2025-0861' and remplace_jour = '2025-02-10') as hiver_avant_minuit_attendu_t,
       bool_or(remplace_numero = 'DEV-2025-0862' and remplace_jour = '2025-02-11') as hiver_minuit_attendu_t,
       bool_or(remplace_numero = 'DEV-2025-0863' and remplace_jour = '2025-06-10') as ete_avant_minuit_attendu_t,
       bool_or(remplace_numero = 'DEV-2025-0864' and remplace_jour = '2025-06-11') as ete_minuit_attendu_t
  from public.devis where remplace_id is not null;
rollback;
\echo '--- 2 b. contre-épreuve : le fuseau est écrit UNE fois dans le déclencheur ; une copie DÉRIVÉE en UTC se trompe d’un jour à minuit, l’hiver et l’été (attendu : t | t)'
begin;
select (length(f) - length(replace(f, 'at time zone ''Europe/Paris''', ''))) / length('at time zone ''Europe/Paris''') = 1 as une_fois_attendu_t
  from (select pg_get_functiondef('public.tient_la_version_du_devis()'::regprocedure) f) g;
select replace(pg_get_functiondef('public.tient_la_version_du_devis()'::regprocedure), 'at time zone ''Europe/Paris''', 'at time zone ''UTC''')
\gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) is not null as f1, public.refaire_devis(:E2, :N2) is not null as f2 \gset
select (select remplace_jour from public.devis where id = :N1) = '2024-12-31' and (select remplace_jour from public.devis where id = :N2) = '2025-07-13'
         as la_veille_attendu_t;
rollback;


\echo ''
\echo '##### 3. LES REFUS #####'
\echo '--- 3 a. un visiteur (attendu : ERROR permission denied for function refaire_devis)'
begin;
set local role anon;
select public.refaire_devis(:S1, :N1);
rollback;
\echo '--- 3 b. OP027, la MÊME phrase : B sur le devis de A, le particulier P, un devis inventé ; aucune ligne laissée (attendu : t | t | t | t)'
begin;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
set local role authenticated;
set local request.jwt.claim.sub = :B;
select (t.code, t.message) = ('OP027', :'PH_OP027') as b_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :N1)) t;
set local request.jwt.claim.sub = :P;
select (t.code, t.message) = ('OP027', :'PH_OP027') as p_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :N1)) t;
set local request.jwt.claim.sub = :A;
select (t.code, t.message) = ('OP027', :'PH_OP027') as invente_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :INVENTE, :N1)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t;
rollback;
\echo '--- 3 c. OP036 non_valide : un brouillon (attendu : t | t)'
begin;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP036', 'non_valide', :'PH_NON_VALIDE') as non_valide_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S4, :N1)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t;
rollback;
\echo '--- 3 d. OP036 accepte : S1 noté accepté ; la réponse retirée, il se refait (attendu : t | t | t)'
begin;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:S1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
select (t.code, t.detail, t.message) = ('OP036', 'accepte', :'PH_ACCEPTE') as accepte_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :N1)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from public.devis_suites where devis_id = :S1;
select public.refaire_devis(:S1, :N1) -> 'existante' = 'false'::jsonb as reponse_retiree_attendu_t;
rollback;
\echo '--- 3 e. OP036 lien_autre : la fiche du client, la demande, ou l’urgence, passée à B (attendu : t | t | t | t)'
begin;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
select set_config('session_replication_role', 'replica', true) as r \gset
update public.clients set pro_id = :B where id = :C1;
select set_config('session_replication_role', 'origin', true) as r \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP036', 'lien_autre', :'PH_LIEN') as fiche_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :N1)) t;
reset role;
select set_config('session_replication_role', 'replica', true) as r \gset
update public.clients set pro_id = :A where id = :C1;
update public.quote_requests set professional_id = :B where id = :QA;
update public.sos_requests set professional_id = :B where id = :UA;
select set_config('session_replication_role', 'origin', true) as r \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP036', 'lien_autre', :'PH_LIEN') as demande_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E1, :N1)) t;
select (t.code, t.detail, t.message) = ('OP036', 'lien_autre', :'PH_LIEN') as urgence_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E2, :N1)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t;
rollback;
\echo '--- 3 f. OP036 demande_pleine : la demande de E1, puis l’urgence de E2, ont déjà VINGT devis ; à dix-neuf, la nouvelle version passe (attendu : t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (pro_id, quote_request_id, generation) select :A, :QA, 1 from generate_series(1, 19);
insert into public.devis (pro_id, sos_request_id, generation) select :A, :UA, 1 from generate_series(1, 19);
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP036', 'demande_pleine', :'PH_PLEINE') as demande_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E1, :N1)) t;
select (t.code, t.detail, t.message) = ('OP036', 'demande_pleine', :'PH_PLEINE') as urgence_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E2, :N1)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t;
delete from public.devis where id = (select id from public.devis where quote_request_id = :QA and statut = 'brouillon' limit 1);
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) -> 'existante' = 'false'::jsonb as a_dix_neuf_attendu_t;
rollback;
\echo '--- 3 g. OP036 blocage : P a bloqué A, puis A a bloqué P — par la demande et par l’urgence ; la phrase ne nomme aucun blocage (attendu : t | t | t | t | t)'
begin;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
insert into public.blocages (bloqueur_id, bloque_id) values (:P, :A);
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP036', 'blocage', :'PH_BLOCAGE') as par_la_demande_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E1, :N1)) t;
select (t.code, t.detail, t.message) = ('OP036', 'blocage', :'PH_BLOCAGE') as par_l_urgence_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E2, :N1)) t;
reset role;
delete from public.blocages where bloqueur_id = :P;
insert into public.blocages (bloqueur_id, bloque_id) values (:A, :P);
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail, t.message) = ('OP036', 'blocage', :'PH_BLOCAGE') as dans_l_autre_sens_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :E1, :N1)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t,
       position('bloc' in lower(:'PH_BLOCAGE')) = 0 as ne_nomme_aucun_blocage_attendu_t;
rollback;
\echo '--- 3 h. ce qui N’EST PAS refusé : un devis noté refusé, « à modifier », « à ranger », ou dont la validité est finie (attendu : t | t | t | t)'
begin;
select public.essai_58_ancien(:N3, '2025-03-03 10:00:00+00', 850) \g /dev/null
delete from storage.objects where bucket_id = 'devis' and name = :A || '/' || :S3 || '.pdf';
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite) values (:S1, :A, 'refuse'), (:S2, :A, 'a_modifier');
select public.rangement_du_devis(:S3) ->> 'zone' = 'a_ranger' and public.rangement_du_devis(:N3) ->> 'zone' = 'sans_suite' as le_decor_attendu_t;
select public.refaire_devis(:S1, null) -> 'existante' = 'false'::jsonb as refuse_attendu_t,
       public.refaire_devis(:S2, null) -> 'existante' = 'false'::jsonb as a_modifier_attendu_t,
       public.refaire_devis(:S3, null) -> 'existante' = 'false'::jsonb and public.refaire_devis(:N3, null) -> 'existante' = 'false'::jsonb
         as a_ranger_et_fini_attendu_t;
rollback;


\echo ''
\echo '##### 4. L’APPEL DIRECT, SANS `refaire_devis` #####'
\echo '--- 4 a. A envoie `remplace_numero` à la création : la requête ENTIÈRE est refusée (attendu : ERROR permission denied for table devis)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, remplace_id, remplace_numero, generation) values (:N1, :A, :S1, 'DEV-1999-0001', 1);
rollback;
\echo '--- 4 b. A envoie `remplace_jour` à la création (attendu : ERROR permission denied for table devis)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, remplace_id, remplace_jour, generation) values (:N1, :A, :S1, '1999-01-01', 1);
rollback;
\echo '--- 4 c. A modifie le lien d’un de ses brouillons (attendu : ERROR permission denied for table devis)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set remplace_id = :S1, generation = 100 where id = :S4;
rollback;
\echo '--- 4 d. A crée un devis VIDE relié à S1 : accepté, et c’est la BASE qui pose le numéro et le jour (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, remplace_id, generation) values (:N1, :A, :S1, 1);
select n.remplace_numero = a.numero as numero_de_l_ancien_attendu_t,
       n.remplace_jour = (a.remis_le at time zone 'Europe/Paris')::date as jour_de_l_ancien_attendu_t
  from public.devis n, public.devis a where n.id = :N1 and a.id = :S1;
\echo '--- 4 e. …et un second devis relié au MÊME ancien : l’index unique le refuse (attendu : t)'
select t.code = '23505' and t.message like '%idx_devis_remplace%' as une_seule_attendu_t
  from public.essai_58_tente(format('insert into public.devis (id, pro_id, remplace_id, generation) values (%L, %L, %L, 1)', :N2, :A, :S1)) t;
rollback;
\echo '--- 4 f. relié au devis de B, à un devis inventé, à un brouillon, à un devis noté accepté : la même réponse aux trois premiers (aucun oracle) (attendu : t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:S2, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
select bool_and((t.code, t.detail, t.message) = ('OP036', 'non_valide', :'PH_NON_VALIDE')) filter (where x = :SB) as de_b_attendu_t,
       bool_and((t.code, t.detail, t.message) = ('OP036', 'non_valide', :'PH_NON_VALIDE')) filter (where x = :INVENTE) as invente_attendu_t,
       bool_and((t.code, t.detail, t.message) = ('OP036', 'non_valide', :'PH_NON_VALIDE')) filter (where x = :S4) as brouillon_attendu_t,
       bool_and((t.code, t.detail, t.message) = ('OP036', 'accepte', :'PH_ACCEPTE')) filter (where x = :S2) as accepte_attendu_t
  from unnest(array[:SB, :INVENTE, :S4, :S2]) x,
       lateral public.essai_58_tente(format('insert into public.devis (id, pro_id, remplace_id, generation) values (%L, %L, %L, 1)', :N1, :A, x)) t;
rollback;
\echo '--- 4 g. même le PROPRIÉTAIRE de la table (l’éditeur SQL) n’impose ni le numéro ni le jour, et ne change pas le lien d’un brouillon (attendu : t | t)'
begin;
insert into public.devis (id, pro_id, remplace_id, remplace_numero, remplace_jour, generation)
values (:N1, :A, :S1, 'DEV-1999-0001', '1999-01-01', 1);
select remplace_numero = :'num_s1' and remplace_jour = (select (a.remis_le at time zone 'Europe/Paris')::date from public.devis a where a.id = :S1)
         as numero_impose_ignore_attendu_t from public.devis where id = :N1;
update public.devis set remplace_id = :S2, remplace_numero = 'DEV-1999-0002', remplace_jour = '1999-01-02', generation = 100 where id = :N1;
select (remplace_id, remplace_numero) = (:S1::uuid, :'num_s1')
         and remplace_jour = (select (a.remis_le at time zone 'Europe/Paris')::date from public.devis a where a.id = :S1) as lien_inchange_attendu_t
  from public.devis where id = :N1;
rollback;
\echo '--- 4 h. le lien d’un devis VALIDÉ : le figeage passe le premier (attendu : op003)'
begin;
select t.code as fige_attendu_op003
  from public.essai_58_tente(format('update public.devis set remplace_id = %L, remplace_numero = %L, remplace_jour = %L where id = %L',
                                    :S1, 'DEV-1999-0001', '1999-01-01', :S2)) t;
rollback;


\echo ''
\echo '##### 5. UNE SEULE NOUVELLE VERSION À LA FOIS #####'
\echo '--- 5 a. un second appel, avec un AUTRE identifiant, puis sans identifiant : la même version, `existante` à vrai ; une seule en base, ses lignes une seule fois (attendu : t | t | t | 1 | 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) = jsonb_build_object('id', :N1, 'statut', 'brouillon', 'existante', false) as premier_attendu_t;
select public.refaire_devis(:S1, :N2) = jsonb_build_object('id', :N1, 'statut', 'brouillon', 'existante', true) as autre_identifiant_attendu_t;
select public.refaire_devis(:S1, null) = jsonb_build_object('id', :N1, 'statut', 'brouillon', 'existante', true) as sans_identifiant_attendu_t;
select (select count(*) from public.devis where remplace_id = :S1) as versions_attendu_1,
       (select count(*) from public.devis_lignes where devis_id = :N1) as lignes_attendu_1;
rollback;
\echo '--- 5 b. aucun identifiant proposé : la base en choisit un (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, null) ->> 'id' as choisi \gset
select (select id from public.devis where remplace_id = :S1) = :'choisi' and :'choisi' <> :S1 as la_base_choisit_attendu_t;
rollback;
\echo '--- 5 c. l’identifiant de l’ANCIEN, celui d’un autre devis de A, celui du devis de B : refusés, aucune ligne laissée (attendu : t | t | t | t)'
begin;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) as avant \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code = '23514' and t.message like '%devis_remplace_check%' as l_ancien_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :S1)) t;
select t.code = '23505' and t.message like '%devis_pkey%' as un_autre_de_a_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :S2)) t;
select t.code = '23505' and t.message like '%devis_pkey%' as celui_de_b_attendu_t
  from public.essai_58_tente(format('select public.refaire_devis(%L, %L)', :S1, :SB)) t;
reset role;
select (select count(*) from public.devis) || '/' || (select count(*) from public.devis_lignes) = :'avant' as rien_laisse_attendu_t;
rollback;

\echo '--- 5 d. la version qui existe passe AVANT tout refus : l’ancien noté accepté depuis, ou un blocage posé depuis avec le client de la demande, ne la cachent pas (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as f1, public.refaire_devis(:E1, :N2) is not null as f2 \gset
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:S1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
insert into public.blocages (bloqueur_id, bloque_id) values (:A, :P);
select public.refaire_devis(:S1, null) = jsonb_build_object('id', :N1, 'statut', 'brouillon', 'existante', true) as accepte_depuis_attendu_t,
       public.refaire_devis(:E1, null) = jsonb_build_object('id', :N2, 'statut', 'brouillon', 'existante', true) as bloque_depuis_attendu_t;
rollback;


\echo ''
\echo '##### 6. LA SECONDE GARDE, À LA VALIDATION #####'
\echo '--- 6 a. S1 noté accepté pendant que sa nouvelle version se prépare : `valider_devis` la refuse par OP036 ancien_accepte, sans consommer de numéro ; la réponse retirée, elle prend le rang SUIVANT ; un accord noté APRÈS reste permis et ne la touche pas (attendu : t ×8)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as fait \gset
select count(*) = 0 as rien_ne_manque_attendu_t from public.motifs_refus_remise(:N1);
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:S1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
select public.apercu_du_devis(:N1) ->> 'empreinte' as en \gset
reset role;
select dernier as compteur from public.devis_compteurs where pro_id = :A and annee = extract(year from now() at time zone 'Europe/Paris') \gset
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (t.code, t.detail) = ('OP036', 'ancien_accepte') as refusee_attendu_t, t.message = format(:'PH_ANCIEN', :'num_s1', :'num_s1') as phrase_attendu_t
  from public.essai_58_tente(format('select public.valider_devis(%L, %L, %s)', :N1, :'en', :'RENDU')) t;
reset role;
select (select statut from public.devis where id = :N1) = 'brouillon' and not exists (select 1 from public.devis_figes where devis_id = :N1)
         as reste_un_brouillon_attendu_t,
       (select dernier from public.devis_compteurs where pro_id = :A and annee = extract(year from now() at time zone 'Europe/Paris')) = :compteur
         as aucun_numero_consomme_attendu_t;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from public.devis_suites where devis_id = :S1;
select (public.valider_devis(:N1, :'en', :RENDU) ->> 'rang')::integer = :compteur + 1 as rang_suivant_attendu_t;
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen)
values (:S1, :A, 'accepte', (now() at time zone 'Europe/Paris')::date, 'papier');
select public.rangement_du_devis(:S1) ->> 'zone' = 'accepte' as accord_note_apres_attendu_t,
       (select statut from public.devis where id = :N1) = 'remis' as la_version_reste_validee_attendu_t;
rollback;
-- « À modifier » est LE cas ordinaire d'une nouvelle version : une garde qui
-- oublierait `s.suite = 'accepte'` la rendrait impossible à valider (trouvé
-- par le banc de l'étape 2 : la parité et le cas 6 a restaient justes).
\echo '--- 6 b. ce qu’elle ne refuse PAS : l’ancien noté « à modifier », ou refusé, pendant que sa nouvelle version se prépare ; les deux se valident, l’une après l’autre (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as f1, public.refaire_devis(:S2, :N2) is not null as f2 \gset
insert into public.devis_suites (devis_id, pro_id, suite) values (:S1, :A, 'a_modifier'), (:S2, :A, 'refuse');
select public.apercu_du_devis(:N1) ->> 'empreinte' as en1, public.apercu_du_devis(:N2) ->> 'empreinte' as en2 \gset
select public.valider_devis(:N1, :'en1', :RENDU) -> 'deja' = 'false'::jsonb as a_modifier_attendu_t;
select public.valider_devis(:N2, :'en2', :RENDU) -> 'deja' = 'false'::jsonb as refuse_attendu_t;
rollback;


\echo ''
\echo '##### 7. LA VIE D’UNE VERSION #####'
\echo '--- 7 a. l’ancien supprimé quand la nouvelle est un BROUILLON : elle reste, avec le numéro et le jour ; la fiche dit qu’il n’existe plus, sans la clé `ancien` ; elle se valide (attendu : t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as fait \gset
select public.rangement_du_devis(:N1) -> 'fait_suite_a' -> 'existe' = 'true'::jsonb as il_existe_attendu_t;
select (remis_le at time zone 'Europe/Paris')::date as jour_s1 from public.devis where id = :S1 \gset
delete from public.devis where id = :S1;
select r -> 'fait_suite_a' = jsonb_build_object('id', :S1, 'numero', :'num_s1', 'jour', :'jour_s1', 'existe', false)
         as numero_et_jour_restent_attendu_t,
       not (r ? 'ancien') as sans_ancien_attendu_t
  from (select public.rangement_du_devis(:N1) as r) x;
select public.apercu_du_devis(:N1) ->> 'empreinte' as en \gset
select public.valider_devis(:N1, :'en', :RENDU) -> 'deja' = 'false'::jsonb as se_valide_attendu_t;
rollback;
-- Et, depuis 2c-5c (la photo en version 4), le bloc FIGÉ dit le numéro et le
-- jour de l'ancien, jamais son identifiant — pour toujours, l'ancien parti.
\echo '--- 7 b. l’ancien supprimé quand la nouvelle est VALIDÉE : aucun OP003, elle ne bouge pas ; refaire l’ancien disparu rend la version, son état compris ; son bloc figé dit le numéro et le jour de l’ancien, jamais son identifiant (attendu : t | t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (remis_le at time zone 'Europe/Paris')::date as jour_s1 from public.devis where id = :S1 \gset
select public.refaire_devis(:S1, :N1) is not null as fait \gset
select public.apercu_du_devis(:N1) ->> 'empreinte' as en \gset
select public.valider_devis(:N1, :'en', :RENDU) is not null as valide \gset
select public.refaire_devis(:S1, null) = jsonb_build_object('id', :N1, 'statut', 'remis', 'existante', true) as deja_validee_attendu_t;
select md5(n::text) as avant from public.devis n where n.id = :N1 \gset
delete from public.devis where id = :S1;
select (select md5(n::text) from public.devis n where n.id = :N1) = :'avant' as ne_bouge_pas_attendu_t,
       public.refaire_devis(:S1, null) = jsonb_build_object('id', :N1, 'statut', 'remis', 'existante', true) as ancien_disparu_attendu_t,
       (select (f.instantane #>> '{devis,remplace_numero}', f.instantane #>> '{devis,remplace_jour}') = (:'num_s1', :'jour_s1')
          from public.devis_figes f where f.devis_id = :N1) as le_bloc_dit_l_ancien_attendu_t,
       (select position(:S1 in f.instantane::text) = 0 from public.devis_figes f where f.devis_id = :N1) as sans_identifiant_attendu_t;
rollback;
\echo '--- 7 c. une chaîne de TROIS versions : refaire la première rend la deuxième ; celle du MILIEU supprimée, la première se refait et la troisième reste — chacune sa vie (attendu : t | t | t | 2)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as fait \gset
select public.apercu_du_devis(:N1) ->> 'empreinte' as en \gset
select public.valider_devis(:N1, :'en', :RENDU) ->> 'numero' as num_n1 \gset
select public.refaire_devis(:N1, :N2) = jsonb_build_object('id', :N2, 'statut', 'brouillon', 'existante', false) as la_troisieme_attendu_t;
select public.refaire_devis(:S1, null) ->> 'id' = :N1 as la_premiere_rend_la_deuxieme_attendu_t;
delete from public.devis where id = :N1;
select public.refaire_devis(:S1, :N3) = jsonb_build_object('id', :N3, 'statut', 'brouillon', 'existante', false)
         and (select remplace_numero from public.devis where id = :N2) = :'num_n1' as milieu_supprime_attendu_t;
select count(*) as versions_attendu_2 from public.devis where remplace_id is not null;
rollback;
\echo '--- 7 d. la nouvelle version supprimée : l’ancien se refait, avec un AUTRE identifiant (attendu : DELETE 1, puis t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as fait \gset
delete from public.devis where id = :N1;
select public.refaire_devis(:S1, :N2) = jsonb_build_object('id', :N2, 'statut', 'brouillon', 'existante', false) as refait_attendu_t;
rollback;
\echo '--- 7 e. le client de la demande supprime SON compte : les liens passent à vide sur l’ancien ET sur sa nouvelle version, qui reste reliée à l’ancien (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) is not null as fait \gset
select (select quote_request_id from public.devis where id = :N1) = :QA as lien_recopie_attendu_t;
set local request.jwt.claim.sub = :P;
select public.preparer_suppression_compte() is not null as parti \gset
reset role;
select bool_and(quote_request_id is null) and count(*) = 2
         and (select remplace_id from public.devis where id = :N1) = :E1 as les_deux_restent_attendu_t
  from public.devis where id in (:E1, :N1);
rollback;
\echo '--- 7 f. l’artisan supprime SON compte, avec une version validée, un brouillon et une réponse notée : rien ne reste (attendu : 0 | 0 | 0 | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as f1, public.refaire_devis(:S2, :N2) is not null as f2 \gset
select public.apercu_du_devis(:N1) ->> 'empreinte' as en \gset
select public.valider_devis(:N1, :'en', :RENDU) is not null as valide \gset
insert into public.devis_suites (devis_id, pro_id, suite) values (:S1, :A, 'refuse');
select public.preparer_suppression_compte() is not null as parti \gset
reset role;
select (select count(*) from public.devis where pro_id = :A) as devis_attendu_0,
       (select count(*) from public.devis_lignes l where not exists (select 1 from public.devis d where d.id = l.devis_id)) as lignes_attendu_0,
       (select count(*) from public.devis_suites where pro_id = :A) as reponses_attendu_0,
       (select count(*) from public.devis_compteurs where pro_id = :A) as compteurs_attendu_0;
rollback;
\echo '--- 7 g. l’export de A : le lien, le numéro et le jour sortent avec la nouvelle version ; celui de B n’a rien de A (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) is not null as fait \gset
select exists (select 1 from jsonb_array_elements(public.mes_donnees() -> 'devis_emis') x
                where (x ->> 'id', x ->> 'remplace_id', x ->> 'remplace_numero', x ->> 'remplace_jour') = (:N1, :E1, 'DEV-2025-0801', '2025-01-01'))
         as export_de_a_attendu_t;
set local request.jwt.claim.sub = :B;
select not exists (select 1 from jsonb_array_elements(public.mes_donnees() -> 'devis_emis') x where x ->> 'pro_id' = :A) as export_de_b_attendu_t;
rollback;


\echo ''
\echo '##### 8. L’HORLOGE : UN TÉLÉPHONE EN RETARD D’UNE HEURE #####'
\echo '--- 8. la copie porte l’heure du SERVEUR. Le téléphone lit l’horloge, écrit « lue + 1 » : l’en-tête, une ligne copiée, une ligne neuve passent ; s’il numérote d’après SON heure, en retard : OP015 (attendu : UPDATE 1, UPDATE 1, INSERT 0 1, puis t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as fait \gset
select generation as lue from public.devis where id = :N1 \gset
update public.devis set objet = 'Salle de bain, seconde version', generation = :lue + 1 where id = :N1;
update public.devis_lignes set prix_unitaire_centimes = 90000, generation = :lue + 2 where devis_id = :N1;
insert into public.devis_lignes (devis_id, ordre, type, designation, generation) values (:N1, 2000, 'reserve', 'Sous réserve du support', :lue + 3);
select t.code = 'OP015' as en_retard_attendu_t
  from public.essai_58_tente(format('update public.devis set objet = %L, generation = %s where id = %L', 'Trop tard', :lue - 3600000, :N1)) t;
select objet = 'Salle de bain, seconde version' and total_ht_centimes = 90000 and generation = :lue + 3 as tout_est_la_attendu_t
  from public.devis where id = :N1;
rollback;


\echo ''
\echo '##### 9. « MES DEVIS » ET LA FICHE #####'
-- Huit anciens K1 à K8 : ceux qui COURENT sont validés aujourd'hui, ceux qui
-- sont FINIS le 03/03/2025 (30 jours) ; chacun avec, ou sans, sa version.
\echo '--- 9 a. la case de l’ANCIEN selon sa version : elle ne retire pas une offre qui court ; elle range un « à modifier » fini, une fois VALIDÉE ; elle ne change rien à un refus (attendu : t, puis t | t)'
begin;
select public.essai_58_ancien(('d5800000-0000-4000-8000-00000000030' || n)::uuid,
                              case when n in (1, 2, 7) then now() else '2025-03-03 10:00:00+00' end, 900 + n)
  from generate_series(1, 8) n \g /dev/null
insert into public.devis_suites (devis_id, pro_id, suite)
select ('d5800000-0000-4000-8000-00000000030' || n)::uuid, :A, case when n = 8 then 'refuse' else 'a_modifier' end
  from unnest(array[5, 6, 7, 8]) n;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select count(public.refaire_devis(('d5800000-0000-4000-8000-00000000030' || n)::uuid, ('d5800000-0000-4000-8000-00000000040' || n)::uuid)) as faites
  from unnest(array[1, 2, 4, 5, 6, 7, 8]) n \gset
reset role;
select public.essai_58_remettre(('d5800000-0000-4000-8000-00000000040' || n)::uuid, now(), 920 + n) from unnest(array[2, 6, 7, 8]) n \g /dev/null
set local role authenticated;
set local request.jwt.claim.sub = :A;
select k.n as k, k.situation, public.rangement_du_devis(('d5800000-0000-4000-8000-00000000030' || k.n)::uuid) ->> 'zone' as case_de_l_ancien,
       public.rangement_du_devis(('d5800000-0000-4000-8000-00000000030' || k.n)::uuid) ->> 'zone' = k.attendue as juste_attendu_t
  from (values (1, 'court, version en brouillon', 'en_attente'), (2, 'court, version validée', 'en_attente'),
               (3, 'fini, sans version', 'sans_suite'), (4, 'fini, version en brouillon', 'sans_suite'),
               (5, 'à modifier, fini, version en brouillon', 'a_modifier'), (6, 'à modifier, fini, version validée', 'sans_suite'),
               (7, 'à modifier, court, version validée', 'a_modifier'), (8, 'refusé, fini, version validée', 'refuse')) k(n, situation, attendue)
 order by k.n;
\echo '--- 9 b. pour CHAQUE devis de A — vingt et un, dont huit versions, l’une d’un ancien disparu —, la fiche dit ce que la liste dit, plus la clé `ancien`, là où il y a une version ET un ancien, nulle part ailleurs ; les sept totaux comptent ces mêmes cases, et la liste va case par case (attendu : 21 | t | t | t | t | t)'
select public.refaire_devis(:S3, :N3) is not null as fait \gset
delete from public.devis where id = :S3;
select count(*) as devis_attendu_21,
       bool_and(l.devis -> 'rangement' = public.rangement_du_devis((l.devis ->> 'id')::uuid) - 'ancien') as fiche_et_liste_attendu_t,
       bool_and(not (l.devis -> 'rangement' ? 'ancien')) as liste_sans_ancien_attendu_t,
       bool_and((public.rangement_du_devis((l.devis ->> 'id')::uuid) ? 'ancien')
                = (l.devis ->> 'remplace_id' is not null and l.devis ->> 'id' <> :N3)) as ancien_a_sa_place_attendu_t
  from public.mes_devis_en_liste() l;
with l as (select n, x.devis, x.devis -> 'rangement' ->> 'zone' as zone from public.mes_devis_en_liste() with ordinality x(devis, etat, n)),
     z as (select c.zone, c.rang, (select count(*) from l where l.zone = c.zone) as nombre
             from unnest(array['a_ranger', 'brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite']) with ordinality c(zone, rang))
select bool_and(l.devis -> 'totaux' = (select jsonb_object_agg(z.zone, z.nombre) from z)) as totaux_attendu_t,
       (select bool_and(e.rang >= e.avant) from (select z.rang, lag(z.rang, 1, z.rang) over (order by m.n) as avant from l m join z using (zone)) e)
         as case_par_case_attendu_t
  from l;
\echo '--- 9 c. les deux liens : la version en brouillon sans numéro ni jour, la version validée avec les siens ; l’ancien par son numéro et son jour ; un devis sans lien n’en a aucun (attendu : t | t | t | t)'
select public.rangement_du_devis('d5800000-0000-4000-8000-000000000301') -> 'version_plus_recente'
         = '{"id": "d5800000-0000-4000-8000-000000000401", "numero": null, "statut": "brouillon", "jour": null}'::jsonb as en_brouillon_attendu_t,
       (select public.rangement_du_devis('d5800000-0000-4000-8000-000000000306') -> 'version_plus_recente'
                 = jsonb_build_object('id', v.id, 'numero', v.numero, 'statut', 'remis', 'jour', (v.remis_le at time zone 'Europe/Paris')::date)
          from public.devis v where v.id = 'd5800000-0000-4000-8000-000000000406') as validee_attendu_t,
       public.rangement_du_devis('d5800000-0000-4000-8000-000000000406') -> 'fait_suite_a'
         = '{"id": "d5800000-0000-4000-8000-000000000306", "numero": "DEV-2025-0906", "jour": "2025-03-03", "existe": true}'::jsonb as fait_suite_attendu_t,
       (select r -> 'version_plus_recente' = 'null'::jsonb and r -> 'fait_suite_a' = 'null'::jsonb
          from (select public.rangement_du_devis(:S2) as r) x) as sans_lien_attendu_t;
rollback;
\echo '--- 9 d. la clé `ancien` : ce que E1 avait et que sa version ne reprend pas, E2 n’a rien ; la même après un SECOND appel ; elle suit la réponse notée sur l’ancien (attendu : t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:E1, :N1) is not null as f1, public.refaire_devis(:E2, :N2) is not null as f2 \gset
select public.rangement_du_devis(:N1) -> 'ancien' = '{"accepte": false, "neuf": true, "signature": true, "urgences": 2}'::jsonb as e1_attendu_t,
       public.rangement_du_devis(:N2) -> 'ancien' = '{"accepte": false, "neuf": false, "signature": false, "urgences": 0}'::jsonb as e2_attendu_t;
select public.refaire_devis(:E1, null) -> 'existante' = 'true'::jsonb as second_appel \gset
insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) values (:E2, :A, 'accepte', '2025-07-20', 'message');
select :'second_appel'::boolean and public.rangement_du_devis(:N1) -> 'ancien' = '{"accepte": false, "neuf": true, "signature": true, "urgences": 2}'::jsonb
         as apres_le_second_appel_attendu_t,
       public.rangement_du_devis(:N2) -> 'ancien' = '{"accepte": true, "neuf": false, "signature": false, "urgences": 0}'::jsonb as note_accepte_attendu_t;
rollback;


\echo ''
\echo '##### 10. SANS LA RLS : LES GARDES ÉCRITES DANS LES LECTURES #####'
-- UNE ENVELOPPE SECURITY DEFINER (la méthode des essais 49-instantane et
-- 57) : sous elle la RLS ne joue plus, et les gardes écrites dans les
-- fonctions sont la SEULE barrière. Les copies sans les gardes sont DÉRIVÉES
-- de la vraie fonction, jamais recopiées ; chaque texte remplacé est d'abord
-- compté. Tout part avec la transaction.
\echo '--- 10 a. dans les vraies fonctions, chaque garde est écrite le nombre de fois attendu (attendu : 2 | 2 | 1 | 1)'
select (length(r) - length(replace(r, 'public.est_mon_entreprise(d.pro_id)', ''))) / length('public.est_mon_entreprise(d.pro_id)') as l_ancien_attendu_2,
       (length(r) - length(replace(r, 'public.est_mon_entreprise(v.pro_id)', ''))) / length('public.est_mon_entreprise(v.pro_id)') as la_version_attendu_2,
       (length(f) - length(replace(f, 'and v.pro_id = d.pro_id', ''))) / length('and v.pro_id = d.pro_id') as fiche_version_attendu_1,
       (length(f) - length(replace(f, 'and a.pro_id = d.pro_id', ''))) / length('and a.pro_id = d.pro_id') as fiche_ancien_attendu_1
  from (select pg_get_functiondef('public.refaire_devis(uuid, uuid)'::regprocedure) r,
               pg_get_functiondef('public.rangement_du_devis(uuid)'::regprocedure) f) g;
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.refaire_devis(:S1, :N1) is not null as fait \gset
reset role;
create function public.essai_env_refaire(p uuid) returns jsonb
  language sql security definer set search_path = public as $$ select public.refaire_devis(p, null) $$;
select replace(replace(replace(pg_get_functiondef('public.refaire_devis(uuid, uuid)'::regprocedure),
                               'public.refaire_devis(', 'public.essai_refaire_sans_garde('),
                       'public.est_mon_entreprise(d.pro_id)', 'true'), 'public.est_mon_entreprise(v.pro_id)', 'true'),
       'create function public.essai_env_sans_garde(p uuid) returns jsonb language sql security definer '
         || 'set search_path = public as $e$ select public.essai_refaire_sans_garde(p, null) $e$',
       'grant execute on function public.essai_env_refaire(uuid), public.essai_env_sans_garde(uuid) to authenticated'
\gexec
set local role authenticated;
set local request.jwt.claim.sub = :B;
\echo '--- 10 b. par l’enveloppe, B ne refait pas le devis de A, et n’apprend pas la version qui existe : OP027 les deux fois (attendu : t | t)'
select bool_and((t.code, t.message) = ('OP027', :'PH_OP027')) filter (where x = :S2) as sans_version_attendu_t,
       bool_and((t.code, t.message) = ('OP027', :'PH_OP027')) filter (where x = :S1) as avec_une_version_attendu_t
  from unnest(array[:S1, :S2]) x, lateral public.essai_58_tente(format('select public.essai_env_refaire(%L)', x)) t;
\echo '--- 10 c. la copie SANS les gardes : B apprend la version de A, et refait un devis de A — c’est ce qu’elles protègent (attendu : t | t)'
select public.essai_env_sans_garde(:S1) ->> 'id' = :N1 as b_apprend_la_version_attendu_t,
       public.essai_env_sans_garde(:S2) -> 'existante' = 'false'::jsonb as b_refait_le_devis_de_a_attendu_t;
rollback;
\echo '--- 10 d. un lien FORCÉ d’un devis de B vers un devis de A, sous des enveloppes : B lit « il n’existe plus », sans `ancien`, sur la fiche et dans la liste ; A n’y voit aucune version, ni sur la fiche ni dans la liste (attendu : t | t | t | t | t)'
begin;
select set_config('session_replication_role', 'replica', true) as r \gset
insert into public.devis (id, pro_id, objet, remplace_id, remplace_numero, remplace_jour, generation)
values (:N1, :B, 'Lien forcé', :S3, 'DEV-1999-0009', '1999-01-01', 1);
select set_config('session_replication_role', 'origin', true) as r \gset
create function public.essai_env_rangement(p uuid) returns jsonb
  language sql security definer set search_path = public as $$ select public.rangement_du_devis(p) $$;
create function public.essai_env_liste() returns setof jsonb
  language sql security definer set search_path = public as $$ select l.devis from public.mes_devis_en_liste() l $$;
select replace(replace(replace(pg_get_functiondef('public.rangement_du_devis(uuid)'::regprocedure),
                               'public.rangement_du_devis(', 'public.essai_rangement_sans_filtre('),
                       'and v.pro_id = d.pro_id', ''), 'and a.pro_id = d.pro_id', ''),
       'create function public.essai_env_sans_filtre(p uuid) returns jsonb language sql security definer '
         || 'set search_path = public as $e$ select public.essai_rangement_sans_filtre(p) $e$',
       'grant execute on function public.essai_env_rangement(uuid), public.essai_env_liste(), public.essai_env_sans_filtre(uuid) to authenticated'
\gexec
set local role authenticated;
set local request.jwt.claim.sub = :B;
select r -> 'fait_suite_a' -> 'existe' = 'false'::jsonb as b_ne_l_apprend_pas_attendu_t, not (r ? 'ancien') as sans_ancien_attendu_t
  from (select public.essai_env_rangement(:N1) as r) x;
select l -> 'rangement' -> 'fait_suite_a' -> 'existe' = 'false'::jsonb as liste_de_b_attendu_t from public.essai_env_liste() l where l ->> 'id' = :N1;
set local request.jwt.claim.sub = :A;
select public.essai_env_rangement(:S3) -> 'version_plus_recente' = 'null'::jsonb as fiche_de_a_attendu_t,
       (select l -> 'rangement' -> 'version_plus_recente' = 'null'::jsonb from public.essai_env_liste() l where l ->> 'id' = :S3) as liste_de_a_attendu_t;
\echo '--- 10 e. la copie SANS les filtres par entreprise : A voit la « version » de B, et B l’ancien de A (attendu : t | t)'
select public.essai_env_sans_filtre(:S3) -> 'version_plus_recente' ->> 'id' = :N1 as a_voit_b_attendu_t;
set local request.jwt.claim.sub = :B;
select r -> 'fait_suite_a' -> 'existe' = 'true'::jsonb and r ? 'ancien' as b_voit_a_attendu_t from (select public.essai_env_sans_filtre(:N1) as r) x;
rollback;


\echo ''
\echo '##### 11. LE CATALOGUE #####'
\echo '--- 11 a. `refaire_devis` : une seule signature ; `volatile`, `security invoker`, son `search_path` ; exécutable par `authenticated`, jamais par `anon` ni PUBLIC (attendu : 1 | t | t | t)'
select count(*) as signatures_attendu_1,
       bool_and(p.oid = 'public.refaire_devis(uuid, uuid)'::regprocedure and p.prorettype = 'jsonb'::regtype and p.provolatile = 'v'
                and not p.prosecdef and p.proconfig = array['search_path=public']) as forme_attendu_t,
       bool_and(has_function_privilege('authenticated', p.oid, 'execute')) as artisan_attendu_t,
       bool_and(not has_function_privilege('anon', p.oid, 'execute')
                and not exists (select 1 from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a where a.grantee = 0)) as ni_anon_ni_public_attendu_t
  from pg_proc p where p.pronamespace = 'public'::regnamespace and p.proname = 'refaire_devis';
\echo '--- 11 b. le déclencheur du lien : `security invoker`, appelable par personne ; avant l’insertion ET toute modification, ligne par ligne, sans condition (attendu : t | t | t)'
select not p.prosecdef and p.proconfig = array['search_path=public'] as invoker_attendu_t,
       not has_function_privilege('authenticated', p.oid, 'execute') and not has_function_privilege('anon', p.oid, 'execute') as appelable_par_personne_attendu_t,
       t.tgtype & 2 = 2 and t.tgtype & 1 = 1 and t.tgtype & 4 = 4 and t.tgtype & 16 = 16 and t.tgtype & 8 = 0
         and t.tgattr = ''::int2vector and t.tgqual is null and t.tgenabled = 'O' as avant_toute_ecriture_attendu_t
  from pg_proc p join pg_trigger t on t.tgfoid = p.oid
 where p.oid = 'public.tient_la_version_du_devis()'::regprocedure and t.tgrelid = 'public.devis'::regclass;
\echo '--- 11 c. l’ordre RÉEL des déclencheurs d’avant : le figeage, le lien vers l’ancien, le nettoyage, le lien d’origine (attendu : t)'
select string_agg(tgname, ' → ' order by tgname) as ordre,
       array_agg(tgname order by tgname) = array['trg_fige_le_devis', 'trg_tient_la_version_du_devis', 'trg_tient_le_devis', 'trg_tient_le_lien_du_devis']::name[]
         as ordre_attendu_t
  from pg_trigger where tgrelid = 'public.devis'::regclass and not tgisinternal and tgtype & 2 = 2;
\echo '--- 11 d. la contrainte et l’index, EN ENTIER : les trois ensemble ou aucune, jamais soi-même ; UNIQUE et PARTIEL (attendu : t | t)'
select pg_get_constraintdef(oid) as contrainte,
       pg_get_constraintdef(oid) = 'CHECK ((((remplace_id IS NULL) AND (remplace_numero IS NULL) AND (remplace_jour IS NULL)) OR ((remplace_id IS NOT NULL) AND (remplace_numero IS NOT NULL) AND (remplace_jour IS NOT NULL) AND (remplace_id <> id))))'
         and convalidated as contrainte_attendu_t
  from pg_constraint where conrelid = 'public.devis'::regclass and conname = 'devis_remplace_check';
select pg_get_indexdef(indexrelid) as index_entier,
       pg_get_indexdef(indexrelid) = 'CREATE UNIQUE INDEX idx_devis_remplace ON public.devis USING btree (remplace_id) WHERE (remplace_id IS NOT NULL)'
         and indisvalid as index_attendu_t
  from pg_index where indexrelid = 'public.idx_devis_remplace'::regclass;
\echo '--- 11 e. les droits de colonne : `remplace_id` à la création SEULEMENT ; les deux copies, jamais ; rien pour `anon` (attendu : t | t | t)'
select has_column_privilege('authenticated', 'public.devis', 'remplace_id', 'insert')
         and not has_column_privilege('authenticated', 'public.devis', 'remplace_id', 'update') as le_lien_attendu_t,
       not has_column_privilege('authenticated', 'public.devis', 'remplace_numero', 'insert, update')
         and not has_column_privilege('authenticated', 'public.devis', 'remplace_jour', 'insert, update') as les_copies_attendu_t,
       not exists (select 1 from unnest(array['remplace_id', 'remplace_numero', 'remplace_jour']) c
                    where has_column_privilege('anon', 'public.devis', c, 'select, insert, update, references')) as anon_rien_attendu_t;
-- CHANGÉ EN LE DISANT le 02/01/2027 (2c-5c, E1 — la photo en version 4) :
-- `instantane_du_devis` entre dans la liste, parce que la photo dit le
-- numéro et le jour de l'ancien. Elle ne nomme jamais l'IDENTIFIANT :
-- il ne s'imprime pas, et figé il survivrait à la suppression de l'ancien.
\echo '--- 11 f. les SEULES fonctions qui nomment le lien, et aucune n’est `security definer` : `tient_le_devis`, `fige_le_devis` et `valider_devis` ne le connaissent pas ; la photo lit le numéro et le jour, jamais l’identifiant (attendu : t | t | t)'
select string_agg(proname, ', ' order by proname) as fonctions,
       array_agg(proname order by proname) = array['instantane_du_devis', 'mes_devis_en_liste', 'rangement_du_devis', 'refaire_devis', 'tient_la_version_du_devis']::name[] as liste_fermee_attendu_t,
       bool_and(not prosecdef) as aucune_definer_attendu_t,
       bool_and(position('remplace_id' in prosrc) = 0) filter (where proname = 'instantane_du_devis') as photo_sans_identifiant_attendu_t
  from pg_proc where pronamespace = 'public'::regnamespace and position('remplace_' in prosrc) > 0;

\echo ''
\echo '##### FIN — 4 refus attendus #####'
