import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getCategoriesRequest,
} from "../services/categories/categoryService.ts";

import type {
    ICategory,
} from "../services/categories/ICategory.interfaces.ts";

export function useCategories() {
    const [categories, setCategories] =
        useState<ICategory[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);


    useEffect(() => {
        let cancelled = false;

        getCategoriesRequest()
            .then((response) => {
                if (cancelled) {
                    return;
                }

                setCategories(response);
                setError(null);
            })
            .catch((requestError: unknown) => {
                if (cancelled) {
                    return;
                }

                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : "No se han podido cargar las categorías.",
                );
            })
            .finally(() => {
                if (cancelled) {
                    return;
                }

                setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const reloadCategories =
        useCallback(async () => {
            setLoading(true);
            setError(null);

            try {
                const response =
                    await getCategoriesRequest();

                setCategories(response);
            } catch (requestError) {
                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : "No se han podido cargar las categorías.",
                );
            } finally {
                setLoading(false);
            }
        }, []);

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    return {
        categories,
        loading,
        error,
        reloadCategories,
        clearError,
    };
}