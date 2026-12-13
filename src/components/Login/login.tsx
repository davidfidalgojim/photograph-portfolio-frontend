import {
    useEffect,
    useMemo,
    useState,
    type FormEvent,
} from "react";

import {
    Link,
    useLocation,
    useNavigate,
} from "react-router-dom";

import { useTranslation } from "react-i18next";

import {
    LogIn,
    ShieldCheck,
} from "lucide-react";

import { Card } from "../Card/Card";
import { H1 } from "../Heading/Heading";
import { Input } from "../Input/Input";

import { useAuth } from "../../hooks/useAuth";

import "./login.css";

interface LoginValues {
    username: string;
    password: string;
}

type LoginErrors = Partial<
    Record<keyof LoginValues, string>
>;

interface LoginLocationState {
    redirectTo?: unknown;
}

interface LoginProps {
    className?: string;
}

interface HttpErrorLike {
    message?: string;

    response?: {
        status?: number;

        data?: {
            message?: string | string[];
            error?: string;
            code?: string;
        };
    };
}

const INITIAL_VALUES: LoginValues = {
    username: "",
    password: "",
};

function getSafeRedirectTo(
    redirectTo: unknown,
): string {
    if (
        typeof redirectTo !== "string" ||
        !redirectTo.startsWith("/") ||
        redirectTo.startsWith("//")
    ) {
        return "/admin";
    }

    if (
        redirectTo === "/login" ||
        redirectTo.startsWith("/login?")
    ) {
        return "/admin";
    }

    return redirectTo;
}

function getApiErrorMessage(
    error: unknown,
    fallbackMessage: string,
): string {
    const httpError = error as HttpErrorLike;

    const status =
        httpError.response?.status;

    const responseMessage =
        httpError.response?.data?.message;

    if (status === 401) {
        return "El usuario o la contraseña no son correctos.";
    }

    if (status === 403) {
        return "No tienes permisos para acceder al panel.";
    }

    if (status === 429) {
        return "Demasiados intentos. Espera unos minutos antes de volver a intentarlo.";
    }

    if (
        Array.isArray(responseMessage) &&
        responseMessage.length > 0
    ) {
        return responseMessage.join(" ");
    }

    if (
        typeof responseMessage === "string" &&
        responseMessage.trim()
    ) {
        return responseMessage;
    }

    if (
        typeof httpError.response?.data?.error ===
        "string" &&
        httpError.response.data.error.trim()
    ) {
        return httpError.response.data.error;
    }

    if (
        error instanceof Error &&
        error.message
    ) {
        return error.message;
    }

    return fallbackMessage;
}

