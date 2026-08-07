import {
    useCallback,
    useState,
} from "react";
import {deleteEventRequest} from "../../services/events/events.service.ts";


export function useDeleteEvent() {
    const [
        deletingId,
        setDeletingId,
    ] = useState<number | null>(
        null,
    );

    const [
        error,
        setError,
    ] = useState<unknown>(null);


    const clearError =
        useCallback(() => {
            setError(null);
        }, []);


    const deleteEvent =
        useCallback(
            async (
                id: number,
            ): Promise<void> => {
                setDeletingId(id);
                setError(null);

                try {
                    await deleteEventRequest(
                        id,
                    );
                } catch (requestError) {
                    setError(
                        requestError,
                    );

                    throw requestError;
                } finally {
                    setDeletingId(null);
                }
            },
            [],
        );


    return {
        deleteEvent,

        deletingId,

        error,

        clearError,
    };
}