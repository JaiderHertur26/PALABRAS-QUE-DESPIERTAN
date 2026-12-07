import type {Metadata} from "next";
import {notFound} from "next/navigation";
import {publicVideo} from "@/lib/videoteca";
import {VideoPlayer} from "@/components/VideoPlayer";
import {Breadcrumbs} from "@/components/Breadcrumbs";
import {displayDate,thumbnailUrl} from "@/lib/video-link";
export const dynamic="force-dynamic";
type Props={params:Promise<{fecha:string}>};
export async function generateMetadata({params}:Props):Promise<Metadata>{const {fecha}=await params;const v=await publicVideo(fecha);if(!v)return {title:"Reflexión no disponible",robots:{index:false,follow:false}};return {title:v.title,description:v.bible_reference+" · "+v.liturgical_day,alternates:{canonical:"/videoteca/"+fecha},openGraph:{title:v.title,description:v.bible_reference,images:[thumbnailUrl(v.youtube_id!)]}}}
export default async function Reflexion({params}:Props){const {fecha}=await params;const v=await publicVideo(fecha);if(!v)notFound();return <article className="shell content-page pqd-videoteca"><Breadcrumbs items={[{texto:"Videoteca",href:"/videoteca"},{texto:v.title}]}/><header className="pqd-video-heading"><p className="eyebrow"><time dateTime={fecha}>{displayDate(fecha)}</time> · {v.bible_reference}</p><h1>{v.title}</h1><p>{v.liturgical_day}</p><p className="pqd-reference">P. Jaider Herrera Turizo</p></header><div className="pqd-video-feature"><VideoPlayer id={v.youtube_id!} title={v.title}/><div className="pqd-reflection-text"><p className="eyebrow">LA REFLEXIÓN</p>{v.reflection.split(/\n\s*\n/).map((text,i)=><p key={i}>{text}</p>)}</div></div><p className="end-link"><a className="text-link" href="/videoteca">← Volver a la videoteca</a></p></article>}
