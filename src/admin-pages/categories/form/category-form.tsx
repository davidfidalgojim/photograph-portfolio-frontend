
import {
    useEffect,
    useRef,
    useState,
    type ChangeEvent,
    type DragEvent,
    type FormEvent,
} from "react";

import {
    ArrowLeft,
    Check,
    ImagePlus,
    Save,
    Trash2,
    UploadCloud,
} from "lucide-react";

import "./category-form.scss";
import {Input} from "../../../newComponentes/Input/Input.tsx";
import type {ICategory, ICreateCategoryRequest} from "../../../services/categories/ICategory.interfaces.ts";
import {AdminButton} from "../../../newComponentes/Button/AdminButton.tsx";

export type CategoryFormValues =
    Required<ICreateCategoryRequest>;

export interface CategoryFormSubmitValues {
    values: CategoryFormValues;
    coverFile: File | null;
}

interface CategoryFormProps {
    mode: "create" | "edit";
    category?: ICategory;
    loading?: boolean;
    serverError?: string | null;
    onSubmit: (
        data: CategoryFormSubmitValues
    ) => void | Promise<void>;
    onCancel: () => void;
}

interface CategoryFormErrors {
    name_esp?: string;
    name_eng?: string;
    cover?: string;
}

const INITIAL_VALUES: CategoryFormValues = {
    name_esp: "",
    name_eng: "",
    isOnLanding: false,
};

const ALLOWED_TYPES = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
];

const MAX_FILE_SIZE = 15 * 1024 * 1024;

