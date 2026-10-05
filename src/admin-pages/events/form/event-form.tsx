import {
    ArrowLeft,
    Bike,
    Building2,
    CalendarPlus,
    Camera,
    Car,
    Check,
    ChevronDown,
    CheckCircle2,
    CircleAlert,
    Flag,
    ImagePlus,
    LoaderCircle,
    Mountain,
    Music,
    Plane,
    Save,
    Star,
    Tag,
    TreePine,
    Trophy,
    UserRound,
    Waves,
    Wrench,
    X,
    type LucideIcon,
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

import "./event-form.css";
import type {EventFrontPageSelection} from "../../../services/events/IEventFrontPage.interfaces.ts";
import type {IEventImage} from "../../../services/event-image/event-images.service.ts";
import {usePortfolioCategories} from "../../../hooks/usePortfolioCategories.ts";
import {useEquipment} from "../../../hooks/equipment/useEquipment.ts";

export interface EventFormValues {
    title_esp: string;

    title_eng: string;

    description_esp: string;

    description_eng: string;

    event_date: string;

    location: string;

    is_selected: boolean;

    /*
     * IDs de categorías que se enviarán al backend.
     */
    category_ids: number[];

    /*
     * IDs de equipamientos que se enviarán al backend.
     */
    equipment_ids: number[];
}


/*
 * =========================================================
 * Category icons
 * =========================================================
 */

const CATEGORY_ICONS:
    Record<string, LucideIcon> = {
    mountain: Mountain,

    car: Car,

    bike: Bike,

    trophy: Trophy,

    music: Music,

    camera: Camera,

    userround: UserRound,

    treepine: TreePine,

    waves: Waves,

    plane: Plane,

    building2: Building2,

    flag: Flag,

    tag: Tag,
};


function getCategoryIcon(
    iconName: string,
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


/*
 * =========================================================
 * Equipment helpers
 * =========================================================
 */

function getEquipmentDisplayName(
    item: unknown,
): string {
    const equipmentItem =
        item as {
            id?: number;
            name?: string;
            name_esp?: string;
            name_eng?: string;
            title?: string;
            title_esp?: string;
            title_eng?: string;
        };

    const spanishName =
        equipmentItem.name_esp?.trim() ||
        equipmentItem.title_esp?.trim() ||
        "";

    const englishName =
        equipmentItem.name_eng?.trim() ||
        equipmentItem.title_eng?.trim() ||
        "";

    if (
        spanishName &&
        englishName &&
        spanishName !== englishName
    ) {
        return `${spanishName} — ${englishName}`;
    }

    return (
        spanishName ||
        englishName ||
        equipmentItem.name?.trim() ||
        equipmentItem.title?.trim() ||
        (equipmentItem.id !== undefined
            ? `Equipo #${equipmentItem.id}`
            : "Equipo sin nombre")
    );
}


/*
 * =========================================================
 * Internal front page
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

    category_ids:
        [],

    equipment_ids:
        [],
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

    const {
        categories,

        loading:
            categoriesLoading,

        error:
            categoriesError,
    } =
        usePortfolioCategories();


    const {
        equipment,

        loading:
            equipmentLoading,

        error:
            equipmentError,

        reloadEquipment,
    } =
        useEquipment();


    /*
     * =====================================================
     * Form values
     * =====================================================
     */

    const [
        values,
        setValues,
    ] =
        useState<EventFormValues>({
            ...initialValues,

            category_ids:
                initialValues.category_ids ??
                [],

            equipment_ids:
                initialValues.equipment_ids ??
                [],
        });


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
        Exclude<
            keyof EventFormValues,
            "is_selected" |
            "category_ids" |
            "equipment_ids"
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
     * Categories
     * =====================================================
     */

    function toggleCategory(
        categoryId: number,
    ) {
        if (
            loading
        ) {
            return;
        }


        setValues(
            (
                current,
            ) => {
                const alreadySelected =
                    current.category_ids.includes(
                        categoryId,
                    );


                return {
                    ...current,

                    category_ids:
                        alreadySelected
                            ? current.category_ids.filter(
                                (
                                    id,
                                ) =>
                                    id !==
                                    categoryId,
                            )
                            : [
                                ...current.category_ids,
                                categoryId,
                            ],
                };
            },
        );
    }


    /*
     * =====================================================
     * Equipment
     * =====================================================
     */

    function addEquipment(
        equipmentId: number,
    ) {
        if (
            loading ||
            !Number.isFinite(
                equipmentId,
            )
        ) {
            return;
        }


        setValues(
            (
                current,
            ) => {
                if (
                    current.equipment_ids.includes(
                        equipmentId,
                    )
                ) {
                    return current;
                }


                return {
                    ...current,

                    equipment_ids: [
                        ...current.equipment_ids,
                        equipmentId,
                    ],
                };
            },
        );
    }


    function removeEquipment(
        equipmentId: number,
    ) {
        if (
            loading
        ) {
            return;
        }


        setValues(
            (
                current,
            ) => ({
                ...current,

                equipment_ids:
                    current.equipment_ids.filter(
                        (
                            id,
                        ) =>
                            id !==
                            equipmentId,
                    ),
            }),
        );
    }


    function clearEquipment() {
        if (
            loading
        ) {
            return;
        }


        setValues(
            (
                current,
            ) => ({
                ...current,
                equipment_ids: [],
            }),
        );
    }


    /*
     * =====================================================
     * Selected Work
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
     * Remove image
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
     * Clear images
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
     * Existing cover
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
     * New cover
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

                /*
                 * ESTO es lo que acabará
                 * llegando al backend.
                 */
                category_ids:
                values.category_ids,

                equipment_ids:
                values.equipment_ids,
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
                            placeholder="Ej. Rally de Madrid"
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
                            placeholder="Ej. Madrid Rally"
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


                    <div className="eventForm__markdownHelp">

                        <strong>
                            Formato disponible
                        </strong>

                        <div className="eventForm__markdownHelpGrid">

            <span>
                <code>**texto**</code>
                <span>Negrita</span>
            </span>

                            <span>
                <code>*texto*</code>
                <span>Cursiva</span>
            </span>

                            <span>
                <code>__texto__</code>
                <span>Subrayado</span>
            </span>

                            <span>
                <code>~~texto~~</code>
                <span>Tachado</span>
            </span>

                            <span>
                <code>==texto==</code>
                <span>Resaltado</span>
            </span>

                            <span>
                <code>{"`texto`"}</code>
                <span>Código</span>
            </span>

                        </div>

                        <p>
                            Deja una línea en blanco para crear
                            un nuevo párrafo.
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
                    Categorías
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Categorías
                        </h2>

                        <p>
                            Selecciona todas las categorías
                            relacionadas con esta sesión.
                            Después podrán utilizarse para
                            filtrar el portfolio público.
                        </p>

                    </div>


                    {categoriesLoading && (
                        <div className="eventForm__categoriesState">

                            <LoaderCircle
                                size={18}
                                className="eventForm__imageSpinner"
                                aria-hidden="true"
                            />

                            <span>
                                Cargando categorías...
                            </span>

                        </div>
                    )}


                    {!categoriesLoading &&
                        categoriesError && (
                            <div
                                className="eventForm__categoriesState eventForm__categoriesState--error"
                                role="alert"
                            >

                                <CircleAlert
                                    size={18}
                                    aria-hidden="true"
                                />

                                <span>
                                    No se han podido cargar
                                    las categorías.
                                </span>

                            </div>
                        )}


                    {!categoriesLoading &&
                        !categoriesError &&
                        categories.length ===
                        0 && (
                            <div className="eventForm__categoriesState">

                                <Tag
                                    size={18}
                                    aria-hidden="true"
                                />

                                <span>
                                    Todavía no hay categorías.
                                </span>

                            </div>
                        )}


                    {!categoriesLoading &&
                        !categoriesError &&
                        categories.length >
                        0 && (
                            <>
                                <div className="eventForm__categories">

                                    {categories.map(
                                        (
                                            category,
                                        ) => {
                                            const selected =
                                                values.category_ids.includes(
                                                    category.id,
                                                );


                                            const CategoryIcon =
                                                getCategoryIcon(
                                                    category.lucide_icon,
                                                );


                                            return (
                                                <button
                                                    key={
                                                        category.id
                                                    }
                                                    type="button"
                                                    className={[
                                                        "eventForm__category",

                                                        selected
                                                            ? "eventForm__category--selected"
                                                            : "",
                                                    ]
                                                        .filter(
                                                            Boolean,
                                                        )
                                                        .join(
                                                            " ",
                                                        )}
                                                    aria-pressed={
                                                        selected
                                                    }
                                                    disabled={
                                                        loading
                                                    }
                                                    onClick={() =>
                                                        toggleCategory(
                                                            category.id,
                                                        )
                                                    }
                                                >

                                                    <span className="eventForm__categoryIcon">

                                                        <CategoryIcon
                                                            size={19}
                                                            strokeWidth={1.9}
                                                            aria-hidden="true"
                                                        />

                                                    </span>


                                                    <span className="eventForm__categoryContent">

                                                        <strong>
                                                            {
                                                                category.name_esp
                                                            }
                                                        </strong>

                                                        <span>
                                                            {
                                                                category.name_eng
                                                            }
                                                        </span>

                                                    </span>


                                                    {selected && (
                                                        <span className="eventForm__categoryCheck">

                                                            <Check
                                                                size={15}
                                                                strokeWidth={2.5}
                                                                aria-hidden="true"
                                                            />

                                                        </span>
                                                    )}

                                                </button>
                                            );
                                        },
                                    )}

                                </div>


                                <div className="eventForm__categoriesSummary">

                                    {values.category_ids.length ===
                                    0
                                        ? (
                                            <span>
                                                No hay categorías seleccionadas.
                                            </span>
                                        )
                                        : (
                                            <span>
                                                {
                                                    values.category_ids.length
                                                }
                                                {" "}
                                                {values.category_ids.length ===
                                                1
                                                    ? "categoría seleccionada"
                                                    : "categorías seleccionadas"}
                                            </span>
                                        )}

                                </div>
                            </>
                        )}

                </section>


                {/* =================================================
                    Equipamiento
                ================================================= */}

                <section className="eventForm__section">

                    <div className="eventForm__sectionHeading">

                        <h2>
                            Equipamiento
                        </h2>

                        <p>
                            Añade todo el equipamiento utilizado
                            en esta sesión. Puedes seleccionar
                            tantos elementos como necesites y
                            eliminarlos individualmente después.
                        </p>

                    </div>


                    {equipmentLoading && (
                        <div className="eventForm__equipmentState">

                            <LoaderCircle
                                size={18}
                                className="eventForm__imageSpinner"
                                aria-hidden="true"
                            />

                            <span>
                                Cargando equipamiento...
                            </span>

                        </div>
                    )}


                    {!equipmentLoading &&
                        equipmentError && (
                            <div
                                className="eventForm__equipmentState eventForm__equipmentState--error"
                                role="alert"
                            >

                                <div className="eventForm__equipmentStateContent">

                                    <CircleAlert
                                        size={18}
                                        aria-hidden="true"
                                    />

                                    <span>
                                        No se ha podido cargar el equipamiento.
                                    </span>

                                </div>


                                <button
                                    type="button"
                                    className="eventForm__equipmentRetry"
                                    disabled={
                                        loading
                                    }
                                    onClick={() => {
                                        void reloadEquipment();
                                    }}
                                >
                                    Reintentar
                                </button>

                            </div>
                        )}


                    {!equipmentLoading &&
                        !equipmentError &&
                        equipment.length ===
                        0 && (
                            <div className="eventForm__equipmentState">

                                <Wrench
                                    size={18}
                                    aria-hidden="true"
                                />

                                <span>
                                    Todavía no hay equipamiento disponible.
                                </span>

                            </div>
                        )}


                    {!equipmentLoading &&
                        !equipmentError &&
                        equipment.length >
                        0 && (
                            <div className="eventForm__equipment">

                                <div className="eventForm__equipmentPicker">

                                    <label htmlFor="event_equipment">
                                        Añadir equipamiento
                                    </label>


                                    <div className="eventForm__equipmentSelectWrap">

                                        <select
                                            id="event_equipment"
                                            name="event_equipment"
                                            value=""
                                            disabled={
                                                loading ||
                                                values.equipment_ids.length ===
                                                equipment.length
                                            }
                                            onChange={(event) => {
                                                const equipmentId =
                                                    Number(
                                                        event.target.value,
                                                    );

                                                addEquipment(
                                                    equipmentId,
                                                );
                                            }}
                                        >

                                            <option
                                                value=""
                                                disabled
                                            >
                                                {values.equipment_ids.length ===
                                                equipment.length
                                                    ? "Todo el equipamiento está seleccionado"
                                                    : "Selecciona un equipamiento"}
                                            </option>


                                            {equipment.map(
                                                (
                                                    item,
                                                ) => {
                                                    const selected =
                                                        values.equipment_ids.includes(
                                                            item.id,
                                                        );


                                                    return (
                                                        <option
                                                            key={
                                                                item.id
                                                            }
                                                            value={
                                                                item.id
                                                            }
                                                            disabled={
                                                                selected
                                                            }
                                                        >
                                                            {getEquipmentDisplayName(
                                                                item,
                                                            )}
                                                            {selected
                                                                ? " — seleccionado"
                                                                : ""}
                                                        </option>
                                                    );
                                                },
                                            )}

                                        </select>


                                        <ChevronDown
                                            size={18}
                                            className="eventForm__equipmentSelectIcon"
                                            aria-hidden="true"
                                        />

                                    </div>


                                    <span className="eventForm__equipmentHint">
                                        El desplegable contiene todos los equipamientos.
                                        Los que ya has añadido quedan marcados como seleccionados.
                                    </span>

                                </div>


                                {values.equipment_ids.length ===
                                0
                                    ? (
                                        <div className="eventForm__equipmentEmpty">

                                            <Wrench
                                                size={18}
                                                aria-hidden="true"
                                            />

                                            <span>
                                                No hay equipamiento seleccionado.
                                            </span>

                                        </div>
                                    )
                                    : (
                                        <div className="eventForm__selectedEquipment">

                                            <div className="eventForm__selectedEquipmentHeader">

                                                <div>

                                                    <strong>
                                                        Equipamiento seleccionado
                                                    </strong>

                                                    <span>
                                                        {values.equipment_ids.length}
                                                        {" "}
                                                        {values.equipment_ids.length ===
                                                        1
                                                            ? "elemento"
                                                            : "elementos"}
                                                    </span>

                                                </div>


                                                <button
                                                    type="button"
                                                    className="eventForm__clearEquipment"
                                                    disabled={
                                                        loading
                                                    }
                                                    onClick={
                                                        clearEquipment
                                                    }
                                                >
                                                    Quitar todos
                                                </button>

                                            </div>


                                            <div className="eventForm__equipmentTags">

                                                {values.equipment_ids.map(
                                                    (
                                                        equipmentId,
                                                    ) => {
                                                        const item =
                                                            equipment.find(
                                                                (
                                                                    equipmentItem,
                                                                ) =>
                                                                    equipmentItem.id ===
                                                                    equipmentId,
                                                            );


                                                        return (
                                                            <div
                                                                key={
                                                                    equipmentId
                                                                }
                                                                className="eventForm__equipmentTag"
                                                            >

                                                                <span className="eventForm__equipmentTagIcon">

                                                                    <Wrench
                                                                        size={16}
                                                                        strokeWidth={2}
                                                                        aria-hidden="true"
                                                                    />

                                                                </span>


                                                                <span className="eventForm__equipmentTagName">
                                                                    {item
                                                                        ? getEquipmentDisplayName(
                                                                            item,
                                                                        )
                                                                        : `Equipo #${equipmentId}`}
                                                                </span>


                                                                <button
                                                                    type="button"
                                                                    className="eventForm__removeEquipment"
                                                                    aria-label={`Quitar ${
                                                                        item
                                                                            ? getEquipmentDisplayName(
                                                                                item,
                                                                            )
                                                                            : `equipo ${equipmentId}`
                                                                    }`}
                                                                    disabled={
                                                                        loading
                                                                    }
                                                                    onClick={() =>
                                                                        removeEquipment(
                                                                            equipmentId,
                                                                        )
                                                                    }
                                                                >
                                                                    <X
                                                                        size={15}
                                                                        strokeWidth={2.4}
                                                                        aria-hidden="true"
                                                                    />
                                                                </button>

                                                            </div>
                                                        );
                                                    },
                                                )}

                                            </div>

                                        </div>
                                    )}

                            </div>
                        )}

                </section>


                {/* =================================================
                    Portfolio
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

                            </div>
                        )}

                    </div>

                </section>

            </div>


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
