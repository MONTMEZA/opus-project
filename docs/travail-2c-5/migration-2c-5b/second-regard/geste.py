"""Le geste entier sur MON imitation migrée, à l'heure réelle de 2027, sur des devis validés en 2026 : refaire, modifier, valider, noter, supprimer."""
import json, subprocess, sys, time
SOCK = '/dev/shm/sr2c5b/sock'
A, B, C, P = 'aaaa0000-0000-4000-8000-000000000001', 'bbbb0000-0000-4000-8000-000000000002', 'cccc0000-0000-4000-8000-000000000003', 'eeee0000-0000-4000-8000-000000000004'
d = lambda k: f'd0000000-0000-4000-8000-0000000000{k}'; b = lambda k: f'db000000-0000-4000-8000-0000000000{k}'; n = lambda k: f'f0000000-0000-4000-8000-0000000000{k}'
NB = [0, 0]; BASE = 'sr_geste'
def sql(q, qui=None, base=None, role='authenticated'):
    t = q if qui is None else f"begin; set local role {role};" + (f" set local request.jwt.claim.sub = '{qui}';" if qui else '') + f"\n{q};\ncommit;"
    r = subprocess.run(['psql', '-h', SOCK, '-U', 'supabase_admin', '-d', base or BASE, '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1', '-v', 'VERBOSITY=verbose'], input=t, capture_output=True, text=True)
    if r.returncode:
        e = [x for x in r.stderr.split('\n') if 'ERROR:' in x][0].split('ERROR:')[1].strip(); det = [x for x in r.stderr.split('\n') if x.startswith('DETAIL:')]
        return ('REFUS', e[:5], (det[0].split(':', 1)[1].strip() if det else ''), e[7:])
    return r.stdout.strip()
def j(q, qui, **k):
    x = sql(q, qui, **k); return x if isinstance(x, tuple) else json.loads(x) if x else None
def ok(nom, vrai, detail=''):
    NB[0 if vrai else 1] += 1; print(('  ✔ ' if vrai else '  ✘ ') + nom + (f'  [{detail}]' if detail or not vrai else ''))
def ligne(i, base=None): return json.loads(sql(f"select to_jsonb(x) || jsonb_build_object('xmin', x.xmin::text) from public.devis x where id = '{i}'", base=base) or 'null')
def lignes(i): return json.loads(sql(f"select coalesce(jsonb_agg(to_jsonb(l) order by l.ordre, l.id), '[]') from public.devis_lignes l where devis_id = '{i}'"))
def valide(i, qui=A, e=None):
    e = e or j(f"select public.apercu_du_devis('{i}')", qui)['empreinte']
    return j(f"select public.valider_devis('{i}', '{e}', 5, 6)", qui)
def range_(i, qui=A):
    sql(f"insert into storage.objects (bucket_id, name, owner, metadata) values ('devis', '{qui}/{i}.pdf', '{qui}', jsonb_build_object('eTag', '\"' || md5('{i}') || '\"', 'size', 50000, 'mimetype', 'application/pdf'))")
    return j(f"select public.ranger_le_document('{i}')", qui)
def liste(qui=A): return {x['id']: x for x in j("select coalesce(jsonb_agg(l.devis || jsonb_build_object('etat', l.etat)), '[]') from public.mes_devis_en_liste() l", qui)}
def rang(i, qui=A): return j(f"select public.rangement_du_devis('{i}')", qui)
def refaire(i, nv, qui=A): return j(f"select public.refaire_devis('{i}', {'null' if nv is None else chr(39) + nv + chr(39)})", qui)
def clone(de, vers): sql(f'drop database if exists {vers} with (force)', base='postgres'); r = sql(f'create database {vers} owner postgres template {de}', base='postgres'); assert not isinstance(r, tuple), r

