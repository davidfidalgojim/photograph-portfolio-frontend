import {
    useEffect,
    useMemo,
    useState,
} from "react";
import {getEventImagesRequest} from "../services/event-image/event-images.service.ts";
import type {IEventImage} from "../services/event-image/IEventImage.interfaces.ts";


interface EventImagesState {
    requestKey: string | null;

    images: IEventImage[];

    error: unknown;
}


export function useEventImages(
    eventId: number | string | undefined, admin=false,
) {
    const validEventId =
        eventId !== undefined &&
        String(eventId).trim() !== "";


    const requestKey =
        validEventId
            ? String(eventId)
            : null;


    const [
        state,
        setState,
    ] = useState<EventImagesState>({
        requestKey: null,

        images: [],

        error: null,
    });


    useEffect(() => {
        if (
            !validEventId ||
            !requestKey
        ) {
            return;
        }


        let cancelled =
            false;


        getEventImagesRequest(
            eventId, admin,
        )
            .then(
                (
                    images,
                ) => {
                    if (cancelled) {
                        return;
                    }


                    setState({
                        requestKey,

                        images,

                        error: null,
                    });
                },
            )
            .catch(
                (
                    requestError,
                ) => {
                    if (cancelled) {
                        return;
                    }


                    setState({
                        requestKey,

                        images: [],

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
        eventId,
        requestKey,
        validEventId, admin,
    ]);


    const loading =
        validEventId &&
        state.requestKey !==
        requestKey;


    const images =
        useMemo(
            () =>
                state.requestKey ===
                requestKey
                    ? state.images
                    : [],
            [
                requestKey,
                state,
            ],
        );


    const error =
        state.requestKey ===
        requestKey
            ? state.error
            : null;


    return {
        images,

        loading,

        error,
    };
}