import {
    apiFetch,
} from "../api.ts";

import type {
    ICreateSocialLinkRequest,
    ISocialLink,
    IUpdateSocialLinkRequest,
} from "./ISocialLink.interfaces.ts";


/*
 * =========================================================
 * Admin - todas
 * =========================================================
 */

export function getSocialLinksRequest():
    Promise<ISocialLink[]> {
    return apiFetch<ISocialLink[]>(
        "/social-links",
    );
}


/*
 * =========================================================
 * Admin - crear
 * =========================================================
 */

export function createSocialLinkRequest(
    data:
    ICreateSocialLinkRequest,
): Promise<ISocialLink> {
    return apiFetch<ISocialLink>(
        "/social-links",
        {
            method:
                "POST",

            body:
                JSON.stringify(
                    data,
                ),
        },
    );
}


/*
 * =========================================================
 * Admin - actualizar
 * =========================================================
 */

export function updateSocialLinkRequest(
    id:
    number,

    data:
    IUpdateSocialLinkRequest,
): Promise<ISocialLink> {
    return apiFetch<ISocialLink>(
        `/social-links/${id}`,
        {
            method:
                "PATCH",

            body:
                JSON.stringify(
                    data,
                ),
        },
    );
}


/*
 * =========================================================
 * Admin - eliminar
 * =========================================================
 */

export function deleteSocialLinkRequest(
    id:
    number,
): Promise<void> {
    return apiFetch<void>(
        `/social-links/${id}`,
        {
            method:
                "DELETE",
        },
    );
}


/*
 * =========================================================
 * Public
 * =========================================================
 *
 * Solo devuelve las activas según
 * tu backend.
 */

export function getPublicSocialLinksRequest():
    Promise<ISocialLink[]> {
    return apiFetch<ISocialLink[]>(
        "/social-links/public",
    );
}