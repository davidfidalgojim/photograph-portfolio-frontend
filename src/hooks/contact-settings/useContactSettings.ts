import { useCallback, useEffect, useState } from "react";

import {
    getContactSettingsRequest,
    updateContactEmailRequest,
} from "../../services/contact-settings/contact-settings.service.ts";

import type { IContactSettings } from "../../services/contact-settings/IContactSettings.interfaces.ts";

function getErrorMessage(error: unknown): string {
    if (error instanceof Error) {
        return error.message;
    }

    return "Ha ocurrido un error inesperado.";
}

export function useContactSettings() {
    const [settings, setSettings] = useState<IContactSettings | null>(null);

    const [loading, setLoading] = useState(true);

    const [saving, setSaving] = useState(false);

    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        let cancelled = false;

        getContactSettingsRequest()
            .then((data) => {
                if (cancelled) {
                    return;
                }

                setSettings(data);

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

            const data = await getContactSettingsRequest();

            setSettings(data);

            return data;
        } catch (requestError) {
            const message = getErrorMessage(requestError);

            setError(message);

            throw requestError;
        } finally {
            setLoading(false);
        }
    }, []);

    const saveEmail = useCallback(async (email: string) => {
        try {
            setSaving(true);

            setError(null);

            const updated = await updateContactEmailRequest(email);

            setSettings(updated);

            return updated;
        } catch (requestError) {
            const message = getErrorMessage(requestError);

            setError(message);

            throw requestError;
        } finally {
            setSaving(false);
        }
    }, []);

    const clearError = useCallback(() => {
        setError(null);
    }, []);

    return {
        settings,

        loading,

        saving,

        error,

        load,

        saveEmail,

        clearError,
    };
}
