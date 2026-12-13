import {backendOrigin as BACKEND_URL} from "../config";
import type {
    IHeroPhoto,
} from "./IHeroPhoto.interfaces.ts";





const API_URL =
    `${BACKEND_URL}/api`;


export async function getPublicHeroPhotos():
    Promise<IHeroPhoto[]> {
    const response =
        await fetch(
            `${API_URL}/hero-photos/public`,
            {
                credentials:
                    "include",
            },
        );


    if (
        !response.ok
    ) {
        throw new Error(
            "No se pudieron cargar las fotografías del carrusel.",
        );
    }


    return (
        await response.json()
    ) as IHeroPhoto[];
}


export function getHeroPhotoUrl(
    imageUrl: string,
): string {
    if (
        imageUrl.startsWith(
            "http://",
        ) ||
        imageUrl.startsWith(
            "https://",
        )
    ) {
        return imageUrl;
    }


    const path =
        imageUrl.startsWith(
            "/",
        )
            ? imageUrl
            : `/${imageUrl}`;


    return (
        `${BACKEND_URL}${path}`
    );
}