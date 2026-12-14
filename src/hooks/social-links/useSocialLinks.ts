import { useCallback, useEffect, useState } from "react";

import {
    createSocialLinkRequest,
    deleteSocialLinkRequest,
    getSocialLinksRequest,
    updateSocialLinkRequest,
} from "../../services/social-link/social-links.service.ts";

import type {
    ICreateSocialLinkRequest,
    ISocialLink,
    IUpdateSocialLinkRequest,
} from "../../services/social-link/ISocialLink.interfaces.ts";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    return "Ha ocurrido un error inesperado.";
}

function sortSocialLinks(links: ISocialLink[]): ISocialLink[] {
    return [...links].sort((first, second) => {
        if (first.sort_order !== second.sort_order) {
            return first.sort_order - second.sort_order;
        }

        return first.id - second.id;
    });
}

export function useSocialLinks() {
    const [socialLinks, setSocialLinks] = useState<ISocialLink[]>([]);

    const [loading, setLoading] = useState(true);

    const [creating, setCreating] = useState(false);

    const [updatingId, setUpdatingId] = useState<number | null>(null);

    const [deletingId, setDeletingId] = useState<number | null>(null);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        getSocialLinksRequest()
            .then((data) => {
                if (cancelled) {
                    return;
                }

                setSocialLinks(sortSocialLinks(data));

                setError(null);
            })
            .catch((requestError: unknown) => {
                if (cancelled) {
                    return;
                }

                setError(getErrorMessage(requestError));
            })
            .finally(() => {
                if (cancelled) {
                    return;
                }

                setLoading(false);
            });

        return () => {
            cancelled = true;
        };
    }, []);

    const load = useCallback(async () => {
        try {
            setLoading(true);

            setError(null);

            const data = await getSocialLinksRequest();

            const sorted = sortSocialLinks(data);

            setSocialLinks(sorted);

            return sorted;
        } catch (requestError) {
            const message = getErrorMessage(requestError);

            setError(message);

            throw requestError;
        } finally {
            setLoading(false);
        }
    }, []);

    const createSocialLink = useCallback(async (data: ICreateSocialLinkRequest) => {
        try {
            setCreating(true);

            setError(null);

            const created = await createSocialLinkRequest(data);

            setSocialLinks((current) => sortSocialLinks([...current, created]));

            return created;
        } catch (requestError) {
            const message = getErrorMessage(requestError);

            setError(message);

            throw requestError;
        } finally {
            setCreating(false);
        }
    }, []);

    const updateSocialLink = useCallback(
        async (
            id: number,

            data: IUpdateSocialLinkRequest,
        ) => {
            try {
                setUpdatingId(id);

                setError(null);

                const updated = await updateSocialLinkRequest(id, data);

                setSocialLinks((current) =>
                    sortSocialLinks(
                        current.map((socialLink) => (socialLink.id === id ? updated : socialLink)),
                    ),
                );

                return updated;
            } catch (requestError) {
                const message = getErrorMessage(requestError);

                setError(message);

                throw requestError;
            } finally {
                setUpdatingId(null);
            }
        },
        [],
    );

    const deleteSocialLink = useCallback(async (id: number) => {
        try {
            setDeletingId(id);

            setError(null);

            await deleteSocialLinkRequest(id);

            setSocialLinks((current) => current.filter((socialLink) => socialLink.id !== id));
        } catch (requestError) {
            const message = getErrorMessage(requestError);

            setError(message);

            throw requestError;
        } finally {
            setDeletingId(null);
        }
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        socialLinks,

        loading,

        creating,

        updatingId,

        deletingId,

        error,

        load,

        createSocialLink,

        updateSocialLink,

        deleteSocialLink,

        clearError,
    };
}
