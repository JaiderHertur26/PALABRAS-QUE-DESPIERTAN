import Image from "next/image";
import type { Metadata } from "next";
import { temporadas, seriePorId, extracto } from "@/lib/editorial";
import {publicMensajes} from "@/lib/editorial-live";
import {buscarPublicos} from "@/lib/search-live";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { ArchiveFilters } from "@/components/ArchiveFilters";
import { MessageCard } from "@/components/MessageCard";
import { SectionIntro } from "@/components/SectionIntro";

export const metadata: Metadata = {alternates:{canonical:"/mensajes"}, title: "Mensajes", description: "Archivo público de reflexiones de Palabras que despiertan." };
type Parametros = {q?:string; temporada?:string; serie?:string; orden?:string};
export const dynamic="force-dynamic";
export default async function Mensajes({searchParams}: {searchParams: Promise<Parametros>}) {
 const p=await searchParams;
 const q=typeof p.q==="string"?p.q.slice(0,120):"";
 const temporada=temporadas.some(t=>t.id===p.temporada)?p.temporada:"";
 const serie=p.serie && seriePorId(p.serie)?p.serie:"";
 const orden=["recientes","antiguos","numero"].includes(p.orden??"")?p.orden:"recientes";
 const resultado=await buscarPublicos({q,temporada,serie,orden});
 const publicados=await publicMensajes();
 const filtrado=Boolean(q||temporada||serie||orden!=="recientes");
 const destacado=!filtrado?resultado[0]:undefined;
 return <div className="shell content-page">
  <Breadcrumbs items={[{texto:"Mensajes"}]}/>
  <SectionIntro eyebrow="ARCHIVO DE REFLEXIONES" title="Mensajes que despiertan" description="Palabras breves para leer despacio, contemplar y llevar a la vida. Este archivo muestra únicamente los pensamientos publicados y verificados."/>
  {destacado&&<section className="message-edition-feature" aria-labelledby="message-edition-title">
    <a className="message-edition-art" href={"/mensajes/"+destacado.slug}><Image src={destacado.imagen} alt={"Tarjeta original de "+destacado.titulo} width={1254} height={1254} sizes="(max-width:680px) 85vw, 360px"/></a>
    <div><p className="eyebrow">LECTURA DESTACADA / {destacado.id}</p><h2 id="message-edition-title">{destacado.titulo}</h2><p className="message-edition-excerpt">{extracto(destacado.texto)}</p><a className="button-gold" href={"/mensajes/"+destacado.slug}>Leer y contemplar</a></div>
  </section>}
  <ArchiveFilters q={q} temporada={temporada} serie={serie} orden={orden} published={publicados}/>
  <div className="archive-result-header"><p role="status">{resultado.length} {resultado.length===1?"reflexión disponible":"reflexiones disponibles"}{filtrado?" con estos filtros":""}</p>
   <span className="archive-note">{publicados.length} {publicados.length===1?"mensaje publicado":"mensajes publicados"} en el archivo</span>
  </div>
  {resultado.length>0 ? <div className={publicados.length<=2&&!filtrado?"archive-feature-layout":""}>
    <div className="cards-grid">{resultado.map(m=><MessageCard key={m.id} mensaje={m}/>)}</div>
    {publicados.length<=2&&!filtrado&&<aside className="archive-companion">
      <p className="eyebrow">EL CAMINO COMIENZA</p>
      <h2>Aprender a confiar</h2>
      <p>La publicación de Palabras que despiertan comenzó con la Temporada 07 y la serie «La oración que abre el corazón».</p>
      <p>Los pensamientos siguientes aparecerán aquí únicamente después de comprobar su publicación. Mientras tanto, puedes volver a esta primera reflexión y profundizar en su fundamento bíblico.</p>
      <a className="text-link" href="/series/T07-S01">Conocer la primera serie ↗</a>
    </aside>}
  </div> :
   <div className="empty-state"><h2>No encontramos reflexiones con esos criterios</h2><p>Prueba una palabra más general o regresa al archivo completo. Los mensajes pendientes de publicación no aparecen en esta página.</p><a className="button-outline" href="/mensajes">Ver todos los mensajes</a></div>}
 </div>;
}
