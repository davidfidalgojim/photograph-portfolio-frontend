import {apiFetch} from "../services/api";
export const landingTextFields = [
    ["heroEyebrow", "Antetítulo de portada", 100],
    ["heroTitle", "Título de portada", 150],
    ["heroDescription", "Descripción de portada", 500],
    ["contactTitle", "Título del formulario", 100],
    ["contactIntro", "Introducción al formulario", 500],
] as const;
export type LandingTextField = typeof landingTextFields[number][0];
export const latestReportsDefaults = {count:5, columns:5};
export interface EditorialSettings extends Partial<Record<LandingTextField,string>> {
    landingReportMode?:"automatic"|"manual";
    landingReportIds?:number[];
    pinnedReportIds?:number[];
    latestReportCount?:number;
    latestReportColumns?:number;
    featuredSlots?:number[];
    biography?:string; experience?:string; specialties?:string; coverage?:string;
    services?:string; portrait?:string|null; seoDescription?:string;
}
export interface PublicSettings {email:string;editorial:EditorialSettings}
export const aboutFields = [
    ["biography","Biografía"], ["experience","Experiencia"], ["specialties","Especialidades"],
    ["coverage","Trabajos y coberturas"], ["services","Servicios profesionales"],
] as const;
export function getSettings(signal:AbortSignal){return apiFetch<PublicSettings>("/contact-settings/public",{signal});}
export function saveSettings(data:EditorialSettings){return apiFetch<PublicSettings>("/contact-settings/editorial",{method:"PATCH",body:JSON.stringify(data)});}
