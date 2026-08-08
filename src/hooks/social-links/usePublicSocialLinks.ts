import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getPublicSocialLinksRequest,
} from "../../services/social-link/social-links.service.ts";

import type {
    ISocialLink,
} from "../../services/social-link/ISocialLink.interfaces.ts";


function getErrorMessage(
    error:
    unknown,
): string {
    if (
        error instanceof
        Error
    ) {
        return error.message;
    }


    if (
        typeof error ===
        "string"
    ) {
        return error;
    }


    return (
        "Ha ocurrido un error inesperado."
    );
}


/*
 * =========================================================
 * Sort
 * =========================================================
 */

function sortSocialLinks(
    socialLinks:
    ISocialLink[],
): ISocialLink[] {
    return [
        ...socialLinks,
    ].sort(
        (
            first,
            second,
        ) => {
            if (
                first.sort_order !==
                second.sort_order
            ) {
                return (
                    first.sort_order -
                    second.sort_order
                );
            }


            return (
                first.id -
                second.id
            );
        },
    );
}


/*
 * =========================================================
 * Hook
 * =========================================================
 */

export function usePublicSocialLinks() {
    const [
        socialLinks,
        setSocialLinks,
    ] =
        useState<
            ISocialLink[]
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


    /*
     * =========================================================
     * Initial load
     * =========================================================
     */

    useEffect(
        () => {
            let cancelled =
                false;


            getPublicSocialLinksRequest()
                .then(
                    (
                        data,
                    ) => {
                        if (
                            cancelled
                        ) {
                            return;
                        }


                        setSocialLinks(
                            sortSocialLinks(
                                data,
                            ),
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
                            cancelled
                        ) {
                            return;
                        }


                        setError(
                            getErrorMessage(
                                requestError,
                            ),
                        );
                    },
                )
                .finally(
                    () => {
                        if (
                            cancelled
                        ) {
                            return;
                        }


                        setLoading(
                            false,
                        );
                    },
                );


            return () => {
                cancelled =
                    true;
            };
        },
        [],
    );


    /*
     * =========================================================
     * Manual reload
     * =========================================================
     */

    const reload =
        useCallback(
            async () => {
                try {
                    setLoading(
                        true,
                    );


                    setError(
                        null,
                    );


                    const data =
                        await getPublicSocialLinksRequest();


                    const sorted =
                        sortSocialLinks(
                            data,
                        );


                    setSocialLinks(
                        sorted,
                    );


                    return sorted;
                } catch (
                    requestError
                    ) {
                    const message =
                        getErrorMessage(
                            requestError,
                        );


                    setError(
                        message,
                    );


                    throw requestError;
                } finally {
                    setLoading(
                        false,
                    );
                }
            },
            [],
        );


    /*
     * =========================================================
     * Return
     * =========================================================
     */

    return {
        socialLinks,

        loading,

        error,

        reload,
    };
}