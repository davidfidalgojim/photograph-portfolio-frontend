import {
    CalendarPlus,
} from "lucide-react";

import {
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    EventForm,
    type EventFormValues,
} from "./form/event-form.tsx";

import {
    useCreateEvent,
} from "../../hooks/events/useCreateEvent.ts";

import {
    uploadEventImagesRequest,
} from "../../services/event-image/event-images.service.ts";

import type {
    IEventImage,
} from "../../services/event-image/IEventImage.interfaces.ts";

import "./event-form-page.css";
import {useEventFrontPage} from "../../hooks/front-page/useEventFrontPage.ts";
import type {EventFrontPageSelection} from "../../services/events/IEventFrontPage.interfaces.ts";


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
        "No se ha podido crear el evento."
    );
}


export function CreateEvent() {
    const navigate =
        useNavigate();


    /*
     * =========================================================
     * Create event
     * =========================================================
     */

    const {
        createEvent,

        loading:
            creatingEvent,

        error:
            createError,

        clearError,
    } =
        useCreateEvent();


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
     * Images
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
        creatingEvent ||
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

        images:
        File[],

        frontPage:
        EventFrontPageSelection,
    ) => {
        clearError();


        setUploadError(
            null,
        );


        try {
            /*
             * =================================================
             * 1. Crear evento
             * =================================================
             */

            const createdEvent =
                await createEvent(
                    values,
                );


            /*
             * =================================================
             * 2. Subir fotografías
             * =================================================
             *
             * IMPORTANTE:
             *
             * uploadEventImagesRequest debe devolver
             * IEventImage[] respetando el mismo orden
             * que File[].
             */

            let uploadedImages:
                IEventImage[] =
                [];


            if (
                images.length >
                0
            ) {
                setUploadingImages(
                    true,
                );


                uploadedImages =
                    await uploadEventImagesRequest(
                        createdEvent.id,
                        images,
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
             * En CreateEvent la portada será normalmente:
             *
             * {
             *   type: "new",
             *   fileIndex: 0
             * }
             *
             * applyFrontPage transforma ese fileIndex
             * en el ID real de event_images.
             */

            if (
                frontPage !==
                null
            ) {
                await applyFrontPage({
                    eventId:
                    createdEvent.id,

                    selection:
                    frontPage,

                    uploadedImages,
                });
            }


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
                "Error creando el evento:",
                requestError,
            );


            setUploadError(
                requestError instanceof
                Error
                    ? requestError.message
                    : "No se ha podido crear el evento, subir sus fotografías o guardar la portada.",
            );
        } finally {
            setUploadingImages(
                false,
            );
        }
    };


    /*
     * =========================================================
     * Error
     * =========================================================
     */

    const serverError =
        getErrorMessage(
            createError,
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
                            Crear evento
                        </h1>


                        <p className="eventFormPage__description">
                            Crea un nuevo reportaje fotográfico
                            indicando sus títulos, descripciones,
                            fecha, ubicación, fotografías y
                            portada.
                        </p>

                    </div>


                    <span
                        className="eventFormPage__headerIcon"
                        aria-hidden="true"
                    >
                        <CalendarPlus
                            size={24}
                            strokeWidth={1.9}
                        />
                    </span>

                </header>


                <EventForm
                    mode="create"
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