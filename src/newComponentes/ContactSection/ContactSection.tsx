
import {
    ArrowUpRight,
    LucideCamera,
    Mail,
    MapPin,
} from "lucide-react";

import {
    ContactForm,
    type ContactFormValues,
} from "../ContactForm/ContactForm";

import "./ContactSection.scss";

interface ContactSectionProps {
    onSubmit: (
        values: ContactFormValues
    ) => void | Promise<void>;
    email?: string;
    location?: string;
    instagramUrl?: string;
}

export default function ContactSection({
                                           onSubmit,
                                           email,
                                           location = "Madrid, España",
                                           instagramUrl = "https://www.instagram.com/javierfidalgo.photo/",
                                       }: ContactSectionProps) {
    return (
        <section
            id="contacto"
            className="contactSection"
            aria-labelledby="contact-section-title"
        >
            <div className="contactSection__container">
                <header className="contactSection__sectionHeader">
                    <h2
                        id="contact-section-title"
                        className="contactSection__sectionTitle"
                    >
                        CONTACTO
                    </h2>
                </header>

                <div className="contactSection__layout">
                    <div className="contactSection__information">
                        <div className="contactSection__introduction">
                            <div className="contactSection__eyebrow">
                                <span className="contactSection__eyebrowLine" />

                                <span>TRABAJEMOS JUNTOS</span>
                            </div>

                            <h3 className="contactSection__headline">
                                ¿TIENES UNA HISTORIA QUE CONTAR?
                            </h3>

                            <p className="contactSection__description">
                                ¿Necesitas un fotógrafo para un evento,
                                una sesión o una colaboración?
                                Cuéntame tu idea y hablemos de cómo
                                convertirla en imágenes.
                            </p>
                        </div>

                        <div className="contactSection__details">
                            {email && (
                                <a
                                    href={`mailto:${email}`}
                                    className="contactSection__detail contactSection__detail--link"
                                >
                  <span className="contactSection__detailIcon">
                    <Mail
                        size={19}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />
                  </span>

                                    <span className="contactSection__detailContent">
                    <span>CORREO ELECTRÓNICO</span>
                    <strong>{email}</strong>
                  </span>

                                    <ArrowUpRight
                                        size={17}
                                        className="contactSection__detailArrow"
                                        aria-hidden="true"
                                    />
                                </a>
                            )}

                            <div className="contactSection__detail">
                <span className="contactSection__detailIcon">
                  <MapPin
                      size={19}
                      strokeWidth={1.8}
                      aria-hidden="true"
                  />
                </span>

                                <span className="contactSection__detailContent">
                  <span>UBICACIÓN</span>
                  <strong>{location}</strong>
                </span>
                            </div>
                        </div>

                        <div className="contactSection__social">
              <span className="contactSection__socialLabel">
                ENCUÉNTRAME TAMBIÉN EN
              </span>

                            <a
                                href={instagramUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="contactSection__socialLink"
                            >
                                <LucideCamera
                                    size={18}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />

                                <span>
                  Instagram
                </span>

                                <ArrowUpRight
                                    size={16}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </a>
                        </div>
                    </div>

                    <div className="contactSection__form">
                        <ContactForm
                            title="Hablemos de tu proyecto"
                            subtitle="Rellena el formulario y cuéntame los detalles de tu propuesta."
                            submitLabel="Enviar mensaje"
                            loadingLabel="Enviando..."
                            showSubject
                            onSubmit={onSubmit}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}
