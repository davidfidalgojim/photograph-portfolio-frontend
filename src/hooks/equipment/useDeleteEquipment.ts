import {
    useCallback,
    useState,
} from "react";
import {deleteEquipmentRequest} from "../../services/equipment/equipmentService.ts";

export function useDeleteEquipment() {
    const [deletingId, setDeletingId] =
        useState<number | null>(null);

    const [error, setError] =
        useState<string | null>(null);

    const deleteEquipment =
        useCallback(
            async (
                id: number,
            ): Promise<void> => {
                setDeletingId(id);
                setError(null);

                try {
                    await deleteEquipmentRequest(
                        id,
                    );
                } catch (requestError) {
                    const message =
                        requestError instanceof Error
                            ? requestError.message
                            : "No se ha podido eliminar el equipo.";

                    setError(message);

                    throw requestError;
                } finally {
                    setDeletingId(null);
                }
            },
            [],
        );

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    return {
        deleteEquipment,
        deletingId,
        error,
        clearError,
    };
}