import { apiFetch } from "../api.ts";

import type {
    IContactRequest,
    IContactResponse,
} from "./IContact.interfaces.ts";

export function sendContactRequest(
    data: IContactRequest,
) {
    return apiFetch<IContactResponse>(
        "/contact",
        {
            method: "POST",
            body: JSON.stringify(data),
        },
    );
}