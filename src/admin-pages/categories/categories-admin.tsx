import { useCallback, useEffect, useState } from "react";

import {
    ArrowDown,
    ArrowLeft,
    ArrowUp,
    CircleAlert,
    FolderPlus,
    GripVertical,
    Image as ImageIcon,
    Pencil,
    RefreshCcw,
    Save,
    Trash2,
} from "lucide-react";

import { useNavigate } from "react-router-dom";

import { AdminButton } from "../../components/site/Button/AdminButton";
import { Alert } from "../../components/site/Alert/Alert";

import { updateCategoryOrder } from "../../services/site/admin";
import "./categories-admin.scss";
import {
    type Category,
    deleteCategory,
    getCategories,
    updateCategory,
} from "../../services/categories/categoryService.ts";

export function CategoriesAdmin() {
    const navigate = useNavigate();

    const [categories, setCategories] = useState<Category[]>([]);

    const [loading, setLoading] = useState(true);

    const [error, setError] = useState<string | null>(null);

    const [actionError, setActionError] = useState<string | null>(null);

    const [busyId, setBusyId] = useState<number | null>(null);

    const [categoryToDelete, setCategoryToDelete] = useState<Category | null>(null);

    const [deleting, setDeleting] = useState(false);

    const [orderDraft, setOrderDraft] = useState<number[] | null>(null);
    const [draggedId, setDraggedId] = useState<number | null>(null);
    const [dropId, setDropId] = useState<number | null>(null);
    const [savingOrder, setSavingOrder] = useState(false);
    const [orderStatus, setOrderStatus] = useState("");
    const positions = new Map(orderDraft?.map((id, index) => [id, index]));
    const orderedCategories = orderDraft
        ? [...categories].sort(
              (a, b) =>
                  (positions.get(a.id) ?? categories.length) -
                  (positions.get(b.id) ?? categories.length),
          )
        : categories;
    const dirtyOrder = orderedCategories.some(
        (category, index) => category.id !== categories[index].id,
    );
    const orderLocked = savingOrder || busyId !== null || deleting || categoryToDelete !== null;

    function clearDrag() {
        setDraggedId(null);
        setDropId(null);
    }

    function moveCategory(id: number, index: number) {
        const from = orderedCategories.findIndex((category) => category.id === id);
        if (
            orderLocked ||
            from < 0 ||
            from === index ||
            index < 0 ||
            index >= orderedCategories.length
        )
            return;
        const next = orderedCategories.map((category) => category.id);
        const [moved] = next.splice(from, 1);
        next.splice(index, 0, moved);
        setOrderDraft(next);
        setOrderStatus(orderedCategories[from].name_esp + " en la posición " + (index + 1) + ".");
    }

    async function saveOrder() {
        if (orderLocked || !dirtyOrder) return;
        setSavingOrder(true);
        setActionError(null);
        setOrderStatus("");
        try {
            await updateCategoryOrder(orderedCategories.map((category) => category.id));
            setCategories(
                orderedCategories.map((category, display_order) => ({
                    ...category,
                    display_order,
                })),
            );
            setOrderDraft(null);
            setOrderStatus("Orden guardado.");
        } catch (error) {
            setOrderStatus(
                error instanceof Error && error.message !== "GENERIC_ERROR"
                    ? error.message
                    : "No se pudo guardar el orden.",
            );
        } finally {
            setSavingOrder(false);
        }
    }

    const loadCategories = useCallback(async (signal?: AbortSignal) => {
        return getCategories(signal)
            .then((data) => {
                if (!signal?.aborted) setCategories(data);
            })
            .catch((err: unknown) => {
                if (!signal?.aborted)
                    setError(
                        err instanceof Error
                            ? err.message
                            : "No se pudieron cargar las categorías.",
                    );
            })
            .finally(() => {
                if (!signal?.aborted) setLoading(false);
            });
    }, []);

    useEffect(() => {
        const controller = new AbortController();

        void loadCategories(controller.signal);

        return () => {
            controller.abort();
        };
    }, [loadCategories]);

    async function handleToggleLanding(category: Category) {
        if (orderLocked) return;

        if (!category.isOnLanding && !category.coverImageUrl) {
            setActionError(
                `Antes de destacar «${category.name_esp}», añade una fotografía de portada desde la edición.`,
            );
            return;
        }

        setBusyId(category.id);
        setActionError(null);

        try {
            const updated = await updateCategory(category.id, {
                isOnLanding: !category.isOnLanding,
            });

            setCategories((current) =>
                current.map((item) => (item.id === updated.id ? updated : item)),
            );
        } catch (err) {
            setActionError(
                err instanceof Error ? err.message : "No se ha podido cambiar la visibilidad.",
            );
        } finally {
            setBusyId(null);
        }
    }

    function openDelete(category: Category) {
        if (orderLocked) return;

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

            setCategories((current) => current.filter((item) => item.id !== categoryId));

            setCategoryToDelete(null);
        } catch (err) {
            setActionError(
                err instanceof Error ? err.message : "No se ha podido eliminar la categoría.",
            );
        } finally {
            setDeleting(false);
        }
    }

    const landingCount = categories.filter((category) => category.isOnLanding).length;

    const coverCount = categories.filter((category) => Boolean(category.coverImageUrl)).length;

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
                    <p className="categoriesAdmin__alertError">{actionError}</p>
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

                            <h1 className="categoriesAdmin__title">Categorías</h1>

                            <p className="categoriesAdmin__description">
                                Organiza las categorías de tus reportajes, selecciona sus
                                fotografías de portada y decide cuáles aparecen en la landing.
                            </p>
                        </div>

                        <div className="categoriesAdmin__headerActions">
                            <AdminButton
                                variant="secondary"
                                icon={RefreshCcw}
                                loading={loading}
                                disabled={orderLocked}
                                onClick={() => {
                                    setOrderDraft(null);
                                    setOrderStatus("");
                                    setLoading(true);
                                    setError(null);
                                    void loadCategories();
                                }}
                            >
                                Actualizar
                            </AdminButton>

                            <AdminButton
                                variant="primary"
                                icon={FolderPlus}
                                disabled={orderLocked}
                                onClick={() => navigate("/admin/categories/create")}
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
                        <div className="categoriesAdmin__message" role="alert">
                            <CircleAlert size={19} aria-hidden="true" />

                            <span>{actionError}</span>

                            <button
                                type="button"
                                aria-label="Cerrar mensaje"
                                onClick={() => setActionError(null)}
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
                                <h2 id="categories-admin-list">Categorías registradas</h2>

                                <p>
                                    Arrastra las categorías o usa las flechas. Guarda el orden para
                                    aplicarlo a la web.
                                </p>
                            </div>

                            {!loading && !error && (
                                <span className="categoriesAdmin__counter">
                                    {categories.length}{" "}
                                    {categories.length === 1 ? "categoría" : "categorías"}
                                </span>
                            )}
                        </div>

                        {loading && (
                            <div className="categoriesAdmin__state" role="status">
                                <RefreshCcw
                                    size={25}
                                    className="categoriesAdmin__spinner"
                                    aria-hidden="true"
                                />

                                <strong>Cargando categorías</strong>

                                <span>Obteniendo los registros del portfolio.</span>
                            </div>
                        )}

                        {!loading && error && (
                            <div className="categoriesAdmin__state" role="alert">
                                <CircleAlert size={27} aria-hidden="true" />

                                <strong>No se han podido cargar las categorías</strong>

                                <span>{error}</span>

                                <AdminButton
                                    variant="secondary"
                                    icon={RefreshCcw}
                                    onClick={() => void loadCategories()}
                                >
                                    Reintentar
                                </AdminButton>
                            </div>
                        )}

                        {!loading && !error && categories.length === 0 && (
                            <div className="categoriesAdmin__state">
                                <ImageIcon size={35} strokeWidth={1.5} aria-hidden="true" />

                                <strong>Todavía no hay categorías</strong>

                                <span>
                                    Crea tu primera categoría para organizar los reportajes del
                                    portfolio.
                                </span>

                                <AdminButton
                                    variant="primary"
                                    icon={FolderPlus}
                                    onClick={() => navigate("/admin/categories/create")}
                                >
                                    Crear categoría
                                </AdminButton>
                            </div>
                        )}

                        {!loading && !error && categories.length > 0 && (
                            <>
                                <div className="categoriesAdmin__tableWrapper">
                                    <table className="categoriesAdmin__table">
                                        <thead>
                                            <tr>
                                                <th scope="col">ORDEN</th>
                                                <th scope="col">PORTADA</th>
                                                <th scope="col">CATEGORÍA</th>
                                                <th scope="col">INGLÉS</th>
                                                <th scope="col">LANDING</th>
                                                <th scope="col">ACCIONES</th>
                                            </tr>
                                        </thead>

                                        <tbody>
                                            {orderedCategories.map((category, index) => (
                                                <tr
                                                    key={category.id}
                                                    data-dragged={draggedId === category.id}
                                                    data-drop={
                                                        dropId === category.id &&
                                                        draggedId !== category.id
                                                    }
                                                    onDragOver={(event) => {
                                                        if (draggedId === null || orderLocked)
                                                            return;
                                                        event.preventDefault();
                                                        setDropId(category.id);
                                                    }}
                                                    onDrop={(event) => {
                                                        if (draggedId === null) return;
                                                        event.preventDefault();
                                                        moveCategory(draggedId, index);
                                                        clearDrag();
                                                    }}
                                                >
                                                    <td>
                                                        <div className="categoriesAdmin__orderControls">
                                                            <span
                                                                className="categoriesAdmin__grip"
                                                                draggable={!orderLocked}
                                                                aria-hidden="true"
                                                                title="Arrastrar para reordenar"
                                                                onDragStart={(event) => {
                                                                    event.dataTransfer.effectAllowed =
                                                                        "move";
                                                                    event.dataTransfer.setData(
                                                                        "text/plain",
                                                                        String(category.id),
                                                                    );
                                                                    const row =
                                                                        event.currentTarget.closest(
                                                                            "tr",
                                                                        );
                                                                    if (row)
                                                                        event.dataTransfer.setDragImage(
                                                                            row,
                                                                            26,
                                                                            22,
                                                                        );
                                                                    setDraggedId(category.id);
                                                                }}
                                                                onDragEnd={clearDrag}
                                                            >
                                                                <GripVertical size={18} />
                                                            </span>
                                                            <AdminButton
                                                                icon={ArrowUp}
                                                                size="sm"
                                                                variant="secondary"
                                                                aria-label={`Subir ${category.name_esp}`}
                                                                disabled={
                                                                    orderLocked || index === 0
                                                                }
                                                                onClick={() =>
                                                                    moveCategory(
                                                                        category.id,
                                                                        index - 1,
                                                                    )
                                                                }
                                                            />
                                                            <AdminButton
                                                                icon={ArrowDown}
                                                                size="sm"
                                                                variant="secondary"
                                                                aria-label={`Bajar ${category.name_esp}`}
                                                                disabled={
                                                                    orderLocked ||
                                                                    index ===
                                                                        orderedCategories.length - 1
                                                                }
                                                                onClick={() =>
                                                                    moveCategory(
                                                                        category.id,
                                                                        index + 1,
                                                                    )
                                                                }
                                                            />
                                                        </div>
                                                    </td>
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
                                                            <strong>{category.name_esp}</strong>

                                                            <span>ID #{category.id}</span>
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
                                                                checked={category.isOnLanding}
                                                                disabled={orderLocked}
                                                                aria-label={`Mostrar ${category.name_esp} en la landing`}
                                                                onChange={() =>
                                                                    void handleToggleLanding(
                                                                        category,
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
                                                                disabled={orderLocked}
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
                                                                aria-label={`Eliminar ${category.name_esp}`}
                                                                title={`Eliminar ${category.name_esp}`}
                                                                disabled={orderLocked}
                                                                onClick={() => openDelete(category)}
                                                            />
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="staff-action-row">
                                    <AdminButton
                                        icon={Save}
                                        loading={savingOrder}
                                        disabled={!dirtyOrder || orderLocked}
                                        onClick={() => void saveOrder()}
                                    >
                                        Guardar orden
                                    </AdminButton>
                                    <AdminButton
                                        variant="secondary"
                                        disabled={!dirtyOrder || orderLocked}
                                        onClick={() => {
                                            setOrderDraft(null);
                                            setOrderStatus("Cambios descartados.");
                                        }}
                                    >
                                        Descartar cambios
                                    </AdminButton>
                                    <span role="status">{orderStatus}</span>
                                </div>
                            </>
                        )}
                    </section>
                </div>
            </main>
        </>
    );
}
