"use client";
import {useState} from "react";
import {embedUrl,thumbnailUrl,watchUrl} from "@/lib/video-link";
export function VideoPlayer({id,title}:{id:string;title:string}){
 const [active,setActive]=useState(false);
 return <div className="pqd-player-wrap"><div className="pqd-player">
 {active?<iframe src={embedUrl(id)} title={"Reflexión: "+title} allow="autoplay; accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen" allowFullScreen referrerPolicy="strict-origin-when-cross-origin"/>:<button type="button" className="pqd-play-poster" onClick={()=>setActive(true)} aria-label={"Reproducir "+title}><img src={thumbnailUrl(id)} alt="" referrerPolicy="no-referrer"/><span className="pqd-play-icon" aria-hidden="true">▶</span><span className="pqd-play-text">Reproducir reflexión</span></button>}
 </div><p className="pqd-player-note">Al reproducir, se conecta con YouTube. <a className="inline-link" href={watchUrl(id)} target="_blank" rel="noopener noreferrer">Ver en YouTube</a></p></div>;
}
