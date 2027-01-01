-- Second regard : chaque ligne de chaque table (public, auth, storage), physiquement (ctid, xmin, xmax) et par son contenu,
-- les trois colonnes neuves mises à part ; et le relfilenode.
\pset format unaligned
\pset tuples_only on
select n.nspname || '.' || c.relname || '|' || (xpath('/row/n/text()', x))[1]::text || '|' || coalesce((xpath('/row/e/text()', x))[1]::text, '-') || '|' || coalesce((xpath('/row/j/text()', x))[1]::text, '-') || '|' || pg_relation_filenode(c.oid)
 from pg_class c join pg_namespace n on n.oid = c.relnamespace,
 lateral query_to_xml(format('select count(*) as n, md5(string_agg(x.ctid::text||x.xmin::text||x.xmax::text||x.cmin::text, '','' order by x.ctid)) as e, md5(string_agg((to_jsonb(x) - ''remplace_id'' - ''remplace_numero'' - ''remplace_jour'')::text, '','' order by x.ctid)) as j from %s x', c.oid::regclass), false, true, '') x
 where n.nspname in ('public','auth','storage') and c.relkind = 'r' order by c.oid;
