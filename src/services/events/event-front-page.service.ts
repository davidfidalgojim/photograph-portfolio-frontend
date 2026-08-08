import {apiFetch} from "../api.ts";

export async function setEventFrontPage(
    eventId: number,
    imageId: number,
): Promise<void> {
    await apiFetch(
        `/events/${eventId}/front-page/${imageId}`,
        {
            method:
                "PATCH",
        },
    );
}

export async function removeEventFrontPage(
    eventId: number,
): Promise<void> {
    await apiFetch(
        `/events/${eventId}/front-page`,
        {
            method:
                "DELETE",
        },
    );
}