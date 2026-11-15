export interface HeroPhoto {
    id: string;
    imageUrl: string;
    alt: string | null;
    sortOrder: number;
    enabled: boolean;
    createdAt: string;
    updatedAt: string;
}

const BACKEND_URL = (
    import.meta.env.VITE_API_URL ??
    "http://localhost:3018"
).replace(/\/+$/, "");

const API_URL = `${BACKEND_URL}/api`;

export function getImageUrl(imageUrl: string): string {
    if (/^https?:\/\//i.test(imageUrl)) {
        return imageUrl;
    }

    if (imageUrl.startsWith("//")) {
        return `${window.location.protocol}${imageUrl}`;
    }

    const path = imageUrl.startsWith("/")
        ? imageUrl
        : `/${imageUrl}`;

    return `${BACKEND_URL}${path}`;
}

export async function getHeroPhotos(
    signal?: AbortSignal
): Promise<HeroPhoto[]> {
    const response = await fetch(
        `${API_URL}/hero-photos`,
        {
            method: "GET",
            credentials: "include",
            signal,
            headers: {
                Accept: "application/json",
            },
        }
    );

    if (!response.ok) {
        throw new Error(
            `No se pudieron cargar las fotografías (${response.status}).`
        );
    }

    const data: unknown = await response.json();

    if (!Array.isArray(data)) {
        throw new Error(
            "La respuesta del servidor no contiene una lista de fotografías."
        );
    }

    return (data as HeroPhoto[])
        .filter(
            (photo) =>
                photo.enabled === true &&
                typeof photo.imageUrl === "string" &&
                photo.imageUrl.trim().length > 0
        )
        .sort(
            (a, b) =>
                a.sortOrder - b.sortOrder
        )
        .map((photo) => ({
            ...photo,
            imageUrl: getImageUrl(photo.imageUrl),
        }));
}
