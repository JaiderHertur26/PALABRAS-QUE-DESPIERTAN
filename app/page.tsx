import Image from "next/image";
import {publicVideos} from "@/lib/videoteca";
import {VideoCard} from "@/components/VideoCard";
import {autor,descripcion,etiquetaEstado,temporadas,fechaDePublicacion} from "@/lib/editorial";
import {publicInicio} from "@/lib/editorial-live";

export const dynamic="force-dynamic";
export const metadata={alternates:{canonical:"https://www.palabrasquedespiertan.online/",types:{"application/rss+xml":"/feed.xml"}}};
export default async function Inicio(){
 const [{articulos,temas,mensajes},videos]=await Promise.all([publicInicio(),publicVideos(3).catch(()=>[])]);
 const recientes=[...articulos].sort((a,b)=>b.fecha.localeCompare(a.fecha)||b.id.localeCompare(a.id));
 const ultimoArticulo=recientes[0];
 const destacado=mensajes[0];
 const temporadasVisibles=temporadas.filter(t=>mensajes.some(m=>m.temporada===t.id));
 const seriesVisibles=temporadasVisibles.flatMap(t=>t.series).filter(s=>mensajes.some(m=>m.serie===s.id));
 const primerArticulo=[...articulos].sort((a,b)=>a.id.localeCompare(b.id))[0];
 return <>
  <section className="edition-opening" aria-labelledby="home-title">
   <div className="shell edition-masthead">
    <div className="edition-kicker"><span>REVISTA DE INVESTIGACIÓN TEOLÓGICA</span><span>EDICIÓN DIGITAL · COLOMBIA</span></div>
    <h1 id="home-title">Palabras que <em>despiertan</em></h1>
    <div className="edition-deck"><p>{descripcion}</p><span>Dirección editorial · {autor}</span></div>
    <div className="edition-rule"><span/><span aria-hidden="true">✦</span><span/></div>
    <nav className="edition-index" aria-label="Explorar la revista">
     <a className="button-gold" href="/mensajes">Mensajes <span aria-hidden="true">↗</span></a><a href="/articulos">Investigaciones <span>{articulos.length}</span></a><a href="/videoteca">Videoteca</a><a href="/series">Series</a><a href="/temporadas">Temporadas</a><a href="/buscar">Buscar por tema ↗</a>
    </nav>
    <div className="edition-hero">
     <div className="edition-hero-copy">
      <p className="eyebrow">01 / {ultimoArticulo?"INVESTIGACIÓN EN PORTADA":"BIENVENIDOS A LA REVISTA"}</p>
      <h2>{ultimoArticulo?.titulo||"Una fe que se piensa, se contempla y se vive."}</h2>
      {ultimoArticulo?.subtitulo&&<p className="edition-subtitle">{ultimoArticulo.subtitulo}</p>}
      <p className="edition-intro">{ultimoArticulo?.resumen||descripcion}</p>
      <p className="edition-byline">{autor}{ultimoArticulo&&<> · {fechaDePublicacion(ultimoArticulo.fecha)}</>}</p>
      <div className="hero-actions">{ultimoArticulo&&<a className="button-gold" href={"/articulos/"+ultimoArticulo.slug}>Leer investigación <span aria-hidden="true">↗</span></a>}<a className={ultimoArticulo?"button-outline":"button-gold"} href="/revista">Explorar la revista ↗</a></div>
     </div>
     <figure className="edition-hero-figure">
      <a href={ultimoArticulo?"/articulos/"+ultimoArticulo.slug:"/revista"} aria-label={ultimoArticulo?"Leer "+ultimoArticulo.titulo:"Abrir la revista"}>
       <Image src={ultimoArticulo?.imagen||"/identidad/portada-oficial.png"} alt={ultimoArticulo?"Portada original de "+ultimoArticulo.titulo:"Portada original de Palabras que despiertan"} width={1024} height={1536} priority fetchPriority="high" sizes="(max-width:760px) 86vw, 32vw"/>
      </a>
      <figcaption>{ultimoArticulo?.id||"PALABRAS QUE DESPIERTAN"} · PORTADA EDITORIAL</figcaption>
     </figure>
     <aside className="edition-side">
      <p className="eyebrow">02 / LA PALABRA BREVE</p>
      {destacado&&<a className="edition-side-image" href={"/mensajes/"+destacado.slug}><Image src={destacado.imagen} alt={"Tarjeta original de "+destacado.titulo} width={1254} height={1254} sizes="(max-width:760px) 60vw, 18vw"/></a>}
      <h3>{destacado?.titulo||"Un momento para meditar"}</h3>
      <p>Una reflexión para detenernos y volver a la vida con una mirada nueva.</p>
      <a className="text-link" href={destacado?"/mensajes/"+destacado.slug:"/mensajes"}>Leer mensaje ↗</a>
     </aside>
    </div>
   </div>
  </section>
  {recientes.length>0&&<section className="shell edition-section" aria-labelledby="ultimo-articulo-titulo">
   <div className="edition-section-heading"><div><p className="eyebrow">03 / CUADERNOS DE INVESTIGACIÓN</p><h2 id="ultimo-articulo-titulo">El placer de comprender.</h2></div><a className="text-link" href="/articulos">Toda la biblioteca ↗</a></div>
   <div className="edition-research-grid">{recientes.slice(0,3).map(a=><article className="edition-research-card" key={a.id}>
    {a.imagen&&<a className="edition-research-cover" href={"/articulos/"+a.slug} aria-label={"Leer "+a.titulo}><Image src={a.imagen} alt={"Portada original "+a.id} width={1024} height={1536} sizes="(max-width:600px) 84vw, (max-width:960px) 40vw, 24vw"/></a>}
    <div><p className="eyebrow">{a.id} · INVESTIGACIÓN</p><h3><a href={"/articulos/"+a.slug}>{a.titulo}</a></h3>{a.subtitulo&&<p className="edition-subtitle">{a.subtitulo}</p>}<p>{a.resumen.slice(0,190)}{a.resumen.length>190?"…":""}</p><a className="text-link" href={"/articulos/"+a.slug}>Continuar leyendo ↗</a></div>
   </article>)}</div>
  </section>}
  <section className="edition-band" aria-labelledby="invitation-title"><div className="shell edition-band-inner"><div><p className="eyebrow">04 / EMPIEZA POR AQUÍ</p><h2 id="invitation-title">La fe no termina<br/>en una respuesta.</h2></div><div><p>Una revista para descubrir, con rigor y belleza, algo de Dios y de nuestra existencia que todavía no habíamos aprendido a mirar.</p><a className="button-outline" href={primerArticulo?"/articulos/"+primerArticulo.slug:"/teologia"}>Comenzar por los fundamentos ↗</a></div></div></section>
  {mensajes.length>0&&<section className="shell edition-section" aria-labelledby="recent-messages"><div className="edition-section-heading"><div><p className="eyebrow">05 / MOMENTOS DE LECTURA</p><h2 id="recent-messages">Palabras para el camino.</h2></div><a className="text-link" href="/mensajes">Todos los mensajes ↗</a></div>
   <div className="edition-message-grid">{mensajes.slice(0,4).map(m=><article key={m.id}><a href={"/mensajes/"+m.slug}><Image src={m.imagen} alt={"Tarjeta original de "+m.titulo} width={1254} height={1254} sizes="(max-width:600px) 45vw, 23vw"/><p className="eyebrow">{m.id} · REFLEXIÓN</p><h3>{m.titulo}</h3></a><time dateTime={m.fecha}>{fechaDePublicacion(m.fecha)}</time></article>)}</div>
  </section>}
  {videos.length>0&&<section className="shell edition-section pqd-mag-video" aria-labelledby="home-videos"><div className="edition-section-heading"><div><p className="eyebrow">REFLEXIONES AUDIOVISUALES</p><h2 id="home-videos">Un minuto de profundidad.</h2></div><a className="text-link" href="/videoteca">Toda la videoteca →</a></div><div className="pqd-video-grid">{videos.map(v=><VideoCard key={v.reflection_date} video={v}/>)}</div></section>}
  <section className="shell edition-section" aria-labelledby="routes-title"><div className="edition-section-heading"><div><p className="eyebrow">06 / RUTAS DE LECTURA</p><h2 id="routes-title">Cada descubrimiento abre otro.</h2></div><a className="text-link" href="/buscar">Buscar por tema ↗</a></div>
   <div className="edition-routes">{seriesVisibles.slice(0,3).map((s,i)=><a className="edition-route" href={"/series/"+s.id} key={s.id}><span>0{i+1}</span><div><p className="eyebrow">SERIE</p><h3>{s.titulo}</h3><small>{etiquetaEstado(mensajes.filter(m=>m.serie===s.id).length)}</small></div><span aria-hidden="true">↗</span></a>)}
   <a className="edition-route" href="/temporadas"><span>◇</span><div><p className="eyebrow">COLECCIONES</p><h3>Temporadas de reflexión</h3><small>{temporadasVisibles.length} itinerarios disponibles</small></div><span aria-hidden="true">↗</span></a>
   <a className="edition-route" href="/teologia"><span>✝</span><div><p className="eyebrow">FUNDAMENTOS</p><h3>La fe que busca comprender</h3><small>Conoce nuestro método de investigación</small></div><span aria-hidden="true">↗</span></a></div>
  </section>
  <section className="shell edition-section home-testimony-preview" aria-labelledby="testimony-preview-title"><div className="edition-section-heading"><div><p className="eyebrow">07 / COMUNIDAD DE LECTORES</p><h2 id="testimony-preview-title">Escuchar la vida.</h2></div><a className="text-link" href="/testimonios">Explorar temas ↗</a></div><div className="topic-grid compact">{temas.filter(t=>t.destacado).map(t=><a key={t.slug} href={"/testimonios/"+t.slug} className="topic-card"><span className="topic-number">{t.numero}</span><p className="eyebrow">{t.categoria}</p><h3>{t.titulo}</h3><p>{t.pregunta}</p><span className="topic-cta">Leer y compartir ↗</span></a>)}</div></section>
  <section className="edition-colophon"><div className="shell edition-band-inner"><div><p className="eyebrow">08 / DIRECCIÓN EDITORIAL</p><h2>{autor}</h2><p>Una propuesta católica de lectura, investigación y diálogo.</p></div><div className="hero-actions"><a className="button-outline" href="/autor">Sobre el autor ↗</a><a className="button-gold" href="/novedades">Ver novedades ↗</a></div></div></section>
 </>;
}
