"""Les trois ordres portés sous une autre forme : la contrainte, le droit, la garde de l'index ; et les corps au caractère près."""
import re, subprocess, hashlib
from ordres import ordres, serre, MIG, DEPOT
lis = lambda r: subprocess.run(['git', '-C', str(DEPOT), 'show', r + ':supabase/schema.sql'], check=True, capture_output=True).stdout.decode()
av, ap, M = lis('42323ad'), lis('HEAD'), [o for o, _ in ordres((MIG/'migration-envoyee.sql').read_bytes().decode())]
B = [serre(o) for o, _ in ordres(ap)]; A = [serre(o) for o, _ in ordres(av)]
c = [o for o in B if o.startswith('alter table public.devis add constraint devis_remplace_check')]
m = re.search(r'alter table public\.devis add constraint devis_remplace_check.*?;', M[7], re.S).group(0)[:-1]
print('contrainte : la même, au blanc près :', len(c) == 1 and re.sub(r'\s+', ' ', m) == c[0])
g = lambda L: [o for o in L if o.startswith('grant insert (id, pro_id, source, client_id') and 'public.devis to' in o]
cols = lambda o: [x.strip() for x in re.search(r'\((.*?)\)', o).group(1).split(',')]
a, b = cols(g(A)[0]), cols(g(B)[0])
print('droit insert :', len(a), '->', len(b), '; en plus', set(b) - set(a), '; en moins', set(a) - set(b), '; le reste du texte identique', g(A)[0].split(')')[-1] == g(B)[0].split(')')[-1])
u = lambda L: [o for o in L if o.startswith('grant update (') and 'public.devis to' in o]
print('droit update : inchangé', u(A) == u(B), '; remplace_ dans', [x for x in cols(u(B)[0]) if 'remplace' in x])
# les corps, au caractère près, blancs compris
def corps(t, nom):
    k = [x for x in re.finditer(r'create or replace function public\.' + nom + r'\(.*?as \$\$(.*?)\$\$;', t, re.S)]
    return [x.group(1) for x in k]
env = (MIG/'migration-envoyee.sql').read_bytes().decode()
for nom in ('rangement_du_devis', 'mes_devis_en_liste', 'tient_la_version_du_devis', 'refaire_devis'):
    s, e = corps(ap, nom), corps(env, nom)
    print(nom, 'définitions au schéma', len(s), ', dans la migration', len(e), '; corps identique', s[-1] == e[0], hashlib.md5(e[0].encode()).hexdigest())
print('index attendu de la garde == schéma :', "CREATE UNIQUE INDEX idx_devis_remplace ON public.devis USING btree (remplace_id) WHERE (remplace_id IS NOT NULL)" in M[8])
# les fonctions que la migration appelle ou lit : inchangées entre les deux schémas ?
fa = {x.split('(')[0].split('.')[-1]: x for x in A if x.startswith('create or replace function')}
fb = {x.split('(')[0].split('.')[-1]: x for x in B if x.startswith('create or replace function')}
print('fonctions', len(fa), len(fb), '; changées', [k for k in fa if fa[k] != fb.get(k)], '; neuves', [k for k in fb if k not in fa])
