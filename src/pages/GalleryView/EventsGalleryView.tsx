import {
    Image,
    LayoutGrid,
    Tag,
    icons,
    type LucideIcon,
} from "lucide-react";

import {
    type MouseEvent,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    H1,
} from "../../components/Heading/Heading";

import type {
    ICategory,
} from "../../services/category/ICategory.interfaces.ts";

import {
    usePortfolioCategories,
} from "../../hooks/usePortfolioCategories.ts";

import {
    usePortfolioEvents,
} from "../../hooks/usePortfolioEvents.ts";

import "./events-gallery-view.css";


/*
 * =========================================================
 * Lucide icons
 * =========================================================
 *
 * Utilizamos TODOS los iconos exportados
 * por lucide-react.
 *
 * Esto permite guardar en BBDD:
 *
 * Mountain
 * Camera
 * Bike
 * CircleHelp
 * Trophy
 * Volleyball
 * Gamepad2
 * Youtube
 * Instagram
 * Github
 * etc.
 *
 * También toleramos:
 *
 * circle-help
 * circle_help
 * circle help
 * circlehelp
 */

const LUCIDE_ICONS =
    icons as unknown as Record<
        string,
        LucideIcon
    >;


/*
 * =========================================================
 * Normalize icon name
 * =========================================================
 */

function normalizeIconName(
    iconName:
    string,
): string {
    return iconName
        .trim()
        .replace(
            /[\s_-]/g,
            "",
        )
        .toLowerCase();
}


/*
 * =========================================================
 * Normalized icon map
 * =========================================================
 *
 * Se genera automáticamente a partir
 * de todos los iconos de lucide-react.
 */

const NORMALIZED_LUCIDE_ICONS =
    Object.entries(
        LUCIDE_ICONS,
    ).reduce<
        Record<
            string,
            LucideIcon
        >
    >(
        (
            result,
            [
                iconName,
                Icon,
            ],
        ) => {
            result[
                normalizeIconName(
                    iconName,
                )
                ] =
                Icon;

            return result;
        },
        {},
    );


/*
 * =========================================================
 * Get category icon
 * =========================================================
 */

function getCategoryIcon(
    iconName:
        string |
        null |
        undefined,
): LucideIcon {
    if (
        !iconName?.trim()
    ) {
        return Tag;
    }


    /*
     * Primero probamos el nombre exacto.
     *
     * Ej:
     *
     * Mountain
     * CircleHelp
     * Camera
     */

    const exactIcon =
        LUCIDE_ICONS[
            iconName.trim()
            ];


    if (
        exactIcon
    ) {
        return exactIcon;
    }


    /*
     * Si no existe exactamente,
     * probamos normalizado.
     *
     * Ej:
     *
     * circle-help
     * Circle Help
     * circle_help
     */

    const normalizedIcon =
        NORMALIZED_LUCIDE_ICONS[
            normalizeIconName(
                iconName,
            )
            ];


    return (
        normalizedIcon ??
        Tag
    );
}


/*
 * =========================================================
 * Component
 * =========================================================
 */

