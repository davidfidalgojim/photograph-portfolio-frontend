import {
    Aperture,
    ArrowLeft,
    Camera,
    PackagePlus,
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
    AdminButton,
} from "../../components/Button/AdminButton.tsx";

import {
    AdminTable,
    type AdminTableColumn,
} from "../../components/Table/adminTable.tsx";

import {
    Alert,
} from "../../components/Alert/Alert.tsx";

import type {
    EquipmentType,
    IEquipment,
} from "../../services/equipment/IEquipment.interfaces.ts";

import "./equipment-admin.css";
import {useEquipment} from "../../hooks/equipment/useEquipment.ts";
import {useDeleteEquipment} from "../../hooks/equipment/useDeleteEquipment.ts";

function getErrorMessage(
    error: unknown,
): string {
    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    return "Ha ocurrido un error inesperado.";
}

function getEquipmentTypeLabel(
    type: EquipmentType,
) {
    switch (type) {
        case "camera":
            return "Cámara";

        case "objective":
            return "Objetivo";

        default:
            return type;
    }
}

function EquipmentTypeIcon({
                               type,
                           }: {
    type: EquipmentType;
}) {
    const Icon =
        type === "camera"
            ? Camera
            : Aperture;

    return (
        <span
            className={[
                "equipmentAdmin__typeIcon",
                `equipmentAdmin__typeIcon--${type}`,
            ].join(" ")}
            title={
                getEquipmentTypeLabel(type)
            }
        >
            <Icon
                size={19}
                strokeWidth={1.9}
                aria-hidden="true"
            />
        </span>
    );
}

