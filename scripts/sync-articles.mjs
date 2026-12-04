import fs from "node:fs";import path from "node:path";import crypto from "node:crypto";import {createRequire} from "node:module";import {fileURLToPath} from "node:url";
const web=path.resolve(path.dirname(fileURLToPath(import.meta.url)),".."),root=path.resolve(web,"..","..",".."),a=path.join(root,"ARTÍCULOS"),req=createRequire(path.join(web,"package.json"));
req("@next/env").loadEnvConfig(path.join(root,"PÁGINA WEB"));
const {createClient}=req("@supabase/supabase-js");
const official="https://lwuzkjvolxwkxdyafcjv.supabase.co",secret=process.env.SUPABASE_SECRET_KEY||"";
if(process.env.NEXT_PUBLIC_SUPABASE_URL!==official||!secret.startsWith("sb_secret_"))throw Error("OFFICIAL_DB_NOT_AVAILABLE");
const db=createClient(official,secret,{auth:{persistSession:false,autoRefreshToken:false}});
const {data:rows,error}=await db.from("editorial_items").select("code,kind,title,subtitle,summary,body,slug,canonical_url,cover_url,state,approved_by_author,scheduled_at,published_at").eq("kind","articulo").order("code");
if(error||!rows?.length||rows.some(x=>x.approved_by_author!==true))throw Error("CHECK_FAILED");
const sha=x=>crypto.createHash("sha256").update(x).digest("hex");
const index=path.join(a,"INDICE MAESTRO - ARTICULOS Y MENSAJES.md"),reg=path.join(a,"REGISTRO EDITORIAL CICLOS I Y II - ESTADOS REALES.md");
const old=fs.readFileSync(index,"utf8"),links=new Map();
for(const line of old.split(/\r?\n/)){const m=line.match(/^\|\s*(ART-\d{3})\s*\|([^|]*)\|([^|]*)\|([^|]*)\|/);if(m&&!links.has(m[1]))links.set(m[1],m[4].trim());}
const esc=x=>String(x??"").replaceAll("|"," / ").replace(/\r?\n/g," ");
const date=x=>x?new Intl.DateTimeFormat("es-CO",{dateStyle:"medium",timeStyle:"short",timeZone:"America/Bogota"}).format(new Date(x)):"";
const visible=x=>x.state==="published"||x.state==="scheduled"&&Date.parse(x.scheduled_at)<=Date.now();
const snapshot=[];
for(const row of rows){
 const file=fs.readdirSync(a).filter(n=>n.startsWith(row.code+" - ")&&n.endsWith(" - APROBADO.md"));
 if(file.length!==1)throw Error("DUPLICATE "+row.code);
 const bytes=fs.readFileSync(path.join(a,file[0])),source=bytes.toString("utf8").replace(/^\uFEFF/,"").replace(/\r/g,""),lines=source.split("\n");
 const hook=lines.findIndex(x=>/^## Una pregunta para mirar de nuevo\s*$/.test(x)),summary=lines.findIndex(x=>/^#{2,3} Resumen\s*$/.test(x)),intro=lines.findIndex(x=>/^#{2,3}\s+(?:\d+\.\s+)?Introducci[oó]n\b/i.test(x));
 let body=hook>=0&&summary>hook&&intro>summary?lines.slice(hook,summary).join("\n").trim()+"\n\n"+lines.slice(intro).join("\n").trim():intro>=0?lines.slice(intro).join("\n").trim():"";
 if(/^# /.test(lines[0])&&/^## /.test(lines[1])&&/^\*P\. Jaider Herrera Turizo · Palabras que despiertan\*$/.test(lines[3]))body=lines.slice(4).join("\n").trim().replace(/^### /gm,"## ");
 const normalized=body.replace(/\n---\n/g,"\n").split(/\n### Referencias del proyecto editorial\s*\n/)[0].trim();
 const match=body===row.body||normalized===row.body.trim()||source.includes(row.body)||source.replace(/\s+/g," ").includes(row.body.replace(/\s+/g," "));
 console.log(JSON.stringify({code:row.code,match,local:body.length,live:row.body.length,visible:visible(row)}));
 if(!match)throw Error("SOURCE_MISMATCH "+row.code);
 const refs=[...new Set((row.body.match(/https?:\/\/[^\s<>)\]]+/g)||[]).map(s=>s.replace(/[.,;]+$/,"")))].filter(s=>s.startsWith("https:"));
 const timestamp=row.published_at||row.scheduled_at;
 snapshot.push({id:row.code,slug:row.slug,titulo:row.title,subtitulo:row.subtitle,resumen:row.summary||"",abstract:"",contenido:row.body,referencias:refs,autor:"P. Jaider Herrera Turizo",fecha:timestamp.slice(0,10),fechaEdicion:timestamp.slice(0,10),estado:"PUBLICADO EN REVISTA PROPIA",integridad:sha(bytes),palabras:row.body.trim().split(/\s+/).length});
}
const top="# PALABRAS QUE DESPIERTAN — ÍNDICE MAESTRO DE ARTÍCULOS\n\n**Autor:** P. Jaider Herrera Turizo. **Fuente de estados:** Centro Editorial/Supabase. Una sola edición vigente por artículo; leer AGENTS.md y el criterio permanente antes de crear o publicar. Modelo narrativo y visual: ART-003.\n\n";
const header="| ID | Título | Estado verificable | Vinculación temática |\n|---|---|---|---|\n";
const list=rows.map(r=>["",r.code,esc(r.title+(r.subtitle?": "+r.subtitle:"")),"APROBADO POR EL AUTOR · "+(visible(r)?"VISIBLE EN WEB":"PROGRAMADO")+" · "+date(r.published_at||r.scheduled_at),esc(links.get(r.code)||"Consultar plan maestro y ficha doctrinal"),""].join(" | ")).join("\n");
fs.writeFileSync(index,top+header+list+"\n\n**Consulta:** Fuentes en FUENTES, imágenes y descripciones oficiales en sus carpetas. La fecha de publicación web no constituye prueba de entrega en redes sociales. Las investigaciones son de la revista propia, no trabajos con evaluación académica externa acreditada.\n");
fs.writeFileSync(reg,"# REGISTRO EDITORIAL VIGENTE — PALABRAS QUE DESPIERTAN\n\n**Consulta actual:** "+date(new Date().toISOString())+" (Colombia). "+rows.length+" artículos autorizados. La fecha efectiva de web se deriva del estado y fecha registrados; comprobar los recibos de cada red en el Centro Editorial.\n\n| ID | Estado web | Fecha de Colombia | Imagen | Enlace |\n|---|---|---|---|---|\n"+rows.map(r=>["",r.code,visible(r)?"VISIBLE":"PROGRAMADO",date(r.published_at||r.scheduled_at),esc(r.cover_url),esc(r.canonical_url),""].join(" | ")).join("\n")+"\n");
for(const dir of [web]){
 if(!fs.existsSync(dir))continue;
 fs.writeFileSync(path.join(dir,"data","article-publication-allowlist.json"),JSON.stringify({version:1,autorizacion:"Artículos aprobados según Centro Editorial; visibilidad determinada exclusivamente por el calendario y estado de Supabase.",articulos:rows.map(r=>({id:r.code,autorizaWeb:true}))},null,2)+"\n");
 fs.writeFileSync(path.join(dir,"data","public-articles.json"),JSON.stringify({version:2,fuente:"Ediciones vigentes verificadas contra Centro Editorial y originales locales; la visibilidad depende de Supabase.",articulos:snapshot},null,2)+"\n");
}
console.log("ARTICLES VERIFIED; CURRENT INDEX, REGISTER AND LOCAL SNAPSHOTS UPDATED. NO DB WRITES.");
