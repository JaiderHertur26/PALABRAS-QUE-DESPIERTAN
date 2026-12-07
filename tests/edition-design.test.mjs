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
 assert.match(home,/await Promise\.all\(\[publicInicio\(\),publicVideos\(3\)\.catch\(\(\)=>\[\]\)\]\)/);assert.match(home,/ultimoArticulo=recientes\[0\]/);
 assert.match(revista,/portada=recientes\[0\]/);
 assert.doesNotMatch(home+revista,/snapshotArticles|editorial_items|APROBADO/);
});
test("Biblioteca sin segundo landmark main, lectura destacada y portadas completas",()=>{
 const a=read("app/articulos/page.tsx"),css=read("app/edition.css");
 assert.doesNotMatch(a,/<main\b/);assert.match(a,/await publicArticulos\(\)/);assert.match(a,/library-feature/);
 assert.match(css,/\.research-library \.research-card-cover img\{[^}]*object-fit:contain/);
});

test("Editorial navigation precedes the feature and preserves mobile readability",()=>{
 const home=read("app/page.tsx"),css=read("app/edition.css");
 assert.ok(home.indexOf('<nav className="edition-index"')<home.indexOf('<div className="edition-hero">'));
 assert.match(css,/\.edition-message-grid\{grid-template-columns:1fr;gap:1\.75rem\}/);
 for(const selector of [".seasons-grid",".series-cards",".unified-article-result",".author-profile",".novedades-list"])assert.ok(css.includes(selector));
 assert.match(css,/\.unified-article-cover img\{[^}]*object-fit:contain/);
});

test("Message section feature uses only filtered public results and complete original image",()=>{
 const page=read("app/mensajes/page.tsx"),css=read("app/edition.css");
 assert.match(page,/destacado=!filtrado\?resultado\[0\]:undefined/);
 assert.match(page,/src=\{destacado.imagen\}/);
 assert.match(css,/\.message-edition-art img\{[^}]*object-fit:contain/);
});

test("La portada enlaza las cuatro lineas editoriales y la busqueda",()=>{const home=read("app/page.tsx");const nav=home.split('<nav className="edition-index"')[1].split("</nav>")[0];for(const route of ["/mensajes","/articulos","/videoteca","/testimonios","/buscar"])assert.ok(nav.includes('href="'+route+'"'));assert.doesNotMatch(nav,/href="\/(series|temporadas)/);});
