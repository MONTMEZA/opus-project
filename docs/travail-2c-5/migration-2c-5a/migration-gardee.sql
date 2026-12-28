do $garde_2c5a$
declare
  v_texte text := $texte_2c5a$set local lock_timeout = '5s';

create or replace function public.fin_de_validite(p_remis timestamptz, p_jours integer)
returns date
language sql
immutable
set search_path = public
as $$
  select (p_remis at time zone 'Europe/Paris')::date + p_jours
$$;

revoke all on function public.fin_de_validite(timestamptz, integer) from public, anon;

grant execute on function public.fin_de_validite(timestamptz, integer) to authenticated;

comment on function public.fin_de_validite(timestamptz, integer) is
  'Le dernier jour de validité d’un devis : le jour de Paris de sa validation plus le nombre de jours de '
  'l’offre. Pure (aucune table, aucune horloge). Section 57.1 (lot 2c, étape 2c-5a).';

create or replace function public.borne_de_l_accord(p_jour_du_devis date, p_accord date, p_jour date)
returns text
language sql
immutable
set search_path = public
as $$
  select case when p_accord < p_jour_du_devis then 'avant'
              when p_accord > p_jour then 'futur'
         end
$$;

revoke all on function public.borne_de_l_accord(date, date, date) from public, anon;

grant execute on function public.borne_de_l_accord(date, date, date) to authenticated;

comment on function public.borne_de_l_accord(date, date, date) is
  'La borne qu’un jour d’accord déclaré franchit : avant (le jour du devis), futur (le jour de l’écriture), '
  'sinon vide. Pure : le jour est un paramètre. Section 57.1 (lot 2c, étape 2c-5a).';

create or replace function public.zone_de(p_statut text, p_a_ranger boolean, p_suite text,
                                          p_fin date, p_jour date, p_plus_recente boolean)
returns text
language sql
immutable
set search_path = public
as $$
  select case
    when p_statut = 'brouillon' then 'brouillon'
    when p_a_ranger is true then 'a_ranger'
    when p_suite = 'accepte' then 'accepte'
    when p_suite = 'refuse' then 'refuse'
    when p_suite = 'a_modifier' then
         case when p_fin < p_jour and p_plus_recente is true then 'sans_suite' else 'a_modifier' end
    when p_fin < p_jour then 'sans_suite'
    else 'en_attente'
  end
$$;

revoke all on function public.zone_de(text, boolean, text, date, date, boolean) from public, anon;

grant execute on function public.zone_de(text, boolean, text, date, date, boolean) to authenticated;

comment on function public.zone_de(text, boolean, text, date, date, boolean) is
  'La case d’un devis dans « Mes devis » : brouillon, a_ranger, accepte, refuse, a_modifier, sans_suite, '
  'en_attente. Pure : le jour est un paramètre. Section 57.1 (lot 2c, étape 2c-5a).';

create or replace function public.rangement_de(p_statut text, p_a_ranger boolean, p_remis timestamptz,
                                               p_validite integer, p_jour date, p_suite text,
                                               p_accord_le date, p_accord_moyen text, p_note_le timestamptz,
                                               p_plus_recente jsonb, p_fait_suite_a jsonb)
returns jsonb
language sql
immutable
set search_path = public
set timezone = 'UTC'
as $$
  select jsonb_build_object(
           'zone', public.zone_de(p_statut, p_a_ranger, p_suite, v.fin, p_jour, v.plus_recente),
           'jour', p_jour,
           'jour_du_devis', (p_remis at time zone 'Europe/Paris')::date,
           'fin_validite', v.fin,
           'zone_sans_reponse', public.zone_de(p_statut, p_a_ranger, null, v.fin, p_jour, v.plus_recente),
           'suite', case when p_suite is null then null
                         else jsonb_build_object('suite', p_suite, 'accord_le', p_accord_le,
                                                 'accord_moyen', p_accord_moyen, 'note_le', p_note_le,
                                                 'accord_tardif', coalesce(p_accord_le > v.fin, false)) end,
           'version_plus_recente', p_plus_recente,
           'fait_suite_a', p_fait_suite_a)
    from (select public.fin_de_validite(p_remis, p_validite) as fin,
                 (p_plus_recente ->> 'statut') = 'remis' as plus_recente) v
