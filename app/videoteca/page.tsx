import type {Metadata} from "next";
import {publicVideos} from "@/lib/videoteca";
import {VideoCard} from "@/components/VideoCard";
import {Breadcrumbs} from "@/components/Breadcrumbs";
import {VideoPlayer} from "@/components/VideoPlayer";
import {displayDate} from "@/lib/video-link";
export const dynamic="force-dynamic";
export const metadata:Metadata={title:"Videoteca · Un minuto de profundidad",description:"Reflexiones audiovisuales de Palabras que despiertan, con la voz del P. Jaider Herrera Turizo.",alternates:{canonical:"/videoteca"}};
export default async function Videoteca(){
 const videos=await publicVideos();const latest=videos[0];
 return <section className="shell content-page pqd-videoteca"><Breadcrumbs items={[{texto:"Videoteca"}]}/><header className="pqd-video-heading"><p className="eyebrow">REFLEXIONES AUDIOVISUALES · PALABRAS QUE DESPIERTAN</p><h1>Un minuto de profundidad</h1><p className="lead">La Palabra de Dios, contemplada en imágenes y escuchada en la voz del autor.</p><p className="pqd-reference">P. Jaider Herrera Turizo</p></header>
 {latest?<><div className="pqd-video-feature"><VideoPlayer id={latest.youtube_id!} title={latest.title}/><div><p className="eyebrow">ÚLTIMA REFLEXIÓN · <time dateTime={latest.reflection_date}>{displayDate(latest.reflection_date)}</time></p><h2>{latest.title}</h2><p className="pqd-reference">{latest.bible_reference}</p><p>{latest.liturgical_day}</p><a className="button-gold" href={"/videoteca/"+latest.reflection_date}>Leer reflexión y ver video</a></div></div>{videos.length>1&&<><div className="section-divider"><h2>Archivo audiovisual</h2><span>{videos.length-1}</span></div><div className="pqd-video-grid">{videos.slice(1).map(v=><VideoCard key={v.reflection_date} video={v}/>)}</div></>}</>:<div className="empty-state"><h2>Un espacio para contemplar</h2><p>Las reflexiones audiovisuales se incorporarán aquí después de su publicación oficial.</p><a className="button-outline" href="/mensajes">Explorar mensajes</a></div>}
 </section>
}
