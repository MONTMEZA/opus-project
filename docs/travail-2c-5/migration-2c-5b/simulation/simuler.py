"""LA SIMULATION de la migration B sur une grappe privée (grappe.py), étape par étape.

    python3 grappe.py demarrer ; python3 simuler.py tout ; python3 grappe.py arreter

Chaque étape écrit ses verdicts ; une seule ligne « ✘ » et le code est 1.
"""
import json
import subprocess
import sys
import threading
import time
from pathlib import Path

import grappe as g

ENVOYEE = g.MIG / 'migration-envoyee.sql'
GARDEE = g.MIG / 'migration-gardee.sql'
DECOR_FIN = "\\set QUIET off\n\\echo ''\n\\echo '##### 0. LE DÉCOR ET LA DONNÉE #####'"
A, B, P = ('a5800000-0000-4000-8000-00000000000' + x for x in 'abe')
D = {k: 'd5800000-0000-4000-8000-0000000000' + v for k, v in dict(S1='a1', S2='a2', S3='a3', S4='a4', SB='ab', E1='e1', E2='e2').items()}
KO = []


def dit(ok, quoi, detail=''):
    print(f'  {"✔" if ok else "✘"} {quoi}{" — " + str(detail) if detail != "" else ""}', flush=True)
    if not ok:
        KO.append(quoi)
    return ok


def lignes(base):
    """{table: [n, md5(ctid, xmin, xmax, contenu), relfilenode]} de toutes les tables hors catalogue."""
    t = g.val(base, """select n.nspname || '.' || c.relname, (xpath('/row/v/text()', query_to_xml(format(
        'select count(*) || '' '' || coalesce(md5(string_agg(x.ctid::text || x.xmin || ''/'' || x.xmax || '' '' || md5((to_jsonb(x) - ''remplace_id'' - ''remplace_numero'' - ''remplace_jour'')::text), chr(10) order by x.ctid)), ''-'') as v from %s x',
        c.oid::regclass), false, true, '')))[1]::text || ' ' || pg_relation_filenode(c.oid)
      from pg_class c join pg_namespace n on n.oid = c.relnamespace where c.relkind = 'r' and n.nspname in ('public', 'auth', 'storage') order by 1""")
    return dict(l.split('\t') for l in t.split('\n'))


def comme(base, qui, sql, role='authenticated'):
    """Un ordre, sous l'identité d'un compte, dans sa propre transaction."""
    return g.psql(base, role='postgres', nu=True, args=('-q', '-c', f"begin; set local role {role}; set local request.jwt.claim.sub = '{qui}'; {sql}; commit;"))


def envoyer(base, fichier=GARDEE, txt=None):
    t0 = time.time()
    r = g.psql(base, role='postgres', fichier=fichier) if txt is None else \
        subprocess.run([str(g.BIN / 'psql'), '-X', '-U', 'postgres', '-d', base, '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose', '-f', '-'],
                       env=g.env(), input=txt, capture_output=True, text=True)
    return r, round((time.time() - t0) * 1000)


def charger_releves():
    sys.path.insert(0, str(g.MIG))
    import releves
    return releves


def mesures(base, role='supabase_read_only_user'):
    f = g.DIR / 'mesures.sql'
    f.write_text('with ' + charger_releves().MESURES + '\nselect m.n, m.valeur from m order by m.n;')
    r = g.psql(base, fichier=f, role=role, nu=True, args=('-P', 'null=NUL'))
    if r.returncode:
        raise SystemExit(r.stderr)
    return {k: None if v == 'NUL' else v for k, v in (l.split('\t') for l in r.stdout.rstrip('\n').split('\n'))}


def releve(base, moment, donnees, icu=False):
    """Le VRAI texte du relevé, avec les données de CETTE base pour attendu (celles de la vraie base n'y valent rien)."""
    R = charger_releves()
    cat = json.loads((g.MIG / 'attendus' / f'catalogue-{moment}.json').read_text())
    f = g.DIR / f'releve-{moment}-{base}.sql'
    f.write_text(R.rendre(moment, cat, donnees))
    r = g.psql(base, fichier=f, role='supabase_read_only_user', nu=True)
    if r.returncode:
        raise SystemExit(r.stderr)
    L = [l.split('\t') for l in r.stdout.rstrip('\n').split('\n')]
    return L[0][2] if L[0][0] == '0' else '?', [int(l[0]) for l in L if l[4] != 't' and l[0] != '0']


