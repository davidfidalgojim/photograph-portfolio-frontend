import { apiBase } from "../config";
import { apiFetch, getAccessToken, getStoredUser } from "../api";
import type { IUser } from "../auth/IAuth.interfaces";

type TrafficKind = "report_click" | "report_open" | "photo_view";
type Count = number | string;
type AudienceRow = { label: string; count: Count; visitors?: Count };

export interface TrafficAudience {
    sessions: Count;
    visitors: Count;
    returningVisitors: Count;
    views: Count;
    activeSessions: Count;
    singlePage: Count;
    daily: { day: string; views: Count; sessions: Count }[];
    pages: AudienceRow[];
    hours: { hour: number; count: Count }[];
    campaigns: { campaign: string; source: string; medium: string; count: Count }[];
    countries: AudienceRow[];
    channels: AudienceRow[];
    sources: AudienceRow[];
    referrers?: AudienceRow[];
    origins?: { country: string; channel: string; source: string; path: string; count: Count }[];
    devices: AudienceRow[];
    browsers: AudienceRow[];
    systems: AudienceRow[];
    languages: AudienceRow[];
    entries: AudienceRow[];
}
export interface TrafficSummary {
    start: string;
    categories?: { id: number; title: string }[];
    audience?: TrafficAudience;
    daily: { day: string; kind: TrafficKind; hits: Count }[];
    totals: { kind: TrafficKind; hits: Count; visitors: Count }[];
    reports: { id: number; title: string; clicks: Count; opens: Count; visitors: Count }[];
    photos: {
        id: number;
        reportId: number;
        report: string;
        title: string | null;
        url: string;
        views: Count;
        visitors: Count;
    }[];
}

const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;
const sessionKey = "portfolio-traffic-session";
const sessionTimeout = 30 * 60 * 1000;
let visitor: string | undefined;
let session: { id: string; last: number } | undefined;

function landingAttribution() {
    const params = new URLSearchParams(location.search);
    let referrer: string | undefined;
    try {
        const from = new URL(document.referrer);
        const normalize = (host: string) => host.replace(/^www\./i, "");
        if (normalize(from.hostname) !== normalize(location.hostname) && /^https?:$/.test(from.protocol)) {
            referrer = from.hostname.slice(0, 120);
        }
    } catch {}
    const adSource = params.has("gclid") || params.has("gbraid") || params.has("wbraid")
        ? "google"
        : params.has("msclkid") ? "bing" : params.has("ttclid") ? "tiktok" : undefined;
    return {
        referrer,
        source: params.get("utm_source")?.trim().slice(0, 120) || adSource,
        medium: params.get("utm_medium")?.trim().slice(0, 80) || (adSource ? "cpc" : undefined),
        campaign: params.get("utm_campaign")?.trim().slice(0, 120) || undefined,
    };
}

let attribution: ReturnType<typeof landingAttribution> | undefined = landingAttribution();

function analyticsVisitor() {
    if (navigator.doNotTrack === "1" || !globalThis.crypto?.randomUUID) return;
    try {
        if (getStoredUser<IUser>()?.roles?.some(({ name }) => name === "admin")) return;
    } catch {}
    if (visitor) return visitor;
    try {
        const saved = localStorage.getItem("portfolio-traffic-visitor");
        visitor = saved && uuid.test(saved) ? saved : crypto.randomUUID();
        localStorage.setItem("portfolio-traffic-visitor", visitor);
    } catch {
        visitor ??= crypto.randomUUID();
    }
    return visitor;
}

function sendTraffic(endpoint: string, data: object) {
    const headers = new Headers({ "Content-Type": "application/json" });
    try {
        const token = getAccessToken();
        if (token) headers.set("Authorization", "Bearer " + token);
    } catch {}
    void fetch(apiBase + endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(data),
        keepalive: true,
    }).catch(() => {});
}

export function trackTraffic(kind: TrafficKind, id: number) {
    if (!Number.isSafeInteger(id) || id < 1) return;
    const visitorId = analyticsVisitor();
    if (visitorId) sendTraffic("/traffic", { kind, id, visitor: visitorId });
}

function analyticsSession(newArrival: boolean) {
    const now = Date.now();
    try {
        if (!session) {
            const saved = JSON.parse(sessionStorage.getItem(sessionKey) ?? "null");
            if (
                saved &&
                typeof saved.id === "string" &&
                uuid.test(saved.id) &&
                Number.isFinite(saved.last)
            )
                session = saved;
        }
    } catch {}
    if (newArrival || !session || now - session.last >= sessionTimeout || now < session.last)
        session = { id: crypto.randomUUID(), last: now };
    session.last = now;
    try {
        sessionStorage.setItem(sessionKey, JSON.stringify(session));
    } catch {}
    return session.id;
}

export function trackPageView(path: string) {
    const visitorId = analyticsVisitor();
    if (!visitorId) return;
    const entry = attribution;
    attribution = undefined;
    const navigation = performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming | undefined;
    const newArrival = Boolean(entry && Object.values(entry).some(Boolean) && navigation?.type === "navigate");
    const language = navigator.language?.slice(0, 24);
    sendTraffic("/traffic/page-view", {
        path,
        visitor: visitorId,
        session: analyticsSession(newArrival),
        view: crypto.randomUUID(),
        ...entry,
        language:
            language && /^[a-z]{2,3}(?:-[a-z0-9]{2,8}){0,3}$/i.test(language)
                ? language
                : undefined,
    });
}

export function getTraffic(days: number, signal: AbortSignal) {
    return apiFetch<TrafficSummary>("/traffic?days=" + days, { signal });
}

export interface TrafficExclusions {
    currentIp: string | null;
    addresses: string[];
}

export function getTrafficExclusions(signal: AbortSignal) {
    return apiFetch<TrafficExclusions>("/traffic/exclusions", { signal });
}

export function changeTrafficExclusion(method: "POST" | "DELETE", address?: string) {
    return apiFetch<TrafficExclusions>("/traffic/exclusions", {
        method,
        body: JSON.stringify({ address }),
    });
}
