do $garde_2c5b$
declare
  v_texte text := $texte_2c5b$set local lock_timeout = '5s';

alter table public.devis add column if not exists remplace_id     uuid;

alter table public.devis add column if not exists remplace_numero text;

alter table public.devis add column if not exists remplace_jour   date;

comment on column public.devis.remplace_id is
  'Le devis validé dont celui-ci est la nouvelle version, ou vide. Aucune clé étrangère : l’ancien se supprime '
  'sans toucher celui-ci. Écrit à la création seulement. 49.4 nonies.';

comment on column public.devis.remplace_numero is
  'Le numéro de ce devis-là, COPIÉ PAR LA BASE à la création : il reste quand l’ancien est supprimé. 49.4 nonies.';

comment on column public.devis.remplace_jour is
  'Le jour de Paris de sa validation, COPIÉ PAR LA BASE à la création. 49.4 nonies.';

do $pose_devis_remplace_check$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'devis_remplace_check' and conrelid = 'public.devis'::regclass
  ) then
    alter table public.devis add constraint devis_remplace_check
      check ((remplace_id is null and remplace_numero is null and remplace_jour is null)
          or (remplace_id is not null and remplace_numero is not null and remplace_jour is not null
              and remplace_id <> id));
  end if;
end
$pose_devis_remplace_check$;

do $index_2c5b$
declare
  v_def text;
begin
  if to_regclass('public.idx_devis_remplace') is null then
    return;
  end if;
  select pg_get_indexdef(i.indexrelid) into v_def
    from pg_index i where i.indexrelid = to_regclass('public.idx_devis_remplace') and i.indisvalid;
  if v_def is distinct from 'CREATE UNIQUE INDEX idx_devis_remplace ON public.devis USING btree (remplace_id) WHERE (remplace_id IS NOT NULL)' then
    raise exception 'Migration 2c-5b REFUSÉE : autre chose porte déjà le nom idx_devis_remplace. Rien n’a été appliqué.';
  end if;
end
$index_2c5b$;

create unique index if not exists idx_devis_remplace on public.devis (remplace_id) where remplace_id is not null;

grant insert (remplace_id) on public.devis to authenticated;

create or replace function public.rangement_du_devis(p_devis uuid)
returns jsonb
language plpgsql
stable
security invoker
set search_path = public
as $$
declare
  v_rangement jsonb;
begin
  select public.rangement_de(d.statut,
                             (f.document_chemin is null
                               or not exists (select 1 from storage.objects o
                                               where o.bucket_id = 'devis'
                                                 and o.name collate "C" = f.document_chemin
                                                 and o.metadata ->> 'eTag' = f.document_etag
                                                 and o.metadata ->> 'size' = f.document_octets::text)),
                             d.remis_le, d.validite_jours, j.jour,
                             s.suite, s.accord_le, s.accord_moyen, s.note_le,
                             case when v.id is not null then
                               jsonb_build_object('id', v.id, 'numero', v.numero, 'statut', v.statut,
                                                  'jour', (v.remis_le at time zone 'Europe/Paris')::date) end,
                             case when d.remplace_id is not null then
                               jsonb_build_object('id', d.remplace_id, 'numero', d.remplace_numero, 'jour', d.remplace_jour,
                                                  'existe', a.id is not null) end)
         || case when a.id is null then '{}'::jsonb else
              jsonb_build_object('ancien', jsonb_build_object(
                'accepte',   sa.suite is not distinct from 'accepte',
                'neuf',      a.chantier_neuf_conso is true,
                'signature', a.acompte_a_la_signature is true,
                'urgences',  (select count(*) from public.devis_lignes l where l.devis_id = a.id and l.urgence))) end
    into v_rangement
    from (select (now() at time zone 'Europe/Paris')::date as jour) j
   cross join public.devis d
    left join public.devis_figes f on f.devis_id = d.id
    left join public.devis_suites s on s.devis_id = d.id
    left join public.devis v on v.remplace_id = d.id and v.pro_id = d.pro_id
    left join public.devis a on a.id = d.remplace_id and a.pro_id = d.pro_id
    left join public.devis_suites sa on sa.devis_id = a.id
   where d.id = p_devis
     and public.est_mon_entreprise(d.pro_id);
  if not found then
    raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.'
      using errcode = 'OP027';
  end if;
  return v_rangement;
