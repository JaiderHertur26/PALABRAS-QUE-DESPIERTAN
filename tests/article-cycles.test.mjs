import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import ts from "typescript";
import vm from "node:vm";
const source=fs.readFileSync(new URL("../lib/article-cycles.ts",import.meta.url),"utf8");
const module={exports:{}};
vm.runInNewContext(ts.transpileModule(source,{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{module,exports:module.exports});
const group=module.exports.agruparCiclos;
const items=n=>Array.from({length:n},(_,i)=>({id:"ART-"+String(i+1).padStart(3,"0")}));
test("Los cinco ciclos cubren los 50 artículos exactamente una vez",()=>{
 const x=items(50),g=group(x);assert.equal(g.length,5);
 assert.equal(g.flatMap(c=>c.articulos).length,50);
 assert.equal(new Set(g.flatMap(c=>c.articulos.map(a=>a.id))).size,50);
 assert.equal(g.find(c=>c.id==="ciclo-iii").articulos.length,6);
 assert.equal(g.find(c=>c.id==="ciclo-iv").articulos.length,10);
 assert.equal(g.find(c=>c.id==="ciclo-v").articulos.length,10);
});
test("Solo se muestran los ciclos con artículos visibles; no se inventan artículos futuros",()=>{
 const g=group(items(4));assert.equal(g.length,1);assert.equal(g[0].id,"ciclo-i");assert.equal(g[0].articulos.length,4);
 assert.equal(group([]).length,0);
 assert.equal(group(items(51)).flatMap(c=>c.articulos).length,51);
 const page=fs.readFileSync(new URL("../app/articulos/page.tsx",import.meta.url),"utf8");
 assert.match(page,/const \[publicados,itinerarios\]=await Promise\.all\(\[publicArticulos\(\),publicTransversalIndex\(\)\]\);\s*const ordenados=\[\.\.\.publicados\]\.sort/);
 assert.match(page,/agruparCiclos\(ordenados\)/);
});
