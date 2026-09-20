import {
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    getEquipmentByIdRequest,
} from "../../services/equipment/equipmentService.ts";

import type {
    IEquipment,
} from "../../services/equipment/IEquipment.interfaces.ts";

interface EquipmentState {
    requestId: number | string | null;
    equipment: IEquipment | null;
    error: string | null;
}

export function useEquipmentById(
    id?: number | string,
) {
    const [state, setState] =
        useState<EquipmentState>({
            requestId: null,
            equipment: null,
            error: null,
        });

    const [reloading, setReloading] =
        useState(false);

    const hasValidId =
        id !== undefined &&
        id !== null &&
        id !== "";

    useEffect(() => {
        if (!hasValidId) {
            return;
        }

        let cancelled = false;

        getEquipmentByIdRequest(id)
            .then((response) => {
                if (cancelled) {
                    return;
                }

                setState({
                    requestId: id,
                    equipment: response,
                    error: null,
                });
            })
            .catch((requestError: unknown) => {
                if (cancelled) {
                    return;
                }

                setState({
                    requestId: id,
                    equipment: null,
                    error:
                        requestError instanceof Error
                            ? requestError.message
                            : "No se ha podido cargar el equipo.",
                });
            });

        return () => {
            cancelled = true;
        };
    }, [
        id,
        hasValidId,
    ]);

    const reloadEquipment =
        useCallback(async () => {
            if (!hasValidId) {
                return;
            }

            setReloading(true);

            try {
                const response =
                    await getEquipmentByIdRequest(
                        id,
                    );

                setState({
                    requestId: id,
                    equipment: response,
                    error: null,
                });
            } catch (requestError) {
                setState({
                    requestId: id,
                    equipment: null,
                    error:
                        requestError instanceof Error
                            ? requestError.message
                            : "No se ha podido cargar el equipo.",
                });
            } finally {
                setReloading(false);
            }
        }, [
            id,
            hasValidId,
        ]);

    const loading =
        hasValidId &&
        (
            state.requestId !== id ||
            reloading
        );

    const error =
        !hasValidId
            ? "No se ha indicado un equipo válido."
            : state.requestId === id
                ? state.error
                : null;

    const equipment =
        state.requestId === id
            ? state.equipment
            : null;

    return {
        equipment,
        loading,
        error,
        reloadEquipment,
    };
}