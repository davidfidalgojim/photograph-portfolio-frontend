import {
    CircleAlert,
    LoaderCircle,
    Pencil,
} from "lucide-react";

import {
    useState,
} from "react";

import {
    useNavigate,
    useParams,
} from "react-router-dom";

import {
    AdminButton,
} from "../../components/Button/AdminButton.tsx";

import {
    EventForm,
    type EventFormValues,
} from "./form/event-form.tsx";

import {
    useEventById,
} from "../../hooks/events/useEventById.ts";

import {
    useUpdateEvent,
} from "../../hooks/events/useUpdateEvent.ts";

import {
    useEventImages,
} from "../../hooks/useEventImages.ts";

import {
    uploadEventImagesRequest,
} from "../../services/event-image/event-images.service.ts";

import type {
    IEventImage,
} from "../../services/event-image/IEventImage.interfaces.ts";

import "./event-form-page.css";
import type {EventFrontPageSelection} from "../../services/events/IEventFrontPage.interfaces.ts";
import {useEventFrontPage} from "../../hooks/front-page/useEventFrontPage.ts";


function getErrorMessage(
    error: unknown,
): string | null {
    if (
        !error
    ) {
        return null;
    }


    if (
        error instanceof
        Error
    ) {
        return error.message;
    }


    if (
        typeof error ===
        "string"
    ) {
        return error;
    }


    return (
        "Ha ocurrido un error inesperado."
    );
}