$$;

revoke all on function public.rangement_de(text, boolean, timestamptz, integer, date, text, date, text,
                                           timestamptz, jsonb, jsonb) from public, anon;

grant execute on function public.rangement_de(text, boolean, timestamptz, integer, date, text, date, text,
                                              timestamptz, jsonb, jsonb) to authenticated;

comment on function public.rangement_de(text, boolean, timestamptz, integer, date, text, date, text,
                                        timestamptz, jsonb, jsonb) is
  'L’objet « rangement » d’un devis (sa case, le jour, la fin de validité, la case sans réponse, la réponse '
  'notée et ses dates, les liens de version), pour la liste et la fiche. Pure. Section 57.1 (lot 2c, étape 2c-5a).';

create table if not exists public.devis_suites (
  devis_id     uuid        primary key,
  pro_id       uuid        not null,
  suite        text        not null,
  accord_le    date,
  accord_moyen text,
  note_le      timestamptz not null,
  foreign key (devis_id, pro_id) references public.devis (id, pro_id) on delete cascade
);

create index if not exists idx_devis_suites_pro on public.devis_suites (pro_id);

do $pose_devis_suite_check$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'devis_suite_check' and conrelid = 'public.devis_suites'::regclass
  ) then
    alter table public.devis_suites add constraint devis_suite_check
      check (suite in ('accepte', 'refuse', 'a_modifier'));
  end if;
end
$pose_devis_suite_check$;

do $pose_devis_suite_accord_check$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'devis_suite_accord_check' and conrelid = 'public.devis_suites'::regclass
  ) then
    alter table public.devis_suites add constraint devis_suite_accord_check
      check ((suite = 'accepte' and accord_le is not null and accord_moyen is not null)
          or (suite <> 'accepte' and accord_le is null and accord_moyen is null));
  end if;
end
$pose_devis_suite_accord_check$;

do $pose_devis_suite_moyen_check$
begin
  if not exists (
    select 1 from pg_constraint
     where conname = 'devis_suite_moyen_check' and conrelid = 'public.devis_suites'::regclass
  ) then
    alter table public.devis_suites add constraint devis_suite_moyen_check
      check (accord_moyen is null or accord_moyen in ('message', 'papier', 'oral', 'autre'));
  end if;
end
$pose_devis_suite_moyen_check$;

comment on table public.devis_suites is
  'La réponse du client à un devis validé, NOTÉE PAR L’ARTISAN (accepte, refuse, a_modifier) : son '
  'classement, jamais une preuve. Une ligne au plus par devis ; en attente = aucune ligne. note_le posée '
  'par la base. Section 57.2 (lot 2c, étape 2c-5a).';

alter table public.devis_suites enable row level security;

do $politique57$
begin
  if not exists (
    select 1 from pg_policies
     where schemaname = 'public' and tablename = 'devis_suites'
       and policyname = 'mes reponses de devis'
  ) then
    create policy "mes reponses de devis" on public.devis_suites
      for all to authenticated
      using (pro_id in (select public.mes_entreprises()))
      with check (pro_id in (select public.mes_entreprises()));
  end if;
end
$politique57$;

revoke all on public.devis_suites from anon;

revoke all on public.devis_suites from authenticated;

grant select, delete on public.devis_suites to authenticated;

grant insert (devis_id, pro_id, suite, accord_le, accord_moyen) on public.devis_suites to authenticated;

grant update (suite, accord_le, accord_moyen) on public.devis_suites to authenticated;

create or replace function public.tient_la_suite_du_devis()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_jour       date;
  v_statut     text;
  v_remis      timestamptz;
  v_chemin     text;
  v_jour_devis date;
  v_borne      text;
