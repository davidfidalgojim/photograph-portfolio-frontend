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

import "./equipment-form-page.css";
import {useUpdateEquipment} from "../../hooks/equipment/useUpdateEquipment.ts";
import {EquipmentForm, type EquipmentFormValues} from "./equipment-form.tsx";
import {useEquipmentById} from "../../hooks/equipment/useEquipmentById.ts";

function getErrorMessage(
    error: unknown,
): string | null {
    if (!error) {
        return null;
    }

    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    return "Ha ocurrido un error inesperado.";
}

export function EditEquipment() {
    const { id } =
        useParams<{
            id: string;
        }>();

    const navigate =
        useNavigate();

    const {
        equipment,
        loading: loadingEquipment,
        error: equipmentError,
        reloadEquipment,
    } = useEquipmentById(id);

    const {
        updateEquipment,
        loading: updating,
        error: updateError,
        clearError:
            clearUpdateError,
    } = useUpdateEquipment();

    const handleSubmit = async (
        values: EquipmentFormValues,
    ) => {
        if (!id) {
            return;
        }

        clearUpdateError();

        try {
            const updatedEquipment =
                await updateEquipment(
                    id,
                    values,
                );

            if (!updatedEquipment) {
                return;
            }

            navigate(
                "/admin/equipment",
            );
        } catch {
            /*
             * El hook ya almacena
             * el error.
             */
        }
    };

    if (loadingEquipment) {
        return (
            <main className="equipmentFormPage">
                <div className="equipmentFormPage__container">
                    <div className="equipmentFormPage__state">
                        <span
                            className="equipmentFormPage__stateIcon equipmentFormPage__stateIcon--spin"
                            aria-hidden="true"
                        >
                            <LoaderCircle
                                size={24}
                                strokeWidth={2}
                            />
                        </span>

                        <h1 className="equipmentFormPage__stateTitle">
                            Cargando equipo
                        </h1>

                        <p className="equipmentFormPage__stateText">
                            Estamos obteniendo la
                            información del equipo.
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    if (
        equipmentError ||
        !equipment
    ) {
        return (
            <main className="equipmentFormPage">
                <div className="equipmentFormPage__container">
                    <div className="equipmentFormPage__state">
                        <span
                            className="equipmentFormPage__stateIcon"
                            aria-hidden="true"
                        >
                            <CircleAlert
                                size={24}
                                strokeWidth={2}
                            />
                        </span>

                        <h1 className="equipmentFormPage__stateTitle">
                            No se ha podido cargar
                            el equipo
                        </h1>

                        <p className="equipmentFormPage__stateText">
                            {getErrorMessage(
                                    equipmentError,
                                ) ??
                                "El equipo solicitado no existe o no está disponible."}
                        </p>

                        <AdminButton
                            variant="secondary"
                            onClick={() =>
                                void reloadEquipment()
                            }
                        >
                            Reintentar
                        </AdminButton>

                        <AdminButton
                            variant="ghost"
                            onClick={() =>
                                navigate(
                                    "/admin/equipment",
                                )
                            }
                        >
                            Volver a equipos
                        </AdminButton>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="equipmentFormPage">
            <div className="equipmentFormPage__container">
                <header className="equipmentFormPage__header">
                    <div className="equipmentFormPage__heading">
                        <span className="equipmentFormPage__eyebrow">
                            Administración · Equipos
                        </span>

                        <h1 className="equipmentFormPage__title">
                            Editar equipo
                        </h1>

                        <p className="equipmentFormPage__description">
                            Modifica los datos del
                            equipo{" "}
                            <strong>
                                {equipment.name}
                            </strong>
                            .
                        </p>
                    </div>

                    <span
                        className="equipmentFormPage__headerIcon"
                        aria-hidden="true"
                    >
                        <Pencil
                            size={23}
                            strokeWidth={1.9}
                        />
                    </span>
                </header>

                <EquipmentForm
                    key={equipment.id}
                    mode="edit"
                    initialValues={{
                        name:
                        equipment.name,

                        type:
                        equipment.type,
                    }}
                    loading={updating}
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
                            "/admin/equipment",
                        )
                    }
                />
            </div>
        </main>
    );
}