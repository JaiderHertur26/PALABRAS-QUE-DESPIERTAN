import assert from "node:assert/strict";
import fs from "node:fs/promises";
import path from "node:path";
import {createHash} from "node:crypto";
import {createRequire} from "node:module";
import {createClient} from "@supabase/supabase-js";

const require=createRequire(import.meta.url);
const {loadEnvConfig}=require("@next/env");
const root=process.env.PQD_EDITORIAL_ROOT;
const bucket="pqd-article-covers-private-v1";
const hash=b=>createHash("sha256").update(b).digest("hex");
let setup;

async function initialize(){
 assert.ok(root,"Define PQD_EDITORIAL_ROOT: la auditoría privada es obligatoria");
 const web=path.join(root,"PÁGINA WEB");
 loadEnvConfig(web);
 const url=process.env.NEXT_PUBLIC_SUPABASE_URL;
 const key=process.env.SUPABASE_SECRET_KEY;
 assert.ok(url==="https://lwuzkjvolxwkxdyafcjv.supabase.co"&&key?.startsWith("sb_secret_"),"Falta configuración segura local de Supabase");
 const db=createClient(url,key,{auth:{persistSession:false,autoRefreshToken:false}});
 const {data,error}=await db.from("editorial_items")
  .select("code,kind,state,approved_by_author,cover_url")
  .in("kind",["articulo","mensaje"]).order("code");
 if(error)throw Error("No se pudo consultar el registro editorial: "+(error.code||"ERROR"));
 assert.ok(Array.isArray(data),"No hay registro editorial");
 return {db,data,web};
}

export async function verifyPrivateGraphics(kind){
 const {db,data,web}=await (setup??=initialize());
 const isArticle=kind==="articulo";
 const rows=data.filter(r=>r.kind===kind&&r.approved_by_author===true&&["scheduled","published"].includes(r.state));
 assert.ok(rows.length>=(isArticle?30:90),"Inventario autorizado incompleto: "+kind);
 assert.equal(new Set(rows.map(r=>r.code)).size,rows.length,"Códigos duplicados");
 const dir=path.join(root,isArticle?"ARTÍCULOS":"MENSAJES","ZONA DE IMÁGENES","PUBLICACIÓN NORMAL");
 let next=0;
 const failures=[];
 async function worker(){
  for(;;){
   const i=next++;
   if(i>=rows.length)return;
   const row=rows[i];
   try{
    const code=row.code;
    assert.match(code,isArticle?/^ART-\d{3}$/:/^PD-\d{3}$/);
    const bytes=await fs.readFile(path.join(dir,code+".png"));
    assert.equal(bytes.subarray(0,8).toString("hex"),"89504e470d0a1a0a");
    const name=code.toLowerCase();
    const route=row.cover_url;
    assert.ok(typeof route==="string"&&route.startsWith(isArticle?"/articulos/":"/mensajes/"),"Ruta de portada ausente o incorrecta");
    const filename=route.split("/").at(-1);
    assert.ok(isArticle?filename===name+".png":filename===name+".png"||new RegExp("^"+name+"-[a-z0-9-]+\\.png$").test(filename),"Nombre de portada inválido");
    let deployed;
    if(!isArticle&&filename==="pd-001.png"){
     deployed=await fs.readFile(path.join(web,"public","mensajes",filename));
    }else{
     const object=isArticle?filename:"mensajes/"+filename;
     const {data:file,error}=await db.storage.from(bucket).download(object);
     if(error||!file)throw Error("Recurso privado no disponible");
     deployed=Buffer.from(await file.arrayBuffer());
    }
    assert.equal(hash(deployed),hash(bytes),"SHA-256 distinto del original");
   }catch(e){failures.push(row.code+": "+String(e.message).split("\n")[0]);}
  }
 }
 await Promise.all(Array.from({length:4},worker));
 assert.deepEqual(failures,[], "Fallos de integridad de "+kind);
 console.log("INTEGRIDAD PRIVADA VERIFICADA: "+rows.length+" "+kind+"; SHA-256 idéntico.");
}
