#!/usr/bin/env bash
# Second regard : MES bases. imit0 (42323ad deux fois + restes connus + postgres non superutilisateur) ; neuve0 (HEAD deux fois).
set -u
R=/dev/shm/sr2c5b; export PGHOST=$R/sock PGOPTIONS='-c client_min_messages=warning'
D=/home/user/opus-project
git -C $D show 42323ad:supabase/schema.sql > $R/schema-avant.sql; git -C $D show HEAD:supabase/schema.sql > $R/schema-apres.sql
S="psql -U supabase_admin -X -q -v ON_ERROR_STOP=1"
$S -d postgres <<'SQL'
do $$ declare r text; begin
  foreach r in array array['anon','authenticated','service_role','postgres','supabase_auth_admin','supabase_storage_admin','supabase_read_only_user'] loop
    if not exists (select 1 from pg_roles where rolname=r) then execute format('create role %I ' || case when r in ('anon','authenticated','service_role') then 'nologin' else 'login' end, r); end if; end loop; end $$;
alter role postgres superuser createdb createrole bypassrls;
alter role supabase_read_only_user bypassrls; grant pg_read_all_data, pg_read_all_stats to supabase_read_only_user;
SQL
faire() { # base, schéma
  dropdb -U supabase_admin --if-exists --force $1; createdb -U supabase_admin -O postgres $1
  $S -d $1 -c "create schema extensions; create extension pgcrypto schema extensions; alter database $1 set search_path = \"\$user\", public, extensions"
  P="psql -U postgres -X -q -v ON_ERROR_STOP=1 -d $1"
  $P -f $D/supabase/local-prelude.sql && $P -f $2 && $P -f $2 || { echo "ÉCHEC $1"; return 1; }
  # comme la vraie base : auth et storage à d'autres
  $S -d $1 <<'SQL'
alter schema auth owner to supabase_auth_admin; alter table auth.users owner to supabase_auth_admin; alter function auth.uid() owner to supabase_auth_admin;
alter schema storage owner to supabase_storage_admin; alter table storage.buckets owner to supabase_storage_admin; alter table storage.objects owner to supabase_storage_admin;
grant usage on schema auth, storage to postgres with grant option;
grant all on auth.users, storage.objects, storage.buckets to postgres with grant option; grant execute on function auth.uid() to postgres, anon, authenticated, service_role;
SQL
}
faire imit0 $R/schema-avant.sql & faire neuve0 $R/schema-apres.sql & wait
# les restes connus de la vraie base, sur l'imitation
psql -U postgres -X -q -d imit0 -v ON_ERROR_STOP=1 <<'SQL'
create function public.admin_basculer_metier(p_cle text, p_actif boolean) returns void language sql security definer set search_path = public as 'select 1';
revoke all on function public.admin_basculer_metier(text, boolean) from public, anon, authenticated;
create policy "lecture demandes visiteur" on public.demandes for select to anon using (false);
alter table public.entreprise_registre add column if not exists gele boolean default false;
SQL
$S -d postgres -c 'alter role postgres nosuperuser'
for b in imit0 neuve0; do psql -U postgres -X -At -d $b -c "select current_database(), (select rolsuper from pg_roles where rolname='postgres'), (select count(*) from pg_proc where pronamespace='public'::regnamespace), (select count(*) from pg_attribute where attrelid='public.devis'::regclass and attnum>0 and not attisdropped)"; done
