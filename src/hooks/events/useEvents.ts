import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getEventsRequest,
} from "../../services/events/events.service.ts";

import type {
    IEvent,
} from "../../services/events/IEvent.interfaces.ts";


interface EventsRequestState {
    version: number;

    events: IEvent[];

    error: unknown;
}


export function useEvents() {
    const [
        reloadVersion,
        setReloadVersion,
    ] = useState(0);


    const [
        state,
        setState,
    ] = useState<EventsRequestState>({
        version: -1,
        events: [],
        error: null,
    });


    useEffect(() => {
        let cancelled = false;


        getEventsRequest()
            .then((data) => {
                if (cancelled) {
                    return;
                }

                setState({
                    version:
                    reloadVersion,

                    events:
                    data,

                    error:
                        null,
                });
            })
            .catch((requestError) => {
                if (cancelled) {
                    return;
                }

                setState({
                    version:
                    reloadVersion,

                    events:
                        [],

                    error:
                    requestError,
                });
            });


        return () => {
            cancelled = true;
        };
    }, [
        reloadVersion,
    ]);


    const reloadEvents =
        useCallback(() => {
            setReloadVersion(
                (current) =>
                    current + 1,
            );
        }, []);


    const loading =
        state.version !==
        reloadVersion;


    const events =
        state.version ===
        reloadVersion
            ? state.events
            : [];


    const error =
        state.version ===
        reloadVersion
            ? state.error
            : null;


    return {
        events,

        loading,

        error,

        reloadEvents,
    };
}