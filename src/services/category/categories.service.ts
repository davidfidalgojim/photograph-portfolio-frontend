import type {
    ICategory,
} from "./ICategory.interfaces.ts";
import {apiFetch} from "../api.ts";


export async function getPublicCategoriesRequest():
    Promise<ICategory[]> {
    return await apiFetch<
        ICategory[]
    >(
        "/categories",
    );
}