import { apiFetch } from "../api.ts";

import type {
    ICategory,
    ICreateCategoryRequest,
    IUpdateCategoryRequest,
} from "./ICategory.interfaces.ts";

export function getCategoriesRequest() {
    return apiFetch<ICategory[]>(
        "/categories",
    );
}

export function getCategoryByIdRequest(
    id: number | string,
) {
    return apiFetch<ICategory>(
        `/categories/${id}`,
    );
}

export function createCategoryRequest(
    data: ICreateCategoryRequest,
) {
    return apiFetch<ICategory>(
        "/categories",
        {
            method: "POST",
            body: JSON.stringify(data),
        },
    );
}

export function updateCategoryRequest(
    id: number | string,
    data: IUpdateCategoryRequest,
) {
    return apiFetch<ICategory>(
        `/categories/${id}`,
        {
            method: "PATCH",
            body: JSON.stringify(data),
        },
    );
}

export function deleteCategoryRequest(
    id: number | string,
) {
    return apiFetch<void>(
        `/categories/${id}`,
        {
            method: "DELETE",
        },
    );
}