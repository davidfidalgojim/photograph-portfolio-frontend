export interface IEvent {
    id: number;

    title_esp: string;
    title_eng: string;

    description_esp: string;
    description_eng: string;

    event_date: string;

    location: string;

    created_at: string;
    updated_at: string;
}

export interface ICreateEventRequest {
    title_esp: string;
    title_eng: string;

    description_esp: string;
    description_eng: string;

    event_date: string;

    location: string;
}

export interface IUpdateEventRequest {
    title_esp?: string;
    title_eng?: string;

    description_esp?: string;
    description_eng?: string;

    event_date?: string;

    location?: string;
}