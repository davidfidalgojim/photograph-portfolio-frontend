import {
    CircleAlert,
    LoaderCircle,
    Pencil,
} from "lucide-react";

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

import "./event-form-page.css";
import {useEventById} from "../../hooks/events/useEventById.ts";
import {useUpdateEvent} from "../../hooks/events/useUpdateEvent.ts";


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

    return "Ha ocurrido un error inesperado.";
}


export function EditEvent() {
    const {
        id,
    } = useParams<{
        id: string;
    }>();

    const navigate =
        useNavigate();


    const {
        event,
        loading: loadingEvent,
        error: eventError,
        reloadEvent,
    } = useEventById(id);


    const {
        updateEvent,
        loading: updating,
        error: updateError,
        clearError:
            clearUpdateError,
    } = useUpdateEvent();


    const handleSubmit = async (
        values: EventFormValues,
    ) => {
        if (!id) {
            return;
        }

        clearUpdateError();

        try {
            await updateEvent(
                id,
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


    if (loadingEvent) {
        return (
            <main className="eventFormPage">
                <div className="eventFormPage__container">
                    <div className="eventFormPage__state">
                        <span
                            className="eventFormPage__stateIcon eventFormPage__stateIcon--spin"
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
                                {event.title_esp}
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
                    key={event.id}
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
                    }}
                    loading={
                        updating
                    }
                    serverError={
                        getErrorMessage(
                            updateError,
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