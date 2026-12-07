import type {Metadata} from "next";
import {publicVideos,publicVideoArchive} from "@/lib/videoteca";
import {VideoCard} from "@/components/VideoCard";
import {Breadcrumbs} from "@/components/Breadcrumbs";
import {VideoPlayer} from "@/components/VideoPlayer";
import {ShareReflection} from "@/components/ShareReflection";
import {displayDate} from "@/lib/video-link";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Videoteca · Un minuto de profundidad",description:"Reflexiones audiovisuales de Palabras que despiertan, con la voz del P. Jaider Herrera Turizo.",alternates:{canonical:"/videoteca"}};
export default async function Videoteca({searchParams}:{searchParams:Promise<{page?:string;mes?:string}>}){
 const q=await searchParams;const month=typeof q.mes==="string"&&/^20\d{2}-(0[1-9]|1[0-2])$/.test(q.mes)?q.mes:"";const requested=typeof q.page==="string"&&/^\d{1,4}$/.test(q.page)?Math.max(1,Number(q.page)):1;
 const [recent,archive]=await Promise.all([publicVideos(1),publicVideoArchive(requested,month)]);
 const latest=recent[0], page=archive.page;
 const link=(p:number)=>"/videoteca?"+new URLSearchParams({...(month?{mes:month}:{}),page:String(p)}).toString()+"#archivo";
 return <section className="shell content-page pqd-videoteca"><Breadcrumbs items={[{texto:"Videoteca"}]}/><header className="pqd-video-heading pqd-video-masthead"><p className="eyebrow">VIDEOTECA · PALABRAS QUE DESPIERTAN</p><h1>Un minuto de <em>profundidad.</em></h1><p className="lead">La Palabra de Dios, contemplada en imágenes y escuchada en la voz del autor.</p><div className="pqd-masthead-foot"><span>P. Jaider Herrera Turizo</span><a className="text-link" href="#archivo">Explorar el archivo ↓</a></div></header>
 {latest?<div className="pqd-video-feature pqd-video-hero"><VideoPlayer id={latest.youtube_id!} title={latest.title}/><div className="pqd-hero-copy"><p className="eyebrow">REFLEXIÓN MÁS RECIENTE</p><time className="pqd-date" dateTime={latest.reflection_date}>{displayDate(latest.reflection_date)}</time><h2>{latest.title}</h2><p className="pqd-reference">{latest.bible_reference}</p><p className="pqd-liturgical">{latest.liturgical_day}</p><p className="pqd-excerpt">{latest.reflection.split(/\n\s*\n/)[0]}</p><div className="pqd-hero-actions"><a className="button-gold" href={"/videoteca/"+latest.reflection_date}>Leer reflexión completa →</a><ShareReflection title={latest.title} date={latest.reflection_date}/></div></div></div>:<div className="empty-state"><h2>Un espacio para contemplar</h2><p>Las reflexiones audiovisuales se incorporarán aquí después de su publicación oficial.</p></div>}
 <section id="archivo" className="pqd-archive" aria-labelledby="archive-title"><div className="pqd-archive-heading"><div><p className="eyebrow">LA PALABRA CADA DÍA</p><h2 id="archive-title">Archivo audiovisual</h2><p>{archive.total} {archive.total===1?"reflexión":"reflexiones"}{month?" en el mes seleccionado":""}</p></div><form className="pqd-filter" action="/videoteca#archivo"><label htmlFor="mes">Explorar por mes</label><div><input type="month" id="mes" name="mes" defaultValue={month}/><button className="button-outline" type="submit">Buscar</button>{month&&<a className="text-link" href="/videoteca#archivo">Ver todo</a>}</div></form></div>
 {archive.videos.length?<div className="pqd-video-grid">{archive.videos.map(v=><VideoCard key={v.reflection_date} video={v}/>)}</div>:<p className="empty-state">No hay reflexiones publicadas para este período.</p>}{archive.pages>1&&<nav className="pqd-pagination" aria-label="Páginas del archivo">{page>1&&<a className="button-outline" href={link(page-1)}>← Anteriores</a>}<span>Página {page} de {archive.pages}</span>{page<archive.pages&&<a className="button-outline" href={link(page+1)}>Siguientes →</a>}</nav>}</section>
 </section>
}
