export interface ISocialLink {
    id: number;

    name: string;

    lucide_icon: string;

    url: string;

    is_active: boolean;

    sort_order: number;

    created_at: string;

    updated_at: string;
}


export interface ICreateSocialLinkRequest {
    name: string;

    lucide_icon: string;

    url: string;

    is_active?: boolean;

    sort_order?: number;
}


export interface IUpdateSocialLinkRequest {
    name?: string;

    lucide_icon?: string;

    url?: string;

    is_active?: boolean;

    sort_order?: number;
}