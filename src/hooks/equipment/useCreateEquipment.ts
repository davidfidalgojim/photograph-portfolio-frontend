import {
    useCallback,
    useState,
} from "react";
import type {ICreateEquipmentRequest, IEquipment} from "../../services/equipment/IEquipment.interfaces.ts";
import {createEquipmentRequest} from "../../services/equipment/equipmentService.ts";

export function useCreateEquipment() {
    const [loading, setLoading] =
        useState(false);

    const [error, setError] =
        useState<string | null>(null);

    const createEquipment =
        useCallback(
            async (
                data: ICreateEquipmentRequest,
            ): Promise<IEquipment> => {
                setLoading(true);
                setError(null);

                try {
                    return await createEquipmentRequest(
                        data,
                    );
                } catch (requestError) {
                    const message =
                        requestError instanceof Error
                            ? requestError.message
                            : "No se ha podido crear el equipo.";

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
        createEquipment,
        loading,
        error,
        clearError,
    };
}