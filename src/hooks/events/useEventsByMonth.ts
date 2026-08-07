import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getEventsByMonthRequest,
} from "../../services/events/events.service.ts";

import type {
    IEvent,
} from "../../services/events/IEvent.interfaces.ts";


interface EventsByMonthState {
    requestKey: string | null;

    events: IEvent[];

    error: unknown;
}


export function useEventsByMonth(
    month: string,
) {
    const [
        reloadVersion,
        setReloadVersion,
    ] = useState(0);


    const [
        state,
        setState,
    ] = useState<EventsByMonthState>({
        requestKey: null,

        events: [],

        error: null,
    });


    const requestKey =
        `${month}-${reloadVersion}`;


    useEffect(() => {
        let cancelled = false;


        getEventsByMonthRequest(
            month,
        )
            .then((events) => {
                if (cancelled) {
                    return;
                }

                setState({
                    requestKey,

                    events,

                    error: null,
                });
            })
            .catch((requestError) => {
                if (cancelled) {
                    return;
                }

                setState({
                    requestKey,

                    events: [],

                    error:
                    requestError,
                });
            });


        return () => {
            cancelled = true;
        };
    }, [
        month,
        requestKey,
    ]);


    const reloadEvents =
        useCallback(() => {
            setReloadVersion(
                (current) =>
                    current + 1,
            );
        }, []);


    const loading =
        state.requestKey !==
        requestKey;


    const events =
        state.requestKey ===
        requestKey
            ? state.events
            : [];


    const error =
        state.requestKey ===
        requestKey
            ? state.error
            : null;


    return {
        events,

        loading,

        error,

        reloadEvents,
    };
}