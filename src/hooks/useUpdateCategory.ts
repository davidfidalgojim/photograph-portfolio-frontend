import {
    useCallback,
    useRef,
    useState,
} from "react";

import {
    updateCategoryRequest,
} from "../services/categories/categoryService.ts";

import type {
    ICategory,
    IUpdateCategoryRequest,
} from "../services/categories/ICategory.interfaces.ts";

export function useUpdateCategory() {
    const requestInProgress =
        useRef(false);

    const [
        loading,
        setLoading,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState<unknown>(null);

    const updateCategory =
        useCallback(
            async (
                id: number | string,
                data: IUpdateCategoryRequest,
            ): Promise<ICategory | null> => {
                if (
                    requestInProgress.current
                ) {
                    return null;
                }

                requestInProgress.current =
                    true;

                setLoading(true);
                setError(null);

                try {
                    return await updateCategoryRequest(
                        id,
                        data,
                    );
                } catch (requestError) {
                    setError(requestError);
                    throw requestError;
                } finally {
                    requestInProgress.current =
                        false;

                    setLoading(false);
                }
            },
            [],
        );

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    return {
        updateCategory,
        loading,
        error,
        clearError,
    };
}