def main():
    print('L’heure du serveur :', sql("select now() || ' ; Paris ' || (now() at time zone 'Europe/Paris')", base='postgres'))
    clone('imit', BASE)
    print('\n1. CE QUE LES ÉCRANS D’AUJOURD’HUI LISENT N’A PAS BOUGÉ')
    for qui, nom in ((A, 'A'), (B, 'B')):
        g = globals(); g['BASE'] = 'imit_sauve'; av = liste(qui); fa = {i: rang(i, qui) for i in av}; ia = {i: j(f"select public.apercu_du_devis('{i}')", qui) for i in av}; xa = j('select public.mes_donnees()', qui)
        g['BASE'] = 'sr_geste'; ap = liste(qui); fb = {i: rang(i, qui) for i in ap}; ib = {i: j(f"select public.apercu_du_devis('{i}')", qui) for i in ap}; xb = j('select public.mes_donnees()', qui)
        trois = {'remplace_id', 'remplace_numero', 'remplace_jour'}
        ok(f'{nom} : la liste, ses cases et ses nombres ({len(ap)} devis)', list(av) == list(ap) and all({k: v for k, v in ap[i].items() if k not in trois} == av[i] for i in av) and all(ap[i][k] is None for i in ap for k in trois))
        ok(f'{nom} : chaque fiche', fa == fb); ok(f'{nom} : chaque aperçu (instantané, points manquants, empreinte)', ia == ib)
        for x in xb['devis_emis']: [x.pop(k) for k in trois]
        du = xa.pop('export_du'), xb.pop('export_du'); tri = lambda x: {k: sorted(v, key=json.dumps) if isinstance(v, list) else v for k, v in x.items()}
        ok(f'{nom} : l’export, {len(xb)} clés et sa date', tri(xa) == tri(xb), [k for k in xa if xa[k] != xb.get(k)] or '')
    print('\n2. REFAIRE : DEV-2026-0001 (réduction et acompte en %, retenue, demande) et DEV-2026-0002 (neuf « Oui », « À la signature », une ligne urgente)')
    a1, a2 = ligne(d('01')), ligne(d('02')); l1 = lignes(d('01')); l2 = lignes(d('02'))
    r = refaire(d('01'), n('01')); ok('la fonction rend { id, statut, existante }', r == {'id': n('01'), 'statut': 'brouillon', 'existante': False}, r)
    v1 = ligne(n('01')); ch = sorted(k for k in a1 if a1[k] != v1[k]); ok('ce qui change dans l’en-tête', ch == sorted(['id', 'statut', 'numero', 'annee', 'rang', 'remis_le', 'generation', 'created_at', 'modifie_le', 'remplace_id', 'remplace_numero', 'remplace_jour', 'xmin']), ch)
    ok('le lien, le numéro et le jour', (v1['remplace_id'], v1['remplace_numero'], v1['remplace_jour']) == (d('01'), 'DEV-2026-0001', '2026-12-30'), v1['remplace_jour'])
    w1 = lignes(n('01')); s = lambda L: [{k: x[k] for k in x if k not in ('id', 'devis_id', 'ordre', 'generation', 'modifie_le', 'created_at', 'urgence')} for x in L]
    ok('les six lignes, dans l’ordre de la page, ordre 1000 à 6000', s(l1) == s(w1) and [x['ordre'] for x in w1] == [1000 * k for k in range(1, 7)], [x['ordre'] for x in l1])
    ok('les totaux et la ventilation', all(a1[k] == v1[k] for k in a1 if 'total' in k or 'ttc' in k) and sql(f"select jsonb_agg(to_jsonb(t) - 'devis_id' order by taux_tva_centiemes) from public.devis_tva t where devis_id='{d('01')}' ") == sql(f"select jsonb_agg(to_jsonb(t) - 'devis_id' order by taux_tva_centiemes) from public.devis_tva t where devis_id='{n('01')}' "), v1['total_ttc_centimes'])
    ok('l’ancien n’est pas écrit (xmin, contenu, lignes)', ligne(d('01')) == a1 and lignes(d('01')) == l1)
    r = refaire(d('01'), n('77')); ok('un second appel, un autre identifiant : la même', r == {'id': n('01'), 'statut': 'brouillon', 'existante': True} and ligne(n('77')) is None, r)
    r = refaire(d('02'), None); v2 = ligne(r['id']); N2 = r['id']; ok('sans identifiant : la base en tire un', N2 not in (None, d('02')) and not r['existante'])
    ok('« Oui » au neuf et « À la signature » non repris, sa date vide, aucune ligne urgente', a2['chantier_neuf_conso'] is True and v2['chantier_neuf_conso'] is None and v2['chantier_neuf_conso_le'] is None and a2['acompte_a_la_signature'] is True and v2['acompte_a_la_signature'] is None and any(x['urgence'] for x in l2) and not any(x['urgence'] for x in lignes(N2)))
    ok('le « Non » et le « 8e jour » de 0001 repris', v1['chantier_neuf_conso'] is False and v1['acompte_a_la_signature'] is False)
    f = rang(N2); ok('la fiche du brouillon dit ce qui n’est pas repris', f['ancien'] == {'accepte': False, 'neuf': True, 'signature': True, 'urgences': 1} and f['fait_suite_a'] == {'id': d('02'), 'numero': 'DEV-2026-0002', 'jour': '2026-12-30', 'existe': True}, f['ancien'])
    print('\n3. MODIFIER le brouillon, par le chemin du téléphone')
    g1 = v1['generation']; x = sql(f"update public.devis_lignes set prix_unitaire_centimes = 9999, generation = {g1 + 100} where id = '{w1[2]['id']}'", A); ok('un prix changé', not isinstance(x, tuple), x)
    x = sql(f"insert into public.devis_lignes (devis_id, ordre, type, designation, quantite_milliemes, unite, prix_unitaire_centimes, taux_tva_centiemes, generation) values ('{n('01')}', 7000, 'poste', 'Ajouté', 1000, 'u', 10000, 2000, {g1 + 101})", A); ok('une ligne ajoutée', not isinstance(x, tuple), x)
    x = sql(f"update public.devis set objet = 'en retard', generation = {g1 - 1} where id = '{n('01')}'", A); ok('une écriture en retard : OP015', isinstance(x, tuple) and x[1] == 'OP015', x)
    ok('le total suit', ligne(n('01'))['total_ttc_centimes'] > v1['total_ttc_centimes'] and ligne(d('01')) == a1)
    for c, v in (('remplace_id', f"'{d('03')}'"), ('remplace_numero', "'DEV-2026-0099'"), ('remplace_jour', "'2020-01-01'")):
        x = sql(f"update public.devis set {c} = {v}, generation = {g1 + 500} where id = '{n('01')}'", A); ok(f'{c} modifié par le téléphone : refusé', isinstance(x, tuple) and x[1] == '42501', x[1:2])
    print('\n4. VALIDER : l’ancien de 2026, la version de 2027')
    r = valide(n('01')); ok('la version prend le premier numéro de 2027', r['numero'] == 'DEV-2027-0001' and r['annee'] == 2027 and r['rang'] == 1, r)
    L = liste(); ok('l’ancien reste « en attente », avec sa version', L[d('01')]['rangement']['zone'] == 'en_attente' and L[d('01')]['rangement']['version_plus_recente'] == {'id': n('01'), 'numero': 'DEV-2027-0001', 'statut': 'remis', 'jour': sql(f"select ('{r['remis_le']}'::timestamptz at time zone 'Europe/Paris')::date")}, L[d('01')]['rangement']['version_plus_recente'])
    ok('elle est « à ranger », puis « en attente »', L[n('01')]['rangement']['zone'] == 'a_ranger' and range_(n('01'))['deja'] is False and liste()[n('01')]['rangement']['zone'] == 'en_attente')
    L = liste(); ok('la liste et la fiche disent la même chose, pour chaque devis', all({k: v for k, v in rang(i).items() if k != 'ancien'} == L[i]['rangement'] for i in L), len(L))
    ok('les nombres des cases = les cartes', all(L[d('01')]['totaux'][z] == sum(1 for x in L.values() if x['rangement']['zone'] == z) for z in L[d('01')]['totaux']), L[d('01')]['totaux'])
    i1 = j(f"select f.instantane from public.devis_figes f where devis_id = '{n('01')}'", A); ok('sa page ne nomme pas l’ancien (2c-5c), et porte 14 clés, version 3', i1['version'] == 3 and len(i1) == 14 and 'DEV-2026-0001' not in json.dumps(i1))
    x = sql(f"update public.devis set objet = 'x', generation = {g1 + 900} where id = '{n('01')}'", A); ok('validée, elle ne se modifie plus : OP003', isinstance(x, tuple) and x[1] == 'OP003', x[1:2])
    print('\n5. NOTER l’ancien')
    sql(f"insert into public.devis_suites (devis_id, pro_id, suite) values ('{d('02')}', '{A}', 'refuse')", A); r = valide(N2); r2 = r
    ok('0002 noté refusé : sa version se valide quand même (DEV-2027-0002)', r.get('numero') == 'DEV-2027-0002' if isinstance(r, dict) else False, r)
    r = refaire(d('05'), n('05')); ok('un devis noté accepté : OP036 accepte, rien de préparé', isinstance(r, tuple) and r[1:3] == ('OP036', 'accepte') and ligne(n('05')) is None, r[3][:60])
    r = refaire(d('06'), n('06')); ok('un devis « à modifier » se refait', isinstance(r, dict))
    sql(f"update public.devis_suites set suite = 'accepte', accord_le = (now() at time zone 'Europe/Paris')::date, accord_moyen = 'message' where devis_id = '{d('06')}'", A)
    c0 = sql(f"select string_agg(annee || ':' || dernier, ',' order by annee) from public.devis_compteurs where pro_id = '{A}'"); assert not isinstance(c0, tuple), c0; r = valide(n('06'))
    ok('l’ancien noté accepté ENTRE-TEMPS : OP036 ancien_accepte', isinstance(r, tuple) and r[1:3] == ('OP036', 'ancien_accepte') and 'DEV-2026-0005' in r[3], r[3][:70])
    ok('aucun numéro pris, le brouillon reste', c0 == sql(f"select string_agg(annee || ':' || dernier, ',' order by annee) from public.devis_compteurs where pro_id = '{A}'") and ligne(n('06'))['statut'] == 'brouillon' and not sql(f"select 1 from public.devis_figes where devis_id='{n('06')}'"), c0)
    ok('la fiche du brouillon le dit', rang(n('06'))['ancien']['accepte'] is True)
    sql(f"update public.devis_suites set suite = 'a_modifier', accord_le = null, accord_moyen = null where devis_id = '{d('06')}'", A); r = valide(n('06')); ok('la note changée : DEV-2027-0003', isinstance(r, dict) and r['numero'] == 'DEV-2027-0003', r if isinstance(r, tuple) else '')
    x = sql(f"insert into public.devis_suites (devis_id, pro_id, suite, accord_le, accord_moyen) values ('{d('01')}', '{A}', 'accepte', (now() at time zone 'Europe/Paris')::date, 'oral')", A); ok('0001 noté accepté APRÈS la validation de sa version : permis', not isinstance(x, tuple) and liste()[d('01')]['rangement']['zone'] == 'accepte', x)
    print('\n6. SUPPRIMER')
    v = ligne(n('01')); sql(f"delete from storage.objects where name = '{A}/{d('01')}.pdf'"); x = sql(f"delete from public.devis where id = '{d('01')}'", A)
    ok('l’ancien supprimé : sa version n’est pas touchée (xmin)', not isinstance(x, tuple) and ligne(d('01')) is None and ligne(n('01')) == v)
    f = rang(n('01')); ok('elle garde le numéro et le jour, « existe » faux, sans la clé « ancien »', f['fait_suite_a'] == {'id': d('01'), 'numero': 'DEV-2026-0001', 'jour': '2026-12-30', 'existe': False} and 'ancien' not in f, f['fait_suite_a'])
    r = refaire(d('03'), n('03')); ok('0003 refait, puis son brouillon supprimé', isinstance(r, dict)); sql(f"delete from public.devis where id = '{n('03')}'", A)
    r = refaire(d('03'), n('13')); ok('0003 se refait de nouveau', isinstance(r, dict) and r['id'] == n('13') and not r['existante'], r)
    r = refaire(n('01'), n('21')); ok('une version de la version (fait suite à DEV-2027-0001)', isinstance(r, dict) and ligne(n('21'))['remplace_numero'] == 'DEV-2027-0001', r)
    print('\n7. LES AUTRES')
    for nom, x, att in [('B refait 0002 de A', refaire(d('02'), n('90'), B), 'OP027'), ('un devis inventé', refaire(n('99'), n('90')), 'OP027'), ('un particulier', refaire(d('02'), n('90'), P), 'OP027'), ('un visiteur', j(f"select public.refaire_devis('{d('02')}', '{n('90')}')", '', role='anon'), '42501'),
                        ('un visiteur lit devis', sql('select count(*) from public.devis', '', role='anon'), '42501'), ('un brouillon', refaire(d('07'), n('90')), 'OP036'), ('B relie un devis à celui de A', sql(f"insert into public.devis (id, pro_id, source, remplace_id, generation) values ('{n('91')}', '{B}', 'manuelle', '{d('02')}', 1)", B), 'OP036'),
                        ('A pose remplace_numero à la création', sql(f"insert into public.devis (id, pro_id, source, remplace_numero, generation) values ('{n('92')}', '{A}', 'manuelle', 'x', 1)", A), '42501'), ('un devis relié à lui-même', refaire(d('04'), d('04')), '23514')]:
        ok(f'{nom} : {att}', isinstance(x, tuple) and x[1] == att, x[2] if isinstance(x, tuple) else x)
    ok('B ne voit rien de A, A rien de B', not (set(liste(B)) & set(liste(A))) and rang(n('01'), B)[1] == 'OP027'); ok('rien n’est resté des refus', not sql(f"select count(*) from public.devis where id in ('{n('90')}','{n('91')}','{n('92')}')").replace('0', ''))
    x = j('select public.mes_donnees()', A); e = {y['id']: y for y in x['devis_emis']}; ok('l’export porte le lien, le numéro et le jour', e[n('01')]['remplace_numero'] == 'DEV-2026-0001' and e[n('01')]['remplace_jour'] == '2026-12-30' and len(x) == 54, len(x))
    print('\n8. LE COMPTE DE A PART'); x = sql('select public.preparer_suppression_compte()', A); y = sql(f"delete from auth.users where id = '{A}'")
    ok('par l’application : ses devis et ses versions partent, ceux de B restent', not isinstance(x, tuple) and not isinstance(y, tuple) and sql(f"select count(*) filter (where pro_id = '{A}') || ' ' || count(*) filter (where pro_id = '{B}') from public.devis") == '0 3', x)
    print(f'\n{NB[0]} justes, {NB[1]} en échec')
if __name__ == '__main__': main()
