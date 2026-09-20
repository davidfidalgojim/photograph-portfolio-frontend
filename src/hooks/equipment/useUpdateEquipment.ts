import {
    useCallback,
    useState,
} from "react";
import type {IEquipment, IUpdateEquipmentRequest} from "../../services/equipment/IEquipment.interfaces.ts";
import {updateEquipmentRequest} from "../../services/equipment/equipmentService.ts";

export function useUpdateEquipment() {
    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const updateEquipment =
        useCallback(
            async (
                id: number | string,
                data: IUpdateEquipmentRequest,
            ): Promise<IEquipment> => {
                setLoading(true);
                setError(null);

                try {
                    return await updateEquipmentRequest(
                        id,
                        data,
                    );
                } catch (requestError) {
                    const message =
                        requestError instanceof Error
                            ? requestError.message
                            : "No se ha podido actualizar el equipo.";

                    setError(message);

                    throw requestError;
                } finally {
                    setLoading(false);
                }
            },
            [],
        );

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    return {
        updateEquipment,
        loading,
        error,
        clearError,
    };
}