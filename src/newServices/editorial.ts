import {apiFetch} from "../services/api";
import type {ICategory} from "../services/categories/ICategory.interfaces";
import type {IEvent} from "../services/events/IEvent.interfaces";
import type {ISocialLink} from "../services/social-link/ISocialLink.interfaces";
import {getSettings} from "./settings";
export {sendContactRequest} from "../services/contact/contact.service";

export async function getCatalogue(signal: AbortSignal) {
    const [events, categories] = await Promise.all([
        apiFetch<IEvent[]>("/events/gallery", {signal}),
        apiFetch<ICategory[]>("/categories", {signal}),
    ]);
    return {events, categories};
}

export async function getContact(signal: AbortSignal) {
    const [settings, links] = await Promise.all([
        getSettings(signal),
        apiFetch<ISocialLink[]>("/social-links/public", {signal}),
    ]);
    return {...settings, links: links.filter(link => /^https?:\/\//i.test(link.url))};
}

export function getReport(id: string, signal: AbortSignal, preview=false) {
    return apiFetch<IEvent>((preview ? "/events/admin/" : "/events/") + encodeURIComponent(id), {signal});
}

export function reportPath(event: IEvent) {
    const slug = event.title_esp.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
        .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return "/reportajes/" + event.id + "/" + (event.slug || slug || "reportaje");
}

export function imageUrl(url: string, width: number) {
    return url.replace("/image/upload/", "/image/upload/f_auto,q_auto,c_limit,w_" + width + "/");
}
export function findReports(query:URLSearchParams,signal:AbortSignal){
    return apiFetch<{items:IEvent[];total:number}>("/events/reports?"+query,{signal});
}
