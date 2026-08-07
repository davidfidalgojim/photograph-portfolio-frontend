import {
    ArrowLeft,
    CalendarDays,
    CalendarPlus,
    MapPin,
    Pencil,
    RefreshCcw,
    Trash2,
} from "lucide-react";

import {
    useCallback,
    useMemo,
    useState,
} from "react";

import {
    useNavigate,
} from "react-router-dom";

import {
    AdminTable,
    type AdminTableColumn,
} from "../../components/Table/adminTable.tsx";

import {
    AdminButton,
} from "../../components/Button/AdminButton.tsx";

import {
    Alert,
} from "../../components/Alert/Alert.tsx";

import type {
    IEvent,
} from "../../services/events/IEvent.interfaces.ts";

import "./events-admin.css";
import {useDeleteEvent} from "../../hooks/events/useDeleteEvent.ts";
import {useEvents} from "../../hooks/events/useEvents.ts";


function getErrorMessage(
    error: unknown,
): string {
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


function formatEventDate(
    value: string,
): string {
    const date =
        value.substring(
            0,
            10,
        );

    const [
        year,
        month,
        day,
    ] = date.split("-");

    if (
        !year ||
        !month ||
        !day
    ) {
        return value;
    }

    return `${day}/${month}/${year}`;
}


export function EventsAdmin() {
    const navigate =
        useNavigate();


    const [
        eventToDelete,
        setEventToDelete,
    ] = useState<IEvent | null>(
        null,
    );


    const {
        events,
        loading,
        error: eventsError,
        reloadEvents,
    } = useEvents();


    const {
        deleteEvent,
        deletingId,
        error: deleteError,
        clearError:
            clearDeleteError,
    } = useDeleteEvent();


    const hasEventsError =
        Boolean(
            eventsError,
        );

    const hasDeleteError =
        Boolean(
            deleteError,
        );


    const openDeleteAlert =
        useCallback(
            (
                event: IEvent,
            ) => {
                clearDeleteError();

                setEventToDelete(
                    event,
                );
            },
            [
                clearDeleteError,
            ],
        );


    const closeDeleteAlert =
        useCallback(() => {
            if (
                deletingId !==
                null
            ) {
                return;
            }

            setEventToDelete(
                null,
            );

            clearDeleteError();
        }, [
            deletingId,
            clearDeleteError,
        ]);


    const handleConfirmDelete =
        useCallback(async () => {
            if (
                !eventToDelete ||
                deletingId !== null
            ) {
                return;
            }

            clearDeleteError();

            try {
                await deleteEvent(
                    eventToDelete.id,
                );

                setEventToDelete(
                    null,
                );

                await reloadEvents();
            } catch {
                /*
                 * El hook almacena
                 * automáticamente el error.
                 */
            }
        }, [
            eventToDelete,
            deletingId,
            clearDeleteError,
            deleteEvent,
            reloadEvents,
        ]);


    const columns =
        useMemo<
            AdminTableColumn<IEvent>[]
        >(
            () => [
                {
                    id: "id",
                    header: "ID",
                    width: "72px",

                    render: (
                        event: IEvent,
                    ) => (
                        <span className="adminTable__id">
                            #{event.id}
                        </span>
                    ),
                },

                {
                    id: "titleEsp",
                    header:
                        "Título en español",

                    render: (
                        event: IEvent,
                    ) => (
                        <div className="eventsAdmin__titleCell">
                            <strong className="adminTable__primaryText">
                                {
                                    event.title_esp
                                }
                            </strong>

                            <span className="eventsAdmin__language">
                                ES
                            </span>
                        </div>
                    ),
                },

                {
                    id: "titleEng",
                    header:
                        "Título en inglés",

                    hideOnTablet: true,

                    render: (
                        event: IEvent,
                    ) => (
                        <div className="eventsAdmin__titleCell">
                            <strong className="adminTable__primaryText">
                                {
                                    event.title_eng
                                }
                            </strong>

                            <span className="eventsAdmin__language">
                                EN
                            </span>
                        </div>
                    ),
                },

                {
                    id: "date",
                    header: "Fecha",
                    width: "145px",

                    render: (
                        event: IEvent,
                    ) => (
                        <div className="eventsAdmin__meta">
                            <CalendarDays
                                size={16}
                                strokeWidth={1.9}
                                aria-hidden="true"
                            />

                            <span>
                                {formatEventDate(
                                    event.event_date,
                                )}
                            </span>
                        </div>
                    ),
                },

                {
                    id: "location",
                    header: "Ubicación",

                    render: (
                        event: IEvent,
                    ) => (
                        <div className="eventsAdmin__meta">
                            <MapPin
                                size={16}
                                strokeWidth={1.9}
                                aria-hidden="true"
                            />

                            <span>
                                {
                                    event.location
                                }
                            </span>
                        </div>
                    ),
                },

                {
                    id: "actions",
                    header: "Acciones",
                    width: "130px",
                    align: "right",

                    render: (
                        event: IEvent,
                    ) => (
                        <div className="eventsAdmin__rowActions">
                            <AdminButton
                                variant="secondary"
                                size="sm"
                                icon={Pencil}
                                aria-label={
                                    `Editar ${event.title_esp}`
                                }
                                title={
                                    `Editar ${event.title_esp}`
                                }
                                onClick={() =>
                                    navigate(
                                        `/admin/events/${event.id}/edit`,
                                    )
                                }
                            />

                            <AdminButton
                                variant="danger"
                                size="sm"
                                icon={Trash2}
                                loading={
                                    deletingId ===
                                    event.id
                                }
                                disabled={
                                    deletingId !==
                                    null &&
                                    deletingId !==
                                    event.id
                                }
                                aria-label={
                                    `Eliminar ${event.title_esp}`
                                }
                                title={
                                    `Eliminar ${event.title_esp}`
                                }
                                onClick={() =>
                                    openDeleteAlert(
                                        event,
                                    )
                                }
                            />
                        </div>
                    ),
                },
            ],
            [
                deletingId,
                navigate,
                openDeleteAlert,
            ],
        );


    return (
        <>
            <Alert
                isOpen={
                    eventToDelete !==
                    null
                }
                variant="danger"
                title="Eliminar evento"
                description={
                    eventToDelete
                        ? `¿Seguro que quieres eliminar el evento «${eventToDelete.title_esp}»? Esta acción no se puede deshacer.`
                        : undefined
                }
                confirmLabel="Eliminar evento"
                cancelLabel="Cancelar"
                showCancel
                loading={
                    eventToDelete !==
                    null &&
                    deletingId ===
                    eventToDelete.id
                }
                closeOnOverlayClick={
                    deletingId ===
                    null
                }
                onCancel={
                    closeDeleteAlert
                }
                onConfirm={
                    handleConfirmDelete
                }
            >
                {hasDeleteError && (
                    <div className="eventsAdmin__deleteAlertError">
                        {getErrorMessage(
                            deleteError,
                        )}
                    </div>
                )}
            </Alert>


            <main className="eventsAdmin">
                <div className="eventsAdmin__container">

                    <div className="eventsAdmin__back">
                        <AdminButton
                            variant="secondary"
                            icon={ArrowLeft}
                            onClick={() =>
                                navigate(
                                    "/admin",
                                )
                            }
                        >
                            Volver al menú principal
                        </AdminButton>
                    </div>


                    <header className="eventsAdmin__header">
                        <div className="eventsAdmin__heading">
                            <span className="eventsAdmin__eyebrow">
                                Administración
                            </span>

                            <h1 className="eventsAdmin__title">
                                Eventos
                            </h1>

                            <p className="eventsAdmin__description">
                                Gestiona los reportajes
                                fotográficos publicados
                                en el portfolio.
                            </p>
                        </div>

                        <div
                            className="eventsAdmin__headerIcon"
                            aria-hidden="true"
                        >
                            <CalendarDays
                                size={25}
                                strokeWidth={1.9}
                            />
                        </div>
                    </header>


                    <nav
                        className="eventsAdmin__navigation"
                        aria-label="Opciones de eventos"
                    >
                        <AdminButton
                            variant="primary"
                            icon={
                                CalendarPlus
                            }
                            onClick={() =>
                                navigate(
                                    "/admin/events/create",
                                )
                            }
                        >
                            Crear evento
                        </AdminButton>

                        <AdminButton
                            variant="secondary"
                            icon={RefreshCcw}
                            loading={loading}
                            onClick={() =>
                                void reloadEvents()
                            }
                        >
                            Recargar eventos
                        </AdminButton>
                    </nav>


                    <section
                        className="eventsAdmin__content"
                        aria-labelledby="events-list-title"
                    >
                        <div className="eventsAdmin__sectionHeader">
                            <div>
                                <h2
                                    id="events-list-title"
                                    className="eventsAdmin__sectionTitle"
                                >
                                    Eventos registrados
                                </h2>

                                <p className="eventsAdmin__sectionDescription">
                                    Consulta, edita o elimina los
                                    reportajes fotográficos
                                    disponibles en el portfolio.
                                </p>
                            </div>

                            {!loading &&
                                !hasEventsError && (
                                    <span className="eventsAdmin__counter">
                                        {
                                            events.length
                                        }

                                        {events.length ===
                                        1
                                            ? " evento"
                                            : " eventos"}
                                    </span>
                                )}
                        </div>


                        {hasEventsError && (
                            <div
                                className="eventsAdmin__error"
                                role="alert"
                            >
                                <div className="eventsAdmin__errorContent">
                                    <strong>
                                        No se han podido cargar
                                        los eventos
                                    </strong>

                                    <span>
                                        {getErrorMessage(
                                            eventsError,
                                        )}
                                    </span>
                                </div>

                                <AdminButton
                                    variant="secondary"
                                    size="sm"
                                    icon={RefreshCcw}
                                    onClick={() =>
                                        void reloadEvents()
                                    }
                                >
                                    Reintentar
                                </AdminButton>
                            </div>
                        )}


                        {!hasEventsError && (
                            <AdminTable<IEvent>
                                columns={
                                    columns
                                }
                                data={
                                    events
                                }
                                getRowKey={(
                                    event: IEvent,
                                ) =>
                                    event.id
                                }
                                loading={
                                    loading
                                }
                                emptyIcon={
                                    CalendarDays
                                }
                                emptyTitle="No hay eventos"
                                emptyDescription="Todavía no se ha creado ningún evento. Utiliza «Crear evento» para añadir el primero."
                                ariaLabel="Listado de eventos"
                            />
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}