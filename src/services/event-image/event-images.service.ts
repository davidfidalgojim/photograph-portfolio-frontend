import {
    apiFetch,
} from "../api.ts";


/* =========================================================
 * TIPOS
 * =========================================================
 */

export interface ICloudinaryUploadSignature {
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


export interface IEventImage {
    id: number;

    asset_id: string;

    public_id: string;

    secure_url: string;

    width: number;

    height: number;

    format: string;

    bytes: number | null;

    sort_order: number;

    created_at?: string;

    updated_at?: string;
}


/* =========================================================
 * CONFIGURACIÓN
 * =========================================================
 */

/*
 * No permitimos imágenes gigantes.
 *
 * Una imagen de:
 *
 * 6000 x 4000
 *
 * terminará aproximadamente en:
 *
 * 1920 x 1280
 *
 * Una imagen de:
 *
 * 1024 x 1536
 *
 * NO se redimensionará porque ya
 * está por debajo de 1920.
 */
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
    eventId: number | string,
): Promise<IEventImage[]> {
    return apiFetch<IEventImage[]>(
        `/events/${eventId}/images`,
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

export async function uploadEventImageRequest(
    eventId: number | string,

    file: File,

    signature: ICloudinaryUploadSignature,
): Promise<IEventImage> {
    /*
     * =====================================
     * 1. COMPRIMIMOS ANTES DE SUBIR
     * =====================================
     */

    const compressedFile =
        await compressImageBeforeUpload(
            file,
        );


    /*
     * Comprobación definitiva.
     *
     * Si esto no es WebP,
     * NO hacemos la subida.
     */
    if (
        compressedFile.type !==
        "image/webp"
    ) {
        throw new Error(
            `Se ha cancelado la subida de "${file.name}" porque el archivo resultante no es WebP.`,
        );
    }


    console.log(
        "========================================",
    );

    console.log(
        "ARCHIVO QUE SE ENVIARÁ A CLOUDINARY",
    );

    console.log(
        {
            originalName:
            file.name,

            uploadName:
            compressedFile.name,

            type:
            compressedFile.type,

            bytes:
            compressedFile.size,

            size:
                formatBytes(
                    compressedFile.size,
                ),
        },
    );


    /*
     * =====================================
     * 2. FORMDATA
     * =====================================
     */

    const formData =
        new FormData();


    /*
     * MUY IMPORTANTE:
     *
     * Enviamos compressedFile.
     *
     * NO enviamos file.
     */
    formData.append(
        "file",

        compressedFile,

        compressedFile.name,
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


    /*
     * NO mandamos:
     *
     * transformation
     *
     * format
     *
     * porque React ya ha generado
     * el archivo WebP final.
     */


    /*
     * Debug de los campos que
     * realmente mandamos.
     */
    console.log(
        "Parámetros enviados a Cloudinary:",
        {
            api_key:
            signature.apiKey,

            timestamp:
            signature.timestamp,

            folder:
            signature.folder,

            filename:
            compressedFile.name,

            mimeType:
            compressedFile.type,

            bytes:
            compressedFile.size,
        },
    );


    /*
     * =====================================
     * 3. SUBIDA DIRECTA A CLOUDINARY
     * =====================================
     */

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


    /*
     * =====================================
     * 4. ERROR CLOUDINARY
     * =====================================
     */

    if (
        !response.ok
    ) {
        const responseText =
            await response.text();


        console.error(
            "Error de Cloudinary:",
            responseText,
        );


        throw new Error(
            `No se ha podido subir "${file.name}" a Cloudinary.`,
        );
    }


    /*
     * =====================================
     * 5. RESPUESTA CLOUDINARY
     * =====================================
     */

    const uploaded =
        (
            await response.json()
        ) as ICloudinaryUploadResponse;


    console.log(
        "========================================",
    );

    console.log(
        "CLOUDINARY HA ALMACENADO",
    );

    console.log(
        {
            asset_id:
            uploaded.asset_id,

            public_id:
            uploaded.public_id,

            format:
            uploaded.format,

            bytes:
            uploaded.bytes,

            size:
                formatBytes(
                    uploaded.bytes,
                ),

            width:
            uploaded.width,

            height:
            uploaded.height,

            secure_url:
            uploaded.secure_url,
        },
    );


    /*
     * Esto debería decir:
     *
     * webp
     */
    if (
        uploaded.format.toLowerCase() !==
        "webp"
    ) {
        console.error(
            "ATENCIÓN: Cloudinary NO ha almacenado WebP.",
            {
                expected:
                    "webp",

                received:
                uploaded.format,
            },
        );


        throw new Error(
            `Cloudinary ha almacenado "${uploaded.format}" en vez de WebP.`,
        );
    }


    /*
     * =====================================
     * 6. GUARDAMOS EN NUESTRA BD
     * =====================================
     */

    return saveEventImageRequest(
        eventId,

        uploaded,
    );
}


/* =========================================================
 * SUBIR VARIAS IMÁGENES
 * =========================================================
 */

export async function uploadEventImagesRequest(
    eventId: number | string,
    files: File[],
): Promise<IEventImage[]> {
    /*
     * =========================================================
     * Empty
     * =========================================================
     */

    if (
        files.length ===
        0
    ) {
        return [];
    }


    /*
     * =========================================================
     * Validation
     * =========================================================
     *
     * Validamos todas las imágenes antes
     * de comenzar cualquier subida.
     *
     * Así evitamos subir parte del lote
     * y descubrir después que una imagen
     * no era válida.
     */

    for (
        const file
        of files
        ) {
        validateImageFile(
            file,
        );
    }


    /*
     * =========================================================
     * Cloudinary signature
     * =========================================================
     *
     * Obtenemos una única firma para
     * todo el lote de fotografías.
     */

    const signature =
        await getEventImageUploadSignatureRequest(
            eventId,
        );


    /*
     * =========================================================
     * Upload queue
     * =========================================================
     *
     * Guardamos el índice original.
     *
     * Esto es MUY importante para la portada.
     *
     * Ejemplo:
     *
     * files[0] -> foto1.jpg
     * files[1] -> foto2.jpg
     * files[2] -> foto3.jpg <- portada
     *
     * Aunque foto3 termine de subir antes,
     * su resultado seguirá colocándose
     * en uploadedImages[2].
     */

    const queue =
        files.map(
            (
                file,
                index,
            ) => ({
                file,
                index,
            }),
        );


    /*
     * =========================================================
     * Ordered results
     * =========================================================
     *
     * Reservamos exactamente el mismo
     * número de posiciones que files[].
     */

    const uploadedImages:
        Array<
            IEventImage |
            undefined
        > =
        new Array(
            files.length,
        );


    /*
     * =========================================================
     * Worker
     * =========================================================
     */

    async function worker():
        Promise<void> {
        while (
            queue.length >
            0
            ) {
            /*
             * Sacamos el siguiente elemento
             * pendiente de la cola.
             */

            const item =
                queue.shift();


            if (
                !item
            ) {
                return;
            }


            const {
                file,
                index,
            } =
                item;


            console.log(
                `Procesando imagen ${index + 1}/${files.length}:`,
                file.name,
            );


            /*
             * Subimos:
             *
             * 1. fichero a Cloudinary
             * 2. metadata a nuestro backend
             *
             * uploadEventImageRequest debe devolver
             * el IEventImage creado en BD.
             */

            const uploadedImage =
                await uploadEventImageRequest(
                    eventId,
                    file,
                    signature,
                );


            /*
             * CRÍTICO:
             *
             * No hacemos push().
             *
             * Guardamos utilizando el índice
             * original del File[].
             *
             * De esta forma el resultado final
             * mantiene siempre el mismo orden.
             */

            uploadedImages[
                index
                ] =
                uploadedImage;
        }
    }


    /*
     * =========================================================
     * Concurrent workers
     * =========================================================
     *
     * Procesamos varias imágenes a la vez
     * para que lotes grandes no tarden tanto.
     *
     * MAX_CONCURRENT_UPLOADS debería ser,
     * por ejemplo:
     *
     * const MAX_CONCURRENT_UPLOADS = 4;
     */

    const workerCount =
        Math.min(
            MAX_CONCURRENT_UPLOADS,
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
     * =========================================================
     * Verify result
     * =========================================================
     *
     * Filtrar undefined NO cambia
     * el orden del array.
     */

    const result =
        uploadedImages.filter(
            (
                image,
            ): image is IEventImage =>
                image !==
                undefined,
        );


    /*
     * Si falta una imagen, algo ha fallado
     * durante la subida y no deberíamos
     * continuar con la selección de portada.
     */

    if (
        result.length !==
        files.length
    ) {
        throw new Error(
            `Se seleccionaron ${files.length} imágenes pero solo se han subido ${result.length}.`,
        );
    }


    /*
     * =========================================================
     * Return
     * =========================================================
     *
     * result mantiene exactamente el orden
     * original de files[].
     *
     * Por tanto:
     *
     * files[2]
     *
     * corresponde siempre con:
     *
     * result[2]
     *
     * y podemos utilizar fileIndex para
     * seleccionar correctamente la portada.
     */

    return result;
}