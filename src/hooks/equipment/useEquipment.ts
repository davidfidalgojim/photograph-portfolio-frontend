import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getEquipmentRequest,
} from "../../services/equipment/equipmentService.ts";

import type {
    IEquipment,
} from "../../services/equipment/IEquipment.interfaces.ts";

export function useEquipment() {
    const [equipment, setEquipment] =
        useState<IEquipment[]>([]);

    const [loading, setLoading] =
        useState(true);

    const [error, setError] =
        useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        getEquipmentRequest()
            .then((response) => {
                if (cancelled) {
                    return;
                }

                setEquipment(response);
                setError(null);
            })
            .catch((requestError: unknown) => {
                if (cancelled) {
                    return;
                }

                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : "No se han podido cargar los equipos.",
                );
            })
            .finally(() => {
                if (cancelled) {
                    return;
                }

                setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const reloadEquipment =
        useCallback(async () => {
            setLoading(true);
            setError(null);

            try {
                const response =
                    await getEquipmentRequest();

                setEquipment(response);
            } catch (requestError) {
                setError(
                    requestError instanceof Error
                        ? requestError.message
                        : "No se han podido cargar los equipos.",
                );
            } finally {
                setLoading(false);
            }
        }, []);

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    return {
        equipment,
        loading,
        error,
        reloadEquipment,
        clearError,
    };
}