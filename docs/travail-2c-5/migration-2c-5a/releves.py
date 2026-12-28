#!/usr/bin/env python3
"""LES DEUX RELEVÉS de la migration 2c-5a — la même mesure, avant et après.

    releves.py mesures        imprime la requête nue (n, objet, valeur) : ce qu'on joue sur
                              une base LOCALE pour apprendre un attendu
    releves.py refaire [--attendus DOSSIER] [--sortie DOSSIER]
                              récrit releve-avant.sql et releve-apres.sql depuis les trois
                              fichiers du dossier (par défaut `attendus/`, à côté de ce script)

    attendus/catalogue-avant.json   {n: valeur}, sur l'imitation (schema.sql de 9f5122d) ;
    attendus/catalogue-apres.json   {n: valeur}, sur une base neuve au schéma du jour ;
    attendus/donnees-avant.json     {n: valeur}, relevé sur la VRAIE base avant la migration :
                              les nombres, les objets voisins, les comptes, les empreintes
                              `id:xmin`, les `relfilenode` — identiques après (aucune ligne
                              réécrite, aucun voisin touché).

RIEN QUE LA FORME : des comptes, des définitions, des md5. Aucun nom de
personne, aucun texte, aucun prix, aucun identifiant n'est rendu.

Le « m » de MAINTAIN n'existe que sous PostgreSQL 17 : l'attendu le porte pour
`postgres` et `service_role` quand le serveur est en 17, et pas en 16.

LES NUMÉROS : 1-9 les sessions, 10-39 le catalogue de `devis_suites`, 40-69
les huit fonctions, 70-79 les portes (sur toute la base), 80-89 les nombres,
90-109 les voisins, 110-129 les données.
"""
import json
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent

FONCTIONS = [
    (40, 'fin_de_validite(timestamptz,integer)'),
    (41, 'borne_de_l_accord(date,date,date)'),
    (42, 'zone_de(text,boolean,text,date,date,boolean)'),
    (43, 'rangement_de(text,boolean,timestamptz,integer,date,text,date,text,timestamptz,jsonb,jsonb)'),
    (44, 'tient_la_suite_du_devis()'),
    (45, 'rangement_du_devis(uuid)'),
    (46, 'mes_devis_en_liste(integer)'),
    (47, 'mes_donnees()'),
]
NOMBRES = {80: 1, 81: 6, 82: 1, 83: 1}     # ce que la migration ajoute
FONCTIONS_SQL = ',\n    '.join(f"({n}, 'public.{s}')" for n, s in FONCTIONS)

MESURES = f"""t as (select to_regclass('public.devis_suites')::oid as t),
f (k, sig) as (values
    {FONCTIONS_SQL}),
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
)"""

ENTETE = {
    'avant': """-- LE RELEVÉ D'AVANT la migration 2c-5a (lot_2c_5a_reponse_du_client) — SupabaseLecture.execute_sql,
-- JUSTE AVANT l'envoi. Toutes les lignes justes, sinon on n'envoie pas (LISEZ-MOI.md).
""",
    'apres': """-- LE RELEVÉ D'APRÈS la migration 2c-5a (lot_2c_5a_reponse_du_client) — SupabaseLecture.execute_sql,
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
        elif n < 80:
            a = catalogue[str(n)]
        elif n < 90:
            a = str(int(donnees[str(n)]) + (NOMBRES[n] if moment == 'apres' else 0))
        else:
            a = donnees[str(n)]
        a = 'vide' if a is None else a
        s = f"'{q(a)}'"
        if 10 <= n < 80 and 'arwdDxt/' in a:
            s = f"replace({s}, 'arwdDxt/', case when current_setting('server_version_num')::int >= 170000 then 'arwdDxtm/' else 'arwdDxt/' end)"
        lignes.append(f'({n}, {s})')
    return (ENTETE[moment] + 'with ' + MESURES + ',\nattendus (n, attendu) as (values\n  ' + ',\n  '.join(lignes) + ')\n'
            "select m.n, m.objet, coalesce(m.valeur, 'vide') as valeur, a.attendu, coalesce(m.valeur, 'vide') is not distinct from a.attendu as juste\n"
            '  from m full join attendus a using (n) order by 5, 1;\n')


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
