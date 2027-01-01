#!/usr/bin/env python3
"""LES DEUX RELEVÉS de la migration 2c-5b — la même mesure, avant et après.

    releves.py mesures        imprime la requête nue (n, objet, valeur) : ce qu'on joue pour
                              apprendre un attendu
    releves.py refaire [--attendus DOSSIER] [--sortie DOSSIER]
                              récrit releve-avant.sql et releve-apres.sql depuis les trois
                              fichiers du dossier (par défaut `attendus/`, à côté de ce script)

    attendus/catalogue-avant.json   {n: valeur}, sur l'imitation (schema.sql de 42323ad) ;
    attendus/catalogue-apres.json   {n: valeur}, sur une base neuve au schéma du jour ;
    attendus/donnees-avant.json     {n: valeur}, relevé sur la VRAIE base avant la migration :
                              les nombres, les objets voisins, les comptes et l'empreinte de
                              CHAQUE table — identiques après (aucune ligne réécrite, aucun
                              voisin touché).

RIEN QUE LA FORME : des comptes, des définitions, des md5. Aucun nom de
personne, aucun texte, aucun prix, aucun identifiant n'est rendu.

Le « m » de MAINTAIN n'existe que sous PostgreSQL 17 : l'attendu le porte pour
`postgres` et `service_role` quand le serveur est en 17, et pas en 16.

CE QUE LES RELECTURES DE LA MIGRATION A REPROCHAIENT, CORRIGÉ ICI
  SR-1  une session qu'on n'a pas le droit de lire a AUSSI son `backend_type`
        vide : elle est comptée (4) au lieu d'être écartée avant ;
  SR-2  les fonctions se comparent avec leurs arguments et leurs valeurs par
        défaut, `strict`, le parallélisme, le propriétaire et le commentaire ;
        le temps réel (102), les espaces du stockage (101), la RLS de
        storage.objects (103) et les commentaires (104) sont relevés ; et
        CHAQUE table de public a son empreinte (200 et plus), pas huit.

LES NUMÉROS : 1-9 les sessions ; 10-29 la table `devis` ; 30-39 les quatre
fonctions de 2c-5b ; 40-59 les objets de 2c-5a, intacts ; 70-79 les portes (sur
toute la base) ; 80-89 les nombres ; 90-109 les voisins ; 110-119 les données
(`id:xmin`) ; 200 et plus, chaque table (`ctid:xmin`).
"""
import json
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent

FONCTIONS = [
    (30, 'rangement_du_devis(uuid)'),
    (31, 'mes_devis_en_liste(integer)'),
    (32, 'tient_la_version_du_devis()'),
    (33, 'refaire_devis(uuid,uuid)'),
]
INTACTES_2C5A = [
    (40, 'fin_de_validite(timestamptz,integer)'),
    (41, 'borne_de_l_accord(date,date,date)'),
    (42, 'zone_de(text,boolean,text,date,date,boolean)'),
    (43, 'rangement_de(text,boolean,timestamptz,integer,date,text,date,text,timestamptz,jsonb,jsonb)'),
    (44, 'tient_la_suite_du_devis()'),
]
# Les voisines dont un changement serait le plus grave, chacune sur sa ligne (le reste est en 91).
VOISINES = [
    (60, 'instantane_du_devis(uuid)'),
    (61, 'apercu_du_devis(uuid)'),
    (62, 'valider_devis(uuid,text,integer,integer)'),
    (63, 'tient_le_devis()'),
    (64, 'fige_le_devis()'),
    (65, 'mes_donnees()'),
    (66, 'motifs_refus_remise(uuid)'),
    (67, 'recalcule_chantier(uuid)'),
]
NEUVES = "('tient_la_version_du_devis', 'refaire_devis')"
# Ce que la migration AJOUTE à chaque nombre ; les autres nombres ne bougent pas.
NOMBRES = {81: 2, 82: 1, 84: 1, 85: 1, 86: 1, 87: 3}
VALEURS = lambda l: ',\n    '.join(f"({n}, 'public.{s}')" for n, s in l)
ACL = lambda x: f'array(select u::text collate "C" from unnest({x}) u order by 1)::text'

