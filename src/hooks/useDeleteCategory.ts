import {
    useCallback,
    useRef,
    useState,
} from "react";

import {
    deleteCategoryRequest,
} from "../services/categories/categoryService.ts";

export function useDeleteCategory() {
    const requestInProgress =
        useRef(false);

    const [
        deletingId,
        setDeletingId,
    ] = useState<number | null>(
        null,
    );

    const [
        error,
        setError,
    ] = useState<unknown>(null);

    const deleteCategory =
        useCallback(
            async (
                id: number,
            ): Promise<void> => {
                if (
                    requestInProgress.current
                ) {
                    return;
                }

                requestInProgress.current =
                    true;

                setDeletingId(id);
                setError(null);

                try {
                    await deleteCategoryRequest(
                        id,
                    );
                } catch (requestError) {
                    setError(requestError);
                    throw requestError;
                } finally {
                    requestInProgress.current =
                        false;

                    setDeletingId(null);
                }
            },
            [],
        );

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    return {
        deleteCategory,

        deletingId,

        loading:
            deletingId !== null,

        error,

        clearError,
    };
}