import {
    Bike,
    Building2,
    Camera,
    Car,
    Flag,
    Image,
    LayoutGrid,
    Mountain,
    Music,
    Plane,
    Tag,
    TreePine,
    Trophy,
    UserRound,
    Waves,
    type LucideIcon,
} from "lucide-react";

import {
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

import "./events-gallery-view.css";
import {usePortfolioCategories} from "../../hooks/usePortfolioCategories.ts";
import {usePortfolioEvents} from "../../hooks/usePortfolioEvents.ts";

const CATEGORY_ICONS:
    Record<
        string,
        LucideIcon
    > = {
    mountain:
    Mountain,

    car:
    Car,

    bike:
    Bike,

    trophy:
    Trophy,

    music:
    Music,

    camera:
    Camera,

    userround:
    UserRound,

    treepine:
    TreePine,

    waves:
    Waves,

    plane:
    Plane,

    building2:
    Building2,

    flag:
    Flag,

    tag:
    Tag,
};


function getCategoryIcon(
    iconName:
    string,
): LucideIcon {
    const normalized =
        iconName
            .trim()
            .replace(
                /[\s_-]/g,
                "",
            )
            .toLowerCase();


    return (
        CATEGORY_ICONS[
            normalized
            ] ??
        Tag
    );
}


export function EventsGalleryView() {
    const navigate =
        useNavigate();


    /*
     * =========================================================
     * Categories
     * =========================================================
     */

    const {
        categories,

        loading:
            categoriesLoading,
    } =
        usePortfolioCategories();


    /*
     * =========================================================
     * Events
     * =========================================================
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
     * =========================================================
     * Selected category
     * =========================================================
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
     * =========================================================
     * Filter
     * =========================================================
     */

    function handleCategoryChange(
        categoryId:
            number |
            null,
    ) {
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
     * =========================================================
     * Current category
     * =========================================================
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
     * =========================================================
     * Grid modifier
     * =========================================================
     */

    const gridModifier =
        events.length ===
        1
            ? "events-gallery__grid--one"
            : events.length ===
            2
                ? "events-gallery__grid--two"
                : "";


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
                    Floating filter menu
                ================================================= */}

                <nav
                    className="events-gallery__filters"
                    aria-label="Filtrar sesiones por categoría"
                >

                    <div className="events-gallery__filters-scroll">

                        {/* =========================================
                            All
                        ========================================= */}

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
                            onClick={() =>
                                handleCategoryChange(
                                    null,
                                )
                            }
                        >

                            <LayoutGrid
                                size={18}
                                strokeWidth={1.9}
                                aria-hidden="true"
                            />


                            <span>
                                Todas
                            </span>

                        </button>


                        {/* =========================================
                            Categories
                        ========================================= */}

                        {!categoriesLoading &&
                            categories.map(
                                (
                                    category,
                                ) => {
                                    const CategoryIcon =
                                        getCategoryIcon(
                                            category.lucide_icon,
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
                                            onClick={() =>
                                                handleCategoryChange(
                                                    category.id,
                                                )
                                            }
                                        >

                                            <CategoryIcon
                                                size={18}
                                                strokeWidth={1.9}
                                                aria-hidden="true"
                                            />


                                            <span>
                                                {
                                                    category.name_esp
                                                }
                                            </span>

                                        </button>
                                    );
                                },
                            )}

                    </div>

                </nav>


                {/* =================================================
                    Current filter
                ================================================= */}

                <div className="events-gallery__result-header">

                    <div>

                        <span>
                            {selectedCategory
                                ? selectedCategory.name_esp
                                : "Todas las sesiones"}
                        </span>


                        <strong>
                            {events.length}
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