export function CategoryForm({
                                 mode,
                                 category,
                                 loading = false,
                                 serverError = null,
                                 onSubmit,
                                 onCancel,
                             }: CategoryFormProps) {
    const [values, setValues] = useState<CategoryFormValues>(
        () =>
            category
                ? {
                    name_esp: category.name_esp,
                    name_eng: category.name_eng,
                    isOnLanding: category.isOnLanding,
                }
                : { ...INITIAL_VALUES }
    );

    const [errors, setErrors] =
        useState<CategoryFormErrors>({});

    const [coverFile, setCoverFile] =
        useState<File | null>(null);

    const [previewUrl, setPreviewUrl] =
        useState<string | null>(null);

    const [dragging, setDragging] = useState(false);

    const fileInputRef = useRef<HTMLInputElement>(null);

    useEffect(() => {
        if (!coverFile) {
            setPreviewUrl(null);
            return;
        }

        const url = URL.createObjectURL(coverFile);

        setPreviewUrl(url);

        return () => {
            URL.revokeObjectURL(url);
        };
    }, [coverFile]);

    const currentCover =
        previewUrl ?? category?.coverImageUrl ?? null;

    const hasExistingCover =
        Boolean(category?.coverImageUrl);

    const isEdit = mode === "edit";

    function updateName(
        field: "name_esp" | "name_eng",
        value: string
    ) {
        setValues((current) => ({
            ...current,
            [field]: value,
        }));

        setErrors((current) => ({
            ...current,
            [field]: undefined,
        }));
    }

    function validateFile(file: File): string | null {
        if (!ALLOWED_TYPES.includes(file.type)) {
            return "Utiliza una imagen JPEG, PNG, WebP o AVIF.";
        }

        if (file.size > MAX_FILE_SIZE) {
            return "La fotografía no puede superar los 15 MB.";
        }

        return null;
    }

    function selectFile(file: File | null) {
        if (!file || loading) return;

        const fileError = validateFile(file);

        if (fileError) {
            setErrors((current) => ({
                ...current,
                cover: fileError,
            }));

            return;
        }

        setCoverFile(file);

        setErrors((current) => ({
            ...current,
            cover: undefined,
        }));
    }

    function handleFileChange(
        event: ChangeEvent<HTMLInputElement>
    ) {
        selectFile(event.target.files?.[0] ?? null);

        event.target.value = "";
    }

    function handleDrop(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();

        setDragging(false);

        if (loading) return;

        selectFile(event.dataTransfer.files?.[0] ?? null);
    }

    function handleDragOver(event: DragEvent<HTMLDivElement>) {
        event.preventDefault();

        if (!loading) {
            setDragging(true);
        }
    }

    function handleDragLeave(event: DragEvent<HTMLDivElement>) {
        if (
            !event.currentTarget.contains(
                event.relatedTarget as Node | null
            )
        ) {
            setDragging(false);
        }
    }

    function discardSelectedFile() {
        setCoverFile(null);

        setErrors((current) => ({
            ...current,
            cover: undefined,
        }));

        if (fileInputRef.current) {
            fileInputRef.current.value = "";
        }
    }

    function toggleLanding() {
        if (loading) return;

        setValues((current) => ({
            ...current,
            isOnLanding: !current.isOnLanding,
        }));

        setErrors((current) => ({
            ...current,
            cover: undefined,
        }));
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (loading) return;

        const nextErrors: CategoryFormErrors = {};

        if (!values.name_esp.trim()) {
            nextErrors.name_esp =
                "El nombre en español es obligatorio.";
        }

        if (!values.name_eng.trim()) {
            nextErrors.name_eng =
                "El nombre en inglés es obligatorio.";
        }

        if (
            values.isOnLanding &&
            !coverFile &&
            !hasExistingCover
        ) {
            nextErrors.cover =
                "Debes añadir una portada para mostrar la categoría en la landing.";
        }

        setErrors(nextErrors);

        if (Object.keys(nextErrors).length > 0) {
            return;
        }

        await onSubmit({
            values: {
                name_esp: values.name_esp.trim(),
                name_eng: values.name_eng.trim(),
                isOnLanding: values.isOnLanding,
            },
            coverFile,
        });
    }

    return (
        <form
            className="categoryForm"
            onSubmit={handleSubmit}
            noValidate
            aria-busy={loading}
        >
            <section className="categoryForm__panel">
                <div className="categoryForm__panelHeader">
                    <div className="categoryForm__panelHeading">
            <span className="categoryForm__step">
              01
            </span>

                        <div>
                            <h2>Información de la categoría</h2>

                            <p>
                                Los nombres que aparecerán en tu portfolio.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="categoryForm__namesGrid">
                    <Input
                        id="category-name-esp"
                        name="name_esp"
                        type="text"
                        label="Nombre en español"
                        placeholder="Ej. Camiones y circuitos"
                        value={values.name_esp}
                        error={errors.name_esp}
                        disabled={loading}
                        autoComplete="off"
                        maxLength={100}
                        required
                        onChange={(event) =>
                            updateName(
                                "name_esp",
                                event.target.value
                            )
                        }
                    />

                    <Input
                        id="category-name-eng"
                        name="name_eng"
                        type="text"
                        label="Nombre en inglés"
                        placeholder="Ej. Trucks and circuits"
                        value={values.name_eng}
                        error={errors.name_eng}
                        disabled={loading}
                        autoComplete="off"
                        maxLength={100}
                        required
                        onChange={(event) =>
                            updateName(
                                "name_eng",
                                event.target.value
                            )
                        }
                    />
                </div>
            </section>

            <section className="categoryForm__panel">
                <div className="categoryForm__panelHeader">
                    <div className="categoryForm__panelHeading">
            <span className="categoryForm__step">
              02
            </span>

                        <div>
                            <h2>Fotografía de portada</h2>

                            <p>
                                Imagen que representará esta categoría
                                en la página principal.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="categoryForm__coverLayout">
                    <div className="categoryForm__coverPreview">
                        {currentCover ? (
                            <img
                                src={currentCover}
                                alt={`Portada de ${values.name_esp || "la categoría"}`}
                            />
                        ) : (
                            <div className="categoryForm__coverPlaceholder">
                                <ImagePlus
                                    size={31}
                                    strokeWidth={1.5}
                                    aria-hidden="true"
                                />

                                <span>Sin portada</span>
                            </div>
                        )}
                    </div>

                    <div className="categoryForm__coverSettings">
                        <div className="categoryForm__coverInfo">
                            <strong>
                                {coverFile
                                    ? "Nueva fotografía seleccionada"
                                    : hasExistingCover
                                        ? "Fotografía actual"
                                        : "Añade una fotografía"}
                            </strong>

                            <p>
                                Para conseguir un buen resultado,
                                utiliza una fotografía vertical
                                de 900 × 1200 píxeles.
                            </p>
                        </div>

                        <div
                            className={[
                                "categoryForm__dropzone",
                                dragging
                                    ? "categoryForm__dropzone--active"
                                    : "",
                                loading
                                    ? "categoryForm__dropzone--disabled"
                                    : "",
                            ]
                                .filter(Boolean)
                                .join(" ")}
                            onDragOver={handleDragOver}
                            onDragLeave={handleDragLeave}
                            onDrop={handleDrop}
                        >
              <span className="categoryForm__dropIcon">
                <UploadCloud
                    size={24}
                    strokeWidth={1.7}
                    aria-hidden="true"
                />
              </span>

                            <strong>
                                Arrastra aquí tu fotografía
                            </strong>

                            <span>
                O selecciónala desde tu dispositivo
              </span>

                            <button
                                type="button"
                                className="categoryForm__chooseButton"
                                disabled={loading}
                                onClick={() =>
                                    fileInputRef.current?.click()
                                }
                            >
                                Seleccionar fotografía
                            </button>

                            <span className="categoryForm__fileHint">
                JPG, PNG, WebP o AVIF · Máximo 15 MB
              </span>
                        </div>

                        <input
                            ref={fileInputRef}
                            id="category-cover-file"
                            className="categoryForm__fileInput"
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            tabIndex={-1}
                            disabled={loading}
                            onChange={handleFileChange}
                        />

                        {coverFile && (
                            <div className="categoryForm__selectedFile">
                                <div className="categoryForm__selectedFileInfo">
                                    <Check
                                        size={16}
                                        aria-hidden="true"
                                    />

                                    <span>{coverFile.name}</span>
                                </div>

                                <button
                                    type="button"
                                    aria-label="Descartar fotografía seleccionada"
                                    disabled={loading}
                                    onClick={discardSelectedFile}
                                >
                                    <Trash2
                                        size={16}
                                        strokeWidth={1.8}
                                        aria-hidden="true"
                                    />
                                </button>
                            </div>
                        )}

                        {errors.cover && (
                            <p
                                className="categoryForm__fieldError"
                                role="alert"
                            >
                                {errors.cover}
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <section className="categoryForm__panel">
                <div className="categoryForm__panelHeader">
                    <div className="categoryForm__panelHeading">
            <span className="categoryForm__step">
              03
            </span>

                        <div>
                            <h2>Visibilidad</h2>

                            <p>
                                Configura su aparición en la página principal.
                            </p>
                        </div>
                    </div>
                </div>

                <label className="categoryForm__visibility">
          <span className="categoryForm__visibilityText">
            <strong>
              Mostrar en la landing
            </strong>

            <span>
              La categoría aparecerá en la sección
              de categorías destacadas.
            </span>
          </span>

                    <input
                        type="checkbox"
                        checked={values.isOnLanding}
                        disabled={loading}
                        onChange={toggleLanding}
                    />

                    <span
                        className="categoryForm__switch"
                        aria-hidden="true"
                    />
                </label>

                <p className="categoryForm__visibilityNote">
                    Las categorías no destacadas seguirán
                    disponibles para clasificar reportajes.
                </p>
            </section>

            {serverError && (
                <div
                    className="categoryForm__error"
                    role="alert"
                >
                    <strong>
                        No se han podido guardar los cambios
                    </strong>

                    <span>{serverError}</span>
                </div>
            )}

            <div className="categoryForm__actions">
                <AdminButton
                    type="button"
                    variant="secondary"
                    icon={ArrowLeft}
                    disabled={loading}
                    onClick={onCancel}
                >
                    Cancelar
                </AdminButton>

                <AdminButton
                    type="submit"
                    variant="primary"
                    icon={Save}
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