end;
$$;

comment on function public.rangement_du_devis(uuid) is
  'Le rangement d’un devis de l’entreprise de l’appelant (sa case, la fin de validité, la réponse notée, les '
  'deux liens de version, et, pour une nouvelle version, ce que l’ancien avait et qu’elle ne reprend pas), '
  'pour sa fiche ; OP027 sinon. Security invoker : la RLS tient. Section 57.5 (lot 2c, étapes 2c-5a et 2c-5b).';

create or replace function public.mes_devis_en_liste(p_limite integer default 201)
returns table (devis jsonb, etat text)
language sql
stable
security invoker
set search_path = public
as $$
  with b as (
    select x.*, public.zone_de(x.statut, x.a_ranger, x.suite, x.fin, x.jour, x.v_statut = 'remis') as zone
      from (select d, d.id, d.pro_id, d.statut, d.remis_le, d.modifie_le, d.validite_jours,
                   d.remplace_id, d.remplace_numero, d.remplace_jour,
                   s.suite, s.accord_le, s.accord_moyen, s.note_le, j.jour,
                   v.id as v_id, v.numero as v_numero, v.statut as v_statut, v.remis_le as v_remis_le,
                   public.fin_de_validite(d.remis_le, d.validite_jours) as fin,
                   (f.document_chemin is null
                     or not exists (select 1 from storage.objects o
                                     where o.bucket_id = 'devis'
                                       and o.name collate "C" = f.document_chemin
                                       and o.metadata ->> 'eTag' = f.document_etag
                                       and o.metadata ->> 'size' = f.document_octets::text)) as a_ranger
              from (select (now() at time zone 'Europe/Paris')::date as jour) j
             cross join public.devis d
              left join public.devis_figes f on f.devis_id = d.id
              left join public.devis_suites s on s.devis_id = d.id
              left join public.devis v on v.remplace_id = d.id and v.pro_id = d.pro_id
             where d.pro_id in (select public.mes_entreprises())) x
  ),
  t as (
    select jsonb_build_object('a_ranger', count(*) filter (where b.zone = 'a_ranger'),
                              'brouillon', count(*) filter (where b.zone = 'brouillon'),
                              'en_attente', count(*) filter (where b.zone = 'en_attente'),
                              'a_modifier', count(*) filter (where b.zone = 'a_modifier'),
                              'accepte', count(*) filter (where b.zone = 'accepte'),
                              'refuse', count(*) filter (where b.zone = 'refuse'),
                              'sans_suite', count(*) filter (where b.zone = 'sans_suite')) as totaux
      from b
  ),
  c as (
    select b.*,
           row_number() over (partition by b.zone
                              order by case when b.zone = 'en_attente' then b.fin end asc nulls last,
                                       case when b.zone = 'sans_suite' then b.fin end desc nulls last,
                                       case when b.zone in ('a_modifier', 'accepte', 'refuse') then b.note_le end desc nulls last,
                                       case when b.zone = 'a_ranger' then b.remis_le
                                            when b.zone = 'brouillon' then b.modifie_le end desc nulls last,
                                       b.id) as rang
      from b
  )
  select to_jsonb(c.d)
           || jsonb_build_object('rangement', public.rangement_de(c.statut, c.a_ranger, c.remis_le, c.validite_jours, c.jour,
                                                                  c.suite, c.accord_le, c.accord_moyen, c.note_le,
                                                                  case when c.v_id is not null then
                                                                    jsonb_build_object('id', c.v_id, 'numero', c.v_numero, 'statut', c.v_statut,
                                                                                       'jour', (c.v_remis_le at time zone 'Europe/Paris')::date) end,
                                                                  case when c.remplace_id is not null then
                                                                    jsonb_build_object('id', c.remplace_id, 'numero', c.remplace_numero, 'jour', c.remplace_jour,
                                                                                       'existe', a.id is not null) end),
                                 'totaux', t.totaux) as devis,
         case when c.statut = 'brouillon' then 'brouillon' when c.a_ranger then 'a_ranger' else 'valide' end as etat
    from c cross join t
    left join public.devis a on a.id = c.remplace_id and a.pro_id = c.pro_id
   where c.rang <= 28
   order by array_position(array['a_ranger', 'brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite'], c.zone),
            c.rang
   limit least(greatest(coalesce(p_limite, 201), 1), 201)
