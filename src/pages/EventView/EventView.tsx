import {
    type ReactNode,
    useEffect,
} from "react";

import {
    Link,
    useParams,
} from "react-router-dom";

import {
    Aperture,
    ArrowLeft,
    CalendarDays,
    Camera,
    Images,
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
    EventGallery,
} from "../../components/EventGallery/EventGallery.tsx";

import {
    useEventById,
} from "../../hooks/events/useEventById.ts";

import {
    useEventImages,
} from "../../hooks/useEventImages.ts";

import type {
    IEquipment,
} from "../../services/equipment/IEquipment.interfaces.ts";

import "./event-view.css";


/*
 * =========================================================
 * Date
 * =========================================================
 */

function formatEventDate(
    value: string,
): string {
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
            day:
                "2-digit",

            month:
                "long",

            year:
                "numeric",
        },
    ).format(
        date,
    );
}


/*
 * =========================================================
 * Equipment helpers
 * =========================================================
 */

function normalizeEquipmentType(
    type: string,
): string {
    return type
        .trim()
        .normalize(
            "NFD",
        )
        .replace(
            /[\u0300-\u036f]/g,
            "",
        )
        .replace(
            /[\s_-]/g,
            "",
        )
        .toLowerCase();
}


function isCamera(
    equipment: IEquipment,
): boolean {
    const type =
        normalizeEquipmentType(
            equipment.type,
        );

    return [
        "camera",
        "camara",
        "camerabody",
        "body",
    ].includes(
        type,
    );
}


function isLens(
    equipment: IEquipment,
): boolean {
    const type =
        normalizeEquipmentType(
            equipment.type,
        );

    return [
        "lens",
        "lenses",
        "objective",
        "objectives",
        "objetivo",
        "objetivos",
        "lente",
        "lentes",
    ].includes(
        type,
    );
}


function joinEquipmentNames(
    equipment: IEquipment[],
): string {
    return equipment
        .map(
            (
                item,
            ) =>
                item.name.trim(),
        )
        .filter(
            Boolean,
        )
        .join(
            ", ",
        );
}


/*
 * =========================================================
 * Mini Markdown
 * =========================================================
 *
 * **texto**  -> negrita
 * __texto__  -> subrayado
 * *texto*    -> cursiva
 * ~~texto~~  -> tachado
 * ==texto==  -> resaltado
 * `texto`    -> código
 */

function renderInlineMarkdown(
    value: string,
): ReactNode[] {
    const parts =
        value.split(
            /(\*\*.+?\*\*|__.+?__|~~.+?~~|==.+?==|`.+?`|\*.+?\*)/g,
        );

    return parts.map(
        (
            part,
            index,
        ) => {
            if (
                part.startsWith(
                    "**",
                ) &&
                part.endsWith(
                    "**",
                )
            ) {
                return (
                    <strong key={index}>
                        {
                            part.slice(
                                2,
                                -2,
                            )
                        }
                    </strong>
                );
            }

            if (
                part.startsWith(
                    "__",
                ) &&
                part.endsWith(
                    "__",
                )
            ) {
                return (
                    <u key={index}>
                        {
                            part.slice(
                                2,
                                -2,
                            )
                        }
                    </u>
                );
            }

            if (
                part.startsWith(
                    "~~",
                ) &&
                part.endsWith(
                    "~~",
                )
            ) {
                return (
                    <s key={index}>
                        {
                            part.slice(
                                2,
                                -2,
                            )
                        }
                    </s>
                );
            }

            if (
                part.startsWith(
                    "==",
                ) &&
                part.endsWith(
                    "==",
                )
            ) {
                return (
                    <mark key={index}>
                        {
                            part.slice(
                                2,
                                -2,
                            )
                        }
                    </mark>
                );
            }

            if (
                part.startsWith(
                    "`",
                ) &&
                part.endsWith(
                    "`",
                )
            ) {
                return (
                    <code key={index}>
                        {
                            part.slice(
                                1,
                                -1,
                            )
                        }
                    </code>
                );
            }

            if (
                part.startsWith(
                    "*",
                ) &&
                part.endsWith(
                    "*",
                )
            ) {
                return (
                    <em key={index}>
                        {
                            part.slice(
                                1,
                                -1,
                            )
                        }
                    </em>
                );
            }

            return part;
        },
    );
}


