import type {ArticuloPublico} from "@/lib/community/publications";
const definiciones=[
 {id:"ciclo-i",inicio:1,fin:12,titulo:"Ciclo I · El amor que nos crea, redime e incorpora",ejes:"CREACIÓN · REDENCIÓN · COMUNIÓN",descripcion:"El camino desde la creación por Cristo hasta la esperanza de la Jerusalén celestial."},
 {id:"ciclo-ii",inicio:13,fin:24,titulo:"Ciclo II · El amor que transforma",ejes:"GRACIA · LIBERTAD · CONCIENCIA · CARIDAD",descripcion:"De la comunión recibida a la respuesta humana: la gracia, el discernimiento y el amor que se convierte en vida."},
 {id:"ciclo-iii",inicio:25,fin:30,titulo:"Ciclo III · El amor que nos envía y sostiene nuestra esperanza",ejes:"VOCACIÓN · MISIÓN · ESPERANZA",descripcion:"La vida recibida y transformada se convierte en misión y permanece orientada hacia su plenitud."},
 {id:"ciclo-iv",inicio:31,fin:40,titulo:"Ciclo IV · El misterio de Dios que se deja conocer",ejes:"REVELACIÓN · ESCRITURA · FE · RAZÓN",descripcion:"El camino de la inteligencia y de la fe hacia el Dios que ha querido darse a conocer."},
 {id:"ciclo-v",inicio:41,fin:50,titulo:"Ciclo V · El Espíritu que atraviesa la historia",ejes:"ENCARNACIÓN · PASCUA · EUCARISTÍA",descripcion:"Del seno de María al altar: el don del Espíritu y nuestra participación en la vida de Cristo."}
];
/** Recibe exclusivamente las publicaciones visibles devueltas por editorial-live. */
export function agruparCiclos<T extends Pick<ArticuloPublico,"id">>(visibles:T[]){
 const grupos=definiciones.map(d=>({...d,articulos:visibles.filter(a=>{const n=Number(a.id.slice(4));return n>=d.inicio&&n<=d.fin})})).filter(g=>g.articulos.length>0).reverse();
 const restantes=visibles.filter(a=>!grupos.some(g=>g.articulos.includes(a)));
 return restantes.length?[{id:"otras-investigaciones",inicio:0,fin:0,titulo:"Otras investigaciones",ejes:"CONTINUIDAD EDITORIAL",descripcion:"Investigaciones disponibles de la colección.",articulos:restantes},...grupos]:grupos;
}
