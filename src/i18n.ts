import i18n from "i18next";
import { initReactI18next } from "react-i18next";
import LanguageDetector from "i18next-browser-languagedetector";

i18n
    .use(LanguageDetector)
    .use(initReactI18next)
    .init({
        lng: localStorage.getItem("language") || "es",
        fallbackLng: "es",
        debug: false,

        detection: {
            order: ["localStorage", "navigator"],
            lookupLocalStorage: "language",
            caches: ["localStorage"],
        },

        resources: {
            es: {
                translation: {
                    title: "Photograph Portfolio",
                    subtitle: "Portfolio fotográfico creativo y profesional.",
                },
            },
            en: {
                translation: {
                    title: "Photograph Portfolio",
                    subtitle: "Creative and professional photography portfolio.",
                },
            },
        },

        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;