begin
  v_jour := (now() at time zone 'Europe/Paris')::date;
  if tg_op = 'UPDATE' then
    new.devis_id := old.devis_id;
    new.pro_id := old.pro_id;
  end if;
  select d.statut, d.remis_le, f.document_chemin
    into v_statut, v_remis, v_chemin
    from public.devis d
    left join public.devis_figes f on f.devis_id = d.id
   where d.id = new.devis_id and d.pro_id = new.pro_id;
  if not found or v_statut is distinct from 'remis' then
    raise exception 'On ne note la réponse que d’un devis validé. Rien n’a été enregistré.'
      using errcode = 'OP035', detail = 'non_valide';
  end if;
  if v_chemin is null then
    raise exception 'Le document de ce devis n’est pas encore rangé : rangez-le d’abord, puis notez la réponse de votre client. Rien n’a été enregistré.'
      using errcode = 'OP035', detail = 'non_range';
  end if;
  if new.suite is distinct from 'accepte' then
    new.accord_le := null;
    new.accord_moyen := null;
  else
    v_jour_devis := (v_remis at time zone 'Europe/Paris')::date;
    v_borne := public.borne_de_l_accord(v_jour_devis, new.accord_le, v_jour);
    if v_borne = 'avant' then
      raise exception 'Cette date est avant celle du devis (le %) : choisissez une autre date. Rien n’a été enregistré.',
        to_char(v_jour_devis, 'DD/MM/YYYY')
        using errcode = 'OP035', detail = 'avant';
    elsif v_borne = 'futur' then
      raise exception 'Cette date est après aujourd’hui : choisissez une autre date. Rien n’a été enregistré.'
        using errcode = 'OP035', detail = 'futur';
    end if;
  end if;
  new.note_le := clock_timestamp();
  return new;
end;
$$;

create or replace trigger trg_tient_la_suite_du_devis
  before insert or update on public.devis_suites
  for each row execute function public.tient_la_suite_du_devis();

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
                             s.suite, s.accord_le, s.accord_moyen, s.note_le, null, null)
    into v_rangement
    from (select (now() at time zone 'Europe/Paris')::date as jour) j
   cross join public.devis d
    left join public.devis_figes f on f.devis_id = d.id
    left join public.devis_suites s on s.devis_id = d.id
   where d.id = p_devis
     and public.est_mon_entreprise(d.pro_id);
  if not found then
    raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.'
      using errcode = 'OP027';
  end if;
  return v_rangement;
end;
$$;

revoke all on function public.rangement_du_devis(uuid) from public, anon;

grant execute on function public.rangement_du_devis(uuid) to authenticated;

comment on function public.rangement_du_devis(uuid) is
  'Le rangement d’un devis de l’entreprise de l’appelant (sa case, la fin de validité, la réponse notée), '
  'pour sa fiche ; OP027 sinon. Security invoker : la RLS tient. Section 57.5 (lot 2c, étape 2c-5a).';

create or replace function public.mes_devis_en_liste(p_limite integer default 201)
returns table (devis jsonb, etat text)
language sql
stable
security invoker
set search_path = public
as $$
  with b as (
    select x.*, public.zone_de(x.statut, x.a_ranger, x.suite, x.fin, x.jour, null) as zone
      from (select d, d.id, d.statut, d.remis_le, d.modifie_le, d.validite_jours,
                   s.suite, s.accord_le, s.accord_moyen, s.note_le, j.jour,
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
                                                                  c.suite, c.accord_le, c.accord_moyen, c.note_le, null, null),
                                 'totaux', t.totaux) as devis,
         case when c.statut = 'brouillon' then 'brouillon' when c.a_ranger then 'a_ranger' else 'valide' end as etat
    from c cross join t
   where c.rang <= 28
   order by array_position(array['a_ranger', 'brouillon', 'en_attente', 'a_modifier', 'accepte', 'refuse', 'sans_suite'], c.zone),
            c.rang
   limit least(greatest(coalesce(p_limite, 201), 1), 201)
