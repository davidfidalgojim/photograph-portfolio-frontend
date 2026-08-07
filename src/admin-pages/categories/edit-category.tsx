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

import {
    useCategoryById,
} from "../../hooks/useCategoryById.ts";

import {
    useUpdateCategory,
} from "../../hooks/useUpdateCategory.ts";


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

    return "Ha ocurrido un error inesperado.";
}

export function EditCategory() {
    const { id } =
        useParams<{ id: string }>();

    const navigate =
        useNavigate();

    const {
        category,
        loading: loadingCategory,
        error: categoryError,
        reloadCategory,
    } = useCategoryById(id);

    const {
        updateCategory,
        loading: updating,
        error: updateError,
        clearError:
            clearUpdateError,
    } = useUpdateCategory();

    const handleSubmit = async (
        values: CategoryFormValues,
    ) => {
        if (!id) {
            return;
        }

        clearUpdateError();

        try {
            const updatedCategory =
                await updateCategory(
                    id,
                    values,
                );

            if (!updatedCategory) {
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

    if (loadingCategory) {
        return (
            <main className="categoryFormPage">
                <div className="categoryFormPage__container">
                    <div className="categoryFormPage__state">
                        <span
                            className="categoryFormPage__stateIcon categoryFormPage__stateIcon--spin"
                            aria-hidden="true"
                        >
                            <LoaderCircle
                                size={24}
                                strokeWidth={2}
                            />
                        </span>

                        <h1 className="categoryFormPage__stateTitle">
                            Cargando categoría
                        </h1>

                        <p className="categoryFormPage__stateText">
                            Estamos obteniendo la información
                            de la categoría.
                        </p>
                    </div>
                </div>
            </main>
        );
    }

    if (
        categoryError ||
        !category
    ) {
        return (
            <main className="categoryFormPage">
                <div className="categoryFormPage__container">
                    <div className="categoryFormPage__state">
                        <span
                            className="categoryFormPage__stateIcon"
                            aria-hidden="true"
                        >
                            <CircleAlert
                                size={24}
                                strokeWidth={2}
                            />
                        </span>

                        <h1 className="categoryFormPage__stateTitle">
                            No se ha podido cargar la categoría
                        </h1>

                        <p className="categoryFormPage__stateText">
                            {getErrorMessage(
                                    categoryError,
                                ) ??
                                "La categoría solicitada no existe o no está disponible."}
                        </p>

                        <AdminButton
                            variant="secondary"
                            onClick={() =>
                                void reloadCategory()
                            }
                        >
                            Reintentar
                        </AdminButton>

                        <AdminButton
                            variant="ghost"
                            onClick={() =>
                                navigate(
                                    "/admin/categories",
                                )
                            }
                        >
                            Volver a categorías
                        </AdminButton>
                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="categoryFormPage">
            <div className="categoryFormPage__container">
                <header className="categoryFormPage__header">
                    <div className="categoryFormPage__heading">
                        <span className="categoryFormPage__eyebrow">
                            Administración · Categorías
                        </span>

                        <h1 className="categoryFormPage__title">
                            Editar categoría
                        </h1>

                        <p className="categoryFormPage__description">
                            Modifica los datos de la categoría{" "}
                            <strong>
                                {category.name_esp}
                            </strong>
                            .
                        </p>
                    </div>

                    <span
                        className="categoryFormPage__headerIcon"
                        aria-hidden="true"
                    >
                        <Pencil
                            size={23}
                            strokeWidth={1.9}
                        />
                    </span>
                </header>

                <CategoryForm
                    key={category.id}
                    mode="edit"
                    initialValues={{
                        name_esp:
                        category.name_esp,

                        name_eng:
                        category.name_eng,

                        lucide_icon:
                        category.lucide_icon,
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
                            "/admin/categories",
                        )
                    }
                />
            </div>
        </main>
    );
}