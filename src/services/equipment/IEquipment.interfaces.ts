export type EquipmentType =
    | "camera"
    | "lens"
    | "objective"
    | (string & {});

export interface IEquipment {
    id: number;

    name: string;

    type: EquipmentType;

    created_at: string;
    updated_at: string;
}

export interface ICreateEquipmentRequest {
    name: string;
    type: EquipmentType;
}

export interface IUpdateEquipmentRequest {
    name?: string;
    type?: EquipmentType;
}