"""LA GRAPPE PRIVÉE de la simulation (PostgreSQL 16) — une socket sous /dev/shm,
aucun port, aucun mot de passe. Comme sur la vraie base, `postgres` n'y est PAS
superutilisateur au moment des migrations : `auth` et `storage` appartiennent à
`supabase_admin`, tout `public` à `postgres`.

    python3 grappe.py demarrer | arreter
"""
import hashlib
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

ICI = Path(__file__).resolve().parent
MIG = ICI.parent
RACINE = ICI.parents[3]
DIR = Path('/dev/shm/mig-2c5b-simulation')
BIN = Path('/usr/lib/postgresql/16/bin')
AVANT = '42323ad'


def env():
    e = {k: v for k, v in os.environ.items() if not k.startswith('PG')}
    e.update(LC_ALL='C.UTF-8', LANG='C.UTF-8', PGTZ='UTC', PGCLIENTENCODING='UTF8', PSQLRC='/dev/null', PGHOST=str(DIR / 'sock'), PGPORT='5432')
    return e


def serveur(*a):
    return subprocess.run(['runuser', '-u', 'postgres', '--', str(BIN / a[0]), *a[1:]], env=env(), cwd='/dev/shm', capture_output=True, text=True)


def psql(base, sql=None, fichier=None, role='postgres', arret=True, args=(), nu=False, delai=600):
    c = [str(BIN / 'psql'), '-X', '-U', role, '-d', base, '-v', f'ON_ERROR_STOP={int(arret)}', *args]
    if nu:
        c += ['-At', '-F', '\t']
    c += ['-f', str(fichier)] if fichier else ['-c', sql] if sql is not None else []
    return subprocess.run(c, env=env(), cwd=RACINE, capture_output=True, text=True, timeout=delai)


def val(base, sql, role='supabase_admin'):
    r = psql(base, sql, role=role, nu=True)
    if r.returncode:
        raise SystemExit(f'✘ {base} : {r.stderr.strip()[:600]}\n  {sql[:200]}')
    return r.stdout.rstrip('\n')


def jouer(base, sql=None, fichier=None, role='postgres', quoi=''):
    r = psql(base, sql, fichier, role, args=('-q',))
    if r.returncode or 'ERROR' in r.stderr:
        raise SystemExit(f'✘ {quoi or fichier or sql[:80]} sur {base} : {r.stderr.strip()[-900:]}')
    return r


def demarrer():
    if DIR.exists():
        raise SystemExit(f'✘ {DIR} existe déjà : `arreter` d’abord')
    DIR.mkdir()
    (DIR / 'sock').mkdir()
    for d in (DIR, DIR / 'sock'):
        shutil.chown(d, 'postgres', 'postgres')
    r = serveur('initdb', '-D', str(DIR / 'g'), '--locale=C.UTF-8', '--encoding=UTF8', '-U', 'supabase_admin', '-A', 'trust', '--no-sync', '--no-instructions')
    if r.returncode:
        raise SystemExit(r.stderr)
    with open(DIR / 'g' / 'postgresql.conf', 'a') as f:
        f.write(f"\nlisten_addresses = ''\nunix_socket_directories = '{DIR}/sock'\nfsync = off\nsynchronous_commit = off\nfull_page_writes = off\n"
                "timezone = 'UTC'\nlog_timezone = 'UTC'\nlc_messages = 'C.UTF-8'\njit = off\nmax_connections = 60\nautovacuum = off\n")
    r = serveur('pg_ctl', '-D', str(DIR / 'g'), '-l', str(DIR / 'g.log'), '-w', 'start')
    if r.returncode:
        raise SystemExit((DIR / 'g.log').read_text()[-800:])
    val('postgres', "create role postgres login createdb createrole bypassrls superuser")
    val('postgres', "create role supabase_read_only_user login bypassrls in role pg_read_all_data, pg_monitor")
    print('grappe :', val('postgres', 'select version()'), DIR)


def arreter():
    if (DIR / 'g').exists():
        serveur('pg_ctl', '-D', str(DIR / 'g'), '-m', 'immediate', '-w', 'stop')
    shutil.rmtree(DIR, ignore_errors=True)
    print('arrêtée et effacée :', not DIR.exists())


def superu(oui):
    val('postgres', f"alter role postgres {'superuser' if oui else 'nosuperuser'}")


def schema_de(commit):
    f = DIR / f'schema-{commit}.sql'
    if not f.exists():
        f.write_bytes(subprocess.run(['git', '-C', str(RACINE), 'show', f'{commit}:supabase/schema.sql'], check=True, capture_output=True).stdout)
    return f


def creer(base, modele=None, icu=False):
    val('postgres', f'drop database if exists {base} with (force)')
    if modele:
        val('postgres', f'create database {base} template {modele} owner postgres')
    else:
        loc = "locale_provider icu icu_locale 'en-US' locale 'C.UTF-8'" if icu else "locale 'C.UTF-8'"
        val('postgres', f"create database {base} template template0 encoding 'UTF8' {loc} owner postgres")


def construire(base, commit, icu=False):
    """Le prélude (par supabase_admin), puis schema.sql DEUX fois (par postgres)."""
    creer(base, icu=icu)
    val(base, 'create schema extensions; create extension pgcrypto with schema extensions; grant usage on schema extensions to public')
    jouer(base, fichier=RACINE / 'supabase' / 'local-prelude.sql', role='supabase_admin')
    for quoi in ('tables', 'sequences', 'functions'):
        val(base, f'alter default privileges for role postgres in schema public grant all on {quoi} to anon, authenticated, service_role')
    val(base, 'alter publication supabase_realtime owner to postgres')
    # Ce que `postgres` peut sur les schémas de Supabase, relevé sur la vraie base le 01/01/2027.
    val(base, 'grant anon, authenticated, service_role to postgres')
    val(base, 'grant usage on schema auth, storage to postgres; grant all on storage.objects, storage.buckets, auth.users to postgres with grant option')
    superu(True)
    for _ in (1, 2):
        jouer(base, fichier=schema_de(commit))
    superu(False)


def dump(base):
    r = subprocess.run([str(BIN / 'pg_dump'), '-U', 'supabase_admin', '--schema-only', base], env=env(), capture_output=True, text=True, check=True)
    return re.sub(r'(?m)^\\(un)?restrict .*$', '', r.stdout)


def md5(t):
    return hashlib.md5(t.encode('utf-8')).hexdigest()


if __name__ == '__main__':
    {'demarrer': demarrer, 'arreter': arreter}[sys.argv[1]]()
