-- Second regard : MON empreinte du catalogue (public, auth, storage), une ligne par objet. À lire en superutilisateur.
\pset format unaligned
\pset tuples_only on
set search_path = public, extensions;
with n as (select oid, nspname from pg_namespace where nspname in ('public','auth','storage')),
ac(a, t) as (select null::aclitem[], null::text),
l as (
 select 'fonction|' || n.nspname || '.' || p.proname || '(' || pg_get_function_identity_arguments(p.oid) || ')|' ||
   concat_ws('|', md5(p.prosrc), p.prolang::regproc is null, (select lanname from pg_language x where x.oid=p.prolang), p.prokind, p.provolatile, p.proisstrict, p.prosecdef, p.proleakproof, p.proparallel, p.procost, p.prorows, p.proretset,
   coalesce(p.proconfig::text,'-'), pg_get_function_arguments(p.oid), pg_get_function_result(p.oid), p.proowner::regrole, coalesce((select string_agg(x::text, ',' order by x::text collate "C") from unnest(p.proacl) x),'PAR DÉFAUT'),
   coalesce(md5(obj_description(p.oid,'pg_proc')),'-')) as x from pg_proc p join n on n.oid=p.pronamespace
 union all
 select 'relation|' || n.nspname || '.' || c.relname || '|' || concat_ws('|', c.relkind, c.relpersistence, c.relrowsecurity, c.relforcerowsecurity, c.relreplident, c.relowner::regrole, coalesce(c.reloptions::text,'-'),
   coalesce((select string_agg(x::text, ',' order by x::text collate "C") from unnest(c.relacl) x),'PAR DÉFAUT'), coalesce(md5(obj_description(c.oid,'pg_class')),'-'), case when c.relkind in ('v','m') then md5(pg_get_viewdef(c.oid)) else '-' end)
   from pg_class c join n on n.oid=c.relnamespace where c.relkind <> 'i'
 union all
 select 'colonne|' || n.nspname || '.' || c.relname || '.' || a.attname || '|' || concat_ws('|', a.attnum, format_type(a.atttypid,a.atttypmod), a.attnotnull, a.attidentity, a.attgenerated, a.attcollation::regcollation, a.attstorage, a.attstattarget, a.atthasmissing,
   coalesce((select pg_get_expr(d.adbin,d.adrelid) from pg_attrdef d where d.adrelid=a.attrelid and d.adnum=a.attnum),'-'), coalesce((select string_agg(x::text, ',' order by x::text collate "C") from unnest(a.attacl) x),'-'), coalesce(md5(col_description(c.oid,a.attnum)),'-'))
   from pg_attribute a join pg_class c on c.oid=a.attrelid join n on n.oid=c.relnamespace where c.relkind in ('r','v','m','p') and a.attnum>0 and not a.attisdropped
 union all
 select 'contrainte|' || n.nspname || '.' || c.relname || '.' || k.conname || '|' || concat_ws('|', k.contype, k.convalidated, k.condeferrable, k.condeferred, k.connoinherit, pg_get_constraintdef(k.oid), coalesce(md5(obj_description(k.oid,'pg_constraint')),'-'))
   from pg_constraint k join pg_class c on c.oid=k.conrelid join n on n.oid=c.relnamespace
 union all
 select 'index|' || n.nspname || '.' || i.indexrelid::regclass::text || '|' || concat_ws('|', i.indisunique, i.indisprimary, i.indisvalid, i.indisready, i.indislive, i.indimmediate, i.indisreplident, i.indisclustered, i.indnullsnotdistinct, pg_get_indexdef(i.indexrelid), coalesce(md5(obj_description(i.indexrelid,'pg_class')),'-'))
   from pg_index i join pg_class c on c.oid=i.indrelid join n on n.oid=c.relnamespace
 union all
 select 'politique|' || n.nspname || '.' || c.relname || '.' || o.polname || '|' || concat_ws('|', o.polpermissive, o.polcmd, (select string_agg(case when r=0 then 'PUBLIC' else r::regrole::text end, ',' order by 1) from unnest(o.polroles) r),
   coalesce(pg_get_expr(o.polqual,o.polrelid),'-'), coalesce(pg_get_expr(o.polwithcheck,o.polrelid),'-'), coalesce(md5(obj_description(o.oid,'pg_policy')),'-')) from pg_policy o join pg_class c on c.oid=o.polrelid join n on n.oid=c.relnamespace
 union all
 select 'déclencheur|' || n.nspname || '.' || c.relname || '.' || case when g.tgisinternal then '(interne ' || g.tgfoid::regproc || ' ' || coalesce((select conname from pg_constraint k where k.oid=g.tgconstraint),'') || ')' else g.tgname end || '|' || concat_ws('|', g.tgenabled, g.tgtype, case when g.tgisinternal then '-' else pg_get_triggerdef(g.oid) end, coalesce(md5(obj_description(g.oid,'pg_trigger')),'-'))
   from pg_trigger g join pg_class c on c.oid=g.tgrelid join n on n.oid=c.relnamespace
 union all select 'type|' || n.nspname || '.' || t.typname || '|' || t.typtype::text || '|' || t.typowner::regrole || '|' || coalesce(t.typacl::text,'-') from pg_type t join n on n.oid=t.typnamespace where t.typtype in ('e','d')
 union all select 'schéma|' || s.nspname || '|' || s.nspowner::regrole || '|' || coalesce((select string_agg(x::text, ',' order by x::text collate "C") from unnest(s.nspacl) x),'-') from pg_namespace s where s.nspname !~ '^pg_(toast|temp)'
 union all select 'défauts|' || coalesce(d.defaclnamespace::regnamespace::text,'-') || '|' || d.defaclrole::regrole || '|' || d.defaclobjtype::text || '|' || (select string_agg(x::text, ',' order by x::text collate "C") from unnest(d.defaclacl) x) from pg_default_acl d
 union all select 'publication|' || p.pubname || '|' || t.schemaname || '.' || t.tablename from pg_publication p left join pg_publication_tables t on t.pubname=p.pubname
 union all select 'extension|' || extname || '|' || extversion || '|' || extnamespace::regnamespace from pg_extension
 union all select 'événement|' || evtname from pg_event_trigger
 union all select 'statistique|' || stxname from pg_statistic_ext
 union all select 'rôle|' || rolname || '|' || concat_ws('|', rolsuper, rolinherit, rolcreaterole, rolcreatedb, rolcanlogin, rolbypassrls) from pg_roles where rolname !~ '^pg_'
 union all select 'membre|' || roleid::regrole || '|' || member::regrole from pg_auth_members
)
select replace(x, chr(10), ' ') from l order by x collate "C";
