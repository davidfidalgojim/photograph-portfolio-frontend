import {
    ArrowLeft,
    CalendarPlus,
    CheckCircle2,
    CircleAlert,
    ImagePlus,
    LoaderCircle,
    Save,
    Star,
    X,
} from "lucide-react";

import {
    type ChangeEvent,
    type FormEvent,
    useState,
} from "react";

import {
    Input,
} from "../../../components/Input/Input.tsx";

import {
    AdminButton,
} from "../../../components/Button/AdminButton.tsx";

import {
    DateSelector,
} from "../../../components/DateSelector/DateSelector.tsx";

import type {
    IEventImage,
} from "../../../services/event-image/IEventImage.interfaces.ts";

import type {
    EventFrontPageSelection,
} from "../../../services/event/IEventFrontPage.interfaces.ts";

import "./event-form.css";


/*
 * =========================================================
 * Form values
 * =========================================================
 */

export interface EventFormValues {
    title_esp: string;

    title_eng: string;

    description_esp: string;

    description_eng: string;

    event_date: string;

    location: string;

    is_selected: boolean;
}


/*
 * =========================================================
 * Internal front page state
 * =========================================================
 */

type FrontPageDraft =
    | {
    type:
        "existing";

    imageId:
        number;
}
    | {
    type:
        "new";

    fileKey:
        string;
}
    | null;


/*
 * =========================================================
 * Props
 * =========================================================
 */

interface EventFormProps {
    mode:
        | "create"
        | "edit";

    initialValues?:
        EventFormValues;

    existingImages?:
        IEventImage[];

    existingImagesLoading?:
        boolean;

    existingImagesError?:
        boolean;

    /*
     * event.front_page?.id
     *
     * Solo tiene sentido en edición.
     */

    initialFrontPageId?:
        number |
        null;

    loading?:
        boolean;

    serverError?:
        string |
        null;

    onSubmit: (
        values:
        EventFormValues,

        images:
        File[],

        frontPage:
        EventFrontPageSelection,
    ) =>
        void |
        Promise<void>;

    onCancel:
        () => void;
}


/*
 * =========================================================
 * Errors
 * =========================================================
 */

interface EventFormErrors {
    title_esp?:
        string;

    title_eng?:
        string;

    description_esp?:
        string;

    description_eng?:
        string;

    event_date?:
        string;

    location?:
        string;
}


/*
 * =========================================================
 * Defaults
 * =========================================================
 */

const EMPTY_VALUES:
    EventFormValues = {
    title_esp:
        "",

    title_eng:
        "",

    description_esp:
        "",

    description_eng:
        "",

    event_date:
        "",

    location:
        "",

    is_selected:
        true,
};


const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
];


const MAX_IMAGE_SIZE =
    20 *
    1024 *
    1024;


/*
 * =========================================================
 * File helpers
 * =========================================================
 */

function formatFileSize(
    bytes: number,
): string {
    if (
        bytes <
        1024 *
        1024
    ) {
        return `${Math.round(
            bytes /
            1024,
        )} KB`;
    }


    return `${(
        bytes /
        (
            1024 *
            1024
        )
    ).toFixed(
        1,
    )} MB`;
}


function getFileKey(
    file: File,
): string {
    return [
        file.name,
        file.size,
        file.lastModified,
    ].join(
        "-",
    );
}


/*
 * =========================================================
 * Cloudinary preview
 * =========================================================
 */

function getCloudinaryPreviewUrl(
    secureUrl: string,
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
        `${marker}f_auto,q_auto,c_fill,w_500,h_350/`,
    );
}


/*
 * =========================================================
 * Component
 * =========================================================
 */

