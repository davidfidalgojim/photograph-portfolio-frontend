export interface IEventImage {
    id: number;

    asset_id: string;

    public_id: string;

    secure_url: string;

    width: number;

    height: number;

    format: string;

    bytes: number | null;

    sort_order: number;

    alt_esp?: string | null;

    alt_eng?: string | null;
}


export interface ICloudinaryUploadSignature {
    cloudName: string;

    apiKey: string;

    timestamp: number;

    signature: string;

    folder: string;
}


export interface ICloudinaryUploadResponse {
    asset_id: string;

    public_id: string;

    secure_url: string;

    width: number;

    height: number;

    format: string;

    bytes: number;
}