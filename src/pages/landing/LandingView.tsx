import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    Image,
    LoaderCircle,
    Mail,
    Send,
    Share2,
    icons,
    type LucideIcon,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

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
import {usePublicSocialLinks} from "../../hooks/social-links/usePublicSocialLinks.ts";
import {usePublicContactSettings} from "../../hooks/contact-settings/usePublicContactSettings.ts";


/*
 * =========================================================
 * Selected work
 * =========================================================
 */

interface SelectedWorkImage {
    id: number;

    secure_url: string;

    alt_esp?: string | null;

    alt_eng?: string | null;
}


interface SelectedWorkEvent {
    id: number;

    title_esp: string;

    title_eng: string;

    description_esp: string;

    description_eng: string;

    event_date: string;

    location: string;

    is_selected: boolean;

    front_page:
        SelectedWorkImage |
        null;
}


/*
 * =========================================================
 * API
 * =========================================================
 */

const BACKEND_URL = (
    import.meta.env.VITE_API_URL ??
    "http://localhost:3018"
).replace(
    /\/$/,
    "",
);


const API_URL =
    `${BACKEND_URL}/api`;


const SELECTED_WORK_LIMIT =
    6;


/*
 * =========================================================
 * Selected work image
 * =========================================================
 */

function getSelectedWorkImageUrl(
    imageUrl:
    string,
): string {
    if (
        imageUrl.startsWith(
            "http://",
        ) ||
        imageUrl.startsWith(
            "https://",
        )
    ) {
        return imageUrl;
    }


    const path =
        imageUrl.startsWith(
            "/",
        )
            ? imageUrl
            : `/${imageUrl}`;


    return `${BACKEND_URL}${path}`;
}


/*
 * =========================================================
 * Social icon
 * =========================================================
 *
 * lucide_icon viene directamente
 * de la base de datos.
 *
 * Ejemplos:
 *
 * Instagram
 * Youtube
 * Linkedin
 * Twitch
 * Github
 *
 * Si el nombre no existe en Lucide,
 * mostramos Share2 como fallback.
 */

function getSocialIcon(
    iconName:
    string,
): LucideIcon {
    const icon =
        icons[
            iconName as keyof typeof icons
            ];


    return (
        icon ??
        Share2
    );
}


/*
 * =========================================================
 * Hero
 * =========================================================
 */

const HERO_INTERVAL =
    5000;


/*
 * =========================================================
 * Component
 * =========================================================
 */

