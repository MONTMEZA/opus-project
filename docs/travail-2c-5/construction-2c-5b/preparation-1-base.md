# 2c-5b — préparation, angle 1 : LA BASE

Écrit le 29/12/2026, avant la construction de « Faire une nouvelle version ».
**Rien n'est construit** : aucun fichier de `src/`, `scripts/` ni `supabase/`
n'a changé. Le cahier relu : `../6-cahier-v2.md` (§3.3, §4.6, §4.8 à §4.12,
§9.2) ; le code relu : `supabase/schema.sql` d'aujourd'hui (21 384 lignes,
celui de la migration A de 2c-5a, inchangé de `bef30c6` à `1b5bb65`).

**Comment lire** : **MESURÉ** (joué ici, la méthode est dite), **LU**
(`fichier:ligne` d'aujourd'hui), **DÉDUIT**. Sans autre mention, une ligne
« LU l. n » parle de `supabase/schema.sql`, et une mesure vient d'une grappe
PostgreSQL 16.15 privée (une socket, aucun port) où `local-prelude.sql` puis le
schéma portant le prototype ont été rejoués trois fois : 0 erreur. Elle est
arrêtée et effacée. La vraie base (PostgreSQL 17.12) n'a été que LUE, par sa
forme (§8.1).

Les comptes des essais étaient des comptes inventés, aux SIRET fictifs, dans
cette grappe seulement.

---

## 0. En bref : ce que le constructeur doit changer au cahier

| n° | ce que le cahier prévoit | ce qui est mesuré ou lu | ce qu'il faut faire | § |
|---|---|---|---|---|
| **B1** | `refaire_devis` lit l'ancien « sous la RLS », sans verrou | l'ancien supprimé pendant la copie : la nouvelle version reste, **avec 0 ligne** (MESURÉ) | tenir l'ancien `for key share` avant de copier | 4.3 |
| **B2** | rien sur le départ du compte | `refaire_devis` contre `preparer_suppression_compte()` : **40P01** (MESURÉ) — la famille de CON-1 | prendre d'abord la fiche `for key share`, comme `valider_devis` | 4.3 |
| **B3** | OP017 relevé en OP036 `demande_pleine` | au 20e devis d'une demande, un double appui fait refuser à tort le second appel, alors que la version vient de naître (MESURÉ) | relire la version existante avant TOUT refus rattrapé, pas seulement sur 23505 | 4.3 |
| **B4** | `acompte_a_la_signature` et `chantier_neuf_conso` recopiées VIDES | un `false` choisi (« Dès le 8e jour ») disparaîtrait ; pour un client « pour son entreprise », la page change (DROIT-6) et rien ne le dit | ne vider que `true` : `nullif(x, true)` | 3 |
| **B5** | `refaire_devis` rend `{ id, existante, … }` | la version existante peut être déjà **validée** ; et au second appel les trois « non repris » manquent (la réponse perdue les perd pour toujours) | rendre aussi `statut`, et calculer les trois faits en comparant ancien et neuf, à CHAQUE appel | 2, 4.1 |
| **B6** | « `parite-cas-instantane` ne bouge qu'en 2c-5c » (§4.11) | elle rougit dès 2c-5b : `cas-instantane.json` range la ligne `devis` entière, donc trois clés vides de plus dans ses 36 cas (MESURÉ, et rien d'autre) | la régénérer, en le disant | 6 |
| **B7** | essais 49, 49-conditions et 51d : « rendent ce qu'ils rendaient » | ils rougissent (MESURÉ) : 55 colonnes, 47 contraintes, deux listes de fonctions, une de déclencheurs, une de droits | changer l'attendu ÉCRIT, puis figer | 6 |
| **B8** | la phrase OP036 `blocage` : « … une personne avec qui un blocage existe… » | OP020 et OP031 évitent EXPRÈS de nommer un blocage (LU l. 2590, l. 20044) | une phrase au modèle d'OP031 (proposée §5) — à montrer au propriétaire | 5 |
| **B9** | le déclencheur et la fonction « dans la section 49 » | leurs corps nomment `devis_suites`, née 7 000 lignes plus bas (57.2) | les colonnes, la contrainte, l'index et le droit en 49, EN PLACE ; le déclencheur et la fonction dans une **section 58** neuve, entre la 57 et l'export | 2 |
| **B10** | OP036 `ancien_accepte` : l'artisan l'apprend en validant | rien ne le dit avant (aucun motif, MESURÉ) | facultatif, prouvé et sans coût : `fait_suite_a` porte `accepte` ; l'écran le dit dès la saisie | 2.4 |

