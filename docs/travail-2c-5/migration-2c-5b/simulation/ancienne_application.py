#!/usr/bin/env python3
"""L'application d'AVANT (42323ad) sur la base migrée : on lit, comme l'artisan A (RLS comprise),
les lignes que ses requêtes rendent, avant puis après la migration, et ses fonctions les lisent.
Deux applications : celle de 42323ad, et celle que l'iPhone du propriétaire porte
probablement (470e96e, son dernier `git pull` connu, le 27/12/2026 — DÉDUIT).
Il faut la grappe de `simuler.py` (étape `bases`)."""
import json
import re
import subprocess
import sys

import grappe as g
import simuler as s

LECTURE = """select jsonb_build_object(
  'liste', (select coalesce(jsonb_agg(to_jsonb(x)), '[]') from public.mes_devis_en_liste(201) x),
  'liens', (select coalesce(jsonb_agg(jsonb_build_object('id', d.id, 'client', (select jsonb_build_object('nom', c.nom) from public.clients c where c.id = d.client_id))), '[]') from public.devis d),
  'blocs', (select coalesce(jsonb_agg(jsonb_build_object('devis_id', f.devis_id, 'client_nom', f.instantane -> 'client' ->> 'nom', 'regime', f.instantane -> 'emetteur' ->> 'regime_tva') order by f.devis_id), '[]') from public.devis_figes f),
  'devis', (select coalesce(jsonb_agg(to_jsonb(d) || jsonb_build_object(
      'devis_lignes', (select coalesce(jsonb_agg(to_jsonb(l) order by l.ordre, l.id), '[]') from public.devis_lignes l where l.devis_id = d.id),
      'devis_tva', (select coalesce(jsonb_agg(to_jsonb(t) order by t.taux_tva_centiemes desc), '[]') from public.devis_tva t where t.devis_id = d.id)) order by d.id), '[]') from public.devis d),
  'fiches', (select coalesce(jsonb_agg(public.rangement_du_devis(d.id) order by d.id), '[]') from public.devis d))"""


def lire(base, nom, plus=None):
    r = s.comme(base, s.A, LECTURE)
    if r.returncode or 'ERROR' in r.stderr:
        raise SystemExit(r.stderr)
    o = json.loads(r.stdout)
    o.update(plus or {})
    f = g.DIR / f'{nom}.json'
    f.write_text(json.dumps(o))
    return str(f)


def refus(quoi, base, sql):
    r = g.psql(base, role='postgres', nu=True, args=('-q', '-v', 'VERBOSITY=verbose', '-c', f"begin; set local role authenticated; set local request.jwt.claim.sub = '{s.A}'; {sql}; commit;"))
    m = re.search(r'ERROR:\s+(\w{5}): (.*)', r.stderr)
    d = re.search(r'DETAIL:\s+(.*)', r.stderr)
    return [quoi, m.group(1), d.group(1) if d else None, m.group(2)]


b = 'ancienne_app'
g.creer(b, 'avant_donnees')
avant = lire(b, 'app-avant')
r, ms = s.envoyer(b)
s.dit(r.returncode == 0, f'migrée en {ms} ms')
apres = lire(b, 'app-apres')
N = 'd5800000-0000-4000-8000-0000000000f1'
r = s.comme(b, s.A, f"select public.refaire_devis('{s.D['E1']}', '{N}')")
s.dit('"existante": false' in r.stdout, 'une nouvelle version créée à la main')
R = [refus('l’ancien noté accepté', b, f"select public.refaire_devis('{s.D['S1']}', gen_random_uuid())"),
     refus('le devis d’un autre', b, f"select public.refaire_devis('{s.D['SB']}', gen_random_uuid())")]
version = lire(b, 'app-version', {'refus': R})
code = len(s.KO)
for commit in ('42323ad', '470e96e'):
    copie = g.DIR / f'app-{commit}'
    if not copie.exists():
        subprocess.run(['git', 'clone', '-q', str(g.RACINE), str(copie)], check=True)
        subprocess.run(['git', '-C', str(copie), 'checkout', '-q', commit], check=True)
    print(f'\nL’APPLICATION DE {commit}')
    sys.stdout.flush()
    code += subprocess.run(['node', str(g.ICI / 'ancienne-application.mjs'), str(copie), avant, apres, version]).returncode
sys.exit(code)