export function EquipmentAdmin() {
    const navigate =
        useNavigate();

    const [
        equipmentToDelete,
        setEquipmentToDelete,
    ] =
        useState<IEquipment | null>(
            null,
        );

    const {
        equipment,
        loading,
        error: equipmentError,
        reloadEquipment,
    } = useEquipment();

    const {
        deleteEquipment,
        deletingId,
        error: deleteError,
        clearError: clearDeleteError,
    } = useDeleteEquipment();

    const hasEquipmentError =
        Boolean(equipmentError);

    const hasDeleteError =
        Boolean(deleteError);

    const openDeleteAlert =
        useCallback(
            (
                item: IEquipment,
            ) => {
                clearDeleteError();

                setEquipmentToDelete(
                    item,
                );
            },
            [
                clearDeleteError,
            ],
        );

    const closeDeleteAlert =
        useCallback(() => {
            if (deletingId !== null) {
                return;
            }

            setEquipmentToDelete(null);

            clearDeleteError();
        }, [
            deletingId,
            clearDeleteError,
        ]);

    const handleConfirmDelete =
        useCallback(async () => {
            if (
                !equipmentToDelete ||
                deletingId !== null
            ) {
                return;
            }

            clearDeleteError();

            try {
                await deleteEquipment(
                    equipmentToDelete.id,
                );

                setEquipmentToDelete(
                    null,
                );

                await reloadEquipment();
            } catch {
                /*
                 * El hook almacena el error.
                 * Dejamos el Alert abierto
                 * para poder mostrarlo.
                 */
            }
        }, [
            equipmentToDelete,
            deletingId,
            clearDeleteError,
            deleteEquipment,
            reloadEquipment,
        ]);

    const columns =
        useMemo<
            AdminTableColumn<IEquipment>[]
        >(
            () => [
                {
                    id: "id",
                    header: "ID",
                    width: "72px",

                    render: (
                        item: IEquipment,
                    ) => (
                        <span className="adminTable__id">
                            #{item.id}
                        </span>
                    ),
                },

                {
                    id: "icon",
                    header: "Tipo",
                    width: "90px",
                    align: "center",

                    render: (
                        item: IEquipment,
                    ) => (
                        <div className="equipmentAdmin__iconCell">
                            <EquipmentTypeIcon
                                type={item.type}
                            />
                        </div>
                    ),
                },

                {
                    id: "name",
                    header: "Nombre",

                    render: (
                        item: IEquipment,
                    ) => (
                        <div className="equipmentAdmin__name">
                            <strong className="adminTable__primaryText">
                                {item.name}
                            </strong>
                        </div>
                    ),
                },

                {
                    id: "type",
                    header: "Categoría",

                    render: (
                        item: IEquipment,
                    ) => (
                        <span
                            className={[
                                "equipmentAdmin__typeBadge",
                                `equipmentAdmin__typeBadge--${item.type}`,
                            ].join(" ")}
                        >
                            {getEquipmentTypeLabel(
                                item.type,
                            )}
                        </span>
                    ),
                },

                {
                    id: "actions",
                    header: "Acciones",
                    width: "130px",
                    align: "right",

                    render: (
                        item: IEquipment,
                    ) => (
                        <div className="equipmentAdmin__rowActions">
                            <AdminButton
                                variant="secondary"
                                size="sm"
                                icon={Pencil}
                                aria-label={
                                    `Editar ${item.name}`
                                }
                                title={
                                    `Editar ${item.name}`
                                }
                                onClick={() =>
                                    navigate(
                                        `/admin/equipment/${item.id}/edit`,
                                    )
                                }
                            />

                            <AdminButton
                                variant="danger"
                                size="sm"
                                icon={Trash2}
                                loading={
                                    deletingId ===
                                    item.id
                                }
                                disabled={
                                    deletingId !== null &&
                                    deletingId !==
                                    item.id
                                }
                                aria-label={
                                    `Eliminar ${item.name}`
                                }
                                title={
                                    `Eliminar ${item.name}`
                                }
                                onClick={() =>
                                    openDeleteAlert(
                                        item,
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
                    equipmentToDelete !==
                    null
                }
                variant="danger"
                title="Eliminar equipo"
                description={
                    equipmentToDelete
                        ? `¿Seguro que quieres eliminar el equipo «${equipmentToDelete.name}»? Esta acción no se puede deshacer.`
                        : undefined
                }
                confirmLabel="Eliminar equipo"
                cancelLabel="Cancelar"
                showCancel
                loading={
                    equipmentToDelete !==
                    null &&
                    deletingId ===
                    equipmentToDelete.id
                }
                closeOnOverlayClick={
                    deletingId === null
                }
                onCancel={
                    closeDeleteAlert
                }
                onConfirm={
                    handleConfirmDelete
                }
            >
                {hasDeleteError && (
                    <div className="equipmentAdmin__deleteAlertError">
                        {getErrorMessage(
                            deleteError,
                        )}
                    </div>
                )}
            </Alert>

            <main className="equipmentAdmin">
                <div className="equipmentAdmin__container">
                    <div className="equipmentAdmin__back">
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

                    <header className="equipmentAdmin__header">
                        <div className="equipmentAdmin__heading">
                            <span className="equipmentAdmin__eyebrow">
                                Administración
                            </span>

                            <h1 className="equipmentAdmin__title">
                                Equipos
                            </h1>

                            <p className="equipmentAdmin__description">
                                Gestiona las cámaras y
                                objetivos disponibles en
                                la plataforma.
                            </p>
                        </div>

                        <div
                            className="equipmentAdmin__headerIcon"
                            aria-hidden="true"
                        >
                            <Camera
                                size={25}
                                strokeWidth={1.9}
                            />
                        </div>
                    </header>

                    <nav
                        className="equipmentAdmin__navigation"
                        aria-label="Opciones de equipos"
                    >
                        <AdminButton
                            variant="primary"
                            icon={PackagePlus}
                            onClick={() =>
                                navigate(
                                    "/admin/equipment/create",
                                )
                            }
                        >
                            Crear equipo
                        </AdminButton>

                        <AdminButton
                            variant="secondary"
                            icon={RefreshCcw}
                            loading={loading}
                            onClick={() =>
                                void reloadEquipment()
                            }
                        >
                            Recargar equipos
                        </AdminButton>
                    </nav>

                    <section
                        className="equipmentAdmin__content"
                        aria-labelledby="equipment-list-title"
                    >
                        <div className="equipmentAdmin__sectionHeader">
                            <div>
                                <h2
                                    id="equipment-list-title"
                                    className="equipmentAdmin__sectionTitle"
                                >
                                    Equipos registrados
                                </h2>

                                <p className="equipmentAdmin__sectionDescription">
                                    Consulta, edita o elimina
                                    las cámaras y objetivos
                                    registrados.
                                </p>
                            </div>

                            {!loading &&
                                !hasEquipmentError && (
                                    <span className="equipmentAdmin__counter">
                                        {
                                            equipment.length
                                        }

                                        {equipment.length ===
                                        1
                                            ? " equipo"
                                            : " equipos"}
                                    </span>
                                )}
                        </div>

                        {hasEquipmentError && (
                            <div
                                className="equipmentAdmin__error"
                                role="alert"
                            >
                                <div className="equipmentAdmin__errorContent">
                                    <strong>
                                        No se han podido
                                        cargar los equipos
                                    </strong>

                                    <span>
                                        {getErrorMessage(
                                            equipmentError,
                                        )}
                                    </span>
                                </div>

                                <AdminButton
                                    variant="secondary"
                                    size="sm"
                                    icon={RefreshCcw}
                                    onClick={() =>
                                        void reloadEquipment()
                                    }
                                >
                                    Reintentar
                                </AdminButton>
                            </div>
                        )}

                        {!hasEquipmentError && (
                            <AdminTable<IEquipment>
                                columns={
                                    columns
                                }
                                data={
                                    equipment
                                }
                                getRowKey={(
                                    item:
                                    IEquipment,
                                ) =>
                                    item.id
                                }
                                loading={
                                    loading
                                }
                                emptyIcon={
                                    Camera
                                }
                                emptyTitle="No hay equipos"
                                emptyDescription="Todavía no se ha creado ningún equipo. Utiliza «Crear equipo» para añadir el primero."
                                ariaLabel="Listado de equipos"
                            />
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}