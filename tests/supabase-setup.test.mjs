import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {fileURLToPath} from "node:url";

const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),"..");
const source=name=>fs.readFileSync(path.join(root,name),"utf8");
const schema=source("database/schema.sql");
const seed=source("database/community-seed.sql");

test("referencia del Supabase nuevo fijada en configuración pública",()=>{
 const cfg=source("lib/supabase/config.ts");
 assert.match(cfg,/lwuzkjvolxwkxdyafcjv/);
 assert.match(cfg,/supabase\.co/);
 assert.match(cfg,/sb_publishable_/);
 assert.match(cfg,/NEXT_PUBLIC_COMUNIDAD_ACTIVA==="true"/);
 assert.match(source(".env.example"),/NEXT_PUBLIC_COMUNIDAD_ACTIVA=false/);
 assert.doesNotMatch(cfg,/SUPABASE_SECRET_KEY/);
 assert.match(source(".env.example"),/lwuzkjvolxwkxdyafcjv\.supabase\.co/);
});

test("la clave de escritura no se filtra al navegador",()=>{
 assert.doesNotMatch(source("lib/supabase/client.ts"),/SUPABASE_SECRET_KEY|sb_secret_/);
 assert.match(source("lib/supabase/server.ts"),/import "server-only"/);
 assert.match(source("lib/supabase/server.ts"),/process\.env\.SUPABASE_SECRET_KEY/);
 assert.match(source("lib/supabase/server.ts"),/sb_secret_/);
});

test("la semilla consulta únicamente contenidos vigentes y aprobados al ejecutarse",()=>{
 assert.match(seed,/from public\.editorial_items where kind in \('mensaje','articulo','tema'\) and approved_by_author is true/);
 assert.match(seed,/state='published' or \(state='scheduled' and scheduled_at<=now\(\)\)/);
 assert.match(seed,/update public\.discussion_subjects s set enabled=false/);
 assert.match(seed,/not exists \(select 1 from public\.editorial_items e where e.kind=s.kind and e.slug=s.subject_id/);
 assert.match(seed,/e.approved_by_author is true/);
 assert.match(seed,/e.scheduled_at<=now\(\)/);
 assert.match(seed,/on conflict\(kind,subject_id\) do update/);
 const generator=source("scripts/generate-community-seed.mjs");
 assert.doesNotMatch(generator,/createClient|SUPABASE_SECRET_KEY|execute_sql/);
});

test("la auditoría PostgreSQL se registra con la decisión en la misma transacción",()=>{
 assert.match(schema,/create or replace function private\.audit_discussion_decision/);
 assert.match(schema,/before update on public\.discussion_entries/);
 assert.match(schema,/insert into public\.discussion_audit/);
 assert.match(schema,/moderation_note/);
 assert.match(schema,/reviewed_by/);
 assert.match(schema,/Transición editorial no permitida/);
 const api=source("app/api/moderacion/route.ts");
 assert.doesNotMatch(api,/\.from\("discussion_audit"\)\.insert/);
 assert.match(api,/\.eq\("status","pending"\)/);
 assert.match(api,/\.eq\("status",origen\)/);
 assert.match(api,/moderation_note:nota/);
});

test("los comentarios del hilo oculto quedan ocultos y la aprobación valida al padre",()=>{
 assert.match(schema,/create or replace function private\.hide_approved_replies/);
 assert.match(schema,/where parent_id=new\.id and status='approved'/);
 assert.match(schema,/where id=new\.parent_id and status='approved'/);
 assert.match(schema,/if new\.status='approved'/);
});

test("los límites de frecuencia no admiten carreras paralelas por autor",()=>{
 const matches=schema.match(/pg_advisory_xact_lock/g)??[];
 assert.equal(matches.length,2);
 assert.match(schema,/interval '60 seconds'/);
 assert.match(schema,/interval '24 hours'/);
});

test("no se versionan credenciales locales ni copias de la carpeta privada",()=>{
 const gitignore=source(".gitignore");
 assert.match(gitignore,/\.env\.\*/);
 assert.match(gitignore,/\/GITHUB\//);
 assert.match(gitignore,/\/00_DOCUMENTO_MAESTRO/);
});
