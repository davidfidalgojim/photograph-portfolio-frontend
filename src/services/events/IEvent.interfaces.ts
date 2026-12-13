import type {
    IEventImage,
} from "../event-image/event-images.service.ts";

import type {
    ICategory,
} from "../category/ICategory.interfaces.ts";

import type {
    IEquipment,
} from "../equipment/IEquipment.interfaces.ts";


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
    is_published: boolean;
    featured_order: number;
    published_at: string | null;
    slug: string | null;
    introduction: string | null;

    front_page:
        IEventImage |
        null;

    categories:
        ICategory[];

    /*
     * findOne y findAll cargan esta relación.
     */
    equipment:
        IEquipment[];

    /*
     * findOne carga images, pero otros endpoints de eventos
     * pueden no incluirlas, por eso la dejamos opcional.
     */
    images?:
        IEventImage[];
}


export interface ICreateEventRequest {
    title_esp: string;
    title_eng: string;

    description_esp: string;
    description_eng: string;

    event_date: string;

    location: string;

    introduction?: string;
    slug?: string | null;
    published_at?: string;
    featured_order?: number;
    is_selected?: boolean;
    is_published?: boolean;

    category_ids?: number[];

    equipment_ids?: number[];
}


export interface IUpdateEventRequest {
    title_esp?: string;
    title_eng?: string;

    description_esp?: string;
    description_eng?: string;

    event_date?: string;

    location?: string;

    introduction?: string;
    slug?: string | null;
    published_at?: string;
    featured_order?: number;
    is_selected?: boolean;
    is_published?: boolean;

    category_ids?: number[];

    equipment_ids?: number[];
}
