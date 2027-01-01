#!/usr/bin/env python3
"""LES ESSAIS SQL du dépôt, joués sur l'imitation MIGRÉE — pas sur une base neuve.

    essais.py preparer [copies…] | jouer <copie> [noms d'essais…] | comparer <copie> <copie> | effacer

`npm run essais-sql` fabrique son modèle en jouant `schema.sql` deux fois. Ici,
dans des COPIES du dépôt sous /dev/shm (le dépôt n'est jamais touché), ce modèle
devient : `schema.sql` de 42323ad (ce que porte la vraie base) deux fois, puis
`migration-gardee.sql` deux fois. Les essais, leurs oracles et leur juge ne
changent pas d'un caractère.

    neuf     les essais d'aujourd'hui, sur l'imitation migrée
    donnees  les mêmes, l'imitation ayant des DONNÉES avant la migration
    ancien   les essais de 42323ad (l'application d'avant), sur l'imitation migrée
    temoin   les mêmes données, sur une base NEUVE au schéma du jour : ce qui rougit dans
             `donnees` ET ici vient des données (des essais comptent toute une table), pas
             de la migration — `comparer donnees temoin` compare les sorties, normalisées
    sans     les essais d'aujourd'hui SANS la migration : la contre-épreuve
"""
import re
import subprocess
import sys
import shutil
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[3]
DIR = Path('/dev/shm/mig-2c5b-copies')
AVANT = '42323ad'
MIGREE = ['avant.sql'] * 2 + ['gardee.sql'] * 2
COPIES = {'neuf': ('HEAD', MIGREE), 'donnees': ('HEAD', ['avant.sql'] * 2 + ['donnees.sql'] + ['gardee.sql'] * 2), 'temoin': ('HEAD', ['neuf.sql'] * 2 + ['donnees.sql']),
          'ancien': (AVANT, MIGREE), 'sans': ('HEAD', ['avant.sql'] * 2)}
DECOR_FIN = "\\set QUIET off\n\\echo ''\n\\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'"


def git(*a, ou=RACINE):
    return subprocess.run(['git', '-C', str(ou), *a], check=True, capture_output=True, text=True).stdout


def un(s, a, b):
    assert s.count(a) == 1, (s.count(a), a[:80])
    return s.replace(a, b)


def decaler(t):
    """Le décor de l'essai 58 et les données de la simulation, sous d'AUTRES identifiants :
    l'essai 58 pose ensuite son propre décor dans la même base."""
    for a, b in (('5800000-', '5900000-'), ('-58@', '-59@'), ('ESSAIS 58', 'ESSAIS 59'), ('00005800800004', '00005900600007'),
                 ('00005801600007', '00005901400001'), ('580000-0000', '590000-0000'), ('essai_58', 'essai_59')):
        t = t.replace(a, b)
    return t


def preparer(*noms):
    DIR.mkdir(exist_ok=True)
    (DIR / 'avant.sql').write_text(git('show', f'{AVANT}:supabase/schema.sql'))
    (DIR / 'neuf.sql').write_text(git('show', 'HEAD:supabase/schema.sql'))
    shutil.copy(ICI.parent / 'migration-gardee.sql', DIR / 'gardee.sql')
    decor = (RACINE / 'supabase' / 'essais-section-58.sql').read_text()
    assert decor.count(DECOR_FIN) == 1
    (DIR / 'donnees.sql').write_text('\\set ON_ERROR_STOP 1\n' + decaler(decor.split(DECOR_FIN)[0] + (ICI / 'donnees.sql').read_text()))
    for nom in noms or COPIES:
        commit, pas = COPIES[nom]
        c = DIR / nom
        shutil.rmtree(c, ignore_errors=True)
        git('clone', '-q', str(RACINE), str(c))
        git('checkout', '-q', git('rev-parse', commit).strip(), ou=c)
        p = c / 'scripts' / 'jouer-essais-sql.mjs'
        s = p.read_text()
        s = un(s, "const parent = existsSync('/tmp') ? '/tmp' : tmpdir();\n    this.dossier = mkdtempSync(join(parent, 'opus-essais-sql-'));",
               f"this.dossier = mkdtempSync('{DIR}/g-');")
        s = un(s, "  for (const n of [1, 2]) {\n    const r = g.jouer(nom, 'supabase/schema.sql', join(sorties, `${nom}.schema-${n}.sortie`), { arret: true, verbeux: false });",
               f"  for (const [i, f] of {pas}.entries()) {{\n    const n = i + 1;\n    const r = g.jouer(nom, `{DIR}/${{f}}`, join(sorties, `${{nom}}.schema-${{n}}.sortie`), {{ arret: true, verbeux: false }});\n"
               "    console.log(`    l’imitation ${nom} : ${f}, code ${r.code}`);")
        p.write_text(s)
        # Les PARITÉS fabriquent leur propre base, par leur générateur : la même imitation, sans les données.
        for gen in ('remise', 'instantane', 'validation'):
            p = c / 'scripts' / f'generer-cas-{gen}.mjs'
            l = "  psql(['-d', BASE, '-q', '-f', join(RACINE, 'supabase', 'schema.sql')]);\n"
            p.write_text(un(p.read_text(), l * 2, ''.join(f"  psql(['-d', BASE, '-q', '-f', '{DIR}/{f}']);\n" for f in pas if f != 'donnees.sql')))
        print(nom, ':', git('log', '--oneline', '-1', ou=c).strip()[:60], '; le modèle :', ', '.join(pas))


def jouer(nom, *essais):
    sorties = DIR / f'sorties-{nom}'
    shutil.rmtree(sorties, ignore_errors=True)
    sorties.mkdir()
    with open(DIR / f'{nom}.log', 'w') as f:
        r = subprocess.run(['node', 'scripts/jouer-essais-sql.mjs', *essais, '--sorties', str(sorties)], cwd=DIR / nom, stdout=f, stderr=subprocess.STDOUT)
    print((DIR / f'{nom}.log').read_text())
    print(f'{nom} : code {r.returncode}')


def comparer(a, b):
    """Le verdict de chaque entrée, sa raison comprise, dans les deux journaux."""
    def verdicts(nom):
        v, cle = {}, None
        for l in (DIR / f'{nom}.log').read_text().split('\n'):
            m = re.match(r'  ([✔✘]) ((?:essais|parite|validation|refaire|reponse|concurrence|plafond|requete|sans|avec)[a-z0-9-]*)', l)
            cle = m.group(2) if m else cle if l.startswith('        ') else None
            if m:
                v[cle] = [m.group(1)]
            elif cle:
                v[cle].append(l.strip())
        return v
    x, y = verdicts(a), verdicts(b)
    for k in sorted(x.keys() | y.keys()):
        if x.get(k) != y.get(k):
            print('DIFFÈRE', k, '\n   ', a, x.get(k), '\n   ', b, y.get(k))
    print(f'{len(x)} entrées et {len(y)} ; rouges dans {a} :', [k for k in x if x[k][0] == '✘'], '; verdicts et raisons', 'IDENTIQUES' if x == y else 'DIFFÉRENTS')


if __name__ == '__main__':
    if sys.argv[1] == 'effacer':
        shutil.rmtree(DIR, ignore_errors=True)
    else:
        {'preparer': preparer, 'jouer': jouer, 'comparer': comparer}[sys.argv[1]](*sys.argv[2:])