/*
 * =========================================================
 * Markdown description
 * =========================================================
 */

function renderDescription(
    value: string,
): ReactNode[] {
    return value
        .split(
            /\n{2,}/,
        )
        .filter(
            (
                paragraph,
            ) =>
                paragraph.trim()
                    .length >
                0,
        )
        .map(
            (
                paragraph,
                paragraphIndex,
            ) => {
                const lines =
                    paragraph.split(
                        "\n",
                    );

                return (
                    <p
                        key={
                            paragraphIndex
                        }
                    >
                        {lines.map(
                            (
                                line,
                                lineIndex,
                            ) => (
                                <span
                                    key={
                                        lineIndex
                                    }
                                >
                                    {
                                        renderInlineMarkdown(
                                            line,
                                        )
                                    }

                                    {lineIndex <
                                        lines.length -
                                        1 && (
                                            <br />
                                        )}
                                </span>
                            ),
                        )}
                    </p>
                );
            },
        );
}


/*
 * =========================================================
 * Component
 * =========================================================
 */

export function EventView() {
    const {
        id,
    } =
        useParams<{
            id: string;
        }>();


    /*
     * =====================================================
     * Scroll top
     * =====================================================
     */

    useEffect(
        () => {
            window.scrollTo({
                top:
                    0,

                left:
                    0,

                behavior:
                    "instant",
            });
        },
        [
            id,
        ],
    );


    /*
     * =====================================================
     * Event
     * =====================================================
     */

    const {
        event,

        loading:
            eventLoading,

        error:
            eventError,
    } =
        useEventById(
            id ??
            "",
        );


    /*
     * =====================================================
     * Images
     * =====================================================
     */

    const {
        images,

        loading:
            imagesLoading,

        error:
            imagesError,
    } =
        useEventImages(
            id,
        );


    const hasEventError =
        Boolean(
            eventError,
        );


    const hasImagesError =
        Boolean(
            imagesError,
        );


    /*
     * =====================================================
     * Document title
     * =====================================================
     */

    useEffect(
        () => {
            if (
                !event
            ) {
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


    /*
     * =====================================================
     * Loading
     * =====================================================
     */

    if (
        eventLoading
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


                <section
                    className="portfolio-event-view__state"
                    aria-live="polite"
                >

                    <span className="portfolio-event-view__eyebrow">
                        Reportaje fotográfico
                    </span>

                    <H1>
                        Cargando evento...
                    </H1>

                    <p>
                        Estamos preparando el reportaje
                        y sus fotografías.
                    </p>

                </section>

            </main>
        );
    }


    /*
     * =====================================================
     * Error
     * =====================================================
     */

    if (
        hasEventError ||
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


    /*
     * =====================================================
     * Equipment
     * =====================================================
     */

    const equipment =
        event.equipment ??
        [];


    const cameras =
        equipment.filter(
            isCamera,
        );


    const lenses =
        equipment.filter(
            isLens,
        );


    const cameraNames =
        joinEquipmentNames(
            cameras,
        );


    /*
     * =====================================================
     * Render
     * =====================================================
     */

    return (
        <main className="portfolio-event-view">

            {/* =================================================
                Topbar
            ================================================= */}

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

                    {/* Fecha */}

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
                                {
                                    formatEventDate(
                                        event.event_date,
                                    )
                                }
                            </strong>

                        </div>

                    </div>


                    {/* Ubicación */}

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


                    {/* Fotografías */}

                    {!imagesLoading &&
                        !hasImagesError &&
                        images.length >
                        0 && (
                            <div className="portfolio-event-view__meta-item">

                                <div className="portfolio-event-view__meta-icon">

                                    <Images
                                        size={20}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                    />

                                </div>


                                <div className="portfolio-event-view__meta-content">

                                <span>
                                    Galería
                                </span>

                                    <strong>

                                        {
                                            images.length
                                        }

                                        {" "}

                                        {
                                            images.length ===
                                            1
                                                ? "fotografía"
                                                : "fotografías"
                                        }

                                    </strong>

                                </div>

                            </div>
                        )}


                    {/* Cámara */}

                    {cameras.length >
                        0 && (
                            <div
                                className={[
                                    "portfolio-event-view__meta-item",
                                    "portfolio-event-view__meta-item--equipment",
                                ].join(
                                    " ",
                                )}
                            >

                                <div className="portfolio-event-view__meta-icon">

                                    <Camera
                                        size={20}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                    />

                                </div>


                                <div className="portfolio-event-view__meta-content">

                                <span>
                                    Cámara
                                </span>

                                    <strong>
                                        {
                                            cameraNames
                                        }
                                    </strong>

                                </div>

                            </div>
                        )}


                    {/* Objetivos */}

                    {lenses.length >
                        0 && (
                            <div
                                className={[
                                    "portfolio-event-view__meta-item",
                                    "portfolio-event-view__meta-item--equipment",
                                ].join(
                                    " ",
                                )}
                            >

                                <div className="portfolio-event-view__meta-icon">

                                    <Aperture
                                        size={20}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                    />

                                </div>


                                <div className="portfolio-event-view__meta-content">

                                <span>
                                    {
                                        lenses.length ===
                                        1
                                            ? "Objetivo"
                                            : "Objetivos"
                                    }
                                </span>


                                    <div className="portfolio-event-view__equipment-list">

                                        {lenses.map(
                                            (
                                                lens,
                                            ) => (
                                                <strong
                                                    key={
                                                        lens.id
                                                    }
                                                >
                                                    {
                                                        lens.name
                                                    }
                                                </strong>
                                            ),
                                        )}

                                    </div>

                                </div>

                            </div>
                        )}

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

                    {
                        renderDescription(
                            event.description_esp,
                        )
                    }

                </div>

            </section>


            {/* =================================================
                Gallery
            ================================================= */}

            <section className="portfolio-event-view__gallery">

                {imagesLoading && (
                    <div
                        className="portfolio-event-view__gallery-state"
                        aria-live="polite"
                    >

                        <Images
                            size={24}
                            strokeWidth={1.6}
                            aria-hidden="true"
                        />


                        <div>

                            <strong>
                                Cargando fotografías
                            </strong>

                            <span>
                                Estamos preparando la
                                galería del reportaje.
                            </span>

                        </div>

                    </div>
                )}


                {!imagesLoading &&
                    hasImagesError && (
                        <div
                            className={[
                                "portfolio-event-view__gallery-state",
                                "portfolio-event-view__gallery-state--error",
                            ].join(
                                " ",
                            )}
                            role="alert"
                        >

                            <Images
                                size={24}
                                strokeWidth={1.6}
                                aria-hidden="true"
                            />


                            <div>

                                <strong>
                                    No se ha podido cargar
                                    la galería
                                </strong>

                                <span>
                                Las fotografías no están
                                disponibles en este momento.
                            </span>

                            </div>

                        </div>
                    )}


                {!imagesLoading &&
                    !hasImagesError &&
                    images.length >
                    0 && (
                        <EventGallery
                            images={
                                images
                            }
                            eventTitle={
                                event.title_esp
                            }
                        />
                    )}

            </section>


            {/* =================================================
                Footer
            ================================================= */}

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

                    <span>
                        Volver al portfolio
                    </span>

                </Link>

            </footer>

        </main>
    );
}