$$;

comment on function public.mes_devis_en_liste(integer) is
  'Les devis de l’entreprise de l’appelant, chacun avec son état (a_ranger, brouillon, valide), son rangement '
  '(sa case, la fin de validité, la réponse notée, les deux liens de version) et le nombre de chaque case ; '
  'rangés par case (à ranger, brouillons, en attente, à modifier, acceptés, refusés, sans suite), 28 au plus '
  'par case, 201 au plus. Security invoker : la RLS tient. Section 57.6 (lot 2c, étapes 2c-5a et 2c-5b ; née en '
  '56.4, 2c-3b-3).';

create or replace function public.tient_la_version_du_devis()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_numero text;
  v_remis  timestamptz;
begin
  if tg_op = 'INSERT' then
    -- Le numéro et le jour de l'ancien viennent de la BASE, jamais de l'appelant.
    new.remplace_numero := null;
    new.remplace_jour := null;
    if new.remplace_id is null then
      return new;
    end if;
    select a.numero, a.remis_le into v_numero, v_remis
      from public.devis a
     where a.id = new.remplace_id and a.pro_id = new.pro_id and a.statut = 'remis';
    if not found then
      raise exception 'On ne fait une nouvelle version que d’un devis validé. Rien n’a été préparé.'
        using errcode = 'OP036', detail = 'non_valide';
    end if;
    if exists (select 1 from public.devis_suites s
                where s.devis_id = new.remplace_id and s.pro_id = new.pro_id and s.suite = 'accepte') then
      raise exception 'Vous avez noté ce devis accepté : si votre client l’a accepté, c’est un contrat, qui ne se change qu’avec son accord. Pour des travaux en plus, faites un nouveau devis : il ne remplace pas celui-ci. Rien n’a été préparé.'
        using errcode = 'OP036', detail = 'accepte';
    end if;
    new.remplace_numero := v_numero;
    new.remplace_jour := (v_remis at time zone 'Europe/Paris')::date;
    return new;
  end if;
  -- En modification, le lien ne bouge plus.
  new.remplace_id := old.remplace_id;
  new.remplace_numero := old.remplace_numero;
  new.remplace_jour := old.remplace_jour;
  -- LA SECONDE GARDE : la nouvelle version ne se valide pas quand l'ancien a
  -- été noté accepté ENTRE-TEMPS (`valider_devis` écrit ce passage).
  if old.statut = 'brouillon' and new.statut = 'remis' and new.remplace_id is not null
     and exists (select 1 from public.devis_suites s
                  where s.devis_id = new.remplace_id and s.pro_id = new.pro_id and s.suite = 'accepte') then
    raise exception 'Le devis n° %, auquel celui-ci fait suite, est noté accepté : cette nouvelle version ne se valide pas. Supprimez ce brouillon, ou retirez d’abord la réponse notée sur le devis n° %. Rien n’a été validé.',
      new.remplace_numero, new.remplace_numero
      using errcode = 'OP036', detail = 'ancien_accepte';
  end if;
  return new;
end;
$$;

create or replace trigger trg_tient_la_version_du_devis
  before insert or update on public.devis
  for each row execute function public.tient_la_version_du_devis();

comment on function public.tient_la_version_du_devis() is
  'Tient le lien d’un devis vers l’ancien dont il est la nouvelle version : le numéro et le jour copiés par la '
  'base, l’ancien validé, à la même entreprise et pas noté accepté (OP036 non_valide, accepte) ; le lien ne se '
  'modifie plus ; à la validation, OP036 ancien_accepte si l’ancien a été noté accepté entre-temps. Section 58.1 '
  '(lot 2c, étape 2c-5b).';