export function EventForm({
                              mode,

                              initialValues =
                              EMPTY_VALUES,

                              existingImages =
                              [],

                              existingImagesLoading =
                              false,

                              existingImagesError =
                              false,

                              initialFrontPageId =
                              null,

                              loading =
                              false,

                              serverError,

                              onSubmit,

                              onCancel,
                          }: EventFormProps) {
    /*
     * =====================================================
     * Form values
     * =====================================================
     */

    const [
        values,
        setValues,
    ] =
        useState<EventFormValues>(
            initialValues,
        );


    const [
        errors,
        setErrors,
    ] =
        useState<EventFormErrors>(
            {},
        );


    /*
     * =====================================================
     * New images
     * =====================================================
     */

    const [
        selectedImages,
        setSelectedImages,
    ] =
        useState<File[]>(
            [],
        );


    const [
        imagesError,
        setImagesError,
    ] =
        useState<string | null>(
            null,
        );


    /*
     * =====================================================
     * Front page
     * =====================================================
     */

    const [
        frontPage,
        setFrontPage,
    ] =
        useState<FrontPageDraft>(
            initialFrontPageId !==
            null
                ? {
                    type:
                        "existing",

                    imageId:
                    initialFrontPageId,
                }
                : null,
        );


    /*
     * =====================================================
     * Fields
     * =====================================================
     */

    const handleChange = (
        field:
        keyof Omit<
            EventFormValues,
            "is_selected"
        >,

        value:
        string,
    ) => {
        setValues(
            (
                current,
            ) => ({
                ...current,

                [field]:
                value,
            }),
        );


        setErrors(
            (
                current,
            ) => ({
                ...current,

                [field]:
                undefined,
            }),
        );
    };


    /*
     * =====================================================
     * Selected work
     * =====================================================
     */

    const toggleSelected =
        () => {
            setValues(
                (
                    current,
                ) => ({
                    ...current,

                    is_selected:
                        !current.is_selected,
                }),
            );
        };


    /*
     * =====================================================
     * Images
     * =====================================================
     */

    const handleImagesChange = (
        event:
        ChangeEvent<HTMLInputElement>,
    ) => {
        const files =
            Array.from(
                event.target.files ??
                [],
            );


        event.target.value =
            "";


        if (
            files.length ===
            0
        ) {
            return;
        }


        const invalidType =
            files.find(
                (
                    file,
                ) =>
                    !ALLOWED_IMAGE_TYPES.includes(
                        file.type,
                    ),
            );


        if (
            invalidType
        ) {
            setImagesError(
                `El archivo "${invalidType.name}" no tiene un formato permitido.`,
            );

            return;
        }


        const tooLarge =
            files.find(
                (
                    file,
                ) =>
                    file.size >
                    MAX_IMAGE_SIZE,
            );


        if (
            tooLarge
        ) {
            setImagesError(
                `La fotografía "${tooLarge.name}" supera los 20 MB.`,
            );

            return;
        }


        setImagesError(
            null,
        );


        setSelectedImages(
            (
                current,
            ) => {
                const existingKeys =
                    new Set(
                        current.map(
                            getFileKey,
                        ),
                    );


                const newFiles =
                    files.filter(
                        (
                            file,
                        ) =>
                            !existingKeys.has(
                                getFileKey(
                                    file,
                                ),
                            ),
                    );


                return [
                    ...current,
                    ...newFiles,
                ];
            },
        );
    };


    /*
     * =====================================================
     * Remove new image
     * =====================================================
     */

    const handleRemoveImage = (
        fileToRemove:
        File,
    ) => {
        const key =
            getFileKey(
                fileToRemove,
            );


        setSelectedImages(
            (
                current,
            ) =>
                current.filter(
                    (
                        file,
                    ) =>
                        getFileKey(
                            file,
                        ) !==
                        key,
                ),
        );


        /*
         * Si era la portada,
         * quitamos la selección.
         */

        setFrontPage(
            (
                current,
            ) => {
                if (
                    current?.type ===
                    "new" &&
                    current.fileKey ===
                    key
                ) {
                    return null;
                }


                return current;
            },
        );
    };


    /*
     * =====================================================
     * Clear new images
     * =====================================================
     */

    const handleClearImages =
        () => {
            setSelectedImages(
                [],
            );


            setImagesError(
                null,
            );


            setFrontPage(
                (
                    current,
                ) =>
                    current?.type ===
                    "new"
                        ? null
                        : current,
            );
        };


    /*
     * =====================================================
     * Select existing cover
     * =====================================================
     */

    const handleExistingFrontPage = (
        imageId:
        number,
    ) => {
        setFrontPage({
            type:
                "existing",

            imageId,
        });


        setImagesError(
            null,
        );
    };


    /*
     * =====================================================
     * Select new cover
     * =====================================================
     */

    const handleNewFrontPage = (
        file:
        File,
    ) => {
        setFrontPage({
            type:
                "new",

            fileKey:
                getFileKey(
                    file,
                ),
        });


        setImagesError(
            null,
        );
    };


    /*
     * =====================================================
     * Validation
     * =====================================================
     */

    const validate =
        () => {
            const nextErrors:
                EventFormErrors = {};


            if (
                !values.title_esp.trim()
            ) {
                nextErrors.title_esp =
                    "El título en español es obligatorio.";
            }


            if (
                !values.title_eng.trim()
            ) {
                nextErrors.title_eng =
                    "El título en inglés es obligatorio.";
            }


            if (
                !values.description_esp.trim()
            ) {
                nextErrors.description_esp =
                    "La descripción en español es obligatoria.";
            }


            if (
                !values.description_eng.trim()
            ) {
                nextErrors.description_eng =
                    "La descripción en inglés es obligatoria.";
            }


            if (
                !values.event_date
            ) {
                nextErrors.event_date =
                    "Debes seleccionar la fecha del evento.";
            }


            if (
                !values.location.trim()
            ) {
                nextErrors.location =
                    "La ubicación es obligatoria.";
            }


            setErrors(
                nextErrors,
            );


            /*
             * Un Selected Work necesita portada.
             */

            if (
                values.is_selected &&
                frontPage ===
                null
            ) {
                setImagesError(
                    "Para mostrar este evento en Selected Work debes elegir una fotografía de portada.",
                );


                return false;
            }


            return (
                Object.keys(
                    nextErrors,
                ).length ===
                0
            );
        };


    /*
     * =====================================================
     * Submit
     * =====================================================
     */

    const handleSubmit = async (
        event:
        FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();


        if (
            !validate() ||
            loading
        ) {
            return;
        }


        /*
         * Convertimos el estado interno
         * de la portada en algo que pueda
         * utilizar el padre.
         */

        let frontPageSelection:
            EventFrontPageSelection =
            null;


        if (
            frontPage?.type ===
            "existing"
        ) {
            frontPageSelection = {
                type:
                    "existing",

                imageId:
                frontPage.imageId,
            };
        }


        if (
            frontPage?.type ===
            "new"
        ) {
            const fileIndex =
                selectedImages.findIndex(
                    (
                        file,
                    ) =>
                        getFileKey(
                            file,
                        ) ===
                        frontPage.fileKey,
                );


            if (
                fileIndex ===
                -1
            ) {
                setImagesError(
                    "No se ha podido identificar la fotografía de portada.",
                );

                return;
            }


            frontPageSelection = {
                type:
                    "new",

                fileIndex,
            };
        }


        await onSubmit(
            {
                title_esp:
                    values.title_esp.trim(),

                title_eng:
                    values.title_eng.trim(),

                description_esp:
                    values.description_esp.trim(),

                description_eng:
                    values.description_eng.trim(),

                event_date:
                values.event_date,

                location:
                    values.location.trim(),

                is_selected:
                values.is_selected,
            },

            selectedImages,

            frontPageSelection,
        );
    };


    const isEdit =
        mode ===
        "edit";


    const hasSelectedImages =
        selectedImages.length >
        0;


    /*
     * =====================================================
     * Render
     * =====================================================
     */

    return (
        <form
            className="eventForm"
            onSubmit={
                handleSubmit
            }
            noValidate
        >
            <div className="eventForm__fields">

                {/* =================================================
                    Información principal
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Información principal
                        </h2>


                        <p>
                            Define los títulos con los que
                            se mostrará el evento en ambos
                            idiomas.
                        </p>

                    </div>


                    <div className="eventForm__twoColumns">

                        <Input
                            id="title_esp"
                            name="title_esp"
                            label="Título en español"
                            placeholder="Ej. Boda de María y Carlos"
                            value={
                                values.title_esp
                            }
                            onChange={
                                (
                                    event,
                                ) =>
                                    handleChange(
                                        "title_esp",
                                        event.target.value,
                                    )
                            }
                            error={
                                errors.title_esp
                            }
                            disabled={
                                loading
                            }
                            autoComplete="off"
                            maxLength={255}
                        />


                        <Input
                            id="title_eng"
                            name="title_eng"
                            label="Título en inglés"
                            placeholder="Ej. Maria & Carlos Wedding"
                            value={
                                values.title_eng
                            }
                            onChange={
                                (
                                    event,
                                ) =>
                                    handleChange(
                                        "title_eng",
                                        event.target.value,
                                    )
                            }
                            error={
                                errors.title_eng
                            }
                            disabled={
                                loading
                            }
                            autoComplete="off"
                            maxLength={255}
                        />

                    </div>

                </section>


                {/* =================================================
                    Descripción
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Descripción
                        </h2>


                        <p>
                            Añade una descripción del
                            reportaje en español e inglés.
                        </p>

                    </div>


                    <div className="eventForm__twoColumns">

                        <div className="eventForm__textareaField">

                            <label htmlFor="description_esp">
                                Descripción en español
                            </label>


                            <textarea
                                id="description_esp"
                                name="description_esp"
                                placeholder="Describe el evento..."
                                value={
                                    values.description_esp
                                }
                                disabled={
                                    loading
                                }
                                aria-invalid={
                                    errors.description_esp
                                        ? "true"
                                        : undefined
                                }
                                onChange={
                                    (
                                        event,
                                    ) =>
                                        handleChange(
                                            "description_esp",
                                            event.target.value,
                                        )
                                }
                            />


                            {errors.description_esp && (
                                <span
                                    className="eventForm__fieldError"
                                    role="alert"
                                >
                                    {
                                        errors.description_esp
                                    }
                                </span>
                            )}

                        </div>


                        <div className="eventForm__textareaField">

                            <label htmlFor="description_eng">
                                Descripción en inglés
                            </label>


                            <textarea
                                id="description_eng"
                                name="description_eng"
                                placeholder="Describe the event..."
                                value={
                                    values.description_eng
                                }
                                disabled={
                                    loading
                                }
                                aria-invalid={
                                    errors.description_eng
                                        ? "true"
                                        : undefined
                                }
                                onChange={
                                    (
                                        event,
                                    ) =>
                                        handleChange(
                                            "description_eng",
                                            event.target.value,
                                        )
                                }
                            />


                            {errors.description_eng && (
                                <span
                                    className="eventForm__fieldError"
                                    role="alert"
                                >
                                    {
                                        errors.description_eng
                                    }
                                </span>
                            )}

                        </div>

                    </div>

                </section>


                {/* =================================================
                    Fecha y ubicación
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Fecha y ubicación
                        </h2>


                        <p>
                            Indica cuándo y dónde se realizó
                            el reportaje fotográfico.
                        </p>

                    </div>


                    <div className="eventForm__twoColumns">

                        <DateSelector
                            id="event_date"
                            name="event_date"
                            label="Fecha del evento"
                            value={
                                values.event_date
                            }
                            onChange={
                                (
                                    value,
                                ) =>
                                    handleChange(
                                        "event_date",
                                        value,
                                    )
                            }
                            error={
                                errors.event_date
                            }
                            disabled={
                                loading
                            }
                            required
                        />


                        <Input
                            id="location"
                            name="location"
                            label="Ubicación"
                            placeholder="Ej. Madrid, España"
                            value={
                                values.location
                            }
                            onChange={
                                (
                                    event,
                                ) =>
                                    handleChange(
                                        "location",
                                        event.target.value,
                                    )
                            }
                            error={
                                errors.location
                            }
                            disabled={
                                loading
                            }
                            autoComplete="off"
                            maxLength={255}
                        />

                    </div>

                </section>


                {/* =================================================
                    Selected Work
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Portfolio
                        </h2>


                        <p>
                            Decide si este evento debe
                            aparecer en la selección de
                            trabajos de la landing.
                        </p>

                    </div>


                    <div className="eventForm__selectedWork">

                        <div className="eventForm__selectedWorkInfo">

                            <strong>
                                Mostrar en Selected Work
                            </strong>


                            <span>
                                {values.is_selected
                                    ? "Este evento aparecerá en la landing siempre que tenga una portada."
                                    : "Este evento no aparecerá en la sección Selected Work."}
                            </span>

                        </div>


                        <button
                            type="button"
                            role="switch"
                            aria-checked={
                                values.is_selected
                            }
                            aria-label="Mostrar evento en Selected Work"
                            className={[
                                "eventForm__switch",

                                values.is_selected
                                    ? "eventForm__switch--checked"
                                    : "",
                            ]
                                .filter(
                                    Boolean,
                                )
                                .join(
                                    " ",
                                )}
                            disabled={
                                loading
                            }
                            onClick={
                                toggleSelected
                            }
                        >
                            <span className="eventForm__switchThumb" />
                        </button>

                    </div>

                </section>


                {/* =================================================
                    Fotografías
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Fotografías
                        </h2>


                        <p>
                            {isEdit
                                ? "Consulta las fotografías actuales, elige la portada y añade nuevas imágenes al reportaje."
                                : "Selecciona las fotografías del reportaje y marca una de ellas como portada."}
                        </p>

                    </div>


                    {/* =============================================
                        Existing images
                    ============================================= */}

                    {isEdit && (
                        <div className="eventForm__currentImages">

                            <div className="eventForm__currentImagesHeader">

                                <div>

                                    <strong>
                                        Fotografías actuales
                                    </strong>


                                    <span>
                                        Selecciona una fotografía
                                        para utilizarla como portada.
                                    </span>

                                </div>


                                {!existingImagesLoading &&
                                    !existingImagesError &&
                                    existingImages.length >
                                    0 && (
                                        <span className="eventForm__currentImagesCount">
                                            {existingImages.length}
                                            {" "}
                                            {existingImages.length ===
                                            1
                                                ? "foto"
                                                : "fotos"}
                                        </span>
                                    )}

                            </div>


                            {existingImagesLoading && (
                                <div className="eventForm__currentImagesState">

                                    <LoaderCircle
                                        size={18}
                                        className="eventForm__imageSpinner"
                                        aria-hidden="true"
                                    />

                                    <span>
                                        Cargando fotografías...
                                    </span>

                                </div>
                            )}


                            {!existingImagesLoading &&
                                existingImagesError && (
                                    <div
                                        className={[
                                            "eventForm__currentImagesState",
                                            "eventForm__currentImagesState--error",
                                        ].join(
                                            " ",
                                        )}
                                    >

                                        <CircleAlert
                                            size={18}
                                            aria-hidden="true"
                                        />


                                        <span>
                                            No se han podido cargar
                                            las fotografías actuales.
                                        </span>

                                    </div>
                                )}


                            {!existingImagesLoading &&
                                !existingImagesError &&
                                existingImages.length ===
                                0 && (
                                    <div className="eventForm__currentImagesState">

                                        <ImagePlus
                                            size={18}
                                            aria-hidden="true"
                                        />


                                        <span>
                                            Este evento todavía no tiene
                                            fotografías.
                                        </span>

                                    </div>
                                )}


                            {!existingImagesLoading &&
                                !existingImagesError &&
                                existingImages.length >
                                0 && (
                                    <div className="eventForm__currentImagesGrid">

                                        {existingImages.map(
                                            (
                                                image,
                                                index,
                                            ) => {
                                                const isCover =
                                                    frontPage?.type ===
                                                    "existing" &&
                                                    frontPage.imageId ===
                                                    image.id;


                                                return (
                                                    <div
                                                        key={
                                                            image.id
                                                        }
                                                        className={[
                                                            "eventForm__currentImage",

                                                            isCover
                                                                ? "eventForm__currentImage--cover"
                                                                : "",
                                                        ]
                                                            .filter(
                                                                Boolean,
                                                            )
                                                            .join(
                                                                " ",
                                                            )}
                                                    >

                                                        <img
                                                            src={
                                                                getCloudinaryPreviewUrl(
                                                                    image.secure_url,
                                                                )
                                                            }
                                                            alt={
                                                                image.alt_esp?.trim() ||
                                                                `Fotografía ${index + 1}`
                                                            }
                                                            loading="lazy"
                                                            decoding="async"
                                                        />


                                                        <span className="eventForm__currentImageNumber">
                                                            {index + 1}
                                                        </span>


                                                        {isCover && (
                                                            <span className="eventForm__coverBadge">

                                                                <Star
                                                                    size={13}
                                                                    fill="currentColor"
                                                                    aria-hidden="true"
                                                                />

                                                                Portada

                                                            </span>
                                                        )}


                                                        <button
                                                            type="button"
                                                            className={[
                                                                "eventForm__coverButton",

                                                                isCover
                                                                    ? "eventForm__coverButton--active"
                                                                    : "",
                                                            ]
                                                                .filter(
                                                                    Boolean,
                                                                )
                                                                .join(
                                                                    " ",
                                                                )}
                                                            disabled={
                                                                loading
                                                            }
                                                            onClick={() =>
                                                                handleExistingFrontPage(
                                                                    image.id,
                                                                )
                                                            }
                                                        >

                                                            <Star
                                                                size={15}
                                                                fill={
                                                                    isCover
                                                                        ? "currentColor"
                                                                        : "none"
                                                                }
                                                                aria-hidden="true"
                                                            />


                                                            {isCover
                                                                ? "Portada"
                                                                : "Usar de portada"}

                                                        </button>

                                                    </div>
                                                );
                                            },
                                        )}

                                    </div>
                                )}

                        </div>
                    )}


                    {/* =============================================
                        New images
                    ============================================= */}

                    <div className="eventForm__images">

                        {isEdit && (
                            <div className="eventForm__currentImagesHeader">

                                <div>

                                    <strong>
                                        Añadir fotografías
                                    </strong>


                                    <span>
                                        Las nuevas imágenes se añadirán
                                        a las que ya existen.
                                    </span>

                                </div>

                            </div>
                        )}


                        <label
                            className={[
                                "eventForm__imageSelector",

                                loading
                                    ? "eventForm__imageSelector--disabled"
                                    : "",
                            ]
                                .filter(
                                    Boolean,
                                )
                                .join(
                                    " ",
                                )}
                        >

                            <span className="eventForm__imageSelectorIcon">

                                <ImagePlus
                                    size={26}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />

                            </span>


                            <span className="eventForm__imageSelectorContent">

                                <strong>
                                    {isEdit
                                        ? "Seleccionar nuevas fotografías"
                                        : "Seleccionar fotografías"}
                                </strong>


                                <span>
                                    JPG, PNG o WEBP.
                                    Máximo 20 MB por imagen.
                                </span>

                            </span>


                            <span className="eventForm__imageSelectorButton">
                                Examinar
                            </span>


                            <input
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                multiple
                                disabled={
                                    loading
                                }
                                onChange={
                                    handleImagesChange
                                }
                            />

                        </label>


                        {imagesError && (
                            <span
                                className="eventForm__fieldError"
                                role="alert"
                            >
                                {imagesError}
                            </span>
                        )}


                        {hasSelectedImages && (
                            <div className="eventForm__selectedImages">

                                <div className="eventForm__selectedImagesHeader">

                                    <div>

                                        <strong>
                                            {selectedImages.length}
                                            {" "}
                                            {selectedImages.length ===
                                            1
                                                ? "fotografía seleccionada"
                                                : "fotografías seleccionadas"}
                                        </strong>


                                        <span>
                                            Marca una como portada
                                            antes de guardar.
                                        </span>

                                    </div>


                                    <button
                                        type="button"
                                        className="eventForm__clearImages"
                                        disabled={
                                            loading
                                        }
                                        onClick={
                                            handleClearImages
                                        }
                                    >
                                        Quitar todas
                                    </button>

                                </div>


                                <div className="eventForm__imageList">

                                    {selectedImages.map(
                                        (
                                            file,
                                        ) => {
                                            const fileKey =
                                                getFileKey(
                                                    file,
                                                );


                                            const isCover =
                                                frontPage?.type ===
                                                "new" &&
                                                frontPage.fileKey ===
                                                fileKey;


                                            return (
                                                <div
                                                    key={
                                                        fileKey
                                                    }
                                                    className={[
                                                        "eventForm__imageItem",

                                                        isCover
                                                            ? "eventForm__imageItem--cover"
                                                            : "",
                                                    ]
                                                        .filter(
                                                            Boolean,
                                                        )
                                                        .join(
                                                            " ",
                                                        )}
                                                >

                                                    <div className="eventForm__imageStatus">

                                                        {isCover
                                                            ? (
                                                                <Star
                                                                    size={20}
                                                                    fill="currentColor"
                                                                    aria-hidden="true"
                                                                />
                                                            )
                                                            : (
                                                                <CheckCircle2
                                                                    size={20}
                                                                    strokeWidth={2}
                                                                    aria-hidden="true"
                                                                />
                                                            )}

                                                    </div>


                                                    <div className="eventForm__imageInfo">

                                                        <strong>
                                                            {file.name}
                                                        </strong>


                                                        <span>
                                                            {formatFileSize(
                                                                file.size,
                                                            )}

                                                            {" · "}

                                                            {isCover
                                                                ? "Portada"
                                                                : "Lista para subir"}
                                                        </span>

                                                    </div>


                                                    <button
                                                        type="button"
                                                        className={[
                                                            "eventForm__newCoverButton",

                                                            isCover
                                                                ? "eventForm__newCoverButton--active"
                                                                : "",
                                                        ]
                                                            .filter(
                                                                Boolean,
                                                            )
                                                            .join(
                                                                " ",
                                                            )}
                                                        disabled={
                                                            loading
                                                        }
                                                        onClick={() =>
                                                            handleNewFrontPage(
                                                                file,
                                                            )
                                                        }
                                                    >

                                                        <Star
                                                            size={15}
                                                            fill={
                                                                isCover
                                                                    ? "currentColor"
                                                                    : "none"
                                                            }
                                                            aria-hidden="true"
                                                        />


                                                        <span>
                                                            {isCover
                                                                ? "Portada"
                                                                : "Hacer portada"}
                                                        </span>

                                                    </button>


                                                    <button
                                                        type="button"
                                                        className="eventForm__removeImage"
                                                        aria-label={
                                                            `Quitar ${file.name}`
                                                        }
                                                        title="Quitar fotografía"
                                                        disabled={
                                                            loading
                                                        }
                                                        onClick={() =>
                                                            handleRemoveImage(
                                                                file,
                                                            )
                                                        }
                                                    >
                                                        <X
                                                            size={18}
                                                            aria-hidden="true"
                                                        />
                                                    </button>

                                                </div>
                                            );
                                        },
                                    )}

                                </div>


                                <div className="eventForm__imagesNotice">

                                    <CheckCircle2
                                        size={16}
                                        strokeWidth={2}
                                        aria-hidden="true"
                                    />


                                    <span>
                                        Las fotografías están
                                        seleccionadas, pero todavía
                                        no se han subido a Cloudinary.
                                    </span>

                                </div>

                            </div>
                        )}

                    </div>

                </section>

            </div>


            {/* =================================================
                Server error
            ================================================= */}

            {serverError && (
                <div
                    className="eventForm__error"
                    role="alert"
                >

                    <strong>
                        No se ha podido guardar el evento
                    </strong>


                    <span>
                        {serverError}
                    </span>

                </div>
            )}


            {/* =================================================
                Actions
            ================================================= */}

            <div className="eventForm__actions">

                <AdminButton
                    type="button"
                    variant="secondary"
                    icon={
                        ArrowLeft
                    }
                    onClick={
                        onCancel
                    }
                    disabled={
                        loading
                    }
                >
                    Cancelar
                </AdminButton>


                <AdminButton
                    type="submit"
                    variant="primary"
                    icon={
                        isEdit
                            ? Save
                            : CalendarPlus
                    }
                    loading={
                        loading
                    }
                >
                    {isEdit
                        ? hasSelectedImages
                            ? "Guardar y subir fotografías"
                            : "Guardar cambios"
                        : hasSelectedImages
                            ? "Crear evento y subir fotografías"
                            : "Crear evento"}
                </AdminButton>

            </div>

        </form>
    );
}