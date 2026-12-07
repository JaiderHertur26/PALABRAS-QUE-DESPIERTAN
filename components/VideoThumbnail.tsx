"use client";
import {useState,useEffect,useRef} from "react";
export function VideoThumbnail({id,title="",priority=false}:{id:string;title?:string;priority?:boolean}){
 const [fallback,setFallback]=useState(0);
 const img=useRef<HTMLImageElement>(null);
 useEffect(()=>{if(img.current?.complete&&!img.current.naturalWidth&&fallback<2)setFallback(n=>Math.min(n+1,2))},[fallback]);
 const formats=["oardefault","maxresdefault","hqdefault"];
 return <img ref={img} className={"pqd-thumbnail "+(fallback===0?"pqd-thumbnail-vertical":"pqd-thumbnail-fallback")} src={"https://i.ytimg.com/vi/"+id+"/"+formats[Math.min(fallback,2)]+".jpg"} alt={title} loading={priority?"eager":"lazy"} fetchPriority={priority?"high":"auto"} decoding="async" referrerPolicy="no-referrer" onError={()=>setFallback(n=>Math.min(n+1,2))}/>;
}