export function Login({
                          className = "",
                      }: LoginProps) {
    const { t } = useTranslation();

    const navigate = useNavigate();
    const location = useLocation();

    const {
        user,
        loading: authLoading,
        login,
    } = useAuth();

    const [values, setValues] =
        useState<LoginValues>(
            INITIAL_VALUES,
        );

    const [errors, setErrors] =
        useState<LoginErrors>({});

    const [formError, setFormError] =
        useState<string | null>(null);

    const [isSubmitting, setIsSubmitting] =
        useState(false);

    const locationState =
        location.state as
            | LoginLocationState
            | null;

    const redirectTo = useMemo(
        () =>
            getSafeRedirectTo(
                locationState?.redirectTo,
            ),
        [locationState?.redirectTo],
    );

    /*
     * Si AuthProvider restaura una sesión existente,
     * no es necesario mostrar el formulario otra vez.
     */
    useEffect(() => {
        if (
            authLoading ||
            !user
        ) {
            return;
        }

        navigate(
            redirectTo,
            {
                replace: true,
            },
        );
    }, [
        authLoading,
        user,
        navigate,
        redirectTo,
    ]);

    function updateField(
        field: keyof LoginValues,
        value: string,
    ) {
        setValues(
            (currentValues) => ({
                ...currentValues,
                [field]: value,
            }),
        );

        setErrors(
            (currentErrors) => ({
                ...currentErrors,
                [field]: undefined,
            }),
        );

        setFormError(null);
    }

    function validateLogin():
        LoginErrors {
        const validationErrors:
            LoginErrors = {};

        if (!values.username.trim()) {
            validationErrors.username =
                t(
                    "login.errors.usernameRequired",
                    "El usuario es obligatorio.",
                );
        }

        if (!values.password) {
            validationErrors.password =
                t(
                    "login.errors.passwordRequired",
                    "La contraseña es obligatoria.",
                );
        }

        return validationErrors;
    }

    async function handleSubmit(
        event: FormEvent<HTMLFormElement>,
    ) {
        event.preventDefault();

        if (
            authLoading ||
            isSubmitting
        ) {
            return;
        }

        const validationErrors =
            validateLogin();

        setErrors(validationErrors);
        setFormError(null);

        if (
            Object.keys(
                validationErrors,
            ).length > 0
        ) {
            return;
        }

        try {
            setIsSubmitting(true);

            await login({
                username:
                    values.username.trim(),

                password:
                values.password,

                /*
                 * Mantén esta propiedad si tu interfaz
                 * LoginCredentials tiene rememberMe.
                 */
                rememberMe: false,
            });

            navigate(
                redirectTo,
                {
                    replace: true,
                },
            );
        } catch (error: unknown) {
            setFormError(
                getApiErrorMessage(
                    error,
                    t(
                        "login.errors.generic",
                        "No se ha podido iniciar sesión.",
                    ),
                ),
            );
        } finally {
            setIsSubmitting(false);
        }
    }

    const isLoading =
        authLoading || isSubmitting;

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
                        aria-busy={isLoading}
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
                                <H1>
                                    {t(
                                        "login.title",
                                        "Panel de administración",
                                    )}
                                </H1>

                                <p className="admin-login__subtitle">
                                    {t(
                                        "login.subtitle",
                                        "Introduce tus credenciales para continuar.",
                                    )}
                                </p>
                            </div>
                        </header>

                        <div className="admin-login__fields">
                            <Input
                                label={t(
                                    "login.username.label",
                                    "Usuario",
                                )}
                                name="username"
                                type="text"
                                placeholder={t(
                                    "login.username.placeholder",
                                    "Introduce tu usuario",
                                )}
                                value={values.username}
                                error={errors.username}
                                autoComplete="username"
                                autoCapitalize="none"
                                spellCheck={false}
                                autoFocus
                                disabled={isLoading}
                                onChange={(event) =>
                                    updateField(
                                        "username",
                                        event.target.value,
                                    )
                                }
                            />

                            <Input
                                label={t(
                                    "login.password.label",
                                    "Contraseña",
                                )}
                                name="password"
                                type="password"
                                placeholder={t(
                                    "login.password.placeholder",
                                    "Introduce tu contraseña",
                                )}
                                value={values.password}
                                error={errors.password}
                                autoComplete="current-password"
                                disabled={isLoading}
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
                                aria-live="assertive"
                            >
                                {formError}
                            </p>
                        )}

                        <button
                            className="admin-login__submit"
                            type="submit"
                            disabled={isLoading}
                        >
                            {isSubmitting ? (
                                <>
                                    <span
                                        className="admin-login__spinner"
                                        aria-hidden="true"
                                    />

                                    <span>
                                        {t(
                                            "login.loading",
                                            "Accediendo...",
                                        )}
                                    </span>
                                </>
                            ) : (
                                <>
                                    <LogIn
                                        size={18}
                                        strokeWidth={1.9}
                                        aria-hidden="true"
                                    />

                                    <span>
                                        {t(
                                            "login.submit",
                                            "Entrar",
                                        )}
                                    </span>
                                </>
                            )}
                        </button>
                    </form>
                    <Link to="/forgot-password">Recuperar acceso</Link>
                </Card>

                <p className="admin-login__legal">
                    {t(
                        "login.restrictedAccess",
                        "Acceso restringido a personal autorizado.",
                    )}
                </p>
            </div>
        </main>
    );
}