import {
    useCallback,
    useState,
} from "react";

import type {
    IEventImage,
} from "../../services/event-image/IEventImage.interfaces.ts";
import type {EventFrontPageSelection} from "../../services/events/IEventFrontPage.interfaces.ts";
import {removeEventFrontPage, setEventFrontPage} from "../../services/events/event-front-page.service.ts";


interface ApplyFrontPageOptions {
    eventId: number;

    selection:
        EventFrontPageSelection;

    uploadedImages?:
        IEventImage[];
}


export function useEventFrontPage() {
    const [
        savingFrontPage,
        setSavingFrontPage,
    ] =
        useState(
            false,
        );


    const [
        frontPageError,
        setFrontPageError,
    ] =
        useState<string | null>(
            null,
        );


    const applyFrontPage =
        useCallback(
            async ({
                       eventId,
                       selection,
                       uploadedImages =
                       [],
                   }: ApplyFrontPageOptions) => {
                try {
                    setSavingFrontPage(
                        true,
                    );

                    setFrontPageError(
                        null,
                    );


                    if (
                        selection ===
                        null
                    ) {
                        await removeEventFrontPage(
                            eventId,
                        );

                        return;
                    }

                    if (
                        selection.type ===
                        "existing"
                    ) {
                        await setEventFrontPage(
                            eventId,
                            selection.imageId,
                        );

                        return;
                    }

                    const uploadedImage =
                        uploadedImages[
                            selection.fileIndex
                            ];


                    if (
                        !uploadedImage
                    ) {
                        throw new Error(
                            "No se ha podido identificar la fotografía seleccionada como portada.",
                        );
                    }


                    await setEventFrontPage(
                        eventId,
                        uploadedImage.id,
                    );
                } catch (
                    error
                    ) {
                    const message =
                        error instanceof Error
                            ? error.message
                            : "No se ha podido guardar la portada.";


                    setFrontPageError(
                        message,
                    );


                    throw error;
                } finally {
                    setSavingFrontPage(
                        false,
                    );
                }
            },
            [],
        );


    return {
        applyFrontPage,

        savingFrontPage,

        frontPageError,
    };
}