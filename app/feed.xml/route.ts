import {publicNovedades} from "@/lib/editorial-news";
export const dynamic="force-dynamic";
export const revalidate=0;
const site="https://www.palabrasquedespiertan.online";
function escapeXml(s:string){return s.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&apos;");}
function fechaRss(d:string){const date=new Date(d+"T12:00:00Z");return Number.isNaN(date.getTime())?new Date(0).toUTCString():date.toUTCString();}
export async function GET(){
 const items=await publicNovedades(30);
 const xml='<?xml version="1.0" encoding="UTF-8"?>'+'<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom"><channel>'+
 '<title>Palabras que despiertan — Novedades</title><link>'+site+'</link>'+
 '<description>Investigaciones, mensajes y reflexiones audiovisuales de Palabras que despiertan.</description>'+
 '<language>es-CO</language><atom:link href="'+site+'/feed.xml" rel="self" type="application/rss+xml"/>'+
 items.map(i=>{
  const url=escapeXml(site+i.ruta);
  return '<item><title>'+escapeXml(i.titulo)+'</title><link>'+url+'</link>'+
   '<guid isPermaLink="true">'+url+'</guid><pubDate>'+fechaRss(i.fecha)+'</pubDate>'+
   '<category>'+escapeXml(i.tipo)+'</category><description>'+escapeXml(i.descripcion.slice(0,450))+'</description></item>';
 }).join("")+
 '</channel></rss>';
 return new Response(xml,{headers:{"Content-Type":"application/rss+xml; charset=utf-8",
  "Cache-Control":"public, s-maxage=60, stale-while-revalidate=30","X-Content-Type-Options":"nosniff"}});
}
