import { MAX_IMAGE_UPLOAD_BYTES } from "../image-upload-limits";
import {
    apiFetch,
} from "../api.ts";

import type { IEventImage } from "./IEventImage.interfaces.ts";

export type { IEventImage } from "./IEventImage.interfaces.ts";


/* =========================================================
 * TIPOS
 * =========================================================
 */

export interface ICloudinaryUploadSignature {
    local?:boolean;
    cloudName: string;

    apiKey: string;

    timestamp: number;

    signature: string;

    folder: string;
}


export interface ICloudinaryUploadResponse {
    asset_id: string;

    public_id: string;

    secure_url: string;

    width: number;

    height: number;

    format: string;

    bytes: number;

    resource_type?: string;

    created_at?: string;

    version?: number;
}

const MAX_IMAGE_DIMENSION =
    1920;


/*
 * Calidad inicial del WebP.
 *
 * 0.85 mantiene muy buena calidad visual.
 */
const INITIAL_WEBP_QUALITY =
    0.85;


/*
 * Calidad mínima que permitimos.
 *
 * No queremos destrozar visualmente
 * las fotografías intentando ahorrar
 * unos pocos KB adicionales.
 */
const MIN_WEBP_QUALITY =
    0.65;


/*
 * Vamos bajando la calidad
 * en pasos de 0.05 si la imagen
 * continúa pesando demasiado.
 */
const QUALITY_STEP =
    0.05;


/*
 * Intentamos dejar cada imagen
 * por debajo de aproximadamente 700 KB.
 *
 * 700 * 1024 = 716800 bytes.
 */
const TARGET_MAX_BYTES =
    700 * 1024;


/*
 * Máximo número de compresiones/subidas
 * simultáneas.
 */
const MAX_CONCURRENT_UPLOADS =
    4;


/* =========================================================
 * UTILIDADES
 * =========================================================
 */

function formatBytes(
    bytes: number,
): string {
    if (
        bytes ===
        0
    ) {
        return "0 B";
    }

    const units = [
        "B",
        "KB",
        "MB",
        "GB",
    ];

    const unitIndex =
        Math.min(
            Math.floor(
                Math.log(bytes) /
                Math.log(1024),
            ),

            units.length - 1,
        );

    const value =
        bytes /
        Math.pow(
            1024,
            unitIndex,
        );

    return `${value.toFixed(2)} ${units[unitIndex]}`;
}


/*
 * Solo permitimos formatos que
 * realmente queremos procesar.
 *
 * SVG no se pasa por canvas.
 */
function validateImageFile(
    file: File,
): void {
    if (
        !file.type.startsWith(
            "image/",
        )
    ) {
        throw new Error(
            `"${file.name}" no es una imagen válida.`,
        );
    }


    if (
        file.type ===
        "image/svg+xml"
    ) {
        throw new Error(
            `"${file.name}" es un SVG. Los SVG no se comprimen con este sistema.`,
        );
    }


    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        throw new Error(`La fotografía «${file.name}» supera los 30 MB.`);
    }

    if (
        file.size <=
        0
    ) {
        throw new Error(
            `"${file.name}" está vacío.`,
        );
    }
}


/*
 * Convierte canvas -> Blob.
 */
function canvasToBlob(
    canvas: HTMLCanvasElement,

    type: string,

    quality: number,
): Promise<Blob> {
    return new Promise(
        (
            resolve,
            reject,
        ) => {
            canvas.toBlob(
                (
                    blob,
                ) => {
                    if (
                        !blob
                    ) {
                        reject(
                            new Error(
                                "El navegador no ha podido generar la imagen comprimida.",
                            ),
                        );

                        return;
                    }


                    resolve(
                        blob,
                    );
                },

                type,

                quality,
            );
        },
    );
}


/* =========================================================
 * COMPRESIÓN
 * =========================================================
 */

