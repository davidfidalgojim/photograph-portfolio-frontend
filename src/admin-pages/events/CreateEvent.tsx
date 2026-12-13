import type {ICreateEventRequest} from "../../services/events/IEvent.interfaces";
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


    const {
        createEvent,

        loading:
            creatingEvent,

        error:
            createError,

        clearError,
    } =
        useCreateEvent();


    const {
        applyFrontPage,

        savingFrontPage,

        frontPageError,
    } =
        useEventFrontPage();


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


    const loading =
        creatingEvent ||
        uploadingImages ||
        savingFrontPage;


    const handleSubmit = async (
        values:
        ICreateEventRequest,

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
             * values contiene:
             *
             * {
             *   ...
             *   is_selected: true,
             *   category_ids: [1, 4]
             * }
             */

            const createdEvent =
                await createEvent(
                    values,
                );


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
                    : "No se ha podido crear el evento.",
            );
        } finally {
            setUploadingImages(
                false,
            );
        }
    };


    const serverError =
        getErrorMessage(
            createError,
        ) ??
        uploadError ??
        frontPageError;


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
                            indicando sus títulos, categorías,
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