import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    createSocialLinkRequest,
    deleteSocialLinkRequest,
    getSocialLinksRequest,
    updateSocialLinkRequest,
} from "../../services/social-link/social-links.service.ts";

import type {
    ICreateSocialLinkRequest,
    ISocialLink,
    IUpdateSocialLinkRequest,
} from "../../services/social-link/ISocialLink.interfaces.ts";


/*
 * =========================================================
 * Error helper
 * =========================================================
 */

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


    return (
        "Ha ocurrido un error inesperado."
    );
}


/*
 * =========================================================
 * Sort helper
 * =========================================================
 */

function sortSocialLinks(
    links:
    ISocialLink[],
): ISocialLink[] {
    return [
        ...links,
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

export function useSocialLinks() {
    const [
        socialLinks,
        setSocialLinks,
    ] =
        useState<
            ISocialLink[]
        >(
            [],
        );


    /*
     * Empieza en true porque al montar
     * hacemos automáticamente la primera
     * petición.
     */
    const [
        loading,
        setLoading,
    ] =
        useState(
            true,
        );


    const [
        creating,
        setCreating,
    ] =
        useState(
            false,
        );


    const [
        updatingId,
        setUpdatingId,
    ] =
        useState<
            number |
            null
        >(
            null,
        );


    const [
        deletingId,
        setDeletingId,
    ] =
        useState<
            number |
            null
        >(
            null,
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
     *
     * No llamamos a load() desde aquí.
     *
     * La petición se ejecuta directamente
     * y los setState ocurren cuando la
     * Promise responde.
     */

    useEffect(
        () => {
            let cancelled =
                false;


            getSocialLinksRequest()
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
     *
     * Esta función sí puede hacer
     * setLoading(true), porque se utilizará
     * desde handlers, botones, reintentos, etc.
     */

    const load =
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
                        await getSocialLinksRequest();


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
     * Create
     * =========================================================
     */

    const createSocialLink =
        useCallback(
            async (
                data:
                ICreateSocialLinkRequest,
            ) => {
                try {
                    setCreating(
                        true,
                    );


                    setError(
                        null,
                    );


                    const created =
                        await createSocialLinkRequest(
                            data,
                        );


                    setSocialLinks(
                        (
                            current,
                        ) =>
                            sortSocialLinks([
                                ...current,
                                created,
                            ]),
                    );


                    return created;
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
                    setCreating(
                        false,
                    );
                }
            },
            [],
        );


    /*
     * =========================================================
     * Update
     * =========================================================
     */

    const updateSocialLink =
        useCallback(
            async (
                id:
                number,

                data:
                IUpdateSocialLinkRequest,
            ) => {
                try {
                    setUpdatingId(
                        id,
                    );


                    setError(
                        null,
                    );


                    const updated =
                        await updateSocialLinkRequest(
                            id,
                            data,
                        );


                    setSocialLinks(
                        (
                            current,
                        ) =>
                            sortSocialLinks(
                                current.map(
                                    (
                                        socialLink,
                                    ) =>
                                        socialLink.id ===
                                        id
                                            ? updated
                                            : socialLink,
                                ),
                            ),
                    );


                    return updated;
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
                    setUpdatingId(
                        null,
                    );
                }
            },
            [],
        );


    /*
     * =========================================================
     * Delete
     * =========================================================
     */

    const deleteSocialLink =
        useCallback(
            async (
                id:
                number,
            ) => {
                try {
                    setDeletingId(
                        id,
                    );


                    setError(
                        null,
                    );


                    await deleteSocialLinkRequest(
                        id,
                    );


                    setSocialLinks(
                        (
                            current,
                        ) =>
                            current.filter(
                                (
                                    socialLink,
                                ) =>
                                    socialLink.id !==
                                    id,
                            ),
                    );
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
                    setDeletingId(
                        null,
                    );
                }
            },
            [],
        );


    /*
     * =========================================================
     * Clear error
     * =========================================================
     */

    const clearError =
        useCallback(
            () => {
                setError(
                    null,
                );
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

        creating,

        updatingId,

        deletingId,

        error,

        load,

        createSocialLink,

        updateSocialLink,

        deleteSocialLink,

        clearError,
    };
}