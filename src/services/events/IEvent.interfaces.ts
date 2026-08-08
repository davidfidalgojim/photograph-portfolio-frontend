import type {IEventImage} from "../event-image/event-images.service.ts";
import type {ICategory} from "../category/ICategory.interfaces.ts";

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

    is_selected: boolean;

    front_page:
        IEventImage |
        null;

    categories:
        ICategory[];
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