create or replace function public.refaire_devis(p_devis uuid, p_nouveau uuid)
returns jsonb
language plpgsql
volatile
security invoker
set search_path = public
as $$
declare
  v_version   uuid;
  v_existante boolean := true;
  v_g         bigint;
  v_code      text;
  v_rendu     jsonb;
begin
  -- 0. La fiche de l'entreprise d'abord, `for key share`, comme
  --    `valider_devis` : la suppression du compte la prend `for update` à sa
  --    première ligne ; les deux s'ordonnent sur elle (40P01 sinon).
  perform 1 from public.professional_profiles p where p.id = auth.uid() for key share;

  -- 1. Une version existe déjà : c'est elle, quel que soit `p_nouveau`.
  select v.id into v_version from public.devis v
   where v.remplace_id = p_devis and public.est_mon_entreprise(v.pro_id);

  if v_version is null then
    -- 2. L'ancien, tenu `for key share` : supprimé pendant la copie, il
    --    laisserait un en-tête sans ses lignes.
    perform 1 from public.devis d
      where d.id = p_devis and public.est_mon_entreprise(d.pro_id) for key share;
    if not found then
      raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.'
        using errcode = 'OP027';
    end if;
    -- 3. L'horloge du brouillon : l'heure du serveur, en millisecondes ; elle
    --    MONTE ligne à ligne (49.5 bis, le contrat).
    v_g := (extract(epoch from clock_timestamp()) * 1000)::bigint;
    begin
      -- 4. L'en-tête : la liste NOMMÉE des colonnes copiées.
      insert into public.devis
             (id, pro_id, remplace_id, generation,
              client_id, quote_request_id, sos_request_id, source,
              objet, lieu_adresse, lieu_code_postal, lieu_ville, delai_execution,
              retenue_garantie_centiemes, remise_centiemes, remise_centimes,
              acompte_centiemes, acompte_centimes, acompte_nature, validite_jours,
              pour_qui, pour_qui_client, chantier_neuf_tva, engage_decennale, cout_devis_centimes,
              dechets_concerne, dechets_quantite_milliemes, dechets_unite, dechets_flux,
              dechets_sur_place, dechets_lieux, dechets_sans_depot, dechets_cout_centimes,
              energie_travaux, energie_sans_label, energie_sous_traitance, energie_sous_traitants,
              chantier_neuf_conso, acompte_a_la_signature)
      select coalesce(p_nouveau, gen_random_uuid()), d.pro_id, d.id, v_g,
             d.client_id, d.quote_request_id, d.sos_request_id, d.source,
             d.objet, d.lieu_adresse, d.lieu_code_postal, d.lieu_ville, d.delai_execution,
             d.retenue_garantie_centiemes, d.remise_centiemes, d.remise_centimes,
             d.acompte_centiemes, d.acompte_centimes, d.acompte_nature, d.validite_jours,
             d.pour_qui, d.pour_qui_client, d.chantier_neuf_tva, d.engage_decennale, d.cout_devis_centimes,
             d.dechets_concerne, d.dechets_quantite_milliemes, d.dechets_unite, d.dechets_flux,
             d.dechets_sur_place, d.dechets_lieux, d.dechets_sans_depot, d.dechets_cout_centimes,
             d.energie_travaux, d.energie_sans_label, d.energie_sous_traitance, d.energie_sous_traitants,
             nullif(d.chantier_neuf_conso, true), nullif(d.acompte_a_la_signature, true)
        from public.devis d
       where d.id = p_devis and public.est_mon_entreprise(d.pro_id)
      returning id into v_version;
      -- 5. Ses lignes, dans l'ordre de la page, `ordre` renuméroté.
      insert into public.devis_lignes
             (devis_id, ordre, generation, urgence,
              type, designation, quantite_milliemes, unite, prix_unitaire_centimes, taux_tva_centiemes,
              offert, main_oeuvre, fourniture_non_comprise, surface_sol_milliemes, surface_murs_milliemes)
      select v_version, l.n * 1000, v_g + l.n, false,
             l.type, l.designation, l.quantite_milliemes, l.unite, l.prix_unitaire_centimes, l.taux_tva_centiemes,
             l.offert, l.main_oeuvre, l.fourniture_non_comprise, l.surface_sol_milliemes, l.surface_murs_milliemes
        from (select x.*, row_number() over (order by x.ordre, x.id) as n
                from public.devis_lignes x where x.devis_id = p_devis) l
       order by l.n;
      v_existante := false;
    exception
      -- 6. Les refus des gardes existantes, relevés avec SA phrase. Une version
      --    née ENTRE-TEMPS (un second appui) passe avant tout refus.
      when unique_violation or sqlstate 'OP013' or sqlstate 'OP017' or sqlstate 'OP020' then
        v_code := sqlstate;
        select v.id into v_version from public.devis v
         where v.remplace_id = p_devis and public.est_mon_entreprise(v.pro_id);
        if v_version is null then
          case v_code
            when 'OP013' then
              raise exception 'Une fiche ou une demande liée à ce devis n’est plus à vous : faites plutôt un nouveau devis. Rien n’a été préparé.'
                using errcode = 'OP036', detail = 'lien_autre';
            when 'OP017' then
              raise exception 'La demande ou l’urgence liée à ce devis a déjà vingt devis : la nouvelle version ne peut pas y être liée. Faites plutôt un nouveau devis. Rien n’a été préparé.'
                using errcode = 'OP036', detail = 'demande_pleine';
            when 'OP020' then
              raise exception 'Ce devis est rattaché à une demande ou à une urgence à laquelle vous ne pouvez plus répondre : la nouvelle version ne peut pas y être rattachée. Rien n’a été préparé.'
                using errcode = 'OP036', detail = 'blocage';
            else
              raise;
          end case;
        end if;
    end;
  end if;

  -- 7. Ce que l'ancien avait et que la nouvelle n'a pas se lit dans
  --    `rangement_du_devis` (clé `ancien`), à chaque ouverture : pas ici.
  select jsonb_build_object('id', n.id, 'statut', n.statut, 'existante', v_existante)
    into v_rendu from public.devis n where n.id = v_version;
  return v_rendu;
