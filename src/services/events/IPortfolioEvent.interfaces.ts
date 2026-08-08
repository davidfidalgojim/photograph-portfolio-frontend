import type {
    ICategory,
} from "../category/ICategory.interfaces.ts";


export interface IPortfolioEventImage {
    id: number;

    secure_url: string;

    alt_esp?: string | null;

    alt_eng?: string | null;
}


export interface IPortfolioEvent {
    id: number;

    title_esp: string;

    title_eng: string;

    description_esp: string;

    description_eng: string;

    event_date: string;

    location: string;

    is_selected: boolean;

    front_page:
        IPortfolioEventImage |
        null;

    categories:
        ICategory[];
}