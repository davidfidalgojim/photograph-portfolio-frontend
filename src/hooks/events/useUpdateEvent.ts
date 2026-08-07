import {
    useCallback,
    useState,
} from "react";
import {updateEventRequest} from "../../services/events/events.service.ts";
import type {IEvent, IUpdateEventRequest} from "../../services/events/IEvent.interfaces.ts";


export function useUpdateEvent() {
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


    const updateEvent =
        useCallback(
            async (
                id: number | string,

                data:
                IUpdateEventRequest,
            ): Promise<IEvent> => {
                setLoading(true);
                setError(null);

                try {
                    return await updateEventRequest(
                        id,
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
        updateEvent,

        loading,

        error,

        clearError,
    };
}