/*
 * Comprime realmente la imagen
 * ANTES de mandarla a Cloudinary.
 *
 *
 * ARCHIVO ORIGINAL
 *
 *        ↓
 *
 * React / navegador
 *
 *        ↓
 *
 * Canvas
 *
 *        ↓
 *
 * WebP
 *
 *        ↓
 *
 * Cloudinary
 *
 *
 * El archivo original NO se manda
 * a Cloudinary.
 */
export async function compressImageBeforeUpload(
    file: File,
): Promise<File> {
    validateImageFile(
        file,
    );


    console.log(
        "========================================",
    );

    console.log(
        "IMAGEN ORIGINAL",
    );

    console.log(
        {
            name:
            file.name,

            type:
            file.type,

            bytes:
            file.size,

            size:
                formatBytes(
                    file.size,
                ),
        },
    );


    let bitmap:
        ImageBitmap;


    try {
        bitmap =
            await createImageBitmap(
                file,
            );
    } catch (
        error
        ) {
        console.error(
            "Error leyendo la imagen:",
            error,
        );


        throw new Error(
            `No se ha podido leer la imagen "${file.name}".`,
        );
    }


    try {
        const originalWidth =
            bitmap.width;

        const originalHeight =
            bitmap.height;


        /*
         * Calculamos si hay que
         * redimensionar.
         */
        const largestDimension =
            Math.max(
                originalWidth,

                originalHeight,
            );


        /*
         * Nunca ampliamos una imagen.
         */
        const scale =
            largestDimension >
            MAX_IMAGE_DIMENSION
                ? MAX_IMAGE_DIMENSION /
                largestDimension
                : 1;


        const targetWidth =
            Math.max(
                1,

                Math.round(
                    originalWidth *
                    scale,
                ),
            );


        const targetHeight =
            Math.max(
                1,

                Math.round(
                    originalHeight *
                    scale,
                ),
            );


        /*
         * Creamos canvas.
         */
        const canvas =
            document.createElement(
                "canvas",
            );


        canvas.width =
            targetWidth;

        canvas.height =
            targetHeight;


        const context =
            canvas.getContext(
                "2d",
                {
                    alpha:
                        true,
                },
            );


        if (
            !context
        ) {
            throw new Error(
                "No se ha podido crear el contexto Canvas.",
            );
        }


        /*
         * Intentamos conseguir un
         * redimensionado de buena calidad.
         */
        context.imageSmoothingEnabled =
            true;

        context.imageSmoothingQuality =
            "high";


        context.drawImage(
            bitmap,

            0,

            0,

            targetWidth,

            targetHeight,
        );


        /*
         * =====================================
         * PRIMERA COMPRESIÓN
         * =====================================
         */

        let quality =
            INITIAL_WEBP_QUALITY;


        let compressedBlob =
            await canvasToBlob(
                canvas,

                "image/webp",

                quality,
            );


        /*
         * ESTO ES FUNDAMENTAL.
         *
         * No nos fiamos de haber solicitado
         * "image/webp".
         *
         * Comprobamos que el navegador
         * haya generado WebP DE VERDAD.
         */
        if (
            compressedBlob.type !==
            "image/webp"
        ) {
            console.error(
                "El navegador no generó WebP.",
                {
                    requested:
                        "image/webp",

                    received:
                    compressedBlob.type,

                    bytes:
                    compressedBlob.size,
                },
            );


            throw new Error(
                `No se ha podido convertir "${file.name}" a WebP. ` +
                `El navegador ha generado "${compressedBlob.type}".`,
            );
        }


        console.log(
            "Primer WebP generado:",
            {
                type:
                compressedBlob.type,

                quality,

                bytes:
                compressedBlob.size,

                size:
                    formatBytes(
                        compressedBlob.size,
                    ),
            },
        );


        /*
         * =====================================
         * BAJAMOS CALIDAD SI SIGUE PESANDO
         * DEMASIADO
         * =====================================
         *
         * 0.85
         * 0.80
         * 0.75
         * 0.70
         * 0.65
         */
        while (
            compressedBlob.size >
            TARGET_MAX_BYTES
            &&
            quality -
            QUALITY_STEP >=
            MIN_WEBP_QUALITY
            ) {
            quality =
                Number(
                    (
                        quality -
                        QUALITY_STEP
                    ).toFixed(
                        2,
                    ),
                );


            const nextBlob =
                await canvasToBlob(
                    canvas,

                    "image/webp",

                    quality,
                );


            if (
                nextBlob.type !==
                "image/webp"
            ) {
                throw new Error(
                    `El navegador ha dejado de generar WebP para "${file.name}".`,
                );
            }


            compressedBlob =
                nextBlob;


            console.log(
                `Compresión WebP calidad ${quality}:`,
                {
                    bytes:
                    compressedBlob.size,

                    size:
                        formatBytes(
                            compressedBlob.size,
                        ),
                },
            );
        }


        /*
         * Quitamos la extensión original.
         *
         * ejemplo:
         *
         * foto.png
         *
         * ->
         *
         * foto
         */
        const fileNameWithoutExtension =
            file.name.replace(
                /\.[^.]+$/,
                "",
            );


        /*
         * Creamos un File REAL
         * cuyos bytes son WebP.
         */
        const compressedFile =
            new File(
                [
                    compressedBlob,
                ],

                `${fileNameWithoutExtension}.webp`,

                {
                    type:
                    compressedBlob.type,

                    lastModified:
                        Date.now(),
                },
            );


        /*
         * Comprobación adicional.
         */
        if (
            compressedFile.type !==
            "image/webp"
        ) {
            throw new Error(
                `El archivo comprimido "${compressedFile.name}" no es WebP.`,
            );
        }


        /*
         * Calculamos reducción.
         */
        const reductionPercentage =
            file.size >
            0
                ? (
                    (
                        1 -
                        compressedFile.size /
                        file.size
                    ) *
                    100
                ).toFixed(
                    1,
                )
                : "0";


        console.log(
            "========================================",
        );

        console.log(
            "RESULTADO DE LA COMPRESIÓN",
        );

        console.log(
            {
                original: {
                    name:
                    file.name,

                    type:
                    file.type,

                    dimensions:
                        `${originalWidth}x${originalHeight}`,

                    bytes:
                    file.size,

                    size:
                        formatBytes(
                            file.size,
                        ),
                },

                compressed: {
                    name:
                    compressedFile.name,

                    type:
                    compressedFile.type,

                    dimensions:
                        `${targetWidth}x${targetHeight}`,

                    quality,

                    bytes:
                    compressedFile.size,

                    size:
                        formatBytes(
                            compressedFile.size,
                        ),
                },

                reduction:
                    `${reductionPercentage}%`,
            },
        );


        /*
         * Si WebP por alguna razón pesa
         * más que el original, lo mostramos
         * claramente.
         *
         * Aun así NO devolvemos el original,
         * porque queremos garantizar que
         * Cloudinary reciba WebP.
         */
        if (
            compressedFile.size >=
            file.size
        ) {
            console.warn(
                "El WebP resultante no pesa menos que el original.",
                {
                    original:
                        formatBytes(
                            file.size,
                        ),

                    webp:
                        formatBytes(
                            compressedFile.size,
                        ),
                },
            );
        }


        return compressedFile;
    } finally {
        /*
         * Liberamos memoria.
         */
        bitmap.close();
    }
}


