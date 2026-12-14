import { apiFetch } from "../api.ts";

import type {
    ICreateSocialLinkRequest,
    ISocialLink,
    IUpdateSocialLinkRequest,
} from "./ISocialLink.interfaces.ts";

export function getSocialLinksRequest(): Promise<ISocialLink[]> {
    return apiFetch<ISocialLink[]>("/social-links");
}

export function createSocialLinkRequest(data: ICreateSocialLinkRequest): Promise<ISocialLink> {
    return apiFetch<ISocialLink>("/social-links", {
        method: "POST",

        body: JSON.stringify(data),
    });
}

export function updateSocialLinkRequest(
    id: number,

    data: IUpdateSocialLinkRequest,
): Promise<ISocialLink> {
    return apiFetch<ISocialLink>(`/social-links/${id}`, {
        method: "PATCH",

        body: JSON.stringify(data),
    });
}

export function deleteSocialLinkRequest(id: number): Promise<void> {
    return apiFetch<void>(`/social-links/${id}`, {
        method: "DELETE",
    });
}

export function getPublicSocialLinksRequest(): Promise<ISocialLink[]> {
    return apiFetch<ISocialLink[]>("/social-links/public");
}
