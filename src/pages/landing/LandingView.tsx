import {
    ArrowRight,
    ChevronLeft,
    ChevronRight,
    CircleAlert,
    Image,
    LoaderCircle,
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
    useTranslation,
} from "react-i18next";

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

import {
    usePublicSocialLinks,
} from "../../hooks/social-links/usePublicSocialLinks.ts";

import {
    usePublicContactSettings,
} from "../../hooks/contact-settings/usePublicContactSettings.ts";

import "./landing-view.css";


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


const HERO_INTERVAL =
    5000;


function getSelectedWorkImageUrl(
    imageUrl: string,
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


function getSocialIcon(
    iconName: string,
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


function normalizeLanguage(
    language:
        string |
        undefined,
): string {
    return (
        language
            ?.trim()
            .toLowerCase()
            .split("-")[0] ??
        "es"
    );
}


export function LandingView() {
    const navigate =
        useNavigate();

    const {
        t,
        i18n,
    } =
        useTranslation();


    const currentLanguage =
        normalizeLanguage(
            i18n.resolvedLanguage ??
            i18n.language,
        );


    const {
        loading:
            contactSettingsLoading,

        error:
            contactSettingsError,
    } =
        usePublicContactSettings();


    const {
        socialLinks,

        loading:
            socialLinksLoading,

        error:
            socialLinksError,
    } =
        usePublicSocialLinks();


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
                                "selected-work-load-error",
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
                    () => {
                        if (
                            ignore
                        ) {
                            return;
                        }

                        setSelectedWorkError(
                            "landing.selectedWork.errors.load",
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


    function handleContactSubmit(
        values:
        ContactFormValues,
    ) {
        console.log(
            "Contact form submitted:",
            values,
        );
    }


    function getEventTitle(
        event:
        SelectedWorkEvent,
    ): string {
        if (
            currentLanguage ===
            "en"
        ) {
            return (
                event.title_eng?.trim() ||
                event.title_esp
            );
        }

        return event.title_esp;
    }


    function getEventImageAlt(
        event:
        SelectedWorkEvent,

        image:
        SelectedWorkImage,
    ): string {
        if (
            currentLanguage ===
            "en"
        ) {
            return (
                image.alt_eng?.trim() ||
                event.title_eng?.trim() ||
                image.alt_esp?.trim() ||
                event.title_esp
            );
        }

        return (
            image.alt_esp?.trim() ||
            event.title_esp
        );
    }


    const contactDataLoading =
        contactSettingsLoading ||
        socialLinksLoading;


    return (
        <main className="portfolio-landing">

            {/* =================================================
                Preferences
            ================================================= */}

            <div
                className="portfolio-landing__preferences"
                role="group"
                aria-label={t(
                    "landing.preferences.ariaLabel",
                )}
            >
                <LanguageSelector />

                <ThemeToggle />
            </div>


            {/* =================================================
                Hero
            ================================================= */}

            <section className="portfolio-landing__hero">

                <div className="portfolio-landing__hero-content">

                    <H1>
                        {t(
                            "landing.hero.title",
                        )}
                    </H1>


                    <p className="portfolio-landing__description">
                        {t(
                            "landing.hero.description",
                        )}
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
                            {t(
                                "landing.hero.viewPortfolio",
                            )}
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
                            {t(
                                "landing.hero.contact",
                            )}
                        </a>

                    </div>

                </div>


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

                    {/* =========================================
                        Loading
                    ========================================= */}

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
                                {t(
                                    "landing.hero.loading",
                                )}
                            </span>

                        </div>
                    )}


                    {/* =========================================
                        Empty / error
                    ========================================= */}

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
                                    {t(
                                        "landing.hero.empty",
                                    )}
                                </span>

                            </div>
                        )}


                    {/* =========================================
                        Images
                    ========================================= */}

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
                                                t(
                                                    "landing.hero.photoAlt",
                                                    {
                                                        number:
                                                            index +
                                                            1,
                                                    },
                                                )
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


                    {/* =========================================
                        Navigation
                    ========================================= */}

                    {heroPhotos.length >
                        1 && (
                            <div className="portfolio-landing__hero-navigation">

                                <button
                                    type="button"
                                    className="portfolio-landing__hero-arrow"
                                    aria-label={t(
                                        "landing.hero.previousPhoto",
                                    )}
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
                                    aria-label={t(
                                        "landing.hero.nextPhoto",
                                    )}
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


                    {/* =========================================
                        Dots
                    ========================================= */}

                    {heroPhotos.length >
                        1 && (
                            <div
                                className="portfolio-landing__hero-dots"
                                role="group"
                                aria-label={t(
                                    "landing.hero.photosAriaLabel",
                                )}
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
                                            aria-label={t(
                                                "landing.hero.showPhoto",
                                                {
                                                    number:
                                                        index +
                                                        1,
                                                },
                                            )}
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


                    {/* =========================================
                        Badge
                    ========================================= */}

                    {currentHeroPhoto && (
                        <div className="portfolio-landing__hero-badge">

                            <span>
                                {t(
                                    "landing.hero.badge",
                                )}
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

                    <H2>
                        {t(
                            "landing.calendar.title",
                        )}
                    </H2>


                    <p>
                        {t(
                            "landing.calendar.description",
                        )}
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

                    <H2>
                        {t(
                            "landing.selectedWork.title",
                        )}
                    </H2>


                    <p>
                        {t(
                            "landing.selectedWork.description",
                        )}
                    </p>

                </div>


                {/* =============================================
                    Loading
                ============================================= */}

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
                            {t(
                                "landing.selectedWork.loading",
                            )}
                        </span>

                    </div>
                )}


                {/* =============================================
                    Error
                ============================================= */}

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
                                {t(
                                    selectedWorkError,
                                )}
                            </span>

                        </div>
                    )}


                {/* =============================================
                    Empty
                ============================================= */}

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
                                {t(
                                    "landing.selectedWork.empty",
                                )}
                            </span>

                        </div>
                    )}


                {/* =============================================
                    Grid
                ============================================= */}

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

                                    const eventTitle =
                                        getEventTitle(
                                            event,
                                        );

                                    return (
                                        <button
                                            key={
                                                event.id
                                            }
                                            type="button"
                                            className="portfolio-landing__selected-card"
                                            aria-label={t(
                                                "landing.selectedWork.openSession",
                                                {
                                                    title:
                                                    eventTitle,
                                                },
                                            )}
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
                                                    getEventImageAlt(
                                                        event,
                                                        frontPage,
                                                    )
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
                                                        eventTitle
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
                                    {t(
                                        "landing.selectedWork.viewAll",
                                    )}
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
                        {t(
                            "landing.contact.eyebrow",
                        )}
                    </span>


                    <H2>
                        {t(
                            "landing.contact.title",
                        )}
                    </H2>


                    <p>
                        {t(
                            "landing.contact.description",
                        )}
                    </p>

                </div>


                <div className="portfolio-landing__contact-grid">

                    {/* =========================================
                        Form
                    ========================================= */}

                    <div className="portfolio-landing__contact-form">

                        <ContactForm
                            title={t(
                                "landing.contact.form.title",
                            )}
                            subtitle={t(
                                "landing.contact.form.subtitle",
                            )}
                            submitLabel={t(
                                "landing.contact.form.submit",
                            )}
                            loadingLabel={t(
                                "landing.contact.form.loading",
                            )}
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
                                    {t(
                                        "landing.contact.social.title",
                                    )}
                                </H3>


                                <p>
                                    {t(
                                        "landing.contact.social.description",
                                    )}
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
                                    {t(
                                        "landing.contact.social.loading",
                                    )}
                                </span>

                            </div>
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
                                        {t(
                                            "landing.contact.social.emailError",
                                        )}
                                    </span>

                                </div>
                            )}


                        {/* =====================================
                            Social links
                        ===================================== */}

                        {!socialLinksLoading &&
                            socialLinks.length >
                            0 && (
                                <div className="portfolio-landing__social">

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
                                        {t(
                                            "landing.contact.social.empty",
                                        )}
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
                                        {t(
                                            "landing.contact.social.error",
                                        )}
                                    </span>

                                </div>
                            )}

                    </aside>

                </div>

            </section>

        </main>
    );
}