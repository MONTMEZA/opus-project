#!/usr/bin/env python3
"""LA MIGRATION B DE 2c-5b — construite depuis `supabase/schema.sql`, jamais recopiée.

    python3 docs/travail-2c-5/migration-2c-5b/construire.py            écrit les deux fichiers
    python3 docs/travail-2c-5/migration-2c-5b/construire.py --verifier  les compare, n'écrit rien

Il PREND chaque morceau dans `schema.sql`, par des bornes de TEXTE vérifiées
uniques (jamais par un numéro de ligne), et écrit à côté de lui :

    migration-envoyee.sql   le texte tel qu'il s'exécutera ;
    migration-gardee.sql    UN bloc `do` qui compare md5(texte) à la valeur
                            attendue, et n'exécute RIEN si elle diffère.

LES 24 ORDRES de `construction-2c-5b/relecture-base.md` (§5), dans leur ordre.
CE QU'IL CHANGE AU TEXTE DU SCHÉMA, ET SEULEMENT CELA
  1. les commentaires SQL sont retirés HORS des corps de fonction et des
     chaînes ; un corps (entre `$$`) reste octet pour octet, sinon son md5 ne
     serait plus celui d'une base neuve ;
  2. la paire « alter table … drop constraint if exists X » / « … add
     constraint X … » devient un `add` SOUS CONDITION dans un bloc `do` ;
  3. le `grant insert (… trente-neuf colonnes …)` de 49.7 devient
     `grant insert (remplace_id)`, SA SEULE DIFFÉRENCE avec celui d'avant —
     calculée ici, et refusée si elle n'est plus celle-là.
CE QU'IL AJOUTE : `set local lock_timeout = '5s';` en tête, et la garde d'un
index homonyme (la leçon CON-4 de 2c-3b-1 : « if not exists » l'accepterait
sans un mot).

CE QU'IL REFUSE (code 1) : une borne absente ou en double ; un schema.sql qui
n'est pas celui du dernier commit ; un ordre que 2c-5b ajoute, retire ou
déplace dans le schéma et que la migration ne porte pas (ou l'inverse) ; une
fonction changée qui n'est pas une des quatre attendues ; les mots drop, delete
ou truncate où que ce soit ; une barre oblique inverse ; un caractère
invisible ; une écriture dans une table ; une colonne qui aurait un défaut ;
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
AVANT = '42323ad'            # le dernier schema.sql que la vraie base a reçu (migration A, le 28/12/2026)
NOM = 'lot_2c_5b_nouvelle_version'
ETIQUETTE_BLOC = '$garde_2c5b$'
ETIQUETTE_TEXTE = '$texte_2c5b$'
BARRE = chr(92)
ORDRES_ATTENDUS = 24

CHANGEES = {'mes_devis_en_liste', 'rangement_du_devis'}
NEUVES = {'refaire_devis', 'tient_la_version_du_devis'}
# Celles dont le silence serait le plus grave : nommées, pour que le compte rendu les nomme.
INTACTES = ['instantane_du_devis', 'apercu_du_devis', 'tient_le_devis', 'fige_le_devis', 'valider_devis',
            'motifs_refus_remise', 'mes_donnees', 'zone_de', 'rangement_de', 'fin_de_validite',
            'borne_de_l_accord', 'tient_la_suite_du_devis', 'ranger_le_document', 'preparer_suppression_compte']

INDEX = 'idx_devis_remplace'
# `pg_get_indexdef` de l'index voulu : ce que la garde tolère, et rien d'autre.
DEF_INDEX = f'CREATE UNIQUE INDEX {INDEX} ON public.devis USING btree (remplace_id) WHERE (remplace_id IS NOT NULL)'
GARDE_INDEX = f"""do $index_2c5b$
declare
  v_def text;
begin
  if to_regclass('public.{INDEX}') is null then
    return;
  end if;
  select pg_get_indexdef(i.indexrelid) into v_def
    from pg_index i where i.indexrelid = to_regclass('public.{INDEX}') and i.indisvalid;
  if v_def is distinct from '{DEF_INDEX}' then
    raise exception 'Migration 2c-5b REFUSÉE : autre chose porte déjà le nom {INDEX}. Rien n’a été appliqué.';
  end if;