def donnees_de(base):
    return {k: v for k, v in mesures(base).items() if 60 <= int(k) < 70 or int(k) >= 80}


# ------------------------------------------------------------------ les étapes
def bases():
    print('\n1. LES BASES')
    g.construire('avant', g.AVANT)
    g.construire('neuve', 'HEAD')
    decor = (g.RACINE / 'supabase' / 'essais-section-58.sql').read_text()
    assert decor.count(DECOR_FIN) == 1
    f = g.DIR / 'decor.sql'
    f.write_text('\\set ON_ERROR_STOP 1\n' + decor.split(DECOR_FIN)[0])
    g.superu(True)
    g.creer('avant_donnees', 'avant')
    g.jouer('avant_donnees', fichier=f, quoi='le décor')
    g.jouer('avant_donnees', fichier=g.ICI / 'donnees.sql', quoi='les données')
    g.superu(False)
    print('   ', g.val('avant_donnees', """select format('%s comptes, %s devis dont %s validés (%s brouillons), %s lignes, %s blocs figés, %s documents rangés, %s réponses notées, %s objets du stockage, %s tables non vides',
      (select count(*) from auth.users), (select count(*) from devis), (select count(*) from devis where statut='remis'), (select count(*) from devis where statut='brouillon'),
      (select count(*) from devis_lignes), (select count(*) from devis_figes), (select count(*) from devis_figes where document_chemin is not null), (select count(*) from devis_suites),
      (select count(*) from storage.objects), (select count(*) from pg_class c where relkind='r' and relnamespace='public'::regnamespace and (xpath('/row/n/text()', query_to_xml('select count(*) n from public.'||quote_ident(relname), false,true,'')))[1]::text <> '0'))"""))
    dit(g.val('postgres', "select rolsuper from pg_roles where rolname = 'postgres'") == 'f', '`postgres` n’est pas superutilisateur pendant la migration, comme sur la vraie base')
    dit(g.val('avant', "select count(*) from pg_class where relnamespace='public'::regnamespace and relkind='r' and relowner::regrole::text <> 'postgres'") == '0', 'toutes les tables de public sont à `postgres`')


def reference():
    global DUMP
    DUMP = g.dump('neuve')
    return DUMP


def migration():
    print('\n2. LA FORME GARDÉE, deux fois')
    ref = reference()
    print(f'    base neuve au schéma de HEAD : pg_dump --schema-only, {ref.count(chr(10))} lignes, md5 {g.md5(ref)}')
    dit(g.dump('avant') != ref, 'AVANT la migration, le pg_dump diffère bien de la base neuve')
    for src, dst in (('avant', 'migree'), ('avant_donnees', 'migree_donnees')):
        g.creer(dst, src)
        av, dav = lignes(dst), donnees_de(dst)
        b, faux = releve(dst, 'avant', dav)
        dit(not faux, f'{dst} : le relevé d’AVANT, avant', b)
        for k in (1, 2):
            r, ms = envoyer(dst)
            dit(r.returncode == 0 and 'ERROR' not in r.stderr, f'{dst}, passage {k} : code {r.returncode}, 0 erreur', f'{ms} ms ; {r.stderr.count("NOTICE")} NOTICE « already exists, skipping »')
            ap = lignes(dst)
            dit(ap == av, f'{dst}, passage {k} : ctid, xmin, xmax, contenu et relfilenode des {len(av)} tables (public, auth, storage) inchangés', [t for t in av if av[t] != ap.get(t)] or '')
            d = g.dump(dst)
            dit(d == ref, f'{dst}, passage {k} : pg_dump --schema-only identique à la base neuve', f'md5 {g.md5(d)}')
        b, faux = releve(dst, 'apres', dav)
        dit(not faux, f'{dst} : le relevé d’APRÈS, après', f'{b} {faux or ""}')
        b, faux = releve(dst, 'avant', dav)
        dit(len(faux) > 10, f'{dst} : le relevé d’avant joué APRÈS rougit', f'{len(faux)} fausses : {faux}')
    b, faux = releve('avant_donnees', 'apres', donnees_de('avant_donnees'))
    dit(len(faux) > 10, 'le relevé d’après joué AVANT rougit', f'{len(faux)} fausses')
    g.creer('nue', 'avant_donnees')
    r = g.psql('nue', role='postgres', fichier=ENVOYEE, args=('-1',))
    dit(r.returncode == 0 and g.dump('nue') == ref, 'migration-envoyee.sql, en une transaction : le même catalogue')
    dit(g.val('migree_donnees', "select count(*) from pg_attribute where attrelid='public.devis'::regclass and atthasmissing") ==
        g.val('avant_donnees', "select count(*) from pg_attribute where attrelid='public.devis'::regclass and atthasmissing"), 'aucune valeur posée d’office (atthasmissing) par les trois colonnes')


