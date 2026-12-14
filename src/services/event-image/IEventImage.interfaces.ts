export interface IEventImage {
    id: number;

    asset_id: string;

    public_id: string;

    secure_url: string;

    width: number;

    height: number;

    format: string;

    bytes: number | null;

    featured_order?: number | null;
    sort_order: number;

    created_at?: string;

    updated_at?: string;

    alt_esp?: string | null;

    alt_eng?: string | null;
}
