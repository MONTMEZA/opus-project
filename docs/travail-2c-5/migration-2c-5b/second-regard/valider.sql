-- valide et range par le chemin de l'application ; variables : qui, liste (tableau d'uuid), ranger (t/f)
begin; set local role authenticated; set local request.jwt.claim.sub = :'qui';
select d.id, a.r ->> 'empreinte' as e, jsonb_array_length(a.r -> 'motifs') as motifs, left((a.r -> 'motifs')::text, 400) as lesquels from unnest(:'liste'::uuid[]) d(id), lateral (select public.apercu_du_devis(d.id) as r) a;
select public.valider_devis(d.id, public.apercu_du_devis(d.id) ->> 'empreinte', 5, 6) from unnest(:'liste'::uuid[]) d(id);
commit;
\if :ranger
insert into storage.objects (bucket_id, name, owner, metadata) select 'devis', :'qui' || '/' || id || '.pdf', :'qui'::uuid, jsonb_build_object('eTag', '"' || md5(id::text) || '"', 'size', 40000, 'mimetype', 'application/pdf') from unnest(:'liste'::uuid[]) d(id);
begin; set local role authenticated; set local request.jwt.claim.sub = :'qui';
select public.ranger_le_document(id) from unnest(:'liste'::uuid[]) d(id); commit;
\endif
