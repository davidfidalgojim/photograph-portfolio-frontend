import {
    useEffect,
    useState,
} from "react";
import {getNearestEventsRequest} from "../services/events/events.service.ts";
import type {IEvent} from "../services/events/IEvent.interfaces.ts";


interface NearestEventsState {
    events: IEvent[];

    loading: boolean;

    error: unknown;
}


export function useNearestEvents(
    limit = 3,
) {
    const [
        state,
        setState,
    ] = useState<NearestEventsState>({
        events: [],

        loading: true,

        error: null,
    });


    useEffect(() => {
        let cancelled =
            false;


        getNearestEventsRequest(
            limit,
        )
            .then((events) => {
                if (cancelled) {
                    return;
                }

                setState({
                    events,

                    loading: false,

                    error: null,
                });
            })
            .catch(
                (
                    requestError,
                ) => {
                    if (cancelled) {
                        return;
                    }

                    setState({
                        events: [],

                        loading: false,

                        error:
                        requestError,
                    });
                },
            );


        return () => {
            cancelled =
                true;
        };
    }, [
        limit,
    ]);


    return {
        events:
        state.events,

        loading:
        state.loading,

        error:
        state.error,
    };
}