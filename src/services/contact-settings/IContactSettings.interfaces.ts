export interface IContactSettings {
    id: number;

    email: string;

    created_at: string;

    updated_at: string;
}


export interface IUpdateContactEmailRequest {
    email: string;
}