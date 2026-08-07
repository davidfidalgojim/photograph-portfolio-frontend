import {
    useCallback,
    useRef,
    useState,
} from "react";

import {
    createCategoryRequest,
} from "../services/categories/categoryService.ts";

import type {
    ICategory,
    ICreateCategoryRequest,
} from "../services/categories/ICategory.interfaces.ts";

export function useCreateCategory() {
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

    const createCategory =
        useCallback(
            async (
                data: ICreateCategoryRequest,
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
                    return await createCategoryRequest(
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
        createCategory,
        loading,
        error,
        clearError,
    };
}