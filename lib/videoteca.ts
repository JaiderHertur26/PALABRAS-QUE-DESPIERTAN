import "server-only";
import {cache} from "react";
import {clienteModeracion,usuarioVerificado,esModerador} from "@/lib/supabase/server";
import {colombianToday,validDate} from "@/lib/video-link";
export type VideoReflection={reflection_date:string;title:string;bible_reference:string;liturgical_day:string;reflection:string;youtube_id:string|null;status:"draft"|"published"|"hidden";published_at:string|null};
const fields="reflection_date,title,bible_reference,liturgical_day,reflection,youtube_id,status,published_at";
export async function videoEditor(){const {user}=await usuarioVerificado();const admin=clienteModeracion();return user?.email_confirmed_at&&admin&&await esModerador(user.id)?{user,admin}:null}
const publicQuery=()=>{const admin=clienteModeracion();if(!admin)throw Error("VIDEO_DB_UNAVAILABLE");return admin.from("daily_reflection_videos").select(fields).eq("status","published").not("youtube_id","is",null).lte("published_at",new Date().toISOString()).lte("reflection_date",colombianToday())};
const verified=(row:VideoReflection)=>validDate(row.reflection_date)&&typeof row.youtube_id==="string"&&/^[A-Za-z0-9_-]{11}$/.test(row.youtube_id)&&row.status==="published"&&!!row.published_at;
export const publicVideos=cache(async(limit=100):Promise<VideoReflection[]>=>{const {data,error}=await publicQuery().order("reflection_date",{ascending:false}).limit(Math.min(100,Math.max(1,limit)));if(error)throw Error("VIDEO_DB_UNAVAILABLE");return ((data??[]) as VideoReflection[]).filter(verified)});
export const publicVideo=cache(async(date:string):Promise<VideoReflection|null>=>{if(!validDate(date))return null;const {data,error}=await publicQuery().eq("reflection_date",date).maybeSingle();if(error)throw Error("VIDEO_DB_UNAVAILABLE");const row=data as VideoReflection|null;return row&&verified(row)?row:null});

// Paginated archive and chronological neighbors; reuse the exact public visibility gate.
export const publicVideoArchive=cache(async(requested:number,month:string)=>{
 const query=()=>{let q=publicQuery();if(month){const start=month+"-01",next=new Date(start+"T12:00:00Z");next.setUTCMonth(next.getUTCMonth()+1);q=q.gte("reflection_date",start).lt("reflection_date",next.toISOString().slice(0,10))}return q};
 const size=12;
 const admin=clienteModeracion();if(!admin)throw Error("VIDEO_DB_UNAVAILABLE");
 let countQuery=admin.from("daily_reflection_videos").select("reflection_date",{count:"exact",head:true}).eq("status","published").not("youtube_id","is",null).lte("published_at",new Date().toISOString()).lte("reflection_date",colombianToday());
 if(month){const start=month+"-01",next=new Date(start+"T12:00:00Z");next.setUTCMonth(next.getUTCMonth()+1);countQuery=countQuery.gte("reflection_date",start).lt("reflection_date",next.toISOString().slice(0,10))}
 const countResult=await countQuery;if(countResult.error)throw Error("VIDEO_DB_UNAVAILABLE");
 const total=countResult.count??0,pages=Math.max(1,Math.ceil(total/size)),page=Math.min(pages,Math.max(1,requested));const {data:items,error:e}=await query().order("reflection_date",{ascending:false}).range((page-1)*size,page*size-1);if(e)throw Error("VIDEO_DB_UNAVAILABLE");return {videos:((items??[]) as VideoReflection[]).filter(verified),total,pages,page};
});
export const neighborVideos=cache(async(date:string):Promise<VideoReflection[]>=>{
 if(!validDate(date))return [];
 const [newer,older]=await Promise.all([publicQuery().gt("reflection_date",date).order("reflection_date",{ascending:true}).limit(1),publicQuery().lt("reflection_date",date).order("reflection_date",{ascending:false}).limit(2)]);
 if(newer.error||older.error)return [];
 return ([...(newer.data??[]),...(older.data??[])] as VideoReflection[]).filter(verified);
});
