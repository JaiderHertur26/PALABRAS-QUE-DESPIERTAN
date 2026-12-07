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