/* =========================================================
 * OBTENER IMÁGENES DEL EVENTO
 * =========================================================
 */

export function getEventImagesRequest(
    eventId: number | string, admin=false,
): Promise<IEventImage[]> {
    return apiFetch<IEventImage[]>(
        `/events/${eventId}/images${admin ? "/admin" : ""}`,
    );
}


/* =========================================================
 * OBTENER FIRMA CLOUDINARY
 * =========================================================
 */

export function getEventImageUploadSignatureRequest(
    eventId: number | string,
): Promise<ICloudinaryUploadSignature> {
    return apiFetch<ICloudinaryUploadSignature>(
        `/events/${eventId}/images/signature`,

        {
            method:
                "POST",
        },
    );
}


/* =========================================================
 * GUARDAR DATOS DE IMAGEN EN NUESTRA BD
 * =========================================================
 */

export function saveEventImageRequest(
    eventId: number | string,

    image: ICloudinaryUploadResponse,
): Promise<IEventImage> {
    return apiFetch<IEventImage>(
        `/events/${eventId}/images`,

        {
            method:
                "POST",

            body:
                JSON.stringify(
                    {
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
                    },
                ),
        },
    );
}


/* =========================================================
 * SUBIR UNA IMAGEN
 * =========================================================
 */

interface ImageUploadProgress {
    uploaded?: ICloudinaryUploadResponse;
    saved?: IEventImage;
}

