import sharp from "sharp";
import {createClient} from "@supabase/supabase-js";
import {accesoPublicoConfigurado,supabaseProjectUrl} from "@/lib/supabase/config";

/** Entrega los PNG desde Storage PRIVADO cuando el artículo es publicable. */
export const runtime="nodejs";
export const dynamic="force-dynamic";

const bucket="pqd-article-covers-private-v1";
const denied=()=>new Response("Imagen no disponible",{status:404,headers:{"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}});
const unavailable=()=>new Response("Imagen temporalmente no disponible",{status:503,headers:{"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}});

export async function GET(_request:Request,{params}:{params:Promise<{filename:string}>}){
 const {filename:requested}=await params;
 const match=/^(art-\d{3})(-social-v1\.jpg)?$/.exec(requested);
 if(!match)return denied();
 const filename=match[1],social=!!match[2];
 const secret=process.env.SUPABASE_SECRET_KEY;
 if(!accesoPublicoConfigurado()||!secret?.startsWith("sb_secret_"))return denied();

 const db=createClient(supabaseProjectUrl,secret,{auth:{persistSession:false,autoRefreshToken:false}});
 const coverUrl="/articulos/"+filename+".png";
 const {data:article,error}=await db.from("editorial_items")
  .select("state,scheduled_at,cover_url,approved_by_author")
  .eq("kind","articulo")
  .eq("code",filename.toUpperCase())
  .eq("cover_url",coverUrl)
  .maybeSingle();

 if(error)return unavailable();
 const visible=article?.state==="published"
  ||(article?.state==="scheduled"&&!!article.scheduled_at
     &&new Date(article.scheduled_at).getTime()<=Date.now());
 if(!article||!visible||(social&&article.approved_by_author!==true))return denied();

 const {data:file,error:storageError}=await db.storage.from(bucket).download(filename+".png");
 if(storageError||!file)return unavailable();
 if(social){
  try{
   const source=Buffer.from(await file.arrayBuffer());
   const background=await sharp(source).resize(1200,630,{fit:"cover"}).blur(32).modulate({brightness:0.36}).toBuffer();
   const foreground=await sharp(source).resize(1200,630,{fit:"inside"}).png().toBuffer();
   let jpeg=await sharp(background).composite([{input:foreground,gravity:"centre"}]).jpeg({quality:82,mozjpeg:true}).toBuffer();
   if(jpeg.length>300000)jpeg=await sharp(jpeg).jpeg({quality:65,mozjpeg:true}).toBuffer();
   return new Response(new Uint8Array(jpeg),{status:200,headers:{"Content-Type":"image/jpeg","Content-Length":String(jpeg.length),"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}});
  }catch{return unavailable();}
 }
 return new Response(await file.arrayBuffer(),{
  status:200,
  headers:{"Content-Type":"image/png","Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff"}
 });
}
