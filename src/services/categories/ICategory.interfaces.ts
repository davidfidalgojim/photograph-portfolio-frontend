export interface ICategory {
    id: number;
    name_esp: string;
    name_eng: string;
    lucide_icon: string;
}

export interface ICreateCategoryRequest {
    name_esp: string;
    name_eng: string;
    lucide_icon: string;
}

export interface IUpdateCategoryRequest {
    name_esp?: string;
    name_eng?: string;
    lucide_icon?: string;
}