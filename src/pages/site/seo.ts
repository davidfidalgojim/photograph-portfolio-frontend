import type { IEvent } from "../../services/events/IEvent.interfaces";
import { reportPath } from "../../services/site/editorial";

export const siteName = "Javier Fidalgo Photography";
export const homeDescription =
    "Portfolio de Javier Fidalgo. Fotografía deportiva, de motor, conciertos y otros eventos, con reportajes en Madrid y alrededores.";
export const homeCover = "/portada-camiones.png";

export function absoluteSeoUrl(value?: string | null, media = false) {
    if (!value?.trim()) return undefined;
    try {
        const url = new URL(value, window.location.origin);
        if (!["http:", "https:"].includes(url.protocol) || url.username || url.password)
            return undefined;
        if (url.hostname === "www.javierfidalgophoto.es") url.hostname = "javierfidalgophoto.es";
        if (url.hostname === "javierfidalgophoto.es") url.protocol = "https:";
        if (media && window.location.protocol === "https:" && url.protocol === "http:")
            return undefined;
        url.hash = "";
        return url.href;
    } catch {
        return undefined;
    }
}

export function seoDescription(text: string | null | undefined, fallback: string) {
    const plain =
        (text || "")
            .replace(/!?\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/<[^>]*>/g, "")
            .replace(/\*\*|__|~~|==|`/g, "")
            .replace(/\*([^*\n]+)\*/g, "$1")
            .replace(/\s+/g, " ")
            .trim() || fallback;
    if (plain.length <= 160) return plain;
    const prefix = plain.slice(0, 159);
    const boundary = prefix.lastIndexOf(" ");
    return (boundary > 120 ? prefix.slice(0, boundary) : prefix) + "…";
}

const home = () => absoluteSeoUrl("/")!;
const personId = () => home() + "#javier-fidalgo";
const siteId = () => home() + "#website";

export function homeGraph(
    description: string,
    {
        links,
        email,
        portrait,
    }: {
        links: string[];
        email?: string;
        portrait?: string;
    },
) {
    const profiles = [
        ...new Set(
            links
                .filter((link) => /^https?:\/\//i.test(link))
                .map((link) => absoluteSeoUrl(link))
                .filter(Boolean),
        ),
    ];
    return [
        {
            "@type": "Person",
            "@id": personId(),
            name: "Javier Fidalgo",
            jobTitle: "Fotógrafo",
            url: home(),
            email: email?.trim() || undefined,
            image: absoluteSeoUrl(portrait, true),
            ...(profiles.length ? { sameAs: profiles } : {}),
        },
        {
            "@type": "WebSite",
            "@id": siteId(),
            url: home(),
            name: siteName,
            inLanguage: "es",
            publisher: { "@id": personId() },
            image: {
                "@type": "ImageObject",
                contentUrl: absoluteSeoUrl("/icons/portfolio-logo.png", true),
                caption: "Logotipo de Javier Fidalgo Photography",
            },
        },
        {
            "@type": "WebPage",
            "@id": home() + "#webpage",
            url: home(),
            name: siteName,
            description,
            inLanguage: "es",
            isPartOf: { "@id": siteId() },
            about: { "@id": personId() },
        },
    ];
}

function breadcrumbs(items: { name: string; path: string }[]) {
    return {
        "@type": "BreadcrumbList",
        itemListElement: [{ name: "Inicio", path: "/" }, ...items].map(({ name, path }, index) => ({
            "@type": "ListItem",
            position: index + 1,
            name,
            item: absoluteSeoUrl(path),
        })),
    };
}

export function topicGraph(name: string, description: string, path: string, page: number) {
    return [
        {
            "@type": "CollectionPage",
            url: absoluteSeoUrl(path),
            name,
            description,
            inLanguage: "es",
            isPartOf: { "@id": siteId() },
        },
        breadcrumbs([
            { name, path: path.split("?")[0] },
            ...(page > 1 ? [{ name: "Página " + page, path }] : []),
        ]),
    ];
}

function isoDate(raw?: string | null) {
    if (!raw) return undefined;
    const time = Date.parse(raw);
    return Number.isFinite(time) ? new Date(time).toISOString() : undefined;
}

export function reportSeo(event: IEvent) {
    const canonicalPath = reportPath(event);
    const category = event.categories[0];
    const fallback =
        "Reportaje fotográfico de Javier Fidalgo" +
        (event.location ? " en " + event.location : "") +
        ".";
    const description =
        seoDescription(event.introduction, "") || seoDescription(event.description_esp, fallback);
    const datePublished = isoDate(event.published_at) || isoDate(event.created_at);
    const updated = isoDate(event.updated_at);
    const dateModified =
        updated && (!datePublished || updated >= datePublished) ? updated : undefined;
    const photos = new Map<string, object>();
    let socialPhoto;
    for (const photo of [event.front_page, ...(event.images ?? [])]) {
        const url = absoluteSeoUrl(photo?.secure_url, true);
        if (!photo || !url || photos.has(url)) continue;
        socialPhoto ??= { url, alt: photo.alt_esp?.trim() || undefined };
        photos.set(url, {
            "@type": "ImageObject",
            contentUrl: url,
            width: photo.width > 0 ? photo.width : undefined,
            height: photo.height > 0 ? photo.height : undefined,
            caption: photo.alt_esp?.trim() || undefined,
        });
    }
    return {
        canonicalPath,
        title: event.title_esp,
        description,
        image: socialPhoto?.url,
        imageAlt: socialPhoto?.alt,
        article: {
            "article:published_time": datePublished,
            "article:modified_time": dateModified,
            "article:section": category?.name_esp,
        },
        graph: [
            {
                "@type": "Article",
                headline: event.title_esp,
                description,
                datePublished,
                dateModified,
                articleSection: event.categories.map((item) => item.name_esp),
                contentLocation: event.location
                    ? { "@type": "Place", name: event.location }
                    : undefined,
                inLanguage: "es",
                author: {
                    "@type": "Person",
                    "@id": personId(),
                    name: "Javier Fidalgo",
                    url: home(),
                },
                isPartOf: { "@id": siteId() },
                mainEntityOfPage: absoluteSeoUrl(canonicalPath),
                image: photos.size ? [...photos.values()] : undefined,
            },
            breadcrumbs([
                ...(category ? [{ name: category.name_esp, path: "/topic/" + category.id }] : []),
                { name: event.title_esp, path: canonicalPath },
            ]),
        ],
    };
}
