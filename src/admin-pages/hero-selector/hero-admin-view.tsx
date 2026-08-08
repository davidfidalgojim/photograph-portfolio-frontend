import {
    ArrowLeft,
    CircleAlert,
    GripVertical,
    ImagePlus,
    Images,
    LoaderCircle,
    RefreshCcw,
    Save,
    Trash2,
} from "lucide-react";

import {
    type ChangeEvent,
    type DragEvent,
    useEffect,
    useRef,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    Alert,
} from "../../components/Alert/Alert.tsx";

import {
    AdminButton,
} from "../../components/Button/AdminButton.tsx";

import "./hero-admin-view.css";


interface HeroPhoto {
    id: string;

    imageUrl: string;

    alt: string | null;

    sortOrder: number;

    enabled: boolean;

    createdAt: string;

    updatedAt: string;
}


/*
 * =========================================================
 * API
 * =========================================================
 *
 * .env
 *
 * VITE_API_URL=http://localhost:3018
 */

const BACKEND_URL = (
    import.meta.env.VITE_API_URL ??
    "http://localhost:3018"
).replace(
    /\/$/,
    "",
);


const API_URL =
    `${BACKEND_URL}/api`;


/*
 * =========================================================
 * Upload config
 * =========================================================
 */

const ALLOWED_IMAGE_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
];


const MAX_IMAGE_SIZE =
    15 *
    1024 *
    1024;


/*
 * =========================================================
 * Helpers
 * =========================================================
 */

function getImageUrl(
    imageUrl: string,
): string {
    if (
        imageUrl.startsWith(
            "http://",
        ) ||
        imageUrl.startsWith(
            "https://",
        )
    ) {
        return imageUrl;
    }


    const path =
        imageUrl.startsWith(
            "/",
        )
            ? imageUrl
            : `/${imageUrl}`;


    return (
        `${BACKEND_URL}${path}`
    );
}


async function getErrorMessage(
    response: Response,
): Promise<string> {
    const contentType =
        response.headers.get(
            "content-type",
        );


    if (
        contentType?.includes(
            "application/json",
        )
    ) {
        try {
            const data =
                (
                    await response.json()
                ) as {
                    message?:
                        | string
                        | string[];

                    error?:
                        string;
                };


            if (
                Array.isArray(
                    data.message,
                )
            ) {
                return data.message.join(
                    ", ",
                );
            }


            if (
                data.message
            ) {
                return data.message;
            }


            if (
                data.error
            ) {
                return data.error;
            }
        } catch {
            /*
             * Continuamos con el mensaje
             * genérico.
             */
        }
    }


    try {
        const text =
            await response.text();


        if (
            text
        ) {
            console.error(
                "Respuesta del servidor:",
                text,
            );
        }
    } catch {
        /*
         * Ignorar.
         */
    }


    return (
        `Error ${response.status}: ` +
        (
            response.statusText ||
            "Error en la petición"
        )
    );
}


