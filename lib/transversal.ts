// R0012: navigation only; no editorial originals or private catalogue imports.
export type TransversalRow={kind:"articulo"|"mensaje";code:string;slug:string;title:string;approved_by_author:boolean;state:string;scheduled_at:string|null};
export type TransversalLink={id:string;title:string;href:string};
const campus="https://www.teologiafeyrazon.online/cursos/";
const plans=[
 {id:"creacion",title:"Creación e imagen de Dios",ids:["ART-001","ART-002"],course:"Antropología Teológica",courseUrl:campus+"antropologia-teologica.html"},
 {id:"redencion",title:"Del Edén al Calvario",ids:["ART-003","ART-004"],course:"Cristología",courseUrl:campus+"cristologia.html"},
 {id:"oracion",title:"La oración que abre el corazón",ids:Array.from({length:10},(_,i)=>"PD-"+String(i+1).padStart(3,"0")),course:"Antropología Teológica",courseUrl:campus+"antropologia-teologica.html"}
] as const;
export function transversalVisible(row:TransversalRow,now:number):boolean{
 return row.approved_by_author===true && (row.state==="published" || (row.state==="scheduled"&&!!row.scheduled_at&&Date.parse(row.scheduled_at)<=now));
}
export function buildTransversal(rows:readonly TransversalRow[],now=Date.now()){
 const eligible=new Map<string,TransversalLink>();
 for(const r of rows){
  if(!transversalVisible(r,now)||!r.title.trim()||!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.slug))continue;
  const prefix=r.kind==="articulo"?"ART-":r.kind==="mensaje"?"PD-":null;
  if(!prefix||!new RegExp("^"+prefix+"[0-9]{3}$").test(r.code))continue;
  eligible.set(r.code,{id:r.code,title:r.title,href:(r.kind==="articulo"?"/articulos/":"/mensajes/")+r.slug});
 }
 return plans.map(p=>({id:p.id,title:p.title,course:p.course,courseUrl:p.courseUrl,links:p.ids.flatMap(id=>{const link=eligible.get(id);return link?[link]:[];})})).filter(p=>p.links.length>0);
}
export const transversalCodes=plans.flatMap(p=>[...p.ids]);