end
$index_2c5b$;"""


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
DEBUT_GRANT = 'grant insert (id, pro_id, source, client_id, quote_request_id, sos_request_id, objet,'
FIN_GRANT = '              remplace_id, generation)\n  on public.devis to authenticated;'


def morceaux(s):
    """(nom, combien d'ordres, texte pris), dans l'ordre de la relecture (§5)."""
    return [
        ('49.4 nonies, les trois colonnes et leurs commentaires', 6, entre(
            s, 'alter table public.devis add column if not exists remplace_id     uuid;\n',
            '--  49.5 Les contraintes — quarante-six ici', 'les colonnes', False).rsplit('\n-- ---', 1)[0] + '\n'),
        ('49.5, la contrainte', 2, entre(
            s, 'alter table public.devis drop constraint if exists devis_remplace_check;\n',
            '          and remplace_id <> id));', 'la contrainte')),
        ('49.8, l’index', 1, seul(
            s, f'create unique index if not exists {INDEX} on public.devis (remplace_id) where remplace_id is not null;',
            'l’index')),
        ('49.7, le droit d’insertion', 1, entre(s, DEBUT_GRANT, FIN_GRANT, 'le droit d’insertion')),
        ('57.5, la fonction', 1, entre(
            s, 'create or replace function public.rangement_du_devis(p_devis uuid)\n',
            'revoke all on function public.rangement_du_devis(uuid) from public, anon;', 'rangement_du_devis', False)),
        ('57.5, son commentaire', 1, entre(
            s, 'comment on function public.rangement_du_devis(uuid) is\n',
            '--  57.6 « Mes devis » EN CASES', 'le commentaire de rangement_du_devis', False).rsplit('\n-- ---', 1)[0] + '\n'),
        ('57.6, la fonction', 1, entre(
            s, 'create or replace function public.mes_devis_en_liste(p_limite integer default 201)\n',
            'revoke all on function public.mes_devis_en_liste(integer) from public, anon;', 'mes_devis_en_liste', False)),
        ('57.6, son commentaire', 1, entre(
            s, 'comment on function public.mes_devis_en_liste(integer) is\n',
            '--  58. « FAIRE UNE NOUVELLE VERSION » D\'UN DEVIS VALIDÉ', 'le commentaire de mes_devis_en_liste', False).rsplit('\n-- ===', 1)[0] + '\n'),
        ('58, la section entière', 7, entre(
            s, '--  58. « FAIRE UNE NOUVELLE VERSION » D\'UN DEVIS VALIDÉ',
            "--  42. L'EXPORT RGPD — et pourquoi il est le DERNIER\n", 'la section 58', False)),
        ('43, le balayage des portes', 1, entre(s, 'do $portes$\n', '$portes$;', 'le balayage des portes')),
        ('43, sa fin', 1, seul(
            s, 'revoke all on function public.recalcule_chantier(uuid) from public, anon, authenticated;', 'la fin de la section 43')),
    ]


RE_RETIRE = re.compile(r'^alter table (public\.\w+) drop constraint if exists (\w+);$')
RE_POSE = re.compile(r'^alter table (public\.\w+) add constraint (\w+)\s+(check .*);$', re.S)
RE_COLONNE = re.compile(r'^alter table public\.devis add column if not exists (\w+)\s+(uuid|text|date);$')
RE_GRANT = re.compile(r'^grant insert \(([\w\s,]+)\)\s+on public\.devis to authenticated;$')
RE_FONCTION = re.compile(r'^create or replace function public\.(\w+)\(')


def contrainte_sous_condition(retire, pose):
    r, p = RE_RETIRE.match(retire), RE_POSE.match(pose)
    if not r or not p or p.groups()[:2] != r.groups():
        refuse('la contrainte n’est plus une paire « retirer, puis poser » de la même contrainte')
    table, nom = r.groups()
    if "'" in pose:
        refuse(f'{nom} : une chaîne dans la contrainte, l’indentation pourrait la changer')
    tag = f'$pose_{nom}$'
    return (f'do {tag}\nbegin\n  if not exists (\n    select 1 from pg_constraint\n'
            f"     where conname = '{nom}' and conrelid = '{table}'::regclass\n  ) then\n"
            + '    ' + pose.replace('\n', '\n    ') + f'\n  end if;\nend\n{tag};')


def colonnes_du_grant(ordre):
    m = RE_GRANT.match(ordre)
    if not m:
        refuse(f'le droit d’insertion n’a plus la forme attendue : {ordre[:80]!r}')
    return [c.strip() for c in m.group(1).split(',')]


def multi(ordres):
    d = {}
    for o in ordres:
        d[o] = d.get(o, 0) + 1
    return d


def fonctions(ordres):
    """{nom: [l'ordre de chaque définition]} — un corps y est octet pour octet."""
    d = {}
    for o in ordres:
        m = RE_FONCTION.match(o)
        if m:
            d.setdefault(m.group(1), []).append(o)
    return d


def git(*a):
    return subprocess.run(['git', '-C', str(RACINE), *a], check=True, capture_output=True).stdout


def construire():
    octets = SCHEMA.read_bytes()
    if octets != git('show', 'HEAD:supabase/schema.sql'):
        refuse('supabase/schema.sql n’est pas celui du dernier commit : on ne construit pas sur un brouillon')
    schema, avant = octets.decode('utf-8'), git('show', f'{AVANT}:supabase/schema.sql').decode('utf-8')

    m, compte = {}, []
    for nom, attendu, texte in morceaux(schema):
        o = decouper(texte)
        if len(o) != attendu:
            refuse(f'{nom} : {len(o)} ordre(s), attendu {attendu}')
        compte.append((nom, len(o)))
        m[nom] = o
    pris = [o for l in m.values() for o in l]

    # ---- LA COMPARAISON DES DEUX SCHÉMAS, ordre par ordre.
    l_neuf, l_vieux = decouper(schema), decouper(avant)
    neufs, vieux = multi(l_neuf), multi(l_vieux)
    ajoutes = [o for o in neufs if neufs[o] > vieux.get(o, 0)]
    retires = [o for o in vieux if vieux[o] > neufs.get(o, 0)]
    if any(neufs[o] - vieux.get(o, 0) != 1 for o in ajoutes) or any(vieux[o] - neufs.get(o, 0) != 1 for o in retires):
        refuse('un ordre est ajouté ou retiré plus d’une fois')
    if [o for o in l_neuf if o not in ajoutes] != [o for o in l_vieux if o not in retires]:
        refuse('un ordre commun aux deux schémas a changé de PLACE : la migration ne le dirait pas')
    for o in ajoutes:
        if o not in pris:
            refuse(f'2c-5b ajoute au schéma un ordre que la migration ne porte pas : {o[:120]!r}')
    rejoues = [o for o in pris if o not in ajoutes]
    if rejoues != m['43, le balayage des portes'] + m['43, sa fin']:
        refuse(f'des ordres INCHANGÉS du schéma sont pris en trop : {[o[:80] for o in rejoues]}')
    if len(set(pris)) != len(pris):
        refuse('un ordre est pris deux fois')

    # ---- CE QUI A CHANGÉ PARMI LES FONCTIONS, et ce qui n'a pas bougé d'un octet.
    fn, fv = fonctions(l_neuf), fonctions(l_vieux)
    if {f for f in fn if f in fv and fn[f] != fv[f]} != CHANGEES or set(fn) - set(fv) != NEUVES or set(fv) - set(fn):
        refuse('les fonctions changées ou neuves du schéma ne sont pas les quatre attendues')
    for f in INTACTES:
        if f not in fn or fn[f] != fv[f]:
            refuse(f'{f} devait rester identique octet pour octet')
    attendus_retires = {
        'create or replace function public.rangement_du_devis(', 'create or replace function public.mes_devis_en_liste(',
        'comment on function public.rangement_du_devis(', 'comment on function public.mes_devis_en_liste(', DEBUT_GRANT}
    if len(retires) != len(attendus_retires) or any(not any(o.startswith(d) for d in attendus_retires) for o in retires):
        refuse(f'2c-5b retire au schéma autre chose que les cinq anciennes versions attendues : {[o[:80] for o in retires]}')

    # ---- LES TROIS FORMES CHANGÉES.
    for o in m['49.4 nonies, les trois colonnes et leurs commentaires'][:3]:
        if not RE_COLONNE.match(o):
            refuse(f'une colonne n’est plus « vide permis, sans défaut » : {o!r}')
    contrainte = contrainte_sous_condition(*m['49.5, la contrainte'])
    neuf = colonnes_du_grant(m['49.7, le droit d’insertion'][0])
    vieux_g = colonnes_du_grant(next(o for o in retires if o.startswith(DEBUT_GRANT)))
    if [c for c in neuf if c not in vieux_g] != ['remplace_id'] or [c for c in neuf if c != 'remplace_id'] != vieux_g:
        refuse('le droit d’insertion ne diffère plus de la seule colonne remplace_id')
    grant = 'grant insert (remplace_id) on public.devis to authenticated;'

    ordres = (["set local lock_timeout = '5s';"]
              + m['49.4 nonies, les trois colonnes et leurs commentaires'] + [contrainte, GARDE_INDEX]
              + m['49.8, l’index'] + [grant]
              + m['57.5, la fonction'] + m['57.5, son commentaire'] + m['57.6, la fonction'] + m['57.6, son commentaire']
              + m['58, la section entière'] + rejoues)
    if len(ordres) != ORDRES_ATTENDUS:
        refuse(f'{len(ordres)} ordres, attendus {ORDRES_ATTENDUS}')
    texte = '\n\n'.join(ordres) + '\n'

    # ---- LES GARDES du texte.
    for mot in ('drop', 'delete', 'truncate'):
        if re.search(rf'\b{mot}\b', texte, re.I):
            k = next(i for i, l in enumerate(texte.split('\n'), 1) if re.search(rf'\b{mot}\b', l, re.I))
            refuse(f'le mot « {mot} » est dans le texte (ligne {k}) : le connecteur lit le texte')
    if BARRE in texte:
        refuse(f'{texte.count(BARRE)} barre(s) oblique(s) inverse(s) : la règle du transport (CLAUDE.md, lot 1) s’applique')
    for o in ordres:
        if re.match(r'(?i)(update|insert|copy|merge|with|select|call)\b', o):
            refuse(f'un ordre qui lit ou écrit des lignes : {o[:120]!r}')
    invisibles = sorted({f'U+{ord(c):04X}' for c in texte if (ord(c) < 32 and c != '\n') or 0x7f <= ord(c) <= 0xa0
                         or 0x2000 <= ord(c) <= 0x200f or 0x2028 <= ord(c) <= 0x202f or 0x2060 <= ord(c) <= 0x206f
                         or 0x300 <= ord(c) <= 0x36f or c == '\ufeff'})
    if invisibles:
        refuse(f'des caractères invisibles ou décomposés dans le texte : {invisibles}')
    for tag in (ETIQUETTE_BLOC, ETIQUETTE_TEXTE):
        if tag.strip('$') in texte:
            refuse(f'l’étiquette {tag} apparaît dans le texte')
    if decouper(texte) != ordres:
        refuse('le texte redécoupé ne rend plus les mêmes ordres')

    md5 = hashlib.md5(texte.encode('utf-8')).hexdigest()
    gardee = garder(texte, md5)
    return texte, gardee, {
        'compte': compte, 'ajoutes': ajoutes, 'retires': retires, 'rejoues': rejoues, 'ordres': ordres, 'md5': md5,
        'n_avant': len(l_vieux), 'n_neuf': len(l_neuf), 'fonctions': (len(fv), len(fn)),
    }


def garder(texte, md5):
    return (
        f'do {ETIQUETTE_BLOC}\n'
        'declare\n'
        f'  v_texte text := {ETIQUETTE_TEXTE}{texte}{ETIQUETTE_TEXTE};\n'
        'begin\n'
        f"  if md5(v_texte) <> '{md5}' then\n"
        "    raise exception 'Migration 2c-5b REFUSÉE : le texte reçu n’est pas celui qui a été simulé "
        "(md5 %). Rien n’a été appliqué.', md5(v_texte);\n"
        '  end if;\n'
        '  execute v_texte;\n'
        'end\n'
        f'{ETIQUETTE_BLOC};\n')


def tete(o, n=112):
    return ' '.join(o.split())[:n]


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
    print(f'schema.sql : {infos["n_avant"]} ordres en {AVANT}, {infos["n_neuf"]} aujourd’hui ; '
          f'{len(infos["ajoutes"])} ajoutés, {len(infos["retires"])} retirés, aucun déplacé')
    for o in infos['retires']:
        print(f'    retiré (l’ancienne version) : {tete(o)}')
    print(f'fonctions : {infos["fonctions"][0]} → {infos["fonctions"][1]} ; changées {sorted(CHANGEES)}, neuves {sorted(NEUVES)} ;'
          f' toutes les autres identiques octet pour octet, dont {", ".join(INTACTES)}')
    print(f'les {len(infos["ordres"])} ordres de la migration :')
    for k, o in enumerate(infos['ordres'], 1):
        print(f'  {k:2} {tete(o)}')
    for nom, t in sorties.items():
        b = t.encode('utf-8')
        print(f'{nom} : {len(b)} octets, {t.count(chr(10))} lignes, md5 {hashlib.md5(b).hexdigest()}')
    print(f'md5 du texte, attendu par la garde : {infos["md5"]}')


if __name__ == '__main__':
    main()
