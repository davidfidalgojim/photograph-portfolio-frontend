import {
    type ChangeEvent,
    useState,
} from "react";

import {
    ImagePlus,
    LoaderCircle,
} from "lucide-react";

import "./event-images-uploader.css";
import {uploadEventImagesRequest} from "../../services/event-image/event-images.service.ts";


interface EventImagesUploaderProps {
    eventId: number;

    onUploaded?: () => void;
}


export function EventImagesUploader({
                                        eventId,
                                        onUploaded,
                                    }: EventImagesUploaderProps) {

    const [
        files,
        setFiles,
    ] = useState<File[]>([]);


    const [
        uploading,
        setUploading,
    ] = useState(
        false,
    );


    const [
        error,
        setError,
    ] = useState<string | null>(
        null,
    );


    function handleFilesChange(
        event:
        ChangeEvent<HTMLInputElement>,
    ) {
        const selectedFiles =
            Array.from(
                event.target.files ??
                [],
            );


        setFiles(
            selectedFiles,
        );

        setError(
            null,
        );
    }


    async function handleUpload() {
        if (
            files.length === 0 ||
            uploading
        ) {
            return;
        }


        try {
            setUploading(
                true,
            );

            setError(
                null,
            );


            await uploadEventImagesRequest(
                eventId,
                files,
            );


            setFiles(
                [],
            );


            onUploaded?.();
        } catch (
            requestError
            ) {
            console.error(
                requestError,
            );


            setError(
                "No se han podido subir las fotografías.",
            );
        } finally {
            setUploading(
                false,
            );
        }
    }


    return (
        <section className="event-images-uploader">

            <div className="event-images-uploader__header">

                <div>
                    <h3>
                        Fotografías
                    </h3>

                    <p>
                        Selecciona las fotografías
                        que quieras añadir al evento.
                    </p>
                </div>

            </div>


            <label className="event-images-uploader__dropzone">

                <ImagePlus
                    size={32}
                    strokeWidth={1.6}
                    aria-hidden="true"
                />


                <strong>
                    Seleccionar fotografías
                </strong>


                <span>
                    Puedes seleccionar
                    varias imágenes a la vez
                </span>


                <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    multiple
                    disabled={
                        uploading
                    }
                    onChange={
                        handleFilesChange
                    }
                />

            </label>


            {files.length > 0 && (
                <div className="event-images-uploader__selection">

                    <strong>
                        {files.length}
                        {" "}
                        {files.length === 1
                            ? "fotografía seleccionada"
                            : "fotografías seleccionadas"}
                    </strong>


                    <div className="event-images-uploader__preview">

                        {files.map(
                            (
                                file,
                                index,
                            ) => (
                                <div
                                    key={
                                        `${file.name}-${index}`
                                    }
                                    className="event-images-uploader__preview-item"
                                >
                                    <img
                                        src={
                                            URL.createObjectURL(
                                                file,
                                            )
                                        }
                                        alt=""
                                    />

                                    <span>
                                        {
                                            file.name
                                        }
                                    </span>
                                </div>
                            ),
                        )}

                    </div>

                </div>
            )}


            {error && (
                <p
                    className="event-images-uploader__error"
                    role="alert"
                >
                    {error}
                </p>
            )}


            <button
                type="button"
                className="event-images-uploader__button"
                disabled={
                    uploading ||
                    files.length === 0
                }
                onClick={
                    handleUpload
                }
            >
                {uploading ? (
                    <>
                        <LoaderCircle
                            size={18}
                            className="event-images-uploader__spinner"
                            aria-hidden="true"
                        />

                        Subiendo fotografías...
                    </>
                ) : (
                    <>
                        <ImagePlus
                            size={18}
                            aria-hidden="true"
                        />

                        Subir fotografías
                    </>
                )}
            </button>

        </section>
    );
}