export function HeroAdminView() {
    const navigate =
        useNavigate();


    const fileInputRef =
        useRef<HTMLInputElement | null>(
            null,
        );


    /*
     * =========================================================
     * Photos
     * =========================================================
     */

    const [
        photos,
        setPhotos,
    ] =
        useState<HeroPhoto[]>(
            [],
        );


    /*
     * =========================================================
     * Loading
     * =========================================================
     */

    const [
        loading,
        setLoading,
    ] =
        useState(
            true,
        );


    const [
        uploading,
        setUploading,
    ] =
        useState(
            false,
        );


    const [
        savingOrder,
        setSavingOrder,
    ] =
        useState(
            false,
        );


    /*
     * =========================================================
     * Upload drag
     * =========================================================
     */

    const [
        uploadDragActive,
        setUploadDragActive,
    ] =
        useState(
            false,
        );


    /*
     * =========================================================
     * Reorder drag
     * =========================================================
     */

    const [
        draggedPhotoId,
        setDraggedPhotoId,
    ] =
        useState<string | null>(
            null,
        );


    const [
        dragOverPhotoId,
        setDragOverPhotoId,
    ] =
        useState<string | null>(
            null,
        );


    const [
        orderChanged,
        setOrderChanged,
    ] =
        useState(
            false,
        );


    /*
     * =========================================================
     * Delete
     * =========================================================
     */

    const [
        photoToDelete,
        setPhotoToDelete,
    ] =
        useState<HeroPhoto | null>(
            null,
        );


    const [
        deleting,
        setDeleting,
    ] =
        useState(
            false,
        );


    const [
        deleteError,
        setDeleteError,
    ] =
        useState<string | null>(
            null,
        );


    /*
     * =========================================================
     * General error
     * =========================================================
     */

    const [
        error,
        setError,
    ] =
        useState<string | null>(
            null,
        );


    /*
     * =========================================================
     * Initial load
     * =========================================================
     */

    useEffect(
        () => {
            void loadPhotos();
        },
        [],
    );


    /*
     * =========================================================
     * Load photos
     * =========================================================
     */

    async function loadPhotos() {
        try {
            setLoading(
                true,
            );

            setError(
                null,
            );


            const response =
                await fetch(
                    `${API_URL}/hero-photos`,
                    {
                        credentials:
                            "include",
                    },
                );


            if (
                !response.ok
            ) {
                throw new Error(
                    await getErrorMessage(
                        response,
                    ),
                );
            }


            const data =
                (
                    await response.json()
                ) as HeroPhoto[];


            setPhotos(
                data,
            );


            setOrderChanged(
                false,
            );
        } catch (
            err
            ) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudieron cargar las fotografías.",
            );
        } finally {
            setLoading(
                false,
            );
        }
    }


    /*
     * =========================================================
     * Upload
     * =========================================================
     */

    async function uploadFiles(
        files: File[],
    ) {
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
            setError(
                `El archivo «${invalidType.name}» no tiene un formato permitido.`,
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
            setError(
                `La fotografía «${tooLarge.name}» supera los 15 MB.`,
            );

            return;
        }


        try {
            setUploading(
                true,
            );

            setError(
                null,
            );


            /*
             * El backend utiliza:
             *
             * FileInterceptor("image")
             *
             * Por eso enviamos una petición
             * por fotografía.
             */

            for (
                const file
                of files
                ) {
                const formData =
                    new FormData();


                formData.append(
                    "image",
                    file,
                );


                formData.append(
                    "alt",
                    file.name.replace(
                        /\.[^/.]+$/,
                        "",
                    ),
                );


                formData.append(
                    "enabled",
                    "true",
                );


                const response =
                    await fetch(
                        `${API_URL}/hero-photos`,
                        {
                            method:
                                "POST",

                            credentials:
                                "include",

                            body:
                            formData,
                        },
                    );


                if (
                    !response.ok
                ) {
                    throw new Error(
                        await getErrorMessage(
                            response,
                        ),
                    );
                }
            }


            await loadPhotos();
        } catch (
            err
            ) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudieron subir las fotografías.",
            );
        } finally {
            setUploading(
                false,
            );


            if (
                fileInputRef.current
            ) {
                fileInputRef.current.value =
                    "";
            }
        }
    }


    /*
     * =========================================================
     * File input
     * =========================================================
     */

    function handleFileInputChange(
        event:
        ChangeEvent<HTMLInputElement>,
    ) {
        const files =
            Array.from(
                event.target.files ??
                [],
            );


        event.target.value =
            "";


        void uploadFiles(
            files,
        );
    }


    /*
     * =========================================================
     * Upload drag & drop
     * =========================================================
     */

    function handleUploadDrop(
        event:
        DragEvent<HTMLDivElement>,
    ) {
        event.preventDefault();


        setUploadDragActive(
            false,
        );


        if (
            uploading
        ) {
            return;
        }


        const files =
            Array.from(
                event.dataTransfer.files,
            );


        void uploadFiles(
            files,
        );
    }


    /*
     * =========================================================
     * Photo reorder
     * =========================================================
     */

    function handlePhotoDragStart(
        event:
        DragEvent<HTMLButtonElement>,

        photoId:
        string,
    ) {
        setDraggedPhotoId(
            photoId,
        );


        event.dataTransfer.effectAllowed =
            "move";


        event.dataTransfer.setData(
            "text/plain",
            photoId,
        );
    }


    function handlePhotoDragOver(
        event:
        DragEvent<HTMLElement>,

        photoId:
        string,
    ) {
        event.preventDefault();


        event.dataTransfer.dropEffect =
            "move";


        if (
            photoId !==
            dragOverPhotoId
        ) {
            setDragOverPhotoId(
                photoId,
            );
        }
    }


    function handlePhotoDrop(
        event:
        DragEvent<HTMLElement>,

        targetId:
        string,
    ) {
        event.preventDefault();


        const sourceId =
            draggedPhotoId ??
            event.dataTransfer.getData(
                "text/plain",
            );


        setDraggedPhotoId(
            null,
        );

        setDragOverPhotoId(
            null,
        );


        if (
            !sourceId ||
            sourceId === targetId
        ) {
            return;
        }


        setPhotos(
            (
                currentPhotos,
            ) => {
                const sourceIndex =
                    currentPhotos.findIndex(
                        (
                            photo,
                        ) =>
                            photo.id ===
                            sourceId,
                    );


                const targetIndex =
                    currentPhotos.findIndex(
                        (
                            photo,
                        ) =>
                            photo.id ===
                            targetId,
                    );


                if (
                    sourceIndex ===
                    -1 ||
                    targetIndex ===
                    -1
                ) {
                    return currentPhotos;
                }


                const reordered =
                    [
                        ...currentPhotos,
                    ];


                const [
                    movedPhoto,
                ] =
                    reordered.splice(
                        sourceIndex,
                        1,
                    );


                reordered.splice(
                    targetIndex,
                    0,
                    movedPhoto,
                );


                return reordered.map(
                    (
                        photo,
                        index,
                    ) => ({
                        ...photo,

                        sortOrder:
                            index + 1,
                    }),
                );
            },
        );


        setOrderChanged(
            true,
        );
    }


    function handlePhotoDragEnd() {
        setDraggedPhotoId(
            null,
        );

        setDragOverPhotoId(
            null,
        );
    }


    /*
     * =========================================================
     * Save order
     * =========================================================
     */

    async function saveOrder() {
        if (
            !orderChanged ||
            savingOrder
        ) {
            return;
        }


        try {
            setSavingOrder(
                true,
            );

            setError(
                null,
            );


            const response =
                await fetch(
                    `${API_URL}/hero-photos/reorder`,
                    {
                        method:
                            "PATCH",

                        credentials:
                            "include",

                        headers: {
                            "Content-Type":
                                "application/json",
                        },

                        body:
                            JSON.stringify(
                                {
                                    orderedIds:
                                        photos.map(
                                            (
                                                photo,
                                            ) =>
                                                photo.id,
                                        ),
                                },
                            ),
                    },
                );


            if (
                !response.ok
            ) {
                throw new Error(
                    await getErrorMessage(
                        response,
                    ),
                );
            }


            const updatedPhotos =
                (
                    await response.json()
                ) as HeroPhoto[];


            setPhotos(
                updatedPhotos,
            );


            setOrderChanged(
                false,
            );
        } catch (
            err
            ) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo guardar el orden.",
            );
        } finally {
            setSavingOrder(
                false,
            );
        }
    }


    /*
     * =========================================================
     * Visible / hidden
     * =========================================================
     */

    async function togglePhoto(
        photo:
        HeroPhoto,
    ) {
        const nextEnabled =
            !photo.enabled;


        try {
            setError(
                null,
            );


            const response =
                await fetch(
                    `${API_URL}/hero-photos/${photo.id}`,
                    {
                        method:
                            "PATCH",

                        credentials:
                            "include",

                        headers: {
                            "Content-Type":
                                "application/json",
                        },

                        body:
                            JSON.stringify(
                                {
                                    enabled:
                                    nextEnabled,
                                },
                            ),
                    },
                );


            if (
                !response.ok
            ) {
                throw new Error(
                    await getErrorMessage(
                        response,
                    ),
                );
            }


            const updatedPhoto =
                (
                    await response.json()
                ) as HeroPhoto;


            setPhotos(
                (
                    current,
                ) =>
                    current.map(
                        (
                            currentPhoto,
                        ) =>
                            currentPhoto.id ===
                            updatedPhoto.id
                                ? updatedPhoto
                                : currentPhoto,
                    ),
            );
        } catch (
            err
            ) {
            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudo actualizar la fotografía.",
            );
        }
    }


    /*
     * =========================================================
     * Delete alert
     * =========================================================
     */

    function openDeleteAlert(
        photo:
        HeroPhoto,
    ) {
        setDeleteError(
            null,
        );

        setPhotoToDelete(
            photo,
        );
    }


    function closeDeleteAlert() {
        if (
            deleting
        ) {
            return;
        }


        setPhotoToDelete(
            null,
        );

        setDeleteError(
            null,
        );
    }


    async function confirmDeletePhoto() {
        if (
            !photoToDelete ||
            deleting
        ) {
            return;
        }


        try {
            setDeleting(
                true,
            );

            setDeleteError(
                null,
            );


            const response =
                await fetch(
                    `${API_URL}/hero-photos/${photoToDelete.id}`,
                    {
                        method:
                            "DELETE",

                        credentials:
                            "include",
                    },
                );


            if (
                !response.ok
            ) {
                throw new Error(
                    await getErrorMessage(
                        response,
                    ),
                );
            }


            setPhotoToDelete(
                null,
            );


            await loadPhotos();
        } catch (
            err
            ) {
            setDeleteError(
                err instanceof Error
                    ? err.message
                    : "No se pudo eliminar la fotografía.",
            );
        } finally {
            setDeleting(
                false,
            );
        }
    }


    /*
     * =========================================================
     * Render
     * =========================================================
     */

    return (
        <>
            {/* =================================================
                Delete alert
            ================================================= */}

            <Alert
                isOpen={
                    photoToDelete !==
                    null
                }
                variant="danger"
                title="Eliminar fotografía"
                description={
                    photoToDelete
                        ? `¿Seguro que quieres eliminar «${
                            photoToDelete.alt ||
                            "esta fotografía"
                        }»? El archivo también se eliminará del servidor y esta acción no se puede deshacer.`
                        : undefined
                }
                confirmLabel="Eliminar fotografía"
                cancelLabel="Cancelar"
                showCancel
                loading={
                    deleting
                }
                closeOnOverlayClick={
                    !deleting
                }
                onCancel={
                    closeDeleteAlert
                }
                onConfirm={
                    confirmDeletePhoto
                }
            >
                {deleteError && (
                    <div className="heroAdmin__deleteAlertError">
                        <CircleAlert
                            size={16}
                            strokeWidth={2}
                            aria-hidden="true"
                        />

                        <span>
                            {
                                deleteError
                            }
                        </span>
                    </div>
                )}
            </Alert>


            <main className="heroAdmin">
                <div className="heroAdmin__container">

                    {/* =================================================
                        Back
                    ================================================= */}

                    <div className="heroAdmin__back">
                        <AdminButton
                            variant="secondary"
                            icon={
                                ArrowLeft
                            }
                            onClick={() =>
                                navigate(
                                    "/admin",
                                )
                            }
                        >
                            Volver al menú principal
                        </AdminButton>
                    </div>


                    {/* =================================================
                        Header
                    ================================================= */}

                    <header className="heroAdmin__header">
                        <div className="heroAdmin__heading">

                            <span className="heroAdmin__eyebrow">
                                Administración
                            </span>


                            <h1 className="heroAdmin__title">
                                Carrusel principal
                            </h1>


                            <p className="heroAdmin__description">
                                Gestiona las fotografías que
                                aparecen en la portada,
                                modifica su visibilidad y
                                define el orden en el que se
                                muestran.
                            </p>

                        </div>


                        <div
                            className="heroAdmin__headerIcon"
                            aria-hidden="true"
                        >
                            <Images
                                size={25}
                                strokeWidth={1.9}
                            />
                        </div>
                    </header>


                    {/* =================================================
                        Navigation
                    ================================================= */}

                    <nav
                        className="heroAdmin__navigation"
                        aria-label="Acciones del carrusel"
                    >
                        <AdminButton
                            variant="primary"
                            icon={
                                Save
                            }
                            loading={
                                savingOrder
                            }
                            disabled={
                                !orderChanged
                            }
                            onClick={() =>
                                void saveOrder()
                            }
                        >
                            Guardar orden
                        </AdminButton>


                        <AdminButton
                            variant="secondary"
                            icon={
                                RefreshCcw
                            }
                            loading={
                                loading
                            }
                            disabled={
                                uploading ||
                                savingOrder
                            }
                            onClick={() =>
                                void loadPhotos()
                            }
                        >
                            Recargar fotografías
                        </AdminButton>
                    </nav>


                    {/* =================================================
                        General error
                    ================================================= */}

                    {error && (
                        <div
                            className="heroAdmin__error"
                            role="alert"
                        >
                            <div className="heroAdmin__errorIcon">
                                <CircleAlert
                                    size={20}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />
                            </div>


                            <div className="heroAdmin__errorContent">
                                <strong>
                                    Se ha producido un error
                                </strong>

                                <span>
                                    {
                                        error
                                    }
                                </span>
                            </div>


                            <AdminButton
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                    setError(
                                        null,
                                    )
                                }
                            >
                                Cerrar
                            </AdminButton>
                        </div>
                    )}


                    <div className="heroAdmin__content">

                        {/* =================================================
                            Upload
                        ================================================= */}

                        <section
                            className="heroAdmin__section"
                            aria-labelledby="hero-upload-title"
                        >
                            <div className="heroAdmin__sectionHeader">
                                <div>

                                    <h2
                                        id="hero-upload-title"
                                        className="heroAdmin__sectionTitle"
                                    >
                                        Añadir fotografías
                                    </h2>


                                    <p className="heroAdmin__sectionDescription">
                                        Arrastra nuevas imágenes al
                                        área de subida o selecciónalas
                                        desde tu equipo.
                                    </p>

                                </div>
                            </div>


                            <input
                                ref={
                                    fileInputRef
                                }
                                type="file"
                                accept="image/jpeg,image/png,image/webp,image/avif"
                                multiple
                                hidden
                                disabled={
                                    uploading
                                }
                                onChange={
                                    handleFileInputChange
                                }
                            />


                            <div
                                className={[
                                    "heroAdmin__dropzone",

                                    uploadDragActive
                                        ? "heroAdmin__dropzone--active"
                                        : "",

                                    uploading
                                        ? "heroAdmin__dropzone--loading"
                                        : "",
                                ]
                                    .filter(
                                        Boolean,
                                    )
                                    .join(
                                        " ",
                                    )}
                                role="button"
                                tabIndex={
                                    uploading
                                        ? -1
                                        : 0
                                }
                                aria-disabled={
                                    uploading
                                }
                                onClick={() => {
                                    if (
                                        uploading
                                    ) {
                                        return;
                                    }


                                    fileInputRef
                                        .current
                                        ?.click();
                                }}
                                onKeyDown={(
                                    event,
                                ) => {
                                    if (
                                        uploading
                                    ) {
                                        return;
                                    }


                                    if (
                                        event.key ===
                                        "Enter" ||
                                        event.key ===
                                        " "
                                    ) {
                                        event.preventDefault();


                                        fileInputRef
                                            .current
                                            ?.click();
                                    }
                                }}
                                onDragEnter={(
                                    event,
                                ) => {
                                    event.preventDefault();


                                    if (
                                        !uploading
                                    ) {
                                        setUploadDragActive(
                                            true,
                                        );
                                    }
                                }}
                                onDragOver={(
                                    event,
                                ) => {
                                    event.preventDefault();


                                    if (
                                        !uploading
                                    ) {
                                        setUploadDragActive(
                                            true,
                                        );
                                    }
                                }}
                                onDragLeave={() =>
                                    setUploadDragActive(
                                        false,
                                    )
                                }
                                onDrop={
                                    handleUploadDrop
                                }
                            >
                                <span className="heroAdmin__dropzoneIcon">
                                    {uploading ? (
                                        <LoaderCircle
                                            size={26}
                                            strokeWidth={1.8}
                                            className="heroAdmin__spinner"
                                            aria-hidden="true"
                                        />
                                    ) : (
                                        <ImagePlus
                                            size={26}
                                            strokeWidth={1.8}
                                            aria-hidden="true"
                                        />
                                    )}
                                </span>


                                <span className="heroAdmin__dropzoneContent">
                                    <strong>
                                        {uploading
                                            ? "Subiendo fotografías..."
                                            : "Arrastra fotografías aquí"}
                                    </strong>

                                    <span>
                                        JPG, PNG, WEBP o AVIF.
                                        Máximo 15 MB por imagen.
                                    </span>
                                </span>


                                {!uploading && (
                                    <span className="heroAdmin__dropzoneButton">
                                        Examinar
                                    </span>
                                )}
                            </div>
                        </section>


                        {/* =================================================
                            Existing photos
                        ================================================= */}

                        <section
                            className="heroAdmin__section"
                            aria-labelledby="hero-list-title"
                        >
                            <div className="heroAdmin__sectionHeader">

                                <div>

                                    <h2
                                        id="hero-list-title"
                                        className="heroAdmin__sectionTitle"
                                    >
                                        Fotografías del carrusel
                                    </h2>


                                    <p className="heroAdmin__sectionDescription">
                                        Arrastra las fotografías
                                        desde el icono de agarre
                                        para modificar su posición.
                                    </p>

                                </div>


                                {!loading && (
                                    <span className="heroAdmin__counter">
                                        {
                                            photos.length
                                        }

                                        {photos.length ===
                                        1
                                            ? " foto"
                                            : " fotos"}
                                    </span>
                                )}

                            </div>


                            {/* =========================================
                                Loading
                            ========================================= */}

                            {loading && (
                                <div className="heroAdmin__state">

                                    <div className="heroAdmin__stateIcon heroAdmin__stateIcon--spin">
                                        <LoaderCircle
                                            size={22}
                                            strokeWidth={1.9}
                                            aria-hidden="true"
                                        />
                                    </div>


                                    <strong className="heroAdmin__stateTitle">
                                        Cargando fotografías
                                    </strong>


                                    <p className="heroAdmin__stateText">
                                        Estamos obteniendo las
                                        imágenes configuradas para
                                        el carrusel.
                                    </p>

                                </div>
                            )}


                            {/* =========================================
                                Empty
                            ========================================= */}

                            {!loading &&
                                photos.length ===
                                0 && (
                                    <div className="heroAdmin__state">

                                        <div className="heroAdmin__stateIcon">
                                            <Images
                                                size={22}
                                                strokeWidth={1.9}
                                                aria-hidden="true"
                                            />
                                        </div>


                                        <strong className="heroAdmin__stateTitle">
                                            No hay fotografías
                                        </strong>


                                        <p className="heroAdmin__stateText">
                                            Añade la primera
                                            fotografía utilizando
                                            el área de subida.
                                        </p>

                                    </div>
                                )}


                            {/* =========================================
                                List
                            ========================================= */}

                            {!loading &&
                                photos.length >
                                0 && (
                                    <div className="heroAdmin__photoList">

                                        {photos.map(
                                            (
                                                photo,
                                                index,
                                            ) => (
                                                <article
                                                    key={
                                                        photo.id
                                                    }
                                                    className={[
                                                        "heroAdmin__photo",

                                                        draggedPhotoId ===
                                                        photo.id
                                                            ? "heroAdmin__photo--dragging"
                                                            : "",

                                                        dragOverPhotoId ===
                                                        photo.id
                                                            ? "heroAdmin__photo--dragOver"
                                                            : "",
                                                    ]
                                                        .filter(
                                                            Boolean,
                                                        )
                                                        .join(
                                                            " ",
                                                        )}
                                                    onDragOver={(
                                                        event,
                                                    ) =>
                                                        handlePhotoDragOver(
                                                            event,
                                                            photo.id,
                                                        )
                                                    }
                                                    onDrop={(
                                                        event,
                                                    ) =>
                                                        handlePhotoDrop(
                                                            event,
                                                            photo.id,
                                                        )
                                                    }
                                                >

                                                    {/* =================
                                                        Drag
                                                    ================= */}

                                                    <button
                                                        type="button"
                                                        draggable
                                                        className="heroAdmin__dragHandle"
                                                        aria-label={
                                                            `Mover fotografía ${index + 1}`
                                                        }
                                                        title="Arrastrar para cambiar la posición"
                                                        onDragStart={(
                                                            event,
                                                        ) =>
                                                            handlePhotoDragStart(
                                                                event,
                                                                photo.id,
                                                            )
                                                        }
                                                        onDragEnd={
                                                            handlePhotoDragEnd
                                                        }
                                                    >
                                                        <GripVertical
                                                            size={20}
                                                            strokeWidth={2}
                                                            aria-hidden="true"
                                                        />
                                                    </button>


                                                    {/* =================
                                                        Image
                                                    ================= */}

                                                    <div className="heroAdmin__thumbnail">

                                                        <img
                                                            src={
                                                                getImageUrl(
                                                                    photo.imageUrl,
                                                                )
                                                            }
                                                            alt={
                                                                photo.alt ??
                                                                ""
                                                            }
                                                            loading="lazy"
                                                            decoding="async"
                                                        />


                                                        <span className="heroAdmin__position">
                                                            {
                                                                index +
                                                                1
                                                            }
                                                        </span>

                                                    </div>


                                                    {/* =================
                                                        Info
                                                    ================= */}

                                                    <div className="heroAdmin__photoInfo">

                                                        <strong>
                                                            {photo.alt ||
                                                                "Sin descripción"}
                                                        </strong>


                                                        <span>
                                                            {
                                                                photo.imageUrl
                                                            }
                                                        </span>

                                                    </div>


                                                    {/* =================
                                                        Visibility
                                                    ================= */}

                                                    <label className="heroAdmin__visibility">

                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                photo.enabled
                                                            }
                                                            onChange={() =>
                                                                void togglePhoto(
                                                                    photo,
                                                                )
                                                            }
                                                        />


                                                        <span className="heroAdmin__switch" />


                                                        <span className="heroAdmin__visibilityLabel">
                                                            {photo.enabled
                                                                ? "Visible"
                                                                : "Oculta"}
                                                        </span>

                                                    </label>


                                                    {/* =================
                                                        Delete
                                                    ================= */}

                                                    <div className="heroAdmin__photoActions">

                                                        <AdminButton
                                                            type="button"
                                                            variant="danger"
                                                            size="sm"
                                                            icon={
                                                                Trash2
                                                            }
                                                            loading={
                                                                deleting &&
                                                                photoToDelete?.id ===
                                                                photo.id
                                                            }
                                                            disabled={
                                                                deleting &&
                                                                photoToDelete?.id !==
                                                                photo.id
                                                            }
                                                            aria-label={
                                                                `Eliminar ${photo.alt || "fotografía"}`
                                                            }
                                                            title="Eliminar fotografía"
                                                            onClick={() =>
                                                                openDeleteAlert(
                                                                    photo,
                                                                )
                                                            }
                                                        />

                                                    </div>

                                                </article>
                                            ),
                                        )}

                                    </div>
                                )}

                        </section>

                    </div>


                    {/* =================================================
                        Unsaved order
                    ================================================= */}

                    {orderChanged && (
                        <div className="heroAdmin__unsaved">

                            <div className="heroAdmin__unsavedContent">

                                <Save
                                    size={18}
                                    strokeWidth={1.9}
                                    aria-hidden="true"
                                />


                                <div>
                                    <strong>
                                        Orden sin guardar
                                    </strong>

                                    <span>
                                        Has modificado la posición
                                        de las fotografías.
                                    </span>
                                </div>

                            </div>


                            <AdminButton
                                variant="primary"
                                icon={
                                    Save
                                }
                                loading={
                                    savingOrder
                                }
                                onClick={() =>
                                    void saveOrder()
                                }
                            >
                                Guardar orden
                            </AdminButton>

                        </div>
                    )}

                </div>
            </main>
        </>
    );
}