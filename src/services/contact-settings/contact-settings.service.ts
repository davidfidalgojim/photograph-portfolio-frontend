import { apiFetch } from "../api.ts";

import type {
    IContactSettings,
    IUpdateContactEmailRequest,
} from "./IContactSettings.interfaces.ts";

export function getContactSettingsRequest(): Promise<IContactSettings> {
    return apiFetch<IContactSettings>("/contact-settings");
}

export function updateContactEmailRequest(email: string): Promise<IContactSettings> {
    const body: IUpdateContactEmailRequest = {
        email,
    };

    return apiFetch<IContactSettings>("/contact-settings/email", {
        method: "PATCH",

        body: JSON.stringify(body),
    });
}

export function getPublicContactSettingsRequest(): Promise<{
    email: string;
}> {
    return apiFetch<{
        email: string;
    }>("/contact-settings/public");
}
