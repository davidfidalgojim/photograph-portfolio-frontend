import {
    FolderPlus,
} from "lucide-react";
import {
    useNavigate,
} from "react-router-dom";

import {
    useCreateCategory,
} from "../../hooks/useCreateCategory.ts";

import "./category-form-page.css";
import {CategoryForm, type CategoryFormValues} from "./form/category-form.tsx";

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

    return "No se ha podido crear la categoría.";
}

export function CreateCategory() {
    const navigate = useNavigate();

    const {
        createCategory,
        loading,
        error,
        clearError,
    } = useCreateCategory();

    const handleSubmit = async (
        values: CategoryFormValues,
    ) => {
        clearError();

        try {
            const category =
                await createCategory(values);

            if (!category) {
                return;
            }

            navigate(
                "/admin/categories",
            );
        } catch {
            /*
             * El hook ya almacena el error.
             */
        }
    };

    return (
        <main className="categoryFormPage">
            <div className="categoryFormPage__container">
                <header className="categoryFormPage__header">
                    <div className="categoryFormPage__heading">
                        <span className="categoryFormPage__eyebrow">
                            Administración · Categorías
                        </span>

                        <h1 className="categoryFormPage__title">
                            Crear categoría
                        </h1>

                        <p className="categoryFormPage__description">
                            Añade una nueva categoría indicando
                            sus nombres en español e inglés y el
                            icono de Lucide que la representará.
                        </p>
                    </div>

                    <span
                        className="categoryFormPage__headerIcon"
                        aria-hidden="true"
                    >
                        <FolderPlus
                            size={24}
                            strokeWidth={1.9}
                        />
                    </span>
                </header>

                <CategoryForm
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
                            "/admin/categories",
                        )
                    }
                />
            </div>
        </main>
    );
}