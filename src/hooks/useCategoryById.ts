import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getCategoryByIdRequest,
} from "../services/categories/categoryService.ts";

import type {
    ICategory,
} from "../services/categories/ICategory.interfaces.ts";

type CategoryId =
    | number
    | string;

function getErrorMessage(
    error: unknown,
): string {
    if (error instanceof Error) {
        return error.message;
    }

    if (typeof error === "string") {
        return error;
    }

    return "No se ha podido cargar la categoría.";
}

export function useCategoryById(
    id?: CategoryId,
) {
    const [
        category,
        setCategory,
    ] = useState<ICategory | null>(
        null,
    );

    /*
     * Guarda a qué ID pertenecen los datos
     * que tenemos actualmente.
     *
     * Esto permite saber si estamos esperando
     * una categoría nueva sin hacer
     * setLoading(true) dentro del effect.
     */
    const [
        resolvedId,
        setResolvedId,
    ] = useState<CategoryId | undefined>(
        undefined,
    );

    const [
        reloading,
        setReloading,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState<string | null>(
        null,
    );

    /*
     * Carga automática al montar el hook
     * o cuando cambia el ID.
     */
    useEffect(() => {
        if (id === undefined) {
            return;
        }

        let cancelled = false;

        getCategoryByIdRequest(id)
            .then((response) => {
                if (cancelled) {
                    return;
                }

                setCategory(response);
                setResolvedId(id);
                setError(null);
            })
            .catch(
                (
                    requestError: unknown,
                ) => {
                    if (cancelled) {
                        return;
                    }

                    setCategory(null);
                    setResolvedId(id);

                    setError(
                        getErrorMessage(
                            requestError,
                        ),
                    );
                },
            );

        return () => {
            cancelled = true;
        };
    }, [id]);

    /*
     * Recarga manual.
     *
     * Aquí sí podemos utilizar setState
     * directamente porque esta función
     * se llamará desde eventos, botones, etc.
     */
    const reloadCategory =
        useCallback(async () => {
            if (id === undefined) {
                return;
            }

            setReloading(true);
            setError(null);

            try {
                const response =
                    await getCategoryByIdRequest(
                        id,
                    );

                setCategory(response);
                setResolvedId(id);
            } catch (requestError) {
                setCategory(null);
                setResolvedId(id);

                setError(
                    getErrorMessage(
                        requestError,
                    ),
                );
            } finally {
                setReloading(false);
            }
        }, [id]);

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    /*
     * Si cambia el ID, los datos anteriores
     * no se muestran mientras llega la nueva
     * petición.
     */
    const currentCategory =
        id !== undefined &&
        resolvedId === id
            ? category
            : null;

    const currentError =
        id !== undefined &&
        resolvedId === id
            ? error
            : null;

    /*
     * Cuando el ID cambia, resolvedId todavía
     * contiene el anterior. Por tanto sabemos
     * que estamos cargando sin necesitar
     * setLoading(true) dentro del effect.
     */
    const loading =
        id !== undefined &&
        (
            resolvedId !== id ||
            reloading
        );

    return {
        category: currentCategory,
        loading,
        error: currentError,
        reloadCategory,
        clearError,
    };
}