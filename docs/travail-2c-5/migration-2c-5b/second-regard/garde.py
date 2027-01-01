"""La garde : textes abîmés (refusés, rien d'appliqué), terrains différents, et constructions FAUTIVES au md5 recalculé, que
seul le relevé d'APRÈS peut voir. Chaque cas sur un clone neuf de l'imitation d'avant, joué par postgres (pas superutilisateur)."""
import hashlib, re, subprocess, unicodedata
from releve import joue, MIG
H = ['psql', '-h', '/dev/shm/sr2c5b/sock', '-X', '-q', '-At', '-v', 'ON_ERROR_STOP=1']
def sql(q, base='postgres', u='supabase_admin', f=None): return subprocess.run(H + ['-U', u, '-d', base] + (['-f', f] if f else []), input=None if f else q, capture_output=True, text=True)
ICI = MIG / 'second-regard'
def clone(): sql('drop database if exists sr_g with (force);'); sql('create database sr_g owner postgres template imit_sauve;')
def etat(): return sql(None, 'sr_g', f=str(ICI / 'empreinte.sql')).stdout, sql(None, 'sr_g', f=str(ICI / 'lignes.sql')).stdout
garde, envoye = [(MIG / f).read_bytes().decode() for f in ('migration-gardee.sql', 'migration-envoyee.sql')]
def err(r): return (re.findall(r'ERROR:\s*(.*)', r.stderr) or ['(aucune erreur)'])[0][:150]
clone(); sain = etat(); base_v = {k: v[1] for k, v in joue('imit', 'apres').items()}
def un(a, b, n=1):
    assert garde.count(a) >= 1, a; return garde.replace(a, b, n)
print('TEXTES ABÎMÉS EN ROUTE')
for nom, t in [('une espace en moins', un('remplace_id     uuid', 'remplace_id    uuid')), ('une apostrophe droite', un('l’ancien se supprime', "l''ancien se supprime")), ('28 devient 29', un('c.rang <= 28', 'c.rang <= 29')),
               ('le revoke de refaire_devis perdu', un('revoke all on function public.refaire_devis(uuid, uuid) from public, anon;\n', '')), ('la contrainte perdue', un('and remplace_id <> id', '')),
               ('la dernière ligne perdue', un('revoke all on function public.recalcule_chantier(uuid) from public, anon, authenticated;\n', '')), ('fins de ligne Windows', garde.replace('\n', '\r\n')),
               ('accents décomposés', unicodedata.normalize('NFD', garde)), ('insécable à la place d’une espace', un('n° %, auquel', 'n°\u00a0%, auquel')), ('espace en fin de texte', un('$texte_2c5b$;\nbegin', ' $texte_2c5b$;\nbegin'))]:
    clone(); r = sql(t, 'sr_g', 'postgres'); print(f'  {nom:36} code {r.returncode} ; rien de changé {etat() == sain} ; {err(r)}')
print('TERRAINS DIFFÉRENTS')
for nom, q in [('un index non unique du même nom', 'create index idx_devis_remplace on public.devis (objet);'), ('le même index, sur une autre table', 'create unique index idx_devis_remplace on public.clients (id);'),
               ('une table de ce nom', 'create table public.idx_devis_remplace (i int);'), ('remplace_id d’un autre type', 'alter table public.devis add remplace_id text;'),
               ('une contrainte homonyme, plus large', 'alter table public.devis add constraint devis_remplace_check check (true);'), ('remplace_id déjà remplie, sans les copies', "alter table public.devis add remplace_id uuid; set session_replication_role=replica; update public.devis set remplace_id = gen_random_uuid() where objet='Objet 08';"),
               ('refaire_devis rend un autre type', "create function public.refaire_devis(p_devis uuid, p_nouveau uuid) returns text language sql as 'select null::text';"), ('le bon index déjà là', "alter table public.devis add remplace_id uuid; create unique index idx_devis_remplace on public.devis (remplace_id) where remplace_id is not null;")]:
    clone(); x = sql(q, 'sr_g'); av = etat(); r = sql(garde, 'sr_g', 'postgres'); ap = etat()
    d = joue('sr_g', 'apres'); ch = [k for k in sorted(d) if k and d[k][1] != base_v.get(k)] if 'erreur' not in d else d['erreur'][:80]
    print(f'  {nom:44} {x.stderr[:60]} code {r.returncode} ; inchangé {ap == av} ; {err(r)} ; relevé d’après, lignes qui diffèrent : {ch if r.returncode == 0 else "—"}')
