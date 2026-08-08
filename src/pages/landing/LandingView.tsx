import {
    ChevronLeft,
    ChevronRight,
    Image,
    Camera,
    Mail,
    Music2,
    Send,
    X,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import {
    H1,
    H2,
    H3,
} from "../../components/Heading/Heading";

import {
    LanguageSelector,
} from "../../components/LanguageSelector/LanguageSelector";

import {
    ThemeToggle,
} from "../../components/ThemeToggle/ThemeToggle";

import {
    PortfolioEventsCalendar,
} from "../../components/PortfolioEventsCalendar.tsx";

import {
    ContactForm,
    type ContactFormValues,
} from "../../components/ContactForm/ContactForm.tsx";

import {
    useHeroPhotos,
} from "../../hooks/hero-photos/useHeroPhotos.ts";

import {
    getHeroPhotoUrl,
} from "../../services/hero-photo/hero-photo.service.ts";

import "./landing-view.css";


interface FeaturedPhoto {
    title: string;

    category: string;

    image: string;
}


/*
 * =========================================================
 * Featured photos
 * =========================================================
 */

const featuredPhotos: FeaturedPhoto[] = [
    {
        title:
            "Mountain Silence",

        category:
            "Landscape",

        image:
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    },

    {
        title:
            "Forest Road",

        category:
            "Nature",

        image:
            "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    },

    {
        title:
            "Ocean Light",

        category:
            "Travel",

        image:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    },
];


/*
 * =========================================================
 * Hero
 * =========================================================
 */

const HERO_INTERVAL =
    5000;


/*
 * =========================================================
 * Contact
 * =========================================================
 *
 * Cambia estos valores por los tuyos.
 */

const CONTACT_EMAIL =
    "hello@example.com";


const INSTAGRAM_URL =
    "https://www.instagram.com/";


const X_URL =
    "https://x.com/";


const TIKTOK_URL =
    "https://www.tiktok.com/";


export function LandingView() {
    /*
     * =========================================================
     * Hero photos
     * =========================================================
     */

    const {
        photos:
            heroPhotos,

        loading:
            heroPhotosLoading,

        error:
            heroPhotosError,
    } =
        useHeroPhotos();


    const [
        heroPhotoIndex,
        setHeroPhotoIndex,
    ] =
        useState(
            0,
        );


    const [
        heroPaused,
        setHeroPaused,
    ] =
        useState(
            false,
        );


    /*
     * Siempre obtenemos un índice válido.
     */

    const activeHeroIndex =
        heroPhotos.length >
        0
            ? heroPhotoIndex %
            heroPhotos.length
            : 0;


    const currentHeroPhoto =
        heroPhotos[
            activeHeroIndex
            ];


    /*
     * =========================================================
     * Automatic carousel
     * =========================================================
     */

    useEffect(
        () => {
            if (
                heroPhotos.length <=
                1 ||
                heroPaused
            ) {
                return;
            }


            const intervalId =
                window.setInterval(
                    () => {
                        setHeroPhotoIndex(
                            (
                                current,
                            ) =>
                                (
                                    current +
                                    1
                                ) %
                                heroPhotos.length,
                        );
                    },

                    HERO_INTERVAL,
                );


            return () => {
                window.clearInterval(
                    intervalId,
                );
            };
        },

        [
            heroPhotos.length,
            heroPaused,
        ],
    );


    /*
     * =========================================================
     * Carousel controls
     * =========================================================
     */

    function showPreviousHeroPhoto() {
        if (
            heroPhotos.length <=
            1
        ) {
            return;
        }


        setHeroPhotoIndex(
            (
                current,
            ) =>
                (
                    current -
                    1 +
                    heroPhotos.length
                ) %
                heroPhotos.length,
        );
    }


    function showNextHeroPhoto() {
        if (
            heroPhotos.length <=
            1
        ) {
            return;
        }


        setHeroPhotoIndex(
            (
                current,
            ) =>
                (
                    current +
                    1
                ) %
                heroPhotos.length,
        );
    }


    function showHeroPhoto(
        index: number,
    ) {
        setHeroPhotoIndex(
            index,
        );
    }


    /*
     * =========================================================
     * Contact
     * =========================================================
     */

    function handleContactSubmit(
        values:
        ContactFormValues,
    ) {
        console.log(
            "Contact form submitted:",
            values,
        );


        /*
         * Aquí posteriormente puedes
         * llamar al endpoint del backend
         * para enviar el mensaje.
         */
    }


    /*
     * =========================================================
     * Render
     * =========================================================
     */

    return (
        <main className="portfolio-landing">

            {/* =================================================
                Preferences
            ================================================= */}

            <div
                className="portfolio-landing__preferences"
                role="group"
                aria-label="Preferencias de idioma y apariencia"
            >
                <LanguageSelector />

                <ThemeToggle />
            </div>


            {/* =================================================
                Hero
            ================================================= */}

            <section className="portfolio-landing__hero">

                <div className="portfolio-landing__hero-content">

                    <span className="portfolio-landing__eyebrow">
                        Portfolio fotográfico
                    </span>


                    <H1>
                        La acción no se repite
                    </H1>


                    <p className="portfolio-landing__description">
                        Deportes, motor, conciertos,
                        personas y todo lo que ocurre
                        en medio. Fotografío momentos
                        que duran segundos para
                        convertirlos en imágenes que
                        permanecen.
                    </p>


                    <div className="portfolio-landing__actions">

                        <a
                            href="#work"
                            className={[
                                "portfolio-landing__button",
                                "portfolio-landing__button--primary",
                            ].join(
                                " ",
                            )}
                        >
                            Ver portfolio
                        </a>


                        <a
                            href="#contact"
                            className={[
                                "portfolio-landing__button",
                                "portfolio-landing__button--secondary",
                            ].join(
                                " ",
                            )}
                        >
                            Contacto
                        </a>

                    </div>

                </div>


                {/* =================================================
                    Hero carousel
                ================================================= */}

                <div
                    className="portfolio-landing__hero-image-wrapper"
                    onMouseEnter={() =>
                        setHeroPaused(
                            true,
                        )
                    }
                    onMouseLeave={() =>
                        setHeroPaused(
                            false,
                        )
                    }
                >

                    {/* =============================================
                        Loading
                    ============================================= */}

                    {heroPhotosLoading && (
                        <div className="portfolio-landing__hero-state">

                            <span className="portfolio-landing__hero-state-icon">

                                <Image
                                    size={26}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </span>


                            <span>
                                Cargando fotografías...
                            </span>

                        </div>
                    )}


                    {/* =============================================
                        Error / empty
                    ============================================= */}

                    {!heroPhotosLoading &&
                        (
                            heroPhotosError ||
                            heroPhotos.length ===
                            0
                        ) && (
                            <div className="portfolio-landing__hero-state">

                                <span className="portfolio-landing__hero-state-icon">

                                    <Image
                                        size={26}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                    />

                                </span>


                                <span>
                                    No hay fotografías
                                    disponibles.
                                </span>

                            </div>
                        )}


                    {/* =============================================
                        Slides
                    ============================================= */}

                    {!heroPhotosLoading &&
                        heroPhotos.length >
                        0 && (
                            <div className="portfolio-landing__hero-slides">

                                {heroPhotos.map(
                                    (
                                        photo,
                                        index,
                                    ) => (
                                        <img
                                            key={
                                                photo.id
                                            }
                                            className={[
                                                "portfolio-landing__hero-image",

                                                index ===
                                                activeHeroIndex
                                                    ? "portfolio-landing__hero-image--active"
                                                    : "",
                                            ]
                                                .filter(
                                                    Boolean,
                                                )
                                                .join(
                                                    " ",
                                                )}
                                            src={
                                                getHeroPhotoUrl(
                                                    photo.imageUrl,
                                                )
                                            }
                                            alt={
                                                photo.alt ??
                                                `Fotografía ${index + 1} del portfolio`
                                            }
                                            loading={
                                                index ===
                                                0
                                                    ? "eager"
                                                    : "lazy"
                                            }
                                            decoding="async"
                                        />
                                    ),
                                )}

                            </div>
                        )}


                    {/* =============================================
                        Overlay
                    ============================================= */}

                    {currentHeroPhoto && (
                        <div
                            className="portfolio-landing__hero-overlay"
                            aria-hidden="true"
                        />
                    )}


                    {/* =============================================
                        Arrows
                    ============================================= */}

                    {heroPhotos.length >
                        1 && (
                            <div className="portfolio-landing__hero-navigation">

                                <button
                                    type="button"
                                    className="portfolio-landing__hero-arrow"
                                    aria-label="Fotografía anterior"
                                    onClick={
                                        showPreviousHeroPhoto
                                    }
                                >
                                    <ChevronLeft
                                        size={20}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </button>


                                <button
                                    type="button"
                                    className="portfolio-landing__hero-arrow"
                                    aria-label="Siguiente fotografía"
                                    onClick={
                                        showNextHeroPhoto
                                    }
                                >
                                    <ChevronRight
                                        size={20}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />
                                </button>

                            </div>
                        )}


                    {/* =============================================
                        Dots
                    ============================================= */}

                    {heroPhotos.length >
                        1 && (
                            <div
                                className="portfolio-landing__hero-dots"
                                role="group"
                                aria-label="Fotografías del carrusel"
                            >

                                {heroPhotos.map(
                                    (
                                        photo,
                                        index,
                                    ) => (
                                        <button
                                            key={
                                                photo.id
                                            }
                                            type="button"
                                            className={[
                                                "portfolio-landing__hero-dot",

                                                index ===
                                                activeHeroIndex
                                                    ? "portfolio-landing__hero-dot--active"
                                                    : "",
                                            ]
                                                .filter(
                                                    Boolean,
                                                )
                                                .join(
                                                    " ",
                                                )}
                                            aria-label={
                                                `Mostrar fotografía ${index + 1}`
                                            }
                                            aria-current={
                                                index ===
                                                activeHeroIndex
                                                    ? "true"
                                                    : undefined
                                            }
                                            onClick={() =>
                                                showHeroPhoto(
                                                    index,
                                                )
                                            }
                                        />
                                    ),
                                )}

                            </div>
                        )}


                    {/* =============================================
                        Counter
                    ============================================= */}

                    {currentHeroPhoto && (
                        <div className="portfolio-landing__hero-badge">

                            <span>
                                Portfolio
                            </span>


                            <strong>
                                {String(
                                    activeHeroIndex +
                                    1,
                                ).padStart(
                                    2,
                                    "0",
                                )}

                                {" / "}

                                {String(
                                    heroPhotos.length,
                                ).padStart(
                                    2,
                                    "0",
                                )}
                            </strong>

                        </div>
                    )}

                </div>

            </section>


            {/* =================================================
                Calendar
            ================================================= */}

            <section
                className={[
                    "portfolio-landing__section",
                    "portfolio-landing__calendar-section",
                ].join(
                    " ",
                )}
            >

                <div className="portfolio-landing__section-header">

                    <span className="portfolio-landing__eyebrow">
                        Calendario
                    </span>


                    <H2>
                        Historias en el tiempo
                    </H2>


                    <p>
                        Un recorrido por eventos,
                        lugares y momentos capturados
                        en diferentes fechas, siempre
                        con la misma actitud y pasión
                        por la fotografía.
                    </p>

                </div>


                <div className="portfolio-landing__calendar-full">

                    <PortfolioEventsCalendar />

                </div>

            </section>


            {/* =================================================
                Featured Work
            ================================================= */}

            <section
                id="work"
                className="portfolio-landing__section"
            >

                <div className="portfolio-landing__section-header">

                    <span className="portfolio-landing__eyebrow">
                        Selected Work
                    </span>


                    <H2>
                        Sesiones seleccionadas
                    </H2>


                    <p>
                        Una selección de mis sesiones de fotografía preferidas que representan mi estilo y pasión por capturar todo con precisión
                    </p>

                </div>


                <div className="portfolio-landing__gallery">

                    {featuredPhotos.map(
                        (
                            photo,
                        ) => (
                            <article
                                key={
                                    photo.title
                                }
                                className="portfolio-landing__photo-card"
                            >

                                <img
                                    src={
                                        photo.image
                                    }
                                    alt={
                                        photo.title
                                    }
                                    loading="lazy"
                                />


                                <div className="portfolio-landing__photo-content">

                                    <span>
                                        {
                                            photo.category
                                        }
                                    </span>


                                    <H3>
                                        {
                                            photo.title
                                        }
                                    </H3>

                                </div>

                            </article>
                        ),
                    )}

                </div>

            </section>


            {/* =================================================
                Contact
            ================================================= */}

            <section
                id="contact"
                className="portfolio-landing__contact"
            >

                {/* =============================================
                    Heading
                ============================================= */}

                <div className="portfolio-landing__contact-header">

                    <span className="portfolio-landing__eyebrow">
                        Contacto
                    </span>


                    <H2>
                        ¿Tienes algo en mente?
                    </H2>


                    <p>
                        Si tienes un evento, una sesión,
                        una colaboración o cualquier
                        proyecto en el que la fotografía
                        tenga algo que contar, escríbeme.
                    </p>

                </div>


                {/* =============================================
                    Form + direct contact
                ============================================= */}

                <div className="portfolio-landing__contact-grid">

                    {/* =========================================
                        Form
                    ========================================= */}

                    <div className="portfolio-landing__contact-form">

                        <ContactForm
                            title="Cuéntame tu idea"
                            subtitle="Déjame los detalles del proyecto y me pondré en contacto contigo."
                            submitLabel="Enviar mensaje"
                            loadingLabel="Enviando..."
                            onSubmit={
                                handleContactSubmit
                            }
                        />

                    </div>


                    {/* =========================================
                        Direct contact
                    ========================================= */}

                    <aside className="portfolio-landing__contact-direct">

                        <div className="portfolio-landing__contact-direct-header">

                            <span className="portfolio-landing__contact-icon">

                                <Send
                                    size={24}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />

                            </span>


                            <div>

                                <H3>
                                    Contacto directo
                                </H3>


                                <p>
                                    ¿Prefieres escribir
                                    directamente? También
                                    puedes contactar conmigo
                                    por correo o encontrarme
                                    en redes.
                                </p>

                            </div>

                        </div>


                        {/* =====================================
                            Email
                        ===================================== */}

                        <a
                            href={
                                `mailto:${CONTACT_EMAIL}`
                            }
                            className="portfolio-landing__contact-email"
                        >

                            <span className="portfolio-landing__contact-email-icon">

                                <Mail
                                    size={22}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />

                            </span>


                            <span className="portfolio-landing__contact-email-content">

                                <span>
                                    Correo electrónico
                                </span>


                                <strong>
                                    {
                                        CONTACT_EMAIL
                                    }
                                </strong>

                            </span>

                        </a>


                        {/* =====================================
                            Social
                        ===================================== */}

                        <div className="portfolio-landing__social">

                            <span className="portfolio-landing__social-label">
                                También en redes
                            </span>


                            <div className="portfolio-landing__social-links">

                                <a
                                    href={
                                        INSTAGRAM_URL
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="portfolio-landing__social-link"
                                    aria-label="Instagram"
                                    title="Instagram"
                                >

                                    <Camera
                                        size={20}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        Instagram
                                    </span>

                                </a>


                                <a
                                    href={
                                        X_URL
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="portfolio-landing__social-link"
                                    aria-label="X"
                                    title="X"
                                >

                                    <X
                                        size={20}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        X
                                    </span>

                                </a>


                                <a
                                    href={
                                        TIKTOK_URL
                                    }
                                    target="_blank"
                                    rel="noreferrer"
                                    className="portfolio-landing__social-link"
                                    aria-label="TikTok"
                                    title="TikTok"
                                >

                                    <Music2
                                        size={20}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        TikTok
                                    </span>

                                </a>


                                <a
                                    href={
                                        `mailto:${CONTACT_EMAIL}`
                                    }
                                    className="portfolio-landing__social-link"
                                    aria-label="Correo electrónico"
                                    title="Correo electrónico"
                                >

                                    <Mail
                                        size={20}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        Email
                                    </span>

                                </a>

                            </div>

                        </div>

                    </aside>

                </div>

            </section>

        </main>
    );
}