export function LandingView() {
    const navigate =
        useNavigate();


    /*
     * =====================================================
     * Contact settings
     * =====================================================
     */

    const {
        settings:
            contactSettings,

        loading:
            contactSettingsLoading,

        error:
            contactSettingsError,
    } =
        usePublicContactSettings();


    /*
     * =====================================================
     * Social links
     * =====================================================
     */

    const {
        socialLinks,

        loading:
            socialLinksLoading,

        error:
            socialLinksError,
    } =
        usePublicSocialLinks();


    /*
     * =====================================================
     * Hero
     * =====================================================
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
     * =====================================================
     * Selected Work
     * =====================================================
     */

    const [
        selectedWork,
        setSelectedWork,
    ] =
        useState<
            SelectedWorkEvent[]
        >(
            [],
        );


    const [
        selectedWorkLoading,
        setSelectedWorkLoading,
    ] =
        useState(
            true,
        );


    const [
        selectedWorkError,
        setSelectedWorkError,
    ] =
        useState<
            string |
            null
        >(
            null,
        );


    /*
     * =====================================================
     * Load selected work
     * =====================================================
     */

    useEffect(
        () => {
            let ignore =
                false;


            fetch(
                `${API_URL}/events/selected-work?limit=${SELECTED_WORK_LIMIT}`,
            )
                .then(
                    async (
                        response,
                    ) => {
                        if (
                            !response.ok
                        ) {
                            throw new Error(
                                "No se han podido cargar las sesiones seleccionadas.",
                            );
                        }


                        return (
                            await response.json()
                        ) as SelectedWorkEvent[];
                    },
                )
                .then(
                    (
                        data,
                    ) => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setSelectedWork(
                            data,
                        );


                        setSelectedWorkError(
                            null,
                        );
                    },
                )
                .catch(
                    (
                        error:
                        unknown,
                    ) => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setSelectedWorkError(
                            error instanceof
                            Error
                                ? error.message
                                : "No se han podido cargar las sesiones.",
                        );
                    },
                )
                .finally(
                    () => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setSelectedWorkLoading(
                            false,
                        );
                    },
                );


            return () => {
                ignore =
                    true;
            };
        },
        [],
    );


    /*
     * =====================================================
     * Current hero
     * =====================================================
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
     * =====================================================
     * Automatic carousel
     * =====================================================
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
     * =====================================================
     * Hero controls
     * =====================================================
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
        index:
        number,
    ) {
        setHeroPhotoIndex(
            index,
        );
    }


    /*
     * =====================================================
     * Contact
     * =====================================================
     */

    function handleContactSubmit(
        values:
        ContactFormValues,
    ) {
        console.log(
            "Contact form submitted:",
            values,
        );
    }


    /*
     * =====================================================
     * Derived contact
     * =====================================================
     */

    const contactEmail =
        contactSettings?.email?.trim() ??
        "";


    const hasContactEmail =
        contactEmail.length >
        0;


    const contactDataLoading =
        contactSettingsLoading ||
        socialLinksLoading;


    /*
     * =====================================================
     * Render
     * =====================================================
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
                                    No hay fotografías disponibles.
                                </span>

                            </div>
                        )}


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


                    {currentHeroPhoto && (
                        <div
                            className="portfolio-landing__hero-overlay"
                            aria-hidden="true"
                        />
                    )}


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
                Selected Work
            ================================================= */}

            <section
                id="work"
                className="portfolio-landing__section"
            >

                <div className="portfolio-landing__section-header">

                    <span className="portfolio-landing__eyebrow">
                        Trabajo seleccionado
                    </span>


                    <H2>
                        Sesiones seleccionadas
                    </H2>


                    <p>
                        Una selección de mis sesiones
                        de fotografía preferidas que
                        representan mi estilo y pasión
                        por capturar cada momento con
                        precisión.
                    </p>

                </div>


                {selectedWorkLoading && (
                    <div className="portfolio-landing__selected-state">

                        <span className="portfolio-landing__selected-state-icon">

                            <Image
                                size={24}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />

                        </span>


                        <span>
                            Cargando sesiones...
                        </span>

                    </div>
                )}


                {!selectedWorkLoading &&
                    selectedWorkError && (
                        <div
                            className="portfolio-landing__selected-state"
                            role="alert"
                        >

                            <span className="portfolio-landing__selected-state-icon">

                                <Image
                                    size={24}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </span>


                            <span>
                                {selectedWorkError}
                            </span>

                        </div>
                    )}


                {!selectedWorkLoading &&
                    !selectedWorkError &&
                    selectedWork.length ===
                    0 && (
                        <div className="portfolio-landing__selected-state">

                            <span className="portfolio-landing__selected-state-icon">

                                <Image
                                    size={24}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </span>


                            <span>
                                Todavía no hay sesiones seleccionadas.
                            </span>

                        </div>
                    )}


                {!selectedWorkLoading &&
                    !selectedWorkError &&
                    selectedWork.length >
                    0 && (
                        <div
                            className={[
                                "portfolio-landing__selected-grid",

                                `portfolio-landing__selected-grid--${Math.min(
                                    selectedWork.length,
                                    SELECTED_WORK_LIMIT,
                                )}`,
                            ].join(
                                " ",
                            )}
                        >

                            {selectedWork.map(
                                (
                                    event,
                                ) => {
                                    const frontPage =
                                        event.front_page;


                                    if (
                                        !frontPage
                                    ) {
                                        return null;
                                    }


                                    return (
                                        <button
                                            key={
                                                event.id
                                            }
                                            type="button"
                                            className="portfolio-landing__selected-card"
                                            aria-label={
                                                `Abrir sesión ${event.title_esp}`
                                            }
                                            onClick={() =>
                                                navigate(
                                                    `/event/${event.id}`,
                                                )
                                            }
                                        >

                                            <img
                                                className="portfolio-landing__selected-image"
                                                src={
                                                    getSelectedWorkImageUrl(
                                                        frontPage.secure_url,
                                                    )
                                                }
                                                alt={
                                                    frontPage.alt_esp?.trim() ||
                                                    event.title_esp
                                                }
                                                loading="lazy"
                                                decoding="async"
                                            />


                                            <span
                                                className="portfolio-landing__selected-gradient"
                                                aria-hidden="true"
                                            />


                                            <span
                                                className="portfolio-landing__selected-overlay"
                                                aria-hidden="true"
                                            />


                                            <span className="portfolio-landing__selected-content">

                                                <strong className="portfolio-landing__selected-title">
                                                    {
                                                        event.title_esp
                                                    }
                                                </strong>

                                            </span>

                                        </button>
                                    );
                                },
                            )}


                            <button
                                type="button"
                                className="portfolio-landing__selected-more"
                                onClick={() =>
                                    navigate(
                                        "/events",
                                    )
                                }
                            >

                                <span>
                                    Ver todas las sesiones
                                </span>


                                <ArrowRight
                                    size={19}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />

                            </button>

                        </div>
                    )}

            </section>


            {/* =================================================
                Contact
            ================================================= */}

            <section
                id="contact"
                className="portfolio-landing__contact"
            >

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
                            Loading
                        ===================================== */}

                        {contactDataLoading && (
                            <div className="portfolio-landing__contact-state">

                                <LoaderCircle
                                    size={20}
                                    className="portfolio-landing__contact-spinner"
                                    aria-hidden="true"
                                />


                                <span>
                                    Cargando datos de contacto...
                                </span>

                            </div>
                        )}


                        {/* =====================================
                            Email
                        ===================================== */}

                        {!contactSettingsLoading &&
                            hasContactEmail && (
                                <a
                                    href={
                                        `mailto:${contactEmail}`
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
                                                contactEmail
                                            }
                                        </strong>

                                    </span>

                                </a>
                            )}


                        {/* =====================================
                            Contact error
                        ===================================== */}

                        {!contactSettingsLoading &&
                            contactSettingsError && (
                                <div
                                    className="portfolio-landing__contact-data-error"
                                    role="alert"
                                >

                                    <CircleAlert
                                        size={18}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        No se ha podido cargar
                                        el correo de contacto.
                                    </span>

                                </div>
                            )}


                        {/* =====================================
                            Social
                        ===================================== */}

                        {!socialLinksLoading &&
                            socialLinks.length >
                            0 && (
                                <div className="portfolio-landing__social">

                                    <span className="portfolio-landing__social-label">
                                        También en redes
                                    </span>


                                    <div className="portfolio-landing__social-links">

                                        {socialLinks.map(
                                            (
                                                socialLink,
                                            ) => {
                                                const SocialIcon =
                                                    getSocialIcon(
                                                        socialLink.lucide_icon,
                                                    );


                                                return (
                                                    <a
                                                        key={
                                                            socialLink.id
                                                        }
                                                        href={
                                                            socialLink.url
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className="portfolio-landing__social-link"
                                                        aria-label={
                                                            socialLink.name
                                                        }
                                                        title={
                                                            socialLink.name
                                                        }
                                                    >

                                                        <SocialIcon
                                                            size={20}
                                                            strokeWidth={1.9}
                                                            aria-hidden="true"
                                                        />


                                                        <span>
                                                            {
                                                                socialLink.name
                                                            }
                                                        </span>

                                                    </a>
                                                );
                                            },
                                        )}


                                        {/* =================================
                                            Email dentro de redes
                                        ================================= */}

                                        {hasContactEmail && (
                                            <a
                                                href={
                                                    `mailto:${contactEmail}`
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
                                        )}

                                    </div>

                                </div>
                            )}


                        {/* =====================================
                            No social links
                        ===================================== */}

                        {!socialLinksLoading &&
                            !socialLinksError &&
                            socialLinks.length ===
                            0 && (
                                <div className="portfolio-landing__social-empty">

                                    <Share2
                                        size={18}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        No hay redes sociales
                                        configuradas actualmente.
                                    </span>

                                </div>
                            )}


                        {/* =====================================
                            Social error
                        ===================================== */}

                        {!socialLinksLoading &&
                            socialLinksError && (
                                <div
                                    className="portfolio-landing__contact-data-error"
                                    role="alert"
                                >

                                    <CircleAlert
                                        size={18}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        No se han podido cargar
                                        las redes sociales.
                                    </span>

                                </div>
                            )}

                    </aside>

                </div>

            </section>

        </main>
    );
}