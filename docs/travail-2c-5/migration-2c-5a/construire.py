#!/usr/bin/env python3
"""LA MIGRATION A DE 2c-5a — construite depuis `supabase/schema.sql`, jamais recopiée.

    python3 docs/travail-2c-5/migration-2c-5a/construire.py            écrit les deux fichiers
    python3 docs/travail-2c-5/migration-2c-5a/construire.py --verifier  les compare, n'écrit rien

Il PREND chaque morceau dans `schema.sql`, par des bornes de TEXTE vérifiées
uniques (jamais par un numéro de ligne), et écrit à côté de lui :

    migration-envoyee.sql   le texte tel qu'il s'exécutera ;
    migration-gardee.sql    UN bloc `do` qui compare md5(texte) à la valeur
                            attendue, et n'exécute RIEN si elle diffère.

CE QU'IL CHANGE, ET SEULEMENT CELA
  1. les commentaires SQL sont retirés HORS des corps de fonction et des
     chaînes ; un corps (entre `$$`) reste octet pour octet, sinon son md5 ne
     serait plus celui d'une base neuve ;
  2. chaque paire « alter table … drop constraint if exists X » / « … add
     constraint X … » devient un `add` SOUS CONDITION dans un bloc `do`
     (cahier 2c-5 v2, §4.12) ;
  3. `set local lock_timeout = '5s';` en tête.

CE QU'IL REFUSE (code 1) : une borne absente ou en double ; un ordre que
2c-5a ajoute au schéma et que la migration ne porte pas (ou l'inverse) ; une
ligne qui commence par drop, delete ou truncate, même dans un corps, même
derrière « -- » ; une barre oblique inverse ; un ordre sur une table d'avant ;
une étiquette de chaîne déjà présente dans le texte.
"""
import hashlib
import re
import subprocess
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
RACINE = ICI.parents[2]
SCHEMA = RACINE / 'supabase' / 'schema.sql'
AVANT = '9f5122d'            # le dernier schema.sql que la vraie base a reçu
NOM = 'lot_2c_5a_reponse_du_client'
ETIQUETTE_BLOC = '$garde_2c5a$'
ETIQUETTE_TEXTE = '$texte_2c5a$'
BARRE = chr(92)


def refuse(quoi):
    print(f'✘ {quoi}', file=sys.stderr)
    sys.exit(1)


# ---------------------------------------------------------------- le découpage
def decouper(sql):
    """Les ordres d'un texte SQL, commentaires retirés hors des chaînes et des
    corps. Rend [ordre…], chacun terminé par son point-virgule."""
    ordres, cour, i, n = [], [], 0, len(sql)
    while i < n:
        c = sql[i]
        if sql.startswith('--', i):
            j = sql.find('\n', i)
            i = n if j < 0 else j                       # le retour à la ligne reste
            continue
        if sql.startswith('/*', i):                     # imbriqués, comme PostgreSQL
            prof, i = 1, i + 2
            while prof:
                if i >= n:
                    refuse('un commentaire /* … */ ne se ferme pas')
                if sql.startswith('/*', i):
                    prof, i = prof + 1, i + 2
                elif sql.startswith('*/', i):
                    prof, i = prof - 1, i + 2
                else:
                    i += 1
            continue
        if c in "'\"":
            if c == "'" and re.search(r"(?i)(?<![a-z0-9_])e$", ''.join(cour[-2:])):
                refuse("une chaîne E'…' : ce découpeur ne les lit pas")
            j = i + 1
            while True:
                j = sql.find(c, j)
                if j < 0:
                    refuse(f'une chaîne {c} ne se ferme pas')
                if sql.startswith(c * 2, j):
                    j += 2
                    continue
                break
            cour.append(sql[i:j + 1])
            i = j + 1
            continue
        m = re.match(r'\$[A-Za-z_\u0080-\uffff]?[A-Za-z0-9_\u0080-\uffff]*\$', sql[i:i + 80]) if c == '$' else None
        if m:
            tag = m.group(0)
            j = sql.find(tag, i + len(tag))
            if j < 0:
                refuse(f'un corps {tag} ne se ferme pas')
            cour.append(sql[i:j + len(tag)])
            i = j + len(tag)
            continue
        cour.append(c)
        i += 1
        if c == ';':
            ordres.append(propre(cour))
            cour = []
    if propre(cour):
        refuse(f'un ordre sans point-virgule à la fin : {propre(cour)[:80]!r}')
    return ordres


