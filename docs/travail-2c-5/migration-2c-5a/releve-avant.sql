-- LE RELEVÉ D'AVANT la migration 2c-5a (lot_2c_5a_reponse_du_client) — SupabaseLecture.execute_sql,
-- JUSTE AVANT l'envoi. Toutes les lignes justes, sinon on n'envoie pas (LISEZ-MOI.md).
with t as (select to_regclass('public.devis_suites')::oid as t),
f (k, sig) as (values
    (40, 'public.fin_de_validite(timestamptz,integer)'),
    (41, 'public.borne_de_l_accord(date,date,date)'),
    (42, 'public.zone_de(text,boolean,text,date,date,boolean)'),
    (43, 'public.rangement_de(text,boolean,timestamptz,integer,date,text,date,text,timestamptz,jsonb,jsonb)'),
    (44, 'public.tient_la_suite_du_devis()'),
    (45, 'public.rangement_du_devis(uuid)'),
    (46, 'public.mes_devis_en_liste(integer)'),
    (47, 'public.mes_donnees()')),
h as (select f.k, split_part(split_part(f.sig, '(', 1), '.', 2) as nom, p.*
        from f left join pg_proc p on p.oid = to_regprocedure(f.sig)::oid),
c as (select c.* from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f')),
p as (select p.*, format('%s|%s|%s|%s|%s|%s', p.oid::regprocedure, md5(p.prosrc), p.prosecdef, p.provolatile::text, p.proconfig::text,
             array(select unnest(p.proacl)::text order by 1)) as tout
        from pg_proc p where p.pronamespace = 'public'::regnamespace),
m (n, objet, valeur) as (
  select v.* from (select count(*) filter (where a.state = 'active') as actives, count(*) filter (where a.xact_start is not null) as ouvertes,
                          count(*) filter (where a.state is null or a.query = '<insufficient privilege>') as illisibles
                     from pg_stat_activity a where a.pid <> pg_backend_pid() and a.backend_type = 'client backend') a,
       lateral (values (2, 'requêtes actives des autres sessions', a.actives::text), (3, 'transactions ouvertes des autres sessions', a.ouvertes::text),
                       (4, 'sessions illisibles', a.illisibles::text)) v
  union all select 1, 'ce rôle voit les autres sessions (sinon 2 à 4 ne prouvent rien)',
         (r.rolsuper or pg_has_role(r.oid, 'pg_read_all_stats', 'member'))::text from pg_roles r where r.rolname = current_user
  union all select 5, 'verrous des autres sessions sur devis, devis_figes, devis_lignes, storage.objects', count(*)::text from pg_locks k
         where k.pid <> pg_backend_pid() and k.database = (select d.oid from pg_database d where d.datname = current_database())
           and k.relation in ('public.devis'::regclass, 'public.devis_figes'::regclass, 'public.devis_lignes'::regclass, 'storage.objects'::regclass)
  union all select v.* from t, lateral (values
    (10, 'devis_suites', case when t.t is null then 'absente' else 'présente' end),
    (11, 'colonnes : nom, type, non vide, défaut', (select string_agg(format('%s %s %s %s', a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull, a.atthasdef), ', '
         order by a.attnum) from pg_attribute a where a.attrelid = t.t and a.attnum > 0 and not a.attisdropped)),
    (12, 'contraintes : nom, validée, définition', (select string_agg(format('%s %s %s', k.conname, k.convalidated, replace(pg_get_constraintdef(k.oid), 'public.', '')), ' ; '
         order by k.conname) from pg_constraint k where k.conrelid = t.t)),
    (13, 'index : valide, définition', (select string_agg(format('%s %s', i.indisvalid, replace(pg_get_indexdef(i.indexrelid), 'public.', '')), ' ; '
         order by i.indexrelid::regclass::text) from pg_index i where i.indrelid = t.t)),
    (14, 'RLS posée, RLS forcée, propriétaire', (select format('%s %s %s', c.relrowsecurity, c.relforcerowsecurity, c.relowner::regrole) from c where c.oid = t.t)),
    (15, 'politique : nom, permissive, rôles, commande, using, with check', (select string_agg(format('%s %s %s %s %s %s', o.policyname, o.permissive, o.roles::text, o.cmd,
         replace(o.qual, 'public.', ''), replace(o.with_check, 'public.', '')), ' ; ' order by o.policyname) from pg_policies o where o.schemaname = 'public' and o.tablename = 'devis_suites')),
    (16, 'droits de TABLE, en valeur absolue', (select array(select unnest(c.relacl)::text order by 1)::text from c where c.oid = t.t)),
    (17, 'droits de COLONNE, en valeur absolue', (select string_agg(a.attname || ' ' || array(select unnest(a.attacl)::text order by 1)::text, ' ; ' order by a.attnum)
         from pg_attribute a where a.attrelid = t.t and a.attnum > 0 and a.attacl is not null)),
    (18, 'déclencheur : actif, définition', (select string_agg(g.tgenabled::text || ' ' || replace(pg_get_triggerdef(g.oid), 'public.', ''), ' ; ' order by g.tgname)
         from pg_trigger g where g.tgrelid = t.t and not g.tgisinternal)),
    (19, 'commentaire de la table (md5)', md5(obj_description(t.t, 'pg_class'))),
    (20, 'lignes de devis_suites', case when t.t is null then null else (xpath('/row/n/text()', query_to_xml('select count(*) as n from public.devis_suites', false, true, '')))[1]::text end),
    (21, 'l’index que demande la clé étrangère', (select format('%s %s', i.indisvalid, replace(pg_get_indexdef(i.indexrelid), 'public.', '')) from pg_index i
         where i.indexrelid = to_regclass('public.idx_devis_id_pro')))) v
  union all select h.k, h.nom || ' : md5 du corps, langage, volatilité, definer, réglages, retour, droits, commentaire (md5)',
         case when h.oid is not null then format('%s %s %s %s %s %s %s %s', md5(h.prosrc), (select l.lanname from pg_language l where l.oid = h.prolang), h.provolatile::text, h.prosecdef,
              h.proconfig::text, replace(pg_get_function_result(h.oid), 'public.', ''), array(select unnest(h.proacl)::text order by 1)::text, md5(obj_description(h.oid, 'pg_proc'))) end from h
  union all select v.* from (select count(*) as n, count(*) filter (where p.prorettype = 'trigger'::regtype) as decl,
           count(*) filter (where p.prorettype = 'trigger'::regtype and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))) as portes,
           count(*) filter (where p.prosecdef and has_function_privilege('anon', p.oid, 'execute')) as anon,
           count(*) filter (where p.proowner <> 'postgres'::regrole) as autres,
           count(*) filter (where p.proname in (select h.nom from h)) as huit,
           md5(string_agg(p.tout, chr(10) order by p.oid::regprocedure::text collate "C") filter (where p.proname not in (select h.nom from h))) as voisines,
           count(*) filter (where p.prosecdef) || ' ' || md5(string_agg(p.oid::regprocedure::text, chr(10) order by p.oid::regprocedure::text collate "C") filter (where p.prosecdef)) as definers,
           string_agg(p.proname || ' ' || md5(p.tout), ' ; ' order by p.proname) filter (where p.proname in ('est_mon_entreprise', 'mes_entreprises', 'mes_donnees_sans_masquage', 'recalcule_chantier')) as appelees
      from p) x, lateral (values (48, 'définitions portant l’un de ces huit noms (aucune surcharge)', x.huit::text), (70, 'fonctions de déclencheur appelables par anon ou authenticated', x.portes::text),
           (71, 'fonctions security definer appelables par anon', x.anon::text), (72, 'fonctions de public qui n’appartiennent pas à postgres', x.autres::text),
           (81, 'fonctions de public', x.n::text), (82, 'fonctions de déclencheur de public', x.decl::text), (90, 'les fonctions appelées par la migration (md5 de tout)', x.appelees),
           (91, 'les AUTRES fonctions de public (md5 : corps, réglages, droits)', x.voisines), (92, 'les fonctions security definer (nombre, md5 des signatures)', x.definers)) v
  union all select 73, 'TRUNCATE, REFERENCES, TRIGGER, MAINTAIN d’anon ou authenticated sur les tables de public', count(*)::text from c, lateral aclexplode(c.relacl) a
         where a.grantee in ('anon'::regrole, 'authenticated'::regrole) and a.privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN')
  union all select 74, 'tables de public qui n’appartiennent pas à postgres', count(*) filter (where c.relowner <> 'postgres'::regrole)::text from c
  union all select 80, 'tables de public', count(*)::text from c where c.relkind = 'r'
  union all select 83, 'politiques de public', count(*)::text from pg_policies o where o.schemaname = 'public'
  union all select 93, 'les AUTRES tables : RLS et droits de table (md5)', md5(string_agg(format('%s|%s|%s', c.relname, c.relrowsecurity, array(select unnest(c.relacl)::text order by 1)), chr(10) order by c.relname))
         from c, t where c.oid is distinct from t.t
  union all select 94, 'les AUTRES tables : colonnes et leurs droits (md5)', md5(string_agg(format('%s|%s|%s|%s|%s|%s', c.relname, a.attnum, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull,
         array(select unnest(a.attacl)::text order by 1)), chr(10) order by c.relname, a.attnum)) from t, c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped where c.oid is distinct from t.t
  union all select 95, 'les AUTRES tables : contraintes (nombre, md5)', count(*) || ' ' || md5(string_agg(k.conname || k.convalidated || pg_get_constraintdef(k.oid), chr(10) order by k.conname, c.relname))
         from t, c join pg_constraint k on k.conrelid = c.oid where c.oid is distinct from t.t
  union all select 96, 'les AUTRES tables : index (nombre, md5)', count(*) || ' ' || md5(string_agg(pg_get_indexdef(i.indexrelid) || i.indisvalid, chr(10) order by i.indexrelid::regclass::text collate "C"))
         from t, c join pg_index i on i.indrelid = c.oid where c.oid is distinct from t.t
  union all select 97, 'les AUTRES politiques, public et stockage (nombre, md5)', count(*) || ' ' || md5(string_agg(format('%s|%s|%s|%s|%s|%s', o.tablename, o.policyname, o.roles::text, o.cmd, o.qual, o.with_check), chr(10)
         order by o.schemaname, o.tablename, o.policyname)) from pg_policies o where o.schemaname in ('public', 'storage') and o.tablename <> 'devis_suites'
  union all select 98, 'les AUTRES déclencheurs de public (nombre, md5)', count(*) || ' ' || md5(string_agg(g.tgenabled::text || pg_get_triggerdef(g.oid), chr(10) order by c.relname, g.tgname))
         from t, c join pg_trigger g on g.tgrelid = c.oid and not g.tgisinternal where c.oid is distinct from t.t
  union all select 99, 'les droits par défaut de postgres dans public', string_agg(d.defaclobjtype::text || ' ' || array(select unnest(d.defaclacl)::text order by 1)::text, ' ; ' order by d.defaclobjtype::text)
         from pg_default_acl d where d.defaclnamespace = 'public'::regnamespace and d.defaclrole = 'postgres'::regrole
  union all select 100, 'PostgreSQL ; espaces du stockage', current_setting('server_version_num') || ' ; ' || (select count(*) from storage.buckets)
  union all select 110, 'comptes ; devis validés ; documents rangés ; objets de l’espace devis', concat_ws(' ; ', (select count(*) from auth.users), (select count(*) from public.devis d where d.statut = 'remis'),
         (select count(*) from public.devis_figes x where x.document_chemin is not null), (select count(*) from storage.objects o where o.bucket_id = 'devis'))
  union all select e.n, e.quoi || ' : lignes, empreinte id:xmin, relfilenode', concat_ws(' ', e.lignes, coalesce(e.empreinte, 'aucune'), (select r.relfilenode from pg_class r where r.oid = e.t::regclass)) from (
    select 111 as n, 'devis' as quoi, 'public.devis' as t, count(*) as lignes, md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) as empreinte from public.devis x
    union all select 112, 'devis_lignes', 'public.devis_lignes', count(*), md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) from public.devis_lignes x
    union all select 113, 'devis_tva', 'public.devis_tva', count(*), md5(string_agg(x.devis_id || ':' || x.taux_tva_centiemes || ':' || x.xmin, ',' order by x.devis_id, x.taux_tva_centiemes)) from public.devis_tva x
    union all select 114, 'devis_figes', 'public.devis_figes', count(*), md5(string_agg(x.devis_id || ':' || x.xmin, ',' order by x.devis_id)) from public.devis_figes x
    union all select 115, 'devis_compteurs', 'public.devis_compteurs', count(*), md5(string_agg(x.pro_id || ':' || x.annee || ':' || x.xmin, ',' order by x.pro_id, x.annee)) from public.devis_compteurs x
    union all select 116, 'emetteur', 'public.emetteur', count(*), md5(string_agg(x.pro_id || ':' || x.xmin, ',' order by x.pro_id)) from public.emetteur x
    union all select 117, 'fiches pro', 'public.professional_profiles', count(*), md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) from public.professional_profiles x
    union all select 118, 'objets du stockage', 'storage.objects', count(*), md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) from storage.objects x) e
),
attendus (n, attendu) as (values
  (1, 'true'),
  (2, '0'),
  (3, '0'),
  (4, '0'),
  (5, '0'),
  (10, 'absente'),
  (11, 'vide'),
  (12, 'vide'),
  (13, 'vide'),
  (14, 'vide'),
  (15, 'vide'),
  (16, 'vide'),
  (17, 'vide'),
  (18, 'vide'),
  (19, 'vide'),
  (20, 'vide'),
  (21, 't CREATE UNIQUE INDEX idx_devis_id_pro ON devis USING btree (id, pro_id)'),
  (40, 'vide'),
  (41, 'vide'),
  (42, 'vide'),
  (43, 'vide'),
  (44, 'vide'),
  (45, 'vide'),
  (46, '47dcd2234bdb9e3bb7750d940dba96e6 sql s f {search_path=public} TABLE(devis jsonb, etat text) {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} 959fbfbccba5fabf29a65cd80ae79d46'),
  (47, 'e6461e7d204bdbfdabb27e13a5dbc60e sql s f {search_path=public} jsonb {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} '),
  (48, '2'),
  (70, '0'),
  (71, '0'),
  (72, '0'),
  (73, '0'),
  (74, '0'),
  (80, '51'),
  (81, '136'),
  (82, '65'),
  (83, '86'),
  (90, 'est_mon_entreprise 8e0247167a7538393955b060110430f6 ; mes_donnees_sans_masquage 17f770e968b7ce7d238a906d2eb92e42 ; mes_entreprises 3e2e22db4b9205c88b3eba208c3c3ba2 ; recalcule_chantier f3248650b23b80b3252672ab3e8a841f'),
  (91, '8be329aaa36773604849f8ff06574e4e'),
  (92, '66 3dc1131c2a7c7b4a11da18d21ef88ede'),
  (93, '2450599ae4e0498e248259ae0614537b'),
  (94, '112fb6e6f4bceecb9f0e5bcd236fbb92'),
  (95, '318 7e7d3a8dc5b93297229b3a85aad687e9'),
  (96, '123 9161915478baf209cb19029a28865c2e'),
  (97, '99 2a7c8c6a9b5c299fa63bdc788a1dc5cc'),
  (98, '84 ec0cf6e5d68a6cb52cf7f9461fe28c5e'),
  (99, 'f {anon=X/postgres,authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; r {anon=arwd/postgres,authenticated=arwd/postgres,postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres} ; S {anon=rwU/postgres,authenticated=rwU/postgres,postgres=rwU/postgres,service_role=rwU/postgres}'),
  (100, '170012 ; 7'),
  (110, '14 ; 0 ; 0 ; 0'),
  (111, '3 c4876ff6202bea7506d5d82dcb402ff7 26689'),
  (112, '11 af6fede84b0d49e3503954b371222140 26725'),
  (113, '4 af73d80015f4dd5d599fcc7bddfb25c3 26744'),
  (114, '0 aucune 28200'),
  (115, '1 424aa9a07b22f70a25347c95e3eb5f07 28183'),
  (116, '1 73363617110591ce3ab0fbe8cdc19d40 26451'),
  (117, '8 38a204458721c56cb08b1d2ee77f0029 17505'),
  (118, '100 39f4c2d04e6d7bd778534cb5a1f3e9ae 17328'))
select m.n, m.objet, coalesce(m.valeur, 'vide') as valeur, a.attendu, coalesce(m.valeur, 'vide') is not distinct from a.attendu as juste
  from m full join attendus a using (n) order by 5, 1;
