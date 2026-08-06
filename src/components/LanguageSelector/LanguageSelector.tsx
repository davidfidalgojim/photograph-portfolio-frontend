import {
    type ChangeEvent,
} from "react";
import { useTranslation } from "react-i18next";

import "./language-selector.css";

export interface LanguageOption {
    code: string;
    label: string;
    shortLabel: string;
    direction?: "ltr" | "rtl";
}

interface LanguageSelectorProps {
    languages?: readonly LanguageOption[];
    className?: string;
}

const DEFAULT_LANGUAGES: readonly LanguageOption[] = [
    {
        code: "es",
        label: "Español",
        shortLabel: "ES",
    },
    {
        code: "en",
        label: "English",
        shortLabel: "EN",
    },
    {
        code: "fr",
        label: "Français",
        shortLabel: "FR",
    },
];

function normalizeLanguage(language: string | undefined) {
    return language
        ?.trim()
        .toLowerCase()
        .split("-")[0];
}

export function LanguageSelector({
                                     languages = DEFAULT_LANGUAGES,
                                     className = "",
                                 }: LanguageSelectorProps) {
    const { i18n, t } = useTranslation();

    const currentLanguage = normalizeLanguage(
        i18n.resolvedLanguage ?? i18n.language,
    );

    const activeLanguage =
        languages.find(
            (language) =>
                normalizeLanguage(language.code) === currentLanguage,
        ) ?? languages[0];

    if (!activeLanguage) {
        return null;
    }

    async function handleLanguageChange(
        event: ChangeEvent<HTMLSelectElement>,
    ) {
        const nextLanguageCode = event.currentTarget.value;

        const nextLanguage = languages.find(
            (language) => language.code === nextLanguageCode,
        );

        try {
            await i18n.changeLanguage(nextLanguageCode);

            document.documentElement.lang = nextLanguageCode;
            document.documentElement.dir =
                nextLanguage?.direction ?? "ltr";

            window.localStorage.setItem(
                "portfolio-language",
                nextLanguageCode,
            );
        } catch (error) {
            console.error("Unable to change language:", error);
        }
    }

    const label = t("preferences.language", {
        defaultValue: "Idioma",
    });

    return (
        <label
            className={`language-selector ${className}`.trim()}
        >
            <span className="language-selector__label">
                {label}
            </span>

            <span className="language-selector__control">
                <svg
                    className="language-selector__icon"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M3 12h18" />
                    <path d="M12 3c2.4 2.5 3.6 5.5 3.6 9s-1.2 6.5-3.6 9" />
                    <path d="M12 3c-2.4 2.5-3.6 5.5-3.6 9s1.2 6.5 3.6 9" />
                </svg>

                <select
                    className="language-selector__select"
                    value={activeLanguage.code}
                    onChange={(event) => {
                        void handleLanguageChange(event);
                    }}
                    aria-label={label}
                >
                    {languages.map((language) => (
                        <option
                            key={language.code}
                            value={language.code}
                        >
                            {language.shortLabel} — {language.label}
                        </option>
                    ))}
                </select>

                <svg
                    className="language-selector__chevron"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden="true"
                >
                    <path
                        d="m6 8 4 4 4-4"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </svg>
            </span>
        </label>
    );
}