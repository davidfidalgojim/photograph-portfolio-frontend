import {
    useEffect,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    ArrowLeft,
    CalendarDays,
    MapPin,
} from "lucide-react";

import {
    H1,
    H2,
} from "../../components/Heading/Heading";

import {
    LanguageSelector,
} from "../../components/LanguageSelector/LanguageSelector";

import {
    ThemeToggle,
} from "../../components/ThemeToggle/ThemeToggle";

import {
    useEventById,
} from "../../hooks/events/useEventById.ts";

import "./event-view.css";


function formatEventDate(
    value: string,
): string {
    /*
     * event_date llega como:
     *
     * 2026-08-07
     *
     * Añadimos T00:00:00 para evitar
     * problemas de cambio de día por UTC.
     */
    const normalizedDate =
        value.substring(
            0,
            10,
        );


    const date =
        new Date(
            `${normalizedDate}T00:00:00`,
        );


    if (
        Number.isNaN(
            date.getTime(),
        )
    ) {
        return value;
    }


    return new Intl.DateTimeFormat(
        "es-ES",
        {
            day: "2-digit",

            month: "long",

            year: "numeric",
        },
    ).format(
        date,
    );
}


export function EventView() {
    const {
        id,
    } = useParams<{
        id: string;
    }>();


    const {
        event,
        loading,
        error,
    } = useEventById(
        id ?? "",
    );


    const hasError =
        Boolean(
            error,
        );


    /*
     * Cambiamos el título de la pestaña
     * cuando tenemos cargado el evento.
     */
    useEffect(
        () => {
            if (!event) {
                return;
            }


            const previousTitle =
                document.title;


            document.title =
                `${event.title_esp} | Portfolio`;


            return () => {
                document.title =
                    previousTitle;
            };
        },
        [
            event,
        ],
    );


    /* =====================================================
       Loading
       ===================================================== */

    if (loading) {
        return (
            <main className="portfolio-event-view">

                <div className="portfolio-event-view__topbar">

                    <Link
                        to="/"
                        className="portfolio-event-view__back"
                    >
                        <ArrowLeft
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        <span>
                            Volver
                        </span>
                    </Link>


                    <div className="portfolio-event-view__preferences">
                        <LanguageSelector />

                        <ThemeToggle />
                    </div>

                </div>


                <section
                    className="portfolio-event-view__state"
                    aria-live="polite"
                >
                    <span className="portfolio-event-view__eyebrow">
                        Evento
                    </span>

                    <H1>
                        Cargando reportaje...
                    </H1>

                    <p>
                        Estamos preparando el contenido
                        del evento.
                    </p>
                </section>

            </main>
        );
    }


    /* =====================================================
       Error
       ===================================================== */

    if (
        hasError ||
        !event
    ) {
        return (
            <main className="portfolio-event-view">

                <div className="portfolio-event-view__topbar">

                    <Link
                        to="/"
                        className="portfolio-event-view__back"
                    >
                        <ArrowLeft
                            size={18}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        <span>
                            Volver
                        </span>
                    </Link>


                    <div className="portfolio-event-view__preferences">
                        <LanguageSelector />

                        <ThemeToggle />
                    </div>

                </div>


                <section className="portfolio-event-view__state">

                    <span className="portfolio-event-view__eyebrow">
                        Evento
                    </span>


                    <H1>
                        No hemos encontrado este reportaje
                    </H1>


                    <p>
                        El evento que estás buscando no
                        existe o no ha podido cargarse.
                    </p>


                    <Link
                        to="/"
                        className="portfolio-event-view__primary-link"
                    >
                        Volver al portfolio
                    </Link>

                </section>

            </main>
        );
    }


    return (
        <main className="portfolio-event-view">

            <div className="portfolio-event-view__topbar">

                <Link
                    to="/"
                    className="portfolio-event-view__back"
                >
                    <ArrowLeft
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                    <span>
                        Volver
                    </span>
                </Link>


                <div className="portfolio-event-view__preferences">

                    <LanguageSelector />

                    <ThemeToggle />

                </div>

            </div>


            {/* =================================================
                Hero
            ================================================= */}

            <header className="portfolio-event-view__hero">

                <div className="portfolio-event-view__hero-main">

                    <span className="portfolio-event-view__eyebrow">
                        Reportaje fotográfico
                    </span>


                    <H1>
                        {
                            event.title_esp
                        }
                    </H1>

                </div>


                <div className="portfolio-event-view__meta">

                    <div className="portfolio-event-view__meta-item">

                        <div className="portfolio-event-view__meta-icon">
                            <CalendarDays
                                size={20}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />
                        </div>


                        <div className="portfolio-event-view__meta-content">

                            <span>
                                Fecha
                            </span>

                            <strong>
                                {formatEventDate(
                                    event.event_date,
                                )}
                            </strong>

                        </div>

                    </div>


                    <div className="portfolio-event-view__meta-item">

                        <div className="portfolio-event-view__meta-icon">
                            <MapPin
                                size={20}
                                strokeWidth={1.7}
                                aria-hidden="true"
                            />
                        </div>


                        <div className="portfolio-event-view__meta-content">

                            <span>
                                Lugar
                            </span>

                            <strong>
                                {
                                    event.location
                                }
                            </strong>

                        </div>

                    </div>

                </div>

            </header>


            {/* =================================================
                Divider
            ================================================= */}

            <div
                className="portfolio-event-view__divider"
                aria-hidden="true"
            />


            {/* =================================================
                Story
            ================================================= */}

            <section className="portfolio-event-view__story">

                <div className="portfolio-event-view__story-heading">

                    <span className="portfolio-event-view__eyebrow">
                        La historia
                    </span>


                    <H2>
                        Sobre el reportaje
                    </H2>

                </div>


                <div className="portfolio-event-view__story-content">

                    <p>
                        {
                            event.description_esp
                        }
                    </p>

                </div>

            </section>


            <footer className="portfolio-event-view__footer">

                <Link
                    to="/"
                    className="portfolio-event-view__back-bottom"
                >
                    <ArrowLeft
                        size={18}
                        strokeWidth={1.8}
                        aria-hidden="true"
                    />

                    Volver al portfolio
                </Link>

            </footer>

        </main>
    );
}