import {
    FolderPlus,
    icons,
    Pencil,
    Shapes,
    Trash2,
    type LucideIcon, RefreshCcw,
} from "lucide-react";
import {
    useCallback,
    useMemo,
} from "react";
import {
    useNavigate,
} from "react-router-dom";

import "./categories-admin.css";

import {
    useCategories,
} from "../../hooks/useCategories.ts";

import {
    useDeleteCategory,
} from "../../hooks/useDeleteCategory.ts";

import type {
    ICategory,
} from "../../services/categories/ICategory.interfaces.ts";

import {
    AdminTable,
    type AdminTableColumn,
} from "../../components/Table/adminTable.tsx";

import {
    AdminButton,
} from "../../components/Button/AdminButton.tsx";

function CategoryLucideIcon({
                                name,
                            }: {
    name: string;
}) {
    const Icon =
        icons[
            name as keyof typeof icons
            ] as LucideIcon | undefined;

    const ResolvedIcon =
        Icon ?? Shapes;

    return (
        <span
            className="categoriesAdmin__categoryIcon"
            title={name}
        >
            <ResolvedIcon
                size={19}
                strokeWidth={1.9}
                aria-hidden="true"
            />
        </span>
    );
}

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

export function CategoriesAdmin() {
    const navigate = useNavigate();

    const {
        categories,
        loading,
        error: categoriesError,
        reloadCategories,
    } = useCategories();

    const {
        deleteCategory,
        deletingId,
        error: deleteError,
        clearError: clearDeleteError,
    } = useDeleteCategory();

    /*
     * Convertimos explícitamente los errores
     * a booleanos.
     *
     * Esto evita:
     *
     * TS2322: Type unknown is not assignable
     * to type ReactNode
     */
    const hasCategoriesError =
        Boolean(categoriesError);

    const hasDeleteError =
        Boolean(deleteError);

    const handleDelete =
        useCallback(
            async (
                category: ICategory,
            ) => {
                const confirmed =
                    window.confirm(
                        `¿Seguro que quieres eliminar la categoría "${category.name_esp}"?`,
                    );

                if (!confirmed) {
                    return;
                }

                clearDeleteError();

                try {
                    await deleteCategory(
                        category.id,
                    );

                    await reloadCategories();
                } catch {
                    /*
                     * El error ya queda almacenado
                     * dentro de useDeleteCategory.
                     */
                }
            },
            [
                clearDeleteError,
                deleteCategory,
                reloadCategories,
            ],
        );

    const columns =
        useMemo<
            AdminTableColumn<ICategory>[]
        >(
            () => [
                {
                    id: "id",
                    header: "ID",
                    width: "72px",

                    render: (
                        category: ICategory,
                    ) => (
                        <span className="adminTable__id">
                            #{category.id}
                        </span>
                    ),
                },

                {
                    id: "icon",
                    header: "Icono",
                    width: "90px",
                    align: "center",

                    render: (
                        category: ICategory,
                    ) => (
                        <div className="categoriesAdmin__iconCell">
                            <CategoryLucideIcon
                                name={
                                    category.lucide_icon
                                }
                            />
                        </div>
                    ),
                },

                {
                    id: "spanish",
                    header:
                        "Nombre en español",

                    render: (
                        category: ICategory,
                    ) => (
                        <div className="categoriesAdmin__name">
                            <strong className="adminTable__primaryText">
                                {
                                    category.name_esp
                                }
                            </strong>

                            <span className="categoriesAdmin__language">
                                ES
                            </span>
                        </div>
                    ),
                },

                {
                    id: "english",
                    header:
                        "Nombre en inglés",

                    render: (
                        category: ICategory,
                    ) => (
                        <div className="categoriesAdmin__name">
                            <strong className="adminTable__primaryText">
                                {
                                    category.name_eng
                                }
                            </strong>

                            <span className="categoriesAdmin__language">
                                EN
                            </span>
                        </div>
                    ),
                },

                {
                    id: "lucideName",
                    header:
                        "Icono Lucide",

                    hideOnTablet: true,

                    render: (
                        category: ICategory,
                    ) => (
                        <code className="categoriesAdmin__iconName">
                            {
                                category.lucide_icon
                            }
                        </code>
                    ),
                },

                {
                    id: "actions",
                    header: "Acciones",
                    width: "130px",
                    align: "right",

                    render: (
                        category: ICategory,
                    ) => (
                        <div className="categoriesAdmin__rowActions">
                            <AdminButton
                                variant="secondary"
                                size="sm"
                                icon={Pencil}
                                aria-label={
                                    `Editar ${category.name_esp}`
                                }
                                title={
                                    `Editar ${category.name_esp}`
                                }
                                onClick={() =>
                                    navigate(
                                        `/admin/categories/${category.id}/edit`,
                                    )
                                }
                            />

                            <AdminButton
                                variant="danger"
                                size="sm"
                                icon={Trash2}
                                loading={
                                    deletingId ===
                                    category.id
                                }
                                disabled={
                                    deletingId !== null &&
                                    deletingId !==
                                    category.id
                                }
                                aria-label={
                                    `Eliminar ${category.name_esp}`
                                }
                                title={
                                    `Eliminar ${category.name_esp}`
                                }
                                onClick={() =>
                                    void handleDelete(
                                        category,
                                    )
                                }
                            />
                        </div>
                    ),
                },
            ],
            [
                deletingId,
                handleDelete,
                navigate,
            ],
        );

    return (
        <main className="categoriesAdmin">
            <div className="categoriesAdmin__container">
                <header className="categoriesAdmin__header">
                    <div className="categoriesAdmin__heading">
                        <span className="categoriesAdmin__eyebrow">
                            Administración
                        </span>

                        <h1 className="categoriesAdmin__title">
                            Categorías
                        </h1>

                        <p className="categoriesAdmin__description">
                            Gestiona las categorías
                            disponibles para los
                            eventos de la plataforma.
                        </p>
                    </div>

                    <div
                        className="categoriesAdmin__headerIcon"
                        aria-hidden="true"
                    >
                        <Shapes
                            size={25}
                            strokeWidth={1.9}
                        />
                    </div>
                </header>

                <nav
                    className="categoriesAdmin__navigation"
                    aria-label="Opciones de categorías"
                >
                    <AdminButton
                        variant="primary"
                        icon={FolderPlus}
                        onClick={() =>
                            navigate(
                                "/admin/categories/create",
                            )
                        }
                    >
                        Crear categoría
                    </AdminButton>

                    <AdminButton
                        variant="secondary"
                        icon={RefreshCcw}
                        onClick={() =>
                            void reloadCategories()
                        }
                    >
                        Recargar categorías
                    </AdminButton>
                </nav>

                <section
                    className="categoriesAdmin__content"
                    aria-labelledby="categories-list-title"
                >
                    <div className="categoriesAdmin__sectionHeader">
                        <div>
                            <h2
                                id="categories-list-title"
                                className="categoriesAdmin__sectionTitle"
                            >
                                Categorías registradas
                            </h2>

                            <p className="categoriesAdmin__sectionDescription">
                                Consulta, edita o
                                elimina las categorías
                                disponibles.
                            </p>
                        </div>

                        {!loading &&
                            !hasCategoriesError && (
                                <span className="categoriesAdmin__counter">
                                    {
                                        categories.length
                                    }

                                    {categories.length ===
                                    1
                                        ? " categoría"
                                        : " categorías"}
                                </span>
                            )}
                    </div>

                    {hasCategoriesError && (
                        <div
                            className="categoriesAdmin__error"
                            role="alert"
                        >
                            <div className="categoriesAdmin__errorContent">
                                <strong>
                                    No se han podido
                                    cargar las categorías
                                </strong>

                                <span>
                                    {getErrorMessage(
                                        categoriesError,
                                    )}
                                </span>
                            </div>

                            <AdminButton
                                variant="secondary"
                                size="sm"
                                onClick={() =>
                                    void reloadCategories()
                                }
                            >
                                Reintentar
                            </AdminButton>
                        </div>
                    )}

                    {hasDeleteError && (
                        <div
                            className="categoriesAdmin__error"
                            role="alert"
                        >
                            <div className="categoriesAdmin__errorContent">
                                <strong>
                                    No se ha podido
                                    eliminar la categoría
                                </strong>

                                <span>
                                    {getErrorMessage(
                                        deleteError,
                                    )}
                                </span>
                            </div>

                            <AdminButton
                                variant="ghost"
                                size="sm"
                                onClick={
                                    clearDeleteError
                                }
                            >
                                Cerrar
                            </AdminButton>
                        </div>
                    )}

                    {!hasCategoriesError && (
                        <AdminTable<ICategory>
                            columns={columns}
                            data={categories}
                            getRowKey={(
                                category: ICategory,
                            ) =>
                                category.id
                            }
                            loading={loading}
                            emptyIcon={Shapes}
                            emptyTitle="No hay categorías"
                            emptyDescription="Todavía no se ha creado ninguna categoría. Utiliza «Crear categoría» para añadir la primera."
                            ariaLabel="Listado de categorías"
                        />
                    )}
                </section>
            </div>
        </main>
    );
}