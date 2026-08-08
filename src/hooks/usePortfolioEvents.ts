import {
    useCallback,
    useEffect,
    useRef,
    useState,
} from "react";
import {getPortfolioEventsRequest} from "../services/events/portfolio-events.service.ts";
import type {IPortfolioEvent} from "../services/events/IPortfolioEvent.interfaces.ts";


export function usePortfolioEvents() {
    const [
        events,
        setEvents,
    ] =
        useState<
            IPortfolioEvent[]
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
     * Evita que una petición lenta
     * sobrescriba una más reciente.
     */

    const requestVersion =
        useRef(
            0,
        );


    /*
     * =========================================================
     * Initial load
     * =========================================================
     */

    useEffect(
        () => {
            let ignore =
                false;


            const version =
                ++requestVersion.current;


            getPortfolioEventsRequest()
                .then(
                    (
                        data,
                    ) => {
                        if (
                            ignore ||
                            version !==
                            requestVersion.current
                        ) {
                            return;
                        }


                        setEvents(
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
                            ignore ||
                            version !==
                            requestVersion.current
                        ) {
                            return;
                        }


                        setError(
                            requestError instanceof
                            Error
                                ? requestError.message
                                : "No se han podido cargar las sesiones.",
                        );
                    },
                )
                .finally(
                    () => {
                        if (
                            ignore ||
                            version !==
                            requestVersion.current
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


    /*
     * =========================================================
     * Filter
     * =========================================================
     */

    const loadEvents =
        useCallback(
            async (
                categoryId?:
                    number |
                    null,
            ) => {
                const version =
                    ++requestVersion.current;


                try {
                    setLoading(
                        true,
                    );


                    setError(
                        null,
                    );


                    const data =
                        await getPortfolioEventsRequest(
                            categoryId,
                        );


                    if (
                        version !==
                        requestVersion.current
                    ) {
                        return;
                    }


                    setEvents(
                        data,
                    );
                } catch (
                    requestError
                    ) {
                    if (
                        version !==
                        requestVersion.current
                    ) {
                        return;
                    }


                    setError(
                        requestError instanceof
                        Error
                            ? requestError.message
                            : "No se han podido cargar las sesiones.",
                    );
                } finally {
                    if (
                        version ===
                        requestVersion.current
                    ) {
                        setLoading(
                            false,
                        );
                    }
                }
            },
            [],
        );


    return {
        events,
        loading,
        error,

        loadEvents,
    };
}