Et ce que le cahier annonçait et qui TIENT : `tient_le_devis`,
`fige_le_devis`, `valider_devis` et tout le figeage ne changent pas ;
`zone_de` et `rangement_de` sont DÉJÀ prêts (leurs deux paramètres `jsonb`
existent, LU l. 20421-20565 : seules les deux fonctions qui les appellent
changent) ; aucune fonction `security definer` ; l'ordre des déclencheurs est
celui qu'il déduisait ; aucune ligne existante réécrite ; **aucun blocage**.

---

## 1. Où en est le schéma d'aujourd'hui (LU)

| quoi | où |
|---|---|
| la table `devis` (52 colonnes au total) | l. 13611 ; 49.4 octies (annee, rang, numero, remis_le) l. 14224 |
| les contraintes de `devis` (30) | 49.5, l. 14257 ; `devis_statut_check`, `devis_remis_check`, `devis_totaux_check` l. 14340-14370 |
| l'horloge (`generation`, OP015, OP016) | 49.5 bis, l. 14688 |
| `tient_le_devis` · le lien et le blocage (OP013, OP017, OP020) | 49.6, l. 14837 · 49.6 bis, l. 15417 |
| les droits de colonne | 49.7, l. 15677 ; les `grant` l. 15815-15850 |
| les index | 49.8, l. 15855 |
| le figeage · `valider_devis` | 55.5, l. 19710 · 55.7, l. 19898 |
| la réponse du client : la table, le déclencheur | 57.2, l. 20566 · 57.4, l. 20662 |
| `rangement_du_devis` · `mes_devis_en_liste` | 57.5, l. 20745 · 57.6, l. 20799 |
| l'export · le balayage des portes | 42, l. 20903 · 43, l. 21283 |

**Les codes pris** (LU) : jusqu'à **OP035** (57.4 : `non_valide`, `non_range`,
`avant`, `futur`). **OP036 est libre** ; après 2c-5b, le prochain sera OP037.

**La numérotation des sections** : 58 est libre. Une section ajoutée s'insère
AVANT l'export (42) et le balayage (43), qui restent les derniers.

---

## 2. Le SQL prototype, complet et prouvé

Tout ce qui suit a tourné tel quel. Il ne contient aucune barre oblique
inverse, et aucune ligne qui commence par `drop`, `delete` ou `truncate`. (La
forme rejouable de la contrainte, `drop constraint if exists` puis `add`, ne
sert qu'à `schema.sql` : la migration la remplace, §7.)

### 2.1 Dans la section 49, EN PLACE

```sql
-- 49.4 nonies, juste avant 49.5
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

-- 49.5, juste avant `devis_totaux_check`
alter table public.devis drop constraint if exists devis_remplace_check;
alter table public.devis add constraint devis_remplace_check
  check ((remplace_id is null and remplace_numero is null and remplace_jour is null)
      or (remplace_id is not null and remplace_numero is not null and remplace_jour is not null
          and remplace_id <> id));

-- 49.7 : `remplace_id` entre dans le SEUL `grant insert (…)` de `devis`,
--        entre `energie_sous_traitants` et `generation`. Jamais dans `update`.

-- 49.8, à côté d'`idx_devis_numero`
create unique index if not exists idx_devis_remplace on public.devis (remplace_id) where remplace_id is not null;
```

L'index unique ne porte pas `pro_id`, et c'est sans danger : le déclencheur
exige que l'ancien soit au même `pro_id` (MESURÉ : B qui insère un
`remplace_id` de A reçoit OP036 `non_valide`, la même réponse que pour un
devis inventé ; aucun oracle).

### 2.2 La section 58 (neuve, après la 57, avant l'export)

```sql
-- ==========================================================================
--  58. « FAIRE UNE NOUVELLE VERSION » D'UN DEVIS VALIDÉ (lot 2c, étape 2c-5b)
-- ==========================================================================

-- --------------------------------------------------------------------------
--  58.1 Le lien vers l'ancien — un déclencheur À PART (`tient_le_devis` et
--  `fige_le_devis` ne changent pas). Son nom le range entre
--  `trg_fige_le_devis` et `trg_tient_le_devis`.
-- --------------------------------------------------------------------------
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

-- --------------------------------------------------------------------------
--  58.2 `refaire_devis` — un devis validé recopié en un brouillon neuf.
-- --------------------------------------------------------------------------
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
              raise exception 'La demande liée à ce devis a déjà vingt devis : la nouvelle version ne peut pas y être liée. Faites plutôt un nouveau devis. Rien n’a été préparé.'
                using errcode = 'OP036', detail = 'demande_pleine';
            when 'OP020' then
              raise exception 'Ce devis est lié à une personne avec qui un blocage existe : la nouvelle version ne peut pas lui être liée. Rien n’a été préparé.'
                using errcode = 'OP036', detail = 'blocage';
            else
              raise;
          end case;
        end if;
    end;
  end if;

  -- 7. La même réponse pour une version neuve et une version existante : ce
  --    que l'ancien avait et que la nouvelle n'a pas se RELIT.
  select jsonb_build_object('id', n.id, 'statut', n.statut, 'existante', v_existante,
           'neuf_non_recopie', coalesce(o.chantier_neuf_conso is true and n.chantier_neuf_conso is not true, false),
           'urgences_retirees', greatest((select count(*) from public.devis_lignes l where l.devis_id = o.id and l.urgence)
                                       - (select count(*) from public.devis_lignes l where l.devis_id = n.id and l.urgence), 0),
           'signature_retiree', coalesce(o.acompte_a_la_signature is true and n.acompte_a_la_signature is not true, false))
    into v_rendu
    from public.devis n left join public.devis o on o.id = n.remplace_id
   where n.id = v_version;
  return v_rendu;
end;
$$;
revoke all on function public.refaire_devis(uuid, uuid) from public, anon;
grant execute on function public.refaire_devis(uuid, uuid) to authenticated;
```

