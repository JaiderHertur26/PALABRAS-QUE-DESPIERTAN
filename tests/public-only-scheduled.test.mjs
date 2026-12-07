import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import {verifyPrivateGraphics} from "../scripts/verify-private-graphics.mjs";
const root=path.resolve(import.meta.dirname,"..");
const read=p=>fs.readFileSync(path.join(root,p),"utf8");

test("Inicio nunca promociona temporadas ni series sin mensajes publicados",()=>{
 const home=read("app/page.tsx");
 assert.match(home,/temporadas\.filter\(t=>mensajes\.some\(m=>m\.temporada===t\.id\)\)/);
 assert.match(home,/\.filter\(s=>mensajes\.some\(m=>m\.serie===s\.id\)\)/);
 assert.doesNotMatch(home,/Sin publicaciones aún|Planificada/);
});
test("Bibliotecas de temporadas y series filtran el plan privado",()=>{
 const seasons=read("app/temporadas/page.tsx");
 const series=read("app/series/page.tsx");
 assert.match(seasons,/visibles=temporadas\.filter/);
 assert.match(series,/visibles=temporadas\.filter/);
 assert.match(seasons,/t\.series\.filter/);
 assert.match(series,/t\.series\.filter/);
});
test("Una temporada o serie sin publicaciones responde 404",()=>{
 assert.match(read("app/temporadas/[id]/page.tsx"),/if\(publicados\.length===0\)notFound\(\)/);
 assert.match(read("app/series/[id]/page.tsx"),/if\(disponibles\.length===0\)notFound\(\)/);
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
