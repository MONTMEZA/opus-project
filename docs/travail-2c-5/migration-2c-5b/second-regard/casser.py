"""Chaque verdict rougit-il quand on casse ce qu'il vérifie ? Un sabotage par transaction (superutilisateur), puis le relevé
ENTIER sous le rôle de lecture, dans la même transaction, puis rollback. On compare aux valeurs saines de la même base."""
import csv, io, subprocess, sys, pathlib, collections
MIG = pathlib.Path(__file__).resolve().parent.parent
SQL = {q: (MIG / f'releve-{q}.sql').read_text() for q in ('avant', 'apres')}
def lance(base, quel, avant=''):
    t = 'begin;\nset local client_min_messages = error;\n' + avant + "\nset local session_replication_role = origin;\nset local role supabase_read_only_user;\n\\echo ##\n" + SQL[quel] + '\nrollback;\n'
    r = subprocess.run(['psql', '-h', '/dev/shm/sr2c5b/sock', '-U', 'supabase_admin', '-d', base, '-X', '-q', '--csv', '-v', 'ON_ERROR_STOP=1'], input=t, capture_output=True, text=True)
    if r.returncode: return r.stderr.strip()[:400]
    d = {}
    for l in list(csv.reader(io.StringIO(r.stdout.split('##\n', 1)[1])))[1:]: d[int(l[0])] = (l[2], l[4] == 't')   # la VALEUR, pas l’objet
    d.pop(0); return d
CAT = "set local allow_system_table_mods = on; "
REP = "set local session_replication_role = replica; "
S = []   # (base, relevé, nom, lignes visées, sql)
def s(nom, vise, sql, base='imit', quel='apres'): S.append((base, quel, nom, set(vise), sql))
D = 'public.devis'
s('une colonne de plus', [10, 87, 94], f'alter table {D} add zz int;')
s('une contrainte de plus', [10, 84, 95], f'alter table {D} add constraint zz_check check (true);')
s('un déclencheur de plus', [10, 18, 86, 98], f'create trigger zz before update on {D} for each row execute function public.tient_le_devis();')
s('un index de plus', [10, 85, 96], f'create index zz on {D} (objet);')
s('remplace_jour en timestamptz', [11], f'alter table {D} drop constraint devis_remplace_check; alter table {D} alter remplace_jour type timestamptz;')
s('remplace_numero avec une valeur par défaut', [11], f"alter table {D} alter remplace_numero set default 'x';")
s('remplace_id non vide', [11], CAT + f"update pg_attribute set attnotnull = true where attrelid = '{D}'::regclass and attname = 'remplace_id';")
s('remplace_id : valeur posée d’office', [11], CAT + f"update pg_attribute set atthasmissing = true where attrelid = '{D}'::regclass and attname = 'remplace_id';")
s('remplace_numero inscriptible', [12, 13], f'grant insert (remplace_numero) on {D} to authenticated;')
s('remplace_id modifiable', [12, 13], f'grant update (remplace_id) on {D} to authenticated;')
s('remplace_id sans droit d’insertion', [12, 13], f'revoke insert (remplace_id) on {D} from authenticated;')
s('remplace_jour lu par anon', [12, 13, 76], f'grant select (remplace_jour) on {D} to anon;')
for c in ('remplace_id', 'remplace_numero', 'remplace_jour'): s(f'commentaire de {c} perdu', [14], f'comment on column {D}.{c} is null;')
s('contrainte retirée', [10, 15, 84], f'alter table {D} drop constraint devis_remplace_check;')
s('contrainte sans « <> id »', [15], f'alter table {D} drop constraint devis_remplace_check; alter table {D} add constraint devis_remplace_check check ((remplace_id is null and remplace_numero is null and remplace_jour is null) or (remplace_id is not null and remplace_numero is not null and remplace_jour is not null));')
s('contrainte non validée', [15], f"update pg_constraint set convalidated = false where conname = 'devis_remplace_check';".join([CAT, '']))
s('index retiré', [10, 16, 85], 'drop index public.idx_devis_remplace;')
s('index non unique', [16], f'drop index public.idx_devis_remplace; create index idx_devis_remplace on {D} (remplace_id) where remplace_id is not null;')
s('index non partiel', [16], f'drop index public.idx_devis_remplace; create unique index idx_devis_remplace on {D} (remplace_id);')
s('index invalide', [16], CAT + "update pg_index set indisvalid = false where indexrelid = 'public.idx_devis_remplace'::regclass;")
s('déclencheur éteint', [17, 18], f'alter table {D} disable trigger trg_tient_la_version_du_devis;')
s('déclencheur à l’insertion seulement', [17], f'create or replace trigger trg_tient_la_version_du_devis before insert on {D} for each row execute function public.tient_la_version_du_devis();')
s('déclencheur renommé après les autres', [10, 17, 18][1:], f'alter trigger trg_tient_la_version_du_devis on {D} rename to trg_z;')
s('figeage éteint', [18, 98], f'alter table {D} disable trigger trg_fige_le_devis;')
s('un devis porte un lien', [19, 111, 213], REP + f"update {D} set remplace_id = '{'d'*8}-0000-4000-8000-000000000001', remplace_numero = 'x', remplace_jour = '2026-01-01' where objet = 'Objet 08';")
s('droit de table : insert', [20, 93], f'grant insert on {D} to authenticated;')
s('droit de table : anon lit', [20, 76, 93, 13], f'grant select on {D} to anon;')
s('droit de table : PUBLIC lit', [20, 76, 93], f'grant select on {D} to public;')
s('une AUTRE colonne : numero inscriptible', [21, 94], f'grant update (numero) on {D} to authenticated;')
s('une AUTRE colonne : objet fermé', [21, 94], f'revoke update (objet) on {D} from authenticated;')
s('RLS éteinte', [22, 93], f'alter table {D} disable row level security;')
s('RLS forcée', [22, 93], f'alter table {D} force row level security;')
s('politique ouverte', [22, 97], f'alter policy "mes devis emis" on {D} using (true);')
s('une politique de plus', [22, 83, 97], f'create policy zz on {D} for select to anon using (true);')
s('devis à un autre propriétaire', [22, 74, 93], f'alter table {D} owner to supabase_admin;')
F = {30: 'rangement_du_devis(uuid)', 31: 'mes_devis_en_liste(integer)', 32: 'tient_la_version_du_devis()', 33: 'refaire_devis(uuid,uuid)', 40: 'fin_de_validite(timestamptz,integer)', 41: 'borne_de_l_accord(date,date,date)',
     42: 'zone_de(text,boolean,text,date,date,boolean)', 43: 'rangement_de(text,boolean,timestamptz,integer,date,text,date,text,timestamptz,jsonb,jsonb)', 44: 'tient_la_suite_du_devis()', 60: 'instantane_du_devis(uuid)',
     61: 'apercu_du_devis(uuid)', 62: 'valider_devis(uuid,text,integer,integer)', 63: 'tient_le_devis()', 64: 'fige_le_devis()', 65: 'mes_donnees()', 66: 'motifs_refus_remise(uuid)', 67: 'recalcule_chantier(uuid)'}
