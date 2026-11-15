
import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";

import {
    ArrowLeft,
    ArrowRight,
    CalendarDays,
    Camera,
    Images,
    MapPin,
    LoaderCircle,
} from "lucide-react";

import {
    LanguageSelector,
} from "../../components/LanguageSelector/LanguageSelector";

import {
    ThemeToggle,
} from "../../components/ThemeToggle/ThemeToggle";

import {
    EventGallery,
} from "../../components/EventGallery/EventGallery.tsx";

import {
    useEventById,
} from "../../hooks/events/useEventById.ts";

import {
    useEventImages,
} from "../../hooks/useEventImages.ts";

import "./EventView.scss";

function formatEventDate(value: string): string {
    const normalizedDate = value.substring(0, 10);
    const date = new Date(`${normalizedDate}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return value;
    }

    return new Intl.DateTimeFormat("es-ES", {
        day: "2-digit",
        month: "long",
        year: "numeric",
    }).format(date);
}

function splitStory(text: string): {
    lead: string;
    paragraphs: string[];
} {
    const normalized = text.trim();

    if (!normalized) {
        return {
            lead: "",
            paragraphs: [],
        };
    }

    const paragraphs = normalized
        .split(/\n\s*\n/)
        .map((paragraph) => paragraph.trim())
        .filter(Boolean);

    if (paragraphs.length > 1) {
        return {
            lead: paragraphs[0],
            paragraphs: paragraphs.slice(1),
        };
    }

    const sentences = normalized.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g);

    if (!sentences || sentences.length < 3) {
        return {
            lead: normalized,
            paragraphs: [],
        };
    }

    const lead = sentences.slice(0, 2).join("").trim();
    const remaining = sentences.slice(2).join("").trim();

    return {
        lead,
        paragraphs: remaining ? [remaining] : [],
    };
}

function EventTopbar() {
    return (
        <div className="portfolio-event-view__topbar">
            <Link
                to="/"
                className="portfolio-event-view__back"
            >
                <ArrowLeft
                    size={17}
                    strokeWidth={1.8}
                    aria-hidden="true"
                />

                <span>Volver al portfolio</span>
            </Link>

            <div className="portfolio-event-view__preferences">
                <LanguageSelector />
                <ThemeToggle />
            </div>
        </div>
    );
}

export function EventView() {
    const { id } = useParams<{ id: string }>();

    const {
        event,
        loading: eventLoading,
        error: eventError,
    } = useEventById(id ?? "");

    const {
        images,
        loading: imagesLoading,
        error: imagesError,
    } = useEventImages(id);

    const hasEventError = Boolean(eventError);
    const hasImagesError = Boolean(imagesError);

    useEffect(() => {
        if (!event) return;

        const previousTitle = document.title;

        document.title = `${event.title_esp} | Javier Fidalgo Photography`;

        return () => {
            document.title = previousTitle;
        };
    }, [event]);

    if (eventLoading) {
        return (
            <main className="portfolio-event-view">
                <EventTopbar />

                <section
                    className="portfolio-event-view__state"
                    aria-live="polite"
                    aria-busy="true"
                >
          <span className="portfolio-event-view__eyebrow">
            Javier Fidalgo Photography
          </span>

                    <LoaderCircle
                        size={34}
                        className="portfolio-event-view__spinner"
                        aria-hidden="true"
                    />

                    <h1>Cargando reportaje</h1>

                    <p>
                        Estamos preparando la historia y sus fotografías.
                    </p>
                </section>
            </main>
        );
    }

    if (hasEventError || !event) {
        return (
            <main className="portfolio-event-view">
                <EventTopbar />

                <section className="portfolio-event-view__state">
          <span className="portfolio-event-view__eyebrow">
            Reportajes
          </span>

                    <h1>
                        No hemos encontrado este reportaje
                    </h1>

                    <p>
                        El reportaje que estás buscando no existe o
                        no ha podido cargarse en este momento.
                    </p>

                    <Link
                        to="/"
                        className="portfolio-event-view__primary-link"
                    >
                        <span>Volver al portfolio</span>
                        <ArrowRight size={17} aria-hidden="true" />
                    </Link>
                </section>
            </main>
        );
    }

    const story = splitStory(event.description_esp ?? "");

    return (
        <main className="portfolio-event-view">
            <EventTopbar />

            <article className="portfolio-event-view__article">
                <header className="portfolio-event-view__hero">
                    <div className="portfolio-event-view__hero-main">
                        <div className="portfolio-event-view__hero-kicker">
                            <span className="portfolio-event-view__kicker-line" />

                            <span className="portfolio-event-view__eyebrow">
                Reportaje fotográfico
              </span>
                        </div>

                        <h1 className="portfolio-event-view__headline">
                            {event.title_esp}
                        </h1>

                        <div className="portfolio-event-view__byline">
              <span className="portfolio-event-view__byline-author">
                JAVIER FIDALGO
              </span>

                            <span
                                className="portfolio-event-view__byline-dot"
                                aria-hidden="true"
                            />

                            <span>Fotografía y reportaje</span>
                        </div>
                    </div>

                    <div className="portfolio-event-view__meta">
                        <div className="portfolio-event-view__meta-item">
                            <CalendarDays
                                size={17}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />

                            <div className="portfolio-event-view__meta-content">
                                <span>Fecha del evento</span>

                                <strong>
                                    {formatEventDate(event.event_date)}
                                </strong>
                            </div>
                        </div>

                        <div className="portfolio-event-view__meta-item">
                            <MapPin
                                size={17}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />

                            <div className="portfolio-event-view__meta-content">
                                <span>Ubicación</span>

                                <strong>
                                    {event.location || "No especificada"}
                                </strong>
                            </div>
                        </div>

                        {!imagesLoading &&
                            !hasImagesError &&
                            images.length > 0 && (
                                <div className="portfolio-event-view__meta-item">
                                    <Images
                                        size={17}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                    />

                                    <div className="portfolio-event-view__meta-content">
                                        <span>Reportaje visual</span>

                                        <strong>
                                            {images.length}{" "}
                                            {images.length === 1
                                                ? "fotografía"
                                                : "fotografías"}
                                        </strong>
                                    </div>
                                </div>
                            )}
                    </div>
                </header>

                <div
                    className="portfolio-event-view__divider"
                    aria-hidden="true"
                />

                {story.lead && (
                    <section
                        className="portfolio-event-view__story"
                        aria-labelledby="event-story-title"
                    >
                        <div className="portfolio-event-view__story-sidebar">
              <span className="portfolio-event-view__section-index">
                01 / LA HISTORIA
              </span>

                            <h2 id="event-story-title">
                                Detrás de las imágenes
                            </h2>

                            <span
                                className="portfolio-event-view__story-accent"
                                aria-hidden="true"
                            />
                        </div>

                        <div className="portfolio-event-view__story-content">
                            <p className="portfolio-event-view__story-lead">
                                {story.lead}
                            </p>

                            {story.paragraphs.map((paragraph, index) => (
                                <p
                                    key={index}
                                    className="portfolio-event-view__story-paragraph"
                                >
                                    {paragraph}
                                </p>
                            ))}
                        </div>
                    </section>
                )}

                <section
                    className="portfolio-event-view__gallery"
                    aria-labelledby="event-gallery-title"
                >
                    <div className="portfolio-event-view__gallery-header">
                        <div className="portfolio-event-view__gallery-heading">
              <span className="portfolio-event-view__section-index">
                {story.lead ? "02" : "01"} / LA MIRADA
              </span>

                            <h2 id="event-gallery-title">
                                El reportaje en imágenes
                            </h2>

                            <p>
                                Una selección fotográfica de los momentos
                                que marcaron este evento.
                            </p>
                        </div>

                        {!imagesLoading &&
                            !hasImagesError &&
                            images.length > 0 && (
                                <div className="portfolio-event-view__gallery-count">
                                    <Camera
                                        size={17}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />

                                    <span>
                    {String(images.length).padStart(2, "0")}{" "}
                                        {images.length === 1
                                            ? "imagen"
                                            : "imágenes"}
                  </span>
                                </div>
                            )}
                    </div>

                    {imagesLoading && (
                        <div
                            className="portfolio-event-view__gallery-state"
                            role="status"
                        >
                            <LoaderCircle
                                size={24}
                                className="portfolio-event-view__spinner"
                                aria-hidden="true"
                            />

                            <div>
                                <strong>Cargando fotografías</strong>

                                <span>
                  Estamos preparando la galería del reportaje.
                </span>
                            </div>
                        </div>
                    )}

                    {!imagesLoading && hasImagesError && (
                        <div
                            className="portfolio-event-view__gallery-state portfolio-event-view__gallery-state--error"
                            role="alert"
                        >
                            <Images
                                size={24}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />

                            <div>
                                <strong>
                                    No se ha podido cargar la galería
                                </strong>

                                <span>
                  Las fotografías no están disponibles
                  en este momento.
                </span>
                            </div>
                        </div>
                    )}

                    {!imagesLoading &&
                        !hasImagesError &&
                        images.length === 0 && (
                            <div className="portfolio-event-view__gallery-state">
                                <Images
                                    size={24}
                                    strokeWidth={1.6}
                                    aria-hidden="true"
                                />

                                <div>
                                    <strong>
                                        Todavía no hay fotografías
                                    </strong>

                                    <span>
                    La galería de este reportaje está
                    pendiente de publicación.
                  </span>
                                </div>
                            </div>
                        )}

                    {!imagesLoading &&
                        !hasImagesError &&
                        images.length > 0 && (
                            <div className="portfolio-event-view__gallery-content">
                                <EventGallery
                                    images={images}
                                    eventTitle={event.title_esp}
                                />
                            </div>
                        )}
                </section>

                <footer className="portfolio-event-view__footer">
                    <div className="portfolio-event-view__footer-content">
                        <div>
              <span className="portfolio-event-view__footer-eyebrow">
                JAVIER FIDALGO PHOTOGRAPHY
              </span>

                            <h2>
                                Cada imagen cuenta una historia.
                            </h2>

                            <p>
                                Descubre más reportajes de fotografía
                                deportiva y editorial.
                            </p>
                        </div>

                        <Link
                            to="/"
                            className="portfolio-event-view__back-bottom"
                        >
                            <span>Volver al portfolio</span>

                            <ArrowRight
                                size={18}
                                strokeWidth={1.8}
                                aria-hidden="true"
                            />
                        </Link>
                    </div>

                    <div className="portfolio-event-view__footer-bottom">
            <span>
              © {new Date().getFullYear()} Javier Fidalgo Photography
            </span>

                        <Link to="/">
                            Volver al inicio
                        </Link>
                    </div>
                </footer>
            </article>
        </main>
    );
}
