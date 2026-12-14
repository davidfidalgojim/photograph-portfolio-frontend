import { apiFetch } from "../api";
import type { IEventImage } from "../event-image/IEventImage.interfaces.ts";
export { getCategoriesRequest as galleryCategories } from "../categories/categoryService";
export function eventPhotos(id: string, signal: AbortSignal) {
    return apiFetch<IEventImage[]>("/events/" + id + "/images/admin", { signal });
}
export function editPhoto(
    event: string,
    id: number,
    alt_esp: string,
    sort_order: number,
    featured_order: number | null,
) {
    return apiFetch("/events/" + event + "/images/" + id, {
        method: "PATCH",
        body: JSON.stringify({ alt_esp, sort_order, featured_order }),
    });
}
export function detachPhoto(event: string, id: number) {
    return apiFetch("/events/" + event + "/images/" + id, { method: "DELETE" });
}