export function EventsGalleryView() {
    const navigate =
        useNavigate();


    /*
     * =====================================================
     * Categories
     * =====================================================
     */

    const {
        categories,

        loading:
            categoriesLoading,
    } =
        usePortfolioCategories();


    /*
     * =====================================================
     * Events
     * =====================================================
     */

    const {
        events,

        loading:
            eventsLoading,

        error:
            eventsError,

        loadEvents,
    } =
        usePortfolioEvents();


    /*
     * =====================================================
     * Selected category
     * =====================================================
     */

    const [
        selectedCategoryId,
        setSelectedCategoryId,
    ] =
        useState<
            number |
            null
        >(
            null,
        );


    /*
     * =====================================================
     * Filter
     * =====================================================
     */

    function handleCategoryChange(
        categoryId:
            number |
            null,

        event:
        MouseEvent<HTMLButtonElement>,
    ) {
        /*
         * En móvil/tablet centramos automáticamente
         * la categoría pulsada dentro de la barra.
         */

        event.currentTarget.scrollIntoView({
            behavior:
                "smooth",

            block:
                "nearest",

            inline:
                "center",
        });


        if (
            categoryId ===
            selectedCategoryId
        ) {
            return;
        }


        setSelectedCategoryId(
            categoryId,
        );


        void loadEvents(
            categoryId,
        );
    }


    /*
     * =====================================================
     * Current category
     * =====================================================
     */

    const selectedCategory:
        ICategory |
        undefined =
        categories.find(
            (
                category,
            ) =>
                category.id ===
                selectedCategoryId,
        );


    /*
     * =====================================================
     * Grid modifier
     * =====================================================
     */

    const gridModifier =
        events.length ===
        1
            ? "events-gallery__grid--one"
            : events.length ===
            2
                ? "events-gallery__grid--two"
                : "";


    /*
     * =====================================================
     * Render
     * =====================================================
     */

    return (
        <main className="events-gallery">

            <div className="events-gallery__container">

                {/* =================================================
                    Header
                ================================================= */}

                <header className="events-gallery__header">

                    <span className="events-gallery__eyebrow">
                        Portfolio
                    </span>


                    <H1>
                        Todas las sesiones
                    </H1>


                    <p>
                        Explora todos los reportajes
                        fotográficos o utiliza las
                        categorías para encontrar
                        exactamente lo que buscas.
                    </p>

                </header>


                {/* =================================================
                    Category filters
                ================================================= */}

                <nav
                    className="events-gallery__filters"
                    aria-label="Filtrar sesiones por categoría"
                >

                    <div className="events-gallery__filters-inner">

                        <div className="events-gallery__filters-heading">

                            <span className="events-gallery__filters-heading-label">
                                Categorías
                            </span>

                        </div>


                        <div className="events-gallery__filters-viewport">

                            <div className="events-gallery__filters-scroll">

                                {/* =====================================
                                    All
                                ===================================== */}

                                <button
                                    type="button"
                                    className={[
                                        "events-gallery__filter",

                                        selectedCategoryId ===
                                        null
                                            ? "events-gallery__filter--active"
                                            : "",
                                    ]
                                        .filter(
                                            Boolean,
                                        )
                                        .join(
                                            " ",
                                        )}
                                    aria-pressed={
                                        selectedCategoryId ===
                                        null
                                    }
                                    onClick={
                                        (
                                            event,
                                        ) =>
                                            handleCategoryChange(
                                                null,
                                                event,
                                            )
                                    }
                                >

                                    <span className="events-gallery__filter-icon">

                                        <LayoutGrid
                                            size={18}
                                            strokeWidth={1.9}
                                            aria-hidden="true"
                                        />

                                    </span>


                                    <span className="events-gallery__filter-label">
                                        Todas
                                    </span>

                                </button>


                                {/* =====================================
                                    Loading
                                ===================================== */}

                                {categoriesLoading && (
                                    <div
                                        className="events-gallery__filters-loading"
                                        aria-live="polite"
                                    >

                                        <span className="events-gallery__filters-loading-dot" />

                                        <span>
                                            Cargando categorías...
                                        </span>

                                    </div>
                                )}


                                {/* =====================================
                                    Categories
                                ===================================== */}

                                {!categoriesLoading &&
                                    categories.map(
                                        (
                                            category,
                                        ) => {
                                            const CategoryIcon =
                                                getCategoryIcon(
                                                    category.lucide_icon ?? 'tag',
                                                );


                                            const isActive =
                                                selectedCategoryId ===
                                                category.id;


                                            return (
                                                <button
                                                    key={
                                                        category.id
                                                    }
                                                    type="button"
                                                    className={[
                                                        "events-gallery__filter",

                                                        isActive
                                                            ? "events-gallery__filter--active"
                                                            : "",
                                                    ]
                                                        .filter(
                                                            Boolean,
                                                        )
                                                        .join(
                                                            " ",
                                                        )}
                                                    aria-pressed={
                                                        isActive
                                                    }
                                                    title={
                                                        category.name_esp
                                                    }
                                                    onClick={
                                                        (
                                                            event,
                                                        ) =>
                                                            handleCategoryChange(
                                                                category.id,
                                                                event,
                                                            )
                                                    }
                                                >

                                                    <span className="events-gallery__filter-icon">

                                                        <CategoryIcon
                                                            size={18}
                                                            strokeWidth={1.9}
                                                            aria-hidden="true"
                                                        />

                                                    </span>


                                                    <span className="events-gallery__filter-label">
                                                        {
                                                            category.name_esp
                                                        }
                                                    </span>

                                                </button>
                                            );
                                        },
                                    )}

                            </div>

                        </div>

                    </div>

                </nav>


                {/* =================================================
                    Current filter
                ================================================= */}

                <div className="events-gallery__result-header">

                    <div className="events-gallery__result-info">

                        <span className="events-gallery__result-category">
                            {selectedCategory
                                ? selectedCategory.name_esp
                                : "Todas las sesiones"}
                        </span>


                        <strong className="events-gallery__result-count">

                            {
                                events.length
                            }

                            {" "}

                            {events.length ===
                            1
                                ? "sesión"
                                : "sesiones"}

                        </strong>

                    </div>

                </div>


                {/* =================================================
                    Loading
                ================================================= */}

                {eventsLoading && (
                    <div className="events-gallery__state">

                        <span className="events-gallery__state-icon">

                            <Image
                                size={25}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />

                        </span>


                        <strong>
                            Cargando sesiones...
                        </strong>

                    </div>
                )}


                {/* =================================================
                    Error
                ================================================= */}

                {!eventsLoading &&
                    eventsError && (
                        <div
                            className="events-gallery__state"
                            role="alert"
                        >

                            <span className="events-gallery__state-icon">

                                <Image
                                    size={25}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </span>


                            <strong>
                                No se han podido cargar
                                las sesiones.
                            </strong>


                            <span>
                                {eventsError}
                            </span>

                        </div>
                    )}


                {/* =================================================
                    Empty
                ================================================= */}

                {!eventsLoading &&
                    !eventsError &&
                    events.length ===
                    0 && (
                        <div className="events-gallery__state">

                            <span className="events-gallery__state-icon">

                                <Tag
                                    size={25}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </span>


                            <strong>
                                No hay sesiones en esta categoría
                            </strong>


                            <span>
                                Prueba con otra categoría o
                                vuelve a mostrar todas las sesiones.
                            </span>

                        </div>
                    )}


                {/* =================================================
                    Events
                ================================================= */}

                {!eventsLoading &&
                    !eventsError &&
                    events.length >
                    0 && (
                        <div
                            className={[
                                "events-gallery__grid",

                                gridModifier,
                            ]
                                .filter(
                                    Boolean,
                                )
                                .join(
                                    " ",
                                )}
                        >

                            {events.map(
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
                                            className="events-gallery__card"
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
                                                className="events-gallery__card-image"
                                                src={
                                                    frontPage.secure_url
                                                }
                                                alt={
                                                    frontPage.alt_esp?.trim() ||
                                                    event.title_esp
                                                }
                                                loading="lazy"
                                                decoding="async"
                                            />


                                            <span
                                                className="events-gallery__card-gradient"
                                                aria-hidden="true"
                                            />


                                            <span
                                                className="events-gallery__card-overlay"
                                                aria-hidden="true"
                                            />


                                            <span className="events-gallery__card-content">

                                                <strong>
                                                    {
                                                        event.title_esp
                                                    }
                                                </strong>

                                            </span>

                                        </button>
                                    );
                                },
                            )}

                        </div>
                    )}

            </div>

        </main>
    );
}