for n, f in F.items():
    autre = [] if n < 34 else [91]
    s(f'{f} : un caractère du corps', [n] + autre, CAT + f"update pg_proc set prosrc = prosrc || ' ' where oid = 'public.{f}'::regprocedure;")
    s(f'{f} : commentaire', [n] + autre, f"comment on function public.{f} is 'autre';")
    s(f'{f} : ouverte à anon', [n] + autre + ([75] if n in (32, 33) else []) + ([70] if n in (32, 44, 63, 64) else []) + ([71] if n in (62, 67) else []), f'grant execute on function public.{f} to anon;')
    s(f'{f} : propriétaire', [n, 72] + autre, f'alter function public.{f} owner to supabase_admin;')
for nom, x, v in [('security definer', 'security definer', [33, 88, 92]), ('strict', 'strict', [33]), ('stable', 'stable', [33]), ('sans search_path', 'reset search_path', [33]), ('parallèle', 'parallel safe', [33])]:
    s(f'refaire_devis : {nom}', v, f'alter function public.refaire_devis(uuid,uuid) {x};')
s('mes_devis_en_liste : autre défaut', [31], CAT + "update pg_proc set proargdefaults = (select proargdefaults from pg_proc where proname = 'zz_defaut') where oid = 'public.mes_devis_en_liste(integer)'::regprocedure;")
S[-1] = (*S[-1][:4], "create function pg_temp.zz_defaut(p integer default 50) returns int language sql as 'select 1'; " + S[-1][4])
s('une surcharge de refaire_devis', [34, 81], "create function public.refaire_devis(p uuid) returns jsonb language sql as 'select null::jsonb';")
s('une surcharge de rangement_du_devis', [34, 81], "create function public.rangement_du_devis(p text) returns jsonb language sql as 'select null::jsonb';")
U = 'public.devis_suites'
s('devis_suites : colonne', [50, 87, 94], f'alter table {U} add zz int;'); s('devis_suites : non vide retiré', [50, 94], f'alter table {U} alter note_le drop not null;')
s('devis_suites : contrainte', [51, 95], f'alter table {U} drop constraint devis_suite_moyen_check; alter table {U} add constraint devis_suite_moyen_check check (true);')
s('devis_suites : index', [52, 85, 96], 'drop index public.idx_devis_suites_pro;'); s('devis_suites : RLS', [53, 93], f'alter table {U} disable row level security;')
s('devis_suites : politique', [54, 97], f'alter policy "mes reponses de devis" on {U} with check (true);'); s('devis_suites : droit de table', [55, 93], f'grant insert on {U} to authenticated;')
s('devis_suites : droit de colonne', [56, 94], f'grant update (note_le) on {U} to authenticated;'); s('devis_suites : déclencheur', [57, 98], f'alter table {U} disable trigger trg_tient_la_suite_du_devis;')
s('devis_suites : commentaire', [58, 104], f"comment on table {U} is 'autre';")
s('un déclencheur ouvert à authenticated', [32, 70], 'grant execute on function public.tient_la_version_du_devis() to authenticated;')
s('une definer ouverte à anon', [71, 91], 'grant execute on function public.preparer_suppression_compte() to anon;')
for p in ('truncate', 'references', 'trigger'): s(f'{p} rendu à authenticated', [73, 93], f'grant {p} on public.clients to authenticated;')
s('une table à un autre propriétaire', [74, 93], 'alter table public.clients owner to supabase_admin;')
s('devis_tva lu par anon', [76, 93], 'grant select on public.devis_tva to anon;'); s('devis_lignes.designation lue par PUBLIC', [76, 94], 'grant select (designation) on public.devis_lignes to public;')
s('une table de plus', [80, 87, 93], 'create table public.zz (i int);'); s('une fonction de plus', [81, 91], "create function public.zz() returns int language sql as 'select 1';")
s('un déclencheur-fonction de plus', [81, 82, 70], "create function public.zz() returns trigger language plpgsql as 'begin return new; end';")
s('une definer de plus', [88, 92, 91], "create function public.zz() returns int language sql security definer as 'select 1';")
s('les droits par défaut', [99], 'alter default privileges for role postgres in schema public grant truncate on tables to anon;'); s('une extension de plus', [100], 'create extension citext schema extensions;')
s('l’espace devis public', [101], "update storage.buckets set public = true where id = 'devis';"); s('l’espace devis : taille', [101], "update storage.buckets set file_size_limit = 1 where id = 'devis';")
s('le temps réel', [102], 'alter publication supabase_realtime add table public.devis;'); s('storage.objects : RLS', [103], 'alter table storage.objects disable row level security;')
s('une politique du stockage', [97], 'alter policy "lecture de mes devis" on storage.objects using (true);'); s('un autre commentaire', [104], "comment on column public.devis.numero is 'autre';")
s('un compte de plus', [110], "set local session_replication_role = replica; insert into auth.users (id) values (gen_random_uuid());")
s('un devis validé de plus', [110, 111, 213], REP + f"update {D} set statut = 'remis', remis_le = '2026-12-30', annee = 2026, rang = 99, numero = 'DEV-2026-0099' where objet = 'Objet 08';")
s('un document de moins', [110, 114], REP + "update public.devis_figes set document_chemin = null, document_octets = null, document_etag = null, document_range_le = null where ctid = (select ctid from public.devis_figes where document_chemin is not null limit 1);")
s('un objet de moins dans l’espace devis', [110, 118], "set local session_replication_role = replica; delete from storage.objects where ctid = (select ctid from storage.objects where bucket_id = 'devis' limit 1);")
for n, t, k in [(111, 'devis', 'generation'), (112, 'devis_lignes', 'ordre'), (113, 'devis_tva', 'devis_id'), (114, 'devis_figes', 'pro_id'), (115, 'devis_compteurs', 'pro_id'), (116, 'emetteur', 'pro_id'), (117, 'professional_profiles', 'id'), (119, 'devis_suites', 'suite')]:
    s(f'UNE ligne de {t} réécrite à l’identique', [n], REP + f'update public.{t} set {k} = {k} where ctid = (select min(ctid) from public.{t});')
