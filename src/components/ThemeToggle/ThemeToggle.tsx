import {
    useEffect,
    useState,
} from "react";
import { useTranslation } from "react-i18next";

import "./theme-toggle.css";

type ThemeMode = "light" | "dark";

interface ThemeToggleProps {
    className?: string;
}

const THEME_STORAGE_KEY = "portfolio-theme";

function isThemeMode(value: string | null): value is ThemeMode {
    return value === "light" || value === "dark";
}

function getInitialTheme(): ThemeMode {
    if (typeof window === "undefined") {
        return "dark";
    }

    try {
        const savedTheme = window.localStorage.getItem(
            THEME_STORAGE_KEY,
        );

        if (isThemeMode(savedTheme)) {
            return savedTheme;
        }
    } catch {
        // localStorage may be unavailable in restricted environments.
    }

    return window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
}

function applyTheme(theme: ThemeMode) {
    document.documentElement.dataset.theme = theme;
    document.documentElement.style.colorScheme = theme;
}

export function ThemeToggle({
                                className = "",
                            }: ThemeToggleProps) {
    const { t } = useTranslation();

    const [theme, setTheme] = useState<ThemeMode>(
        getInitialTheme,
    );

    useEffect(() => {
        applyTheme(theme);

        try {
            window.localStorage.setItem(
                THEME_STORAGE_KEY,
                theme,
            );
        } catch {
            // The theme still works even if persistence is unavailable.
        }
    }, [theme]);

    const groupLabel = t("preferences.theme", {
        defaultValue: "Apariencia",
    });

    return (
        <div
            className={`theme-toggle ${className}`.trim()}
        >
            <span className="theme-toggle__label">
                {groupLabel}
            </span>

            <div
                className="theme-toggle__options"
                role="group"
                aria-label={groupLabel}
            >
                <button
                    type="button"
                    className={[
                        "theme-toggle__option",
                        theme === "light"
                            ? "theme-toggle__option--active"
                            : "",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                    aria-pressed={theme === "light"}
                    onClick={() => setTheme("light")}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                    >
                        <circle cx="12" cy="12" r="4" />
                        <path d="M12 2v2" />
                        <path d="M12 20v2" />
                        <path d="m4.93 4.93 1.42 1.42" />
                        <path d="m17.66 17.66 1.41 1.41" />
                        <path d="M2 12h2" />
                        <path d="M20 12h2" />
                        <path d="m6.34 17.66-1.41 1.41" />
                        <path d="m19.07 4.93-1.41 1.42" />
                    </svg>

                    <span>
                        {t("preferences.light", {
                            defaultValue: "Claro",
                        })}
                    </span>
                </button>

                <button
                    type="button"
                    className={[
                        "theme-toggle__option",
                        theme === "dark"
                            ? "theme-toggle__option--active"
                            : "",
                    ]
                        .filter(Boolean)
                        .join(" ")}
                    aria-pressed={theme === "dark"}
                    onClick={() => setTheme("dark")}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                    >
                        <path d="M20.4 15.2A8.5 8.5 0 0 1 8.8 3.6 8.6 8.6 0 1 0 20.4 15.2Z" />
                    </svg>

                    <span>
                        {t("preferences.dark", {
                            defaultValue: "Oscuro",
                        })}
                    </span>
                </button>
            </div>
        </div>
    );
}