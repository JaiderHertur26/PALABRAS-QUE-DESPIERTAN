import Link from "next/link";
import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {publicTemas} from "@/lib/editorial-live";
import {Breadcrumbs} from "@/components/Breadcrumbs";
import {DiscussionDeferred} from "@/components/community/DiscussionDeferred";
import {avisoTestimonios} from "@/lib/community/rules";
export const dynamic="force-dynamic";
export async function generateMetadata({params}:{params:Promise<{slug:string}>}):Promise<Metadata>{
 const {slug}=await params;const t=(await publicTemas()).find(x=>x.slug===slug);
 if(!t)return {title:"Tema no disponible",robots:{index:false,follow:false}};
 return {title:t.titulo,description:t.subtitulo,alternates:{canonical:"/testimonios/"+t.slug}};
}
export default async function Tema({params}:{params:Promise<{slug:string}>}){
 const {slug}=await params;const t=(await publicTemas()).find(x=>x.slug===slug);if(!t)notFound();
 return <section className="shell content-page testimony-detail">
  <Breadcrumbs items={[{texto:"Revista",href:"/revista"},{texto:"Testimonios",href:"/testimonios"},{texto:t.titulo}]}/>
  <header className="topic-detail-header">
   <div><p className="eyebrow">TESTIMONIOS · TEMA {t.numero} · {t.categoria.toLocaleUpperCase("es")}</p>
    <h1>{t.titulo}</h1><p className="lead">{t.subtitulo}</p></div>
   <span className="topic-detail-number" aria-hidden="true">{t.numero}</span>
  </header>
  <div className="topic-reading"><p className="eyebrow">PARA SITUAR EL DIÁLOGO</p><p>{t.introduccion}</p>
   <p className="biblical-ref">Para meditar: {t.referencia}</p>
   <div className="topic-question"><span aria-hidden="true">“</span><h2>{t.pregunta}</h2></div>
  </div>
  <div className="testimony-disclaimer"><span aria-hidden="true">✧</span><p>{avisoTestimonios}</p></div>
  <DiscussionDeferred tipo="tema" id={t.slug} titulo={t.titulo}/>
  <div className="end-link"><Link className="text-link" href="/testimonios">Explorar otros temas ↗</Link></div>
 </section>;
}
