import {
    PackagePlus,
} from "lucide-react";

import {
    useNavigate,
} from "react-router-dom";

import "./equipment-form-page.css";
import {useCreateEquipment} from "../../hooks/equipment/useCreateEquipment.ts";
import {EquipmentForm, type EquipmentFormValues} from "./equipment-form.tsx";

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

    return "No se ha podido crear el equipo.";
}

export function CreateEquipment() {
    const navigate =
        useNavigate();

    const {
        createEquipment,
        loading,
        error,
        clearError,
    } = useCreateEquipment();

    const handleSubmit = async (
        values: EquipmentFormValues,
    ) => {
        clearError();

        try {
            const equipment =
                await createEquipment(
                    values,
                );

            if (!equipment) {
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

    return (
        <main className="equipmentFormPage">
            <div className="equipmentFormPage__container">
                <header className="equipmentFormPage__header">
                    <div className="equipmentFormPage__heading">
                        <span className="equipmentFormPage__eyebrow">
                            Administración · Equipos
                        </span>

                        <h1 className="equipmentFormPage__title">
                            Crear equipo
                        </h1>

                        <p className="equipmentFormPage__description">
                            Añade una nueva cámara u
                            objetivo indicando su nombre
                            y el tipo de equipo.
                        </p>
                    </div>

                    <span
                        className="equipmentFormPage__headerIcon"
                        aria-hidden="true"
                    >
                        <PackagePlus
                            size={24}
                            strokeWidth={1.9}
                        />
                    </span>
                </header>

                <EquipmentForm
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
                            "/admin/equipment",
                        )
                    }
                />
            </div>
        </main>
    );
}