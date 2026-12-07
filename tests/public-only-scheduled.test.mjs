import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {verifyPrivateGraphics} from "../scripts/verify-private-graphics.mjs";
const root=path.resolve(import.meta.dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("La navegación pública no enlaza series ni temporadas",()=>{
 for(const f of ["app/page.tsx","app/revista/page.tsx","app/mensajes/page.tsx","app/mensajes/[slug]/page.tsx","components/Header.tsx","components/Footer.tsx","app/sitemap.ts"])assert.doesNotMatch(read(f),/["\x60]\/(?:series|temporadas)(?:\/|["\x60])/);
});
test("Las páginas retiradas redirigen permanentemente a Mensajes",()=>{
 const config=read("next.config.ts");
 for(const section of ["series","temporadas"]){
  assert.ok(config.includes('{source:"/'+section+'/:path*",destination:"/mensajes",permanent:true}'));
  assert.equal(fs.existsSync(path.join(root,"app",section,"page.tsx")),false);
  assert.equal(fs.existsSync(path.join(root,"app",section,"[id]","page.tsx")),false);
 }
});
test("El archivo conserva su catálogo privado y filtros públicos existentes",()=>{
 assert.match(read("app/mensajes/page.tsx"),/buscarPublicos\(\{q,temporada,serie,orden\}\)/);
 assert.match(read("app/mensajes/page.tsx"),/await publicMensajes\(\)/);
});

test("Imágenes originales futuras requieren elegibilidad pública, incluso optimizadas",()=>{
 const guard=read("proxy.ts");
 assert.match(guard,/editorial_items/);
 assert.match(guard,/\/_next\/image/);
 assert.match(guard,/if\(error\|\|!data\|\|!isVisible\)return NextResponse\.json/);
 assert.match(read("lib/editorial-live.ts"),/scheduled_at/);
 assert.match(read(".vercelignore"),/!proxy\.ts/);
});
test("Every authorized message graphic matches its private original",{timeout:900000},async()=>{
 await verifyPrivateGraphics("mensaje");
});
test("Los estilos de móvil corrigen la sobrescritura del pie de página",()=>{
 const css=read("app/magazine-community.css");
 assert.match(css,/@media \(max-width:700px\)\{[\s\S]*?footer-content\{grid-template-columns:minmax\(0,1fr\)/);
});

test("Every authorized article cover matches its private original",{timeout:900000},async()=>{
 await verifyPrivateGraphics("articulo");
});
test("Portadas originales de artículos: biblioteca, ficha, SEO y privacidad según programación",()=>{
 const library=read("app/articulos/page.tsx");
 const article=read("app/articulos/[slug]/page.tsx");
 const guard=read("proxy.ts");
 assert.match(library,/research-card-cover/);
 assert.match(article,/research-article-cover/);
 assert.match(article,/const articleSite="https:\/\/www\.palabrasquedespiertan\.online"/);
 assert.match(article,/return new URL\(a\.imagen\|\|"\/identidad\/cruz-fondo\.png",articleSite\)\.href/);
 assert.match(article,/const image=articleImage\(a\)/);
 assert.match(article,/openGraph:\{type:"article"[\s\S]*?images:\[\{url:image,alt:a\.titulo\}\]/);
 assert.match(article,/twitter:\{card:"summary_large_image",title:a\.titulo,description:excerpt,images:\[image\]\}/);
 assert.match(article,/image:articleImage\(a\),url:articleSite\+"\/articulos\/"\+a\.slug/);
 assert.match(article,/if\(!a\)return \{title:"[^"]+",robots:\{index:false\}\}/);
 assert.match(article,/<Image src=\{a\.imagen\}[^>]*width=\{1024\} height=\{1536\}/);
 assert.match(guard,/articleCover/);
 assert.match(guard,/\.eq\("cover_url",assetPath\)/);
 assert.match(guard,/\.eq\("code","ART-"\+articleCover\[1\]\)/);
 assert.match(guard,/process\.env\.SUPABASE_SECRET_KEY/);
 assert.match(guard,/data\?\.state==="scheduled"/);
 assert.match(guard,/Date\.now\(\)/);
 assert.match(guard,/"\/articulos\/:path\*"/);
 assert.match(read(".gitignore"),/\/public\/articulos\/art-/);
});
