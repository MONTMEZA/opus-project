"""Compare mon relevé de la vraie base (relu dans le journal de la session) à celui de mon imitation d'avant."""
import glob, json, os, re, subprocess
fs = sorted(glob.glob('/root/.claude/projects/-home-user-opus-project/**/*.jsonl', recursive=True), key=os.path.getmtime)[-4:]
vrai = None
for f in fs:
    for l in open(f):
        if 'F:a_deja_une_reponse/1:57451a63' not in l or 'tool_result' not in l: continue
        m = re.search(r'(F:a_deja_une_reponse/1:.*?T:users:[0-9a-f:\-]+)', l)
        if m and 'T:administrateurs' in m.group(1): vrai = m.group(1)
im = open('/dev/shm/sr2c5b/mien-imit.txt').read().strip()
d = lambda s: {x.split(':')[0] + ':' + x.split(':')[1]: x.split(':')[2:] for x in s.split(' ')}
V, I = d(vrai), d(im)
print('objets : vraie base', len(V), '; imitation', len(I), '; propres à l’une', sorted(set(V) ^ set(I)))
corps = [k[2:] for k in V if k in I and k[0] == 'F' and V[k][0] != I[k][0]]; reste = [k for k in V if k in I and k[0] == 'F' and V[k][1] != I[k][1]]; com = [k for k in V if k in I and k[0] == 'F' and V[k][2] != I[k][2]]
print('fonctions : corps différents', len(corps), corps); print('   arguments, réglages, droits, propriétaire différents', reste, '; commentaires différents', com)
N = ['colonnes et leur rang', 'colonnes et droits (sans rang ni défaut)', 'contraintes', 'index', 'politiques', 'déclencheurs', 'RLS, propriétaire, droits de table']
for i, n in enumerate(N): print(f'tables, {n} : différentes', [k[2:] for k in V if k in I and k[0] == 'T' and V[k][i] != I[k][i]])
