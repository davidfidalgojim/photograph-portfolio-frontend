
export interface ICategory {
    id: number;
    display_order: number;
    name_esp: string;
    name_eng: string;
    isOnLanding: boolean;
    coverImageUrl: string | null;
    coverPublicId: string | null;
}

export interface ICreateCategoryRequest {
    name_esp: string;
    name_eng: string;
    isOnLanding?: boolean;
}

export interface IUpdateCategoryRequest {
    name_esp?: string;
    name_eng?: string;
    isOnLanding?: boolean;
}

export interface ICategoryUploadSignature {
    local?:boolean;
    cloudName: string;
    apiKey: string;
    timestamp: number;
    signature: string;
    folder: string;
}

export interface ICategoryCoverUploadResponse {
    public_id: string;
    secure_url: string;
}

export interface IUpdateCategoryCoverRequest {
    publicId: string;
}
