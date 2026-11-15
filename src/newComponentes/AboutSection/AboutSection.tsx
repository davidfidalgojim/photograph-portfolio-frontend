
import {
    ArrowRight,
    ArrowUpRight,
} from "lucide-react";

import "./AboutSection.scss";

interface AboutSectionProps {
    imageUrl: string;
    imageAlt?: string;
    title?: string;
    introduction?: string;
    description?: string;
    photographerName?: string;
    contactHref?: string;
    portfolioHref?: string;
}

export default function AboutSection({
                                         imageUrl,
                                         imageAlt = "Javier Fidalgo, fotógrafo",
                                         title = "UNA MIRADA PROPIA A CADA HISTORIA.",
                                         introduction = "Soy Javier Fidalgo, fotógrafo especializado en deporte, motor, conciertos y fotografía editorial.",
                                         description = "Me gusta contar lo que ocurre a través de las imágenes. Capturar la emoción de una carrera, la intensidad de un concierto o los detalles que hacen único cada acontecimiento. Mi trabajo combina una mirada documental con la búsqueda de instantes que merecen permanecer.",
                                         photographerName = "Javier Fidalgo",
                                         contactHref = "#contacto",
                                         portfolioHref = "#categorias",
                                     }: AboutSectionProps) {
    return (
        <section
            id="sobre-mi"
            className="aboutSection"
            aria-labelledby="about-section-title"
        >
            <div className="aboutSection__container">
                <div className="aboutSection__header">
                    <h2 className="aboutSection__sectionTitle">
                        SOBRE MÍ
                    </h2>

                    <span className="aboutSection__headerCaption">
            EL FOTÓGRAFO DETRÁS DEL OBJETIVO
          </span>
                </div>

                <div className="aboutSection__layout">
                    <div className="aboutSection__visual">
                        <img
                            src={imageUrl}
                            alt={imageAlt}
                            className="aboutSection__image"
                            loading="lazy"
                            decoding="async"
                        />

                        <div
                            className="aboutSection__imageOverlay"
                            aria-hidden="true"
                        />

                        <div className="aboutSection__photoCredit">
                            <span>{photographerName}</span>
                            <span>PHOTOGRAPHY</span>
                        </div>
                    </div>

                    <div className="aboutSection__content">
                        <div className="aboutSection__eyebrow">
                            <span className="aboutSection__eyebrowLine" />

                            <span>
                FOTOGRAFÍA DEPORTIVA Y EDITORIAL
              </span>
                        </div>

                        <h3
                            id="about-section-title"
                            className="aboutSection__title"
                        >
                            {title}
                        </h3>

                        <p className="aboutSection__introduction">
                            {introduction}
                        </p>

                        <p className="aboutSection__description">
                            {description}
                        </p>

                        <div className="aboutSection__actions">
                            <a
                                href={contactHref}
                                className="aboutSection__primaryButton"
                            >
                <span>
                  Hablemos de tu proyecto
                </span>

                                <ArrowUpRight
                                    size={17}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </a>

                            <a
                                href={portfolioHref}
                                className="aboutSection__secondaryLink"
                            >
                <span>
                  Ver mis trabajos
                </span>

                                <ArrowRight
                                    size={16}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
}
