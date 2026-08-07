import {
    apiFetch,
} from "../api.ts";

import type {
    ICloudinaryUploadResponse,
    ICloudinaryUploadSignature,
    IEventImage,
} from "./IEventImage.interfaces.ts";


export function getEventImagesRequest(
    eventId: number | string,
) {
    return apiFetch<IEventImage[]>(
        `/events/${eventId}/images`,
    );
}


export function getEventImageUploadSignatureRequest(
    eventId: number | string,
) {
    return apiFetch<ICloudinaryUploadSignature>(
        `/events/${eventId}/images/signature`,
        {
            method:
                "POST",
        },
    );
}


export function saveEventImageRequest(
    eventId: number | string,

    image: ICloudinaryUploadResponse,
) {
    return apiFetch<IEventImage>(
        `/events/${eventId}/images`,
        {
            method:
                "POST",

            body:
                JSON.stringify({
                    asset_id:
                    image.asset_id,

                    public_id:
                    image.public_id,

                    secure_url:
                    image.secure_url,

                    width:
                    image.width,

                    height:
                    image.height,

                    format:
                    image.format,

                    bytes:
                    image.bytes,
                }),
        },
    );
}


/*
 * Sube UNA imagen directamente
 * desde React a Cloudinary.
 */
export async function uploadEventImageRequest(
    eventId: number | string,

    file: File,

    signature:
    ICloudinaryUploadSignature,
): Promise<IEventImage> {

    const formData =
        new FormData();


    formData.append(
        "file",
        file,
    );


    formData.append(
        "api_key",
        signature.apiKey,
    );


    formData.append(
        "timestamp",
        String(
            signature.timestamp,
        ),
    );


    formData.append(
        "signature",
        signature.signature,
    );


    formData.append(
        "folder",
        signature.folder,
    );


    const response =
        await fetch(
            `https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`,
            {
                method:
                    "POST",

                body:
                formData,
            },
        );


    if (!response.ok) {
        const responseText =
            await response.text();


        console.error(
            "Error de Cloudinary:",
            responseText,
        );


        throw new Error(
            "No se ha podido subir la imagen a Cloudinary.",
        );
    }


    const uploaded =
        await response.json() as
            ICloudinaryUploadResponse;


    /*
     * Cloudinary ya tiene el archivo.
     *
     * Ahora guardamos la información
     * de esa imagen en nuestra BD.
     */
    return saveEventImageRequest(
        eventId,
        uploaded,
    );
}


/*
 * Sube VARIAS imágenes.
 *
 * Se limita a 4 subidas simultáneas
 * para no lanzar 50-100 requests
 * de golpe.
 */
export async function uploadEventImagesRequest(
    eventId: number | string,

    files: File[],
): Promise<IEventImage[]> {

    if (
        files.length ===
        0
    ) {
        return [];
    }


    /*
     * Pedimos UNA firma para
     * todo este lote.
     */
    const signature =
        await getEventImageUploadSignatureRequest(
            eventId,
        );


    const queue =
        [...files];


    const uploadedImages:
        IEventImage[] =
        [];


    async function worker() {

        while (
            queue.length >
            0
            ) {
            const file =
                queue.shift();


            if (!file) {
                return;
            }


            const image =
                await uploadEventImageRequest(
                    eventId,

                    file,

                    signature,
                );


            uploadedImages.push(
                image,
            );
        }
    }


    /*
     * Máximo 4 subidas
     * simultáneas.
     */
    const workerCount =
        Math.min(
            4,
            files.length,
        );


    await Promise.all(
        Array.from(
            {
                length:
                workerCount,
            },

            () =>
                worker(),
        ),
    );


    /*
     * Como los workers terminan
     * en diferente orden, podemos
     * ordenar por id si queremos
     * un resultado estable.
     */
    return uploadedImages;
}