MESURES = f"""d as (select 'public.devis'::regclass::oid as t),
s as (select to_regclass('public.devis_suites')::oid as t),
l as (select a.* from d, pg_attribute a where a.attrelid = d.t and a.attname in ('remplace_id', 'remplace_numero', 'remplace_jour') and not a.attisdropped),
f (k, sig) as (values
    {VALEURS(FONCTIONS + INTACTES_2C5A + VOISINES)}),
c as (select c.* from pg_class c where c.relnamespace = 'public'::regnamespace and c.relkind in ('r', 'p', 'v', 'm', 'f')),
p as (select p.*, format('%s %s %s definer=%s strict=%s parallele=%s %s (%s) rend %s ; %s ; %s ; commentaire %s', md5(p.prosrc),
             (select l.lanname from pg_language l where l.oid = p.prolang), p.provolatile::text, p.prosecdef, p.proisstrict, p.proparallel::text, p.proconfig::text,
             pg_get_function_arguments(p.oid), replace(pg_get_function_result(p.oid), 'public.', ''), p.proowner::regrole,
             {ACL('p.proacl')}, coalesce(md5(obj_description(p.oid, 'pg_proc')), 'aucun')) as tout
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
    (12, 'les trois colonnes : leurs droits, en valeur absolue', (select string_agg(a.attname || ' ' || {ACL('a.attacl')}, ' ; ' order by a.attnum) from l a)),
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
    (20, 'devis : droits de TABLE, en valeur absolue', (select {ACL('c.relacl')} from c where c.oid = d.t)),
    (21, 'devis : droits des AUTRES colonnes, en valeur absolue', (select string_agg(x.acl || ' ' || x.cols, ' ; ' order by x.acl collate "C") from (select {ACL('a.attacl')} as acl, string_agg(a.attname, ',' order by a.attnum) as cols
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
    (55, 'devis_suites : droits de TABLE, en valeur absolue', (select {ACL('c.relacl')} from c where c.oid = s.t)),
    (56, 'devis_suites : droits de COLONNE, en valeur absolue', (select string_agg(a.attname || ' ' || {ACL('a.attacl')}, ' ; ' order by a.attnum)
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
           string_agg(p.proname, ', ' order by p.proname collate "C") filter (where p.proname in {NEUVES} and has_function_privilege('anon', p.oid, 'execute')) as neuves_anon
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
  union all select 93, 'toutes les tables : RLS, propriétaire et droits de table (md5)', md5(string_agg(format('%s|%s|%s|%s|%s', c.relname, c.relrowsecurity, c.relforcerowsecurity, c.relowner::regrole, {ACL('c.relacl')}), chr(10) order by c.relname collate "C")) from c
  union all select 94, 'les AUTRES colonnes : type, non vide, défaut, droits (md5)', md5(string_agg(format('%s|%s|%s|%s|%s|%s|%s', c.relname, a.attnum, a.attname, format_type(a.atttypid, a.atttypmod), a.attnotnull,
         (select pg_get_expr(x.adbin, x.adrelid) from pg_attrdef x where x.adrelid = a.attrelid and x.adnum = a.attnum), {ACL('a.attacl')}), chr(10) order by c.relname collate "C", a.attnum))
         from d, c join pg_attribute a on a.attrelid = c.oid and a.attnum > 0 and not a.attisdropped where not (c.oid = d.t and a.attnum in (select l.attnum from l))
  union all select 95, 'les AUTRES contraintes (md5)', md5(string_agg(c.relname || k.conname || k.convalidated || pg_get_constraintdef(k.oid), chr(10) order by c.relname collate "C", k.conname collate "C")) from c join pg_constraint k on k.conrelid = c.oid where k.conname <> 'devis_remplace_check'
  union all select 96, 'les AUTRES index (md5)', md5(string_agg(pg_get_indexdef(i.indexrelid) || i.indisvalid, chr(10) order by i.indexrelid::regclass::text collate "C")) from c join pg_index i on i.indrelid = c.oid where i.indexrelid is distinct from to_regclass('public.idx_devis_remplace')::oid
  union all select 97, 'les politiques, public et stockage (nombre, md5)', count(*) || ' ' || md5(string_agg(format('%s|%s|%s|%s|%s|%s|%s', o.tablename, o.policyname, o.permissive, o.roles::text, o.cmd, o.qual, o.with_check), chr(10)
         order by o.schemaname, o.tablename collate "C", o.policyname collate "C")) from pg_policies o where o.schemaname in ('public', 'storage')
  union all select 98, 'les AUTRES déclencheurs de public (md5)', md5(string_agg(g.tgenabled::text || pg_get_triggerdef(g.oid), chr(10) order by c.relname collate "C", g.tgname collate "C")) from c join pg_trigger g on g.tgrelid = c.oid and not g.tgisinternal where g.tgname <> 'trg_tient_la_version_du_devis'
  union all select 99, 'les droits par défaut de postgres dans public', string_agg(x.defaclobjtype::text || ' ' || {ACL('x.defaclacl')}, ' ; ' order by x.defaclobjtype::text collate "C")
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
)"""

