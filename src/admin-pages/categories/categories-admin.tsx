
import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    ArrowLeft,
    CircleAlert,
    FolderPlus,
    Image as ImageIcon,
    Pencil,
    RefreshCcw,
    Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { AdminButton } from "../../newComponentes/Button/AdminButton";
import { Alert } from "../../newComponentes/Alert/Alert";

import "./categories-admin.scss";
import {
    type Category,
    deleteCategory,
    getCategories,
    updateCategory
} from "../../services/categories/categoryService.ts";

export function CategoriesAdmin() {
    const navigate = useNavigate();

    const [categories, setCategories] =
        useState<Category[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] =
        useState<string | null>(null);

    const [actionError, setActionError] =
        useState<string | null>(null);

    const [busyId, setBusyId] =
        useState<number | null>(null);

    const [categoryToDelete, setCategoryToDelete] =
        useState<Category | null>(null);

    const [deleting, setDeleting] = useState(false);

    const loadCategories = useCallback(async (
        signal?: AbortSignal
    ) => {
        setLoading(true);
        setError(null);

        try {
            const data = await getCategories(signal);

            if (!signal?.aborted) {
                setCategories(data);
            }
        } catch (err) {
            if (signal?.aborted) return;

            setError(
                err instanceof Error
                    ? err.message
                    : "No se pudieron cargar las categorías."
            );
        } finally {
            if (!signal?.aborted) {
                setLoading(false);
            }
        }
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        void loadCategories(controller.signal);

        return () => {
            controller.abort();
        };
    }, [loadCategories]);

    async function handleToggleLanding(
        category: Category
    ) {
        if (busyId !== null || deleting) return;

        if (
            !category.isOnLanding &&
            !category.coverImageUrl
        ) {
            setActionError(
                `Antes de destacar «${category.name_esp}», añade una fotografía de portada desde la edición.`
            );
            return;
        }

        setBusyId(category.id);
        setActionError(null);

        try {
            const updated = await updateCategory(
                category.id,
                {
                    isOnLanding: !category.isOnLanding,
                }
            );

            setCategories((current) =>
                current.map((item) =>
                    item.id === updated.id
                        ? updated
                        : item
                )
            );
        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : "No se ha podido cambiar la visibilidad."
            );
        } finally {
            setBusyId(null);
        }
    }

    function openDelete(category: Category) {
        if (busyId !== null || deleting) return;

        setActionError(null);
        setCategoryToDelete(category);
    }

    function closeDelete() {
        if (deleting) return;

        setCategoryToDelete(null);
    }

    async function confirmDelete() {
        if (!categoryToDelete || deleting) return;

        const categoryId = categoryToDelete.id;

        setDeleting(true);
        setActionError(null);

        try {
            await deleteCategory(categoryId);

            setCategories((current) =>
                current.filter((item) =>
                    item.id !== categoryId
                )
            );

            setCategoryToDelete(null);
        } catch (err) {
            setActionError(
                err instanceof Error
                    ? err.message
                    : "No se ha podido eliminar la categoría."
            );
        } finally {
            setDeleting(false);
        }
    }

    const landingCount =
        categories.filter(
            (category) => category.isOnLanding
        ).length;

    const coverCount =
        categories.filter(
            (category) => Boolean(category.coverImageUrl)
        ).length;

    return (
        <>
            <Alert
                isOpen={categoryToDelete !== null}
                variant="danger"
                title="Eliminar categoría"
                description={
                    categoryToDelete
                        ? `¿Seguro que quieres eliminar «${categoryToDelete.name_esp}»? Esta acción no se puede deshacer.`
                        : undefined
                }
                confirmLabel="Eliminar categoría"
                cancelLabel="Cancelar"
                showCancel
                loading={deleting}
                closeOnOverlayClick={!deleting}
                onCancel={closeDelete}
                onConfirm={() => {
                    void confirmDelete();
                }}
            >
                {actionError && categoryToDelete && (
                    <p className="categoriesAdmin__alertError">
                        {actionError}
                    </p>
                )}
            </Alert>

            <main className="categoriesAdmin">
                <div className="categoriesAdmin__container">
                    <div className="categoriesAdmin__back">
                        <AdminButton
                            variant="ghost"
                            icon={ArrowLeft}
                            onClick={() => navigate("/admin")}
                        >
                            Volver al panel
                        </AdminButton>
                    </div>

                    <header className="categoriesAdmin__header">
                        <div>
              <span className="categoriesAdmin__eyebrow">
                ADMINISTRACIÓN / CONTENIDO
              </span>

                            <h1 className="categoriesAdmin__title">
                                Categorías
                            </h1>

                            <p className="categoriesAdmin__description">
                                Organiza las categorías de tus reportajes,
                                selecciona sus fotografías de portada
                                y decide cuáles aparecen en la landing.
                            </p>
                        </div>

                        <div className="categoriesAdmin__headerActions">
                            <AdminButton
                                variant="secondary"
                                icon={RefreshCcw}
                                loading={loading}
                                onClick={() =>
                                    void loadCategories()
                                }
                            >
                                Actualizar
                            </AdminButton>

                            <AdminButton
                                variant="primary"
                                icon={FolderPlus}
                                onClick={() =>
                                    navigate("/admin/categories/create")
                                }
                            >
                                Nueva categoría
                            </AdminButton>
                        </div>
                    </header>

                    {!loading && !error && (
                        <div className="categoriesAdmin__stats">
                            <div className="categoriesAdmin__stat">
                                <span>CATEGORÍAS</span>
                                <strong>{categories.length}</strong>
                            </div>

                            <div className="categoriesAdmin__stat">
                                <span>EN LA LANDING</span>
                                <strong>{landingCount}</strong>
                            </div>

                            <div className="categoriesAdmin__stat">
                                <span>CON PORTADA</span>
                                <strong>{coverCount}</strong>
                            </div>
                        </div>
                    )}

                    {actionError && !categoryToDelete && (
                        <div
                            className="categoriesAdmin__message"
                            role="alert"
                        >
                            <CircleAlert
                                size={19}
                                aria-hidden="true"
                            />

                            <span>{actionError}</span>

                            <button
                                type="button"
                                aria-label="Cerrar mensaje"
                                onClick={() =>
                                    setActionError(null)
                                }
                            >
                                ×
                            </button>
                        </div>
                    )}

                    <section
                        className="categoriesAdmin__content"
                        aria-labelledby="categories-admin-list"
                    >
                        <div className="categoriesAdmin__sectionHeading">
                            <div>
                                <h2 id="categories-admin-list">
                                    Categorías registradas
                                </h2>

                                <p>
                                    Consulta sus portadas, modifica su
                                    visibilidad o edita sus datos.
                                </p>
                            </div>

                            {!loading && !error && (
                                <span className="categoriesAdmin__counter">
                  {categories.length}{" "}
                                    {categories.length === 1
                                        ? "categoría"
                                        : "categorías"}
                </span>
                            )}
                        </div>

                        {loading && (
                            <div
                                className="categoriesAdmin__state"
                                role="status"
                            >
                                <RefreshCcw
                                    size={25}
                                    className="categoriesAdmin__spinner"
                                    aria-hidden="true"
                                />

                                <strong>Cargando categorías</strong>

                                <span>
                  Obteniendo los registros del portfolio.
                </span>
                            </div>
                        )}

                        {!loading && error && (
                            <div
                                className="categoriesAdmin__state"
                                role="alert"
                            >
                                <CircleAlert
                                    size={27}
                                    aria-hidden="true"
                                />

                                <strong>
                                    No se han podido cargar las categorías
                                </strong>

                                <span>{error}</span>

                                <AdminButton
                                    variant="secondary"
                                    icon={RefreshCcw}
                                    onClick={() =>
                                        void loadCategories()
                                    }
                                >
                                    Reintentar
                                </AdminButton>
                            </div>
                        )}

                        {!loading &&
                            !error &&
                            categories.length === 0 && (
                                <div className="categoriesAdmin__state">
                                    <ImageIcon
                                        size={35}
                                        strokeWidth={1.5}
                                        aria-hidden="true"
                                    />

                                    <strong>
                                        Todavía no hay categorías
                                    </strong>

                                    <span>
                    Crea tu primera categoría para
                    organizar los reportajes del portfolio.
                  </span>

                                    <AdminButton
                                        variant="primary"
                                        icon={FolderPlus}
                                        onClick={() =>
                                            navigate(
                                                "/admin/categories/create"
                                            )
                                        }
                                    >
                                        Crear categoría
                                    </AdminButton>
                                </div>
                            )}

                        {!loading &&
                            !error &&
                            categories.length > 0 && (
                                <div className="categoriesAdmin__tableWrapper">
                                    <table className="categoriesAdmin__table">
                                        <thead>
                                        <tr>
                                            <th scope="col">PORTADA</th>
                                            <th scope="col">CATEGORÍA</th>
                                            <th scope="col">INGLÉS</th>
                                            <th scope="col">LANDING</th>
                                            <th scope="col">ACCIONES</th>
                                        </tr>
                                        </thead>

                                        <tbody>
                                        {categories.map((category) => (
                                            <tr key={category.id}>
                                                <td>
                                                    <div className="categoriesAdmin__cover">
                                                        {category.coverImageUrl ? (
                                                            <img
                                                                src={category.coverImageUrl}
                                                                alt={`Portada de ${category.name_esp}`}
                                                                loading="lazy"
                                                            />
                                                        ) : (
                                                            <ImageIcon
                                                                size={23}
                                                                strokeWidth={1.5}
                                                                aria-hidden="true"
                                                            />
                                                        )}
                                                    </div>
                                                </td>

                                                <td>
                                                    <div className="categoriesAdmin__name">
                                                        <strong>
                                                            {category.name_esp}
                                                        </strong>

                                                        <span>
                                ID #{category.id}
                              </span>
                                                    </div>
                                                </td>

                                                <td>
                            <span className="categoriesAdmin__english">
                              {category.name_eng}
                            </span>
                                                </td>

                                                <td>
                                                    <label className="categoriesAdmin__visibility">
                                                        <input
                                                            type="checkbox"
                                                            checked={
                                                                category.isOnLanding
                                                            }
                                                            disabled={
                                                                busyId !== null ||
                                                                deleting
                                                            }
                                                            aria-label={`Mostrar ${category.name_esp} en la landing`}
                                                            onChange={() =>
                                                                void handleToggleLanding(
                                                                    category
                                                                )
                                                            }
                                                        />

                                                        <span
                                                            className="categoriesAdmin__visibilitySwitch"
                                                            aria-hidden="true"
                                                        />

                                                        <span className="categoriesAdmin__visibilityLabel">
                                {category.isOnLanding
                                    ? "Visible"
                                    : "Oculta"}
                              </span>
                                                    </label>
                                                </td>

                                                <td>
                                                    <div className="categoriesAdmin__rowActions">
                                                        <AdminButton
                                                            variant="secondary"
                                                            size="sm"
                                                            icon={Pencil}
                                                            aria-label={`Editar ${category.name_esp}`}
                                                            title={`Editar ${category.name_esp}`}
                                                            onClick={() =>
                                                                navigate(
                                                                    `/admin/categories/${category.id}/edit`
                                                                )
                                                            }
                                                        />

                                                        <AdminButton
                                                            variant="danger"
                                                            size="sm"
                                                            icon={Trash2}
                                                            aria-label={`Eliminar ${category.name_esp}`}
                                                            title={`Eliminar ${category.name_esp}`}
                                                            disabled={
                                                                busyId !== null ||
                                                                deleting
                                                            }
                                                            onClick={() =>
                                                                openDelete(category)
                                                            }
                                                        />
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}
                    </section>
                </div>
            </main>
        </>
    );
}
