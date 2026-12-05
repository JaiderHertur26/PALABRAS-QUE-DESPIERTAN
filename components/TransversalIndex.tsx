import Link from "next/link";
import type {buildTransversal} from "@/lib/transversal";

export function TransversalIndex({paths}:{paths:ReturnType<typeof buildTransversal>}){
 if(!paths.length)return null;
 return <section id="itinerarios" className="research-cycle" aria-labelledby="transversal-title">
  <div className="research-section-top"><h2 id="transversal-title">Caminos de profundización</h2><span>LECTURA Y FORMACIÓN</span></div>
  <p className="research-cycle-lead">Investigaciones, mensajes y fichas de cursos relacionados por tema. Elige un camino y continúa tu lectura a tu ritmo.</p>
  <div className="transversal-grid">
   {paths.map(p=><article key={p.id} className="transversal-path">
    <h3>{p.title}</h3>
    <ol>{p.links.map(l=><li key={l.id}><Link prefetch={false} href={l.href}>{l.title}</Link></li>)}</ol>
    <div className="transversal-course"><span>Formación relacionada · Sedes Sapientiae</span><a className="text-link" href={p.courseUrl}>{p.course} ↗</a></div>
   </article>)}
  </div>
  <p className="research-cycle-lead">Relaciones temáticas de lectura; no equivalen a una correspondencia curricular ni sustituyen las fuentes de cada investigación.</p>
 </section>;
}