def proche():
    print('\n3. UNE IMITATION PLUS PROCHE : la collation ICU en-US et les restes connus de la vraie base')
    ref = {}
    for base, commit in (('proche', g.AVANT), ('proche_neuve', 'HEAD')):
        g.construire(base, commit, icu=True)
        g.superu(True)
        for o in ("create function public.admin_basculer_metier(text, boolean, text) returns void language sql security definer set search_path = public as $$ select null::void $$",
                  'revoke all on function public.admin_basculer_metier(text, boolean, text) from public, anon, authenticated',
                  'alter table public.entreprise_registre add column gele boolean not null default false',
                  'create policy "lecture demandes visiteur" on public.demandes for select to anon using (false)'):
            g.jouer(base, o)
        g.superu(False)
    dit(g.val('proche', "select datlocprovider::text || ' ' || daticulocale from pg_database where datname = 'proche'") == 'i en-US', 'collation ICU en-US')
    d = donnees_de('proche')
    dit([d[k] for k in ('80', '81', '82', '83', '84', '85', '86', '87', '88')] == ['52', '142', '66', '87', '323', '125', '85', '599', '66'],
        'les neuf nombres (80 à 88) sont ceux de la vraie base')
    vraie = json.loads((g.MIG / 'attendus' / 'donnees-avant.json').read_text())
    dit(all(d[k] == vraie[k] for k in ('60', '61', '62', '64', '65', '66', '67', '92', '96', '98')), 'et dix lignes voisines aussi, au md5 près (60 à 62, 64 à 67, 92, 96, 98)',
        'diffèrent : ' + ', '.join(k for k in d if 60 <= int(k) < 105 and d[k] != vraie[k]))
    av = lignes('proche')
    for k in (1, 2):
        r, ms = envoyer('proche')
        dit(r.returncode == 0 and 'ERROR' not in r.stderr, f'passage {k} : 0 erreur', f'{ms} ms')
    dit(lignes('proche') == av, 'aucune ligne réécrite')
    dit(g.dump('proche') == g.dump('proche_neuve'), 'pg_dump --schema-only identique à une base neuve qui a les mêmes restes')
    b, faux = releve('proche', 'apres', d)
    dit(not faux, 'le relevé d’après', f'{b} {faux or ""}')


