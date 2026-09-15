import {
    useCallback,
    useState,
} from "react";
import type {IContactRequest, IContactResponse} from "../services/contact/IContact.interfaces.ts";
import {sendContactRequest} from "../services/contact/contact.service.ts";

export function useSendContact() {
    const [
        loading,
        setLoading,
    ] = useState(false);

    const [
        error,
        setError,
    ] = useState<unknown>(null);

    const clearError =
        useCallback(() => {
            setError(null);
        }, []);

    const sendContact =
        useCallback(
            async (
                data: IContactRequest,
            ): Promise<IContactResponse> => {
                setLoading(true);
                setError(null);

                try {
                    return await sendContactRequest(
                        data,
                    );
                } catch (requestError) {
                    setError(
                        requestError,
                    );

                    throw requestError;
                } finally {
                    setLoading(false);
                }
            },
            [],
        );

    return {
        sendContact,

        loading,

        error,

        clearError,
    };
}