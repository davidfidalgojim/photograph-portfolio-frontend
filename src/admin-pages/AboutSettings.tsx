import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { Save } from "lucide-react";
import { AdminButton } from "../components/Button/AdminButton";
import { Resource } from "../components/Resource";
import { compressImageBeforeUpload } from "../services/event-image/event-images.service.ts";
import { MAX_IMAGE_UPLOAD_BYTES } from "../services/image-upload-limits";
import {
    aboutDefaults,
    aboutFields,
    getSettings,
    portraitUrl,
    saveAboutPortrait,
    saveSettings,
    type EditorialSettings,
} from "../services/site/settings";
import "../pages/site/editorial.css";

const portraitTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

function AboutForm({ editorial }: { editorial: EditorialSettings }) {
    const [storedPortrait, setStoredPortrait] = useState(editorial.portrait ?? null);
    const [url, setUrl] = useState(
        editorial.portrait?.startsWith("https://") ? editorial.portrait : "",
    );
    const [resetPortrait, setResetPortrait] = useState(false);
    const [photo, setPhoto] = useState<{ file: File; preview: string } | null>(null);
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const portrait =
        url.trim() ||
        (!resetPortrait && storedPortrait?.startsWith("/assets/about/") ? storedPortrait : null);
    const preview = photo?.preview || portraitUrl(portrait);

    useEffect(() => {
        if (photo) return () => URL.revokeObjectURL(photo.preview);
    }, [photo]);

    function selectPhoto(event: ChangeEvent<HTMLInputElement>) {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) return;
        setError("");
        setMessage("");
        if (!portraitTypes.includes(file.type) || !file.size) {
            setError("Selecciona una imagen JPG, PNG, WebP o AVIF válida.");
            return;
        }
        if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
            setError("La fotografía no puede superar los 30 MB.");
            return;
        }
        setPhoto({ file, preview: URL.createObjectURL(file) });
    }

    async function save(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (busy) return;
        const form = new FormData(event.currentTarget);
        setError("");
        setMessage("");
        setBusy(true);
        try {
            let result;
            if (photo) {
                const file =
                    photo.file.size > 750_000
                        ? await compressImageBeforeUpload(photo.file)
                        : photo.file;
                form.append("file", file);
                result = await saveAboutPortrait(form);
            } else {
                const changes = Object.fromEntries(form) as EditorialSettings;
                if (portrait !== storedPortrait) changes.portrait = portrait;
                result = await saveSettings(changes);
            }
            const saved = result.editorial.portrait ?? null;
            setStoredPortrait(saved);
            setResetPortrait(false);
            setUrl(saved?.startsWith("https://") ? saved : "");
            setPhoto(null);
            setMessage("Se guardó «Sobre mí».");
        } catch (failure) {
            setError(
                failure instanceof Error && failure.message !== "GENERIC_ERROR"
                    ? failure.message
                    : "No se pudo guardar «Sobre mí». Inténtalo de nuevo.",
            );
        } finally {
            setBusy(false);
        }
    }

    return (
        <form className="jf-settings staff-about-settings" onSubmit={save}>
            <fieldset disabled={busy}>
                <legend>Texto y foto de la sección</legend>
                <label>
                    Título de la sección
                    <input
                        name="aboutTitle"
                        maxLength={100}
                        defaultValue={editorial.aboutTitle ?? aboutDefaults.title}
                    />
                </label>
                <label>
                    Nombre o subtítulo
                    <input
                        name="aboutName"
                        maxLength={150}
                        defaultValue={editorial.aboutName ?? aboutDefaults.name}
                    />
                </label>
                {aboutFields.map(([key, label]) => (
                    <div key={key} className="staff-about-text">
                        <label htmlFor={`about-${key}`}>
                            {key === "biography" ? "Descripción" : label}
                        </label>
                        <textarea
                            id={`about-${key}`}
                            name={key}
                            maxLength={key === "biography" ? 8000 : 2400}
                            rows={key === "biography" ? 7 : 3}
                            defaultValue={
                                editorial[key] ??
                                (key === "biography" ? aboutDefaults.biography : "")
                            }
                            aria-describedby={key === "biography" ? "about-line-breaks" : undefined}
                        />
                        {key === "biography" && (
                            <small id="about-line-breaks">
                                Los saltos de línea se conservan al publicar.
                            </small>
                        )}
                    </div>
                ))}
                <div className="staff-about-portrait">
                    <img
                        className="jf-portrait"
                        src={preview}
                        alt="Vista previa de la foto de Sobre mí"
                    />
                    <div className="staff-about-portrait-fields">
                        <label>
                            Subir foto
                            <input
                                type="file"
                                accept={portraitTypes.join(",")}
                                onChange={selectPhoto}
                            />
                        </label>
                        <small>{photo?.file.name ?? "JPG, PNG, WebP o AVIF. Hasta 30 MB."}</small>
                        <label>
                            URL de la foto (opcional)
                            <input
                                type="url"
                                pattern="https://.*"
                                value={url}
                                onChange={(event) => {
                                    setPhoto(null);
                                    setUrl(event.target.value);
                                }}
                            />
                        </label>
                        {(photo || portrait) && (
                            <AdminButton
                                variant="secondary"
                                onClick={() => {
                                    setPhoto(null);
                                    setUrl("");
                                    setResetPortrait(true);
                                }}
                            >
                                Usar foto predeterminada
                            </AdminButton>
                        )}
                    </div>
                </div>
                <div className="staff-action-row">
                    <AdminButton type="submit" icon={Save} loading={busy}>
                        {busy ? "Guardando…" : "Guardar Sobre mí"}
                    </AdminButton>
                </div>
            </fieldset>
            {message && <p role="status">{message}</p>}
            {error && <p role="alert">{error}</p>}
        </form>
    );
}

export default function AboutSettings() {
    return (
        <main className="jf-site">
            <div className="jf-content">
                <h1>Configurar Sobre mí</h1>
                <Resource load={getSettings}>
                    {({ editorial }) => <AboutForm editorial={editorial} />}
                </Resource>
            </div>
        </main>
    );
}
