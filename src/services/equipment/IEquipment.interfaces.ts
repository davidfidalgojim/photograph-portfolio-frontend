export type EquipmentType =
    | "camera"
    | "objective";

export interface IEquipment {
    id: number;
    name: string;
    type: EquipmentType;
}

export interface ICreateEquipmentRequest {
    name: string;
    type: EquipmentType;
}

export interface IUpdateEquipmentRequest {
    name?: string;
    type?: EquipmentType;
}