ENTETE = {
    'avant': """-- LE RELEVÉ D'AVANT la migration 2c-5b (lot_2c_5b_nouvelle_version) — SupabaseLecture.execute_sql,
-- JUSTE AVANT l'envoi. Toutes les lignes justes, sinon on n'envoie pas (LISEZ-MOI.md).
""",
    'apres': """-- LE RELEVÉ D'APRÈS la migration 2c-5b (lot_2c_5b_nouvelle_version) — SupabaseLecture.execute_sql,
-- juste après l'envoi. Toutes les lignes justes, sinon pas de git pull (LISEZ-MOI.md).
""",
}


def q(t):
    return t.replace("'", "''")


def rendre(moment, catalogue, donnees):
    lignes = []
    for n in sorted([*range(1, 6), *map(int, catalogue), *map(int, donnees)]):
        if n == 1:
            a = 'true'
        elif n < 10:
            a = '0'
        elif str(n) in catalogue:
            a = catalogue[str(n)]
        elif n in NOMBRES and moment == 'apres':
            a = str(int(donnees[str(n)]) + NOMBRES[n])
        else:
            a = donnees[str(n)]
        a = 'vide' if a is None else a
        s = f"'{q(a)}'"
        if 10 <= n < 80 and 'arwdDxt/' in a:
            s = f"replace({s}, 'arwdDxt/', case when current_setting('server_version_num')::int >= 170000 then 'arwdDxtm/' else 'arwdDxt/' end)"
        lignes.append(f'({n}, {s})')
    return (ENTETE[moment] + 'with ' + MESURES + ',\nattendus (n, attendu) as (values\n  ' + ',\n  '.join(lignes) + '),\n'
            "r as (select n, m.objet, coalesce(m.valeur, 'vide') as valeur, a.attendu, coalesce(m.valeur, 'vide') is not distinct from a.attendu as juste\n"
            '        from m full join attendus a using (n))\n'
            "select 0 as n, 'BILAN' as objet, count(*) filter (where r.juste) || ' justes sur ' || count(*) as valeur, 'toutes justes' as attendu, bool_and(r.juste) as juste from r\n"
            "union all select r.n, r.objet, r.valeur, case when r.juste then '(la même)' else r.attendu end, r.juste from r order by 5, 1;\n")


def main():
    if len(sys.argv) == 2 and sys.argv[1] == 'mesures':
        print('with ' + MESURES + "\nselect m.n, m.objet, m.valeur from m order by m.n;")
        return
    if len(sys.argv) > 1 and sys.argv[1] == 'refaire':
        def option(nom, defaut):
            return Path(sys.argv[sys.argv.index(nom) + 1]) if nom in sys.argv else defaut
        attendus, sortie = option('--attendus', ICI / 'attendus'), option('--sortie', ICI)
        lire = lambda f: json.loads((attendus / f).read_text(encoding='utf-8'))
        for moment in ENTETE:
            t = rendre(moment, lire(f'catalogue-{moment}.json'), lire('donnees-avant.json'))
            (sortie / f'releve-{moment}.sql').write_text(t, encoding='utf-8')
            print(f'releve-{moment}.sql : {len(t.encode("utf-8"))} octets')
        return
    print(__doc__)
    sys.exit(2)


if __name__ == '__main__':
    main()
