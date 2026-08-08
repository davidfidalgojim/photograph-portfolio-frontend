import {
    apiFetch,
} from "../api.ts";

import type {
    IContactSettings,
    IUpdateContactEmailRequest,
} from "./IContactSettings.interfaces.ts";


/*
 * =========================================================
 * Admin - obtener configuración
 * =========================================================
 */

export function getContactSettingsRequest():
    Promise<IContactSettings> {
    return apiFetch<IContactSettings>(
        "/contact-settings",
    );
}


/*
 * =========================================================
 * Admin - actualizar email
 * =========================================================
 */

export function updateContactEmailRequest(
    email: string,
): Promise<IContactSettings> {
    const body:
        IUpdateContactEmailRequest = {
        email,
    };


    return apiFetch<IContactSettings>(
        "/contact-settings/email",
        {
            method: "PATCH",

            body:
                JSON.stringify(
                    body,
                ),
        },
    );
}


/*
 * =========================================================
 * Public
 * =========================================================
 *
 * Te servirá después para la landing.
 */

export function getPublicContactSettingsRequest():
    Promise<{
        email: string;
    }> {
    return apiFetch<{
        email: string;
    }>(
        "/contact-settings/public",
    );
}