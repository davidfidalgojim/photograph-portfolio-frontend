import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import es from "./i18n/locales/es.json";
import en from "./i18n/locales/en.json";
import fr from "./i18n/locales/fr.json";

const savedLanguage =
    window.localStorage.getItem(
        "portfolio-language",
    ) ?? "es";

void i18n
    .use(initReactI18next)
    .init({
        resources: {
            es: {
                translation: es,
            },

            en: {
                translation: en,
            },

            fr: {
                translation: fr,
            },
        },

        lng: savedLanguage,

        fallbackLng: "es",

        supportedLngs: [
            "es",
            "en",
            "fr",
        ],

        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;