export type EventImageUploadProgress = WeakMap<File, ImageUploadProgress>;

async function uploadToStorage(
    eventId: number | string,
    file: File,
    signature: ICloudinaryUploadSignature,
): Promise<ICloudinaryUploadResponse> {
    const compressed = await compressImageBeforeUpload(file);
    if (compressed.type !== "image/webp") {
        throw new Error("No se pudo convertir a WebP.");
    }

    const formData = new FormData();
    formData.append("file", compressed);
    if (signature.local) {
        return apiFetch<ICloudinaryUploadResponse>(`/uploads/events/${eventId}`, {
            method: "POST",
            body: formData,
        });
    }

    formData.append("api_key", signature.apiKey);
    formData.append("timestamp", String(signature.timestamp));
    formData.append("signature", signature.signature);
    formData.append("folder", signature.folder);

    const response = await fetch(`https://api.cloudinary.com/v1_1/${signature.cloudName}/image/upload`, {
        method: "POST",
        body: formData,
    });
    if (!response.ok) {
        const payload = await response.json().catch(() => null);
        const reason = typeof payload?.error?.message === "string" ? ` ${payload.error.message}` : "";
        throw new Error(`Cloudinary respondió con HTTP ${response.status}.${reason}`);
    }

    return response.json();
}

function uploadErrorMessage(error: unknown) {
    return error instanceof Error ? error.message : "Error desconocido.";
}

export async function uploadEventImagesRequest(
    eventId: number | string,
    files: File[],
    progress: EventImageUploadProgress = new WeakMap(),
): Promise<IEventImage[]> {
    const results: IEventImage[] = new Array(files.length);
    const queue = files.map((file, index) => {
        const previous = progress.get(file) ?? {};
        progress.set(file, previous);
        if (previous.saved) results[index] = previous.saved;
        return {file, index, previous};
    }).filter(({previous}) => !previous.saved);

    for (const {file, previous} of queue) {
        if (!previous.uploaded) validateImageFile(file);
    }

    const signature = queue.some(({previous}) => !previous.uploaded)
        ? await getEventImageUploadSignatureRequest(eventId)
        : undefined;
    const failures: string[] = [];

    async function worker() {
        let item = queue.shift();
        while (item) {
            const {file, index, previous} = item;
            try {
                if (!previous.uploaded && signature) {
                    previous.uploaded = await uploadToStorage(eventId, file, signature);
                }
                if (!previous.uploaded) throw new Error("No se recibió el resultado de la subida.");
                previous.saved = await saveEventImageRequest(eventId, previous.uploaded);
                results[index] = previous.saved;
            } catch (error) {
                const stage = previous.uploaded ? "asociar al reportaje" : "subir";
                failures.push(`No se pudo ${stage} «${file.name}». ${uploadErrorMessage(error)}`);
            }
            item = queue.shift();
        }
    }

    await Promise.all(Array.from({length: Math.min(MAX_CONCURRENT_UPLOADS, queue.length)}, worker));
    if (failures.length) {
        const saved = files.length - failures.length;
        throw new Error(`${saved} de ${files.length} fotos guardadas. ${failures.join(" ")}`);
    }

    return results;
}
