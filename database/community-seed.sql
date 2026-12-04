-- GENERADO AUTOMÁTICAMENTE. Proyecto exclusivo PalabrasQueDespiertan. Revisar antes de aplicar.
-- Elegibilidad calculada en la base editorial al ejecutar; no se habilitan borradores ni fechas futuras.
begin;
update public.discussion_subjects s set enabled=false
where s.kind in ('mensaje','articulo','tema') and not exists (select 1 from public.editorial_items e where e.kind=s.kind and e.slug=s.subject_id and e.kind in ('mensaje','articulo','tema') and e.approved_by_author is true and (e.state='published' or (e.state='scheduled' and e.scheduled_at<=now())));
insert into public.discussion_subjects(kind,subject_id,title,enabled)
select kind,slug,title,true from public.editorial_items where kind in ('mensaje','articulo','tema') and approved_by_author is true and (state='published' or (state='scheduled' and scheduled_at<=now()))
on conflict(kind,subject_id) do update set title=excluded.title, enabled=excluded.enabled;
commit;
