// Only canonical YouTube video IDs enter the database; never embed an arbitrary URL.
export function youtubeId(value:unknown):string|null{
 if(typeof value!=="string"||value.length>2048)return null;
 try{
 const u=new URL(value.trim());if(u.protocol!=="https:"||u.username||u.password||u.port)return null;
 let id:string|null=null;
 if(u.hostname==="youtu.be")id=/^\/([A-Za-z0-9_-]{11})\/?$/.exec(u.pathname)?.[1]??null;
 else if(["youtube.com","www.youtube.com","m.youtube.com"].includes(u.hostname)){
 if(u.pathname==="/watch")id=u.searchParams.get("v");
 else id=/^\/(?:shorts|embed|live)\/([A-Za-z0-9_-]{11})\/?$/.exec(u.pathname)?.[1]??null;
 }
 return id&&/^[A-Za-z0-9_-]{11}$/.test(id)?id:null;
 }catch{return null}
}
export function validDate(value:unknown):value is string{
 if(typeof value!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;
 const d=new Date(value+"T12:00:00Z");return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;
}
export function colombianToday(){return new Intl.DateTimeFormat("en-CA",{timeZone:"America/Bogota",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date())}
export const watchUrl=(id:string)=>"https://www.youtube.com/watch?v="+id;
export const thumbnailUrl=(id:string)=>"https://i.ytimg.com/vi/"+id+"/hqdefault.jpg";
export const embedUrl=(id:string)=>"https://www.youtube-nocookie.com/embed/"+id+"?rel=0&playsinline=1&autoplay=1";
export const displayDate=(date:string)=>new Intl.DateTimeFormat("es-CO",{dateStyle:"long",timeZone:"UTC"}).format(new Date(date+"T12:00:00Z"));