def sabotages():
    print('\n4. LA GARDE : des textes abîmés, refusés sans rien appliquer')
    ref, t = g.dump('avant_donnees'), GARDEE.read_text()
    import unicodedata
    cas = {
        'une espace de trop': t.replace('add column if not exists remplace_id ', 'add column if not exists  remplace_id ', 1),
        'une apostrophe typographique devenue droite, doublée': t.replace('l’ancien', "l''ancien", 1),
        'un `revoke` perdu (refaire_devis ouverte à anon)': t.replace('revoke all on function public.refaire_devis(uuid, uuid) from public, anon;\n\n', '', 1),
        'un nombre changé dans un corps (28 par case → 29)': t.replace('c.rang <= 28', 'c.rang <= 29', 1),
        'la dernière ligne perdue': t.replace('revoke all on function public.recalcule_chantier(uuid) from public, anon, authenticated;\n', '', 1),
        'des fins de ligne Windows': t.replace('\n', '\r\n'),
        'des accents décomposés (NFD)': unicodedata.normalize('NFD', t),
        'le md5 attendu faux': t.replace("<> '2e", "<> '2f", 1),
    }
    for nom, x in cas.items():
        assert x != t, nom
        g.creer('sab', 'avant_donnees')
        av = lignes('sab')
        r, _ = envoyer('sab', txt=x)
        dit(r.returncode != 0 and 'Migration 2c-5b REFUSÉE : le texte reçu' in unicodedata.normalize('NFC', r.stderr) and g.dump('sab') == ref and lignes('sab') == av, nom,
            'refusé, catalogue et lignes inchangés')
    print('   Un homonyme déjà là : tout est refusé, rien n’est posé')
    for nom, o in (('un index du même nom, pas unique', 'create index idx_devis_remplace on public.devis (client_id)'),
                   ('une table du même nom', 'create table public.idx_devis_remplace (x integer)'),
                   ('une colonne remplace_id d’un autre type', 'alter table public.devis add column remplace_id text')):
        g.creer('sab', 'avant_donnees')
        g.jouer('sab', o, role='postgres')
        d0 = g.dump('sab')
        r, _ = envoyer('sab')
        dit(r.returncode != 0 and g.dump('sab') == d0, nom, [l for l in r.stderr.split('\n') if 'ERROR' in l][0][-130:])


def contre_epreuves():
    print('\n5. LES CONTRE-ÉPREUVES : une construction fautive au md5 RECALCULÉ passe la garde — et le relevé d’après la voit')
    sys.path.insert(0, str(g.MIG))
    import construire as c
    t = ENVOYEE.read_text()
    cas = {
        'un `default` sur une colonne': (t.replace('remplace_jour   date;', "remplace_jour   date default '2027-01-01';", 1), 'contrainte'),
        'le `revoke` de refaire_devis oublié (anon l’appelle)': (t.replace('revoke all on function public.refaire_devis(uuid, uuid) from public, anon;\n\n', '', 1), {33, 75}),
        'remplace_numero ouvert à l’écriture': (t.replace('grant insert (remplace_id) on', 'grant insert (remplace_id, remplace_numero) on', 1), {12, 13}),
        'le lien ouvert à la modification': (t.replace('grant insert (remplace_id) on', 'grant insert (remplace_id), update (remplace_id) on', 1), {12, 13}),
        'l’index pas unique': (t.replace('create unique index if not exists idx_devis_remplace', 'create index if not exists idx_devis_remplace', 1), {16}),
        'le balayage des portes oublié': (t.split('do $portes$')[0], {32, 70}),
        'le commentaire de la liste oublié (les 22 ordres du plan)': (t.replace(t[t.index('comment on function public.mes_devis_en_liste'):t.index('create or replace function public.tient_la_version')], '', 1), {31}),
        'un `null` laissé dans la case de la liste (BASE-R2)': (t.replace("x.jour, x.v_statut = 'remis') as zone", 'x.jour, null) as zone', 1), {31}),
        'la seconde garde retirée du déclencheur': (t.replace("if old.statut = 'brouillon' and new.statut = 'remis'", "if false and old.statut = 'brouillon' and new.statut = 'remis'", 1), {32}),
        'le déclencheur retardé (after)': (t.replace('before insert or update on public.devis', 'after insert or update on public.devis', 1), {17}),
        'une ligne de devis réécrite en passant': (t + "\nupdate public.devis_lignes set designation = designation where id = 'f5800000-0000-4000-8000-000000000051';\n", 'figee'),
        'un brouillon réécrit en passant': (t + f"\nupdate public.devis set objet = objet, generation = generation + 1 where id = '{D['S4']}';\n", {111, 213}),
        'une fiche client réécrite en passant (hors des neuf tables suivies)': (t + '\nupdate public.clients set nom = nom;\n', {207}),
        'une table ajoutée au temps réel': (t + '\nalter publication supabase_realtime add table public.devis;\n', {102}),
        'une valeur par défaut changée (p_limite 201 → 301)': (t.replace('p_limite integer default 201', 'p_limite integer default 301', 1), {31}),
        'refaire_devis en `security definer`': (t.replace("returns jsonb\nlanguage plpgsql\nvolatile\nsecurity invoker", "returns jsonb\nlanguage plpgsql\nvolatile\nsecurity definer", 1), {33, 88, 92}),
    }
    for nom, (x, attendu) in cas.items():
        assert x != t, nom
        g.creer('sab', 'avant_donnees')
        dav = donnees_de('sab')
        r, _ = envoyer('sab', txt=c.garder(x, g.md5(x)))
        if r.returncode:
            dit(attendu in ('contrainte', 'figee'), nom, 'refusé par la base elle-même : ' + [l for l in r.stderr.split('\n') if 'ERROR' in l][0][-150:])
            continue
        b, faux = releve('sab', 'apres', dav)
        dit(isinstance(attendu, set) and attendu <= set(faux), nom, f'appliqué ; lignes fausses {faux}')


