import {apiFetch} from "../services/api";
import type {IEvent} from "../services/events/IEvent.interfaces";
import type {ICategory} from "../services/categories/ICategory.interfaces";
export async function getDashboard(signal: AbortSignal) {
    const [events,categories,photos] = await Promise.all([
        apiFetch<IEvent[]>("/events",{signal}),apiFetch<ICategory[]>("/categories",{signal}),
        apiFetch<{total:number}>("/events/admin/photo-count",{signal}),
    ]);
    return {events,categories,photos};
}
export function updateCategoryOrder(ids:number[]) {
    return apiFetch<void>("/categories/order",{method:"PATCH",body:JSON.stringify({ids})});
}
