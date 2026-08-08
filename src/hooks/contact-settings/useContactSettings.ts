import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getContactSettingsRequest,
    updateContactEmailRequest,
} from "../../services/contact-settings/contact-settings.service.ts";

import type {
    IContactSettings,
} from "../../services/contact-settings/IContactSettings.interfaces.ts";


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
 * Hook
 * =========================================================
 */

export function useContactSettings() {
    const [
        settings,
        setSettings,
    ] =
        useState<
            IContactSettings |
            null
        >(
            null,
        );


    /*
     * Empieza en true porque la carga
     * inicial ocurre automáticamente.
     */
    const [
        loading,
        setLoading,
    ] =
        useState(
            true,
        );


    const [
        saving,
        setSaving,
    ] =
        useState(
            false,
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
     * IMPORTANTE:
     *
     * No hacemos:
     *
     * useEffect(() => {
     *     void load();
     * }, [load]);
     *
     * porque load() hace setLoading(true)
     * de manera síncrona.
     *
     * Aquí la petición se inicia directamente
     * y los setState ocurren como consecuencia
     * asíncrona de la petición.
     */

    useEffect(
        () => {
            let cancelled =
                false;


            getContactSettingsRequest()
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
     *
     * Esta función sí puede hacer
     * setLoading(true) inmediatamente,
     * porque será llamada desde un botón,
     * handler, etc.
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
                        await getContactSettingsRequest();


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
     * Save email
     * =========================================================
     */

    const saveEmail =
        useCallback(
            async (
                email:
                string,
            ) => {
                try {
                    setSaving(
                        true,
                    );


                    setError(
                        null,
                    );


                    const updated =
                        await updateContactEmailRequest(
                            email,
                        );


                    setSettings(
                        updated,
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
                    setSaving(
                        false,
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
        settings,

        loading,

        saving,

        error,

        load,

        saveEmail,

        clearError,
    };
}