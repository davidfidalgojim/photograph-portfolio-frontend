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

import "./event-form-page.css";


function getErrorMessage(
    error: unknown,
): string | null {
    if (!error) {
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


    return "No se ha podido crear el evento.";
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
    } = useCreateEvent();


    const [
        uploadingImages,
        setUploadingImages,
    ] = useState(
        false,
    );


    const [
        uploadError,
        setUploadError,
    ] = useState<string | null>(
        null,
    );


    const loading =
        creatingEvent ||
        uploadingImages;


    const handleSubmit = async (
        values: EventFormValues,
        images: File[],
    ) => {
        clearError();

        setUploadError(
            null,
        );


        try {
            /*
             * =========================
             * 1. Crear evento
             * =========================
             */

            const createdEvent =
                await createEvent(
                    values,
                );


            /*
             * =========================
             * 2. Subir fotografías
             * =========================
             */

            if (
                images.length >
                0
            ) {
                setUploadingImages(
                    true,
                );


                await uploadEventImagesRequest(
                    createdEvent.id,
                    images,
                );
            }


            /*
             * =========================
             * 3. Volver al listado
             * =========================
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
                    : "No se ha podido crear el evento o subir sus fotografías.",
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
        uploadError;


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
                            fecha, ubicación y fotografías.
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