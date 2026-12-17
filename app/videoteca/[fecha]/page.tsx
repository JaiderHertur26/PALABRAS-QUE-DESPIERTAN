import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {publicVideo,neighborVideos} from "@/lib/videoteca";
import {VideoPlayer} from "@/components/VideoPlayer";
import {VideoCard} from "@/components/VideoCard";
import {ShareReflection} from "@/components/ShareReflection";
import {Breadcrumbs} from "@/components/Breadcrumbs";
import {EditorialThemeReading} from "@/components/EditorialThemeReading";
import {publicArticulosIndice,publicMensajes} from "@/lib/editorial-live";
import {temasDeVideo} from "@/lib/editorial-topics";
import {displayDate,thumbnailUrl} from "@/lib/video-link";
export const dynamic="force-dynamic";
type Props={params:Promise<{fecha:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {fecha}=await params;const v=await publicVideo(fecha);if(!v)return {title:"Reflexión no disponible",robots:{index:false,follow:false}};const description=v.reflection.split(/\n\s*\n/)[0].slice(0,160);return {title:v.title,description,alternates:{canonical:"/videoteca/"+fecha},openGraph:{title:v.title,description,images:[thumbnailUrl(v.youtube_id!)]},twitter:{card:"summary_large_image",title:v.title,description,images:[thumbnailUrl(v.youtube_id!)]}}}
export default async function Reflexion({params}:Props){const {fecha}=await params;const v=await publicVideo(fecha);if(!v)notFound();
 const temas=temasDeVideo(v);
 const [neighbors,articulos,mensajes]=await Promise.all([
  neighborVideos(fecha),temas.length?publicArticulosIndice():[],temas.length?publicMensajes():[]
 ]);
 return <article className="shell content-page pqd-videoteca pqd-video-detail"><Breadcrumbs items={[{texto:"Videoteca",href:"/videoteca"},{texto:v.title}]}/><header className="pqd-video-heading"><p className="eyebrow">REFLEXIÓN DEL DÍA · <time dateTime={fecha}>{displayDate(fecha)}</time></p><h1>{v.title}</h1><p className="pqd-reference">{v.bible_reference}</p><p className="pqd-liturgical">{v.liturgical_day}</p><div className="pqd-masthead-foot"><span>P. Jaider Herrera Turizo</span><ShareReflection title={v.title} date={fecha}/></div></header><div className="pqd-video-feature pqd-reading-feature"><VideoPlayer id={v.youtube_id!} title={v.title}/><div className="pqd-reflection-text"><p className="eyebrow">LA REFLEXIÓN · TEXTO ÍNTEGRO</p>{v.reflection.split(/\n\s*\n/).map((text,i)=><p key={i}>{text}</p>)}</div></div>
 <EditorialThemeReading temas={temas} articulos={articulos} mensajes={mensajes}/>
 {neighbors.length>0&&<section className="pqd-archive" aria-labelledby="more-reflections"><div className="pqd-archive-heading"><h2 id="more-reflections">Continúa contemplando</h2><a className="text-link" href="/videoteca#archivo">Toda la videoteca →</a></div><div className="pqd-video-grid">{neighbors.map(n=><VideoCard key={n.reflection_date} video={n}/>)}</div></section>}<p className="end-link"><a className="text-link" href="/videoteca">← Volver a la videoteca</a></p></article>}
