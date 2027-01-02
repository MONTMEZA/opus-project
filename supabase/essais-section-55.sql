-- ==========================================================================
--  ESSAIS DE LA SECTION 55 — la validation d'un devis : le numéro, la photo
--  figée, et plus rien ne bouge (lot 2c, étape 2c-3b-1, cahier 2c-3b v2,
--  §3.11)
--
--  À rejouer sur un PostgreSQL NEUF, après local-prelude.sql et schema.sql
--  (deux fois), DEPUIS LA RACINE DU DÉPÔT (le cas 20 rejoue schema.sql par
--  `\ir`, relatif à CE fichier) :
--
--    psql -d opus -v ON_ERROR_STOP=0 -v VERBOSITY=verbose -f supabase/essais-section-55.sql
--
--  `npm run essais-sql` le fait tout seul, et juge sa sortie par son oracle
--  (supabase/essais-attendus/essais-section-55.txt). Les CINQ procédures à
--  deux sessions (P1 à P4 b : deux validations du même devis, deux devis de
--  la même entreprise, une ligne écrite pendant la validation, la validation
--  contre la suppression du compte dans les DEUX ordres — P4 b, sur un devis
--  lié, après la relecture CON-1) ne tiennent pas dans un seul `psql -f` :
--  elles sont écrites dans scripts/jouer-essais-sql.mjs (PROCEDURES_A_DEUX),
--  avec leur décor et leur oracle EN VALEURS.
--
--  Méthode : celle de tous les essais du projet. Chaque cas est dans son
--  propre `begin … rollback`, SAUF la validation de D1 (cas 2), committée :
--  la plupart des cas suivants ont besoin d'un devis VALIDÉ. Le rôle et
--  l'identité se posent par `set local`, chacun dans son propre ordre,
--  JAMAIS dans un bloc `do`. Chaque titre qui refuse annonce « (attendu :
--  ERROR … ) », et `npm run essais-sql` revérifie chaque annonce (l'audit) ;
--  le code ET la phrase de chaque refus d'OPUS (un code `OP…`) sont jugés EN
--  SQL (`:LAST_ERROR_SQLSTATE`, `:LAST_ERROR_MESSAGE`) ; les refus 42501
--  (cas 9 f à 9 h, 15 a à 15 d) sont jugés par l'oracle, qui compare le
--  message ENTIER de chaque erreur (relecture CTL-9). L'essai écrit lui-même,
--  à la fin, son compte de refus : le compte vu doit l'égaler.
--
--  AUCUN ORACLE NE PORTE UN NUMÉRO NI UNE ANNÉE (critique CT-2) : le numéro
--  imprime l'année, et un oracle « DEV-2026-0001 » rougirait le 01/01/2027
--  sur un dépôt immobile. La SESSION compare (`numero = 'DEV-' || l'année de
--  Paris || '-0001'`) et l'oracle ne voit qu'un booléen. Un refus dont la
--  phrase porte le numéro (« Ce devis est déjà validé (n° …) ») ne passe donc
--  JAMAIS par une erreur de psql, qui l'écrirait dans la sortie : il est
--  attrapé par `essai_55_tente`, une fonction de CET essai qui rend le code,
--  la phrase et le contexte d'une erreur, et la session juge la phrase. Les
--  instants fixés (cas 18) sont des dates PASSÉES ; la seule date future
--  écrite ici est 2999 (la fin d'une assurance), lointaine.
--
--  CE QUE CE FICHIER PROUVE, ET POURQUOI CHAQUE CAS EST LÀ
--  -------------------------------------------------------
--    0   la donnée EXISTE : trois brouillons de A dont la liste « Pour le
--        remettre » est VIDE (sinon chaque validation rendrait OP030), la
--        demande de P et l'urgence de Q adressées à A, B et son assurance,
--        les fichiers du stockage ;
--    1   l'aperçu en UN appel : cinq clés, l'empreinte recalculée égale, le
--        statut « essai », la liste fermée des rendus ; la liste « Pour le
--        remettre » dans l'ordre de `motifs_refus_remise` ;
--    2   A valide D1 (committé) : le numéro de l'année de Paris, rang 1 ; le
--        devis « remis » et ses quatre colonnes ; le bloc (14 clés, version
--        3, l'empreinte vue, « essai », la paire acceptée) ; le compteur à
--        1 ; 2 e et 2 f :
--        l'EXPORT de A porte ce bloc et ce compteur, celui de B rien
--        (relecture CTL-5 : aucun essai n'exécutait le contenu de ces deux
--        clés) ;
--    3   la même validation, une seconde fois : `deja`, le même numéro, la
--        même date, rien de récrit ; 3 bis : le superutilisateur ne fait pas
--        NAÎTRE un devis validé (BS-13) ;
--    4   une AUTRE empreinte sur D1 validé : OP003, avec son numéro ;
--    5   D2 : le rang 2 ;
--    6   OP028 : (4, 5) ; 6 bis : (5, 5), les versions de l'application
--        d'avant 2c-3b-2, refusées ; la paire acceptée, validée ; 6 bis c :
--        l'ORDRE de la paire, sur deux nombres différents ;
--    7   OP029 : D3 changé après l'aperçu ;
--    8   OP030 : « 1 point », puis « 2 points » (DR-M2) ;
--    9   le figeage, en `authenticated` : le devis, ses lignes (insérer,
--        modifier, supprimer), le lien du client à la main — OP003 ; le
--        statut, le numéro, le bloc — 42501 (hors des droits) ;
--    10  les portes : la fiche client supprimée, les comptes de P et Q
--        supprimés (les liens passent à vide, le devis reste validé) ; un
--        devis validé supprimé (Q2) — le compteur reste, le rang n'est
--        jamais redonné ; le compte de A supprimé — tout part ;
--    11  le superutilisateur : un statut « remis » sans bloc, un bloc
--        modifié, un bloc retiré seul, un compteur qui recule ou se retire —
--        OP003 ; les colonnes du DOCUMENT d'un bloc passent ; la date et
--        l'année d'un devis validé s'accordent (`devis_remis_check`) ;
--        11 b quater : CHAQUE autre colonne du bloc, la liste lue dans le
--        catalogue (relecture CTL-2) ; 11 d quater : un compteur qui change
--        d'année ou d'entreprise (CTL-3) ; 11 g : un bloc posé à la main
--        PUIS le statut — refusé sans compteur, et un bloc à une empreinte
--        quelconque ne naît pas (SEC-1) ; 11 h : un bloc égaré sur un
--        brouillon se retire, et la vraie validation passe ensuite ;
--    12  B sur le devis VALIDÉ de A, une empreinte fausse : OP027, et la
--        phrase ne porte AUCUN numéro (CT-3) ; sur un brouillon de A ; B ne
--        lit ni bloc ni compteur ;
--    13  OP031 dans le BON ordre (rattacher, PUIS bloquer — BS-11) ; 13 bis :
--        les DEUX liens, par `union` (BS-3) ;
--    14  OP032 : le logo absent, un PDF, trop lourd (BS-14) ; une attestation
--        absente ; un logo présent : validé, le chemin dans le bloc ;
--        `collate "C"` dans le texte (BS-9) ;
--    15  un visiteur : 42501 ;
--    16  le catalogue : volatilités, `definer`, réglages, droits, l'ordre des
--        déclencheurs, les index PARTIELS (BS-5), le premier ordre de la
--        validation (BS-1) ;
--    17  des copies DÉRIVÉES de la vraie fonction (`pg_get_functiondef` +
--        `replace` + `\gexec`, jamais recopiées) : ce que chaque barrière
--        tient vraiment (CT-3, BS-2) ;
--    18  le jour de Paris, à des instants FIXÉS de part et d'autre d'un
--        minuit de Paris, en hiver (l'année change) et en été ;
--    19  le compteur n'est jamais `max(rang) + 1` ;
--    20  le rattrapage de 49.6 ter n'écrit pas un devis validé : `\ir
--        schema.sql`, jamais une copie du bloc ;
--    21  le 10 000e numéro ;
--    22  la porte D11 ne laisse passer QUE les liens, et seulement vers
--        vide — les TROIS liens : le client (22 bis), la demande et
--        l'urgence (22 quater, 22 quinquies : relecture CTL-1) ;
--    23  ce que seule la forme entière de `valider_devis` gardait (relecture
--        CTL-4) : un logo JPEG validé, un logo à la borne de l'espace
--        `logos` validé, une attestation cherchée dans le BON espace, une
--        empreinte vide (OP029, jamais 23502), OP030 avant OP029, une
--        composition hors de la liste (OP028), le blocage d'un TIERS sans
--        effet ;
--    24  (2c-3b-3, relecture SEC-2) un devis validé ne bouge plus quand un
--        lien passe à vide : ni sa date de modification, ni ses totaux — et
--        sa ventilation ne se récrit plus, même par l'éditeur SQL, ni ne
--        s'en va vers un brouillon (24 a bis, le banc de 2c-3b-3).
--
--  LA GARDE DE MINUIT (relecture CON-5, posée en 2c-3b-3) : le cas 2
--  COMMITTE la validation de D1, et les cas 5 et 10 attendent les rangs
--  SUIVANTS « de l'année de Paris ». Si un minuit de Paris tombait entre
--  eux, D2 recevrait le rang 1 de l'année suivante, et l'essai rougirait sur
--  un dépôt juste (un e-mail « Run failed » au propriétaire). À moins de
--  15 s du prochain minuit de Paris, l'essai attend qu'il soit passé de
--  15 s — le calcul d'`apresMinuitDeParis` (scripts/jouer-essais-sql.mjs),
--  que les procédures P1 à P4 ont déjà. Sa sortie part dans /dev/null : la
--  sortie figée ne change pas.
--
--  Les SIRET sont FICTIFS (000055004 et 000055012, clés de Luhn justes,
--  absents de tous les essais) ; les comptes sont préfixés a5500000.
-- ==========================================================================

\set QUIET on
\pset pager off

-- LA PAIRE (composition, gabarit) QUE LA BASE ACCEPTE SE LIT, elle ne s'écrit
-- pas (2c-5c, E0a) : une version de la page qui monte change
-- `rendus_acceptes()` seul, et cet essai continue d'éprouver ce qu'il
-- éprouve. `:RENDU` : les deux nombres, séparés par une virgule ; psql ne
-- remplace rien à l'intérieur d'une chaîne : dans un `format('…')`, c'est
-- `%s` et `:'RENDU'`.
-- Restent écrits EN DUR, exprès : la liste fermée des rendus (cas 1), les
-- paires REFUSÉES (cas 6, 6 bis et 23 f), et celles qu'une main pose dans
-- `devis_figes` (cas 9 h, 11 g à 11 h).
select (r ->> 'composition') || ', ' || (r ->> 'gabarit') as "RENDU"
  from jsonb_array_elements(public.rendus_acceptes()) r limit 1 \gset

\o /dev/null
select pg_sleep(case when r.reste < 15 then r.reste + 15 else 0 end)
  from (select extract(epoch from (date_trunc('day', now() at time zone 'Europe/Paris') + interval '1 day')
                                  - (now() at time zone 'Europe/Paris')) as reste) r;
\o

\set A       '''a5500000-0000-4000-8000-00000000000a'''
\set B       '''a5500000-0000-4000-8000-00000000000b'''
\set P       '''a5500000-0000-4000-8000-00000000000e'''
\set Q       '''a5500000-0000-4000-8000-00000000000f'''
\set C1      '''c5500000-0000-4000-8000-0000000000c1'''
\set C2      '''c5500000-0000-4000-8000-0000000000c2'''
\set CB      '''c5500000-0000-4000-8000-0000000000cb'''
\set QA      '''e5500000-0000-4000-8000-00000000a0a1'''
\set SQ      '''e5500000-0000-4000-8000-00000000b0a1'''
\set D1      '''d5500000-0000-4000-8000-0000000000d1'''
\set D2      '''d5500000-0000-4000-8000-0000000000d2'''
\set D3      '''d5500000-0000-4000-8000-0000000000d3'''
\set L1      '''f5500000-0000-4000-8000-0000000000d1'''
\set INVENTE '''d5500000-0000-4000-8000-0000000000ff'''
\set LOGO    '''a5500000-0000-4000-8000-00000000000a/logo-1234567890123.png'''
\set AUCUNE  '''00000000000000000000000000000000'''

-- Les phrases des refus, écrites UNE fois : la base doit les rendre au
-- caractère près.
\set PH_OP027        'Ce devis n’existe pas, ou il n’est pas le vôtre.'
\set PH_OP028        'Cette version de l’application ne compose pas les devis comme la base d’Opus l’attend : mettez Opus à jour, puis réessayez. Rien n’a été validé.'
\set PH_OP029        'Ce devis a changé depuis votre aperçu (ce que vous y avez écrit, « Mon entreprise », la fiche de votre client, ou le jour) : regardez-le de nouveau avant de le valider. Rien n’a été validé.'
\set PH_OP030_1      'Il manque encore 1 point pour valider ce devis : regardez « Pour le remettre ». Rien n’a été validé.'
\set PH_OP030_2      'Il manque encore 2 points pour valider ce devis : regardez « Pour le remettre ». Rien n’a été validé.'
\set PH_OP031        'Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : il ne peut pas être validé. Rien n’a été validé.'
\set PH_OP032_LOGO   'Votre logo n’a pas pu être lu : choisissez-le de nouveau dans « Mon entreprise », « Présentation de vos devis », puis réessayez. Rien n’a été validé.'
\set PH_OP032_ATT    'Un fichier que ce devis cite n’a pas été trouvé, ou n’a pas pu être lu (une attestation d’assurance) : joignez-le de nouveau dans « Mon entreprise », puis réessayez. Rien n’a été validé.'
\set PH_OP032_LABEL  'Un fichier que ce devis cite n’a pas été trouvé, ou n’a pas pu être lu (le certificat d’un signe de qualité) : joignez-le de nouveau dans « Mon entreprise », puis réessayez. Rien n’a été validé.'
\set PH_OP032_ST     'Un fichier que ce devis cite n’a pas été trouvé, ou n’a pas pu être lu (le justificatif d’un sous-traitant) : joignez-le de nouveau dans « Mon entreprise », puis réessayez. Rien n’a été validé.'
\set PH_NE_BROUILLON 'Un devis naît brouillon : il ne se valide que par « Valider et numéroter ».'
\set PH_VALIDER_SEUL 'Un devis ne se valide que par « Valider et numéroter ».'
\set PH_DEVIS        'Ce devis est validé : il ne se modifie plus. Rien n’a été enregistré.'
\set PH_LIGNES       'Ce devis est validé : ses lignes ne se modifient plus. Rien n’a été enregistré.'
\set PH_BLOC         'Le bloc figé d’un devis validé ne se modifie plus.'
\set PH_BLOC_SEUL    'Le bloc figé d’un devis validé ne se retire pas seul : on supprime le devis entier.'
\set PH_RECULE       'Le compteur des numéros de devis ne recule jamais : un numéro donné ne doit jamais être redonné.'
\set PH_RETIRE       'Le compteur des numéros de devis ne se retire pas : un numéro donné ne doit jamais être redonné.'

-- --------------------------------------------------------------------------
--  LE MÉNAGE DE TÊTE — le fichier se rejoue (en local seulement). Le
--  stockage n'a pas de clé vers les comptes : ses objets se retirent à part.
-- --------------------------------------------------------------------------
delete from auth.users where id::text like 'a5500000-0000-4000-8000-%';
delete from storage.objects where name like 'a5500000-0000-4000-8000-%';
drop function if exists public.essai_55_tente(text);

insert into public.preuves_siret
  (siret, denomination, est_ei, forme_juridique, est_siege, tva, adresse, code_postal, commune,
   statut_diffusion, maj_insee, source, expire_le, pour_email) values
  ('00005500400014', 'ESSAIS 55 A', false, '5499', true, null,
   '1 RUE DE L ESSAI 13410 LAMBESC', '13410', 'LAMBESC', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null),
  ('00005501200017', 'ESSAIS 55 B', false, '5499', true, null,
   '2 RUE DE L ESSAI 13100 AIX-EN-PROVENCE', '13100', 'AIX-EN-PROVENCE', 'O', '2026-09-02',
   'registre', now() + interval '1 hour', null)
on conflict (siret) do update set expire_le = excluded.expire_le;

-- --------------------------------------------------------------------------
--  LE DÉCOR, en superutilisateur (comme l'éditeur SQL) : un artisan A
--  complet (fiche, entreprise, « Mon entreprise » en franchise, tarifs, une
--  décennale et son fichier, deux fiches client), un artisan B (une fiche,
--  une assurance et son fichier : le cas 17 c), deux particuliers P et Q (la
--  demande de P et l'urgence de Q, adressées à A et acceptées).
-- --------------------------------------------------------------------------
begin;
insert into auth.users (id, email, raw_user_meta_data) values
 (:A, 'a-55@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005500400014', 'nom', 'A Essais',
   'entreprise', 'A Essais', 'metiers', jsonb_build_array('macon'), 'ville', 'Lambesc (13)')),
 (:B, 'b-55@exemple-opus.test', jsonb_build_object('type', 'pro', 'siret', '00005501200017', 'nom', 'B Essais',
   'entreprise', 'B Essais', 'metiers', jsonb_build_array('plombier'), 'ville', 'Aix (13)')),
 (:P, 'p-55@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'P Essais', 'ville', 'Lambesc (13)')),
 (:Q, 'q-55@exemple-opus.test', jsonb_build_object('type', 'particulier', 'nom', 'Q Essais', 'ville', 'Lambesc (13)'));

insert into public.clients (id, pro_id, type, nom, adresse, code_postal, ville) values
 (:C1, :A, 'particulier', 'Client essai A', '4 rue de l''Essai', '13410', 'Lambesc'),
 (:C2, :A, 'particulier', 'Second client de A', '6 rue de l''Essai', '13410', 'Lambesc'),
 (:CB, :B, 'particulier', 'Client essai B', '9 rue de l''Essai', '13100', 'Aix-en-Provence');

insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, budget, statut) values
 (:QA, :P, :A, 'macon', 'Refaire la salle de bain', 'Lambesc', 'environ 2 000 €', 'accepte');
insert into public.sos_requests (id, client_id, professional_id, metier_key, probleme_key, statut) values
 (:SQ, :Q, :A, 'plomberie', 'fuite', 'acceptee');

insert into public.emetteur
    (pro_id, registre, greffe_ville, capital_centimes, telephone, email, regime_tva,
     mediateur_nom, mediateur_adresse, mediateur_site, garantie_legale_texte,
     modalites_paiement_texte, modalites_execution_texte, reclamations_texte)
  values
    (:A, 'rcs', 'Aix-en-Provence', 100000, '04 42 00 00 00', 'contact@exemple-opus.test', 'franchise',
     'Médiateur d’essai', '1 rue de l’Essai, 13410 Lambesc', 'https://mediateur.exemple-opus.test',
     'Garantie de parfait achèvement, biennale et décennale.',
     'Paiement à réception de facture.', 'Travaux réalisés aux dates convenues.',
     'Par écrit, réponse sous quinze jours.');
insert into public.tarifs_pro (pro_id, frais_deplacement_centimes) values (:A, 3500);

insert into public.emetteur_assurances (id, pro_id, nature, assureur_nom, assureur_coordonnees, couverture,
                                        attestation_chemin, valide_jusquau) values
 ('4a550000-0000-4000-8000-000000000001', :A, 'decennale', 'Assureur d’essai', '1 rue de l’Essai, 13410 Lambesc',
  'France métropolitaine', 'a5500000-0000-4000-8000-00000000000a/attestation.pdf', '2999-12-31'),
 ('4b550000-0000-4000-8000-000000000001', :B, 'decennale', 'Assureur de B', '3 rue de l’Essai, 13100 Aix',
  'France métropolitaine', 'a5500000-0000-4000-8000-00000000000b/attestation.pdf', '2999-12-31');
insert into storage.objects (bucket_id, name, metadata) values
 ('documents', 'a5500000-0000-4000-8000-00000000000a/attestation.pdf', '{"size": 1234, "mimetype": "application/pdf"}'),
 ('documents', 'a5500000-0000-4000-8000-00000000000b/attestation.pdf', '{"size": 4321, "mimetype": "application/pdf"}');

-- La fonction de CET essai qui ATTRAPE une erreur et rend son code, sa
-- phrase et son contexte : un refus dont la phrase porte le numéro ne doit
-- jamais passer par une erreur de psql (elle l'écrirait dans la sortie
-- figée). `security invoker` : l'ordre s'exécute sous le rôle de l'appelant.
create function public.essai_55_tente(p_sql text)
returns table (code text, message text, contexte text)
language plpgsql
as $f$
begin
  execute p_sql;
  code := 'aucune'; message := ''; contexte := '';
  return next;
exception when others then
  get stacked diagnostics code = returned_sqlstate, message = message_text, contexte = pg_exception_context;
  return next;
end;
$f$;
grant execute on function public.essai_55_tente(text) to authenticated;
commit;

-- TROIS BROUILLONS DE A, PAR LE CHEMIN D'UN CLIENT (droits de colonne,
-- déclencheurs, recalcul), chacun complet : une ligne en franchise, son
-- client et la réponse « à quel titre » donnée POUR lui, le délai, la
-- validité, « gratuit », ni déchets ni travaux d'énergie.
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis (id, pro_id, source, client_id, objet, lieu_adresse, lieu_code_postal, lieu_ville,
  delai_execution, validite_jours, pour_qui, pour_qui_client, cout_devis_centimes, dechets_concerne, energie_travaux, generation)
select x, :A, 'manuelle', :C1, 'Salle de bain', '4 rue de l''Essai', '13410', 'Lambesc',
       'Dans les 30 jours suivant la signature', 30, 'consommateur', :C1, 0, false, array['aucun'], 1
  from unnest(array[:D1, :D2, :D3]::uuid[]) x;
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, generation) values
 ('f5500000-0000-4000-8000-0000000000d1', :D1, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2),
 ('f5500000-0000-4000-8000-0000000000d2', :D2, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2),
 ('f5500000-0000-4000-8000-0000000000d3', :D3, 1000, 'poste', 'Ligne d’essai', 1000, 'forfait', 100000, 0, false, 2);
commit;

\set QUIET off
\echo ''
\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'
\echo '--- 0 a. A a trois brouillons, une ligne chacun, et leur liste « Pour le remettre » est VIDE (attendu : 3 | 3 | 0 | 0 | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select count(*) from public.devis where pro_id = :A and statut = 'brouillon') as brouillons_attendu_3,
       (select count(*) from public.devis_lignes where devis_id in (:D1, :D2, :D3)) as lignes_attendu_3,
       (select count(*) from public.motifs_refus_remise(:D1)) as motifs_d1_attendu_0,
       (select count(*) from public.motifs_refus_remise(:D2)) as motifs_d2_attendu_0,
       (select count(*) from public.motifs_refus_remise(:D3)) as motifs_d3_attendu_0;
rollback;
\echo '--- 0 b. la demande de P et l urgence de Q, adressées à A ; B, son entreprise et son assurance ; les deux fichiers ; aucun bloc ni compteur (attendu : t | t | t | t | 2 | 0 | 0)'
select exists (select 1 from public.quote_requests where id = :QA and client_id = :P and professional_id = :A) as demande_de_p_attendu_t,
       exists (select 1 from public.sos_requests where id = :SQ and client_id = :Q and professional_id = :A) as urgence_de_q_attendu_t,
       exists (select 1 from public.entreprise_registre where pro_id = :B and retiree_le is null) as entreprise_b_attendu_t,
       exists (select 1 from public.emetteur_assurances where pro_id = :B) as assurance_b_attendu_t,
       (select count(*) from storage.objects where bucket_id = 'documents' and name like 'a5500000-0000-4000-8000-%') as fichiers_attendu_2,
       (select count(*) from public.devis_figes where pro_id in (:A, :B)) as blocs_attendu_0,
       (select count(*) from public.devis_compteurs where pro_id in (:A, :B)) as compteurs_attendu_0;


\echo ''
\echo '##### 1. L APERÇU EN UN APPEL #####'
\echo '--- 1. cinq clés ; l empreinte, recalculée, égale ; « essai » ; la liste fermée des rendus ; l instantané de la base ; aucun motif (attendu : t ×7)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select array_agg(k order by k collate "C") from jsonb_object_keys(r) k)
         = array['empreinte', 'instantane', 'motifs', 'rendus', 'statut'] as cinq_cles_attendu_t,
       r ->> 'empreinte' = public.empreinte_de_l_apercu(r -> 'instantane', r ->> 'statut') as empreinte_attendu_t,
       r ->> 'empreinte' ~ '^[0-9a-f]{32}$' as forme_empreinte_attendu_t,
       r ->> 'statut' = 'essai' as statut_essai_attendu_t,
       r -> 'rendus' = '[{"instantane": 3, "composition": 5, "gabarit": 6}]'::jsonb as rendus_attendu_t,
       r -> 'instantane' = public.instantane_du_devis(:D1) as instantane_attendu_t,
       r -> 'motifs' = '[]'::jsonb as aucun_motif_attendu_t
  from (select public.apercu_du_devis(:D1) as r) x;
rollback;
\echo '--- 1 b. deux points manquants : la liste de l aperçu est celle de motifs_refus_remise, dans son ordre (attendu : 2 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set delai_execution = null, validite_jours = null, generation = 10 where id = :D3;
select jsonb_array_length(r -> 'motifs') as motifs_attendu_2,
       (select array_agg(e ->> 'cle' order by n) from jsonb_array_elements(r -> 'motifs') with ordinality y(e, n))
         = (select array_agg(m.cle order by m.o) from public.motifs_refus_remise(:D3) with ordinality m(rang, cle, phrase, nature, ligne_id, o))
         as meme_ordre_attendu_t
  from (select public.apercu_du_devis(:D3) as r) x;
rollback;


-- Le cas 1 recalcule l'empreinte avec la MÊME fonction : il ne voit pas
-- une empreinte qui oublierait le statut, le jour ou l'année (le banc de
-- 2c-3b-1 l'a mesuré). Ici, chacun changé seul doit la changer : « on valide
-- ce qu'on a vu », et le 31 décembre un aperçu validé le 1er janvier est
-- refusé (55.3).
\echo '--- 1 c. l empreinte porte le statut d Opus, le jour et l année : chacun changé seul la change (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.empreinte_de_l_apercu(i, 'essai') <> public.empreinte_de_l_apercu(i, 'societe') as statut_compte_attendu_t,
       public.empreinte_de_l_apercu(i, 'essai')
         <> public.empreinte_de_l_apercu(jsonb_set(i, '{jour}', '"2099-12-31"'::jsonb), 'essai') as jour_compte_attendu_t,
       public.empreinte_de_l_apercu(i, 'essai')
         <> public.empreinte_de_l_apercu(jsonb_set(i, '{annee}', '2099'::jsonb), 'essai') as annee_compte_attendu_t
  from (select public.instantane_du_devis(:D1) as i) x;
rollback;


\echo ''
\echo '##### 2. A VALIDE D1 (committé : les cas suivants ont besoin d un devis validé) #####'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D1)::text as a1 \gset
select (:'a1')::jsonb ->> 'empreinte' as e1 \gset
select public.valider_devis(:D1, :'e1', :RENDU)::text as v1 \gset
\set QUIET off
\echo '--- 2 a. la réponse : le numéro de l année de Paris, rang 1, pas « déjà » (attendu : t | t | t | t)'
select (:'v1')::jsonb ->> 'numero' = 'DEV-' || extract(year from now() at time zone 'Europe/Paris')::int || '-0001' as numero_attendu_t,
       (:'v1')::jsonb -> 'rang' = '1'::jsonb as rang_attendu_t,
       (:'v1')::jsonb -> 'deja' = 'false'::jsonb as pas_deja_attendu_t,
       ((:'v1')::jsonb ->> 'remis_le')::timestamptz = now() as remis_maintenant_attendu_t;
\echo '--- 2 b. le devis : remis, ses quatre colonnes ; la date et l année s accordent à Paris ; l horloge a monté (attendu : t ×6)'
select statut = 'remis' as remis_attendu_t,
       annee = extract(year from now() at time zone 'Europe/Paris')::int as annee_attendu_t,
       rang = 1 as rang_un_attendu_t,
       numero = (:'v1')::jsonb ->> 'numero' as numero_range_attendu_t,
       remis_le = now() as date_attendu_t,
       generation > 2 as horloge_attendu_t
  from public.devis where id = :D1;
\echo '--- 2 c. le bloc : 14 clés, version 3, l instantané et l empreinte VUS, « essai », la paire acceptée, aucun document (attendu : 1 | 14 | t | t | t | t | t | t | t)'
select (select count(*) from public.devis_figes where devis_id = :D1) as blocs_attendu_1,
       (select count(*) from jsonb_object_keys(f.instantane)) as cles_attendu_14,
       f.instantane -> 'version' = '3'::jsonb as version_attendu_t,
       f.instantane = (:'a1')::jsonb -> 'instantane' as instantane_vu_attendu_t,
       f.empreinte = :'e1' as empreinte_vue_attendu_t,
       f.statut_document = 'essai' as essai_attendu_t,
       (f.composition, f.gabarit) = (:RENDU) as versions_attendu_t,
       f.pro_id = :A as entreprise_attendu_t,
       f.document_chemin is null as sans_document_attendu_t
  from public.devis_figes f where f.devis_id = :D1;
\echo '--- 2 d. le compteur de l année de Paris : 1 (attendu : 1)'
select dernier as compteur_attendu_1
  from public.devis_compteurs where pro_id = :A and annee = extract(year from now() at time zone 'Europe/Paris')::int;
commit;
\set QUIET on
select generation as g1, numero as n1 from public.devis where id = :D1 \gset
\set QUIET off
-- L'EXPORT (relecture CTL-5) : `mes_devis_valides` et
-- `numerotation_de_mes_devis` ne valaient `[]` que dans l'essai 51d, sur une
-- base sans devis validé ; rien n'en exécutait le contenu.
\echo '--- 2 e. l export de A porte le bloc de D1 et son compteur (attendu : 1 | t | 1 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
with e as (select public.mes_donnees() as j)
select jsonb_array_length(e.j->'mes_devis_valides') as blocs_de_a_attendu_1,
       e.j->'mes_devis_valides'->0->>'devis_id' = :D1 as bloc_de_d1_attendu_t,
       jsonb_array_length(e.j->'numerotation_de_mes_devis') as compteurs_de_a_attendu_1,
       (e.j->'numerotation_de_mes_devis'->0->>'dernier')::int = 1 as dernier_attendu_t
  from e;
rollback;
\echo '--- 2 f. l export de B ne porte rien de A (attendu : 0 | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
with e as (select public.mes_donnees() as j)
select jsonb_array_length(e.j->'mes_devis_valides') as blocs_de_b_attendu_0,
       jsonb_array_length(e.j->'numerotation_de_mes_devis') as compteurs_de_b_attendu_0
  from e;
rollback;


\echo ''
\echo '##### 3. LA MÊME VALIDATION, UNE SECONDE FOIS #####'
\echo '--- 3. déjà : le même numéro, la même date, rien de récrit, le compteur toujours à 1 (attendu : t | t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.valider_devis(:D1, :'e1', :RENDU)::text as v1bis \gset
\set QUIET off
select (:'v1bis')::jsonb -> 'deja' = 'true'::jsonb as deja_attendu_t,
       (:'v1bis')::jsonb ->> 'numero' = d.numero as meme_numero_attendu_t,
       ((:'v1bis')::jsonb ->> 'remis_le')::timestamptz = d.remis_le as meme_date_attendu_t,
       d.generation = :g1 as rien_recrit_attendu_t,
       (select sum(dernier) from public.devis_compteurs where pro_id = :A) = 1 as compteur_un_attendu_t
  from public.devis d where d.id = :D1;
rollback;
\echo '--- 3 bis. le superutilisateur insère un devis déjà « remis », numéroté : il naît brouillon ou pas du tout (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
insert into public.devis (id, pro_id, source, objet, statut, annee, rang, numero, remis_le, generation)
values ('d5500000-0000-4000-8000-0000000000d9', :A, 'manuelle', 'Né validé', 'remis', 2025, 99, 'DEV-2025-0099',
        '2025-06-01 10:00:00+00', 1);
rollback;
\echo '--- 3 bis b. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_NE_BROUILLON' as phrase_attendu_t;


\echo ''
\echo '##### 4. UNE AUTRE EMPREINTE SUR D1 VALIDÉ #####'
\echo '--- 4. OP003, et la phrase porte SON numéro (jugée par la session, jamais écrite) ; rien de récrit (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code = 'OP003' as code_attendu_t,
       t.message = 'Ce devis est déjà validé (n° ' || d.numero || ') : il ne se modifie plus.' as phrase_numero_attendu_t,
       d.generation = :g1 as rien_recrit_attendu_t
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, %s)', :D1, :AUCUNE, :'RENDU')) t,
       public.devis d where d.id = :D1;
rollback;


\echo ''
\echo '##### 5. D2 : LE RANG SUIVANT #####'
\echo '--- 5. D2 validé : rang 2, le numéro de l année de Paris en « -0002 » ; le compteur à 2 (attendu : t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D2) ->> 'empreinte' as e2 \gset
select public.valider_devis(:D2, :'e2', :RENDU)::text as v2 \gset
\set QUIET off
select (:'v2')::jsonb ->> 'numero' = 'DEV-' || extract(year from now() at time zone 'Europe/Paris')::int || '-0002' as numero_attendu_t,
       (select rang from public.devis where id = :D2) = 2 as rang_deux_attendu_t,
       (select sum(dernier) from public.devis_compteurs where pro_id = :A) = 2 as compteur_deux_attendu_t;
rollback;


\echo ''
\echo '##### 6. LES VERSIONS : OP028 #####'
\echo '--- 6. D3 avec les versions (4, 5) (attendu : ERROR OP028)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', 4, 5) is not null as rendu;
rollback;
\echo '--- 6 a. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP028' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP028' as phrase_attendu_t;
-- (5, 5) : la composition et le gabarit de l'application d'AUJOURD'HUI. Elle
-- ne sait pas composer la page d'un devis validé (2c-3b-2 ajoute ce chemin,
-- et monte le gabarit à 6) : la base la refuse.
\echo '--- 6 bis. D3 avec (5, 5), les versions de l application d aujourd hui (attendu : ERROR OP028)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', 5, 5) is not null as rendu;
rollback;
\echo '--- 6 bis a. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP028' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP028' as phrase_attendu_t;
\echo '--- 6 bis b. D3 avec la paire acceptée : validé, le bloc garde les deux nombres (attendu : t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
\set QUIET off
select (:'v3')::jsonb -> 'deja' = 'false'::jsonb as valide_attendu_t,
       (select (composition, gabarit) = (:RENDU) from public.devis_figes where devis_id = :D3) as versions_attendu_t;
rollback;
-- 6 bis c : L'ORDRE DE LA PAIRE (relecture d'E0, 2c-5c). Depuis que `:RENDU` se
-- lit, deux nombres ÉGAUX — (6, 6), la paire de 2c-5c — ne diraient plus si
-- `valider_devis` lit ou range la composition à la place du gabarit (mesuré :
-- les deux inversions n'étaient vues ni des essais 55 à 58, ni de la parité). La base
-- n'accepte donc ici, le temps de la transaction, qu'une paire inventée aux
-- deux nombres DIFFÉRENTS, à la photo du jour.
\echo '--- 6 bis c. la base n accepte que (41, 42) : (42, 41) est refusée, (41, 42) valide, et le bloc garde 41 puis 42 (attendu : OP028 | t | t)'
begin;
\set QUIET on
select format('create or replace function public.rendus_acceptes() returns jsonb language sql stable set search_path = public as %L',
  format('select %L::jsonb', jsonb_build_array((public.rendus_acceptes() -> 0) || '{"composition": 41, "gabarit": 42}')::text)) \gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select t.code as inversee from public.essai_55_tente(format('select public.valider_devis(%L, %L, 42, 41)', :D3, :'e3')) t \gset
select public.valider_devis(:D3, :'e3', 41, 42)::text as v3 \gset
\set QUIET off
select :'inversee' as code_attendu_op028, (:'v3')::jsonb -> 'deja' = 'false'::jsonb as valide_attendu_t,
       (select composition = 41 and gabarit = 42 from public.devis_figes where devis_id = :D3) as ordre_attendu_t;
rollback;


\echo ''
\echo '##### 7. OP029 : LE DEVIS A CHANGÉ DEPUIS L APERÇU #####'
\echo '--- 7. D3 : l aperçu, puis l objet changé, puis la validation avec l empreinte vue (attendu : ERROR OP029)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
update public.devis set objet = 'Salle de bain et cuisine', generation = 10 where id = :D3;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 7 a. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP029' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP029' as phrase_attendu_t;


-- Le statut d'Opus change entre l'aperçu et la validation (une migration de
-- STATUT) : l'artisan a vu « Document d'essai », le bloc porterait autre
-- chose. Le superutilisateur remplace `statut_d_opus()` DANS la transaction
-- (annulée ensuite) ; la validation doit refuser (OP029), parce que
-- l'empreinte porte le statut.
\echo '--- 7 b. le statut d Opus change entre l aperçu et la validation : D3 refusé (attendu : ERROR OP029)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
reset role;
create or replace function public.statut_d_opus()
returns text language sql stable set search_path = public
as $$ select 'societe'::text $$;
set local role authenticated;
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 7 b bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP029' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP029' as phrase_attendu_t;


\echo ''
\echo '##### 8. OP030 : CE QUI MANQUE, COMPTÉ #####'
\echo '--- 8. D3 sans délai d exécution (attendu : ERROR OP030)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set delai_execution = null, generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 8 a. le code et la phrase au singulier (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP030' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP030_1' as phrase_un_point_attendu_t;
\echo '--- 8 b. D3 sans délai ni validité (attendu : ERROR OP030)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set delai_execution = null, validite_jours = null, generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 8 b bis. le code et la phrase au pluriel (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP030' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP030_2' as phrase_deux_points_attendu_t;


\echo ''
\echo '##### 9. LE FIGEAGE, EN AUTHENTICATED, SUR D1 VALIDÉ #####'
\echo '--- 9 a. A modifie l objet (attendu : ERROR OP003)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis set objet = 'Objet réécrit', generation = 1000 where id = :D1;
rollback;
\echo '--- 9 a bis. le code et la phrase du devis (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_DEVIS' as phrase_attendu_t;
\echo '--- 9 b. A insère une ligne (attendu : ERROR OP003)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, generation)
values ('f5500000-0000-4000-8000-0000000000e9', :D1, 2000, 'poste', 'Ligne glissée', 1000, 'u', 100, 0, 1000);
rollback;
\echo '--- 9 b bis. le code et la phrase des lignes (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_LIGNES' as phrase_attendu_t;
\echo '--- 9 c. A modifie sa ligne (attendu : ERROR OP003)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis_lignes set designation = 'Ligne réécrite', generation = 1000 where id = :L1;
rollback;
\echo '--- 9 c bis. le code et la phrase des lignes (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_LIGNES' as phrase_attendu_t;
\echo '--- 9 d. A supprime sa ligne (attendu : ERROR OP003)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.devis_lignes where id = :L1 and generation < 1000;
rollback;
\echo '--- 9 d bis. le code et la phrase des lignes (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_LIGNES' as phrase_attendu_t;
\echo '--- 9 e. A vide le lien du client À LA MAIN (profondeur 1 : la porte D11 ne s ouvre pas) (attendu : ERROR OP003)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis set client_id = null, generation = 1000 where id = :D1;
rollback;
\echo '--- 9 e bis. le code et la phrase du devis (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_DEVIS' as phrase_attendu_t;
\echo '--- 9 f. A écrit le statut : hors de ses droits (attendu : ERROR 42501)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set statut = 'brouillon' where id = :D1;
rollback;
\echo '--- 9 g. A écrit le numéro : hors de ses droits (attendu : ERROR 42501)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set numero = 'DEV-2025-0009' where id = :D1;
rollback;
\echo '--- 9 h. A écrit un bloc : hors de ses droits (attendu : ERROR 42501)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit)
values (:D3, :A, '{}', md5('x'), 'essai', 5, 6);
rollback;
\echo '--- 9 i. A LIT son bloc et son compteur (le « 1 » qui rend crédible le « 0 » du cas 12) (attendu : 1 | 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select (select count(*) from public.devis_figes) as blocs_lus_attendu_1,
       (select count(*) from public.devis_compteurs) as compteurs_lus_attendu_1;
rollback;


\echo ''
\echo '##### 10. LES PORTES : les liens qui passent à vide, la suppression d un devis validé, celle du compte #####'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, sos_request_id = :SQ, generation = 10 where id = :D2;
\set QUIET on
select public.apercu_du_devis(:D2) ->> 'empreinte' as e2 \gset
select public.valider_devis(:D2, :'e2', :RENDU)::text as v2 \gset
\set QUIET off
\echo '--- 10 a. D2, lié à la demande de P et à l urgence de Q, validé : rang 2 (attendu : t | t | t)'
select rang = 2 as rang_deux_attendu_t, quote_request_id = :QA as demande_attendu_t, sos_request_id = :SQ as urgence_attendu_t
  from public.devis where id = :D2;
\echo '--- 10 b. A supprime la fiche C1 (attendu : DELETE 1)'
delete from public.clients where id = :C1;
\echo '--- 10 b bis. D1 et D2 restent validés, leur client à vide ; le bloc de D1 garde le client (attendu : 2 | 0 | t)'
select (select count(*) from public.devis where id in (:D1, :D2) and statut = 'remis' and client_id is null) as valides_sans_client_attendu_2,
       (select count(*) from public.devis where client_id = :C1) as liens_restants_attendu_0,
       (select instantane -> 'client' ->> 'nom' = 'Client essai A' from public.devis_figes where devis_id = :D1) as bloc_garde_client_attendu_t;
\echo '--- 10 c. P supprime son compte : la demande part, le lien de D2 passe à vide, D2 reste validé (attendu : t | t | t | t)'
set local request.jwt.claim.sub = :P;
select public.preparer_suppression_compte() is not null as p_part_attendu_t;
set local request.jwt.claim.sub = :A;
select quote_request_id is null as demande_vide_attendu_t, sos_request_id = :SQ as urgence_gardee_attendu_t,
       statut = 'remis' as toujours_valide_attendu_t
  from public.devis where id = :D2;
\echo '--- 10 d. Q supprime son compte : le lien de l urgence passe à vide à son tour (attendu : t | t | t)'
set local request.jwt.claim.sub = :Q;
select public.preparer_suppression_compte() is not null as q_part_attendu_t;
set local request.jwt.claim.sub = :A;
select sos_request_id is null as urgence_vide_attendu_t, statut = 'remis' as toujours_valide_attendu_t
  from public.devis where id = :D2;
\echo '--- 10 e. A supprime D2, validé (décision Q2) (attendu : DELETE 1)'
delete from public.devis where id = :D2;
\echo '--- 10 e bis. ses lignes et son bloc partent avec lui ; le compteur reste à 2 (attendu : 0 | 0 | 2)'
select (select count(*) from public.devis_lignes where devis_id = :D2) as lignes_attendu_0,
       (select count(*) from public.devis_figes where devis_id = :D2) as bloc_attendu_0,
       (select sum(dernier) from public.devis_compteurs where pro_id = :A) as compteur_attendu_2;
update public.devis set client_id = :C2, pour_qui_client = :C2, generation = 20 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
\set QUIET off
\echo '--- 10 f. D3, requalifié sur C2 puis validé, reçoit le rang 3 : le 2 n est jamais redonné (attendu : t | t)'
select rang = 3 as rang_trois_attendu_t,
       numero = 'DEV-' || annee || '-0003' as numero_attendu_t
  from public.devis where id = :D3;
\echo '--- 10 g. A supprime son compte : tout part (attendu : t)'
select public.preparer_suppression_compte() is not null as a_part_attendu_t;
reset role;
\echo '--- 10 g bis. ni devis, ni lignes, ni ventilation, ni bloc, ni compteur de A (attendu : 0 | 0 | 0 | 0 | 0)'
select (select count(*) from public.devis where pro_id = :A) as devis_attendu_0,
       (select count(*) from public.devis_lignes where devis_id in (:D1, :D2, :D3)) as lignes_attendu_0,
       (select count(*) from public.devis_tva where devis_id in (:D1, :D2, :D3)) as ventilation_attendu_0,
       (select count(*) from public.devis_figes where pro_id = :A) as blocs_attendu_0,
       (select count(*) from public.devis_compteurs where pro_id = :A) as compteurs_attendu_0;
rollback;


\echo ''
\echo '##### 11. LE SUPERUTILISATEUR #####'
\echo '--- 11 a. un statut « remis » sans bloc, sur D3 (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis set statut = 'remis' where id = :D3;
rollback;
\echo '--- 11 a bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_VALIDER_SEUL' as phrase_attendu_t;
\echo '--- 11 b. l instantané du bloc de D1 modifié (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis_figes set instantane = '{}' where devis_id = :D1;
rollback;
\echo '--- 11 b bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_BLOC' as phrase_attendu_t;
\echo '--- 11 b ter. les colonnes du DOCUMENT seules : elles passent (attendu : UPDATE 1)'
begin;
update public.devis_figes
   set document_chemin = pro_id::text || '/' || devis_id::text || '.pdf', document_octets = 48211,
       document_etag = '"0123456789abcdef"', document_range_le = now()
 where devis_id = :D1;
rollback;
\echo '--- 11 c. le bloc de D1 retiré seul (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.devis_figes where devis_id = :D1;
rollback;
\echo '--- 11 c bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_BLOC_SEUL' as phrase_attendu_t;
\echo '--- 11 d. le compteur de A qui recule (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis_compteurs set dernier = dernier - 1 where pro_id = :A;
rollback;
\echo '--- 11 d bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_RECULE' as phrase_attendu_t;
\echo '--- 11 d ter. le compteur qui MONTE : permis (attendu : UPDATE 1)'
begin;
update public.devis_compteurs set dernier = dernier + 5 where pro_id = :A;
rollback;
\echo '--- 11 e. le compteur de A retiré, la fiche toujours là (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.devis_compteurs where pro_id = :A;
rollback;
\echo '--- 11 e bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_RETIRE' as phrase_attendu_t;
-- Les déclencheurs se taisent sous `session_replication_role = replica` ; une
-- contrainte, non : `devis_remis_check` lie l'année du numéro au jour de
-- Paris de `remis_le` (la preuve du cas 18 quand on ne peut pas dériver).
\echo '--- 11 f. déclencheurs muets, l année de D1 changée sans sa date (attendu : ERROR 23514)'
begin;
set local session_replication_role = replica;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis set annee = annee - 1 where id = :D1;
rollback;
\echo '--- 11 f bis. le code, et la contrainte nommée (attendu : t | t | t)'
select :'LAST_ERROR_SQLSTATE' = '23514' as code_attendu_t,
       position('devis_remis_check' in :'LAST_ERROR_MESSAGE') > 0 as contrainte_attendu_t,
       current_setting('session_replication_role') = 'origin' as origine_attendu_t;
-- CHAQUE colonne du bloc hors des quatre du DOCUMENT (relecture CTL-2 : le
-- cas 11 b n'éprouvait que `instantane` ; l'empreinte, le statut d'Opus, les
-- versions et le devis du bloc rendus modifiables passaient tout). La liste
-- est LUE dans le catalogue : une colonne ajoutée demain y entre seule, et
-- son nombre change l'oracle. Une valeur par TYPE ; un type inconnu rend une
-- ligne vide, et `types_connus` le dit.
\echo '--- 11 b quater. CHAQUE colonne du bloc de D1 hors des quatre du DOCUMENT, changée SEULE, la liste lue dans le catalogue : refusée (attendu : t | t | t | 7)'
begin;
select bool_and(t.code = 'OP003') as codes_attendu_t,
       bool_and(t.message = :'PH_BLOC') as phrases_attendu_t,
       bool_and(c.sql is not null) as types_connus_attendu_t,
       count(*) as colonnes_attendu_7
  from (select format('update public.devis_figes set %I = %s where devis_id = %L', a.attname,
                      case format_type(a.atttypid, a.atttypmod)
                        when 'uuid' then 'gen_random_uuid()'
                        when 'jsonb' then quote_literal('{"autre": true}') || '::jsonb'
                        when 'text' then format('%I || %L', a.attname, '-autre')
                        when 'integer' then format('%I + 1', a.attname)
                        when 'bigint' then format('%I + 1', a.attname)
                      end,
                      :D1) as sql
          from pg_attribute a
         where a.attrelid = 'public.devis_figes'::regclass and a.attnum > 0 and not a.attisdropped
           and a.attname not in ('document_chemin', 'document_octets', 'document_etag', 'document_range_le')) c,
       lateral public.essai_55_tente(coalesce(c.sql, 'select 1')) t;
rollback;
\echo '--- 11 d quater. le compteur de A changé d année, ou d entreprise : refusé (attendu : t | t | 2)'
begin;
select bool_and(t.code = 'OP003') as codes_attendu_t,
       bool_and(t.message = :'PH_RECULE') as phrases_attendu_t,
       count(*) as essais_attendu_2
  from (values (format('update public.devis_compteurs set annee = annee - 1 where pro_id = %L', :A)),
               (format('update public.devis_compteurs set pro_id = %L where pro_id = %L', :B, :A))) c(sql),
       lateral public.essai_55_tente(c.sql) t;
rollback;
-- LE CHEMIN DE L'ÉDITEUR SQL (relecture SEC-1) : le premier jet n'exigeait
-- qu'un bloc pour passer un brouillon à « remis » ; un bloc posé à la main
-- suffisait, le devis recevait un numéro que le compteur ignorait, et la
-- vraie validation suivante échouait sur l'index du rang, en anglais
-- (MESURÉ). Le figeage exige aussi un compteur qui couvre le rang, et un
-- bloc ne naît qu'avec l'empreinte de sa photo.
\echo '--- 11 g. un bloc à la BONNE empreinte posé à la main sur D3, puis le statut « remis » numéroté : sans compteur qui le couvre, refusé (attendu : ERROR OP003)'
begin;
insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit)
values (:D3, :A, '{}'::jsonb, public.empreinte_de_l_apercu('{}'::jsonb, 'essai'), 'essai', 5, 6);
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
update public.devis set statut = 'remis', annee = extract(year from now() at time zone 'Europe/Paris')::int, rang = 2,
       numero = 'DEV-' || extract(year from now() at time zone 'Europe/Paris')::int || '-0002', remis_le = now(),
       generation = generation + 1
 where id = :D3;
rollback;
\echo '--- 11 g bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_VALIDER_SEUL' as phrase_attendu_t;
\echo '--- 11 g ter. un bloc posé à la main avec une empreinte QUELCONQUE ne naît pas (attendu : ERROR OP003)'
begin;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit)
values (:D3, :A, '{}'::jsonb, md5('x'), 'essai', 5, 6);
rollback;
\echo '--- 11 g quater. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_VALIDER_SEUL' as phrase_attendu_t;
\echo '--- 11 h. un bloc ÉGARÉ sur le brouillon D3 se retire ; la vraie validation passe ensuite, rang 2 (attendu : DELETE 1, puis t | t)'
begin;
\set QUIET on
insert into public.devis_figes (devis_id, pro_id, instantane, empreinte, statut_document, composition, gabarit)
values (:D3, :A, '{}'::jsonb, public.empreinte_de_l_apercu('{}'::jsonb, 'essai'), 'essai', 5, 6);
\set QUIET off
delete from public.devis_figes where devis_id = :D3;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU) ->> 'numero' as n3 \gset
\set QUIET off
select :'n3' = 'DEV-' || extract(year from now() at time zone 'Europe/Paris')::int || '-0002' as rang_deux_attendu_t,
       (select f.empreinte = :'e3' from public.devis_figes f where f.devis_id = :D3) as vrai_bloc_attendu_t;
rollback;


\echo ''
\echo '##### 12. B, SUR LES DEVIS DE A #####'
\echo '--- 12 a. B valide D1 de A, VALIDÉ, avec une empreinte fausse (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D1, :AUCUNE, :RENDU) is not null as rendu;
rollback;
\echo '--- 12 a bis. le code, la phrase, et AUCUN numéro dans la phrase (attendu : t | t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP027' as phrase_attendu_t,
       position('DEV-' in :'LAST_ERROR_MESSAGE') = 0 as sans_numero_attendu_t;
\echo '--- 12 b. B valide D3 de A, brouillon (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :AUCUNE, :RENDU) is not null as rendu;
rollback;
\echo '--- 12 b bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP027' as phrase_attendu_t;
\echo '--- 12 c. B demande l aperçu de D1 de A (attendu : ERROR OP027)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.apercu_du_devis(:D1) is not null as rendu;
rollback;
\echo '--- 12 c bis. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP027' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP027' as phrase_attendu_t;
\echo '--- 12 d. B ne lit ni bloc ni compteur de A (attendu : 0 | 0)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :B;
select (select count(*) from public.devis_figes) as blocs_lus_attendu_0,
       (select count(*) from public.devis_compteurs) as compteurs_lus_attendu_0;
rollback;


\echo ''
\echo '##### 13. OP031 : UNE PERSONNE EN BLOCAGE #####'
-- Le BON ordre (mesuré par la critique BS-11) : bloquer d'abord fait
-- refuser le RATTACHEMENT (OP020), et OP031 n'est jamais atteint.
\echo '--- 13. A rattache D3 à la demande de P, PUIS P bloque A, PUIS A valide D3 (attendu : ERROR OP031)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, generation = 10 where id = :D3;
set local request.jwt.claim.sub = :P;
insert into public.blocages (bloqueur_id, bloque_id) values (:P, :A);
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 13 a. le code et la phrase, qui ne nomme pas le blocage (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP031' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP031' as phrase_attendu_t;
-- Les DEUX liens (BS-3) : un `if … elsif` ne regardait que la demande ; ici
-- P (la demande) ne bloque personne, Q (l'urgence) bloque A.
\echo '--- 13 bis. D3 lié à la demande de P ET à l urgence de Q ; Q bloque A (attendu : ERROR OP031)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, sos_request_id = :SQ, generation = 10 where id = :D3;
set local request.jwt.claim.sub = :Q;
insert into public.blocages (bloqueur_id, bloque_id) values (:Q, :A);
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 13 bis a. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP031' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP031' as phrase_attendu_t;
\echo '--- 13 ter. les mêmes liens SANS blocage : D3 se valide (le « t » qui rend crédibles les deux refus) (attendu : t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, sos_request_id = :SQ, generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
\set QUIET off
select (:'v3')::jsonb -> 'deja' = 'false'::jsonb as valide_attendu_t;
rollback;


-- Un blocage est SYMÉTRIQUE (CLAUDE.md, « Modération ») : celui que
-- l'ARTISAN pose sur son client compte aussi. Les cas 13 et 13 bis ne
-- regardent que le blocage posé par le client.
\echo '--- 13 quater. A rattache D3 à la demande de P, PUIS A bloque P, PUIS A valide D3 (attendu : ERROR OP031)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, generation = 10 where id = :D3;
insert into public.blocages (bloqueur_id, bloque_id) values (:A, :P);
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 13 quater a. le code et la phrase (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP031' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP031' as phrase_attendu_t;


\echo ''
\echo '##### 14. OP032 : LES FICHIERS QUE LA PAGE CITE #####'
\echo '--- 14 a. le logo de A cité, absent du stockage (attendu : ERROR OP032)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.emetteur set logo_chemin = :LOGO where pro_id = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 a bis. le code et la phrase du LOGO (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_LOGO' as phrase_attendu_t;
\echo '--- 14 b. le logo est un PDF déposé dans logos (attendu : ERROR OP032)'
begin;
insert into storage.objects (bucket_id, name, metadata)
values ('logos', 'a5500000-0000-4000-8000-00000000000a/logo-1234567890123.png', '{"size": 900, "mimetype": "application/pdf"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.emetteur set logo_chemin = :LOGO where pro_id = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 b bis. le code et la phrase du LOGO (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_LOGO' as phrase_attendu_t;
\echo '--- 14 c. le logo est un PNG de 2 097 153 octets, un de trop (attendu : ERROR OP032)'
begin;
insert into storage.objects (bucket_id, name, metadata)
values ('logos', 'a5500000-0000-4000-8000-00000000000a/logo-1234567890123.png', '{"size": 2097153, "mimetype": "image/png"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.emetteur set logo_chemin = :LOGO where pro_id = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 c bis. le code et la phrase du LOGO (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_LOGO' as phrase_attendu_t;
\echo '--- 14 d. l attestation décennale citée, absente du stockage (attendu : ERROR OP032)'
begin;
delete from storage.objects where bucket_id = 'documents' and name = 'a5500000-0000-4000-8000-00000000000a/attestation.pdf';
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 d bis. le code et la phrase des AUTRES fichiers, qui nomme « une attestation d assurance » (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_ATT' as phrase_attendu_t;
\echo '--- 14 e. un PNG de 900 octets : validé, et le bloc porte le chemin du logo (attendu : t | t)'
begin;
insert into storage.objects (bucket_id, name, metadata)
values ('logos', 'a5500000-0000-4000-8000-00000000000a/logo-1234567890123.png', '{"size": 900, "mimetype": "image/png"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.emetteur set logo_chemin = :LOGO where pro_id = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
\set QUIET off
select (:'v3')::jsonb -> 'deja' = 'false'::jsonb as valide_attendu_t,
       (select instantane -> 'emetteur' ->> 'logo_chemin' = :LOGO from public.devis_figes where devis_id = :D3) as logo_fige_attendu_t;
rollback;
\echo '--- 14 g. l attestation décennale présente, mais de 0 octet (attendu : ERROR OP032)'
begin;
update storage.objects set metadata = '{"size": 0, "mimetype": "application/pdf"}'
 where bucket_id = 'documents' and name = 'a5500000-0000-4000-8000-00000000000a/attestation.pdf';
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 g bis. le code et la phrase des AUTRES fichiers (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_ATT' as phrase_attendu_t;
-- Les travaux d'énergie : D3 coche « chaudière » ; A détient un signe de
-- qualité qui la couvre, son certificat est CITÉ (la liste « Pour le
-- remettre » ne regarde que le chemin écrit) mais absent du stockage.
\echo '--- 14 h. le certificat d un signe de qualité cité, absent du stockage (attendu : ERROR OP032)'
begin;
insert into public.emetteur_labels (id, pro_id, organisme, intitule, categories, valide_jusquau, justificatif_chemin)
values ('4c550000-0000-4000-8000-000000000001', :A, 'Organisme d’essai', 'Signe d’essai', array['chaudiere'],
        '2999-12-31', 'a5500000-0000-4000-8000-00000000000a/certificat.pdf');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_travaux = array['chaudiere'], energie_sous_traitance = false, generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 h bis. le code et la phrase du CERTIFICAT (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_LABEL' as phrase_attendu_t;
-- Le même D3, sous-traité : le sous-traitant détient un label, son
-- justificatif est CITÉ mais absent du stockage ; le certificat de A, lui,
-- est là (sinon c'est lui qui serait nommé).
\echo '--- 14 i. le justificatif d un sous-traitant cité, absent du stockage (attendu : ERROR OP032)'
begin;
insert into public.emetteur_labels (id, pro_id, organisme, intitule, categories, valide_jusquau, justificatif_chemin)
values ('4c550000-0000-4000-8000-000000000001', :A, 'Organisme d’essai', 'Signe d’essai', array['chaudiere'],
        '2999-12-31', 'a5500000-0000-4000-8000-00000000000a/certificat.pdf');
insert into public.emetteur_sous_traitants (id, pro_id, raison_sociale, siret, label_detient, label_categories,
                                            label_valide_jusquau, label_justificatif_chemin)
values ('5c550000-0000-4000-8000-000000000001', :A, 'Sous-traitant d’essai', '00005502000013', true, array['chaudiere'],
        '2999-12-31', 'a5500000-0000-4000-8000-00000000000a/justificatif.pdf');
insert into storage.objects (bucket_id, name, metadata)
values ('documents', 'a5500000-0000-4000-8000-00000000000a/certificat.pdf', '{"size": 2048, "mimetype": "application/pdf"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_travaux = array['chaudiere'], energie_sous_traitance = true,
       energie_sous_traitants = array['5c550000-0000-4000-8000-000000000001']::uuid[], generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
select public.valider_devis(:D3, :'e3', :RENDU) is not null as rendu;
rollback;
\echo '--- 14 i bis. le code et la phrase du JUSTIFICATIF (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP032' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_OP032_ST' as phrase_attendu_t;
\echo '--- 14 j. les deux fichiers présents : D3 se valide, le bloc cite les deux (le « t » qui rend crédibles 14 h et 14 i) (attendu : t | t | t)'
begin;
insert into public.emetteur_labels (id, pro_id, organisme, intitule, categories, valide_jusquau, justificatif_chemin)
values ('4c550000-0000-4000-8000-000000000001', :A, 'Organisme d’essai', 'Signe d’essai', array['chaudiere'],
        '2999-12-31', 'a5500000-0000-4000-8000-00000000000a/certificat.pdf');
insert into public.emetteur_sous_traitants (id, pro_id, raison_sociale, siret, label_detient, label_categories,
                                            label_valide_jusquau, label_justificatif_chemin)
values ('5c550000-0000-4000-8000-000000000001', :A, 'Sous-traitant d’essai', '00005502000013', true, array['chaudiere'],
        '2999-12-31', 'a5500000-0000-4000-8000-00000000000a/justificatif.pdf');
insert into storage.objects (bucket_id, name, metadata) values
 ('documents', 'a5500000-0000-4000-8000-00000000000a/certificat.pdf', '{"size": 2048, "mimetype": "application/pdf"}'),
 ('documents', 'a5500000-0000-4000-8000-00000000000a/justificatif.pdf', '{"size": 3072, "mimetype": "application/pdf"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set energie_travaux = array['chaudiere'], energie_sous_traitance = true,
       energie_sous_traitants = array['5c550000-0000-4000-8000-000000000001']::uuid[], generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
\set QUIET off
select (:'v3')::jsonb -> 'deja' = 'false'::jsonb as valide_attendu_t,
       (select instantane -> 'labels' -> 0 ->> 'justificatif_chemin' = 'a5500000-0000-4000-8000-00000000000a/certificat.pdf'
          from public.devis_figes where devis_id = :D3) as certificat_fige_attendu_t,
       (select instantane -> 'sous_traitants' -> 0 ->> 'label_justificatif_chemin' = 'a5500000-0000-4000-8000-00000000000a/justificatif.pdf'
          from public.devis_figes where devis_id = :D3) as justificatif_fige_attendu_t;
rollback;
\echo '--- 14 f. la recherche du fichier compare le nom en « C », la collation de l index du stockage (BS-9) (attendu : t)'
select position('o.name collate "C" = q.chemin' in prosrc) > 0 as collate_c_attendu_t
  from pg_proc where oid = 'public.valider_devis(uuid, text, integer, integer)'::regprocedure;


\echo ''
\echo '##### 15. UN VISITEUR #####'
\echo '--- 15 a. l aperçu (attendu : ERROR 42501)'
begin;
set local role anon;
select public.apercu_du_devis(:D1) is not null as rendu;
rollback;
\echo '--- 15 b. la validation (attendu : ERROR 42501)'
begin;
set local role anon;
select public.valider_devis(:D1, :AUCUNE, :RENDU) is not null as rendu;
rollback;
\echo '--- 15 c. les blocs (attendu : ERROR 42501)'
begin;
set local role anon;
select count(*) as blocs from public.devis_figes;
rollback;
\echo '--- 15 d. les compteurs (attendu : ERROR 42501)'
begin;
set local role anon;
select count(*) as compteurs from public.devis_compteurs;
rollback;


\echo ''
\echo '##### 16. LE CATALOGUE #####'
\echo '--- 16 a. l aperçu : stable, invoker ; la validation : volatile, definer ; les mêmes deux réglages ; ni PUBLIC ni anon (attendu : s | f | v | t | t | t | f | f | t | t)'
select (select provolatile from pg_proc where oid = 'public.apercu_du_devis(uuid)'::regprocedure) as volatilite_apercu_attendu_s,
       (select prosecdef from pg_proc where oid = 'public.apercu_du_devis(uuid)'::regprocedure) as definer_apercu_attendu_f,
       (select provolatile from pg_proc where oid = 'public.valider_devis(uuid, text, integer, integer)'::regprocedure) as volatilite_validation_attendu_v,
       (select prosecdef from pg_proc where oid = 'public.valider_devis(uuid, text, integer, integer)'::regprocedure) as definer_validation_attendu_t,
       (select proconfig = array['search_path=public', 'TimeZone=UTC'] from pg_proc where oid = 'public.apercu_du_devis(uuid)'::regprocedure) as reglages_apercu_attendu_t,
       (select proconfig = array['search_path=public', 'TimeZone=UTC'] from pg_proc where oid = 'public.valider_devis(uuid, text, integer, integer)'::regprocedure) as reglages_validation_attendu_t,
       has_function_privilege('anon', 'public.apercu_du_devis(uuid)', 'execute') as anon_apercu_attendu_f,
       has_function_privilege('anon', 'public.valider_devis(uuid, text, integer, integer)', 'execute') as anon_validation_attendu_f,
       has_function_privilege('authenticated', 'public.apercu_du_devis(uuid)', 'execute') as authenticated_apercu_attendu_t,
       has_function_privilege('authenticated', 'public.valider_devis(uuid, text, integer, integer)', 'execute') as authenticated_validation_attendu_t;
\echo '--- 16 b. PUBLIC n a le droit d exécuter aucune des six fonctions de l aperçu et de la validation (attendu : t)'
select bool_and(coalesce((select bool_and(a.grantee <> 0) from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) a), false))
         as public_sans_droit_attendu_t
  from pg_proc p
 where p.oid in ('public.apercu_du_devis(uuid)'::regprocedure, 'public.valider_devis(uuid, text, integer, integer)'::regprocedure,
                 'public.statut_d_opus()'::regprocedure, 'public.rendus_acceptes()'::regprocedure,
                 'public.empreinte_de_l_apercu(jsonb, text)'::regprocedure, 'public.instantane_du_devis(uuid)'::regprocedure);
\echo '--- 16 c. les quatre fonctions de déclencheur de la section 55 : appelables ni par anon ni par authenticated (attendu : 0)'
select count(*) as appelables_attendu_0
  from pg_proc p
 where p.proname in ('fige_le_devis', 'fige_la_ligne_de_devis', 'fige_le_bloc', 'tient_le_compteur_de_devis')
   and p.pronamespace = 'public'::regnamespace
   and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'));
\echo '--- 16 d. les deux tables : authenticated LIT, n écrit rien ; anon rien (attendu : t | f | f | f | f | f | t | f | f | f | f | f | f | f)'
select has_table_privilege('authenticated', 'public.devis_figes', 'select') as figes_lire_attendu_t,
       has_table_privilege('authenticated', 'public.devis_figes', 'insert') as figes_inserer_attendu_f,
       has_table_privilege('authenticated', 'public.devis_figes', 'update') as figes_modifier_attendu_f,
       has_table_privilege('authenticated', 'public.devis_figes', 'delete') as figes_supprimer_attendu_f,
       has_table_privilege('authenticated', 'public.devis_figes', 'truncate') as figes_vider_attendu_f,
       has_table_privilege('authenticated', 'public.devis_figes', 'references') as figes_reference_attendu_f,
       has_table_privilege('authenticated', 'public.devis_compteurs', 'select') as compteurs_lire_attendu_t,
       has_table_privilege('authenticated', 'public.devis_compteurs', 'insert') as compteurs_inserer_attendu_f,
       has_table_privilege('authenticated', 'public.devis_compteurs', 'update') as compteurs_modifier_attendu_f,
       has_table_privilege('authenticated', 'public.devis_compteurs', 'delete') as compteurs_supprimer_attendu_f,
       has_table_privilege('authenticated', 'public.devis_compteurs', 'truncate') as compteurs_vider_attendu_f,
       has_table_privilege('anon', 'public.devis_figes', 'select') as anon_figes_attendu_f,
       has_table_privilege('anon', 'public.devis_compteurs', 'select') as anon_compteurs_attendu_f,
       has_column_privilege('authenticated', 'public.devis', 'numero', 'update') as numero_ecrit_attendu_f;
\echo '--- 16 e. le figeage passe AVANT les gardes (l ordre des noms) ; trg_fige_le_devis est « before insert or update », par ligne (attendu : t | t | t)'
select (select array_agg(tgname order by tgname collate "C") from pg_trigger
         where tgrelid = 'public.devis'::regclass and not tgisinternal and tgtype & 2 = 2)[1] = 'trg_fige_le_devis'
         as premier_du_devis_attendu_t,
       (select array_agg(tgname order by tgname collate "C") from pg_trigger
         where tgrelid = 'public.devis_lignes'::regclass and not tgisinternal and tgtype & 2 = 2)[1] = 'trg_fige_la_ligne_de_devis'
         as premier_des_lignes_attendu_t,
       (select tgtype = 1 + 2 + 4 + 16 from pg_trigger
         where tgrelid = 'public.devis'::regclass and tgname = 'trg_fige_le_devis') as insert_ou_update_attendu_t;
\echo '--- 16 f. les deux index uniques du numéro sont PARTIELS (BS-5 : sinon les quatre colonnes deviennent des clés, et for no key update interbloque) (attendu : t | t)'
select (select indisunique and indpred is not null from pg_index where indexrelid = 'public.idx_devis_rang'::regclass) as rang_partiel_attendu_t,
       (select indisunique and indpred is not null from pg_index where indexrelid = 'public.idx_devis_numero'::regclass) as numero_partiel_attendu_t;
-- Le premier ordre de la validation, commentaires retirés : la fiche de
-- l'appelant prise `for key share` (BS-1, procédure P4). `chr(10)` : aucune
-- barre oblique inverse dans un motif.
\echo '--- 16 g. le PREMIER ordre de la validation prend la fiche de l appelant « for key share » (attendu : t)'
select regexp_replace(split_part(regexp_replace(prosrc, '--[^' || chr(10) || ']*', '', 'g'), 'begin', 2), '^[[:space:]]+', '')
         like 'perform 1 from public.professional_profiles p where p.id = auth.uid() for key share;%'
         as fiche_d_abord_attendu_t
  from pg_proc where oid = 'public.valider_devis(uuid, text, integer, integer)'::regprocedure;


\echo ''
\echo '##### 17. CE QUE CHAQUE BARRIÈRE TIENT VRAIMENT : des copies DÉRIVÉES de la vraie fonction #####'
-- Le procédé du cas 9 de 49-instantane : `pg_get_functiondef` + `replace` +
-- `\gexec`, jamais recopiées à la main ; chaque texte remplacé est d'abord
-- trouvé UNE fois. Les copies sont annulées avec leur transaction.
\echo '--- 17. dans les vraies fonctions, chaque texte remplacé existe UNE fois (attendu : t | t | t | t | t | t)'
select (select (length(f) - length(replace(f, 'and public.est_mon_entreprise(x.pro_id)', '')))
               / length('and public.est_mon_entreprise(x.pro_id)') = 1
          from (select pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure) f) g) as garde_une_fois_attendu_t,
       (select (length(f) - length(replace(f, 'public.valider_devis(', ''))) / length('public.valider_devis(') = 1
          from (select pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure) f) g) as nom_validation_attendu_t,
       (select (length(f) - length(replace(f, 'public.apercu_du_devis(', ''))) / length('public.apercu_du_devis(') = 1
          from (select pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure) f) g) as appel_apercu_attendu_t,
       (select (length(f) - length(replace(f, 'public.instantane_du_devis(', ''))) / length('public.instantane_du_devis(') = 1
          from (select pg_get_functiondef('public.apercu_du_devis(uuid)'::regprocedure) f) g) as appel_instantane_attendu_t,
       (select (length(f) - length(replace(f, 'public.apercu_du_devis(', ''))) / length('public.apercu_du_devis(') = 1
          from (select pg_get_functiondef('public.apercu_du_devis(uuid)'::regprocedure) f) g) as nom_apercu_attendu_t,
       (select (length(f) - length(replace(f, 'where a.pro_id = v_pro', ''))) / length('where a.pro_id = v_pro') = 1
          from (select pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure) f) g) as filtre_assurances_attendu_t;
begin;
select replace(replace(pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure),
                       'public.valider_devis(', 'public.essai_valider_sans_garde('),
               'and public.est_mon_entreprise(x.pro_id)', 'and true'),
       'grant execute on function public.essai_valider_sans_garde(uuid, text, integer, integer) to authenticated' \gexec
\set QUIET on
select numero as n1_attendu from public.devis where id = :D1 \gset
\set QUIET off
set local role authenticated;
set local request.jwt.claim.sub = :B;
\echo '--- 17 a. la copie SANS la garde, B sur un BROUILLON de A : OP027 quand même, venu d instantane_du_devis (son contexte), et rien de validé (attendu : t | t | t)'
select t.code = 'OP027' as code_attendu_t,
       position('instantane_du_devis' in t.contexte) > 0 as contexte_instantane_attendu_t,
       (select count(*) from public.devis_figes) = 0 as rien_de_valide_attendu_t
  from public.essai_55_tente(format('select public.essai_valider_sans_garde(%L, %L, %s)', :D3, :AUCUNE, :'RENDU')) t;
\echo '--- 17 b. la même, B sur D1 VALIDÉ de A, une empreinte fausse : la phrase porte le numéro de A — il FUIT ; c est ce que la garde protège (attendu : t | t)'
select t.code = 'OP003' as code_attendu_t,
       t.message = 'Ce devis est déjà validé (n° ' || :'n1_attendu' || ') : il ne se modifie plus.' as numero_fuit_attendu_t
  from public.essai_55_tente(format('select public.essai_valider_sans_garde(%L, %L, %s)', :D1, :AUCUNE, :'RENDU')) t;
rollback;
-- 17 c : la chaîne de TROIS copies (le filtre des assurances retiré de
-- l'instantané ; l'aperçu qui l'appelle ; la validation qui appelle cet
-- aperçu). L'aperçu est `security invoker` : sous la RLS, A n'y voit que SON
-- assurance ; la validation est `security definer` : elle en voit DEUX, et
-- l'empreinte diffère. Le filtre est la barrière contre un appel qui
-- connaîtrait l'empreinte « sans RLS ».
begin;
select replace(replace(pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure),
                       'public.instantane_du_devis(', 'public.essai_instantane_x('), 'where a.pro_id = v_pro', 'where true'),
       replace(replace(pg_get_functiondef('public.apercu_du_devis(uuid)'::regprocedure),
                       'public.apercu_du_devis(', 'public.essai_apercu_x('), 'public.instantane_du_devis(', 'public.essai_instantane_x('),
       replace(replace(pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure),
                       'public.valider_devis(', 'public.essai_valider_x('), 'public.apercu_du_devis(', 'public.essai_apercu_x('),
       'grant execute on function public.essai_instantane_x(uuid), public.essai_apercu_x(uuid), '
         || 'public.essai_valider_x(uuid, text, integer, integer) to authenticated' \gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.essai_apercu_x(:D3) ->> 'empreinte' as ex \gset
\set QUIET off
\echo '--- 17 c. A, sous la RLS : l aperçu de la copie voit UNE assurance ; la validation de la copie (definer) en voit deux : OP029 (attendu : 1 | t | t)'
select jsonb_array_length(public.essai_apercu_x(:D3) -> 'instantane' -> 'assurances') as assurances_vues_attendu_1,
       t.code = 'OP029' as code_attendu_t,
       t.message = :'PH_OP029' as phrase_attendu_t
  from public.essai_55_tente(format('select public.essai_valider_x(%L, %L, %s)', :D3, :'ex', :'RENDU')) t;
reset role;
\set QUIET on
select public.essai_apercu_x(:D3) ->> 'empreinte' as ex2 \gset
select public.essai_valider_x(:D3, :'ex2', :RENDU)::text as vx \gset
\set QUIET off
\echo '--- 17 c bis. l empreinte « sans RLS » (le propriétaire, le jeton de A gardé) : validé, et le bloc porte l assurance de B (attendu : t | 2 | t)'
select (:'vx')::jsonb -> 'deja' = 'false'::jsonb as valide_attendu_t,
       jsonb_array_length(f.instantane -> 'assurances') as assurances_figees_attendu_2,
       exists (select 1 from jsonb_array_elements(f.instantane -> 'assurances') e
                where e ->> 'attestation_chemin' = 'a5500000-0000-4000-8000-00000000000b/attestation.pdf') as assurance_de_b_attendu_t
  from public.devis_figes f where f.devis_id = :D3;
rollback;


\echo ''
\echo '##### 18. LE JOUR DE PARIS, À DES INSTANTS FIXÉS #####'
-- L'année du numéro vient de l'instantané (le jour de Paris de `now()`), la
-- date de `remis_le := now()` : le MÊME `now()`, et `devis_remis_check`
-- exige qu'ils s'accordent. Trois copies DÉRIVÉES par instant (l'instantané,
-- l'aperçu, la validation), `now()` remplacé par le même instant fixé dans
-- l'instantané et la validation, leurs appels renommés en chaîne. Des dates
-- PASSÉES, exprès (la leçon de 2c-E). Le compteur de 2025 est vide : le
-- numéro de l'hiver « avant » est exactement « DEV-2025-0001 » ; celui de
-- 2026 dépend de l'année du passage (D1 a peut-être pris le 1) : seul son
-- préfixe est jugé.
\echo '--- 18 a. now() est écrit une fois dans l instantané, deux fois dans la validation (attendu : t | t)'
select (select (length(f) - length(replace(f, 'now()', ''))) / length('now()') = 1
          from (select pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure) f) g) as now_instantane_attendu_t,
       (select (length(f) - length(replace(f, 'now()', ''))) / length('now()') = 2
          from (select pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure) f) g) as now_validation_attendu_t;
begin;
select replace(replace(pg_get_functiondef('public.instantane_du_devis(uuid)'::regprocedure),
                       'public.instantane_du_devis(', 'public.essai_inst_' || nom || '('), 'now()', instant),
       replace(replace(pg_get_functiondef('public.apercu_du_devis(uuid)'::regprocedure),
                       'public.apercu_du_devis(', 'public.essai_aper_' || nom || '('),
               'public.instantane_du_devis(', 'public.essai_inst_' || nom || '('),
       replace(replace(replace(pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure),
                               'public.valider_devis(', 'public.essai_vali_' || nom || '('),
                       'public.apercu_du_devis(', 'public.essai_aper_' || nom || '('), 'now()', instant),
       format('grant execute on function public.essai_inst_%1$s(uuid), public.essai_aper_%1$s(uuid), '
              'public.essai_vali_%1$s(uuid, text, integer, integer) to authenticated', nom)
  from (values ('hiver_avant', '''2025-12-31 22:59:59.999999+00''::timestamptz'),
               ('hiver_minuit', '''2025-12-31 23:00:00+00''::timestamptz'),
               ('ete_avant', '''2025-07-14 21:59:59.999999+00''::timestamptz'),
               ('ete_minuit', '''2025-07-14 22:00:00+00''::timestamptz')) v(nom, instant)
 order by nom \gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
savepoint s18;
\set QUIET on
select public.essai_aper_hiver_avant(:D3) ->> 'empreinte' as eh \gset
select public.essai_vali_hiver_avant(:D3, :'eh', :RENDU)::text as vh \gset
\set QUIET off
\echo '--- 18 b. une microseconde avant minuit à Paris, le 31/12/2025 : DEV-2025-0001, remis le 31/12/2025 à Paris (attendu : t | t | t)'
select (:'vh')::jsonb ->> 'numero' = 'DEV-2025-0001' as numero_2025_attendu_t,
       (remis_le at time zone 'Europe/Paris')::date = '2025-12-31' as jour_veille_attendu_t,
       annee = 2025 as annee_2025_attendu_t
  from public.devis where id = :D3;
rollback to savepoint s18;
\set QUIET on
select public.essai_aper_hiver_minuit(:D3) ->> 'empreinte' as eh \gset
select public.essai_vali_hiver_minuit(:D3, :'eh', :RENDU)::text as vh \gset
\set QUIET off
\echo '--- 18 c. à minuit à Paris : un numéro de 2026, remis le 01/01/2026 à Paris (attendu : t | t | t)'
select (:'vh')::jsonb ->> 'numero' like 'DEV-2026-%' as numero_2026_attendu_t,
       (remis_le at time zone 'Europe/Paris')::date = '2026-01-01' as jour_minuit_attendu_t,
       annee = 2026 as annee_2026_attendu_t
  from public.devis where id = :D3;
rollback to savepoint s18;
-- L'ÉTÉ (UTC+2) : un décalage FIXE d'une heure, ou un fuseau comme
-- Africa/Lagos, passait le seul cas d'hiver (la leçon du cas 10 bis c de
-- 2c-3a).
\set QUIET on
select public.essai_aper_ete_avant(:D3) ->> 'empreinte' as eh \gset
select public.essai_vali_ete_avant(:D3, :'eh', :RENDU)::text as vh \gset
\set QUIET off
\echo '--- 18 d. en été, une microseconde avant minuit à Paris : remis le 14/07/2025 (attendu : t | t)'
select (:'vh')::jsonb ->> 'numero' = 'DEV-2025-0001' as numero_2025_attendu_t,
       (remis_le at time zone 'Europe/Paris')::date = '2025-07-14' as jour_ete_veille_attendu_t
  from public.devis where id = :D3;
rollback to savepoint s18;
\set QUIET on
select public.essai_aper_ete_minuit(:D3) ->> 'empreinte' as eh \gset
select public.essai_vali_ete_minuit(:D3, :'eh', :RENDU)::text as vh \gset
\set QUIET off
\echo '--- 18 e. en été, à minuit à Paris : remis le 15/07/2025 (attendu : t | t)'
select (:'vh')::jsonb ->> 'numero' = 'DEV-2025-0001' as numero_2025_attendu_t,
       (remis_le at time zone 'Europe/Paris')::date = '2025-07-15' as jour_ete_minuit_attendu_t
  from public.devis where id = :D3;
rollback;


\echo ''
\echo '##### 19. LE COMPTEUR N EST JAMAIS max(rang) + 1 #####'
\echo '--- 19. dans la vraie validation, l insertion du compteur existe UNE fois (attendu : t)'
select (select count(*) from regexp_matches(pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure),
                                            'insert into public[.]devis_compteurs as c.*?returning c[.]dernier into v_rang;', 'g')) = 1
         as compteur_une_fois_attendu_t;
begin;
select regexp_replace(replace(pg_get_functiondef('public.valider_devis(uuid, text, integer, integer)'::regprocedure),
                              'public.valider_devis(', 'public.essai_valider_max('),
                      'insert into public[.]devis_compteurs as c.*?returning c[.]dernier into v_rang;',
                      'select coalesce(max(x.rang), 0) + 1 into v_rang from public.devis x '
                      || 'where x.pro_id = d.pro_id and x.annee = v_annee;'),
       'grant execute on function public.essai_valider_max(uuid, text, integer, integer) to authenticated' \gexec
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D2) ->> 'empreinte' as e2 \gset
select public.valider_devis(:D2, :'e2', :RENDU) ->> 'numero' as n2 \gset
\set QUIET off
\echo '--- 19 a. D2 validé (rang 2), puis supprimé : le compteur reste à 2 (attendu : DELETE 1)'
delete from public.devis where id = :D2;
savepoint s19;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.essai_valider_max(:D3, :'e3', :RENDU) ->> 'numero' as n3max \gset
\set QUIET off
\echo '--- 19 b. la copie « max(rang) + 1 » REDONNE à D3 le numéro du devis supprimé (attendu : t)'
select :'n3max' = :'n2' as numero_redonne_attendu_t;
rollback to savepoint s19;
\set QUIET on
select public.valider_devis(:D3, :'e3', :RENDU) ->> 'numero' as n3 \gset
\set QUIET off
\echo '--- 19 c. la vraie fonction ne le redonne pas : rang 3 (attendu : t | t)'
select :'n3' <> :'n2' as pas_redonne_attendu_t,
       (select rang from public.devis where id = :D3) = 3 as rang_trois_attendu_t;
rollback;


\echo ''
\echo '##### 20. LE RATTRAPAGE DE 49.6 TER N ÉCRIT PAS UN DEVIS VALIDÉ #####'
-- La forme mesurée par la critique (CT-5) : D1 VALIDÉ et D3 brouillon, puis,
-- déclencheurs muets, leurs totaux à 0 et une option à 500 (la SECONDE
-- branche du rattrapage : options à 0, une option non nulle) ; `origin`
-- remis et AFFIRMÉ ; puis `\ir schema.sql`, jamais une COPIE du bloc de
-- 49.6 ter (un sabotage du schéma ne la toucherait pas). D3 rattrapé, D1
-- non. `ctid` et non `xmin` : D1 a été écrit DANS cette transaction, et une
-- seconde écriture garderait le même `xmin` ; elle changerait son `ctid`.
\echo '--- 20. (les sorties du rejeu sont masquées ; une erreur s afficherait quand même)'
begin;
set local session_replication_role = replica;
update public.devis set total_ht_centimes = 0, total_tva_centimes = 0, total_ttc_centimes = 0, total_ttc_options_centimes = 0
 where id in (:D1, :D3);
insert into public.devis_lignes (id, devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes,
                                 taux_tva_centiemes, offert, total_centimes, generation) values
 ('f5500000-0000-4000-8000-0000000000e1', :D1, 2000, 'option', 'Option glissée', 1000, 'u', 500, 0, false, 500, 50),
 ('f5500000-0000-4000-8000-0000000000e3', :D3, 2000, 'option', 'Option glissée', 1000, 'u', 500, 0, false, 500, 50);
set local session_replication_role = origin;
\echo '--- 20 a. revenu à origin avant le rejeu (attendu : t)'
select current_setting('session_replication_role') = 'origin' as origine_attendu_t;
\set QUIET on
select ctid::text as ctid_d1, generation as gen_d1 from public.devis where id = :D1 \gset
\set QUIET off
set local client_min_messages = warning;
\o /dev/null
\ir schema.sql
\o
\echo '--- 20 b. D1, validé : la même version de la ligne, la même horloge, toujours remis, ses totaux laissés à 0 (attendu : t | t | t | t)'
select ctid::text = :'ctid_d1' as meme_version_attendu_t,
       generation = :gen_d1 as meme_horloge_attendu_t,
       statut = 'remis' as toujours_valide_attendu_t,
       total_ttc_options_centimes = 0 as non_rattrape_attendu_t
  from public.devis where id = :D1;
\echo '--- 20 c. D3, brouillon : rattrapé (le « t » qui rend crédible le cas 20 b) (attendu : t)'
select total_ttc_options_centimes > 0 as d3_rattrape_attendu_t from public.devis where id = :D3;
rollback;


\echo ''
\echo '##### 21. LE 10 000e NUMÉRO #####'
\echo '--- 21. le compteur de A porté à 9 999 par le superutilisateur (un compteur MONTE : permis) (attendu : UPDATE 1)'
begin;
update public.devis_compteurs set dernier = 9999 where pro_id = :A and annee = (select annee from public.devis where id = :D1);
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
\set QUIET off
\echo '--- 21 a. D3 reçoit le rang 10 000, sur cinq chiffres ; devis_remis_check l accepte (attendu : t | t)'
select rang = 10000 as rang_attendu_t,
       numero = 'DEV-' || annee || '-10000' as numero_cinq_chiffres_attendu_t
  from public.devis where id = :D3;
rollback;


\echo ''
\echo '##### 22. LA PORTE D11 NE LAISSE PASSER QUE LES LIENS, ET SEULEMENT VERS VIDE #####'
-- Un déclencheur créé DANS l'essai, sur `clients`, qui écrit à profondeur 2
-- (comme la cascade) : `pg_trigger_depth()` seul ne suffit pas.
\echo '--- 22. un déclencheur qui RÉÉCRIT l objet de D1 quand A supprime la fiche C1 (attendu : ERROR OP003)'
begin;
create function public.essai_ecrit_l_objet() returns trigger language plpgsql as $f$
begin
  update public.devis set objet = 'Réécrit par un déclencheur', generation = generation + 1000
   where id = 'd5500000-0000-4000-8000-0000000000d1';
  return old;
end;
$f$;
create trigger zz_essai_ecrit_l_objet after delete on public.clients
  for each row execute function public.essai_ecrit_l_objet();
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.clients where id = :C1;
rollback;
\echo '--- 22 a. le code et la phrase du devis (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_DEVIS' as phrase_attendu_t;
\echo '--- 22 bis. un déclencheur qui REDIRIGE le client de D1 vers C2 (attendu : ERROR OP003)'
begin;
-- Il ne change QUE `client_id` (ni l'horloge, ni rien d'autre) : sinon la
-- clause « seuls les trois liens changent » le refuserait à elle seule, et
-- ce cas ne verrait plus la clause « seulement vers vide » (sabotage S12 du
-- banc : la clause remplacée par `true`, l'essai restait vert, MESURÉ).
create function public.essai_redirige_le_client() returns trigger language plpgsql as $f$
begin
  update public.devis set client_id = 'c5500000-0000-4000-8000-0000000000c2'
   where id = 'd5500000-0000-4000-8000-0000000000d1';
  return old;
end;
$f$;
create trigger zz_essai_redirige_le_client after delete on public.clients
  for each row execute function public.essai_redirige_le_client();
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.clients where id = :C1;
rollback;
\echo '--- 22 bis a. le code et la phrase du devis (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_DEVIS' as phrase_attendu_t;
\echo '--- 22 ter. SANS ces déclencheurs, la même suppression passe : D1 reste validé, son client à vide (attendu : DELETE 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from public.clients where id = :C1;
\echo '--- 22 ter a. (attendu : t)'
select statut = 'remis' and client_id is null as valide_sans_client_attendu_t from public.devis where id = :D1;
rollback;
-- La même clause « seulement vers vide », pour les deux autres liens
-- (relecture CTL-1 : elles retirées, tout restait vert).
\echo '--- 22 quater. un déclencheur qui REDIRIGE le lien de la DEMANDE de D1 (attendu : ERROR OP003)'
begin;
insert into public.quote_requests (id, client_id, professional_id, metier, description, ville, budget, statut) values
 ('e5500000-0000-4000-8000-00000000a0a2', :B, :A, 'macon', 'Une autre demande', 'Lambesc', 'environ 1 000 €', 'accepte');
create function public.essai_redirige_la_demande() returns trigger language plpgsql as $f$
begin
  update public.devis set quote_request_id = 'e5500000-0000-4000-8000-00000000a0a2'
   where id = 'd5500000-0000-4000-8000-0000000000d1';
  return old;
end;
$f$;
create trigger zz_essai_redirige_la_demande after delete on public.clients
  for each row execute function public.essai_redirige_la_demande();
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.clients where id = :C1;
rollback;
\echo '--- 22 quater a. le code et la phrase du devis (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_DEVIS' as phrase_attendu_t;
\echo '--- 22 quinquies. un déclencheur qui REDIRIGE le lien de l URGENCE de D1 (attendu : ERROR OP003)'
begin;
insert into public.sos_requests (id, client_id, professional_id, metier_key, probleme_key, statut) values
 ('e5500000-0000-4000-8000-00000000b0a2', :B, :A, 'plomberie', 'fuite', 'acceptee');
create function public.essai_redirige_l_urgence() returns trigger language plpgsql as $f$
begin
  update public.devis set sos_request_id = 'e5500000-0000-4000-8000-00000000b0a2'
   where id = 'd5500000-0000-4000-8000-0000000000d1';
  return old;
end;
$f$;
create trigger zz_essai_redirige_l_urgence after delete on public.clients
  for each row execute function public.essai_redirige_l_urgence();
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set LAST_ERROR_SQLSTATE ''
\set LAST_ERROR_MESSAGE ''
delete from public.clients where id = :C1;
rollback;
\echo '--- 22 quinquies a. le code et la phrase du devis (attendu : t | t)'
select :'LAST_ERROR_SQLSTATE' = 'OP003' as code_attendu_t,
       :'LAST_ERROR_MESSAGE' = :'PH_DEVIS' as phrase_attendu_t;


-- Sept comportements de `valider_devis` n'étaient gardés QUE par la copie de
-- son corps entier (`verifier-legal`) : recopiée avec un changement, elle
-- les laissait tous passer (relecture CTL-4, MESURÉ). Chaque cas passe par
-- `essai_55_tente` : aucune erreur de psql de plus.
\echo ''
\echo '##### 23. CE QUE SEULE LA FORME ENTIÈRE DE valider_devis GARDAIT #####'
\echo '--- 23 a. un logo JPEG de 900 octets (M2 permet le JPEG) : D3 validé (attendu : aucune)'
begin;
insert into storage.objects (bucket_id, name, metadata)
values ('logos', 'a5500000-0000-4000-8000-00000000000a/logo-1234567890123.jpg', '{"size": 900, "mimetype": "image/jpeg"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.emetteur set logo_chemin = 'a5500000-0000-4000-8000-00000000000a/logo-1234567890123.jpg' where pro_id = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
select t.code as code_attendu_aucune
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, %s)', :D3, :'e3', :'RENDU')) t;
rollback;
\echo '--- 23 b. un logo PNG de 2 097 152 octets, la borne de l espace logos : D3 validé (attendu : aucune)'
begin;
insert into storage.objects (bucket_id, name, metadata)
values ('logos', 'a5500000-0000-4000-8000-00000000000a/logo-1234567890123.png', '{"size": 2097152, "mimetype": "image/png"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.emetteur set logo_chemin = :LOGO where pro_id = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
select t.code as code_attendu_aucune
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, %s)', :D3, :'e3', :'RENDU')) t;
rollback;
\echo '--- 23 c. l attestation présente dans logos, ABSENTE de documents : refusée (attendu : OP032 | t)'
begin;
delete from storage.objects where bucket_id = 'documents' and name = 'a5500000-0000-4000-8000-00000000000a/attestation.pdf';
insert into storage.objects (bucket_id, name, metadata)
values ('logos', 'a5500000-0000-4000-8000-00000000000a/attestation.pdf', '{"size": 900, "mimetype": "application/pdf"}');
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
select t.code as code_attendu_op032, t.message = :'PH_OP032_ATT' as phrase_attendu_t
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, %s)', :D3, :'e3', :'RENDU')) t;
rollback;
\echo '--- 23 d. une empreinte VIDE : OP029, jamais une erreur en anglais (attendu : OP029 | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
select t.code as code_attendu_op029, t.message = :'PH_OP029' as phrase_attendu_t
  from public.essai_55_tente(format('select public.valider_devis(%L, null, %s)', :D3, :'RENDU')) t;
rollback;
\echo '--- 23 e. un point manque ET l empreinte est périmée : OP030 d abord (attendu : OP030)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set delai_execution = null, generation = 10 where id = :D3;
select t.code as code_attendu_op030
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, %s)', :D3, :AUCUNE, :'RENDU')) t;
rollback;
\echo '--- 23 f. (4, 6) : le bon gabarit, une composition hors de la liste (attendu : OP028)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
select t.code as code_attendu_op028
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, 4, 6)', :D3, :'e3')) t;
rollback;
\echo '--- 23 g. D3 rattaché à la demande de P ; P a bloqué QUELQU UN D AUTRE (B) : D3 validé (attendu : aucune)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :P;
insert into public.blocages (bloqueur_id, bloque_id) values (:P, :B);
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, generation = 10 where id = :D3;
\set QUIET on
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
\set QUIET off
select t.code as code_attendu_aucune
  from public.essai_55_tente(format('select public.valider_devis(%L, %L, %s)', :D3, :'e3', :'RENDU')) t;
rollback;

-- La relecture SEC-2 de 2c-3b-1 (MESURÉ) : la cascade D11 laissait
-- `tient_le_devis` poser `modifie_le` sur un devis VALIDÉ, et RELIRE ses
-- totaux dans `devis_tva`, que l'éditeur SQL pouvait récrire (100 000 → 1).
-- Corrigé en 2c-3b-3 : un retour en tête de `tient_le_devis` pour un devis
-- validé (`old.statut`), et `trg_fige_la_ventilation`, qui refuse avec la
-- phrase du DEVIS (aucun client n'écrit la ventilation : seul l'éditeur SQL
-- la voit). Chaque refus passe par `essai_55_tente` : aucune erreur de psql
-- de plus.
\echo ''
\echo '##### 24. UN DEVIS VALIDÉ NE BOUGE PLUS QUAND UN LIEN PASSE À VIDE (relecture SEC-2, 2c-3b-3) #####'
\echo '--- 24 a. l éditeur SQL récrit la ventilation de D1, validé (attendu : OP003 | t)'
begin;
select t.code as code_attendu_op003, t.message = :'PH_DEVIS' as phrase_attendu_t
  from public.essai_55_tente(format('update public.devis_tva set base_centimes = 1 where devis_id = %L', :D1)) t;
rollback;
\echo '--- 24 a bis. l éditeur SQL DÉPLACE la ventilation de D1, validé, vers D3, brouillon (attendu : OP003 | t)'
-- Le banc de 2c-3b-3 (T3b) : un figeage qui ne regardait que le devis
-- d'ARRIVÉE laissait sortir la ventilation d'un devis validé vers un
-- brouillon — l'ANCIEN devis compte aussi. Vers un taux que D3 n'a pas, pour
-- que seule la règle puisse refuser.
begin;
select t.code as code_attendu_op003, t.message = :'PH_DEVIS' as phrase_attendu_t
  from public.essai_55_tente(format(
    'update public.devis_tva set devis_id = %L, taux_tva_centiemes = 2000, '
    || 'tva_centimes = public.devis_tva_de(base_centimes, 2000) where devis_id = %L', :D3, :D1)) t;
rollback;
\echo '--- 24 b. l éditeur SQL lui ajoute un taux (attendu : OP003 | t)'
begin;
select t.code as code_attendu_op003, t.message = :'PH_DEVIS' as phrase_attendu_t
  from public.essai_55_tente(format('insert into public.devis_tva (devis_id, taux_tva_centiemes) values (%L, 2000)', :D1)) t;
rollback;
\echo '--- 24 c. l éditeur SQL retire sa ventilation, seule (attendu : OP003 | t)'
begin;
select t.code as code_attendu_op003, t.message = :'PH_DEVIS' as phrase_attendu_t
  from public.essai_55_tente(format('delete from public.devis_tva where devis_id = %L', :D1)) t;
rollback;
\echo '--- 24 d. la ventilation d un BROUILLON (D3) se récrit toujours par la même voie : le « aucune » qui rend crédibles les trois refus (attendu : aucune)'
begin;
select t.code as code_attendu_aucune
  from public.essai_55_tente(format('update public.devis_tva set nb_lignes = nb_lignes where devis_id = %L', :D3)) t;
rollback;
\echo '--- 24 e. la porte D11 : A supprime la fiche C1, celle de D1 validé et de deux brouillons (attendu : DELETE 1)'
begin;
\set QUIET on
select modifie_le::text as m24, generation as g24, total_ht_centimes as h24, total_ttc_centimes as t24,
       md5((to_jsonb(d) - array['client_id', 'modifie_le'])::text) as r24
  from public.devis d where id = :D1 \gset
select max(modifie_le)::text as mb24 from public.devis where id in (:D2, :D3) \gset
\set QUIET off
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from public.clients where id = :C1;
reset role;
\echo '--- 24 e bis. D1 reste validé, son client à vide, et RIEN d autre ne bouge : ni sa date de modification, ni son horloge, ni ses totaux (attendu : t | t | t | t | t)'
select statut = 'remis' and client_id is null as valide_sans_client_attendu_t,
       modifie_le = :'m24'::timestamptz as date_inchangee_attendu_t,
       generation = :g24 as horloge_inchangee_attendu_t,
       total_ht_centimes = :h24 and total_ttc_centimes = :t24 as totaux_inchanges_attendu_t,
       md5((to_jsonb(d) - array['client_id', 'modifie_le'])::text) = :'r24' as reste_identique_attendu_t
  from public.devis d where id = :D1;
\echo '--- 24 e ter. les deux BROUILLONS de la fiche passent, eux, par tout le déclencheur : leur date de modification bouge (attendu : t)'
select bool_and(client_id is null and modifie_le > :'mb24'::timestamptz) as brouillons_dates_attendu_t
  from public.devis where id in (:D2, :D3);
rollback;
\echo '--- 24 f. la ventilation de D1 récrite, son figeage muet le temps d une écriture (attendu : UPDATE 1)'
begin;
set local session_replication_role = replica;
update public.devis_tva set base_centimes = 1 where devis_id = :D1;
set local session_replication_role = origin;
\echo '--- 24 f bis. puis la porte D11 : la cascade ne RELIT pas cette ventilation dans D1 validé (attendu : DELETE 1)'
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from public.clients where id = :C1;
reset role;
\echo '--- 24 f ter. le total de D1 reste celui qu il avait, et D1 reste validé, son client à vide (attendu : t | t)'
select total_ht_centimes = 100000 as total_garde_attendu_t,
       statut = 'remis' and client_id is null as valide_sans_client_attendu_t
  from public.devis where id = :D1;
rollback;
\echo '--- 24 g. D3, rattaché à la demande de P, validé ; P supprime son compte : D3 reste validé, le lien à vide, sa date et ses totaux intacts — et la validation, elle, a posé sa date (attendu : t | t | t | t | t)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
update public.devis set quote_request_id = :QA, generation = 10 where id = :D3;
\set QUIET on
select modifie_le::text as mv3 from public.devis where id = :D3 \gset
select public.apercu_du_devis(:D3) ->> 'empreinte' as e3 \gset
select public.valider_devis(:D3, :'e3', :RENDU)::text as v3 \gset
select modifie_le::text as m3, total_ttc_centimes as t3 from public.devis where id = :D3 \gset
\set QUIET off
select :'m3'::timestamptz > :'mv3'::timestamptz as date_de_validation_posee_attendu_t;
set local request.jwt.claim.sub = :P;
select public.preparer_suppression_compte() is not null as p_part_attendu_t;
reset role;
select quote_request_id is null and statut = 'remis' as valide_sans_demande_attendu_t,
       modifie_le = :'m3'::timestamptz as date_inchangee_attendu_t,
       total_ttc_centimes = :t3 as totaux_inchanges_attendu_t
  from public.devis where id = :D3;
rollback;
\echo '--- 24 h. A supprime D1, validé, EN ENTIER (décision Q2) : la cascade de sa ventilation passe le figeage (attendu : DELETE 1)'
begin;
set local role authenticated;
set local request.jwt.claim.sub = :A;
delete from public.devis where id = :D1;
reset role;
\echo '--- 24 h bis. ni ventilation, ni lignes, ni bloc de D1 (attendu : 0 | 0 | 0)'
select (select count(*) from public.devis_tva where devis_id = :D1) as ventilation_attendu_0,
       (select count(*) from public.devis_lignes where devis_id = :D1) as lignes_attendu_0,
       (select count(*) from public.devis_figes where devis_id = :D1) as bloc_attendu_0;
rollback;
\echo '--- 24 i. trg_fige_la_ventilation : « before insert or update or delete », par ligne, sur devis_tva ; sa fonction, appelable ni par anon ni par authenticated (attendu : t | f | f)'
select exists (select 1 from pg_trigger t
                where t.tgrelid = 'public.devis_tva'::regclass and t.tgname = 'trg_fige_la_ventilation' and not t.tgisinternal
                  and t.tgtype & 1 = 1 and t.tgtype & 2 = 2 and t.tgtype & 4 = 4 and t.tgtype & 8 = 8 and t.tgtype & 16 = 16
                  and t.tgfoid = 'public.fige_la_ventilation()'::regprocedure) as declencheur_attendu_t,
       has_function_privilege('anon', 'public.fige_la_ventilation()', 'execute') as anon_attendu_f,
       has_function_privilege('authenticated', 'public.fige_la_ventilation()', 'execute') as authenticated_attendu_f;


\echo ''
\set QUIET on
drop function if exists public.essai_55_tente(text);
\set QUIET off
\echo 'FIN — 44 refus attendus'