$$;

revoke all on function public.mes_devis_en_liste(integer) from public, anon;

grant execute on function public.mes_devis_en_liste(integer) to authenticated;

comment on function public.mes_devis_en_liste(integer) is
  'Les devis de l’entreprise de l’appelant, chacun avec son état (a_ranger, brouillon, valide), son rangement '
  '(sa case, la fin de validité, la réponse notée) et le nombre de chaque case ; rangés par case (à ranger, '
  'brouillons, en attente, à modifier, acceptés, refusés, sans suite), 28 au plus par case, 201 au plus. '
  'Security invoker : la RLS tient. Section 57.6 (lot 2c, étape 2c-5a ; née en 56.4, 2c-3b-3).';

create or replace function public.mes_donnees()
returns jsonb
language sql
stable
security invoker
set search_path = public
as $$
  /* `materialized` : sans lui, PostgreSQL déplie la sous-requête et
     recopie l'APPEL de la fonction dans chacune des neuf clés qui la
     lisent — neuf fois le même travail. Mesuré avec 300 000 messages
     reçus : 5,3 s au lieu de 0,6 s. */
  with s as materialized (select public.mes_donnees_sans_masquage() as j)
  select jsonb_build_object(
    'export_du', now(),
    /* Passe par mon_compte() (section 18) et non par un `to_jsonb(u)`
       direct : `mes_donnees()` s'exécute avec les droits de l'appelant, et
       depuis que les colonnes sensibles de `public.users` lui sont fermées,
       lire la ligne entière échouerait — l'export RGPD reviendrait vide ou
       en erreur, pour la meilleure des raisons. */
    'compte',    (select to_jsonb(public.mon_compte())),
    /* Par `ma_fiche_pro()` (section 53.2), pour la même raison que
       `mon_compte()` : à l'étape M2, huit colonnes de la fiche se ferment,
       et un `to_jsonb(p)` direct ferait échouer TOUT l'export. */
    'fiche_professionnelle',
                 (select to_jsonb(p) from public.ma_fiche_pro() p),
    'publications',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.posts x where x.author_id = auth.uid()), '[]'::jsonb),
    'commentaires',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.comments x where x.author_id = auth.uid()), '[]'::jsonb),
    'avis_laisses',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.reviews x where x.author_id = auth.uid()), '[]'::jsonb),
    'demandes',  coalesce((select jsonb_agg(to_jsonb(x)) from public.demandes x where x.client_id = auth.uid()), '[]'::jsonb),
    'annonces',  coalesce((select jsonb_agg(to_jsonb(x)) from public.annonces_pro x where x.auteur_id = auth.uid()), '[]'::jsonb),
    /* LES DEMANDES DE DEVIS, DES DEUX CÔTÉS — et c'est pour cela que la clé
       a changé de nom au lot 1 (21/10/2026). Elle s'appelait `devis` : or
       elle ne porte pas des devis, elle porte des DEMANDES (`quote_requests`),
       celles que le particulier a ENVOYÉES et celles que l'artisan a REÇUES,
       exactement comme `rappels` et `urgences`. Le nom proposé par le plan,
       « demandes reçues », aurait écrit une chose fausse dans l'export d'un
       particulier. Les devis eux-mêmes sont plus bas, sous `devis_emis`. */
    'demandes_de_devis', s.j -> 'demandes_de_devis',
    'rappels',   s.j -> 'rappels',
    /* MES messages, TOUS — sans le masquage d'un blocage (section 53.7). */
    'messages',  s.j -> 'messages',
    'abonnements',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.follows x where x.follower_id = auth.uid()), '[]'::jsonb),
    'personnes_bloquees',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.blocages x where x.bloqueur_id = auth.uid()), '[]'::jsonb),
    /* Colonne par colonne : `traite_par` et `note` sont fermées (section
       53.4), et un `to_jsonb(x)` ferait échouer tout l'export. */
    'signalements_deposes',
                 coalesce((select jsonb_agg(jsonb_build_object(
                             'id', x.id, 'cible_type', x.cible_type, 'cible_id', x.cible_id,
                             'motif', x.motif, 'details', x.details, 'statut', x.statut,
                             'created_at', x.created_at, 'traite_at', x.traite_at)
                             order by x.created_at, x.id)
                             from public.signalements x where x.auteur_id = auth.uid()), '[]'::jsonb),
    'publications_vues',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.post_vues x where x.spectateur_id = auth.uid()), '[]'::jsonb),
    'chantiers', coalesce((select jsonb_agg(to_jsonb(x)) from public.chantiers x where x.pro_id = auth.uid()), '[]'::jsonb),
    -- Ce que MON agent a fait pour moi : c'est une donnée personnelle sur
    -- moi, donc elle entre dans l'export de l'article 15. Et c'est aussi
    -- ce que le §23 appelle « la possibilité de consulter l'historique ».
    'journal_ia', coalesce((select jsonb_agg(to_jsonb(x)) from public.journal_ia x where x.user_id = auth.uid()), '[]'::jsonb),
    /* MON CARNET DE CLIENTS — et ce n'est PAS l'article 15.
       Ces lignes ne me concernent pas : elles concernent des tiers, dont je
       suis le responsable de traitement et dont Opus n'est que le
       sous-traitant. Ce que l'article 28 impose alors à Opus, c'est de
       m'AIDER à répondre aux demandes de ces personnes (28.3.e) et de me
       RENDRE leurs données au terme (28.3.g) — sinon mon carnet est enfermé
       dans Opus, et c'est exactement la raison pour laquelle on hésite à y
       écrire son premier client. Deux fondements différents, un seul
       export : c'est plus honnête que deux boutons dont personne ne
       comprendrait la différence. */
    'clients_de_mon_entreprise',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.clients x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* MON ENTREPRISE, telle que le répertoire l'a décrite (section 45.3) :
       TOUTES les lignes de ma fiche, retirées comprises. Une identité
       retirée me concerne encore — c'est MOI qu'on a désigné comme son
       ancien titulaire, et je dois pouvoir le lire. */
    'entreprise_registre',
                 coalesce((select jsonb_agg(to_jsonb(x)) from public.entreprise_registre x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* MES INFORMATIONS DE DEVIS (section 46) — et c'est l'article 15 : ce
       sont des données sur MOI. Pour un entrepreneur individuel, son
       assureur, ses conditions et ses tarifs sont des données personnelles.
       Des clés qui ne se confondent avec rien : `mes_assurances_
       professionnelles` et non `assurances`, que le lot 2 emploiera pour
       les assurances figées d'un devis remis ; `mes_tarifs` et non
       `tarifs`, qui désignera un jour les tarifs PUBLICS. (Les DEMANDES de
       devis sont plus haut, sous `demandes_de_devis` : renommée au lot 1.) */
    'mon_entreprise',
                 (select to_jsonb(x) from public.emetteur x where x.pro_id = auth.uid()),
    'mes_assurances_professionnelles',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                             from public.emetteur_assurances x where x.pro_id = auth.uid()), '[]'::jsonb),
    'mes_tarifs',
                 (select to_jsonb(x) from public.tarifs_pro x where x.pro_id = auth.uid()),
    /* MON N° DE TVA reconnu par VIES, ou DÉCLARÉ SUR L'HONNEUR (section 48,
       2b-2) : pour un entrepreneur individuel, c'est une donnée personnelle
       — il désigne une personne. Une déclaration s'exporte avec son texte et
       sa date, mais SANS `reconnu_le` ni `vies_le` : l'export ne dit jamais
       « reconnu » pour un numéro que VIES n'a pas reconnu. Une preuve `vies`
       qui porte une ancienne déclaration garde les deux dates, et la
       déclaration jointe. */
    'mon_numero_de_tva',
                 (select case when x.source = 'declaration'
                              then to_jsonb(x) - 'reconnu_le' - 'vies_le'
                              else to_jsonb(x) end
                    from public.preuves_tva x where x.pro_id = auth.uid()),
    /* MA DISPONIBILITÉ AUX URGENCES (section 10) — l'article 15 : mon métier
       d'urgence, mon rayon, mon délai, et trois colonnes mortes, toujours à 0.
       Mes TARIFS sont dans `mes_tarifs`, colonnes de la section 47 comprises. */
    'ma_disponibilite_urgences',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.metier_key)
                             from public.sos_availability x
                            where x.professional_id = auth.uid()), '[]'::jsonb),
    /* MES URGENCES, des deux côtés — comme 'demandes_de_devis' et 'rappels' plus haut :
       pour le particulier, c'est SA demande (adresse, détails, coordonnées) ;
       pour l'artisan, ce qu'on lui a adressé. Elles manquaient depuis le
       premier jour. `sos_requests` n'a aucun droit de colonne : `to_jsonb(x)`
       ne tombe pas dans le piège de `mon_compte()`. */
    'urgences',  s.j -> 'urgences',
    /* Mes demandes de compte professionnel, avec leur message libre et la
       note de l'administration : c'est ce qu'on a écrit sur moi. Colonne
       par colonne, et pas `to_jsonb(x)` : depuis le 15/10, `traitee_par`
       (l'identité de l'administrateur) est fermée au client par un droit
       de colonne, et lire la ligne entière ÉCHOUERAIT — tout l'export
       avec. C'est le piège de `mon_compte()`, section 18. */
    'demandes_pro',
                 coalesce((select jsonb_agg(jsonb_build_object(
                             'id', x.id, 'siret', x.siret, 'motif', x.motif,
                             'entreprise', x.entreprise, 'metiers', x.metiers,
                             'message', x.message, 'justificatif', x.justificatif,
                             'statut', x.statut, 'note', x.note,
                             'created_at', x.created_at, 'traitee_le', x.traitee_le)
                             order by x.created_at)
                             from public.demandes_pro x where x.compte_id = auth.uid()), '[]'::jsonb),
    /* MES DEVIS (section 49), leurs lignes et leur ventilation — DEUX
       fondements, dits justes. Pour ce qui concerne l'artisan PERSONNE
       PHYSIQUE (un entrepreneur individuel), ses prix et ses brouillons sont
       des données sur lui : l'article 15. Pour une société, ses prix ne sont
       pas des données personnelles : l'export reste alors un engagement
       d'Opus. Et pour ce qui concerne ses CLIENTS — la fiche qu'un devis
       désigne, un lieu d'exécution qui est souvent un domicile —, c'est
       l'article 28 : aider l'artisan à répondre aux demandes de ces
       personnes (28.3.e) et lui rendre leurs données au terme (28.3.g).
       La ventilation sort EN ENTIER, ses lignes à zéro comprises : elles
       existent en base (un taux disparu reste à zéro), et un export ne
       trie pas ce qu'il rend. Les lignes dans l'ordre du devis : `ordre`,
       puis `id`, la seule façon de les ranger. */
    'devis_emis',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.devis x where x.pro_id = auth.uid()), '[]'::jsonb),
    'devis_lignes',
                 coalesce((select jsonb_agg(to_jsonb(l) order by l.devis_id, l.ordre, l.id)
                             from public.devis_lignes l
                             join public.devis d on d.id = l.devis_id
                            where d.pro_id = auth.uid()), '[]'::jsonb),
    'devis_tva',
                 coalesce((select jsonb_agg(to_jsonb(t) order by t.devis_id, t.taux_tva_centiemes desc)
                             from public.devis_tva t
                             join public.devis d on d.id = t.devis_id
                            where d.pro_id = auth.uid()), '[]'::jsonb),
    /* MA BASE DE POSTES (section 50) — les DEUX fondements de `devis_emis`,
       et pour la même raison. Pour l'artisan PERSONNE PHYSIQUE, ses phrases
       et ses prix de référence sont des données sur lui : l'article 15 ; pour
       une société, l'export reste un engagement d'Opus. Et une phrase est le
       texte libre de l'artisan, qui peut NOMMER un client (« … chez Mme X ») :
       pour cette personne-là, c'est l'article 28 — aider l'artisan à
       répondre à sa demande (28.3.e) et lui rendre ses données (28.3.g).
       Une phrase survit au devis et à la fiche du client : c'est ICI qu'elle
       se retrouve. `to_jsonb(x)` emporte aussi `cle_rapprochement`, une
       valeur calculée, rendue telle quelle : cette fonction rend des LIGNES,
       pas une liste de colonnes, et un export qui omettrait une colonne de
       la table ne serait plus « tout ». */
    'ma_base_de_postes',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.base_postes x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* L'HISTORIQUE DE MES REMISES EN AVANT (lot S-c, section 52.9) : leur
       date, et la publication tant qu'elle existe. La date de la dernière,
       elle, est déjà dans `publications` (`remonte_le`). */
    'mes_remontees',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.remontee_le, x.id)
                             from public.remontees x where x.auteur_id = auth.uid()), '[]'::jsonb)
  ) || jsonb_build_object(
    /* LE LOT S-d (30/10/2026) — ce qui manquait. D'abord ce que la RLS
       cacherait à tort (section 53.7). */
    'conversations',                   s.j -> 'conversations',
    'messages_recus',                  s.j -> 'messages_recus',
    'reponses_recues_a_mes_annonces',  s.j -> 'reponses_recues_a_mes_annonces',
    'reponses_recues_a_mes_demandes',  s.j -> 'reponses_recues_a_mes_demandes',
    'commentaires_recus',              s.j -> 'commentaires_recus',
    'avis_recus',                      s.j -> 'avis_recus',
    'signalements_visant_mes_contenus', s.j -> 'signalements_visant_mes_contenus',
    'decisions_de_l_administration',   s.j -> 'decisions_de_l_administration',
    'metadonnees_d_inscription',       s.j -> 'metadonnees_d_inscription',
    /* Puis ce que les politiques laissent lire à la personne elle-même. */
    'mes_j_aime',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                             from public.post_likes x where x.user_id = auth.uid()), '[]'::jsonb),
    'publications_enregistrees',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                             from public.saved_posts x where x.user_id = auth.uid()), '[]'::jsonb),
    'partenariats',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at)
                             from public.professional_partners x
                            where x.professional_id = auth.uid() or x.partner_id = auth.uid()), '[]'::jsonb),
    'reponses_que_j_ai_ecrites',
                 jsonb_build_object(
                   'demandes', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                                           from public.demande_reponses x
                                          where x.professional_id = auth.uid()), '[]'::jsonb),
                   'annonces', coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                                           from public.annonce_reponses x
                                          where x.professional_id = auth.uid()), '[]'::jsonb)),
    'mes_demandes_de_metier',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.metier_demandes x where x.professional_id = auth.uid()), '[]'::jsonb),
    'mes_specialites_proposees',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.specialites_proposees x where x.propose_par = auth.uid()), '[]'::jsonb),
    /* MES LIEUX DE DÉPÔT DES DÉCHETS (section 46.2 bis, lot 2b-5) : les
       déchèteries, plateformes ou collecteurs que l'artisan a rangés dans
       « Mon entreprise ». Pour un artisan PERSONNE PHYSIQUE, ce qu'il y
       range dit où il travaille : l'article 15. Les SIENS seulement, triés
       comme l'écran les lit (`created_at, id`). Les lieux CHOISIS dans un
       devis voyagent déjà avec lui, sous `devis_emis` (`dechets_lieux`). */
    'mes_lieux_de_depot',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.emetteur_lieux_depot x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* MES SIGNES DE QUALITÉ (section 46.2 ter, lot 2b-6) : le label RGE
       que l'artisan a rangé dans « Mon entreprise » — l'organisme,
       l'intitulé, le numéro, les travaux couverts, la date de fin, le
       chemin du certificat. Pour un artisan PERSONNE PHYSIQUE, ce qu'il y
       range parle de lui : l'article 15. Les SIENS seulement, triés comme
       l'écran les lit (`created_at, id`). */
    'mes_signes_de_qualite',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.emetteur_labels x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* MES SOUS-TRAITANTS (section 46.2 quater, lot 2b-6) : des données sur
       des TIERS — d'autres entreprises —, rangées par l'artisan sous sa
       responsabilité, comme son carnet de clients. Elles reviennent à
       l'artisan qui demande SES données, jamais au sous-traitant, qui n'a
       pas de compte ici. Triés comme l'écran les lit (`created_at, id`).
       Les sous-traitants CHOISIS dans un devis voyagent déjà avec lui, sous
       `devis_emis` (`energie_sous_traitants`). */
    'mes_sous_traitants',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.created_at, x.id)
                             from public.emetteur_sous_traitants x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* MES DEVIS VALIDÉS (section 55, lot 2c-3b-1) : le bloc figé de chacun
       — la photo de ce qui a été validé, son empreinte, le statut d'Opus du
       jour, les versions de sa page —, et la numérotation (le dernier rang
       donné, par année). Les quatre colonnes nouvelles du devis (le numéro,
       la date) voyagent déjà avec lui, sous `devis_emis`. */
    'mes_devis_valides',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.devis_id)
                             from public.devis_figes x where x.pro_id = auth.uid()), '[]'::jsonb),
    'numerotation_de_mes_devis',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.annee)
                             from public.devis_compteurs x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* LES RÉPONSES QUE J'AI NOTÉES SUR MES DEVIS (section 57, lot 2c-5a) :
       « accepté », « refusé », « modifications demandées », le jour et la
       façon d'un accord, et le moment de la note. C'est MON classement —
       une donnée de l'artisan, comme `devis_emis` ; pour son client, ce que
       l'article 28 impose (l'aider, lui rendre ses données). Triées comme
       elles ont été notées (`note_le`, puis le devis). */
    'reponses_a_mes_devis',
                 coalesce((select jsonb_agg(to_jsonb(x) order by x.note_le, x.devis_id)
                             from public.devis_suites x where x.pro_id = auth.uid()), '[]'::jsonb),
    /* Bornée : d'autres la remplissent (un « j'aime », un commentaire). */
    'mes_notifications', s.j -> 'mes_notifications',
    'limites_de_l_export',             s.j -> 'limites'
  )
  from s
