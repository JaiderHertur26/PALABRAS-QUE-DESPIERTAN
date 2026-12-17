import "server-only";
import {publicArticulos,publicMensajes} from "@/lib/editorial-live";
import {publicVideos} from "@/lib/videoteca";

export async function publicNovedades(limite:number){
 const [articulos,mensajes,videos]=await Promise.all([
  publicArticulos(),publicMensajes(),publicVideos(limite).catch(()=>[])
 ]);
 return [
  ...articulos.map(a=>({
   codigo:a.id,titulo:a.titulo,descripcion:a.resumen||a.subtitulo,fecha:a.fecha,
   ruta:"/articulos/"+a.slug,tipo:"Investigación"
  })),
  ...mensajes.map(m=>({
   codigo:m.id,titulo:m.titulo,descripcion:m.texto,fecha:m.fecha,
   ruta:"/mensajes/"+m.slug,tipo:"Reflexión"
  })),
  ...videos.map(v=>({
   codigo:null,titulo:v.title,descripcion:v.reflection.trim().split(/\n\s*\n/)[0],fecha:v.reflection_date,
   ruta:"/videoteca/"+v.reflection_date,tipo:"Reflexión audiovisual"
  }))
 ].sort((a,b)=>b.fecha.localeCompare(a.fecha)
  ||(b.codigo??"VIDEO").localeCompare(a.codigo??"VIDEO")).slice(0,limite);
}
