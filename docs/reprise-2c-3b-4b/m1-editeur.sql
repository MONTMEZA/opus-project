create or replace function public.preparer_suppression_compte()
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  moi uuid := auth.uid();
  resume jsonb;
begin
  if moi is null then
    raise exception 'Personne n''est connecté.';
  end if;

  -- 0. La fiche pro d'abord, `for update` (2c-3b-1, relecture CON-1).
  --    La validation d'un devis (55.7) prend cette fiche `for key share`,
  --    puis verrouille le devis. Or l'étape 2 ci-dessous ÉCRIT des devis :
  --    la cascade `set null` des demandes et des urgences REÇUES vide leur
  --    lien. Sans cette ligne, la suppression tenait le devis (étape 2) et
  --    n'atteignait la fiche qu'à l'étape 4, quand la validation tenait la
  --    fiche et attendait le devis : 40P01, mesuré par la demande ET par
  --    l'urgence (procédure P4 b). Prise ici en premier, la validation
  --    attend la fin de la suppression, puis ne trouve plus le devis
  --    (OP027). Un particulier n'a pas de fiche : rien n'est pris.
  perform 1 from public.professional_profiles p where p.id = moi for update;

  -- 1. Ce qui reste, sans son auteur.
  update public.reviews      set author_id = null, auteur_supprime = true where author_id = moi;
  update public.comments     set author_id = null, auteur_supprime = true where author_id = moi;
  update public.signalements set auteur_id = null                          where auteur_id = moi;
  /* Le journal d'administration, lui, n'est PAS traité ici : il l'est par
     le déclencheur `anonymise_actes_admin()` de la section 25.8. Un
     compte peut partir par trois chemins — cette fonction, la cascade
     depuis `auth.users`, ou une suppression à la main dans l'éditeur SQL
     — et un seul des trois passait par ici. */

  -- 2. Ce qui disparaît. Les publications emportent leurs commentaires et
  --    leurs « j'aime » : la publication n'existe plus, il n'y a plus rien
  --    à commenter.
  delete from public.posts               where author_id      = moi;
  delete from public.demandes            where client_id      = moi;
  delete from public.demande_reponses    where professional_id = moi;
  delete from public.annonces_pro        where auteur_id      = moi;
  delete from public.annonce_reponses    where professional_id = moi;
  delete from public.quote_requests      where client_id = moi or professional_id = moi;
  delete from public.callback_requests   where client_id = moi or professional_id = moi;
  delete from public.sos_requests        where client_id = moi or professional_id = moi;
  delete from public.sos_availability    where professional_id = moi;
  delete from public.metier_demandes     where professional_id = moi;
  delete from public.professional_partners where professional_id = moi or partner_id = moi;
  delete from public.follows             where follower_id = moi or following_id = moi;
  delete from public.post_likes          where user_id = moi;
  delete from public.saved_posts         where user_id = moi;
  delete from public.notifications       where user_id = moi;
  delete from public.blocages            where bloqueur_id = moi or bloque_id = moi;

  -- 3. Les conversations privées partent entières. Une conversation dont un
  --    seul côté subsiste n'a plus de sens, et garder les messages de
  --    quelqu'un qui s'en va serait précisément ce qu'il a demandé d'effacer.
  delete from public.conversations       where client_id = moi or professional_id = moi;

  resume := jsonb_build_object(
    'compte', moi,
    'prepare_le', now(),
    'avis_anonymises', (select count(*) from public.reviews  where auteur_supprime),
    'commentaires_anonymises', (select count(*) from public.comments where auteur_supprime)
  );

  -- 4. La fiche elle-même. `professional_profiles` part en cascade, et avec
  --    elle les avis REÇUS : ils portaient sur une entreprise qui n'existe
  --    plus.
  delete from public.users where id = moi;

  return resume;
end $$;
