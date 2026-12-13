import {
    apiFetch,
} from "../api.ts";

import type {
    ICreateEventRequest,
    IEvent,
    IUpdateEventRequest,
} from "./IEvent.interfaces.ts";


export function getEventsRequest() {
    return apiFetch<IEvent[]>(
        "/events",
    );
}


export function getEventsByMonthRequest(
    month: string,
) {
    return apiFetch<IEvent[]>(
        `/events/calendar?month=${encodeURIComponent(
            month,
        )}`,
    );
}


export function getEventByIdRequest(
    id: number | string, admin = false,
) {
    return apiFetch<IEvent>(
        admin ? `/events/admin/${id}` : `/events/${id}`,
    );
}


export function createEventRequest(
    data: ICreateEventRequest,
) {
    return apiFetch<IEvent>(
        "/events",
        {
            method: "POST",

            body: JSON.stringify(
                data,
            ),
        },
    );
}


export function updateEventRequest(
    id: number | string,

    data: IUpdateEventRequest,
) {
    return apiFetch<IEvent>(
        `/events/${id}`,
        {
            method: "PATCH",

            body: JSON.stringify(
                data,
            ),
        },
    );
}


export function deleteEventRequest(
    id: number | string,
) {
    return apiFetch<void>(
        `/events/${id}`,
        {
            method: "DELETE",
        },
    );
}

export function getNearestEventsRequest(
    limit = 3,
) {
    return apiFetch<IEvent[]>(
        `/events/nearest?limit=${limit}`,
    );
}