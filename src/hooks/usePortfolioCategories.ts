import {
    useEffect,
    useState,
} from "react";
import {getPublicCategoriesRequest} from "../services/category/categories.service.ts";
import type {ICategory} from "../services/category/ICategory.interfaces.ts";


export function usePortfolioCategories() {
    const [
        categories,
        setCategories,
    ] =
        useState<
            ICategory[]
        >(
            [],
        );


    const [
        loading,
        setLoading,
    ] =
        useState(
            true,
        );


    const [
        error,
        setError,
    ] =
        useState<
            string |
            null
        >(
            null,
        );


    useEffect(
        () => {
            let ignore =
                false;


            getPublicCategoriesRequest()
                .then(
                    (
                        data,
                    ) => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setCategories(
                            data,
                        );


                        setError(
                            null,
                        );
                    },
                )
                .catch(
                    (
                        requestError:
                        unknown,
                    ) => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setError(
                            requestError instanceof
                            Error
                                ? requestError.message
                                : "No se han podido cargar las categorías.",
                        );
                    },
                )
                .finally(
                    () => {
                        if (
                            ignore
                        ) {
                            return;
                        }


                        setLoading(
                            false,
                        );
                    },
                );


            return () => {
                ignore =
                    true;
            };
        },
        [],
    );


    return {
        categories,
        loading,
        error,
    };
}