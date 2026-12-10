-- ==========================================================================
--  CE QUE SUPABASE FOURNIT D'OFFICE, ET QU'UN POSTGRESQL NU N'A PAS
--
--  À QUOI ÇA SERT, ET À QUOI ÇA NE SERT PAS
--  ----------------------------------------
--  `CLAUDE.md` demande depuis le début de rejouer `schema.sql` DEUX FOIS
--  sur un vrai PostgreSQL avant de l'appliquer. Rien dans le dépôt ne le
--  permettait : `schema.sql` appelle `auth.uid()`, écrit dans
--  `storage.buckets` et accorde des droits à `anon` et `authenticated` —
--  trois choses qu'un PostgreSQL ordinaire n'a pas. Chaque session
--  réécrivait donc ce prélude de mémoire, et il manquait toujours quelque
--  chose.
--
--  Ce fichier NE PART JAMAIS sur Supabase : là-bas, tout ceci existe déjà.
--  Il ne sert qu'à faire tourner le schéma hors de Supabase :
--
--      psql ... -f supabase/local-prelude.sql
--      psql ... -f supabase/schema.sql     # puis une SECONDE fois
--
--  LA LIGNE QUI A COÛTÉ UNE SÉRIE D'ESSAIS POUR RIEN
--  -------------------------------------------------
--  `alter default privileges ... grant all on tables`, tout en bas.
--  Sans elle, un essai de RLS échoue sur « permission denied for table »
--  AVANT que la politique ne s'applique : Supabase accorde les droits de
--  table à `anon` et `authenticated` sur tout ce qui naît dans `public`,
--  un PostgreSQL nu ne les accorde à personne. Les contrôles passaient
--  donc « au rouge » sur des règles parfaitement justes.
--
--  Et c'est bien `alter default privileges` et non un `grant on all
--  tables` : les tables n'existent pas encore au moment du prélude, et un
--  grant posé APRÈS le schéma annulerait les révocations de colonnes de la
--  section 18 — celles qui ferment `users.email` et `users.telephone`.
-- ==========================================================================
create extension if not exists pgcrypto;

-- LES RÔLES SONT À L'ÉCHELLE DE LA GRAPPE, PAS DE LA BASE — 05/10/2026.
-- Ce prélude existe pour qu'on puisse rejouer `schema.sql` hors de Supabase.
-- Il n'était lui-même pas rejouable : sur un serveur où il a déjà tourné une
-- fois, « create role anon » échoue par « role already exists », et
-- ON_ERROR_STOP arrête tout AVANT le schéma. On croit alors que c'est le
-- schéma qui est cassé.
do $$
declare r text;
begin
  foreach r in array array['anon', 'authenticated', 'service_role'] loop
    if not exists (select 1 from pg_roles where rolname = r) then
      execute format('create role %I nologin', r);
    end if;
  end loop;
end $$;

-- Sur Supabase, la clé de SERVICE ignore la RLS (`rolbypassrls`) : c'est
-- ainsi qu'une fonction Edge écrit une table qu'aucun client ne peut écrire.
-- Sans cette ligne, un essai qui joue la fonction Edge en `service_role`
-- serait refusé par une politique qui ne s'applique pas en production
-- (essais de la section 48, 20/10/2026).
alter role service_role bypassrls;

create schema if not exists auth;
create table if not exists auth.users (
  id                 uuid primary key default gen_random_uuid(),
  email              text,
  -- Le déclencheur `cree_fiche_utilisateur()` du projet la lit : sans cette
  -- colonne, le moindre `insert` dans auth.users échoue.
  raw_user_meta_data jsonb
);

-- `auth.uid()` lit la même variable de session que chez Supabase.
create or replace function auth.uid() returns uuid
language sql stable as $$
  select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid;
$$;

create schema if not exists storage;
create table if not exists storage.buckets (
  id   text primary key,
  name text,
  public boolean default false,
  file_size_limit bigint,
  allowed_mime_types text[]
);
/* `allowed_mime_types` (étape 0 de M2, cahier M2 §7.1) : la vraie
   `storage.buckets` l'a, et l'espace `logos` de M2 s'y restreint aux images
   PNG et JPEG. Sans elle, un essai qui crée cet espace échouerait ici sur une
   colonne absente, et non sur la règle qu'il éprouve. L'`alter` suit pour
   une grappe locale née avant elle (`create table if not exists` ne touche
   pas une table qui existe déjà). */
alter table storage.buckets add column if not exists allowed_mime_types text[];
create table if not exists storage.objects (
  id        uuid primary key default gen_random_uuid(),
  bucket_id text references storage.buckets(id),
  name      text,
  owner     uuid
);
alter table storage.objects enable row level security;
/* `metadata` COMME LA PRODUCTION (relevée le 10/12/2026 par la forme :
   cacheControl, contentLength, eTag, httpStatusCode, lastModified,
   mimetype, size). `valider_devis` et `ranger_le_document` y lisent le
   type et la taille d'un fichier ; sans elle, un essai échouerait sur une
   colonne absente, et non sur la règle qu'il éprouve. */
alter table storage.objects add column if not exists metadata jsonb;
/* L'ARBITRE DE L'UPSERT (lot S-a, 25/10/2026). storage-api envoie un fichier
   « en upsert » par un INSERT … ON CONFLICT (bucket_id, name) DO UPDATE ; sans
   cet index unique, un essai ne peut pas reproduire la sonde, et la règle de
   remplacement ne serait jamais éprouvée sur son vrai chemin. */
create unique index if not exists objects_bucket_nom on storage.objects (bucket_id, name);

/* `storage.foldername` COMME LA PRODUCTION (relevée par pg_get_functiondef le
   25/10/2026). L'ancienne imitation rendait `{nom}` pour un fichier posé à la
   racine, là où la vraie rend `{}` : elle était PLUS PERMISSIVE que la
   production, donc un essai de sécurité pouvait passer pour la mauvaise
   raison — la famille de la ligne sur les fonctions, plus bas. */
create or replace function storage.foldername(name text) returns text[]
language plpgsql as $$
declare _parts text[];
begin
  select string_to_array(name, '/') into _parts;
  return _parts[1:array_length(_parts, 1) - 1];
end
$$;

create publication supabase_realtime;

grant usage on schema public, auth, storage to anon, authenticated, service_role;

-- LES DROITS DE TABLE. Sans eux, un essai de RLS échoue sur « permission
-- denied for table » AVANT que la politique ne s'applique : il ne vérifie
-- donc RIEN. Voir l'en-tête.
alter default privileges in schema public grant all on tables    to anon, authenticated, service_role;
alter default privileges in schema public grant all on sequences to anon, authenticated, service_role;
/* ET LES FONCTIONS, ajouté le 07/10/2026 — leur absence a laissé passer un
   défaut réel. Supabase accorde `execute` à ces trois rôles sur toute
   fonction née dans `public` ; ce prélude ne le faisait pas, donc un
   `revoke … from public` suffisait ICI et ne suffisait PAS là-bas. La
   section 38 est passée au vert sur cette base d'essai pendant que, sur la
   vraie, n'importe qui pouvait appeler `enregistrer_appel_ia`.

   > **Un prélude qui accorde MOINS que la production fait passer des
   > essais de sécurité pour la mauvaise raison.** C'est la même famille
   > que le `alter default privileges` sur les tables juste au-dessus, qui
   > avait coûté deux heures dans l'autre sens. */
alter default privileges in schema public grant all on functions to anon, authenticated, service_role;
grant select, insert, update, delete on storage.objects, storage.buckets to anon, authenticated, service_role;
