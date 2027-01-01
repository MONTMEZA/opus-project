#!/usr/bin/env python3
"""Second regard : MON découpeur. Compare, ordre par ordre, la migration B à ce que
supabase/schema.sql a gagné entre 42323ad (2c-5a, déjà sur la vraie base) et HEAD.
N'importe rien des scripts de l'auteur."""
import hashlib, re, subprocess, sys, unicodedata, pathlib, difflib
ICI = pathlib.Path(__file__).resolve().parent
MIG = ICI.parent
DEPOT = MIG.parents[2]

def ordres(t):
    """Automate : rend [(texte sans commentaires hors corps, ligne)] ; corps $…$ et chaînes intacts."""
    i, n, out, buf, ligne, debut = 0, len(t), [], [], 1, None
    def pousse(s):
        nonlocal debut
        if debut is None and s.strip():
            debut = ligne
        buf.append(s)
    while i < n:
        c = t[i]
        if t.startswith('--', i):
            j = t.find('\n', i); j = n if j < 0 else j
            i = j; continue
        if t.startswith('/*', i):
            p, j = 1, i + 2
            while p:
                if t.startswith('/*', j): p += 1; j += 2
                elif t.startswith('*/', j): p -= 1; j += 2
                else:
                    assert j < n, 'commentaire ouvert'
                    j += 1
            ligne += t.count('\n', i, j); buf.append(' '); i = j; continue
        if c == "'":
            e = i > 0 and t[i-1] in 'eE' and not (i > 1 and (t[i-2].isalnum() or t[i-2] == '_'))
            j = i + 1
            while True:
                assert j < n, 'chaîne ouverte'
                if e and t[j] == '\\': j += 2; continue
                if t[j] == "'":
                    if j + 1 < n and t[j+1] == "'": j += 2; continue
                    break
                j += 1
            pousse(t[i:j+1]); ligne += t.count('\n', i, j+1); i = j + 1; continue
        if c == '"':
            j = t.index('"', i + 1); pousse(t[i:j+1]); i = j + 1; continue
        if c == '$' and not (i and (t[i-1].isalnum() or t[i-1] == '_')):
            m = re.compile(r'\$([A-Za-z_][A-Za-z_0-9]*)?\$').match(t, i)
            if m:
                j = t.index(m.group(0), m.end()) + len(m.group(0))
                pousse(t[i:j]); ligne += t.count('\n', i, j); i = j; continue
        if c == ';':
            o = ''.join(buf).strip()
            if o: out.append((o, debut))
            buf, debut = [], None; i += 1; continue
        if c == '\n': ligne += 1
        pousse(c); i += 1
    assert not ''.join(buf).strip(), 'reste : ' + ''.join(buf)[:80]
    return out

def serre(o):
    """Hors corps et chaînes : blancs réduits. Corps et chaînes intacts, au caractère près."""
    morceaux = re.split(r"(\$(?:[A-Za-z_]\w*)?\$.*?\$(?:[A-Za-z_]\w*)?\$|'(?:[^']|'')*')", o, flags=re.S)
    return ''.join(m if k % 2 else re.sub(r'\s+', ' ', m) for k, m in enumerate(morceaux)).strip()

def montre(o): return re.sub(r'\s+', ' ', o)[:150]

def main():
    lis = lambda r: subprocess.run(['git', '-C', str(DEPOT), 'show', r + ':supabase/schema.sql'], check=True, capture_output=True).stdout.decode()
    av, ap = lis('42323ad'), lis(sys.argv[1] if len(sys.argv) > 1 else 'HEAD')
    envoye = (MIG / 'migration-envoyee.sql').read_bytes().decode()
    garde = (MIG / 'migration-gardee.sql').read_bytes().decode()
    A, B, M = [[serre(o) for o, _ in ordres(t)] for t in (av, ap, envoye)]
    print('ordres : avant', len(A), '; après', len(B), '; migration', len(M))
    sm = difflib.SequenceMatcher(None, A, B, autojunk=False)
    aj, re_, lieux = [], [], []
    for op, i1, i2, j1, j2 in sm.get_opcodes():
        if op != 'equal':
            re_ += A[i1:i2]; aj += B[j1:j2]
    dep = [o for o in aj if o in re_]
    print('ajoutés', len(aj), '; retirés', len(re_), '; déplacés', len(dep))
    for o in re_: print('  RETIRÉ ', montre(o))
    print()
    portes, autres = [], []
    for k, o in enumerate(M, 1):
        if o in aj: portes.append(o); print(f'{k:3} AJOUTÉ AU SCHÉMA, tel quel       ', montre(o)[:110])
        elif o in B: print(f'{k:3} DANS LE SCHÉMA, inchangé         ', montre(o)[:110])
        else: autres.append(o); print(f'{k:3} *** PAS UN ORDRE DU SCHÉMA ***   ', montre(o)[:110])
    print('\nAJOUTÉS AU SCHÉMA que la migration ne porte PAS tels quels :')
    for o in aj:
        if o not in M: print('   ', montre(o))
    idx = [B.index(o) for o in M if o in B]
    print('ordre des ordres : celui du schéma ?', idx == sorted(idx), idx)
    # le texte
    print('\nTEXTE')
    for nom, t in (('envoyee', envoye), ('gardee', garde)):
        b = t.encode()
        mauvaises = [l for l in t.split('\n') if re.match(r'\s*(--.*)?\s*(drop|delete|truncate|update|insert)\b', l, re.I)]
        print(nom, len(b), 'octets', len(t.split('\n')), 'lignes ; md5', hashlib.md5(b).hexdigest(),
              '; barres obliques inverses', t.count('\\'), '; CR', t.count('\r'), '; TAB', t.count('\t'),
              '; NFC', unicodedata.normalize('NFC', t) == t,
              '; invisibles', sorted({hex(ord(c)) for c in t if unicodedata.category(c) in ('Cf', 'Cc', 'Zs', 'Zl', 'Zp', 'Co', 'Cn') and c not in ' \n'}),
              '; fins de ligne blanches', sum(1 for l in t.split('\n') if l != l.rstrip()))
        print('   lignes qui commencent par drop/delete/truncate/update/insert :', mauvaises)
        for mot in ('drop', 'delete', 'truncate', 'update', 'insert', 'execute', 'revoke'):
            print('   ', mot, len(re.findall(r'\b' + mot + r'\b', t, re.I)), end='')
        print()
    m = re.fullmatch(r"do \$garde_2c5b\$\ndeclare\n  v_texte text := \$texte_2c5b\$(.*)\$texte_2c5b\$;\nbegin\n  if md5\(v_texte\) <> '([0-9a-f]{32})' then\n    raise exception '[^']*', md5\(v_texte\);\n  end if;\n  execute v_texte;\nend\n\$garde_2c5b\$;\n?", garde, re.S)
    print('la garde : forme entière reconnue', bool(m), '; texte interne == envoyée', m and m.group(1) == envoye,
          '; md5 attendu == md5 du texte', m and m.group(2) == hashlib.md5(m.group(1).encode()).hexdigest())
    print('bornes dans le texte', envoye.count('$texte_2c5b$'), envoye.count('$garde_2c5b$'))

if __name__ == '__main__':
    main()
