import { useEffect } from "react";
import { useLocation } from "react-router-dom";
export function Meta({
    title,
    description,
    canonicalPath,
    image,
}: {
    title: string;
    description: string;
    canonicalPath?: string;
    image?: string;
}) {
    const { pathname } = useLocation();

    useEffect(() => {
        const previous = document.title;

        document.title = title + " · Javier Fidalgo Photography";

        const nodes: HTMLElement[] = [];

        for (const [key, value] of [
            ["description", description],
            ["og:title", document.title],
            ["og:description", description],
            ["og:url", location.origin + (canonicalPath || pathname)],
            ...(image ? [["og:image", image]] : []),
        ]) {
            const tag = document.createElement("meta");

            tag.setAttribute(key.startsWith("og:") ? "property" : "name", key);

            tag.content = value;

            document.head.append(tag);

            nodes.push(tag);
        }

        const canonical = document.createElement("link");

        canonical.rel = "canonical";
        canonical.href = location.origin + (canonicalPath || pathname);

        document.head.append(canonical);

        return () => {
            document.title = previous;
            canonical.remove();
            nodes.forEach((n) => n.remove());
        };
    }, [title, description, pathname, canonicalPath, image]);

    return null;
}
