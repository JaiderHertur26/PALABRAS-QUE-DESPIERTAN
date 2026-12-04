/** Generates reviewable SQL only; never opens a DB connection. */
import fs from "node:fs/promises";
import path from "node:path";
import {fileURLToPath} from "node:url";
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const activate=process.env.ACTIVATE_COMMUNITY!=="false";
const eligibility="kind in ('mensaje','articulo','tema') and approved_by_author is true and (state='published' or (state='scheduled' and scheduled_at<=now()))";
const sql=[
 "-- GENERADO AUTOMÁTICAMENTE. Proyecto exclusivo PalabrasQueDespiertan. Revisar antes de aplicar.",
 "-- Elegibilidad calculada en la base editorial al ejecutar; no se habilitan borradores ni fechas futuras.",
 "begin;",
 "update public.discussion_subjects s set enabled=false",
 "where s.kind in ('mensaje','articulo','tema') and not exists (select 1 from public.editorial_items e where e.kind=s.kind and e.slug=s.subject_id and "+eligibility.replaceAll("kind","e.kind").replaceAll("approved_by_author","e.approved_by_author").replaceAll("state=","e.state=").replaceAll("scheduled_at","e.scheduled_at")+");",
 "insert into public.discussion_subjects(kind,subject_id,title,enabled)",
 "select kind,slug,title,"+(activate?"true":"false")+" from public.editorial_items where "+eligibility,
 "on conflict(kind,subject_id) do update set title=excluded.title, enabled=excluded.enabled;",
 "commit;",
 ""
].join("\n");
await fs.writeFile(path.join(root,"database/community-seed.sql"),sql,"utf8");
console.log("Semilla SQL generada; no se ejecutó en Supabase.");