export function EditEvent() {
    const {
        id,
    } =
        useParams<{
            id: string;
        }>();


    const navigate =
        useNavigate();


    /*
     * =========================================================
     * Event
     * =========================================================
     */

    const {
        event,

        loading:
            loadingEvent,

        error:
            eventError,

        reloadEvent,
    } =
        useEventById(
            id,
        );


    /*
     * =========================================================
     * Existing images
     * =========================================================
     */

    const {
        images,

        loading:
            loadingImages,

        error:
            imagesError,
    } =
        useEventImages(
            id,
        );


    /*
     * =========================================================
     * Update event
     * =========================================================
     */

    const {
        updateEvent,

        loading:
            updating,

        error:
            updateError,

        clearError:
            clearUpdateError,
    } =
        useUpdateEvent();


    /*
     * =========================================================
     * Front page
     * =========================================================
     */

    const {
        applyFrontPage,

        savingFrontPage,

        frontPageError,
    } =
        useEventFrontPage();


    /*
     * =========================================================
     * Upload
     * =========================================================
     */

    const [
        uploadingImages,
        setUploadingImages,
    ] =
        useState(
            false,
        );


    const [
        uploadError,
        setUploadError,
    ] =
        useState<string | null>(
            null,
        );


    /*
     * =========================================================
     * Loading
     * =========================================================
     */

    const loading =
        updating ||
        uploadingImages ||
        savingFrontPage;


    /*
     * =========================================================
     * Submit
     * =========================================================
     */

    const handleSubmit = async (
        values:
        EventFormValues,

        newImages:
        File[],

        frontPage:
        EventFrontPageSelection,
    ) => {
        if (
            !id
        ) {
            return;
        }


        const eventId =
            Number(
                id,
            );


        if (
            !Number.isInteger(
                eventId,
            ) ||
            eventId <=
            0
        ) {
            setUploadError(
                "El identificador del evento no es válido.",
            );

            return;
        }


        clearUpdateError();


        setUploadError(
            null,
        );


        try {
            /*
             * =================================================
             * 1. Actualizar evento
             * =================================================
             *
             * Aquí ya viaja también:
             *
             * is_selected
             */

            await updateEvent(
                id,
                values,
            );


            /*
             * =================================================
             * 2. Subir nuevas fotografías
             * =================================================
             */

            let uploadedImages:
                IEventImage[] =
                [];


            if (
                newImages.length >
                0
            ) {
                setUploadingImages(
                    true,
                );


                uploadedImages =
                    await uploadEventImagesRequest(
                        eventId,
                        newImages,
                    );


                setUploadingImages(
                    false,
                );
            }


            /*
             * =================================================
             * 3. Guardar portada
             * =================================================
             *
             * Puede ser:
             *
             * existing -> ya tiene imageId
             *
             * new -> usamos uploadedImages[fileIndex]
             *
             * null -> quitar portada
             */

            await applyFrontPage({
                eventId,

                selection:
                frontPage,

                uploadedImages,
            });


            /*
             * =================================================
             * 4. Volver al listado
             * =================================================
             */

            navigate(
                "/admin/events",
            );
        } catch (
            requestError
            ) {
            console.error(
                "Error actualizando evento:",
                requestError,
            );


            setUploadError(
                requestError instanceof
                Error
                    ? requestError.message
                    : "No se han podido guardar todos los cambios.",
            );
        } finally {
            setUploadingImages(
                false,
            );
        }
    };


    /*
     * =========================================================
     * Loading event
     * =========================================================
     */

    if (
        loadingEvent
    ) {
        return (
            <main className="eventFormPage">

                <div className="eventFormPage__container">

                    <div className="eventFormPage__state">

                        <span
                            className={[
                                "eventFormPage__stateIcon",
                                "eventFormPage__stateIcon--spin",
                            ].join(
                                " ",
                            )}
                            aria-hidden="true"
                        >

                            <LoaderCircle
                                size={24}
                                strokeWidth={2}
                            />

                        </span>


                        <h1 className="eventFormPage__stateTitle">
                            Cargando evento
                        </h1>


                        <p className="eventFormPage__stateText">
                            Estamos obteniendo la información
                            del evento.
                        </p>

                    </div>

                </div>

            </main>
        );
    }


    /*
     * =========================================================
     * Error loading event
     * =========================================================
     */

    if (
        eventError ||
        !event
    ) {
        return (
            <main className="eventFormPage">

                <div className="eventFormPage__container">

                    <div className="eventFormPage__state">

                        <span
                            className="eventFormPage__stateIcon"
                            aria-hidden="true"
                        >

                            <CircleAlert
                                size={24}
                                strokeWidth={2}
                            />

                        </span>


                        <h1 className="eventFormPage__stateTitle">
                            No se ha podido cargar el evento
                        </h1>


                        <p className="eventFormPage__stateText">
                            {getErrorMessage(
                                    eventError,
                                ) ??
                                "El evento solicitado no existe o no está disponible."}
                        </p>


                        <AdminButton
                            variant="secondary"
                            onClick={() =>
                                void reloadEvent()
                            }
                        >
                            Reintentar
                        </AdminButton>


                        <AdminButton
                            variant="ghost"
                            onClick={() =>
                                navigate(
                                    "/admin/events",
                                )
                            }
                        >
                            Volver a eventos
                        </AdminButton>

                    </div>

                </div>

            </main>
        );
    }


    /*
     * =========================================================
     * Server errors
     * =========================================================
     */

    const serverError =
        getErrorMessage(
            updateError,
        ) ??
        uploadError ??
        frontPageError;


    /*
     * =========================================================
     * Render
     * =========================================================
     */

    return (
        <main className="eventFormPage">

            <div className="eventFormPage__container">

                <header className="eventFormPage__header">

                    <div className="eventFormPage__heading">

                        <span className="eventFormPage__eyebrow">
                            Administración · Eventos
                        </span>


                        <h1 className="eventFormPage__title">
                            Editar evento
                        </h1>


                        <p className="eventFormPage__description">
                            Modifica la información del evento{" "}

                            <strong>
                                {
                                    event.title_esp
                                }
                            </strong>

                            .
                        </p>

                    </div>


                    <span
                        className="eventFormPage__headerIcon"
                        aria-hidden="true"
                    >

                        <Pencil
                            size={23}
                            strokeWidth={1.9}
                        />

                    </span>

                </header>


                <EventForm
                    key={
                        event.id
                    }
                    mode="edit"
                    initialValues={{
                        title_esp:
                        event.title_esp,

                        title_eng:
                        event.title_eng,

                        description_esp:
                        event.description_esp,

                        description_eng:
                        event.description_eng,

                        event_date:
                            event.event_date.substring(
                                0,
                                10,
                            ),

                        location:
                        event.location,

                        is_selected:
                        event.is_selected,
                    }}
                    existingImages={
                        images
                    }
                    existingImagesLoading={
                        loadingImages
                    }
                    existingImagesError={
                        Boolean(
                            imagesError,
                        )
                    }
                    initialFrontPageId={
                        event.front_page?.id ??
                        null
                    }
                    loading={
                        loading
                    }
                    serverError={
                        serverError
                    }
                    onSubmit={
                        handleSubmit
                    }
                    onCancel={() =>
                        navigate(
                            "/admin/events",
                        )
                    }
                />

            </div>

        </main>
    );
}