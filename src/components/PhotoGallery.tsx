import { trackTraffic } from "../services/site/traffic";
import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, LoaderCircle, X } from "lucide-react";
import type { IEventImage } from "../services/event-image/IEventImage.interfaces.ts";
import { imageUrl } from "../services/site/editorial";
import "./photo-gallery.css";

function ExpandedPhoto({
    photo,
    title,
    onSeen,
}: {
    photo: IEventImage;
    title: string;
    onSeen: () => void;
}) {
    const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
    return (
        <div className="jf-lightbox__stage" aria-busy={status === "loading"}>
            {status === "loading" && (
                <span
                    className="jf-lightbox__loading"
                    role="status"
                    aria-label="Cargando fotografía"
                >
                    <LoaderCircle aria-hidden="true" />
                </span>
            )}
            {status === "error" && <p role="alert">No se pudo cargar la fotografía.</p>}
            <img
                src={imageUrl(photo.secure_url, 2200)}
                alt={photo.alt_esp || title}
                decoding="async"
                data-ready={status === "ready"}
                onLoad={() => {
                    setStatus("ready");
                    onSeen();
                }}
                onError={() => setStatus("error")}
            />
        </div>
    );
}

export default function PhotoGallery({
    photos,
    title,
    initialPhotoId,
    track,
}: {
    photos: IEventImage[];
    title: string;
    initialPhotoId?: number;
    track: boolean;
}) {
    const [index, setIndex] = useState<number | null>(() => {
        const match = photos.findIndex((photo) => photo.id === initialPhotoId);
        return match < 0 ? null : match;
    });
    const dialog = useRef<HTMLDialogElement>(null);
    const touch = useRef(0);
    const grid = useRef<HTMLDivElement>(null);
    const seen = useRef(new Set<number>());

    useEffect(() => {
        if (!track || !grid.current) return;
        const observer = new IntersectionObserver(
            (entries) => {
                for (const entry of entries) {
                    const image = entry.target as HTMLImageElement;
                    if (
                        !entry.isIntersecting ||
                        entry.intersectionRatio < 0.5 ||
                        !image.naturalWidth
                    )
                        continue;
                    const id = Number(image.dataset.photoId);
                    if (!seen.current.has(id)) {
                        seen.current.add(id);
                        trackTraffic("photo_view", id);
                    }
                    observer.unobserve(image);
                }
            },
            { threshold: 0.5 },
        );
        const images = Array.from(
            grid.current.querySelectorAll<HTMLImageElement>("img[data-photo-id]"),
        );
        const observe = (event: Event) => observer.observe(event.currentTarget as HTMLImageElement);
        for (const image of images) {
            if (image.complete && image.naturalWidth) observer.observe(image);
            else image.addEventListener("load", observe, { once: true });
        }
        return () => {
            observer.disconnect();
            for (const image of images) image.removeEventListener("load", observe);
        };
    }, [photos, track]);

    const selected = index === null ? undefined : photos[index];
    useEffect(() => {
        if (selected && !dialog.current?.open) dialog.current?.showModal();
        if (!selected && dialog.current?.open) dialog.current?.close();
    }, [selected]);

    function step(offset: number) {
        if (photos.length > 1)
            setIndex((current) => ((current ?? 0) + offset + photos.length) % photos.length);
    }

    return (
        <>
            <div className="jf-masonry" ref={grid}>
                {photos.map((photo, i) => (
                    <button
                        key={photo.id}
                        onClick={() => setIndex(i)}
                        aria-label={"Ampliar " + (photo.alt_esp || title) + " " + (i + 1)}
                    >
                        <img
                            data-photo-id={photo.id}
                            loading="lazy"
                            decoding="async"
                            width={photo.width}
                            height={photo.height}
                            src={imageUrl(photo.secure_url, 800)}
                            srcSet={[400, 800, 1200]
                                .map((w) => imageUrl(photo.secure_url, w) + " " + w + "w")
                                .join(", ")}
                            sizes="(max-width:720px) 48vw, 33vw"
                            alt={photo.alt_esp || title}
                        />
                    </button>
                ))}
            </div>
            <dialog
                ref={dialog}
                aria-label="Fotografía ampliada"
                className="jf-lightbox"
                onClose={() => setIndex(null)}
                onKeyDown={(event) => {
                    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                        event.preventDefault();
                        step(event.key === "ArrowLeft" ? -1 : 1);
                    }
                }}
                onTouchStart={(event) => {
                    touch.current = event.touches[0].clientX;
                }}
                onTouchEnd={(event) => {
                    const delta = event.changedTouches[0].clientX - touch.current;
                    if (Math.abs(delta) > 50) step(delta < 0 ? 1 : -1);
                }}
            >
                {selected && (
                    <>
                        <ExpandedPhoto
                            key={selected.id}
                            photo={selected}
                            title={title}
                            onSeen={() => {
                                if (!track || seen.current.has(selected.id)) return;
                                seen.current.add(selected.id);
                                trackTraffic("photo_view", selected.id);
                            }}
                        />
                        <button
                            type="button"
                            className="jf-lightbox__close"
                            autoFocus
                            aria-label="Cerrar fotografía"
                            onClick={() => dialog.current?.close()}
                        >
                            <X size={19} aria-hidden="true" />
                        </button>
                        {photos.length > 1 && (
                            <>
                                <button
                                    type="button"
                                    className="jf-lightbox__previous"
                                    aria-label="Fotografía anterior"
                                    onClick={() => step(-1)}
                                >
                                    <ChevronLeft size={23} aria-hidden="true" />
                                </button>
                                <button
                                    type="button"
                                    className="jf-lightbox__next"
                                    aria-label="Fotografía siguiente"
                                    onClick={() => step(1)}
                                >
                                    <ChevronRight size={23} aria-hidden="true" />
                                </button>
                            </>
                        )}
                    </>
                )}
            </dialog>
        </>
    );
}
