"""À CHEVAL SUR DEUX ANNÉES, l'horloge du SERVEUR posée au 31/12/2026 : l'ancien validé à 23 h 59 (Paris), sa version préparée avant minuit
et validée après ; un ancien validé à 0 h 00 passée (encore le 31/12 en UTC) ; puis mai 2027, quand les validités sont finies."""
import subprocess, time, geste as g, pathlib
from geste import *
ICI = pathlib.Path(__file__).resolve().parent
def heure(x): print('\n>>>', subprocess.run(['bash', str(ICI / 'serveur.sh')] + x, capture_output=True, text=True).stdout.strip())
paris = lambda: sql("select to_char(now() at time zone 'Europe/Paris', 'YYYY-MM-DD HH24:MI:SS')", base='postgres')
try:
    clone('imit', 'sr_minuit'); g.BASE = 'sr_minuit'
    heure(['faux', '2026-12-31 22:59:40'])      # 23 h 59 min 40 à Paris
    e7 = j(f"select public.apercu_du_devis('{d('07')}')", A); r = valide(d('07'), e=e7['empreinte']); ok('0007 (un brouillon) validé avant minuit', r['numero'] == 'DEV-2026-0008', (paris(), r['numero'], r['remis_le']))
    x = refaire(d('07'), n('07')); v = ligne(n('07')); ok('sa version préparée avant minuit : fait suite à DEV-2026-0008, le 31/12/2026', v['remplace_numero'] == 'DEV-2026-0008' and v['remplace_jour'] == '2026-12-31', paris())
    x = refaire(d('04'), n('04')); ok('et celle de 0006', isinstance(x, dict))
    av = j(f"select public.apercu_du_devis('{n('07')}')", A); assert paris() < '2027', paris()
    while paris() < '2027-01-01 00:00:01': time.sleep(0.5)
    r = valide(n('07'), e=av['empreinte']); ok('l’aperçu d’AVANT minuit, validé après : OP029, rien de validé', isinstance(r, tuple) and r[1] == 'OP029' and ligne(n('07'))['statut'] == 'brouillon', (paris(), r[1]))
    r = valide(n('07')); ok('l’aperçu relu : DEV-2027-0001, alors que le serveur est encore au 31/12 en UTC', r['numero'] == 'DEV-2027-0001' and r['annee'] == 2027 and r['remis_le'].startswith('2026-12-31'), r)
    f = rang(n('07')); ok('sa fiche : validée en 2027, fait suite à un devis de 2026', f['fait_suite_a']['numero'] == 'DEV-2026-0008' and f['fait_suite_a']['jour'] == '2026-12-31', f['fait_suite_a'])
    f = rang(d('07')); ok('la fiche de l’ancien : sa version, le 01/01/2027', f['version_plus_recente'] == {'id': n('07'), 'numero': 'DEV-2027-0001', 'statut': 'remis', 'jour': '2027-01-01'}, f['version_plus_recente'])
    r = valide(n('04')); ok('DEV-2027-0002', r['numero'] == 'DEV-2027-0002'); x = refaire(n('04'), n('14')); v = ligne(n('14'))
    ok('une version d’un devis validé à 0 h passée : son jour est le 01/01/2027, pas le 31/12', v['remplace_jour'] == '2027-01-01' and v['remplace_numero'] == 'DEV-2027-0002', v['remplace_jour'])
    ok('les deux compteurs', sql(f"select string_agg(annee || ':' || dernier, ' ' order by annee) from public.devis_compteurs where pro_id = '{A}'") == '2026:8 2027:2', sql(f"select string_agg(annee || ':' || dernier, ' ' order by annee) from public.devis_compteurs where pro_id = '{A}'"))
    L = liste(); ok('liste = fiche partout', all({k: v for k, v in rang(i).items() if k != 'ancien'} == L[i]['rangement'] for i in L), len(L))
    heure(['faux', '2027-01-02 09:00:00'])
    x = refaire(d('06'), n('06')); a6 = lambda: liste()[d('06')]['rangement']['zone']; r = valide(n('06')); range_(n('06')); sql(f"update storage.objects set metadata = metadata || '{{\"size\": 40000}}' where name like '%{d('06')}.pdf'")
    ok('0005 « à modifier », sa version validée, l’offre court encore : « à modifier »', a6() == 'a_modifier', a6())
    heure(['faux', '2027-05-10 09:00:00']); L = liste(); ok('mai 2027 : validité finie ET version validée → « sans suite »', L[d('06')]['rangement']['zone'] == 'sans_suite' and rang(d('06'))['zone'] == 'sans_suite', L[d('06')]['rangement']['version_plus_recente']['numero'])
    sql(f"delete from public.devis where id = '{n('06')}'", A); ok('la version supprimée : il redevient « à modifier », et se refait', a6() == 'a_modifier' and isinstance(refaire(d('06'), n('16')), dict) and a6() == 'a_modifier')
    print(f'\n{g.NB[0]} justes, {g.NB[1]} en échec')
finally: heure(['reel'])