s('UN objet du stockage réécrit', [118], "update storage.objects set name = name where ctid = (select min(ctid) from storage.objects);")
r = subprocess.run(['psql', '-h', '/dev/shm/sr2c5b/sock', '-U', 'supabase_admin', '-d', 'imit', '-XAtc', "select relname || '|' || (select attname from pg_attribute a where a.attrelid=c.oid and attnum>0 and not attisdropped and attgenerated='' order by attnum limit 1) || '|' || (xpath('/row/n/text()', query_to_xml('select count(*) n from ' || c.oid::regclass, false, true, '')))[1]::text from pg_class c where relnamespace='public'::regnamespace and relkind='r' order by relname collate \"C\""], capture_output=True, text=True)
for i, l in enumerate(r.stdout.split()):
    t, c, n = l.split('|')
    if n != '0': s(f'{t} : une ligne réécrite', [200 + i], REP + f'update public.{t} set {c} = {c} where ctid = (select min(ctid) from public.{t});')
    s(f'{t} : table réécrite (relfilenode)', [200 + i], f'set local session_replication_role = replica; truncate public.{t} cascade;')
# le relevé d'AVANT, sur l'imitation d'avant
A = dict(base='imit_sauve', quel='avant')
s('AVANT : les trois colonnes existent déjà', [10, 11, 12, 13, 14, 19, 87], f'alter table {D} add remplace_id text, add remplace_numero text, add remplace_jour date;', **A); s('AVANT : la contrainte existe déjà', [10, 15, 84], f'alter table {D} add constraint devis_remplace_check check (true);', **A)
s('AVANT : l’index existe déjà', [10, 16, 85], f'create index idx_devis_remplace on {D} (objet);', **A); s('AVANT : le même nom sur une AUTRE table', [85], 'create index idx_devis_remplace on public.clients (nom);', **A)
s('AVANT : une table du nom de l’index', [80, 93], 'create table public.idx_devis_remplace (i int);', **A); s('AVANT : le déclencheur existe déjà', [10, 17, 18, 86], f'create trigger trg_tient_la_version_du_devis before update on {D} for each row execute function public.tient_le_devis();', **A)
s('AVANT : sa fonction existe déjà', [32, 34, 81, 82], "create function public.tient_la_version_du_devis() returns trigger language plpgsql as 'begin return new; end';", **A)
s('AVANT : refaire_devis existe déjà', [33, 34, 75, 81], "create function public.refaire_devis(uuid, uuid) returns jsonb language sql as 'select null::jsonb';", **A)
s('AVANT : rangement_du_devis a changé', [30], CAT + "update pg_proc set prosrc = prosrc || ' ' where oid = 'public.rangement_du_devis(uuid)'::regprocedure;", **A); s('AVANT : mes_devis_en_liste a changé', [31], CAT + "update pg_proc set prosrc = prosrc || ' ' where oid = 'public.mes_devis_en_liste(integer)'::regprocedure;", **A)
s('AVANT : un devis écrit', [111, 213], REP + f'update {D} set generation = generation where ctid = (select min(ctid) from {D});', **A)

