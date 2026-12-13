import {Link} from "react-router-dom";
import {Resource} from "../newComponents/Resource";
import {getSettings,aboutFields} from "../newServices/settings";
export default function About(){
    return <section id="sobre-mi" className="jf-landing-section"><h2>Sobre mí</h2><Resource load={getSettings}>{({editorial})=><div className="jf-about">
        <div><h2>Javier Fidalgo</h2><p className="jf-body">{editorial.biography || "Soy Javier Fidalgo, fotógrafo especializado en deporte, motor, conciertos y fotografía editorial. Me gusta contar lo que ocurre a través de las imágenes."}</p>
        {aboutFields.filter(([key])=>key!=="biography" && editorial[key]).map(([key,label])=><section key={key}><h2>{label}</h2><p className="jf-body">{editorial[key]}</p></section>)}
        <Link to="#contacto">Hablemos de tu proyecto</Link></div>
        <img className="jf-portrait" src={editorial.portrait || "/fotografo-en-accion.webp"}
            alt={editorial.portrait ? "Javier Fidalgo" : "Fotógrafo mirando por el visor de su cámara"} loading="lazy" decoding="async"/>
    </div>}</Resource></section>;
}