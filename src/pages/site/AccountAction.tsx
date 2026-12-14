import { useState, type FormEvent } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { apiFetch } from "../../services/api";

const titles = {
    "verify-email": "Verificar correo",
    "reset-password": "Restablecer contraseña",
    "forgot-password": "Recuperar acceso",
};
export default function AccountAction({ kind }: { kind: keyof typeof titles }) {
    const [params] = useSearchParams();
    const [busy, setBusy] = useState(false);
    const [message, setMessage] = useState("");
    const [complete, setComplete] = useState(false);
    async function submit(event: FormEvent<HTMLFormElement>) {
        event.preventDefault();
        const fields = Object.fromEntries(new FormData(event.currentTarget));
        const token = params.get("token");
        if (kind !== "forgot-password" && !token) {
            setMessage("Falta el identificador del enlace.");
            return;
        }
        if (kind === "reset-password" && fields.password !== fields.repeatPassword) {
            setMessage("Las contraseñas deben coincidir.");
            return;
        }
        setBusy(true);
        try {
            if (kind === "verify-email")
                await apiFetch("/auth/verify-email?token=" + encodeURIComponent(token!));
            else
                await apiFetch("/auth/" + kind, {
                    method: "POST",
                    body: JSON.stringify({ ...fields, ...(token ? { token } : {}) }),
                });
            setComplete(true);
            setMessage(
                kind === "forgot-password"
                    ? "Si la cuenta existe, recibirás instrucciones por correo."
                    : "Operación completada.",
            );
        } catch (error) {
            setMessage(error instanceof Error ? error.message : "Error al procesar el enlace.");
        } finally {
            setBusy(false);
        }
    }
    return (
        <main className="jf-site">
            <div className="jf-content jf-settings">
                <h1>{titles[kind]}</h1>
                {!complete && (
                    <form onSubmit={submit}>
                        <fieldset disabled={busy}>
                            {kind === "forgot-password" && (
                                <label>
                                    Correo electrónico
                                    <input required type="email" name="email" />
                                </label>
                            )}
                            {kind === "reset-password" && (
                                <>
                                    <label>
                                        Nueva contraseña
                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            name="password"
                                            minLength={6}
                                            required
                                        />
                                    </label>
                                    <label>
                                        Confirmar contraseña
                                        <input
                                            type="password"
                                            autoComplete="new-password"
                                            name="repeatPassword"
                                            minLength={6}
                                            required
                                        />
                                    </label>
                                </>
                            )}
                            <button>{titles[kind]}</button>
                        </fieldset>
                    </form>
                )}
                <p role="status">{message}</p>
                <Link to="/login">Iniciar sesión</Link>
            </div>
        </main>
    );
}
