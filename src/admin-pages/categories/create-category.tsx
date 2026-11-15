
import { useState } from "react";
import { FolderPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";

import "./CategoryFormPage.scss";
import {createCategory, updateCategory, uploadCategoryCover} from "../../services/categories/categoryService.ts";
import {CategoryForm, type CategoryFormSubmitValues} from "./form/category-form.tsx";

export function CreateCategory() {
    const navigate = useNavigate();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleSubmit({
                                    values,
                                    coverFile,
                                }: CategoryFormSubmitValues) {
        if (loading) return;

        setLoading(true);
        setError(null);

        let createdId: number | null = null;

        try {
            const category = await createCategory({
                ...values,
                isOnLanding: coverFile
                    ? false
                    : values.isOnLanding,
            });

            createdId = category.id;

            if (coverFile) {
                await uploadCategoryCover(
                    category.id,
                    coverFile
                );
            }

            if (coverFile && values.isOnLanding) {
                await updateCategory(category.id, {
                    isOnLanding: true,
                });
            }

            navigate("/admin/categories");
        } catch (err) {
            const message =
                err instanceof Error
                    ? err.message
                    : "No se ha podido crear la categoría.";

            if (createdId !== null) {
                navigate(
                    `/admin/categories/${createdId}/edit`,
                    {
                        replace: true,
                        state: {
                            creationWarning:
                                `La categoría se ha creado, pero no se ha completado la configuración de su portada o publicación. ${message}`,
                        },
                    }
                );
                return;
            }

            setError(message);
        } finally {
            setLoading(false);
        }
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
                            Crear categoría
                        </h1>

                        <p className="categoryFormPage__description">
                            Añade una nueva categoría, configura
                            su fotografía y decide si quieres
                            mostrarla en la página principal.
                        </p>
                    </div>

                    <span className="categoryFormPage__headerIcon">
            <FolderPlus
                size={24}
                strokeWidth={1.8}
                aria-hidden="true"
            />
          </span>
                </header>

                <CategoryForm
                    mode="create"
                    loading={loading}
                    serverError={error}
                    onSubmit={handleSubmit}
                    onCancel={() =>
                        navigate("/admin/categories")
                    }
                />
            </div>
        </main>
    );
}