def propre(morceaux):
    """Un ordre sans blancs autour, sans blancs en fin de ligne ni ligne vide
    HORS des chaînes et des corps (eux sont des morceaux à part, intacts)."""
    texte, sortie = '', []
    for m in morceaux:
        if len(m) == 1:
            texte += m
        else:
            sortie.append(('t', texte))
            sortie.append(('c', m))
            texte = ''
    sortie.append(('t', texte))
    for k, (genre, t) in enumerate(sortie):
        if genre == 't':
            sortie[k] = (genre, re.sub(r'\n(?:[ \t]*\n)+', '\n', re.sub(r'[ \t]+\n', '\n', t)))
    return ''.join(t for _, t in sortie).strip()


def une_fois(texte, borne, quoi):
    vu = texte.count(borne)
    if vu != 1:
        refuse(f'la borne « {borne} » ({quoi}) est là {vu} fois, attendue UNE fois')
    return texte.index(borne)


def entre(texte, debut, fin, quoi, fin_comprise=True):
    a = une_fois(texte, debut, quoi)
    b = une_fois(texte, fin, quoi)
    if b <= a:
        refuse(f'{quoi} : la fin vient avant le début')
    if a and texte[a - 1] != '\n':
        refuse(f'{quoi} : la borne de début n’est pas en tête de ligne')
    return texte[a:b + len(fin)] if fin_comprise else texte[a:b]


def seul(texte, ordre, quoi):
    a = une_fois(texte, ordre, quoi)
    if texte[a - 1] != '\n':
        refuse(f'{quoi} : l’ordre n’est pas en tête de ligne')
    return ordre


# ---------------------------------------------------------------- les morceaux
def morceaux(schema):
    return [
        ('57', entre(schema, '--  57. LA RÉPONSE DU CLIENT À UN DEVIS VALIDÉ, LA FIN DE VALIDITÉ, ET\n',
                     "--  42. L'EXPORT RGPD — et pourquoi il est le DERNIER\n", 'la section 57', False)),
        ('42', entre(schema, 'create or replace function public.mes_donnees()\n',
                     'grant execute on function public.mes_donnees() to authenticated;', 'l’export et ses droits')),
        ('42 bis', entre(schema, 'do $droits$\n', '$droits$;', 'le balayage des droits de table')),
        ('43', entre(schema, 'do $portes$\n', '$portes$;', 'le balayage des portes')),
        ('43 fin', seul(schema, 'revoke all on function public.recalcule_chantier(uuid) from public, anon, authenticated;',
                        'la fin de la section 43')),
    ]


RE_RETIRE = re.compile(r'^alter table (public\.\w+) drop constraint if exists (\w+);$')
RE_POSE = re.compile(r'^alter table (public\.\w+) add constraint (\w+)\s+(check .*);$', re.S)


def sous_condition(ordres):
    """Les paires drop + add d'une contrainte → un add sous condition."""
    sortie, i, faites = [], 0, []
    while i < len(ordres):
        r = RE_RETIRE.match(ordres[i])
        if not r:
            sortie.append(ordres[i])
            i += 1
            continue
        p = RE_POSE.match(ordres[i + 1]) if i + 1 < len(ordres) else None
        if not p or p.groups()[:2] != r.groups():
            refuse(f'« {ordres[i]} » n’est pas suivi de l’ajout de la même contrainte')
        table, nom = r.groups()
        if any('\n' in c for c in re.findall(r"'(?:[^']|'')*'", ordres[i + 1])):
            refuse(f'{nom} : une chaîne sur deux lignes, l’indentation la changerait')
        pose = ordres[i + 1].replace('\n', '\n    ')
        tag = f'$pose_{nom}$'
        sortie.append(
            f'do {tag}\nbegin\n  if not exists (\n    select 1 from pg_constraint\n'
            f"     where conname = '{nom}' and conrelid = '{table}'::regclass\n  ) then\n"
            f'    {pose}\n  end if;\nend\n{tag};')
        faites.append(nom)
        i += 2
    return sortie, faites


def multi(ordres):
    d = {}
    for o in ordres:
        d[o] = d.get(o, 0) + 1
    return d


