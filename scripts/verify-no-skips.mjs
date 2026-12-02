import fs from "node:fs";
import {spawn} from "node:child_process";
const files=fs.readdirSync("tests").filter(f=>f.endsWith(".test.mjs")).sort().map(f=>"tests/"+f);
if(!files.length)throw Error("No se encontraron pruebas");
const child=spawn(process.execPath,["--test","--test-reporter=tap",...files],{stdio:["inherit","pipe","inherit"]});
let report="";
child.stdout.setEncoding("utf8");
child.stdout.on("data",s=>{process.stdout.write(s);report+=s;});
child.on("error",e=>{console.error(e.message);process.exitCode=1;});
child.on("close",code=>{
 const n=k=>Number([...report.matchAll(new RegExp("^# "+k+" (\\d+)\\s*$","gm"))].at(-1)?.[1]??NaN);
 const total=n("tests"),pass=n("pass");
 if(code!==0||!Number.isFinite(total)||total===0||total!==pass||["fail","skipped","cancelled","todo"].some(k=>n(k)!==0)){
  console.error("CONTROL ESTRICTO FALLIDO: ninguna prueba puede omitirse.");
  process.exitCode=1;
 }else console.log("CONTROL ESTRICTO APROBADO: "+pass+"/"+total+"; cero omitidas.");
});