print('CONSTRUCTIONS FAUTIVES, MD5 RECALCULÉ')
def refait(t): m = hashlib.md5(t.encode()).hexdigest(); return garde.replace(envoye, t).replace(hashlib.md5(envoye.encode()).hexdigest(), m)
def f(a, b, n=1): assert envoye.count(a) >= 1, a; return envoye.replace(a, b, n)
P = envoye[envoye.index('do $portes$'):envoye.index('$portes$;') + 9]
CR = envoye.index('create or replace function public.refaire_devis')
cas = [('aucun changement (témoin)', envoye), ('le revoke de refaire_devis oublié', f('revoke all on function public.refaire_devis(uuid, uuid) from public, anon;', '')), ('le grant de refaire_devis oublié', f('grant execute on function public.refaire_devis(uuid, uuid) to authenticated;', '')),
 ('le grant insert oublié', f('grant insert (remplace_id) on public.devis to authenticated;', '')), ('grant insert, update', f('grant insert (remplace_id)', 'grant insert (remplace_id), update (remplace_id)')), ('grant insert du numéro aussi', f('grant insert (remplace_id)', 'grant insert (remplace_id, remplace_numero)')),
 ('le balayage oublié', f(P, '')), ('l’index non unique', f('create unique index', 'create index')), ('l’index non partiel', f(' where remplace_id is not null;', ';')), ('la contrainte sans « <> id »', f('\n              and remplace_id <> id', '')),
 ('le déclencheur à l’insertion seulement', f('before insert or update on public.devis', 'before insert on public.devis')), ('le déclencheur après', f('before insert or update on public.devis', 'after insert or update on public.devis')),
 ('refaire_devis en security definer', envoye[:CR] + envoye[CR:].replace('security invoker', 'security definer', 1)), ('la copie dans l’ordre des identifiants', f('order by x.ordre, x.id', 'order by x.id')), ('la marque urgente recopiée', f('v_g + l.n, false,', 'v_g + l.n, l.urgence,')),
 ('« Oui » au bâtiment neuf recopié', f('nullif(d.chantier_neuf_conso, true)', 'd.chantier_neuf_conso')), ('la seconde garde retirée', f("if old.statut = 'brouillon' and new.statut = 'remis'", "if false and old.statut = 'brouillon' and new.statut = 'remis'")),
 ('le jour en UTC', f("new.remplace_jour := (v_remis at time zone 'Europe/Paris')::date;", 'new.remplace_jour := v_remis::date;')), ('la case sans la version', f("x.v_statut = 'remis') as zone", 'null) as zone')), ('28 devient 29', f('c.rang <= 28', 'c.rang <= 29')),
 ('le commentaire de la liste oublié', re.sub(r"comment on function public\.mes_devis_en_liste\(integer\) is\n.*?';\n", '', envoye, flags=re.S)), ('un commentaire de colonne oublié', re.sub(r"comment on column public\.devis\.remplace_jour is\n.*?';\n", '', envoye, flags=re.S)),
 ('remplace_numero par défaut', f('remplace_numero text;', "remplace_numero text default 'x';")), ('une clé étrangère ajoutée', f('remplace_id     uuid;', 'remplace_id uuid references public.devis(id);')), ('rangement_du_devis oubliée', re.sub(r"create or replace function public\.rangement_du_devis.*?\$\$;\n", '', envoye, flags=re.S)),
 ('une ligne de brouillon réécrite', envoye + "\nupdate public.devis set objet = objet, generation = generation + 1 where statut = 'brouillon';"), ('une fiche client réécrite', envoye + '\nupdate public.clients set ville = ville;'), ('un devis validé réécrit', envoye + "\nupdate public.devis set objet = 'x', generation = generation + 1 where statut = 'remis';"),
 ('une politique ouverte', envoye + '\nalter policy "mes devis emis" on public.devis using (true);'), ('devis au temps réel', envoye + '\nalter publication supabase_realtime add table public.devis;')]
for nom, t in cas:
    clone(); r = sql(refait(t), 'sr_g', 'postgres')
    if r.returncode: print(f'  {nom:42} REFUSÉE PAR LA BASE ; rien de changé {etat() == sain} ; {err(r)}'); continue
    d = joue('sr_g', 'apres')
    if 'erreur' in d: print(f'  {nom:42} appliquée ; le relevé tombe : {d["erreur"][:90]}'); continue
    print(f'  {nom:42} appliquée ; le relevé d’après rougit : {[k for k in sorted(d) if k and d[k][1] != base_v.get(k) and k < 110 or k >= 200 and d[k][1].split()[:3] != base_v.get(k, "").split()[:3]] }')
sql('drop database if exists sr_g with (force);')
