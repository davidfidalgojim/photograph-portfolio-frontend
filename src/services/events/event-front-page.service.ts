const BACKEND_URL = (
    import.meta.env.VITE_API_URL ??
    "http://localhost:3018"
).replace(
    /\/$/,
    "",
);


const API_URL =
    `${BACKEND_URL}/api`;


/*
 * =========================================================
 * Error helper
 * =========================================================
 */

async function getErrorMessage(
    response: Response,
): Promise<string> {
    try {
        const data =
            (await response.json()) as {
                message?:
                    string |
                    string[];
            };


        if (
            Array.isArray(
                data.message,
            )
        ) {
            return data.message.join(
                ", ",
            );
        }


        if (
            typeof data.message ===
            "string"
        ) {
            return data.message;
        }
    } catch {
        /*
         * La respuesta puede no ser JSON.
         */
    }


    return (
        `Error ${response.status}`
    );
}


/*
 * =========================================================
 * Set front page
 * =========================================================
 */

export async function setEventFrontPage(
    eventId: number,
    imageId: number,
): Promise<void> {
    const response =
        await fetch(
            `${API_URL}/events/${eventId}/front-page/${imageId}`,
            {
                method:
                    "PATCH",

                credentials:
                    "include",
            },
        );


    if (
        !response.ok
    ) {
        throw new Error(
            await getErrorMessage(
                response,
            ),
        );
    }
}


/*
 * =========================================================
 * Remove front page
 * =========================================================
 */

export async function removeEventFrontPage(
    eventId: number,
): Promise<void> {
    const response =
        await fetch(
            `${API_URL}/events/${eventId}/front-page`,
            {
                method:
                    "DELETE",

                credentials:
                    "include",
            },
        );


    if (
        !response.ok
    ) {
        throw new Error(
            await getErrorMessage(
                response,
            ),
        );
    }
}