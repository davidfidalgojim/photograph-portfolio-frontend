import {
    useCallback,
    useState,
} from "react";
import {createEventRequest} from "../../services/events/events.service.ts";
import type {ICreateEventRequest, IEvent} from "../../services/events/IEvent.interfaces.ts";


export function useCreateEvent() {
    const [
        loading,
        setLoading,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState<unknown>(null);


    const clearError =
        useCallback(() => {
            setError(null);
        }, []);


    const createEvent =
        useCallback(
            async (
                data:
                ICreateEventRequest,
            ): Promise<IEvent> => {
                setLoading(true);
                setError(null);

                try {
                    return await createEventRequest(
                        data,
                    );
                } catch (requestError) {
                    setError(
                        requestError,
                    );

                    throw requestError;
                } finally {
                    setLoading(false);
                }
            },
            [],
        );


    return {
        createEvent,

        loading,

        error,

        clearError,
    };
}