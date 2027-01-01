"""Les lignes 1 à 5 : une autre session, vraie, à côté du relevé. Et les verrous de la migration."""
import subprocess, time, pathlib
from releve import joue, MIG
H = ['psql', '-h', '/dev/shm/sr2c5b/sock', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1']
def sql(q, base='postgres', u='supabase_admin'): return subprocess.run(H + ['-U', u, '-d', base, '-c', q], capture_output=True, text=True)
class Autre:
    def __init__(s, q, base, u='postgres'):
        s.p = subprocess.Popen(H + ['-U', u, '-d', base], stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, text=True)
        s.p.stdin.write(q + '\n'); s.p.stdin.flush(); time.sleep(0.4)
    def fin(s, q='rollback;'):
        t = time.time(); o, _ = s.p.communicate(q + '\n\\q\n'); return o
sql("do $$ begin if not exists (select 1 from pg_roles where rolname='sr_aveugle') then create role sr_aveugle login bypassrls; end if; end $$; grant pg_read_all_data to sr_aveugle;")
L = range(1, 6)
def cinq(base='imit', quel='apres', role='supabase_read_only_user'):
    d = joue(base, quel, role); return d if 'erreur' in d else [d[n][1] + ('' if d[n][3] else ' ✘') for n in L]
if __name__ == '__main__':
    print('seul                                 ', cinq(), cinq('imit_sauve', 'avant'))
    print('rôle qui ne voit pas les autres      ', cinq(role='sr_aveugle'))
    a = Autre('select pg_sleep(3);', 'imit'); print('une requête active                   ', cinq(), '; rôle aveugle', cinq(role='sr_aveugle')); a.fin('')
    a = Autre('begin; select 1;', 'imit'); print('une transaction ouverte, oisive      ', cinq()); a.fin()
    a = Autre('select 1;', 'imit'); print('une session oisive, sans transaction ', cinq(), '(permis)'); a.fin('')
    for t in ('public.devis', 'public.devis_figes', 'public.devis_lignes', 'public.devis_suites', 'storage.objects'):
        a = Autre(f'begin; select count(*) from {t};', 'imit'); print(f'lit {t:33}', cinq(), cinq('imit_sauve', 'avant')[4]); a.fin()
    a = Autre('begin; select count(*) from public.clients;', 'imit'); print('lit une autre table                  ', cinq()); a.fin()
    print('\nLES VERROUS DE LA MIGRATION (lock_timeout 5 s), chacun sur un clone')
    D = 'd0000000-0000-4000-8000-000000000008'
    cas = [('une lecture de devis, en transaction', 'begin; select count(*) from public.devis;'),
           ('la liste « Mes devis », en transaction', "begin; set local role authenticated; set local request.jwt.claim.sub='aaaa0000-0000-4000-8000-000000000001'; select count(*) from public.mes_devis_en_liste();"),
           ('un brouillon en cours d’écriture', f"begin; update public.devis set objet='x', generation=generation+10 where id='{D}';"),
           ('une ligne de devis en cours', f"begin; update public.devis_lignes set designation='x', generation=generation+10 where devis_id='{D}';"),
           ('une réponse en cours de notation', "begin; insert into public.devis_suites (devis_id, pro_id, suite) values ('d0000000-0000-4000-8000-000000000001','aaaa0000-0000-4000-8000-000000000001','refuse');"),
           ('une lecture de devis_suites', 'begin; select count(*) from public.devis_suites;'),
           ('une lecture de devis_lignes', 'begin; select count(*) from public.devis_lignes;'),
           ('une fiche pro en cours d’écriture', "begin; update public.professional_profiles set presentation='x' where id='aaaa0000-0000-4000-8000-000000000001';"),
           ('un client en cours d’écriture', "begin; update public.clients set ville='x' where pro_id='aaaa0000-0000-4000-8000-000000000001';"),
           ('un fichier en cours d’envoi', "begin; insert into storage.objects (bucket_id, name) values ('documents','z/z.pdf');"),
           ('ACCESS EXCLUSIVE sur devis_suites', 'begin; lock table public.devis_suites in access exclusive mode;')]
    for nom, q in cas:
        sql('drop database if exists sr_v with (force)'); sql('create database sr_v owner postgres template imit_sauve')
        a = Autre(q, 'sr_v', 'supabase_admin'); t = time.time()
        r = subprocess.run(H + ['-U', 'postgres', '-d', 'sr_v', '-v', 'VERBOSITY=verbose', '-f', str(MIG / 'migration-gardee.sql')], capture_output=True, text=True); dt = time.time() - t
        n = sql("select count(*) from pg_attribute where attrelid='public.devis'::regclass and attname like 'remplace%'", 'sr_v').stdout.strip(); a.fin()
        r2 = subprocess.run(H + ['-U', 'postgres', '-d', 'sr_v', '-f', str(MIG / 'migration-gardee.sql')], capture_output=True, text=True)
        code = [x.split(':')[2 if x.startswith('psql') else 1] for x in r.stderr.split('\n') if 'ERROR' in x]
        print(f"  {nom:40} code {r.returncode} {dt:5.2f} s ; colonnes posées {n} ; {[x for x in r.stderr.split(chr(10)) if 'ERROR' in x][:1]} ; renvoyée ensuite : code {r2.returncode}")
    sql('drop database if exists sr_v with (force)')
