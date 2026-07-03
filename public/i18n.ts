import i18n from "i18next";
import { initReactI18next } from "react-i18next";

import enHome from "../src/translations/en/home.json";
import esHome from "../src/translations/es/home.json";

import enNoActiveCompetition from "../src/translations/en/no-active.competition.json"
import esNoActiveCompetition from "../src/translations/es/no-active.competition.json"

import enCountDownText from "../src/translations/en/countdown.json"
import esCountDownText from "../src/translations/es/countdown.json"

import enLogin from "../src/translations/en/login.json"
import esLogin from "../src/translations/es/login.json"

import enRegister from "../src/translations/en/register.json"
import esRegister from "../src/translations/es/register.json"


const savedLanguage = localStorage.getItem("language") || "es";

i18n
    .use(initReactI18next)
    .init({
        resources: {
            en: {
                home: enHome,
                noActiveCompetition: enNoActiveCompetition,
                countdown: enCountDownText,
                login: enLogin,
                register: enRegister,

            },
            es: {
                home: esHome,
                noActiveCompetition: esNoActiveCompetition,
                countdown: esCountDownText,
                login: esLogin,
                register: esRegister,
            },
        },
        lng: savedLanguage,
        fallbackLng: "es",
        ns: ["home"],
        defaultNS: "home",
        interpolation: {
            escapeValue: false,
        },
    });

export default i18n;