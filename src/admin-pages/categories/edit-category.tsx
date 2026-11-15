
import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    CircleAlert,
    LoaderCircle,
    Pencil,
    RefreshCcw,
} from "lucide-react";

import {
    useLocation,
    useNavigate,
    useParams,
} from "react-router-dom";

import { AdminButton } from "../../newComponentes/Button/AdminButton";

import "./CategoryFormPage.scss";
import {
    type Category,
    getCategoryById,
    updateCategory,
    uploadCategoryCover
} from "../../services/categories/categoryService.ts";
import {CategoryForm, type CategoryFormSubmitValues} from "./form/category-form.tsx";

interface LocationState {
    creationWarning?: string;
}

export function EditCategory() {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const location = useLocation();

    const initialWarning =
        (location.state as LocationState | null)
            ?.creationWarning ?? null;

    const categoryId = Number(id);

    const [category, setCategory] =
        useState<Category | null>(null);

    const [loading, setLoading] = useState(true);
    const [updating, setUpdating] = useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const [saveError, setSaveError] =
        useState<string | null>(initialWarning);

    const loadCategory = useCallback(async (
        signal?: AbortSignal
    ) => {
        if (!Number.isInteger(categoryId) || categoryId <= 0) {
            setError("El identificador de categoría no es válido.");
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const data = await getCategoryById(
                categoryId,
                signal
            );

            if (!signal?.aborted) {
                setCategory(data);
            }
        } catch (err) {
            if (signal?.aborted) return;

            setError(
                err instanceof Error
                    ? err.message
                    : "No se ha podido cargar la categoría."
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, [categoryId]);

    useEffect(() => {
        const controller = new AbortController();

        void loadCategory(controller.signal);

        return () => {
            controller.abort();
        };
    }, [loadCategory]);

    async function handleSubmit({
                                    values,
                                    coverFile,
                                }: CategoryFormSubmitValues) {
        if (!category || updating) return;

        setUpdating(true);
        setSaveError(null);

        try {
            if (coverFile) {
                await uploadCategoryCover(
                    category.id,
                    coverFile
                );
            }

            await updateCategory(category.id, values);

            navigate("/admin/categories");
        } catch (err) {
            setSaveError(
                err instanceof Error
                    ? err.message
                    : "No se han podido guardar los cambios."
            );
        } finally {
            setUpdating(false);
        }
    }

    if (loading) {
        return (
            <main className="categoryFormPage">
                <div className="categoryFormPage__container">
                    <div className="categoryFormPage__state">
                        <LoaderCircle
                            size={29}
                            className="categoryFormPage__spinner"
                            aria-hidden="true"
                        />

                        <h1>Cargando categoría</h1>

                        <p>
                            Estamos obteniendo la información
                            de la categoría.
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    if (error || !category) {
        return (
            <main className="categoryFormPage">
                <div className="categoryFormPage__container">
                    <div className="categoryFormPage__state">
                        <CircleAlert
                            size={31}
                            aria-hidden="true"
                        />

                        <h1>
                            No se ha podido cargar la categoría
                        </h1>

                        <p>
                            {error ??
                                "La categoría no está disponible."}
                        </p>

                        <div className="categoryFormPage__stateActions">
                            <AdminButton
                                variant="secondary"
                                icon={RefreshCcw}
                                onClick={() =>
                                    void loadCategory()
                                }
                            >
                                Reintentar
                            </AdminButton>

                            <AdminButton
                                variant="ghost"
                                onClick={() =>
                                    navigate("/admin/categories")
                                }
                            >
                                Volver a categorías
                            </AdminButton>
                        </div>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="categoryFormPage">
            <div className="categoryFormPage__container">
                <header className="categoryFormPage__header">
                    <div>
            <span className="categoryFormPage__eyebrow">
              ADMINISTRACIÓN / CATEGORÍAS
            </span>

                        <h1 className="categoryFormPage__title">
                            Editar categoría
                        </h1>

                        <p className="categoryFormPage__description">
                            Modifica los datos, la portada y la
                            visibilidad de{" "}
                            <strong>{category.name_esp}</strong>.
                        </p>
                    </div>

                    <span className="categoryFormPage__headerIcon">
            <Pencil
                size={23}
                strokeWidth={1.8}
                aria-hidden="true"
            />
          </span>
                </header>

                <CategoryForm
                    key={category.id}
                    mode="edit"
                    category={category}
                    loading={updating}
                    serverError={saveError}
                    onSubmit={handleSubmit}
                    onCancel={() =>
                        navigate("/admin/categories")
                    }
                />
            </div>
        </main>
    );
}
