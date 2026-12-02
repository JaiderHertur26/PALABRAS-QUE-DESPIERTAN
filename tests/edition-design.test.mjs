import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
const read=f=>fs.readFileSync(new URL("../"+f,import.meta.url),"utf8");
test("Dirección de arte unificada, adaptable y no aplicada a impresión",()=>{
 const css=read("app/edition.css");
 assert.match(read("app/layout.tsx"),/import "\.\/edition.css"/);
 for(const selector of ["edition-hero","edition-research-grid","research-article-grid","library-feature","message-card","season-card","topic-card","site-footer"])assert.ok(css.includes("."+selector));
 assert.match(css,/@media screen/);assert.match(css,/@media\(max-width:480px\)/);assert.match(css,/prefers-reduced-motion/);
 assert.doesNotMatch(css,/overflow-x:\s*hidden/);
});
test("Portada y revista utilizan contenido público vigente y no fechas futuras",()=>{
 const home=read("app/page.tsx"),revista=read("app/revista/page.tsx");
 assert.match(home,/await publicInicio\(\)/);assert.match(home,/ultimoArticulo=recientes\[0\]/);
 assert.match(revista,/portada=recientes\[0\]/);
 assert.doesNotMatch(home+revista,/snapshotArticles|editorial_items|APROBADO/);
});
test("Biblioteca sin segundo landmark main, lectura destacada y portadas completas",()=>{
 const a=read("app/articulos/page.tsx"),css=read("app/edition.css");
 assert.doesNotMatch(a,/<main\b/);assert.match(a,/await publicArticulos\(\)/);assert.match(a,/library-feature/);
 assert.match(css,/\.research-library \.research-card-cover img\{[^}]*object-fit:contain/);
});
