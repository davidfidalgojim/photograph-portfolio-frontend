import { Image, LayoutGrid, Tag, icons, type LucideIcon } from "lucide-react";

import { type MouseEvent, useState } from "react";

import { useNavigate } from "react-router-dom";

import { H1 } from "../../components/Heading/Heading";

import type { ICategory } from "../../services/category/ICategory.interfaces.ts";

import { usePortfolioCategories } from "../../hooks/usePortfolioCategories.ts";

import { usePortfolioEvents } from "../../hooks/usePortfolioEvents.ts";

import "./events-gallery-view.css";

const LUCIDE_ICONS = icons as unknown as Record<string, LucideIcon>;

function normalizeIconName(iconName: string): string {
    return iconName
        .trim()
        .replace(/[\s_-]/g, "")
        .toLowerCase();
}

const NORMALIZED_LUCIDE_ICONS = Object.entries(LUCIDE_ICONS).reduce<Record<string, LucideIcon>>(
    (result, [iconName, Icon]) => {
        result[normalizeIconName(iconName)] = Icon;

        return result;
    },
    {},
);

function getCategoryIcon(iconName: string | null | undefined): LucideIcon {
    if (!iconName?.trim()) {
        return Tag;
    }

    const exactIcon = LUCIDE_ICONS[iconName.trim()];

    if (exactIcon) {
        return exactIcon;
    }

    const normalizedIcon = NORMALIZED_LUCIDE_ICONS[normalizeIconName(iconName)];

    return normalizedIcon ?? Tag;
}

export function EventsGalleryView() {
    const navigate = useNavigate();

    const {
        categories,

        loading: categoriesLoading,
    } = usePortfolioCategories();

    const {
        events,

        loading: eventsLoading,

        error: eventsError,

        loadEvents,
    } = usePortfolioEvents();

    const [selectedCategoryId, setSelectedCategoryId] = useState<number | null>(null);

    function handleCategoryChange(
        categoryId: number | null,

        event: MouseEvent<HTMLButtonElement>,
    ) {
        event.currentTarget.scrollIntoView({
            behavior: "smooth",

            block: "nearest",

            inline: "center",
        });

        if (categoryId === selectedCategoryId) {
            return;
        }

        setSelectedCategoryId(categoryId);

        void loadEvents(categoryId);
    }

    const selectedCategory: ICategory | undefined = categories.find(
        (category) => category.id === selectedCategoryId,
    );

    const gridModifier =
        events.length === 1
            ? "events-gallery__grid--one"
            : events.length === 2
              ? "events-gallery__grid--two"
              : "";

    return (
        <main className="events-gallery">
            <div className="events-gallery__container">
                {}

                <header className="events-gallery__header">
                    <span className="events-gallery__eyebrow">Portfolio</span>

                    <H1>Todas las sesiones</H1>

                    <p>
                        Explora todos los reportajes fotográficos o utiliza las categorías para
                        encontrar exactamente lo que buscas.
                    </p>
                </header>

                {}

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
                                {}

                                <button
                                    type="button"
                                    className={[
                                        "events-gallery__filter",

                                        selectedCategoryId === null
                                            ? "events-gallery__filter--active"
                                            : "",
                                    ]
                                        .filter(Boolean)
                                        .join(" ")}
                                    aria-pressed={selectedCategoryId === null}
                                    onClick={(event) => handleCategoryChange(null, event)}
                                >
                                    <span className="events-gallery__filter-icon">
                                        <LayoutGrid
                                            size={18}
                                            strokeWidth={1.9}
                                            aria-hidden="true"
                                        />
                                    </span>

                                    <span className="events-gallery__filter-label">Todas</span>
                                </button>

                                {}

                                {categoriesLoading && (
                                    <div
                                        className="events-gallery__filters-loading"
                                        aria-live="polite"
                                    >
                                        <span className="events-gallery__filters-loading-dot" />

                                        <span>Cargando categorías...</span>
                                    </div>
                                )}

                                {}

                                {!categoriesLoading &&
                                    categories.map((category) => {
                                        const CategoryIcon = getCategoryIcon(
                                            category.lucide_icon ?? "tag",
                                        );

                                        const isActive = selectedCategoryId === category.id;

                                        return (
                                            <button
                                                key={category.id}
                                                type="button"
                                                className={[
                                                    "events-gallery__filter",

                                                    isActive
                                                        ? "events-gallery__filter--active"
                                                        : "",
                                                ]
                                                    .filter(Boolean)
                                                    .join(" ")}
                                                aria-pressed={isActive}
                                                title={category.name_esp}
                                                onClick={(event) =>
                                                    handleCategoryChange(category.id, event)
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
                                                    {category.name_esp}
                                                </span>
                                            </button>
                                        );
                                    })}
                            </div>
                        </div>
                    </div>
                </nav>

                {}

                <div className="events-gallery__result-header">
                    <div className="events-gallery__result-info">
                        <span className="events-gallery__result-category">
                            {selectedCategory ? selectedCategory.name_esp : "Todas las sesiones"}
                        </span>

                        <strong className="events-gallery__result-count">
                            {events.length} {events.length === 1 ? "sesión" : "sesiones"}
                        </strong>
                    </div>
                </div>

                {}

                {eventsLoading && (
                    <div className="events-gallery__state">
                        <span className="events-gallery__state-icon">
                            <Image size={25} strokeWidth={1.7} aria-hidden="true" />
                        </span>

                        <strong>Cargando sesiones...</strong>
                    </div>
                )}

                {}

                {!eventsLoading && eventsError && (
                    <div className="events-gallery__state" role="alert">
                        <span className="events-gallery__state-icon">
                            <Image size={25} strokeWidth={1.7} aria-hidden="true" />
                        </span>

                        <strong>No se han podido cargar las sesiones.</strong>

                        <span>{eventsError}</span>
                    </div>
                )}

                {}

                {!eventsLoading && !eventsError && events.length === 0 && (
                    <div className="events-gallery__state">
                        <span className="events-gallery__state-icon">
                            <Tag size={25} strokeWidth={1.7} aria-hidden="true" />
                        </span>

                        <strong>No hay sesiones en esta categoría</strong>

                        <span>
                            Prueba con otra categoría o vuelve a mostrar todas las sesiones.
                        </span>
                    </div>
                )}

                {}

                {!eventsLoading && !eventsError && events.length > 0 && (
                    <div
                        className={["events-gallery__grid", gridModifier].filter(Boolean).join(" ")}
                    >
                        {events.map((event) => {
                            const frontPage = event.front_page;

                            if (!frontPage) {
                                return null;
                            }

                            return (
                                <button
                                    key={event.id}
                                    type="button"
                                    className="events-gallery__card"
                                    aria-label={`Abrir sesión ${event.title_esp}`}
                                    onClick={() => navigate(`/event/${event.id}`)}
                                >
                                    <img
                                        className="events-gallery__card-image"
                                        src={frontPage.secure_url}
                                        alt={frontPage.alt_esp?.trim() || event.title_esp}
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
                                        <strong>{event.title_esp}</strong>
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                )}
            </div>
        </main>
    );
}
