import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getPublicContactSettingsRequest,
} from "../../services/contact-settings/contact-settings.service.ts";


export interface IPublicContactSettings {
    email: string;
}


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


export function usePublicContactSettings() {
    const [
        settings,
        setSettings,
    ] =
        useState<
            IPublicContactSettings |
            null
        >(
            null,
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


            getPublicContactSettingsRequest()
                .then(
                    (
                        data,
                    ) => {
                        if (
                            cancelled
                        ) {
                            return;
                        }


                        setSettings(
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
                        await getPublicContactSettingsRequest();


                    setSettings(
                        data,
                    );


                    return data;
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
        settings,

        loading,

        error,

        reload,
    };
}