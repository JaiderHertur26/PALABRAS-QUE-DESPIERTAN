"use client";
import {useState,useRef} from "react";
import {embedUrl,watchUrl} from "@/lib/video-link";
import {VideoThumbnail} from "./VideoThumbnail";
export function VideoPlayer({id,title}:{id:string;title:string}){
 const [active,setActive]=useState(false);
 const focus=useRef<HTMLIFrameElement>(null);
 return <div className="pqd-player-wrap"><div className="pqd-player">
 {active?<iframe ref={focus} src={embedUrl(id)} title={"Reflexión: "+title} allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin" onLoad={()=>focus.current?.focus()}/>:<button type="button" className="pqd-play-poster" onClick={()=>setActive(true)} aria-label={"Reproducir "+title}><VideoThumbnail key={id} id={id} priority/><span className="pqd-play-icon" aria-hidden="true">▶</span><span className="pqd-play-text">Reproducir reflexión</span></button>}
 </div><div className="pqd-player-tools"><a href={watchUrl(id)} target="_blank" rel="noopener noreferrer" className="text-link">Ver en YouTube ↗</a>{active&&<button type="button" className="pqd-stop" onClick={()=>setActive(false)}>Cerrar reproductor</button>}</div><p className="pqd-player-note">El reproductor de YouTube se activa al pulsar reproducir.</p></div>;
}
