import { useState, type FormEvent } from "react";
import { AdminButton } from "../components/Button/AdminButton";
import { Resource } from "../components/Resource";
import {
    changeTrafficExclusion,
    getTrafficExclusions,
    type TrafficExclusions,
} from "../services/site/traffic";

function ExclusionSettings({ initial }: { initial: TrafficExclusions }) {
    const [settings, setSettings] = useState(initial);
    const [address, setAddress] = useState("");
    const [busy, setBusy] = useState(false);
    const [feedback, setFeedback] = useState<{ text: string; error: boolean }>();
    const currentExcluded = Boolean(
        settings.currentIp && settings.addresses.includes(settings.currentIp),
    );

    async function change(method: "POST" | "DELETE", ip?: string) {
        setBusy(true);
        setFeedback(undefined);
        try {
            setSettings(await changeTrafficExclusion(method, ip));
            setFeedback({
                text: method === "POST" ? "IP excluida." : "IP retirada de las exclusiones.",
                error: false,
            });
            return true;
        } catch (error) {
            setFeedback({
                text: error instanceof Error ? error.message : "Error al guardar la exclusión.",
                error: true,
            });
            return false;
        } finally {
            setBusy(false);
        }
    }

    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        if (address.trim() && (await change("POST", address.trim()))) setAddress("");
    }

    return (
        <>
            <p>
                {settings.currentIp ? (
                    <>
                        IP detectada <code>{settings.currentIp}</code>
                        {currentExcluded && " (excluida)"}
                    </>
                ) : (
                    "La API no está recibiendo una IP pública para esta conexión. Si estás detrás de un proxy, revisa su configuración."
                )}
            </p>
            <div className="staff-action-row">
                <AdminButton
                    variant="secondary"
                    disabled={busy || !settings.currentIp || currentExcluded}
                    onClick={() => void change("POST")}
                >
                    Excluir mi IP actual
                </AdminButton>
            </div>
            <form
                className="staff-action-row traffic-ip-form"
                onSubmit={(event) => void submit(event)}
            >
                <label className="staff-stats-search">
                    Otra IP pública
                    <input
                        type="text"
                        maxLength={45}
                        value={address}
                        onChange={(event) => setAddress(event.target.value)}
                    />
                </label>
                <AdminButton type="submit" disabled={busy || !address.trim()}>
                    Añadir IP
                </AdminButton>
            </form>
            {settings.addresses.length > 0 && (
                <ul className="traffic-ip-list">
                    {settings.addresses.map((ip) => (
                        <li key={ip} className="staff-action-row">
                            <code>{ip}</code>
                            <AdminButton
                                variant="ghost"
                                size="sm"
                                disabled={busy}
                                aria-label={"Quitar exclusión de " + ip}
                                onClick={() => void change("DELETE", ip)}
                            >
                                Quitar exclusión
                            </AdminButton>
                        </li>
                    ))}
                </ul>
            )}
            {feedback && <p role={feedback.error ? "alert" : "status"}>{feedback.text}</p>}
        </>
    );
}

export default function TrafficExclusionsPanel() {
    return (
        <section className="staff-stats-panel" aria-labelledby="traffic-exclusions">
            <h2 id="traffic-exclusions">Excluir tráfico interno</h2>
            <p>
                Las sesiones de admin se excluyen automáticamente. Las IP de la lista se excluyen
                también sin iniciar sesión. Esto se aplica a la actividad futura.
            </p>
            <Resource load={getTrafficExclusions}>
                {(settings) => <ExclusionSettings initial={settings} />}
            </Resource>
        </section>
    );
}