À ajouter par la construction : le `comment on function` des deux, au modèle
de la section 57. Le balayage de la section 43 retire tout droit sur la
fonction de déclencheur (MESURÉ : `anon` et `authenticated` ne l'appellent
pas).

**Pourquoi chaque étape** :

| étape | la raison |
|---|---|
| 0, la fiche d'abord | B2 : même ordre que `valider_devis` et `preparer_suppression_compte()` |
| 1, l'existante d'abord | deux appuis, deux appareils, une réponse perdue : la même version, quel que soit `p_nouveau` |
| 2, l'ancien `for key share` | B1 ; il ne gêne ni la note d'une réponse ni une autre copie, qui prennent le même verrou partagé (DÉDUIT) |
| `coalesce(p_nouveau, gen_random_uuid())` | un `p_nouveau` vide ne rend pas une erreur `not null` en anglais |
| 6, relire AVANT de refuser | B3 : le verrou consultatif d'OP017 fait attendre le second appel, qui compte alors le devis que le premier vient de créer |
| `else raise` (23505 sans version) | l'identifiant choisi est déjà celui d'un AUTRE devis : la phrase du 23505 (`erreurs.js`) ; seul un client modifié y arrive |
| 7, un seul retour | B5 : la même réponse au premier appel et au dixième |

### 2.3 `rangement_du_devis` (57.5) et `mes_devis_en_liste` (57.6), EN PLACE

Leur signature ne change pas (la leçon de la section 34). Trois ajouts : la
version qui remplace (`v`), l'ancien qu'il remplace (`a`), et le sixième
argument de `zone_de`. Dans la liste, `a` est jointe APRÈS la coupe à 28 par
case : elle ne coûte que pour ce qui s'affiche.

```sql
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
    into v_rangement
    from (select (now() at time zone 'Europe/Paris')::date as jour) j
   cross join public.devis d
    left join public.devis_figes f on f.devis_id = d.id
    left join public.devis_suites s on s.devis_id = d.id
    left join public.devis v on v.remplace_id = d.id and v.pro_id = d.pro_id
    left join public.devis a on a.id = d.remplace_id and a.pro_id = d.pro_id
   where d.id = p_devis
     and public.est_mon_entreprise(d.pro_id);
  if not found then
    raise exception 'Ce devis n’existe pas, ou il n’est pas le vôtre.'
      using errcode = 'OP027';
  end if;
  return v_rangement;
end;
$$;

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
```

### 2.4 Facultatif, prouvé : dire tôt que l'ancien a été noté accepté (B10)

Aujourd'hui l'artisan prépare sa nouvelle version, note entre-temps l'ancien
accepté, corrige son brouillon une demi-heure, et n'apprend le refus qu'en
touchant « Valider et numéroter ». Dans les DEUX fonctions ci-dessus :

```sql
    left join public.devis_suites sa on sa.devis_id = a.id
    -- et, à la fin de l'objet `fait_suite_a` :
    'existe', a.id is not null, 'accepte', coalesce(sa.suite = 'accepte', false)
```

MESURÉ : `accepte` passe de `false` à `true` quand la note est posée, dans la
fiche comme dans la liste ; fiche et liste égales sur 196 devis sur 196 ;
aucun coût visible à 5 000 devis (98 à 115 ms, contre 104 à 137 sans). La règle reste
dans la base (OP036) ; ceci ne fait que la DIRE plus tôt. À prendre si l'écran
s'en sert dans le même lot (sinon c'est une clé que personne ne lit).

---

## 3. La copie, colonne par colonne

### 3.1 `devis` : 52 colonnes aujourd'hui, 55 après

