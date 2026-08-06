import {
    useState,
    type FormEvent,
} from "react";
import {
    LogIn,
    ShieldCheck,
} from "lucide-react";

import { Card } from "../../components/Card/Card";
import { H1 } from "../../components/Heading/Heading";
import { Input } from "../../components/Input/Input";

import "./login.css";

export interface LoginValues {
    username: string;
    password: string;
}

type LoginErrors = Partial<
    Record<keyof LoginValues, string>
>;

interface LoginProps {
    title?: string;
    subtitle?: string;
    submitLabel?: string;
    loadingLabel?: string;
    className?: string;
    onSubmit?: (
        values: LoginValues,
    ) => void | Promise<void>;
}

const INITIAL_VALUES: LoginValues = {
    username: "",
    password: "",
};

function validateLogin(
    values: LoginValues,
): LoginErrors {
    const errors: LoginErrors = {};

    if (!values.username.trim()) {
        errors.username = "El usuario es obligatorio.";
    }

    if (!values.password) {
        errors.password = "La contraseña es obligatoria.";
    } else if (values.password.length < 6) {
        errors.password =
            "La contraseña debe tener al menos 6 caracteres.";
    }

    return errors;
}

export function Login({
                          title = "Panel de administración",
                          subtitle = "Introduce tus credenciales para continuar.",
                          submitLabel = "Entrar",
                          loadingLabel = "Accediendo...",
                          className = "",
                          onSubmit,
                      }: LoginProps) {
    const [values, setValues] =
        useState<LoginValues>(INITIAL_VALUES);

    const [errors, setErrors] =
        useState<LoginErrors>({});

    const [formError, setFormError] =
        useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    function updateField(
        field: keyof LoginValues,
        value: string,
    ) {
        setValues((currentValues) => ({
            ...currentValues,
            [field]: value,
        }));

        setErrors((currentErrors) => ({
            ...currentErrors,
            [field]: undefined,
        }));

        setFormError(null);
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        const validationErrors =
            validateLogin(values);

        setErrors(validationErrors);
        setFormError(null);

        if (
            Object.keys(validationErrors).length > 0
        ) {
            return;
        }

        try {
            setIsSubmitting(true);

            await onSubmit?.({
                username: values.username.trim(),
                password: values.password,
            });
        } catch (error) {
            setFormError(
                error instanceof Error
                    ? error.message
                    : "No se ha podido iniciar sesión.",
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    return (
        <main
            className={[
                "admin-login",
                className,
            ]
                .filter(Boolean)
                .join(" ")}
        >
            <div
                className="admin-login__decoration"
                aria-hidden="true"
            />

            <div className="admin-login__container">

                <Card
                    variant="elevated"
                    padding="lg"
                    className="admin-login__card"
                >
                    <form
                        className="admin-login__form"
                        onSubmit={handleSubmit}
                        noValidate
                        aria-busy={isSubmitting}
                    >
                        <header className="admin-login__header">
                            <div className="admin-login__security-icon">
                                <ShieldCheck
                                    size={28}
                                    strokeWidth={1.7}
                                    aria-hidden="true"
                                />
                            </div>

                            <div className="admin-login__heading">
                                <H1>{title}</H1>

                                {subtitle && (
                                    <p className="admin-login__subtitle">
                                        {subtitle}
                                    </p>
                                )}
                            </div>
                        </header>

                        <div className="admin-login__fields">
                            <Input
                                label="Usuario"
                                name="username"
                                type="text"
                                placeholder="Introduce tu usuario"
                                value={values.username}
                                error={errors.username}
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                autoFocus
                                disabled={isSubmitting}
                                onChange={(event) =>
                                    updateField(
                                        "username",
                                        event.target.value,
                                    )
                                }
                            />

                            <Input
                                label="Contraseña"
                                name="password"
                                type="password"
                                placeholder="Introduce tu contraseña"
                                value={values.password}
                                error={errors.password}
                                autoComplete="current-password"
                                disabled={isSubmitting}
                                onChange={(event) =>
                                    updateField(
                                        "password",
                                        event.target.value,
                                    )
                                }
                            />
                        </div>

                        {formError && (
                            <p
                                className="admin-login__error"
                                role="alert"
                                aria-live="polite"
                            >
                                {formError}
                            </p>
                        )}

                        <button
                            className="admin-login__submit"
                            type="submit"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? (
                                <>
                                    <span
                                        className="admin-login__spinner"
                                        aria-hidden="true"
                                    />

                                    <span>{loadingLabel}</span>
                                </>
                            ) : (
                                <>
                                    <LogIn
                                        size={18}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />

                                    <span>{submitLabel}</span>
                                </>
                            )}
                        </button>
                    </form>
                </Card>

                <p className="admin-login__legal">
                    Acceso restringido a personal autorizado.
                </p>
            </div>
        </main>
    );
}