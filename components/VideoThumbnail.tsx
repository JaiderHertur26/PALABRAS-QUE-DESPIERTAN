"use client";
import {useState,useEffect,useRef} from "react";
const editorialCovers=new Set(["04in3Q45yoc","SxoNH3ciXws","2r9FuDJ5X1M","WqM2NERECOU"]);
export function VideoThumbnail({id,title="",priority=false}:{id:string;title?:string;priority?:boolean}){
 const [index,setIndex]=useState(0);
 const img=useRef<HTMLImageElement>(null);
 const local=editorialCovers.has(id);
 const candidates=[...(local?["/videoteca-portadas/"+id+".jpg"]:[]),"https://i.ytimg.com/vi/"+id+"/maxresdefault.jpg","https://i.ytimg.com/vi/"+id+"/oardefault.jpg","https://i.ytimg.com/vi/"+id+"/hqdefault.jpg","https://i.ytimg.com/vi/"+id+"/mqdefault.jpg"];
 const reject=()=>setIndex(n=>n===index?Math.min(n+1,candidates.length):n);
 const check=(el:HTMLImageElement)=>{if(el.complete&&(el.naturalWidth<240||el.naturalHeight<180))reject()};
 useEffect(()=>{if(img.current)check(img.current)},[index]);
 if(index>=candidates.length)return <span className="pqd-thumbnail-unavailable" aria-label={title||"Reflexión audiovisual"}>Palabras que despiertan</span>;
 return <img key={index} ref={img} className={"pqd-thumbnail "+((candidates[index].startsWith("/videoteca-portadas/")||candidates[index].endsWith("/maxresdefault.jpg")||candidates[index].endsWith("/oardefault.jpg"))?"pqd-thumbnail-editorial":"pqd-thumbnail-fallback")} src={candidates[index]} alt={title} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async" referrerPolicy="no-referrer" onLoad={e=>check(e.currentTarget)} onError={reject}/>;
}
