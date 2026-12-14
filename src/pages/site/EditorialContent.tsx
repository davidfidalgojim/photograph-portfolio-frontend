import { useEffect } from "react";
import { useLocation } from "react-router-dom";
import { absoluteSeoUrl, siteName } from "./seo";

type Metadata = {
    title: string;
    description: string;
    canonicalPath?: string;
    image?: string;
    imageAlt?: string;
    graph?: object[];
    article?: Record<string, string | undefined>;
    noindex?: boolean;
};

export function NoIndex() {
    useEffect(() => {
        const tag = document.createElement("meta");
        tag.name = "robots";
        tag.content = "noindex, follow";
        document.head.append(tag);
        return () => tag.remove();
    }, []);
    return null;
}

export function Meta({
    title,
    description,
    canonicalPath,
    image,
    imageAlt,
    graph,
    article,
    noindex,
}: Metadata) {
    const { pathname } = useLocation();

    useEffect(() => {
        const previousTitle = document.title;
        const defaults = [...document.head.querySelectorAll("[data-seo-default]")];
        defaults.forEach((tag) => tag.remove());
        document.title = title + " · " + siteName;

        const url = absoluteSeoUrl(canonicalPath || pathname)!;
        const cover = absoluteSeoUrl(image, true);
        const tags: Record<string, string | undefined> = {
            description,
            "og:title": document.title,
            "og:description": description,
            "og:url": url,
            "og:type": article ? "article" : "website",
            "og:site_name": siteName,
            "og:locale": "es_ES",
            "og:image": cover,
            "og:image:alt": cover ? imageAlt : undefined,
            "twitter:card": cover ? "summary_large_image" : "summary",
            "twitter:title": document.title,
            "twitter:description": description,
            "twitter:image": cover,
            "twitter:image:alt": cover ? imageAlt : undefined,
            ...article,
        };
        const nodes: HTMLElement[] = [];
        for (const [key, value] of Object.entries(tags)) {
            if (!value) continue;
            const tag = document.createElement("meta");
            tag.setAttribute(/^(og|article):/.test(key) ? "property" : "name", key);
            tag.content = value;
            nodes.push(tag);
        }

        if (!noindex) {
            const canonical = document.createElement("link");
            canonical.rel = "canonical";
            canonical.href = url;
            nodes.push(canonical);
        }

        if (graph?.length && !noindex) {
            const script = document.createElement("script");
            script.type = "application/ld+json";
            script.textContent = JSON.stringify({
                "@context": "https://schema.org",
                "@graph": graph,
            }).replace(/</g, "\\u003c");
            nodes.push(script);
        }

        document.head.append(...nodes);
        return () => {
            nodes.forEach((tag) => tag.remove());
            document.head.append(...defaults);
            document.title = previousTitle;
        };
    }, [title, description, pathname, canonicalPath, image, imageAlt, graph, article, noindex]);

    return noindex ? <NoIndex /> : null;
}
