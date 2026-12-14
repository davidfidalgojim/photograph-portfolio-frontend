import { Link } from "react-router-dom";
import { Resource } from "../../components/Resource";
import { getSettings, aboutFields, aboutDefaults, portraitUrl } from "../../services/site/settings";
export default function About() {
    return (
        <section id="sobre-mi" className="jf-landing-section" aria-labelledby="sobre-mi-titulo">
            <Resource load={getSettings}>
                {({ editorial }) => (
                    <>
                        <h2 id="sobre-mi-titulo">{editorial.aboutTitle || aboutDefaults.title}</h2>
                        <div className="jf-about">
                            <div>
                                <h3>{editorial.aboutName || aboutDefaults.name}</h3>
                                <p className="jf-body">
                                    {editorial.biography ?? aboutDefaults.biography}
                                </p>
                                {aboutFields
                                    .filter(([key]) => key !== "biography" && editorial[key])
                                    .map(([key, label]) => (
                                        <section key={key}>
                                            <h3>{label}</h3>
                                            <p className="jf-body">{editorial[key]}</p>
                                        </section>
                                    ))}
                                <Link to="#contacto">Hablemos de tu proyecto</Link>
                            </div>
                            <img
                                className="jf-portrait"
                                src={portraitUrl(editorial.portrait)}
                                alt={
                                    editorial.portrait
                                        ? editorial.aboutName || aboutDefaults.name
                                        : "Fotógrafo mirando por el visor de su cámara"
                                }
                                loading="lazy"
                                decoding="async"
                            />
                        </div>
                    </>
                )}
            </Resource>
        </section>
    );
}