$$;

revoke all on function public.mes_donnees() from public, anon;

grant execute on function public.mes_donnees() to authenticated;

do $droits$
declare
  t record;
begin
  for t in
    select c.oid::regclass as nom
      from pg_class c
      join pg_namespace n on n.oid = c.relnamespace
     where n.nspname = 'public'
       and c.relkind in ('r', 'p', 'v', 'm', 'f')
  loop
    execute format('revoke truncate, references, trigger on %s from anon, authenticated', t.nom);
    if current_setting('server_version_num')::int >= 170000 then
      execute format('revoke maintain on %s from anon, authenticated', t.nom);
    end if;
  end loop;
  execute 'alter default privileges for role postgres in schema public '
       || 'revoke truncate, references, trigger on tables from anon, authenticated';
  if current_setting('server_version_num')::int >= 170000 then
    execute 'alter default privileges for role postgres in schema public '
         || 'revoke maintain on tables from anon, authenticated';
  end if;
end
$droits$;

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
$texte_2c5a$;
begin
  if md5(v_texte) <> '979801fd2be83d0db6393734a0bd30d4' then
    raise exception 'Migration 2c-5a REFUSÉE : le texte reçu n’est pas celui qui a été simulé (md5 %). Rien n’a été appliqué.', md5(v_texte);
  end if;
  execute v_texte;
end
$garde_2c5a$;
