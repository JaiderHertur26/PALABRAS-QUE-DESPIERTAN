import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import ts from "typescript";
const root=path.resolve(import.meta.dirname,"..");
const read=f=>fs.readFileSync(path.join(root,f),"utf8");
const mod={exports:{}};
vm.runInNewContext(ts.transpileModule(read("lib/transversal.ts"),{compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2022}}).outputText,{exports:mod.exports,module:mod,Date,Map,RegExp,Array,String});
const {buildTransversal,transversalVisible,transversalCodes}=mod.exports;
const now=Date.parse("2026-12-05T15:00:00Z");
function row(code,patch={}){return {kind:code.startsWith("ART-")?"articulo":"mensaje",code,slug:code.toLowerCase()+"-test",title:code,approved_by_author:true,state:"published",scheduled_at:null,...patch};}
function plain(v){return JSON.parse(JSON.stringify(v));}
test("14 códigos del piloto en tres recorridos; orden estable",()=>{
 const paths=plain(buildTransversal([...transversalCodes].reverse().map(c=>row(c)),now));
 assert.equal(paths.length,3);assert.deepEqual(paths.map(p=>p.links.length),[2,2,10]);
 assert.equal(paths[0].links[0].id,"ART-001");
 assert.ok(paths.every(p=>p.courseUrl.startsWith("https://www.teologiafeyrazon.online/cursos/")));
});
test("aprobación explícita y fecha cumplida; los estados desconocidos no son visibles",()=>{
 for(const patch of [{approved_by_author:false},{approved_by_author:null},{state:"pending"},{state:"scheduled",scheduled_at:null},{state:"scheduled",scheduled_at:"2027-01-01"},{state:"scheduled",scheduled_at:"invalid"},{state:"other"}])assert.equal(transversalVisible(row("ART-001",patch),now),false);
 assert.equal(transversalVisible(row("ART-001",{state:"scheduled",scheduled_at:"2026-12-05T15:00:00Z"}),now),true);
});
test("reserva, contenido no curado, ruta inválida y tipo discordante no salen",()=>{
 const paths=plain(buildTransversal([row("ART-001"),row("ART-002",{approved_by_author:false,title:"RESERVA"}),row("ART-031"),row("PD-031"),row("ART-003",{slug:"../privado"}),row("ART-004",{kind:"mensaje"}),row("PD-001",{state:"scheduled",scheduled_at:"2027-01-01"})],now));
 assert.equal(paths.length,1);assert.equal(paths[0].links.length,1);
 assert.equal(paths[0].links[0].href,"/articulos/art-001-test");
 assert.doesNotMatch(JSON.stringify(paths),/RESERVA|031|privado/);
});
test("sin publicaciones no hay sección, no hay rutas a cursos huérfanas",()=>assert.equal(buildTransversal([],now).length,0));
test("consulta servidor propia, mínima, aprobación obligatoria y composición en biblioteca existente",()=>{
 const live=read("lib/editorial-live.ts"),page=read("app/articulos/page.tsx"),component=read("components/TransversalIndex.tsx");
 assert.match(live,/publicTransversalIndex/);assert.match(live,/\.eq\("approved_by_author",true\)/);
 assert.match(live,/\.in\("code",transversalCodes\)/);
 assert.match(page,/<TransversalIndex paths=/);assert.doesNotMatch(component,/use client|INVENTARIO_BIBLIOTECA_INTERNO/);
});
