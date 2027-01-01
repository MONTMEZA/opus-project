"""Joue un relevé comme le connecteur de lecture : rôle supabase_read_only_user, transaction en lecture seule. Rend {n: (objet, valeur, attendu, juste)}."""
import csv, io, subprocess, sys, pathlib
MIG = pathlib.Path(__file__).resolve().parent.parent
def joue(base, quel, role='supabase_read_only_user'):
    sql = (MIG / f'releve-{quel}.sql').read_text()
    r = subprocess.run(['psql', '-h', '/dev/shm/sr2c5b/sock', '-U', role, '-d', base, '-X', '-q', '--csv', '-v', 'ON_ERROR_STOP=1'],
                       input='begin transaction read only;\n' + sql + '\nrollback;\n', capture_output=True, text=True)
    if r.returncode: return {'erreur': r.stderr.strip()[:300]}
    d = {}
    for l in list(csv.reader(io.StringIO(r.stdout)))[1:]: d[int(l[0])] = (l[1], l[2], l[3], l[4] == 't')
    return d
def resume(d): return d['erreur'] if 'erreur' in d else f"{d[0][1]} ; fausses : {[n for n in sorted(d) if n and not d[n][3]]}"
if __name__ == '__main__':
    for base, quel in [('imit_sauve', 'avant'), ('imit', 'apres'), ('neuve0', 'apres'), ('imit_sauve', 'apres'), ('imit', 'avant')]:
        print(f'{base:12} releve-{quel:6}', resume(joue(base, quel)))
    a, b, n = joue('imit_sauve', 'avant'), joue('imit', 'apres'), joue('neuve0', 'apres')
    print('\nLignes fausses avant ET après sur l’imitation : la valeur a-t-elle bougé par la migration ?')
    print('  bougées :', {k: (a[k][1][:60], b[k][1][:60]) for k in a if k and not b[k][3] and a[k][1] != b[k][1]})
    for k in sorted(b):
        if k and not b[k][3] and k < 110: print(f'  {k} {b[k][0][:60]}\n      imitation {b[k][1][:200]}\n      attendu   {b[k][2][:200]}')
