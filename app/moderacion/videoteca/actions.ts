"use server";
import {redirect} from "next/navigation";
import {revalidatePath} from "next/cache";
import {videoEditor} from "@/lib/videoteca";
import {youtubeId,validDate,colombianToday} from "@/lib/video-link";
const base="/moderacion/videoteca";
function go(code:string):never{redirect(base+"?resultado="+code)}
export async function publishVideo(form:FormData){
 const permission=await videoEditor();if(!permission)go("denegado");
 const date=form.get("date");if(!validDate(date)||date>colombianToday())go("fecha");
 const id=youtubeId(form.get("url"));if(!id||form.get("confirm")!=="yes")go("enlace");
 const {admin,user}=permission;
 const {data:existing,error}=await admin.from("daily_reflection_videos").select("reflection_date,published_at").eq("reflection_date",date).maybeSingle();if(error)go("error");
 const now=new Date().toISOString();
 let result;
 if(existing){result=await admin.from("daily_reflection_videos").update({youtube_id:id,status:"published",published_at:existing.published_at??now,updated_at:now,updated_by:user.id}).eq("reflection_date",date).select("reflection_date")}
 else{
 const read=(key:string,max:number)=>{const v=form.get(key);return typeof v==="string"&&v.trim().length>0&&v.length<=max&&!/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(v)?v:null};
 const title=read("title",160),reference=read("reference",120),day=read("day",250),reflection=read("reflection",5000);if(!title||!reference||!day||!reflection)go("datos");
 result=await admin.from("daily_reflection_videos").insert({reflection_date:date,title,bible_reference:reference,liturgical_day:day,reflection,youtube_id:id,status:"published",published_at:now,updated_at:now,updated_by:user.id}).select("reflection_date");
 }
 if(result.error?.code==="23505")go("duplicado");if(result.error||!result.data?.length)go("error");
 revalidatePath("/videoteca");revalidatePath("/videoteca/"+date);revalidatePath("/revista");go("guardado");
}
export async function hideVideo(form:FormData){
 const permission=await videoEditor();if(!permission)go("denegado");const date=form.get("date");if(!validDate(date)||form.get("confirm")!=="yes")go("datos");
 const {error,data}=await permission.admin.from("daily_reflection_videos").update({status:"hidden",updated_at:new Date().toISOString(),updated_by:permission.user.id}).eq("reflection_date",date).eq("status","published").select("reflection_date");
 if(error||!data?.length)go("error");revalidatePath("/videoteca");revalidatePath("/videoteca/"+date);revalidatePath("/revista");go("oculto");
}
