import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Resource } from "../components/Resource";
import {
    getSettings,
    saveSettings,
    landingTextFields,
    latestReportsDefaults,
    type EditorialSettings,
} from "../services/site/settings";
export default function Settings() {
    const [busy, setBusy] = useState(false),
        [status, setStatus] = useState("");
    async function save(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (busy) return;
        const form = new FormData(e.currentTarget);
        const data: EditorialSettings = Object.fromEntries(
            [...form].map(([key, v]) => [key, String(v).trim()]),
        );
        data.latestReportCount = Number(form.get("latestReportCount"));
        data.latestReportColumns = Number(form.get("latestReportColumns"));
        setBusy(true);
        setStatus("");
        try {
            await saveSettings(data);
            setStatus("Presentación guardada.");
        } catch {
            setStatus(
                "No se pudieron guardar los cambios. Revisa los campos e inténtalo de nuevo.",
            );
        } finally {
            setBusy(false);
        }
    }
    return (
        <main className="jf-site">
            <section className="jf-content">
                <Link to="/admin">Administración</Link>
                <h1>Presentación y SEO</h1>
                <Link to="/admin/landing-reports">Seleccionar y previsualizar reportajes</Link>
                <Resource load={getSettings}>
                    {({ editorial }) => (
                        <form onSubmit={save} className="jf-settings">
                            <fieldset disabled={busy}>
                                <legend>Contenido de la landing</legend>
                                <label>
                                    Número de últimos reportajes
                                    <input
                                        name="latestReportCount"
                                        type="number"
                                        min={0}
                                        max={100}
                                        required
                                        defaultValue={
                                            editorial.latestReportCount ??
                                            latestReportsDefaults.count
                                        }
                                    />
                                </label>
                                <label>
                                    Reportajes por fila en escritorio
                                    <input
                                        name="latestReportColumns"
                                        type="number"
                                        min={1}
                                        max={8}
                                        required
                                        defaultValue={
                                            editorial.latestReportColumns ??
                                            latestReportsDefaults.columns
                                        }
                                    />
                                </label>
                                {landingTextFields.map(([key, label, max]) => (
                                    <label key={key}>
                                        {label}
                                        <textarea
                                            name={key}
                                            maxLength={max}
                                            defaultValue={editorial[key]}
                                        />
                                    </label>
                                ))}
                                <label>
                                    Descripción para buscadores
                                    <textarea
                                        name="seoDescription"
                                        maxLength={180}
                                        defaultValue={editorial.seoDescription}
                                    />
                                </label>
                                <button type="submit">{busy ? "Guardando…" : "Guardar"}</button>
                            </fieldset>
                            <p role="status">{status}</p>
                        </form>
                    )}
                </Resource>
            </section>
        </main>
    );
}
