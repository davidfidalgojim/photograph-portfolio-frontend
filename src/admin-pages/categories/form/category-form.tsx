import {
    ArrowLeft,
    Check,
    CircleHelp,
    icons,
    Save,
    Shapes,
    type LucideIcon,
} from "lucide-react";
import {
    type FormEvent,
    useMemo,
    useState,
} from "react";

import "./category-form.css";
import {Input} from "../../../components/Input/Input.tsx";
import {AdminButton} from "../../../components/Button/AdminButton.tsx";

export interface CategoryFormValues {
    name_esp: string;
    name_eng: string;
    lucide_icon: string;
}

interface CategoryFormProps {
    mode: "create" | "edit";

    initialValues?: CategoryFormValues;

    loading?: boolean;

    serverError?: string | null;

    onSubmit: (
        values: CategoryFormValues,
    ) => void | Promise<void>;

    onCancel: () => void;
}

interface CategoryFormErrors {
    name_esp?: string;
    name_eng?: string;
    lucide_icon?: string;
}

const EMPTY_VALUES: CategoryFormValues = {
    name_esp: "",
    name_eng: "",
    lucide_icon: "",
};

const LUCIDE_GUIDE_URL =
    "/documents/guia_nombre_icono_lucide.pdf";

export function CategoryForm({
                                 mode,
                                 initialValues = EMPTY_VALUES,
                                 loading = false,
                                 serverError,
                                 onSubmit,
                                 onCancel,
                             }: CategoryFormProps) {
    const [
        values,
        setValues,
    ] = useState<CategoryFormValues>(
        initialValues,
    );

    const [
        errors,
        setErrors,
    ] = useState<CategoryFormErrors>({});

    const SelectedIcon = useMemo(() => {
        const iconName =
            values.lucide_icon.trim();

        if (!iconName) {
            return Shapes;
        }

        const Icon =
            icons[
                iconName as keyof typeof icons
                ] as LucideIcon | undefined;

        return Icon ?? Shapes;
    }, [values.lucide_icon]);

    const iconExists = useMemo(() => {
        const iconName =
            values.lucide_icon.trim();

        if (!iconName) {
            return false;
        }

        return Boolean(
            icons[
                iconName as keyof typeof icons
                ],
        );
    }, [values.lucide_icon]);

    const validate = () => {
        const nextErrors: CategoryFormErrors =
            {};

        if (!values.name_esp.trim()) {
            nextErrors.name_esp =
                "El nombre en español es obligatorio.";
        }

        if (!values.name_eng.trim()) {
            nextErrors.name_eng =
                "El nombre en inglés es obligatorio.";
        }

        if (!values.lucide_icon.trim()) {
            nextErrors.lucide_icon =
                "Debes indicar un icono de Lucide.";
        } else if (!iconExists) {
            nextErrors.lucide_icon =
                "No existe ningún icono de Lucide con ese nombre.";
        }

        setErrors(nextErrors);

        return (
            Object.keys(nextErrors).length ===
            0
        );
    };

    const handleChange = (
        field: keyof CategoryFormValues,
        value: string,
    ) => {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));

        setErrors((current) => ({
            ...current,
            [field]: undefined,
        }));
    };

    const handleSubmit = async (
        event: FormEvent<HTMLFormElement>,
    ) => {
        event.preventDefault();

        if (!validate() || loading) {
            return;
        }

        await onSubmit({
            name_esp:
                values.name_esp.trim(),

            name_eng:
                values.name_eng.trim(),

            lucide_icon:
                values.lucide_icon.trim(),
        });
    };

    const isEdit =
        mode === "edit";

    return (
        <form
            className="categoryForm"
            onSubmit={handleSubmit}
            noValidate
        >
            <div className="categoryForm__fields">
                <div className="categoryForm__namesGrid">
                    <Input
                        id="name_esp"
                        name="name_esp"
                        label="Nombre en español"
                        placeholder="Ej. Algoritmos"
                        value={values.name_esp}
                        onChange={(event) =>
                            handleChange(
                                "name_esp",
                                event.target.value,
                            )
                        }
                        error={errors.name_esp}
                        disabled={loading}
                        autoComplete="off"
                        maxLength={100}
                    />

                    <Input
                        id="name_eng"
                        name="name_eng"
                        label="Nombre en inglés"
                        placeholder="Ej. Algorithms"
                        value={values.name_eng}
                        onChange={(event) =>
                            handleChange(
                                "name_eng",
                                event.target.value,
                            )
                        }
                        error={errors.name_eng}
                        disabled={loading}
                        autoComplete="off"
                        maxLength={100}
                    />
                </div>

                <div className="categoryForm__iconSection">
                    <div className="categoryForm__iconInput">
                        <a
                            className="categoryForm__iconHelp"
                            href={LUCIDE_GUIDE_URL}
                            target="_blank"
                            rel="noopener noreferrer"
                            aria-label="Abrir guía de iconos Lucide en una nueva pestaña"
                            title="Ver guía de iconos Lucide"
                        >
                            <CircleHelp
                                size={18}
                                strokeWidth={2}
                                aria-hidden="true"
                            />
                        </a>

                        <Input
                            id="lucide_icon"
                            name="lucide_icon"
                            label="Icono de Lucide"
                            placeholder="Ej. Code2"
                            value={
                                values.lucide_icon
                            }
                            onChange={(event) =>
                                handleChange(
                                    "lucide_icon",
                                    event.target.value,
                                )
                            }
                            error={
                                errors.lucide_icon
                            }
                            hint="Introduce el nombre exacto de un icono de lucide-react. En caso de no saber como hacerlo, pulsa el icono de ayuda (?) de arriba"
                            disabled={loading}
                            autoComplete="off"
                            maxLength={100}
                        />
                    </div>

                    <div className="categoryForm__iconPreview">
                        <span className="categoryForm__previewLabel">
                            Vista previa
                        </span>

                        <div
                            className={`categoryForm__preview ${
                                iconExists
                                    ? "categoryForm__preview--valid"
                                    : ""
                            }`}
                        >
                            <span className="categoryForm__previewIcon">
                                <SelectedIcon
                                    size={25}
                                    strokeWidth={1.9}
                                    aria-hidden="true"
                                />
                            </span>

                            <div className="categoryForm__previewInfo">
                                <strong>
                                    {values.lucide_icon.trim() ||
                                        "Sin icono"}
                                </strong>

                                <span>
                                    {iconExists
                                        ? "Icono válido"
                                        : "Introduce un icono válido"}
                                </span>
                            </div>

                            {iconExists && (
                                <Check
                                    className="categoryForm__previewCheck"
                                    size={18}
                                    strokeWidth={2.2}
                                    aria-hidden="true"
                                />
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {serverError && (
                <div
                    className="categoryForm__error"
                    role="alert"
                >
                    <strong>
                        No se ha podido guardar la categoría
                    </strong>

                    <span>
                        {serverError}
                    </span>
                </div>
            )}

            <div className="categoryForm__actions">
                <AdminButton
                    type="button"
                    variant="secondary"
                    icon={ArrowLeft}
                    onClick={onCancel}
                    disabled={loading}
                >
                    Cancelar
                </AdminButton>

                <AdminButton
                    type="submit"
                    variant="primary"
                    icon={
                        isEdit
                            ? Save
                            : Shapes
                    }
                    loading={loading}
                >
                    {isEdit
                        ? "Guardar cambios"
                        : "Crear categoría"}
                </AdminButton>
            </div>
        </form>
    );
}