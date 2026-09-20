import {
    Aperture,
    Camera,
    Save,
} from "lucide-react";

import {
    type FormEvent,
    useState,
} from "react";

import "./equipment-form.css";
import type {EquipmentType} from "../../services/equipment/IEquipment.interfaces.ts";
import {AdminButton} from "../../components/Button/AdminButton.tsx";

export interface EquipmentFormValues {
    name: string;
    type: EquipmentType;
}

interface EquipmentFormProps {
    mode: "create" | "edit";

    initialValues?: EquipmentFormValues;

    loading?: boolean;

    serverError?: string | null;

    onSubmit: (
        values: EquipmentFormValues,
    ) => void | Promise<void>;

    onCancel: () => void;
}

const DEFAULT_VALUES: EquipmentFormValues = {
    name: "",
    type: "camera",
};

export function EquipmentForm({
                                  mode,
                                  initialValues = DEFAULT_VALUES,
                                  loading = false,
                                  serverError = null,
                                  onSubmit,
                                  onCancel,
                              }: EquipmentFormProps) {
    const [values, setValues] =
        useState<EquipmentFormValues>(
            initialValues,
        );

    const [nameError, setNameError] =
        useState<string | null>(null);

    const updateType = (
        type: EquipmentType,
    ) => {
        setValues(
            (currentValues) => ({
                ...currentValues,
                type,
            }),
        );
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        const trimmedName =
            values.name.trim();

        if (!trimmedName) {
            setNameError(
                "El nombre del equipo es obligatorio.",
            );

            return;
        }

        if (trimmedName.length > 100) {
            setNameError(
                "El nombre no puede superar los 100 caracteres.",
            );

            return;
        }

        setNameError(null);

        await onSubmit({
            name: trimmedName,
            type: values.type,
        });
    };

    return (
        <form
            className="equipmentForm"
            onSubmit={handleSubmit}
            noValidate
        >
            <div className="equipmentForm__section">
                <div className="equipmentForm__sectionHeader">
                    <h2 className="equipmentForm__sectionTitle">
                        Información del equipo
                    </h2>

                    <p className="equipmentForm__sectionDescription">
                        Indica el nombre y selecciona
                        si se trata de una cámara o de
                        un objetivo.
                    </p>
                </div>

                <div className="equipmentForm__field">
                    <label
                        className="equipmentForm__label"
                        htmlFor="equipment-name"
                    >
                        Nombre
                    </label>

                    <input
                        id="equipment-name"
                        className={[
                            "equipmentForm__input",
                            nameError
                                ? "equipmentForm__input--error"
                                : "",
                        ]
                            .filter(Boolean)
                            .join(" ")}
                        type="text"
                        name="name"
                        value={values.name}
                        maxLength={100}
                        placeholder="Ej. Sony A7 IV"
                        disabled={loading}
                        autoComplete="off"
                        onChange={(event) => {
                            setValues(
                                (
                                    currentValues,
                                ) => ({
                                    ...currentValues,

                                    name:
                                    event
                                        .target
                                        .value,
                                }),
                            );

                            if (nameError) {
                                setNameError(
                                    null,
                                );
                            }
                        }}
                    />

                    {nameError && (
                        <span className="equipmentForm__fieldError">
                            {nameError}
                        </span>
                    )}
                </div>

                <fieldset
                    className="equipmentForm__typeFieldset"
                    disabled={loading}
                >
                    <legend className="equipmentForm__label">
                        Tipo de equipo
                    </legend>

                    <div className="equipmentForm__typeGrid">
                        <label
                            className={[
                                "equipmentForm__typeOption",

                                values.type ===
                                "camera"
                                    ? "equipmentForm__typeOption--selected"
                                    : "",
                            ]
                                .filter(Boolean)
                                .join(" ")}
                        >
                            <input
                                className="equipmentForm__typeRadio"
                                type="radio"
                                name="type"
                                value="camera"
                                checked={
                                    values.type ===
                                    "camera"
                                }
                                onChange={() =>
                                    updateType(
                                        "camera",
                                    )
                                }
                            />

                            <span className="equipmentForm__typeIcon">
                                <Camera
                                    size={23}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </span>

                            <span className="equipmentForm__typeContent">
                                <strong>
                                    Cámara
                                </strong>

                                <span>
                                    Cuerpos de cámara
                                    disponibles.
                                </span>
                            </span>
                        </label>

                        <label
                            className={[
                                "equipmentForm__typeOption",

                                values.type ===
                                "objective"
                                    ? "equipmentForm__typeOption--selected"
                                    : "",
                            ]
                                .filter(Boolean)
                                .join(" ")}
                        >
                            <input
                                className="equipmentForm__typeRadio"
                                type="radio"
                                name="type"
                                value="objective"
                                checked={
                                    values.type ===
                                    "objective"
                                }
                                onChange={() =>
                                    updateType(
                                        "objective",
                                    )
                                }
                            />

                            <span className="equipmentForm__typeIcon">
                                <Aperture
                                    size={23}
                                    strokeWidth={1.8}
                                    aria-hidden="true"
                                />
                            </span>

                            <span className="equipmentForm__typeContent">
                                <strong>
                                    Objetivo
                                </strong>

                                <span>
                                    Lentes y objetivos
                                    disponibles.
                                </span>
                            </span>
                        </label>
                    </div>
                </fieldset>

                {serverError && (
                    <div
                        className="equipmentForm__serverError"
                        role="alert"
                    >
                        {serverError}
                    </div>
                )}
            </div>

            <div className="equipmentForm__footer">
                <AdminButton
                    type="button"
                    variant="secondary"
                    disabled={loading}
                    onClick={
                        onCancel
                    }
                >
                    Cancelar
                </AdminButton>

                <AdminButton
                    type="submit"
                    variant="primary"
                    icon={Save}
                    loading={loading}
                    disabled={loading}
                >
                    {mode === "create"
                        ? "Crear equipo"
                        : "Guardar cambios"}
                </AdminButton>
            </div>
        </form>
    );
}