-- LE RELEVÉ D'APRÈS la migration 2c-5b (lot_2c_5b_nouvelle_version) — SupabaseLecture.execute_sql,
-- juste après l'envoi. Toutes les lignes justes, sinon pas de git pull (LISEZ-MOI.md).
with d as (select 'public.devis'::regclass::oid as t),
s as (select to_regclass('public.devis_suites')::oid as t),
l as (select a.* from d, pg_attribute a where a.attrelid = d.t and a.attname in ('remplace_id', 'remplace_numero', 'remplace_jour') and not a.attisdropped),
f (k, sig) as (values
    (30, 'public.rangement_du_devis(uuid)'),
    (31, 'public.mes_devis_en_liste(integer)'),
    (32, 'public.tient_la_version_du_devis()'),
    (33, 'public.refaire_devis(uuid,uuid)'),
    (40, 'public.fin_de_validite(timestamptz,integer)'),
    (41, 'public.borne_de_l_accord(date,date,date)'),
    (42, 'public.zone_de(text,boolean,text,date,date,boolean)'),
    (43, 'public.rangement_de(text,boolean,timestamptz,integer,date,text,date,text,timestamptz,jsonb,jsonb)'),
    (44, 'public.tient_la_suite_du_devis()'),
    (60, 'public.instantane_du_devis(uuid)'),
    (61, 'public.apercu_du_devis(uuid)'),
    (62, 'public.valider_devis(uuid,text,integer,integer)'),
    (63, 'public.tient_le_devis()'),
    (64, 'public.fige_le_devis()'),
    (65, 'public.mes_donnees()'),
    (66, 'public.motifs_refus_remise(uuid)'),
    (67, 'public.recalcule_chantier(uuid)')),