if __name__ == '__main__':
    saines = {k: lance(*k) for k in (('imit', 'apres'), ('imit_sauve', 'avant'))}
    vues, rates, err = collections.Counter(), [], []
    for base, quel, nom, vise, sql in S:
        d = lance(base, quel, sql)
        if isinstance(d, str): err.append((nom, d)); continue
        b = saines[(base, quel)]; ch = {n for n in b if d[n][0] != b[n][0]}
        # une ligne JUSTE sur la base saine doit devenir fausse
        muettes = {n for n in ch if b[n][1] and d[n][1]}
        for n in ch: vues[(quel, n)] += 1
        m = vise - ch
        if m or muettes: rates.append((nom, 'visées restées vertes', sorted(m), 'muettes', sorted(muettes), 'rougies', sorted(ch)))
        if '-v' in sys.argv: print(f'{nom:58} {sorted(ch)}')
    print(len(S), 'sabotages ;', len(err), 'non posés ;', len(rates), 'où une ligne visée n’a pas bougé')
    for x in err: print('  NON POSÉ', x)
    for x in rates: print('  RATÉ', x)
    print('lignes de APRÈS jamais rougies :', [n for n in saines[('imit', 'apres')] if not vues[('apres', n)]])
    print('lignes de AVANT rougies ici :', sorted(n for q, n in vues if q == 'avant'))
