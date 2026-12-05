import {publicArticulos,publicMensajes} from "@/lib/editorial-live";

export const dynamic="force-dynamic";
export const revalidate=0;
const base="https://www.palabrasquedespiertan.online";
const safeSlug=(s:string)=>/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(s);
const clean=(s:string)=>s.replace(/[\r\n\t]+/g," ").replace(/[\[\]<>]/g,"").trim().slice(0,280);
function entry(title:string,kind:"articulos"|"mensajes",slug:string,desc:string){
 if(!safeSlug(slug))throw Error("Invalid public slug");
 return "- ["+clean(title)+"]("+base+"/"+kind+"/"+slug+"): "+clean(desc);
}
export async function GET(){
 // The same live visibility boundary used by the public site and its sitemap.
 // No drafts, private files, credentials or future publication dates.
 try{
  const [articles,messages]=await Promise.all([publicArticulos(),publicMensajes()]);
  const content=[
   "# Palabras que despiertan",
   "> Revista independiente de investigación y reflexión teológica católica en español. Dirección editorial: P. Jaider Herrera Turizo. Colombia.",
   "",
   "## Revista",
   "- [Portada]("+base+"/): presentación y publicaciones vigentes.",
   "- [Investigaciones]("+base+"/articulos): artículos teológicos publicados.",
   "- [Mensajes]("+base+"/mensajes): mensajes de reflexión espiritual publicados.",
   "- [Fundamento teológico]("+base+"/teologia): identidad teológica de la revista.",
   "- [Autor]("+base+"/autor): información pública del autor.",
   "",
   "## Artículos publicados",
   ...articles.map(a=>entry(a.titulo,"articulos",a.slug,a.resumen)),
   "",
   "## Mensajes publicados",
   ...messages.map(m=>entry(m.titulo,"mensajes",m.slug,m.referencia||"Reflexión espiritual")),
   "",
   "## Formación",
   "- [Sedes Sapientiae](https://www.teologiafeyrazon.online/cursos/index.html): catálogo público de cursos gratuitos de teología católica; matrícula sujeta a autorización del profesor.",
   "",
   "Las investigaciones son publicaciones propias del autor; no se presentan como documentos oficiales del Magisterio ni como artículos con revisión externa por pares.",
   ""
  ].join("\n");
  return new Response(content,{headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store","X-Content-Type-Options":"nosniff"}});
 }catch{
  return new Response("Índice temporalmente no disponible.",{status:503,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}});
 }
}
