import { apiFetch } from "../api.ts";

import type {
    ICreateEquipmentRequest,
    IEquipment,
    IUpdateEquipmentRequest,
} from "./IEquipment.interfaces.ts";

export function getEquipmentRequest() {
    return apiFetch<IEquipment[]>(
        "/equipment",
    );
}

export function getEquipmentByIdRequest(
    id: number | string,
) {
    return apiFetch<IEquipment>(
        `/equipment/${id}`,
    );
}

export function createEquipmentRequest(
    data: ICreateEquipmentRequest,
) {
    return apiFetch<IEquipment>(
        "/equipment",
        {
            method: "POST",
            body: JSON.stringify(data),
        },
    );
}

export function updateEquipmentRequest(
    id: number | string,
    data: IUpdateEquipmentRequest,
) {
    return apiFetch<IEquipment>(
        `/equipment/${id}`,
        {
            method: "PATCH",
            body: JSON.stringify(data),
        },
    );
}

export function deleteEquipmentRequest(
    id: number | string,
) {
    return apiFetch<void>(
        `/equipment/${id}`,
        {
            method: "DELETE",
        },
    );
}