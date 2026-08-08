import {
    useEffect,
    useRef,
    useState,
} from "react";

import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

import "./theme-toggle.css";

type ThemeMode = "light" | "dark";

interface ThemeToggleProps {
    className?: string;
}

const THEME_STORAGE_KEY = "portfolio-theme";

const EASTER_EGG_CLICKS = 10;
const EASTER_EGG_TIME = 3000;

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
        // localStorage puede no estar disponible.
    }

    return window.matchMedia(
        "(prefers-color-scheme: dark)",
    ).matches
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
    const navigate = useNavigate();

    const [theme, setTheme] = useState<ThemeMode>(
        getInitialTheme,
    );

    /*
     * Guardamos el timestamp de cada clic en el botón oscuro.
     *
     * useRef no provoca renders y mantiene el valor entre renders.
     */
    const darkClicks = useRef<number[]>([]);

    useEffect(() => {
        applyTheme(theme);

        try {
            window.localStorage.setItem(
                THEME_STORAGE_KEY,
                theme,
            );
        } catch {
            // El tema sigue funcionando aunque no se pueda guardar.
        }
    }, [theme]);

    const handleLightClick = () => {
        setTheme("light");

        /*
         * Si pulsa modo claro,
         * rompemos la secuencia secreta.
         */
        darkClicks.current = [];
    };

    const handleDarkClick = () => {
        setTheme("dark");

        const now = Date.now();

        darkClicks.current = darkClicks.current.filter(
            (timestamp) =>
                now - timestamp <= EASTER_EGG_TIME,
        );

        darkClicks.current.push(now);

        if (
            darkClicks.current.length >=
            EASTER_EGG_CLICKS
        ) {
            darkClicks.current = [];

            navigate("/login");
        }
    };

    return (
        <div
            className={`theme-toggle ${className}`.trim()}
        >
            <div
                className="theme-toggle__options"
                role="group"
                aria-label={t("preferences.theme", {
                    defaultValue: "Tema",
                })}
            >
                {/* ==============================
                    Light mode
                ============================== */}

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
                    onClick={handleLightClick}
                >
                    <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.8"
                        aria-hidden="true"
                    >
                        <circle
                            cx="12"
                            cy="12"
                            r="4"
                        />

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

                {/* ==============================
                    Dark mode
                ============================== */}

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
                    onClick={handleDarkClick}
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