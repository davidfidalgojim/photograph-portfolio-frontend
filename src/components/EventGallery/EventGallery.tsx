import {
    ChevronLeft,
    ChevronRight,
    Images,
    LoaderCircle,
    X,
} from "lucide-react";

import {
    useEffect,
    useState,
} from "react";

import "./event-gallery.css";
import type {IEventImage} from "../../services/event-image/IEventImage.interfaces.ts";


interface EventGalleryProps {
    images: IEventImage[];

    eventTitle: string;
}


/*
 * Partimos de la URL original:
 *
 * .../image/upload/v1234/portfolio/events/4/xxx.jpg
 *
 * y añadimos las transformaciones
 * de Cloudinary después de /upload/.
 */
function getCloudinaryImageUrl(
    secureUrl: string,
    width: number,
): string {
    const marker =
        "/image/upload/";


    if (
        !secureUrl.includes(
            marker,
        )
    ) {
        return secureUrl;
    }


    return secureUrl.replace(
        marker,

        `${marker}f_auto,q_auto,c_limit,w_${width}/`,
    );
}


export function EventGallery({
                                 images,
                                 eventTitle,
                             }: EventGalleryProps) {
    const [
        selectedIndex,
        setSelectedIndex,
    ] = useState<number | null>(
        null,
    );


    const [
        imageLoading,
        setImageLoading,
    ] = useState(
        false,
    );


    const hasImages =
        images.length >
        0;


    const selectedImage =
        selectedIndex !== null
            ? images[
                selectedIndex
                ]
            : null;


    const closeLightbox =
        () => {
            setSelectedIndex(
                null,
            );

            setImageLoading(
                false,
            );
        };


    const showPrevious =
        () => {
            setSelectedIndex(
                (
                    current,
                ) => {
                    if (
                        current ===
                        null
                    ) {
                        return null;
                    }


                    return (
                            current -
                            1 +
                            images.length
                        ) %
                        images.length;
                },
            );
        };


    const showNext =
        () => {
            setSelectedIndex(
                (
                    current,
                ) => {
                    if (
                        current ===
                        null
                    ) {
                        return null;
                    }


                    return (
                            current +
                            1
                        ) %
                        images.length;
                },
            );
        };


    /*
     * Cada vez que cambia la fotografía seleccionada,
     * mostramos el spinner hasta que la imagen termina de cargar.
     */
    useEffect(() => {
        if (
            selectedIndex ===
            null
        ) {
            return;
        }

        const previousOverflow =
            document.body.style
                .overflow;

        document.body.style
            .overflow =
            "hidden";

        const handleKeyDown = (
            event: KeyboardEvent,
        ) => {
            if (
                event.key ===
                "Escape"
            ) {
                setSelectedIndex(
                    null,
                );

                return;
            }

            if (
                event.key ===
                "ArrowLeft"
            ) {
                setImageLoading(
                    true,
                );

                setSelectedIndex(
                    (
                        current,
                    ) => {
                        if (
                            current ===
                            null
                        ) {
                            return null;
                        }

                        return (
                                current -
                                1 +
                                images.length
                            ) %
                            images.length;
                    },
                );

                return;
            }

            if (
                event.key ===
                "ArrowRight"
            ) {
                setImageLoading(
                    true,
                );

                setSelectedIndex(
                    (
                        current,
                    ) => {
                        if (
                            current ===
                            null
                        ) {
                            return null;
                        }

                        return (
                                current +
                                1
                            ) %
                            images.length;
                    },
                );
            }
        };

        window.addEventListener(
            "keydown",
            handleKeyDown,
        );

        return () => {
            document.body.style
                .overflow =
                previousOverflow;

            window.removeEventListener(
                "keydown",
                handleKeyDown,
            );
        };
    }, [
        images.length,
        selectedIndex,
    ]);


    /*
     * Teclado + bloquear scroll
     * cuando el lightbox está abierto.
     */
    useEffect(() => {
        if (
            selectedIndex ===
            null
        ) {
            return;
        }


        const previousOverflow =
            document.body.style
                .overflow;


        document.body.style
            .overflow =
            "hidden";


        const handleKeyDown = (
            event: KeyboardEvent,
        ) => {
            if (
                event.key ===
                "Escape"
            ) {
                setSelectedIndex(
                    null,
                );

                return;
            }


            if (
                event.key ===
                "ArrowLeft"
            ) {
                setSelectedIndex(
                    (
                        current,
                    ) => {
                        if (
                            current ===
                            null
                        ) {
                            return null;
                        }


                        return (
                                current -
                                1 +
                                images.length
                            ) %
                            images.length;
                    },
                );

                return;
            }


            if (
                event.key ===
                "ArrowRight"
            ) {
                setSelectedIndex(
                    (
                        current,
                    ) => {
                        if (
                            current ===
                            null
                        ) {
                            return null;
                        }


                        return (
                                current +
                                1
                            ) %
                            images.length;
                    },
                );
            }
        };


        window.addEventListener(
            "keydown",
            handleKeyDown,
        );


        return () => {
            document.body.style
                .overflow =
                previousOverflow;


            window.removeEventListener(
                "keydown",
                handleKeyDown,
            );
        };
    }, [
        images.length,
        selectedIndex,
    ]);


    if (!hasImages) {
        return null;
    }


    return (
        <section className="eventGallery">

            {/* =========================
                Header
            ========================= */}

            <div className="eventGallery__header">

                <div className="eventGallery__heading">

                    <span className="eventGallery__eyebrow">

                        <Images
                            size={16}
                            strokeWidth={1.8}
                            aria-hidden="true"
                        />

                        Galería
                    </span>


                    <h2>
                        Fotografías del reportaje
                    </h2>

                </div>


                <span className="eventGallery__count">
                    {images.length}
                    {" "}
                    {images.length === 1
                        ? "fotografía"
                        : "fotografías"}
                </span>

            </div>


            {/* =========================
                Gallery
            ========================= */}

            <div className="eventGallery__grid">

                {images.map(
                    (
                        image,
                        index,
                    ) => {
                        const alt =
                            image.alt_esp?.trim() ||
                            `${eventTitle} · Fotografía ${index + 1}`;


                        return (
                            <button
                                key={
                                    image.id
                                }
                                type="button"
                                className="eventGallery__item"
                                onClick={() =>
                                    setSelectedIndex(
                                        index,
                                    )
                                }
                                aria-label={
                                    `Ampliar ${alt}`
                                }
                            >
                                <img
                                    src={
                                        getCloudinaryImageUrl(
                                            image.secure_url,
                                            900,
                                        )
                                    }
                                    alt={
                                        alt
                                    }
                                    width={
                                        image.width
                                    }
                                    height={
                                        image.height
                                    }
                                    loading="lazy"
                                    decoding="async"
                                />


                                <span className="eventGallery__itemOverlay">

                                    <Images
                                        size={20}
                                        strokeWidth={1.7}
                                        aria-hidden="true"
                                    />

                                    <span>
                                        Ver fotografía
                                    </span>

                                </span>

                            </button>
                        );
                    },
                )}

            </div>


            {/* =========================
                Lightbox
            ========================= */}

            {selectedImage &&
                selectedIndex !==
                null && (
                    <div
                        className="eventGallery__lightbox"
                        role="dialog"
                        aria-modal="true"
                        aria-label="Fotografía ampliada"
                        onMouseDown={
                            (
                                event,
                            ) => {
                                if (
                                    event.target ===
                                    event.currentTarget
                                ) {
                                    closeLightbox();
                                }
                            }
                        }
                    >

                        {/* Close */}

                        <button
                            type="button"
                            className="eventGallery__lightboxClose"
                            onClick={
                                closeLightbox
                            }
                            aria-label="Cerrar fotografía"
                            title="Cerrar"
                        >
                            <X
                                size={24}
                                aria-hidden="true"
                            />
                        </button>


                        {/* Previous */}

                        {images.length >
                            1 && (
                                <button
                                    type="button"
                                    className={[
                                        "eventGallery__lightboxNav",
                                        "eventGallery__lightboxNav--previous",
                                    ].join(
                                        " ",
                                    )}
                                    onClick={
                                        showPrevious
                                    }
                                    aria-label="Fotografía anterior"
                                >
                                    <ChevronLeft
                                        size={30}
                                        aria-hidden="true"
                                    />
                                </button>
                            )}


                        {/* Image */}

                        <div className="eventGallery__lightboxContent">

                            <div className="eventGallery__lightboxImageWrapper">

                                {imageLoading && (
                                    <div
                                        className="eventGallery__lightboxSpinner"
                                        role="status"
                                        aria-label="Cargando fotografía"
                                    >
                                        <LoaderCircle
                                            size={38}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    </div>
                                )}


                                <img
                                    key={
                                        selectedImage.id
                                    }
                                    className={[
                                        "eventGallery__lightboxImage",

                                        imageLoading
                                            ? "eventGallery__lightboxImage--loading"
                                            : "",
                                    ]
                                        .filter(
                                            Boolean,
                                        )
                                        .join(
                                            " ",
                                        )}
                                    src={
                                        getCloudinaryImageUrl(
                                            selectedImage.secure_url,
                                            2200,
                                        )
                                    }
                                    alt={
                                        selectedImage
                                            .alt_esp
                                            ?.trim() ||
                                        `${eventTitle} · Fotografía ${selectedIndex + 1}`
                                    }
                                    onLoad={() =>
                                        setImageLoading(
                                            false,
                                        )
                                    }
                                    onError={() =>
                                        setImageLoading(
                                            false,
                                        )
                                    }
                                />

                            </div>


                            <div className="eventGallery__lightboxFooter">

                                <span>
                                    {
                                        selectedIndex +
                                        1
                                    }
                                    {" "}
                                    /
                                    {" "}
                                    {
                                        images.length
                                    }
                                </span>

                            </div>

                        </div>


                        {/* Next */}

                        {images.length >
                            1 && (
                                <button
                                    type="button"
                                    className={[
                                        "eventGallery__lightboxNav",
                                        "eventGallery__lightboxNav--next",
                                    ].join(
                                        " ",
                                    )}
                                    onClick={
                                        showNext
                                    }
                                    aria-label="Fotografía siguiente"
                                >
                                    <ChevronRight
                                        size={30}
                                        aria-hidden="true"
                                    />
                                </button>
                            )}

                    </div>
                )}

        </section>
    );
}