c as (select c.* from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f')),
p as (select p.*, format('%s %s %s definer=%s strict=%s parallele=%s %s (%s) rend %s ; %s ; %s ; commentaire %s', md5(p.prosrc),
             (select l.lanname from pg_language l where l.oid = p.prolang), p.provolatile::text, p.prosecdef, p.proisstrict, p.proparallel::text, p.proconfig::text,
             pg_get_function_arguments(p.oid), replace(pg_get_function_result(p.oid), 'public.', ''), p.proowner::regrole,
             array(select u::text collate "C" from unnest(p.proacl) u order by 1)::text, coalesce(md5(obj_description(p.oid, 'pg_proc')), 'aucun')) as tout
        from pg_proc p where p.pronamespace = 'public'::regnamespace),
h as (select split_part(split_part(f.sig, '(', 1), '.', 2) as nom from f where f.k < 40),
m (n, objet, valeur) as (
  select 1, 'ce rôle voit les autres sessions (sinon 2 à 5 ne prouvent rien)',
         (r.rolsuper or pg_has_role(r.oid, 'pg_read_all_stats', 'member'))::text from pg_roles r where r.rolname = current_user
  union all select v.* from (select count(*) filter (where a.state = 'active') as actives, count(*) filter (where a.xact_start is not null) as ouvertes,
                          count(*) filter (where a.backend_type is null or a.state is null or a.query = '<insufficient privilege>') as illisibles
                     from pg_stat_activity a where a.pid <> pg_backend_pid() and (a.backend_type is null or a.backend_type = 'client backend')) a,
       lateral (values (2, 'requêtes actives des autres sessions', a.actives::text), (3, 'transactions ouvertes des autres sessions', a.ouvertes::text),
                       (4, 'sessions illisibles', a.illisibles::text)) v
  union all select 5, 'verrous des autres sessions sur devis, devis_figes, devis_lignes, devis_suites, storage.objects', count(*)::text from pg_locks k
         where k.pid <> pg_backend_pid() and k.database = (select x.oid from pg_database x where x.datname = current_database())
           and k.relation in ('public.devis'::regclass, 'public.devis_figes'::regclass, 'public.devis_lignes'::regclass, 'public.devis_suites'::regclass, 'storage.objects'::regclass)
  union all select v.* from d, lateral (values
    (10, 'devis : colonnes, contraintes check, déclencheurs, index', concat_ws(' ', (select count(*) from pg_attribute a where a.attrelid = d.t and a.attnum > 0 and not a.attisdropped),
         (select count(*) from pg_constraint k where k.conrelid = d.t and k.contype = 'c'), (select count(*) from pg_trigger g where g.tgrelid = d.t and not g.tgisinternal),
         (select count(*) from pg_index i where i.indrelid = d.t))),
    (11, 'les trois colonnes : nom, rang, type, non vide, défaut, valeur posée d’office', (select string_agg(concat_ws(' ', a.attname, a.attnum, format_type(a.atttypid, a.atttypmod), a.attnotnull, a.atthasdef, a.atthasmissing), ' ; '
         order by a.attnum) from l a)),
    (12, 'les trois colonnes : leurs droits, en valeur absolue', (select string_agg(a.attname || ' ' || array(select u::text collate "C" from unnest(a.attacl) u order by 1)::text, ' ; ' order by a.attnum) from l a)),
    (13, 'les trois colonnes : ce que chaque rôle peut VRAIMENT (lire, créer, modifier)', (select string_agg(concat_ws(' ', a.attname, r.r, has_column_privilege(r.r, d.t, a.attnum, 'select'), has_column_privilege(r.r, d.t, a.attnum, 'insert'),
         has_column_privilege(r.r, d.t, a.attnum, 'update')), ' ; ' order by a.attnum, r.r collate "C") from l a, (values ('anon'), ('authenticated')) r (r))),
    (14, 'les trois colonnes : leurs commentaires (md5)', (select string_agg(a.attname || ' ' || coalesce(md5(col_description(d.t, a.attnum)), 'aucun'), ' ; ' order by a.attnum) from l a)),
    (15, 'devis_remplace_check : validée, définition', (select k.convalidated || ' ' || pg_get_constraintdef(k.oid) from pg_constraint k where k.conrelid = d.t and k.conname = 'devis_remplace_check')),
    (16, 'idx_devis_remplace : unique, valide, prêt, définition', (select concat_ws(' ', i.indisunique, i.indisvalid, i.indisready, pg_get_indexdef(i.indexrelid)) from pg_index i
         where i.indexrelid = to_regclass('public.idx_devis_remplace') and i.indrelid = d.t)),
    (17, 'trg_tient_la_version_du_devis : actif, définition', (select g.tgenabled::text || ' ' || pg_get_triggerdef(g.oid) from pg_trigger g where g.tgrelid = d.t and g.tgname = 'trg_tient_la_version_du_devis')),
    (18, 'les déclencheurs de devis, dans l’ordre où ils passent', (select string_agg(g.tgname || ' ' || g.tgenabled::text, ', ' order by g.tgname collate "C") from pg_trigger g where g.tgrelid = d.t and not g.tgisinternal)),
    (19, 'devis qui portent un lien', case when exists (select 1 from l)
         then (xpath('/row/n/text()', query_to_xml('select count(remplace_id) + count(remplace_numero) + count(remplace_jour) as n from public.devis', false, true, '')))[1]::text end),
    (20, 'devis : droits de TABLE, en valeur absolue', (select array(select u::text collate "C" from unnest(c.relacl) u order by 1)::text from c where c.oid = d.t)),
    (21, 'devis : droits des AUTRES colonnes, en valeur absolue', (select string_agg(x.acl || ' ' || x.cols, ' ; ' order by x.acl collate "C") from (select array(select u::text collate "C" from unnest(a.attacl) u order by 1)::text as acl, string_agg(a.attname, ',' order by a.attnum) as cols
         from pg_attribute a where a.attrelid = d.t and a.attnum > 0 and not a.attisdropped and a.attacl is not null and a.attnum not in (select l.attnum from l) group by 1) x)),
    (22, 'devis : RLS posée, RLS forcée, propriétaire, politiques', (select concat_ws(' ', c.relrowsecurity, c.relforcerowsecurity, c.relowner::regrole, (select string_agg(concat_ws(' ', o.policyname, o.permissive, o.roles::text, o.cmd, o.qual, o.with_check), ' ; ' order by o.policyname)
         from pg_policies o where o.schemaname = 'public' and o.tablename = 'devis')) from c where c.oid = d.t))) v
  union all select f.k, split_part(split_part(f.sig, '(', 1), '.', 2) || ' : corps (md5), nature, réglages, arguments, retour, propriétaire, droits, commentaire (md5)',
         (select p.tout from p where p.oid = to_regprocedure(f.sig)::oid) from f
  union all select v.* from s, lateral (values
    (50, 'devis_suites, colonnes : nom, type, non vide, défaut', (select string_agg(format('%s %s %s %s', a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull, a.atthasdef), ', '
         order by a.attnum) from pg_attribute a where a.attrelid = s.t and a.attnum > 0 and not a.attisdropped)),
    (51, 'devis_suites, contraintes : nom, validée, définition', (select string_agg(format('%s %s %s', k.conname, k.convalidated, replace(pg_get_constraintdef(k.oid), 'public.', '')), ' ; '
         order by k.conname collate "C") from pg_constraint k where k.conrelid = s.t)),
    (52, 'devis_suites, index : valide, définition', (select string_agg(format('%s %s', i.indisvalid, replace(pg_get_indexdef(i.indexrelid), 'public.', '')), ' ; '
         order by i.indexrelid::regclass::text collate "C") from pg_index i where i.indrelid = s.t)),
    (53, 'devis_suites : RLS posée, RLS forcée, propriétaire', (select format('%s %s %s', c.relrowsecurity, c.relforcerowsecurity, c.relowner::regrole) from c where c.oid = s.t)),
    (54, 'devis_suites, politique : nom, permissive, rôles, commande, using, with check', (select string_agg(format('%s %s %s %s %s %s', o.policyname, o.permissive, o.roles::text, o.cmd,
         replace(o.qual, 'public.', ''), replace(o.with_check, 'public.', '')), ' ; ' order by o.policyname) from pg_policies o where o.schemaname = 'public' and o.tablename = 'devis_suites')),
    (55, 'devis_suites : droits de TABLE, en valeur absolue', (select array(select u::text collate "C" from unnest(c.relacl) u order by 1)::text from c where c.oid = s.t)),
    (56, 'devis_suites : droits de COLONNE, en valeur absolue', (select string_agg(a.attname || ' ' || array(select u::text collate "C" from unnest(a.attacl) u order by 1)::text, ' ; ' order by a.attnum)
         from pg_attribute a where a.attrelid = s.t and a.attnum > 0 and a.attacl is not null)),
    (57, 'devis_suites, déclencheur : actif, définition', (select string_agg(g.tgenabled::text || ' ' || replace(pg_get_triggerdef(g.oid), 'public.', ''), ' ; ' order by g.tgname)
         from pg_trigger g where g.tgrelid = s.t and not g.tgisinternal)),
    (58, 'devis_suites : commentaire (md5)', md5(obj_description(s.t, 'pg_class')))) v
  union all select v.* from (select count(*) as n, count(*) filter (where p.prorettype = 'trigger'::regtype) as decl,
           count(*) filter (where p.prorettype = 'trigger'::regtype and (has_function_privilege('anon', p.oid, 'execute') or has_function_privilege('authenticated', p.oid, 'execute'))) as portes,
           count(*) filter (where p.prosecdef and has_function_privilege('anon', p.oid, 'execute')) as anon,
           count(*) filter (where p.proowner <> 'postgres'::regrole) as autres,
           count(*) filter (where p.proname in (select h.nom from h)) as quatre,
           md5(string_agg(p.oid::regprocedure::text || ' ' || p.tout, chr(10) order by p.oid::regprocedure::text collate "C") filter (where p.proname not in (select h.nom from h))) as voisines,
           count(*) filter (where p.prosecdef) as definers,
           md5(string_agg(p.oid::regprocedure::text, chr(10) order by p.oid::regprocedure::text collate "C") filter (where p.prosecdef)) as signatures,
           string_agg(p.proname, ', ' order by p.proname collate "C") filter (where p.proname in ('tient_la_version_du_devis', 'refaire_devis') and has_function_privilege('anon', p.oid, 'execute')) as neuves_anon
      from p) x, lateral (values (34, 'définitions portant l’un de ces quatre noms (aucune surcharge)', x.quatre::text), (70, 'fonctions de déclencheur appelables par anon ou authenticated', x.portes::text),
           (71, 'fonctions security definer appelables par anon', x.anon::text), (72, 'fonctions de public qui n’appartiennent pas à postgres', x.autres::text),
           (75, 'fonctions neuves de 2c-5b appelables par anon', coalesce(x.neuves_anon, 'aucune')),
           (81, 'fonctions de public', x.n::text), (82, 'fonctions de déclencheur de public', x.decl::text), (88, 'fonctions security definer de public', x.definers::text),
           (91, 'les AUTRES fonctions de public (md5 de tout : corps, arguments, réglages, droits, commentaire)', x.voisines), (92, 'les fonctions security definer (md5 des signatures)', x.signatures)) v
  union all select 73, 'TRUNCATE, REFERENCES, TRIGGER, MAINTAIN d’anon ou authenticated sur les tables de public', count(*)::text from c, lateral aclexplode(c.relacl) a
         where a.grantee in ('anon'::regrole, 'authenticated'::regrole) and a.privilege_type in ('TRUNCATE', 'REFERENCES', 'TRIGGER', 'MAINTAIN')
  union all select 74, 'tables de public qui n’appartiennent pas à postgres', count(*) filter (where c.relowner <> 'postgres'::regrole)::text from c
  union all select 76, 'droits d’anon ou de PUBLIC sur les tables devis* (table et colonnes)', ((select count(*) from c, lateral aclexplode(c.relacl) a
         where c.relname ~ '^devis' and a.grantee in ('anon'::regrole, 0)) + (select count(*) from c join pg_attribute b on b.attrelid = c.oid, lateral aclexplode(b.attacl) a
         where c.relname ~ '^devis' and a.grantee in ('anon'::regrole, 0)))::text
  union all select 80, 'tables de public', count(*)::text from c where c.relkind = 'r'
  union all select 83, 'politiques de public', count(*)::text from pg_policies o where o.schemaname = 'public'
  union all select 84, 'contraintes de public', count(*)::text from c join pg_constraint k on k.conrelid = c.oid
  union all select 85, 'index de public', count(*)::text from c join pg_index i on i.indrelid = c.oid
  union all select 86, 'déclencheurs de public', count(*)::text from c join pg_trigger g on g.tgrelid = c.oid and not g.tgisinternal
  union all select 87, 'colonnes de public', count(*)::text from c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped
  union all select 93, 'toutes les tables : RLS, propriétaire et droits de table (md5)', md5(string_agg(format('%s|%s|%s|%s|%s', c.relname, c.relrowsecurity, c.relforcerowsecurity, c.relowner::regrole, array(select u::text collate "C" from unnest(c.relacl) u order by 1)::text), chr(10) order by c.relname collate "C")) from c
  union all select 94, 'les AUTRES colonnes : type, non vide, défaut, droits (md5)', md5(string_agg(format('%s|%s|%s|%s|%s|%s|%s', c.relname, a.attnum, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull,
         (select pg_get_expr(x.adbin, x.adrelid) from pg_attrdef x where x.adrelid = a.attrelid and x.adnum = a.attnum), array(select u::text collate "C" from unnest(a.attacl) u order by 1)::text), chr(10) order by c.relname collate "C", a.attnum))
         from d, c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped where not (c.oid = d.t and a.attnum in (select l.attnum from l))
  union all select 95, 'les AUTRES contraintes (md5)', md5(string_agg(c.relname || k.conname || k.convalidated || pg_get_constraintdef(k.oid), chr(10) order by c.relname collate "C", k.conname collate "C")) from c join pg_constraint k on k.conrelid = c.oid where k.conname <> 'devis_remplace_check'
  union all select 96, 'les AUTRES index (md5)', md5(string_agg(pg_get_indexdef(i.indexrelid) || i.indisvalid, chr(10) order by i.indexrelid::regclass::text collate "C")) from c join pg_index i on i.indrelid = c.oid where i.indexrelid is distinct from to_regclass('public.idx_devis_remplace')::oid
  union all select 97, 'les politiques, public et stockage (nombre, md5)', count(*) || ' ' || md5(string_agg(format('%s|%s|%s|%s|%s|%s|%s', o.tablename, o.policyname, o.permissive, o.roles::text, o.cmd, o.qual, o.with_check), chr(10)
         order by o.schemaname, o.tablename collate "C", o.policyname collate "C")) from pg_policies o where o.schemaname in ('public', 'storage')
  union all select 98, 'les AUTRES déclencheurs de public (md5)', md5(string_agg(g.tgenabled::text || pg_get_triggerdef(g.oid), chr(10) order by c.relname collate "C", g.tgname collate "C")) from c join pg_trigger g on g.tgrelid = c.oid and not g.tgisinternal where g.tgname <> 'trg_tient_la_version_du_devis'
  union all select 99, 'les droits par défaut de postgres dans public', string_agg(x.defaclobjtype::text || ' ' || array(select u::text collate "C" from unnest(x.defaclacl) u order by 1)::text, ' ; ' order by x.defaclobjtype::text collate "C")
         from pg_default_acl x where x.defaclnamespace = 'public'::regnamespace and x.defaclrole = 'postgres'::regrole
  union all select 100, 'PostgreSQL ; extensions', current_setting('server_version_num') || ' ; ' || (select string_agg(x.extname || ' ' || x.extversion || ' ' || x.extnamespace::regnamespace, ', ' order by x.extname collate "C") from pg_extension x)
  union all select 101, 'les espaces du stockage (nombre, publics, md5 de leurs réglages)', count(*) || ' ' || count(*) filter (where b.public) || ' ' || md5(string_agg((to_jsonb(b) - 'created_at' - 'updated_at' - 'owner' - 'owner_id')::text, chr(10) order by b.id collate "C")) from storage.buckets b
  union all select 102, 'le temps réel : tables publiées (nombre, md5)', count(*) || ' ' || coalesce(md5(string_agg(x.pubname || '.' || x.schemaname || '.' || x.tablename, chr(10) order by x.pubname, x.schemaname, x.tablename collate "C")), 'aucune') from pg_publication_tables x
  union all select 103, 'storage.objects : RLS posée', x.relrowsecurity::text from pg_class x where x.oid = 'storage.objects'::regclass
  union all select 104, 'les AUTRES commentaires de public, tables et colonnes (nombre, md5)', count(*) || ' ' || md5(string_agg(c.relname || '.' || x.objsubid || ' ' || md5(x.description), chr(10) order by c.relname collate "C", x.objsubid))
         from d, c join pg_description x on x.objoid = c.oid and x.classoid = 'pg_class'::regclass where not (c.oid = d.t and x.objsubid in (select l.attnum from l))
  union all select 110, 'comptes ; devis validés ; documents rangés ; objets de l’espace devis', concat_ws(' ; ', (select count(*) from auth.users), (select count(*) from public.devis x where x.statut = 'remis'),
         (select count(*) from public.devis_figes x where x.document_chemin is not null), (select count(*) from storage.objects o where o.bucket_id = 'devis'))
  union all select e.n, e.quoi || ' : lignes, id:xmin, relfilenode', concat_ws(' ', e.lignes, coalesce(e.empreinte, 'aucune'), pg_relation_filenode(e.t::regclass)) from (
    select 111 as n, 'devis' as quoi, 'public.devis' as t, count(*) as lignes, md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) as empreinte from public.devis x
    union all select 112, 'devis_lignes', 'public.devis_lignes', count(*), md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) from public.devis_lignes x
    union all select 113, 'devis_tva', 'public.devis_tva', count(*), md5(string_agg(x.devis_id || ':' || x.taux_tva_centiemes || ':' || x.xmin, ',' order by x.devis_id, x.taux_tva_centiemes)) from public.devis_tva x
    union all select 114, 'devis_figes', 'public.devis_figes', count(*), md5(string_agg(x.devis_id || ':' || x.xmin, ',' order by x.devis_id)) from public.devis_figes x
    union all select 115, 'devis_compteurs', 'public.devis_compteurs', count(*), md5(string_agg(x.pro_id || ':' || x.annee || ':' || x.xmin, ',' order by x.pro_id, x.annee)) from public.devis_compteurs x
    union all select 116, 'emetteur', 'public.emetteur', count(*), md5(string_agg(x.pro_id || ':' || x.xmin, ',' order by x.pro_id)) from public.emetteur x
    union all select 117, 'fiches pro', 'public.professional_profiles', count(*), md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) from public.professional_profiles x
    union all select 118, 'objets du stockage', 'storage.objects', count(*), md5(string_agg(x.id || ':' || x.xmin, ',' order by x.id)) from storage.objects x
    union all select 119, 'devis_suites', 'public.devis_suites', count(*), md5(string_agg(x.devis_id || ':' || x.xmin, ',' order by x.devis_id)) from public.devis_suites x) e
  union all select 199 + r.rang, 'table, lignes, ctid:xmin, relfilenode', concat_ws(' ', r.relname, (xpath('/row/n/text()', r.x))[1]::text, coalesce((xpath('/row/e/text()', r.x))[1]::text, 'aucune'), pg_relation_filenode(r.oid))
         from (select c.oid, c.relname, row_number() over (order by c.relname collate "C")::int as rang,
                      query_to_xml(format('select count(*) as n, md5(string_agg(x.ctid::text || '':'' || x.xmin::text, '','' order by x.ctid)) as e from %s x', c.oid::regclass), false, true, '') as x
                 from c where c.relkind = 'r') r
),
attendus (n, attendu) as (values
  (1, 'true'),
  (2, '0'),
  (3, '0'),
  (4, '0'),
  (5, '0'),
  (10, '55 31 5 9'),
  (11, 'remplace_id 53 uuid f f f ; remplace_numero 54 text f f f ; remplace_jour 55 date f f f'),
  (12, 'remplace_id {authenticated=a/postgres} ; remplace_numero {} ; remplace_jour {}'),
  (13, 'remplace_id anon f f f ; remplace_id authenticated t t f ; remplace_numero anon f f f ; remplace_numero authenticated t f f ; remplace_jour anon f f f ; remplace_jour authenticated t f f'),
  (14, 'remplace_id cc7c3d7ef3e5ddcbedd4ed01f979b905 ; remplace_numero 3e1f829deb660dbb1b62c8f76291b195 ; remplace_jour f36a650da9f3863e9e00f2c15eef1155'),
  (15, 'true CHECK ((((remplace_id IS NULL) AND (remplace_numero IS NULL) AND (remplace_jour IS NULL)) OR ((remplace_id IS NOT NULL) AND (remplace_numero IS NOT NULL) AND (remplace_jour IS NOT NULL) AND (remplace_id <> id))))'),
  (16, 't t t CREATE UNIQUE INDEX idx_devis_remplace ON public.devis USING btree (remplace_id) WHERE (remplace_id IS NOT NULL)'),
  (17, 'O CREATE TRIGGER trg_tient_la_version_du_devis BEFORE INSERT OR UPDATE ON public.devis FOR EACH ROW EXECUTE FUNCTION tient_la_version_du_devis()'),
  (18, 'trg_fige_le_devis O, trg_recalcule_apres_reduction O, trg_tient_la_version_du_devis O, trg_tient_le_devis O, trg_tient_le_lien_du_devis O'),
  (19, '0'),
  (20, replace('{authenticated=rd/postgres,postgres=arwdDxt/postgres,service_role=arwdDxt/postgres}', 'arwdDxt/', case when current_setting('server_version_num')::int >= 170000 then 'arwdDxtm/' else 'arwdDxt/' end)),
  (21, '{authenticated=a/postgres} id,pro_id,source ; {authenticated=aw/postgres} client_id,quote_request_id,sos_request_id,objet,lieu_adresse,lieu_code_postal,lieu_ville,delai_execution,retenue_garantie_centiemes,generation,remise_centiemes,remise_centimes,acompte_centiemes,acompte_centimes,acompte_nature,validite_jours,pour_qui,pour_qui_client,chantier_neuf_conso,chantier_neuf_tva,engage_decennale,acompte_a_la_signature,cout_devis_centimes,dechets_concerne,dechets_quantite_milliemes,dechets_unite,dechets_flux,dechets_sur_place,dechets_lieux,dechets_sans_depot,dechets_cout_centimes,energie_travaux,energie_sans_label,energie_sous_traitance,energie_sous_traitants'),
  (22, 't f postgres mes devis emis PERMISSIVE {authenticated} ALL (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises)) (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises))'),
  (30, '336840ade700ecc9b23aea388bda3f3e plpgsql s definer=f strict=f parallele=u {search_path=public} (p_devis uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire da61a36ac6d6edbbdc17fe6be9f0098a'),
  (31, 'dc8a781a677fbbb9f6fd023630a628e2 sql s definer=f strict=f parallele=u {search_path=public} (p_limite integer DEFAULT 201) rend TABLE(devis jsonb, etat text) ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire e9750589a615a8c102135a32ddc125d5'),
  (32, '405b931e9c505b7d5ce3efca1ee2bacf plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire ab8ca2044588a9c977329cf65923cc0b'),
  (33, 'aaeffea95641fc42263314f80a11a7b8 plpgsql v definer=f strict=f parallele=u {search_path=public} (p_devis uuid, p_nouveau uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 60666006ff7e9fa016a7e86a569f6a16'),
  (34, '4'),
  (40, '7eddaccb3ba9ae1472779cebc15806cf sql i definer=f strict=f parallele=u {search_path=public} (p_remis timestamp with time zone, p_jours integer) rend date ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 9b31c872be928f9724c43f78c73e2e58'),
  (41, 'fbb8319d306e29cbd0981945220c4b37 sql i definer=f strict=f parallele=u {search_path=public} (p_jour_du_devis date, p_accord date, p_jour date) rend text ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 78e9b6f98d4f3662477aa04d2cbf58a0'),
  (42, '039957a006752906b313e278ba08cabc sql i definer=f strict=f parallele=u {search_path=public} (p_statut text, p_a_ranger boolean, p_suite text, p_fin date, p_jour date, p_plus_recente boolean) rend text ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 3633f86962e4ef0ffdd94f6c6b92d76a'),
  (43, '0aa711be448c406515e237a4e97ee40a sql i definer=f strict=f parallele=u {search_path=public,TimeZone=UTC} (p_statut text, p_a_ranger boolean, p_remis timestamp with time zone, p_validite integer, p_jour date, p_suite text, p_accord_le date, p_accord_moyen text, p_note_le timestamp with time zone, p_plus_recente jsonb, p_fait_suite_a jsonb) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 0428aee327a246d6f804cc2e2deca53d'),
  (44, '9ac719f81110dc4dc794b5b996a96674 plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire aucun'),
  (50, 'devis_id uuid t f, pro_id uuid t f, suite text t f, accord_le date f f, accord_moyen text f f, note_le timestamp with time zone t f'),
  (51, 'devis_suite_accord_check t CHECK ((((suite = ''accepte''::text) AND (accord_le IS NOT NULL) AND (accord_moyen IS NOT NULL)) OR ((suite <> ''accepte''::text) AND (accord_le IS NULL) AND (accord_moyen IS NULL)))) ; devis_suite_check t CHECK ((suite = ANY (ARRAY[''accepte''::text, ''refuse''::text, ''a_modifier''::text]))) ; devis_suite_moyen_check t CHECK (((accord_moyen IS NULL) OR (accord_moyen = ANY (ARRAY[''message''::text, ''papier''::text, ''oral''::text, ''autre''::text])))) ; devis_suites_devis_id_pro_id_fkey t FOREIGN KEY (devis_id, pro_id) REFERENCES devis(id, pro_id) ON DELETE CASCADE ; devis_suites_pkey t PRIMARY KEY (devis_id)'),
  (52, 't CREATE UNIQUE INDEX devis_suites_pkey ON devis_suites USING btree (devis_id) ; t CREATE INDEX idx_devis_suites_pro ON devis_suites USING btree (pro_id)'),
  (53, 't f postgres'),
  (54, 'mes reponses de devis PERMISSIVE {authenticated} ALL (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises)) (pro_id IN ( SELECT mes_entreprises() AS mes_entreprises))'),
  (55, replace('{authenticated=rd/postgres,postgres=arwdDxt/postgres,service_role=arwdDxt/postgres}', 'arwdDxt/', case when current_setting('server_version_num')::int >= 170000 then 'arwdDxtm/' else 'arwdDxt/' end)),
  (56, 'devis_id {authenticated=a/postgres} ; pro_id {authenticated=a/postgres} ; suite {authenticated=aw/postgres} ; accord_le {authenticated=aw/postgres} ; accord_moyen {authenticated=aw/postgres}'),
  (57, 'O CREATE TRIGGER trg_tient_la_suite_du_devis BEFORE INSERT OR UPDATE ON devis_suites FOR EACH ROW EXECUTE FUNCTION tient_la_suite_du_devis()'),
  (58, 'e5a69e4d31be672291c8048b92ada15c'),
  (60, 'fdd98dd8fbba427316cbf12b43598d08 plpgsql s definer=f strict=f parallele=u {search_path=public,TimeZone=UTC} (p_devis uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 9436ed307fd0f390cadfc192e92ff6dd'),
  (61, 'ce435d7a15834414c7d1271762fc0ec4 plpgsql s definer=f strict=f parallele=u {search_path=public,TimeZone=UTC} (p_devis uuid) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire bb737f7abfc7afaf0f91d3b15786a044'),
  (62, '017eded7416c06e058c2021acee33abb plpgsql v definer=t strict=f parallele=u {search_path=public,TimeZone=UTC} (p_devis uuid, p_empreinte text, p_composition integer, p_gabarit integer) rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire b566c1ef38f8b7768517ef439d9b8b29'),
  (63, 'd980c2a54daf2bff2a21abb9f1b622b7 plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire 4ef47c2bd3e319b93a9361043853f979'),
  (64, '52814d5bd037cbfa8a50c523eaf4d3a8 plpgsql v definer=f strict=f parallele=u {search_path=public} () rend trigger ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire aucun'),
  (65, '24bf03765c1949a77512f05f8f7eedc4 sql s definer=f strict=f parallele=u {search_path=public} () rend jsonb ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire aucun'),
  (66, 'dfb2f516a9263503d3d52db5ff81a23f plpgsql s definer=f strict=f parallele=u {search_path=public} (p_devis uuid) rend TABLE(rang smallint, cle text, phrase text, nature text, ligne_id uuid) ; postgres ; {authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; commentaire 74a4e2288771f1f8cf5bc35ec55b4bd2'),
  (67, '3d2baf6976fa6bce088c41cd58118fe2 sql v definer=t strict=f parallele=u {search_path=public} (p_chantier uuid) rend void ; postgres ; {postgres=X/postgres,service_role=X/postgres} ; commentaire aucun'),
  (70, '0'),
  (71, '0'),
  (72, '0'),
  (73, '0'),
  (74, '0'),
  (75, 'aucune'),
  (76, '0'),
  (80, '52'),
  (81, '144'),
  (82, '67'),
  (83, '87'),
  (84, '324'),
  (85, '126'),
  (86, '86'),
  (87, '602'),
  (88, '66'),
  (91, 'e50f8dc2a468fe10ec189a3904301dfb'),
  (92, '3dc1131c2a7c7b4a11da18d21ef88ede'),
  (93, '49ea9cf22495fd787339a50721aa0d07'),
  (94, 'ad4d979921e12e9101d2b3768d5c871e'),
  (95, '0a00a7433238b17af99b0951091ef466'),
  (96, '77f2f4ad4854dbbc7543e8218bc7a58e'),
  (97, '100 263b6fbae7fd1c0d8613fcec32b932a1'),
  (98, '76c4be7a38fd7d45ad35408c12c5b8d4'),
  (99, 'S {anon=rwU/postgres,authenticated=rwU/postgres,postgres=rwU/postgres,service_role=rwU/postgres} ; f {anon=X/postgres,authenticated=X/postgres,postgres=X/postgres,service_role=X/postgres} ; r {anon=arwd/postgres,authenticated=arwd/postgres,postgres=arwdDxtm/postgres,service_role=arwdDxtm/postgres}'),
  (100, '170012 ; pg_stat_statements 1.11 extensions, pgcrypto 1.3 extensions, plpgsql 1.0 pg_catalog, supabase_vault 0.3.1 vault, uuid-ossp 1.1 extensions'),
  (101, '7 3 3e7613f9f1133ab7e950cafbe4db405d'),
  (102, '3 1b2500520028b2b5498b9ccfbb4b9313'),
  (103, 'true'),
  (104, '102 9603d3a625995669d23705ca26f3e453'),
  (110, '14 ; 0 ; 0 ; 0'),
  (111, '3 c4876ff6202bea7506d5d82dcb402ff7 26689'),
  (112, '11 af6fede84b0d49e3503954b371222140 26725'),
  (113, '4 af73d80015f4dd5d599fcc7bddfb25c3 26744'),
  (114, '0 aucune 28200'),
  (115, '1 424aa9a07b22f70a25347c95e3eb5f07 28183'),
  (116, '1 73363617110591ce3ab0fbe8cdc19d40 26451'),
  (117, '8 38a204458721c56cb08b1d2ee77f0029 17505'),
  (118, '100 39f4c2d04e6d7bd778534cb5a1f3e9ae 17328'),
  (119, '0 aucune 28607'),
  (200, 'administrateurs 1 0065a446a61da15536e72f77a59f6701 25765'),
  (201, 'annonce_reponses 2 7ec45b6dbae964260e15823a97d41aae 18750'),
  (202, 'annonces_pro 4 98970dc0354680b1b7252cdc1a12f6ff 18726'),
  (203, 'base_postes 4 65f5298a2976754ef711fdbc733ef0f5 26868'),
  (204, 'blocages 1 66b46789130e0d81b993932f65d6bf37 18781'),
  (205, 'callback_requests 2 4c9a2df2553f7ebcd485791f385aa936 17636'),
  (206, 'chantiers 3 b380ffb5cd7486b5a6ae26788a2ec8e3 25948'),
  (207, 'clients 4 190e6ad6245c4552dfbd687e2cfe6981 26096'),
  (208, 'comments 5 504ac18bbd0735cf40b0366541fedd27 17579'),
  (209, 'conversations 5 92dd8cc2953dfb0800834b174143156a 17685'),
  (210, 'demande_reponses 2 8571826ea6525af2e2e10bcb84c0ff7b 17759'),
  (211, 'demandes 1 12eed338aed7d250b23dc618779e0f62 17742'),
  (212, 'demandes_pro 0 aucune 26356'),
  (213, 'devis 3 07fa74cae4280538a9803071ba93e48b 26689'),
  (214, 'devis_compteurs 1 ebb8dfa2c6c0b85baa26a825faca1197 28183'),
  (215, 'devis_figes 0 aucune 28200'),
  (216, 'devis_lignes 11 79852290aef839904d5e070e5c7d40cc 26725'),
  (217, 'devis_suites 0 aucune 28607'),
  (218, 'devis_tva 4 dedf62dd6a3b05ef642bc96ab4d95366 26744'),
  (219, 'emetteur 1 6bab29ffd422989fdaec6dfb9eb60c18 26451'),
  (220, 'emetteur_assurances 1 e7da1482b3dfeb48cc87b6505f1043e6 26477'),
  (221, 'emetteur_labels 1 a2b19b4725357056a0ceca48b58217e9 27770'),
  (222, 'emetteur_lieux_depot 1 396d4934c158d03fcf4b84bbe8f72bf3 27636'),
  (223, 'emetteur_sous_traitants 0 aucune 27792'),
  (224, 'entreprise_registre 3 fc448157e808701c4d642f1e4ff969fa 26336'),
  (225, 'follows 3 2a1a209044b51baa4a774dd5fea77176 17598'),
  (226, 'journal_admin 6 e2aefd79eee0ccacdc28cda561ab6e6a 25785'),
  (227, 'journal_ia 24 b64e2914ef60f1bab20e21f45d526179 26047'),
  (228, 'messages 11 72b5c4965d37eb403daa800ccf3ac2dc 17704'),
  (229, 'metier_demandes 1 64821c08ff13b7a1bee05a99240e3538 18704'),
  (230, 'metiers_catalogue 459 31fad583c174f2f983ed75a2d03444c8 25613'),
  (231, 'metiers_categories 15 fdaec2e86539caed75e1b2010a3bda4f 25604'),
  (232, 'notifications 20 a296a3edd9af0c8c2ed7c1dad5b05a11 17824'),
  (233, 'post_likes 8 e86f49a3089d590ae387b842a2e374b6 17547'),
  (234, 'post_vues 9 b4a51f7897b44f11d3ad29b8bf0c412a 25924'),
  (235, 'posts 24 7842dd2e53accaec373444b20d534664 17527'),
  (236, 'preuves_siret 3 9932de4a5cdbac305064e03c3b9be6f7 26313'),
  (237, 'preuves_tva 1 b17df99a58899af79a945870de7ba589 26649'),
  (238, 'professional_partners 7 f73ba78de699f1508636ac8ba717d98c 17725'),
  (239, 'professional_profiles 8 f5cac80a37fb41b6a1bef31c8ac9459f 17505'),
  (240, 'quote_requests 6 82ca457f710d0d1dbde0a5e0df048351 17615'),
  (241, 'remontees 0 aucune 27096'),
  (242, 'reviews 4 ea3db5350d03c0641ca78fac1dbce851 17657'),
  (243, 'saved_posts 0 aucune 17563'),
  (244, 'signalements 3 d41374dc98b048feec8719dbdffc39a8 18800'),
  (245, 'sirens_reserves 0 aucune 26430'),
  (246, 'siret_limites 6 69da790f215370092a0de3514a32faec 26327'),
  (247, 'sos_availability 1 b05e99dea0e21b5e0e3b448d2fa62c54 17780'),
  (248, 'sos_requests 0 aucune 17800'),
  (249, 'specialites_proposees 1 e2d999e0d17d19c16f19c0d5479fe74d 25655'),
  (250, 'tarifs_pro 1 1e3df4b91bad93e26f6e4cf7c0a08f70 26497'),
  (251, 'users 14 920390063800cdbf46544602f0408432 17488')),
r as (select n, m.objet, coalesce(m.valeur, 'vide') as valeur, a.attendu, coalesce(m.valeur, 'vide') is not distinct from a.attendu as juste
        from m full join attendus a using (n))
select 0 as n, 'BILAN' as objet, count(*) filter (where r.juste) || ' justes sur ' || count(*) as valeur, 'toutes justes' as attendu, bool_and(r.juste) as juste from r
union all select r.n, r.objet, r.valeur, case when r.juste then '(la même)' else r.attendu end, r.juste from r order by 5, 1;