def construire():
    schema = SCHEMA.read_text(encoding='utf-8')
    avant = subprocess.run(['git', '-C', str(RACINE), 'show', f'{AVANT}:supabase/schema.sql'],
                           check=True, capture_output=True).stdout.decode('utf-8')
    pris, compte = [], []
    for nom, texte in morceaux(schema):
        o = decouper(texte)
        compte.append((nom, len(o)))
        pris += o

    # LA COMPLÉTUDE : ce que 2c-5a ajoute au schéma est EXACTEMENT ce qu'on prend.
    neufs, vieux = multi(decouper(schema)), multi(decouper(avant))
    ajoutes = {o: k - vieux.get(o, 0) for o, k in neufs.items() if k > vieux.get(o, 0)}
    retires = {o: k - neufs.get(o, 0) for o, k in vieux.items() if k > neufs.get(o, 0)}
    p = multi(pris)
    for o in ajoutes:
        if o not in p:
            refuse(f'2c-5a ajoute au schéma un ordre que la migration ne porte pas : {o[:120]!r}')
    rejoues = [o for o in p if o not in ajoutes]
    for o in p:
        if o not in neufs:
            refuse(f'un ordre pris n’est pas un ordre de schema.sql : {o[:120]!r}')

    finals, contraintes = sous_condition(pris)
    ordres = ["set local lock_timeout = '5s';"] + finals
    texte = '\n\n'.join(ordres) + '\n'

    # LES GARDES du texte.
    for k, l in enumerate(texte.split('\n'), 1):
        if re.match(r'\s*(?:--|/\*|\*)?\s*(?:drop|delete|truncate)\b', l, re.I):
            refuse(f'la ligne {k} commence par un ordre que le connecteur refuse : {l.strip()[:80]!r}')
    if BARRE in texte:
        refuse(f'{texte.count(BARRE)} barre(s) oblique(s) inverse(s) : la règle du transport (CLAUDE.md, lot 1) s’applique')
    if re.search(r'\bdrop\b', texte, re.I):
        refuse('le mot « drop » reste dans le texte')
    for o in finals:
        if re.match(r'(?i)(update|insert|alter table (?!public\.devis_suites\b))', o):
            refuse(f'un ordre écrit dans une table d’avant : {o[:120]!r}')
    invisibles = sorted({f'U+{ord(c):04X}' for c in texte if (ord(c) < 32 and c != '\n') or 0x7f <= ord(c) <= 0xa0
                         or 0x2000 <= ord(c) <= 0x200f or 0x2028 <= ord(c) <= 0x202f or c == '\ufeff'})
    if invisibles:
        refuse(f'des caractères invisibles dans le texte : {invisibles}')
    for tag in (ETIQUETTE_BLOC, ETIQUETTE_TEXTE):
        if tag in texte or tag.strip('$') in texte:
            refuse(f'l’étiquette {tag} apparaît dans le texte')

    md5 = hashlib.md5(texte.encode('utf-8')).hexdigest()
    gardee = garder(texte, md5)
    infos = {
        'compte': compte, 'contraintes': contraintes, 'ajoutes': sum(ajoutes.values()), 'retires': retires,
        'rejoues': rejoues, 'ordres': len(ordres), 'md5': md5,
    }
    return texte, gardee, infos


def garder(texte, md5):
    return (
        f'do {ETIQUETTE_BLOC}\n'
        'declare\n'
        f'  v_texte text := {ETIQUETTE_TEXTE}{texte}{ETIQUETTE_TEXTE};\n'
        'begin\n'
        f"  if md5(v_texte) <> '{md5}' then\n"
        "    raise exception 'Migration 2c-5a REFUSÉE : le texte reçu n’est pas celui qui a été simulé "
        "(md5 %). Rien n’a été appliqué.', md5(v_texte);\n"
        '  end if;\n'
        '  execute v_texte;\n'
        'end\n'
        f'{ETIQUETTE_BLOC};\n')


def main():
    texte, gardee, infos = construire()
    sorties = {'migration-envoyee.sql': texte, 'migration-gardee.sql': gardee}
    if '--verifier' in sys.argv:
        for nom, t in sorties.items():
            if not (ICI / nom).exists() or (ICI / nom).read_bytes() != t.encode('utf-8'):
                refuse(f'{nom} n’est pas ce que schema.sql donne aujourd’hui : relancez sans --verifier')
        print('✔ les deux fichiers sont exactement ce que schema.sql donne aujourd’hui')
    else:
        for nom, t in sorties.items():
            (ICI / nom).write_bytes(t.encode('utf-8'))
    print(f'ordres pris, par morceau : {infos["compte"]}')
    print(f'ordres que 2c-5a ajoute au schéma : {infos["ajoutes"]}, tous portés ; rejoués par convention : {len(infos["rejoues"])}')
    for o in infos['rejoues']:
        print(f'    rejoué : {o.splitlines()[0][:110]}')
    for o, k in infos['retires'].items():
        print(f'    retiré du schéma ({k}) : {o.splitlines()[0][:110]}')
    print(f'contraintes posées sous condition : {infos["contraintes"]}')
    print(f'ordres de la migration (lock_timeout compris) : {infos["ordres"]}')
    for nom, t in sorties.items():
        b = t.encode('utf-8')
        print(f'{nom} : {len(b)} octets, {t.count(chr(10))} lignes, md5 {hashlib.md5(b).hexdigest()}')
    print(f'md5 du texte, attendu par la garde : {infos["md5"]}')


if __name__ == '__main__':
    main()
