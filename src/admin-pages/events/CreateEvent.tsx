import {
    CalendarPlus,
} from "lucide-react";

import {
    useNavigate,
} from "react-router-dom";

import {
    EventForm,
    type EventFormValues,
} from "./form/event-form.tsx";

import "./event-form-page.css";
import {useCreateEvent} from "../../hooks/events/useCreateEvent.ts";


function getErrorMessage(
    error: unknown,
): string | null {
    if (!error) {
        return null;
    }

    if (error instanceof Error) {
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
        loading,
        error,
        clearError,
    } = useCreateEvent();


    const handleSubmit = async (
        values: EventFormValues,
    ) => {
        clearError();

        try {
            await createEvent(
                values,
            );

            navigate(
                "/admin/events",
            );
        } catch {
            /*
             * El hook almacena
             * automáticamente el error.
             */
        }
    };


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
                            fecha y ubicación.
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
                    loading={loading}
                    serverError={
                        getErrorMessage(
                            error,
                        )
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