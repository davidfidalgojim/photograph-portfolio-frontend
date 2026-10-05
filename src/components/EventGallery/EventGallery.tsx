import {
    ChevronLeft,
    ChevronRight,
    Images,
    LoaderCircle,
    X,
} from "lucide-react";

import {
    useEffect,
    useRef,
    useState,
} from "react";

import "./event-gallery.css";

import type {
    IEventImage,
} from "../../services/event-image/IEventImage.interfaces.ts";


interface EventGalleryProps {
    images: IEventImage[];

    eventTitle: string;
}


/*
 * =========================================================
 * Cloudinary
 * =========================================================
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


/*
 * =========================================================
 * Component
 * =========================================================
 */

export function EventGallery({
                                 images,
                                 eventTitle,
                             }: EventGalleryProps) {
    const [
        selectedIndex,
        setSelectedIndex,
    ] =
        useState<number | null>(
            null,
        );

    const [
        imageLoading,
        setImageLoading,
    ] =
        useState(
            false,
        );


    const loadingTimeoutRef =
        useRef<number | null>(
            null,
        );


    const hasImages =
        images.length >
        0;


    const isLightboxOpen =
        selectedIndex !==
        null;


    const selectedImage =
        selectedIndex !== null
            ? images[
                selectedIndex
                ]
            : null;


    /*
     * =========================================================
     * Loading helpers
     * =========================================================
     */

    function clearLoadingTimeout() {
        if (
            loadingTimeoutRef.current ===
            null
        ) {
            return;
        }

        window.clearTimeout(
            loadingTimeoutRef.current,
        );

        loadingTimeoutRef.current =
            null;
    }


    function startImageLoading() {
        clearLoadingTimeout();

        setImageLoading(
            true,
        );
    }


    function finishImageLoading() {
        clearLoadingTimeout();

        /*
         * Dejamos unos milisegundos para que
         * el cambio visual sea perceptible.
         *
         * Si prefieres que desaparezca inmediatamente,
         * cambia 150 por 0.
         */

        loadingTimeoutRef.current =
            window.setTimeout(
                () => {
                    setImageLoading(
                        false,
                    );

                    loadingTimeoutRef.current =
                        null;
                },
                150,
            );
    }


    /*
     * =========================================================
     * Open / Close
     * =========================================================
     */

    function openLightbox(
        index: number,
    ) {
        startImageLoading();

        setSelectedIndex(
            index,
        );
    }


    function closeLightbox() {
        clearLoadingTimeout();

        setImageLoading(
            false,
        );

        setSelectedIndex(
            null,
        );
    }


    /*
     * =========================================================
     * Navigation
     * =========================================================
     */

    function showPrevious() {
        if (
            images.length <=
            1
        ) {
            return;
        }

        startImageLoading();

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
    }


    function showNext() {
        if (
            images.length <=
            1
        ) {
            return;
        }

        startImageLoading();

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


    /*
     * =========================================================
     * Bloquear scroll mientras el lightbox está abierto
     * =========================================================
     */

    useEffect(
        () => {
            if (
                !isLightboxOpen
            ) {
                return;
            }

            const body =
                document.body;

            const previousOverflow =
                body.style.overflow;

            const previousPaddingRight =
                body.style.paddingRight;

            const scrollbarWidth =
                window.innerWidth -
                document.documentElement
                    .clientWidth;

            body.style.overflow =
                "hidden";

            if (
                scrollbarWidth >
                0
            ) {
                body.style.paddingRight =
                    `${scrollbarWidth}px`;
            }

            return () => {
                body.style.overflow =
                    previousOverflow;

                body.style.paddingRight =
                    previousPaddingRight;
            };
        },
        [
            isLightboxOpen,
        ],
    );


    /*
     * =========================================================
     * Keyboard
     * =========================================================
     */

    useEffect(
        () => {
            if (
                !isLightboxOpen
            ) {
                return;
            }

            function handleKeyDown(
                event: KeyboardEvent,
            ) {
                if (
                    event.key ===
                    "Escape"
                ) {
                    clearLoadingTimeout();

                    setImageLoading(
                        false,
                    );

                    setSelectedIndex(
                        null,
                    );

                    return;
                }


                if (
                    event.key ===
                    "ArrowLeft"
                ) {
                    event.preventDefault();

                    if (
                        images.length <=
                        1
                    ) {
                        return;
                    }

                    clearLoadingTimeout();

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
                    event.preventDefault();

                    if (
                        images.length <=
                        1
                    ) {
                        return;
                    }

                    clearLoadingTimeout();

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
            }


            window.addEventListener(
                "keydown",
                handleKeyDown,
            );


            return () => {
                window.removeEventListener(
                    "keydown",
                    handleKeyDown,
                );
            };
        },
        [
            images.length,
            isLightboxOpen,
        ],
    );


    /*
     * =========================================================
     * Cleanup
     * =========================================================
     */

    useEffect(
        () => {
            return () => {
                if (
                    loadingTimeoutRef.current !==
                    null
                ) {
                    window.clearTimeout(
                        loadingTimeoutRef.current,
                    );
                }
            };
        },
        [],
    );


    /*
     * =========================================================
     * Empty
     * =========================================================
     */

    if (
        !hasImages
    ) {
        return null;
    }


    /*
     * =========================================================
     * Render
     * =========================================================
     */

    return (
        <section className="eventGallery">

            {/* =================================================
                Header
            ================================================= */}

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

                    {images.length ===
                    1
                        ? "fotografía"
                        : "fotografías"}

                </span>

            </div>


            {/* =================================================
                Gallery
            ================================================= */}

            <div className="eventGallery__grid">

                {images.map(
                    (
                        image,
                        index,
                    ) => {
                        const alt =
                            image.alt_esp
                                ?.trim() ||
                            `${eventTitle} · Fotografía ${index + 1}`;

                        return (
                            <button
                                key={
                                    image.id
                                }
                                type="button"
                                className="eventGallery__item"
                                onClick={() =>
                                    openLightbox(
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


            {/* =================================================
                Lightbox
            ================================================= */}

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


                        {/* Content */}

                        <div className="eventGallery__lightboxContent">

                            <div className="eventGallery__lightboxImageArea">

                                {imageLoading && (
                                    <div
                                        className="eventGallery__lightboxLoading"
                                        role="status"
                                        aria-live="polite"
                                        aria-label="Cargando fotografía"
                                    >

                                        <LoaderCircle
                                            size={44}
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
                                    onLoad={
                                        finishImageLoading
                                    }
                                    onError={
                                        finishImageLoading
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