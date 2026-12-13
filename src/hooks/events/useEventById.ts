import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getEventByIdRequest,
} from "../../services/events/events.service.ts";

import type {
    IEvent,
} from "../../services/events/IEvent.interfaces.ts";


interface EventRequestState {
    key: string | null;

    event: IEvent | null;

    error: unknown;
}


export function useEventById(
    id: number | string | undefined, admin = false,
) {
    const [
        reloadVersion,
        setReloadVersion,
    ] = useState(0);


    const [
        state,
        setState,
    ] = useState<EventRequestState>({
        key: null,
        event: null,
        error: null,
    });


    const validId =
        id !== undefined &&
        id !== null &&
        id !== "";


    const requestKey =
        validId
            ? `${id}-${reloadVersion}`
            : null;


    useEffect(() => {
        if (
            !validId ||
            requestKey === null
        ) {
            return;
        }


        let cancelled = false;


        getEventByIdRequest(id, admin)
            .then((data) => {
                if (cancelled) {
                    return;
                }

                setState({
                    key: requestKey,
                    event: data,
                    error: null,
                });
            })
            .catch((requestError) => {
                if (cancelled) {
                    return;
                }

                setState({
                    key: requestKey,
                    event: null,
                    error: requestError,
                });
            });


        return () => {
            cancelled = true;
        };
    }, [
        id,
        validId,
        requestKey, admin,
    ]);


    const reloadEvent =
        useCallback(() => {
            if (!validId) {
                return;
            }

            setReloadVersion(
                (current) =>
                    current + 1,
            );
        }, [
            validId,
        ]);


    const loading =
        validId &&
        state.key !== requestKey;


    const event =
        state.key === requestKey
            ? state.event
            : null;


    const error =
        !validId
            ? new Error(
                "No se ha indicado el ID del evento.",
            )
            : state.key === requestKey
                ? state.error
                : null;


    return {
        event,

        loading,

        error,

        reloadEvent,
    };
}