end;
$$;

revoke all on function public.refaire_devis(uuid, uuid) from public, anon;

grant execute on function public.refaire_devis(uuid, uuid) to authenticated;

comment on function public.refaire_devis(uuid, uuid) is
  'Prépare la nouvelle version d’un devis validé de l’entreprise de l’appelant : un brouillon relié à l’ancien, '
  'ses lignes dans l’ordre de la page. Rend { id, statut, existante } ; une version qui existe déjà est rendue '
  'telle quelle, quel que soit l’identifiant proposé. L’ancien n’est jamais écrit. OP027 (pas le vôtre), OP036 '
  '(non_valide, accepte, lien_autre, demande_pleine, blocage). Security invoker : la RLS et les droits de colonne '
  'tiennent. Section 58.2 (lot 2c, étape 2c-5b).';

do $portes$
declare
  f record;
begin
  for f in
    select p.oid::regprocedure as signature
      from pg_proc p
      join pg_namespace n on n.oid = p.pronamespace
     where n.nspname = 'public'
       and p.prorettype = 'pg_catalog.trigger'::regtype
  loop
    execute format('revoke all on function %s from public, anon, authenticated', f.signature);
  end loop;
end
$portes$;

revoke all on function public.recalcule_chantier(uuid) from public, anon, authenticated;
$texte_2c5b$;
begin
  if md5(v_texte) <> '2e6eca3fd91d91b90c94fce22d9a879b' then
    raise exception 'Migration 2c-5b REFUSÉE : le texte reçu n’est pas celui qui a été simulé (md5 %). Rien n’a été appliqué.', md5(v_texte);
  end if;
  execute v_texte;
end
$garde_2c5b$;
