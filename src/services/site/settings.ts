import { apiFetch } from "../api";
import { backendOrigin } from "../config";
export const landingTextFields = [
    ["heroEyebrow", "Antetítulo de portada", 100],
    ["heroTitle", "Título de portada", 150],
    ["heroDescription", "Descripción de portada", 500],
    ["contactTitle", "Título del formulario", 100],
    ["contactIntro", "Introducción al formulario", 500],
] as const;
export type LandingTextField = (typeof landingTextFields)[number][0];
export const latestReportsDefaults = { count: 5, columns: 5 };
export interface EditorialSettings extends Partial<Record<LandingTextField, string>> {
    landingReportMode?: "automatic" | "manual";
    landingReportIds?: number[];
    pinnedReportIds?: number[];
    latestReportCount?: number;
    latestReportColumns?: number;
    featuredSlots?: number[];
    aboutTitle?: string;
    aboutName?: string;
    biography?: string;
    experience?: string;
    specialties?: string;
    coverage?: string;
    services?: string;
    portrait?: string | null;
    seoDescription?: string;
}
export interface PublicSettings {
    email: string;
    editorial: EditorialSettings;
}
export const aboutFields = [
    ["biography", "Biografía"],
    ["experience", "Experiencia"],
    ["specialties", "Especialidades"],
    ["coverage", "Trabajos y coberturas"],
    ["services", "Servicios profesionales"],
] as const;
export const aboutDefaults = {
    title: "Sobre mí",
    name: "Javier Fidalgo",
    biography:
        "Soy Javier Fidalgo, fotógrafo especializado en deporte, motor, conciertos y fotografía editorial. Me gusta contar lo que ocurre a través de las imágenes.",
};
export function portraitUrl(portrait?: string | null) {
    if (!portrait) return "/fotografo-en-accion.webp";
    return portrait.startsWith("/assets/about/") ? backendOrigin + portrait : portrait;
}
export function getSettings(signal: AbortSignal) {
    return apiFetch<PublicSettings>("/contact-settings/public", { signal });
}
export function saveSettings(data: EditorialSettings) {
    return apiFetch<PublicSettings>("/contact-settings/editorial", {
        method: "PATCH",
        body: JSON.stringify(data),
    });
}
export function saveAboutPortrait(data: FormData) {
    return apiFetch<PublicSettings>("/contact-settings/editorial/about-portrait", {
        method: "PATCH",
        body: data,
    });
}