| sort | colonnes |
|---|---|
| **copiées (34)** | `pro_id`, `client_id`, `quote_request_id`, `sos_request_id`, `source`, `objet`, `lieu_adresse`, `lieu_code_postal`, `lieu_ville`, `delai_execution`, `retenue_garantie_centiemes`, `remise_centiemes`, `remise_centimes`, `acompte_centiemes`, `acompte_centimes`, `acompte_nature`, `validite_jours`, `pour_qui`, `pour_qui_client`, `chantier_neuf_tva`, `engage_decennale`, `cout_devis_centimes`, `dechets_concerne`, `dechets_quantite_milliemes`, `dechets_unite`, `dechets_flux`, `dechets_sur_place`, `dechets_lieux`, `dechets_sans_depot`, `dechets_cout_centimes`, `energie_travaux`, `energie_sans_label`, `energie_sous_traitance`, `energie_sous_traitants` |
| **remises (2)** | `chantier_neuf_conso`, `acompte_a_la_signature` : seul `true` devient vide ; `false` et vide sont gardés (B4) |
| **jamais (16)** | `id`, `statut`, `total_ht_centimes`, `total_tva_centimes`, `total_ttc_centimes`, `remise_ht_centimes`, `acompte_ttc_centimes`, `total_ttc_options_centimes`, `generation`, `created_at`, `modifie_le`, `chantier_neuf_conso_le`, `annee`, `rang`, `numero`, `remis_le` |
| **posées par la base (3)** | `remplace_id` (l'ancien), `remplace_numero`, `remplace_jour` (par le déclencheur) |

34 + 2 + 16 = 52 : aucune colonne oubliée (relevé dans le catalogue).

### 3.2 `devis_lignes` : 18 colonnes

| sort | colonnes |
|---|---|
| **copiées (11)** | `type`, `designation`, `quantite_milliemes`, `unite`, `prix_unitaire_centimes`, `taux_tva_centiemes`, `offert`, `main_oeuvre`, `fourniture_non_comprise`, `surface_sol_milliemes`, `surface_murs_milliemes` |
| **remises (2)** | `urgence` : faux ; `ordre` : 1000, 2000, 3000… |
| **jamais (5)** | `id`, `devis_id`, `total_centimes`, `generation`, `modifie_le` |

### 3.3 Une colonne copiée peut-elle faire échouer l'insertion ?

**Non, par une contrainte** : un devis validé les satisfait déjà toutes, et
aucune contrainte ne dépend du temps ou d'une autre table (LU 49.5). Les cas
douteux, joués un par un (MESURÉ) :

| cas | résultat |
|---|---|
| des lieux de dépôt et des sous-traitants SUPPRIMÉS depuis | copiés (des identifiants orphelins, sans clé étrangère) ; « Pour le remettre » le dit (`devis_dechets_rubriques`) |
| la fiche du client supprimée | `client_id` déjà vide sur l'ancien ; `pour_qui_client` orphelin copié sans erreur, la réponse ne vaut plus, le point `devis_client` revient |
| la demande partie (compte du particulier supprimé) | le lien vide est copié, rien d'autre |
| une réduction, un acompte en euros ou en pourcentage | recalculés à l'identique |
| une validité finie, un ancien refusé, « à modifier », ou jamais rangé (« à ranger ») | permis |

**Oui, par un LIEN**, et seulement là : la fiche ou la demande passée à un
autre (OP013 : impossible par l'application, joué par l'éditeur SQL), la
demande ou l'urgence à vingt devis (OP017), un blocage avec le client de la
demande ou de l'urgence (OP020). Les trois sont relevés en OP036, et tout est
annulé : **0 en-tête, 0 ligne laissés** (MESURÉ dans chaque cas).

---

## 4. Les mesures

### 4.1 La copie exacte

Un devis D1 qui remplit CHAQUE colonne d'en-tête, dix lignes de tous les types
dont quatre à égalité d'`ordre` ; un devis D2 aux formes « en euros » et aux
`false` explicites.

| | relevé (MESURÉ) |
|---|---|
| durée | 35 ms |
| colonnes d'en-tête qui diffèrent | exactement celles des groupes « remises », « jamais » et `remplace_*` ; les totaux sont ÉGAUX (recalculés) |
| les lignes | identiques colonne copiée par colonne copiée, dans le MÊME ordre ; à égalité d'`ordre`, le titre reste devant ses postes ; `ordre` 1000 à 10000 |
| la ventilation par taux | identique (5,5 %, 10 %, 20 %) |
| ce que rend la fonction | `{"id", "statut":"brouillon", "existante":false, "neuf_non_recopie":true, "urgences_retirees":2, "signature_retiree":true}` |
| second appel, autre `p_nouveau` | la même version, `existante:true`, les mêmes trois faits |
| D2 : `acompte_a_la_signature = false`, `chantier_neuf_conso = false` | gardés `false` ; aucun « non repris » annoncé |
| « Pour le remettre » sur la copie de D1 | aucun point |

**L'ordre réel des déclencheurs `before` de `devis`** (catalogue) :
`trg_fige_le_devis`, `trg_tient_la_version_du_devis`, `trg_tient_le_devis`,
`trg_tient_le_lien_du_devis`. Conséquence vérifiée : modifier `remplace_id`
d'un devis VALIDÉ rend OP003 (le figeage passe avant), d'un brouillon : gardé.

### 4.2 Chaque refus

| geste | réponse (MESURÉ) |
|---|---|
| un visiteur | 42501 |
| B, un particulier, ou un devis inventé | OP027, la même phrase |
| un brouillon | OP036 `non_valide` |
| un devis noté accepté | OP036 `accepte` |
| la fiche du client (forcée) à un autre | OP036 `lien_autre` |
| une demande à vingt devis | OP036 `demande_pleine` |
| un blocage avec le client de la demande, ou de l'urgence | OP036 `blocage` |
| valider la version, l'ancien noté accepté entre-temps | OP036 `ancien_accepte` ; le compteur n'a pas avancé ; la note retirée, la validation passe au rang suivant |
| `p_nouveau` = l'ancien | 23514 `devis_remplace_check` |
| `p_nouveau` déjà pris par un autre devis | 23505 |
| `insert` par l'API avec `remplace_id`, sans `refaire_devis` | accepté sur un devis validé à soi ; numéro et jour posés par la base ; une seconde : 23505 `idx_devis_remplace` ; sur le devis d'un autre : OP036 `non_valide` |
| écrire `remplace_numero` ; modifier `remplace_id` | 42501 ×2 |

**La seconde garde tourne bien sous `valider_devis`** (`security definer`) :
elle relit `devis_suites` par `devis_id` ET `pro_id`, sans compter sur la RLS.
Et un accord noté APRÈS la validation de la nouvelle version reste permis :
l'ancien va dans « Accepté », la nouvelle ne bouge pas.

### 4.3 Deux sessions

| scénario | sans la parade | avec (MESURÉ) |
|---|---|---|
| deux appels simultanés (devis libre ; lié à une demande) | — | le second attend, puis rend la MÊME version, `existante:true` |
| le premier est annulé | — | le second crée la sienne |
| deux appels, la demande à 19 devis | **OP036 `demande_pleine`** au second (le texte du cahier) | la même version |
| l'ancien supprimé pendant la copie | **la nouvelle version à 0 ligne** | la suppression attend ; la nouvelle a ses dix lignes |
| l'ancien supprimé d'abord | — | OP027 |
| le compte supprimé pendant la copie | **40P01** | l'un attend l'autre, dans les deux ordres ; aucun reste |

La fenêtre a été élargie par un déclencheur témoin qui dort 1,5 s, créé dans la
base d'essai seulement (la méthode de `essais-section-49-temoin.sql`).

### 4.4 La vie d'une version

| geste | effet (MESURÉ) |
|---|---|
| supprimer l'ancien, la nouvelle en brouillon | elle reste ; `fait_suite_a.existe` = `false`, le numéro et le jour restent ; elle se valide |
| supprimer l'ancien, la nouvelle validée | aucun OP003 ; elle ne bouge pas |
| refaire un ancien supprimé | rend la version qui existe |
| supprimer la nouvelle (brouillon, ou validée), refaire | une version neuve ; un numéro validé n'est jamais redonné |
| une chaîne de trois versions | permise ; refaire la première rend la deuxième, `statut:"remis"` |
| **supprimer celle du milieu** | la première redevient refaisable : deux nouvelles versions du même travail peuvent alors coexister. À savoir, pas un défaut |
| supprimer le compte (chaîne validée, brouillon, réponse) | 0 devis, 0 ligne, 0 réponse, 0 compteur |
| le client de la demande supprime SON compte | les liens passent à vide partout, les versions restent |
| l'export | 54 clés, inchangé ; les trois colonnes sortent avec `devis_emis` |

### 4.5 Les cases de « Mes devis »

| l'ancien | sa version | sa case (MESURÉ) |
|---|---|---|
| en attente, qui court | brouillon ou validée | en attente |
| fini | sans, ou brouillon | sans suite |
| « à modifier », fini | brouillon | à modifier |
| « à modifier », fini | **validée** | **sans suite** (c'est là que sert le sixième argument de `zone_de`) |
| « à modifier », qui court | validée | à modifier |

La fiche et la liste rendent le même `rangement` : 9 sur 9, puis 196 sur 196.
B ne voit rien de A. Sous une enveloppe `security definer` (la RLS ne joue
plus) : OP027 sur la fiche et sur `refaire_devis`, et un lien forcé d'un devis
de B vers un devis de A ne fuit pas (`existe:false`, aucune version).

### 4.6 L'horloge, avec un téléphone en retard d'une heure

La copie porte l'heure du SERVEUR. L'artisan ouvre le brouillon, l'écran lit
son horloge et écrit « lue + 1 » : acceptée, sur l'en-tête, une ligne copiée et
une ligne neuve (MESURÉ). **Un téléphone qui n'aurait pas relu l'horloge reçoit
OP015** : la nouvelle version doit donc s'ouvrir par la lecture normale d'un
devis en base, jamais comme un brouillon neuf. C'est ce que fait la saisie
(LU : `SaisieDevisScreen.js:1452` prend `r.devis.generation` ; l. 1472, un
brouillon neuf part de 0). Rien à changer, à condition de passer par là.

### 4.7 Cinq cents lignes, et le coût de la liste

- 500 lignes de 1 900 caractères : **1,1 à 1,35 s** (le cahier disait 0,79 s) ;
  totaux égaux, 500 numéros d'horloge distincts ; second appel : 2 ms. Le délai
  de la base est de 8 s ; l'appel de l'application doit porter 15 à 20 s, comme
  `validerDevis` (DÉDUIT), et une réponse perdue se rattrape en rappelant.
- `mes_devis_en_liste`, avant puis après, une version sur cinq :

| devis de l'artisan | liste d'aujourd'hui | avec les jointures (MESURÉ) |
|---|---|---|
| 1 000 | 46 ms | 48 ms |
| 5 000 | 100 à 115 ms | 112 à 137 ms |
| 20 000 | 415 à 440 ms | 470 à 540 ms |

---

## 5. Les phrases

Celles du §4.10 du cahier sont dans le prototype au caractère près, et le
déclencheur remplit le numéro (`%`). Deux choses à reprendre :

- **`blocage`** (B8). Proposée, au modèle d'OP031 : « Ce devis est rattaché à
  une demande ou à une urgence à laquelle vous ne pouvez plus répondre : la
  nouvelle version ne peut pas y être rattachée. Rien n’a été préparé. »
- **`devis_remplace_check`** n'a pas de phrase dans `MESSAGES_CONTRAINTE`
  (`erreurs.js`), et `verifier-devis` l'exigera : « Un devis n’est pas sa
  propre nouvelle version. » (seul un client modifié peut la voir).

Et une imprécision : `demande_pleine` dit « La demande liée », vrai aussi pour
une urgence à vingt devis. « La demande ou l’urgence liée » serait exact.

OP036 doit entrer dans `estUnRefusDefinitif`, y compris dans la chaîne de
validation (`ancien_accepte` y arrive par `valider_devis`).

---

## 6. Ce que devient chaque liste fermée des essais, et `FIGES`

Les 51 entrées ont été jouées avec le schéma prototype
(`node scripts/jouer-essais-sql.mjs`, dans un clone) : **47 vertes, 4
rouges**. Aucun rouge n'est un défaut : ce sont des attendus à changer EN LE
DISANT.

| essai | la liste | ce qu'elle devient (MESURÉ) |
|---|---|---|
| 49 | la forme de `devis` | 52 → **55 colonnes** |
| 49 | `check_attendu_46` (l. 296) | **47** (le nom de la cellule change aussi) |
| 49, 27 a | les fonctions qui nomment les tables du devis | 13 → **15** : + `refaire_devis`, `tient_la_version_du_devis` ; les trois `definer` inchangées |
| 49, **27 b** et 27 c | les 33 `definer` ouvertes, les 32 fermées | **ne bougent pas** : 2c-5b n'en crée aucune |
| 49, 27 f | les déclencheurs des tables du devis | huit → **neuf** |
| 49-conditions (l. 645) | les droits de colonne | + `remplace_id` : `insert` oui, `update` non |
| 51d, **L1 bis** (l. 1034) | les fonctions `invoker` qui nomment `users` ou une fiche pro | neuf → **dix** : + `refaire_devis`, à cause de l'étape 0. Elle ne lit que `professional_profiles.id`, une colonne OUVERTE, comme la neuvième |
| 51d, J1 quater (l. 512), J1 quinquies, T39 | l'export, 54 clés ; chaque table exportée ou nommée | ne bougent pas (aucune table neuve) |
| 43, 55 (la garde S comprise), 56, 57, suppression-compte | — | ne bougent pas |
| les dix procédures · parités remise (237), validation (115) | — | ne bougent pas ; la parité de validation GRANDIRA quand la démonstration aura ses gestes |
| **parité de l'instantané** (36 cas) | `cas-instantane.json` | trois clés vides de plus par cas (`to_jsonb` de la ligne, LU `generer-cas-instantane.mjs:391`), **et aucun autre écart** : à régénérer. Les faits rendus par la base n'ont pas bougé : aucune page ne change |

**L'essai neuf.** Puisque la fonction vit en section 58, il s'appellerait
`essais-section-58.sql` (le cahier disait `49-refaire`). Ses cas sont ceux des
§4.1 à 4.6, plus une contre-épreuve DÉRIVÉE de la vraie fonction (le `for key
share` retiré) qui prouve que l'essai le voit.

**Les procédures à deux sessions.** `refaire-deux-fois` du cahier, jouée sur
une demande à **19 devis** (elle éprouve alors 23505 ET B3) ; et une seconde,
`refaire-contre-suppression` (l'ancien, puis le compte), pour B1 et B2 : sans
elle, retirer un des deux verrous laisserait tout vert.

**`FIGES`** vaut `{ essais: 38, procedures: 10, parites: 3 }`
(LU `scripts/verifier-atelier.mjs:520`) → **`{ 39, 12, 3 }`, 54 entrées**
avec les deux procédures (`{ 39, 11, 3 }` avec une seule).

---

## 7. La migration B

### 7.1 Son contenu, dans cet ordre (20 ordres, 18 144 octets)

1. `set local lock_timeout = '5s';`
2. à 4. les trois `alter table … add column if not exists` ;
5. à 7. leurs commentaires ;
8. la contrainte, SOUS CONDITION :

```sql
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
```

9. la garde de l'index : un index du même nom qui serait autre chose
   arrête TOUT (la leçon CON-4 de 2c-3b-1 ; `if not exists` l'accepterait sans
   un mot) :

```sql
do $index_2c5b$
declare
  v_def text;
begin
  select pg_get_indexdef(i.indexrelid) into v_def
    from pg_index i where i.indexrelid = to_regclass('public.idx_devis_remplace');
  if v_def is not null and v_def <> 'CREATE UNIQUE INDEX idx_devis_remplace ON public.devis USING btree (remplace_id) WHERE (remplace_id IS NOT NULL)' then
    raise exception 'Migration 2c-5b REFUSÉE : un autre index porte déjà le nom idx_devis_remplace. Rien n’a été appliqué.';
  end if;
end
$index_2c5b$;
```

10. `create unique index if not exists idx_devis_remplace …` ;
11. `grant insert (remplace_id) on public.devis to authenticated;` — ce seul
    droit, et non le `revoke` puis les six `grant` de 49.7 : le catalogue
    obtenu est identique ;
12. 13. `rangement_du_devis`, `mes_devis_en_liste` (leurs droits et leurs
    commentaires sont gardés par `create or replace`) ;
14. 15. `tient_la_version_du_devis()` et `create or replace trigger` ;
16. à 18. `refaire_devis`, son `revoke`, son `grant` ;
19. 20. le balayage de la section 43 et le `revoke` de `recalcule_chantier`.

(Les commentaires des deux fonctions neuves s'ajouteront : 22 ordres.)
`mes_donnees()` n'y est PAS : son corps ne change pas. Aucun rattrapage : les
colonnes naissent vides, c'est-à-dire « ce n'est pas une nouvelle version ».

**MESURÉ sur le texte** : aucune barre oblique inverse (texte envoyé = texte
reçu, le transport du connecteur ne change rien), aucun caractère invisible,
aucune ligne qui commence par `drop`, `delete` ou `truncate`, le mot `drop`
nulle part. Forme gardée par le md5 : 18 472 octets, un seul envoi.
`construire.py` de la migration A sert presque tel quel : son découpeur, son
`sous_condition` et ses refus ont fabriqué ce texte ; seule la liste de ses
morceaux change, et son `AVANT` devient le commit de `schema.sql` appliqué le
28/12.

### 7.2 Simulée sur une imitation AVEC données (5 devis validés, 14 lignes)

| | relevé (MESURÉ) |
|---|---|
| deux passages | code 0 ; le second en 27 ms, sans rien changer |
| le catalogue contre une base neuve au schéma prototype | 1 663 lignes, **identique** ; `pg_dump --schema-only` identique (16 202 lignes) |
| ce qu'elle change | 11 lignes ajoutées (3 colonnes, 1 contrainte, 1 index, 1 déclencheur, 2 fonctions, 3 commentaires), 2 changées (les corps des deux fonctions) |
| les lignes existantes | **aucune réécrite** (`id:xmin:ctid`, `generation`, `modifie_le`, `relfilenode` identiques) |
| la garde | deux textes altérés d'un caractère : refusés, rien d'appliqué ; contre-épreuve (un `update` de trop, md5 recalculé) : elle passe, et le relevé APRÈS la voit (`acl` `aw` au lieu de `a`) |
| un index homonyme | refusé, aucune colonne posée |

### 7.3 Ses verrous (PostgreSQL 16)

`devis` : ACCESS EXCLUSIVE. `devis_figes`, `devis_suites`, `storage.objects` :
ACCESS SHARE (la fonction en langage `sql` s'analyse à sa création).

| une autre session, en cours | la migration (MESURÉ) |
|---|---|
| lit `devis` · écrit un brouillon · note une réponse | **55P03 en 5 s**, rien d'appliqué ; renvoyer le même texte |
| lit ou écrit une fiche pro · lit `devis_suites` · lit ou écrit `storage.objects` | passe |

Une lecture de devis arrivée DERRIÈRE la migration qui attend attend aussi
(3,4 s mesurées) : Opus fermé sur les DEUX iPhone, et un relevé juste avant.

### 7.4 L'ordre de livraison, et l'ancienne application

La migration, PUIS le `git pull`. Entre les deux, l'application d'aujourd'hui
ne voit rien : elle n'écrit pas `remplace_id` (vide est permis), et les deux
clés `version_plus_recente` et `fait_suite_a` existent déjà, vides (DÉDUIT de
57.5 et 57.6). Dans l'autre ordre, le bouton appellerait une fonction absente
(PGRST202). Aucun module natif, aucune page changée, aucune version de
gabarit : la règle « une page qui change » de 2c-3b-2 ne s'applique pas (elle
s'appliquera en 2c-5c).

### 7.5 Le relevé après

Les md5 changeront avec les commentaires et les phrases finales ; ceux du
prototype : `refaire_devis` `125cbad442a0c8cb07d030376dd87fc6`,
`tient_la_version_du_devis` `405b931e9c505b7d5ce3efca1ee2bacf`,
`rangement_du_devis` `f0b8b09174a39667dc3dfcb0934ff3bc`,
`mes_devis_en_liste` `dc8a781a677fbbb9f6fd023630a628e2`. À relire en valeur
absolue : le droit de `remplace_id` (`{authenticated=a/postgres}`), aucun droit
sur les deux copies, les droits de `refaire_devis` (`postgres`,
`authenticated`, `service_role`), aucun pour `anon` ; et les empreintes
`id:xmin` des trois devis du propriétaire, inchangées.

---

## 8. L'essai sur la vraie base (§9.2 du cahier), relu

Il tient, avec quatre retouches :

1. pas 1 : comparer aussi un devis dont `acompte_a_la_signature` vaut `false`
   (B4), et lire `statut` dans la réponse (B5) ;
2. pas 3 : vérifier que le second appel rend les MÊMES trois faits ;
3. pas 7 : supprimer aussi l'ancien quand la nouvelle est encore un brouillon ;
4. ajouter : `refaire_devis` par B et par un visiteur (OP027, 401), et
   `remplace_numero` écrit par l'API (403 · 42501).

La concurrence (4.3) ne se joue pas sur la vraie base : les procédures la
tiennent.

### 8.1 La vraie base, relevée le 29/12 (lecture seule, par la forme)

PostgreSQL 17.12 ; `devis` à 52 colonnes, 30 contraintes `check`, les quatre
déclencheurs attendus ; ni `remplace_*`, ni `idx_devis_remplace`, ni les deux
fonctions ; 3 devis (6 lignes au plus), 0 validé, 0 réponse notée. Les corps de
`rangement_du_devis`, `mes_devis_en_liste`, `rangement_de`, `zone_de`,
`fige_le_devis`, `valider_devis`, `recalcule_devis`,
`tient_le_lien_du_devis`, `tient_la_suite_du_devis` et `est_mon_entreprise`
sont ceux du dépôt au md5 près. Trois écarts, tous connus : `tient_le_devis`
et `tient_la_ligne_de_devis` (la forme « reçue » du connecteur) et
`preparer_suppression_compte` (les fins de ligne Windows du 17/12).

**0 devis validé** : rien, sur la vraie base, ne peut encore recevoir une
nouvelle version ; le premier essai demandera un devis d'essai validé, qui
prendra un numéro.

---

## 9. Ce qui n'a PAS été vérifié

- **PostgreSQL 17** : tout est joué sur la 16 (verrous, durées, ordre des
  déclencheurs) ;
- **PostgREST** : aucun appel par l'API ; les droits et la RLS sont joués par
  `set local role` et un jeton simulé ;
- le coût de la liste a été mesuré avec un index en `collate "C"` sur
  `storage.objects`, comme sur la vraie base (relevé) ; au-delà de 20 000 devis, rien ;
- une note « Accepté » posée au MÊME instant que la validation de la nouvelle
  version : si la note n'est pas encore écrite, la validation passe, comme si
  la note était arrivée après — ce qui est permis (DÉDUIT, pas joué) ;
- les gestes de la démonstration et de la parité de validation : à écrire
  avec l'écran ;
- le prototype n'a pas ses `comment on function`, et aucun banc de sabotages
  n'a tourné dessus : c'est le travail de la construction.
