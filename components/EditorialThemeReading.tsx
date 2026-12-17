import Link from "next/link";
import type {ArticuloIndice} from "@/lib/editorial-live";
import type {Mensaje} from "@/lib/editorial";
import type {VideoReflection} from "@/lib/videoteca";
import {comparteTema,temaPorId,temasDeArticulo,temasDeMensaje,temasDeVideo,type TemaId} from "@/lib/editorial-topics";

export function EditorialThemeReading({temas,articulos,mensajes,videos=[],mensajePrincipal}:{
 temas:readonly TemaId[];articulos:ArticuloIndice[];mensajes:Mensaje[];
 videos?:VideoReflection[];mensajePrincipal?:string;
}){
 const coincide=(clasificados:readonly TemaId[])=>comparteTema(temas,clasificados);
 const articulo=articulos.find(a=>coincide(temasDeArticulo(a)));
 const mensajesDelTema=mensajes.filter(m=>coincide(temasDeMensaje(m)));
 const mensaje=mensajesDelTema.find(m=>m.id===mensajePrincipal)??mensajesDelTema[0];
 const video=videos.find(v=>coincide(temasDeVideo(v)));
 if(!articulo&&!mensaje&&!video)return null;
 return <aside className="article-related" aria-labelledby="lecturas-del-tema">
  <h2 id="lecturas-del-tema">Continúa con este tema</h2>
  <div className="article-related-links">
   {mensaje&&<Link href={"/mensajes/"+mensaje.slug} prefetch={false}><small>Reflexión</small><strong>{mensaje.titulo}</strong></Link>}
   {articulo&&<Link href={"/articulos/"+articulo.slug} prefetch={false}><small>Investigación</small><strong>{articulo.titulo}</strong></Link>}
   {video&&<Link href={"/videoteca/"+video.reflection_date} prefetch={false}><small>Reflexión audiovisual</small><strong>{video.title}</strong></Link>}
  </div>
  <nav className="editorial-topic-links" aria-label="Explorar por tema">
   {temas.map(id=><Link key={id} href={"/buscar?tema="+id} prefetch={false}>{temaPorId(id).nombre}</Link>)}
  </nav>
 </aside>;
}