def sessions():
    print('\n6. LES SESSIONS (SR-1) : ce que voient les lignes 1 à 5')
    g.val('postgres', "do $$ begin if not exists (select 1 from pg_roles where rolname = 'sans_stats') then create role sans_stats login; end if; end $$")
    p = subprocess.Popen([str(g.BIN / 'psql'), '-X', '-U', 'postgres', '-d', 'avant_donnees', '-c', 'begin; select count(*) from public.devis; select pg_sleep(6); commit;'.replace('; ', ';')], env=g.env(), stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    time.sleep(1)
    m = mesures('avant_donnees')
    dit(m['1'] == 'true' and m['2'] == '1' and m['3'] == '1' and m['4'] == '0' and int(m['5']) >= 1, 'une autre session lit `devis` : vue par les lignes 2, 3 et 5', {k: m[k] for k in '12345'})
    g.val('avant_donnees', 'grant usage on schema storage to sans_stats')
    q = 'with ' + charger_releves().MESURES.split("\n  union all select v.* from d, lateral")[0] + ')\nselect m.n, m.valeur from m order by 1;'
    f = g.DIR / 'sessions.sql'
    f.write_text(q)
    r = g.psql('avant_donnees', fichier=f, role='sans_stats', nu=True)
    L = dict(l.split('\t') for l in r.stdout.rstrip('\n').split('\n')) if r.returncode == 0 else {'err': r.stderr}
    dit(L.get('1') == 'false' and int(L.get('4', 0)) >= 1, 'le même, lu par un rôle qui ne voit pas les autres : la ligne 4 les COMPTE (elle rendait 0 en 2c-5a), la ligne 1 dit `false`', L)
    g.val('avant_donnees', 'revoke usage on schema storage from sans_stats')   # la base est recopiée ensuite : rien ne doit y rester
    p.wait()


def verrous():
    print('\n7. LES VERROUS (lock_timeout 5 s ; l’autre session tient 8 s)')
    U = f"update public.devis set objet = objet, generation = generation + 1 where id = '{D['S4']}'"
    cas = [
        ('une LECTURE de devis', 'select count(*) from public.devis', False),
        ('« Mes devis » en cours de lecture', "set local role authenticated; set local request.jwt.claim.sub = '%s'; select count(*) from public.mes_devis_en_liste()" % A, False),
        ('une écriture de devis', U, False),
        ('une réponse notée', "update public.devis_suites set suite = suite where devis_id = '%s'" % D['S2'], None),
        ('une ligne de devis écrite', "update public.devis_lignes set designation = designation, generation = generation + 1000000000000 where devis_id = '%s'" % D['S4'], False),
        ('une lecture des lignes de devis', 'select count(*) from public.devis_lignes', True),
        ('une lecture de devis_suites', 'select count(*) from public.devis_suites', True),
        ('une lecture ou une écriture d’une fiche pro', "update public.professional_profiles set ville = ville where id = '%s'" % A, True),
        ('une fiche client écrite', 'update public.clients set nom = nom', True),
        ('un envoi dans le stockage', "insert into storage.objects (bucket_id, name) values ('avatars', 'x/y.png')", True),
        ('une lecture d’emetteur', 'select count(*) from public.emetteur', True),
        ('ACCESS EXCLUSIVE sur devis_figes (une autre migration)', 'lock table public.devis_figes in access exclusive mode', False),
        ('ACCESS EXCLUSIVE sur devis_suites', 'lock table public.devis_suites in access exclusive mode', False),
        ('ACCESS EXCLUSIVE sur storage.objects', 'lock table storage.objects in access exclusive mode', False),
    ]

    def un(k, nom, sql, passe):
        base = f'ver{k}'
        d0 = DUMPS['avant_donnees']
        role = 'supabase_admin' if 'storage' in sql else 'postgres'
        ordres = [o.strip() for o in sql.split(';')]
        p = subprocess.Popen([str(g.BIN / 'psql'), '-X', '-U', role, '-d', base, '-v', 'ON_ERROR_STOP=1', *sum((['-c', o] for o in ['begin', *ordres, 'select pg_sleep(8)', 'rollback']), [])],
                             env=g.env(), stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
        time.sleep(1.2)
        t0 = time.time()
        r, _ = envoyer(base, txt=GARDEE.read_text())
        s = time.time() - t0
        err = p.communicate()[1]
        RES[k] = (nom, passe, r, s, err, g.dump(base) == d0)

    DUMPS = {'avant_donnees': g.dump('avant_donnees')}
    RES = {}
    for k in range(len(cas)):
        g.creer(f'ver{k}', 'avant_donnees')
    T = [threading.Thread(target=un, args=(k, *c)) for k, c in enumerate(cas)]
    [t.start() for t in T]
    [t.join() for t in T]
    for k in range(len(cas)):
        nom, passe, r, s, err, pareil = RES[k]
        if err.strip():
            dit(False, nom, f'l’autre session a échoué : {err.strip()[:200]}')
        elif r.returncode == 0:
            dit(passe in (True, None), nom, f'PASSE, {s * 1000:.0f} ms')
        else:
            dit(passe in (False, None) and '55P03' in r.stderr and pareil and s < 7, nom, f'RENONCE en {s:.2f} s (55P03), rien d’appliqué')
        g.val('postgres', f'drop database if exists ver{k} with (force)')
    # Ce qu'elle tient, elle, pendant qu'elle tourne ; et une lecture arrivée derrière elle.
    g.creer('sab', 'avant_donnees')
    r = subprocess.run([str(g.BIN / 'psql'), '-X', '-U', 'postgres', '-d', 'sab', '-At', '-v', 'ON_ERROR_STOP=1', '-c', 'begin', '-f', str(GARDEE), '-c',
                        "select string_agg(distinct n.nspname || '.' || c.relname || ' ' || l.mode, ', ' order by n.nspname || '.' || c.relname || ' ' || l.mode) from pg_locks l join pg_class c on c.oid = l.relation join pg_namespace n on n.oid = c.relnamespace where l.pid = pg_backend_pid() and c.relkind = 'r' and n.nspname in ('public', 'storage', 'auth')",
                        '-c', 'rollback'], env=g.env(), capture_output=True, text=True)
    print('    ce qu’elle tient jusqu’à son commit :', [l for l in r.stdout.split('\n') if 'Lock' in l])
    p = subprocess.Popen([str(g.BIN / 'psql'), '-X', '-U', 'postgres', '-d', 'sab', '-c', 'begin', '-c', 'select count(*) from public.devis', '-c', 'select pg_sleep(7)', '-c', 'commit'], env=g.env(), stdout=subprocess.DEVNULL)
    time.sleep(.7)
    th = threading.Thread(target=lambda: RES.update(m=envoyer('sab')))
    th.start()
    time.sleep(.7)
    t0 = time.time()
    g.val('sab', 'select count(*) from public.devis')
    s = time.time() - t0
    th.join()
    p.wait()
    dit(RES['m'][0].returncode != 0 and s > 2, 'une lecture de devis arrivée DERRIÈRE la migration qui attend', f'attend aussi, {s:.1f} s, puis est servie')
    r, _ = envoyer('sab')
    dit(r.returncode == 0 and g.dump('sab') == reference(), 'après un renoncement, le MÊME texte renvoyé passe', r.stderr[:300])


def lectures_courtes():
    """L'étape 7 tient sa lecture OUVERTE huit secondes. Celles d'Opus durent quelques millisecondes : PostgREST
    ouvre et ferme une transaction par requête. Ici, on mesure où est vraiment la limite."""
    print('\n7 bis. DES LECTURES COURTES, comme celles de l’application')
    d0 = reference()
    print('   Une seule lecture de `devis`, ouverte tant de secondes quand la migration part :')
    for tenue, passe in ((0.5, True), (2, True), (4, True), (6, False)):
        g.creer('court', 'avant_donnees')
        p = subprocess.Popen([str(g.BIN / 'psql'), '-X', '-U', 'postgres', '-d', 'court', '-c', 'begin', '-c', 'select count(*) from public.devis', '-c', f'select pg_sleep({tenue + .6})', '-c', 'commit'], env=g.env(), stdout=subprocess.DEVNULL)
        time.sleep(.6)
        r, ms = envoyer('court')
        p.wait()
        ok = (r.returncode == 0 and g.dump('court') == d0) if passe else (r.returncode != 0 and g.dump('court') != d0)
        dit(ok, f'{tenue} s', f'{"PASSE" if passe else "RENONCE"} après {ms / 1000:.2f} s')
    print('   Un flux continu : seize sessions qui lisent « Mes devis » et une fiche, et notent, sans arrêt (pgbench) :')
    f = g.DIR / 'flux.sql'
    f.write_text(f"begin;\nset local role authenticated;\nset local request.jwt.claim.sub = '{A}';\nselect count(*) from public.mes_devis_en_liste();\ncommit;\n"
                 f"begin;\nset local role authenticated;\nset local request.jwt.claim.sub = '{A}';\nselect public.rangement_du_devis('{D['S1']}');\ncommit;\n"
                 f"begin;\nupdate public.devis_suites set suite = suite where devis_id = '{D['S2']}';\ncommit;\n")
    f.chmod(0o644)
    for k in (1, 2, 3):   # (`-d` de pgbench 16 veut dire « debug » : sa sortie bloquait le client, transaction ouverte)
        g.creer('flux', 'avant_donnees')
        p = subprocess.Popen([str(g.BIN / 'pgbench'), '-n', '-U', 'postgres', '-c', '16', '-j', '4', '-T', '6', '-f', str(f), '-l', '--log-prefix', str(g.DIR / f'flux{k}'), 'flux'], env=g.env(), stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True, cwd=str(g.DIR))
        time.sleep(3)
        r, ms = envoyer('flux')
        out, err = p.communicate()
        fait = [l for l in out.split('\n') if 'actually processed' in l or 'failed' in l]
        pire = max(int(l.split()[2]) for x in g.DIR.glob(f'flux{k}.*') for l in x.read_text().split('\n') if l) / 1000
        dit(r.returncode == 0 and g.dump('flux') == d0 and 'ERROR' not in err, f'passage {k}', f'la migration {"PASSE" if r.returncode == 0 else "RENONCE"} en {ms} ms ; {" ; ".join(x.strip().replace("number of transactions actually processed:", "tours :").replace("number of failed transactions:", "en échec :") for x in fait)} ; le tour le plus lent a pris {pire:.0f} ms')


def gestes():
    print('\n8. LES GESTES SUR LA BASE MIGRÉE, avec ses données')
    b = 'gestes'
    g.creer(b, 'avant_donnees')
    avant = {q: comme(b, q, "select coalesce(jsonb_agg(jsonb_build_array(devis ->> 'id', etat, devis -> 'rangement', devis -> 'totaux')), '[]') from public.mes_devis_en_liste()").stdout for q in (A, B)}
    fiches = {d: comme(b, A, f"select public.rangement_du_devis('{D[d]}')").stdout for d in ('S1', 'S2', 'S3', 'S4', 'E1', 'E2')}
    instantanes = {d: comme(b, A, f"select md5(public.instantane_du_devis('{D[d]}')::text), (select md5(string_agg(x::text, '|' order by x.rang)) from public.motifs_refus_remise('{D[d]}') x)").stdout for d in ('S1', 'S4', 'E1', 'E2')}
    export = comme(b, A, "select count(*) from jsonb_object_keys(public.mes_donnees())").stdout
    r, _ = envoyer(b)
    dit(r.returncode == 0, 'migrée')
    dit(all(comme(b, q, "select coalesce(jsonb_agg(jsonb_build_array(devis ->> 'id', etat, devis -> 'rangement', devis -> 'totaux')), '[]') from public.mes_devis_en_liste()").stdout == v and len(v) > 100 for q, v in avant.items()), '« Mes devis » de A et de B rend la même chose qu’avant (ordre, états, cases, nombres)')
    dit(all(comme(b, A, f"select public.rangement_du_devis('{D[d]}')").stdout == v and len(v) > 50 for d, v in fiches.items()), 'la fiche de chacun des six devis de A aussi')
    dit(all(comme(b, A, f"select md5(public.instantane_du_devis('{D[d]}')::text), (select md5(string_agg(x::text, '|' order by x.rang)) from public.motifs_refus_remise('{D[d]}') x)").stdout == v for d, v in instantanes.items()), 'l’instantané et « Pour le remettre » aussi')
    dit(comme(b, A, "select count(*) from jsonb_object_keys(public.mes_donnees())").stdout == export, 'l’export garde ses clés', export.strip())
    N = 'd5800000-0000-4000-8000-0000000000f1'
    r = comme(b, P, f"select public.refaire_devis('{D['E1']}', '{N}')")
    dit('existe pas, ou il n' in r.stderr, 'un particulier : OP027')
    r = comme(b, B, f"select public.refaire_devis('{D['E1']}', '{N}')")
    dit('existe pas, ou il n' in r.stderr, 'B, sur le devis de A : OP027')
    r = comme(b, A, f"select public.refaire_devis('{D['E1']}', '{N}')", role='anon')
    dit('permission denied for function refaire_devis' in r.stderr, 'un visiteur : 42501')
    r = comme(b, A, f"select public.refaire_devis('{D['S1']}', '{N}')")
    dit('noté ce devis accepté' in r.stderr, 'A, sur le devis noté accepté : OP036')
    r = comme(b, A, f"select public.refaire_devis('{D['E1']}', '{N}')")
    dit('"existante": false' in r.stdout, 'A refait E1', r.stdout.strip())
    r = comme(b, A, f"select public.refaire_devis('{D['E1']}', gen_random_uuid())")
    dit('"existante": true' in r.stdout and N in r.stdout, 'un second appel rend la même version')
    dit(g.val(b, f"select (select count(*) from devis_lignes where devis_id = '{N}') || ' ' || (select (n.total_ttc_centimes = a.total_ttc_centimes and n.remplace_numero = a.numero) from devis n, devis a where n.id = '{N}' and a.id = '{D['E1']}')") == '10 true', 'dix lignes, le même total, le numéro de l’ancien copié par la base')
    r = comme(b, A, f"update public.devis set remplace_numero = 'x' where id = '{N}'")
    dit('permission denied' in r.stderr, 'A n’écrit pas la copie du numéro : 42501')
    dit(comme(b, A, f"select public.rangement_du_devis('{D['E1']}') -> 'version_plus_recente' ->> 'id'").stdout.strip() == N, 'la fiche de l’ancien nomme sa version')
    r = comme(b, A, "select public.preparer_suppression_compte()")
    dit(r.returncode == 0 and 'ERROR' not in r.stderr and g.val(b, f"select count(*) from devis where pro_id = '{A}'") == '0', 'le compte de A part, avec ses versions')


ETAPES = [bases, migration, proche, sabotages, contre_epreuves, sessions, verrous, lectures_courtes, gestes]

if __name__ == '__main__':
    choix = sys.argv[1:] or ['tout']
    for e in ETAPES:
        if 'tout' in choix or e.__name__ in choix:
            e()
    print(f'\n{"✔ tout est juste" if not KO else "✘ " + str(len(KO)) + " verdict(s) faux : " + " | ".join(KO)}')
    sys.exit(1 if KO else 0)
