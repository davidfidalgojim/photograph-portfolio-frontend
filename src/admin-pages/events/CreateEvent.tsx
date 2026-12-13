import {updateEventRequest} from "../../services/events/events.service";
import type {ICreateEventRequest} from "../../services/events/IEvent.interfaces";
import {
    CalendarPlus,
} from "lucide-react";

import {
    useRef,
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
    type EventImageUploadProgress,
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


    const createdId = useRef<number | null>(null);
    const uploads = useRef<EventImageUploadProgress>(new WeakMap());
    const submitting = useRef(false);
    const loading = creatingEvent || uploadingImages || savingFrontPage;

    const handleSubmit = async (
        values: ICreateEventRequest,
        images: File[],
        frontPage: EventFrontPageSelection,
    ) => {
        if (submitting.current) return;
        submitting.current = true;
        clearError();
        setUploadError(null);
        setUploadingImages(true);

        try {
            if (createdId.current === null) {
                createdId.current = (await createEvent(values)).id;
            } else {
                await updateEventRequest(createdId.current, values);
            }

            const eventId = createdId.current;
            const uploadedImages: IEventImage[] = await uploadEventImagesRequest(eventId, images, uploads.current);
            if (frontPage) await applyFrontPage({eventId, selection: frontPage, uploadedImages});

            navigate("/admin/events");
        } catch (error) {
            const message = getErrorMessage(error) ?? "No se pudo guardar el evento.";
            setUploadError(createdId.current === null ? message :
                `El reportaje #${createdId.current} ya está creado. ${message} Vuelve a guardar para continuar con el mismo reportaje.`);
        } finally {
            submitting.current = false;
            setUploadingImages(false);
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