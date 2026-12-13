import { MAX_IMAGE_UPLOAD_BYTES } from "../image-upload-limits";
import { compressImageBeforeUpload } from "../event-image/event-images.service";

export type {ICategory as Category} from "./ICategory.interfaces";
import { apiFetch } from "../api.ts";

import type {
    ICategory,
    ICreateCategoryRequest,
    IUpdateCategoryRequest,
    ICategoryUploadSignature,
    ICategoryCoverUploadResponse,
    IUpdateCategoryCoverRequest,
} from "./ICategory.interfaces.ts";

export function getCategoriesRequest(
    signal?: AbortSignal
): Promise<ICategory[]> {
    return apiFetch<ICategory[]>(
        "/categories",
        {
            method: "GET",
            signal,
        }
    );
}

export function getLandingCategoriesRequest(
    signal?: AbortSignal
): Promise<ICategory[]> {
    return apiFetch<ICategory[]>(
        "/categories/landing",
        {
            method: "GET",
            signal,
        }
    );
}

export function getCategoryByIdRequest(
    id: number | string,
    signal?: AbortSignal
): Promise<ICategory> {
    return apiFetch<ICategory>(
        `/categories/${id}`,
        {
            method: "GET",
            signal,
        }
    );
}

export function createCategoryRequest(
    data: ICreateCategoryRequest
): Promise<ICategory> {
    return apiFetch<ICategory>(
        "/categories",
        {
            method: "POST",
            body: JSON.stringify(data),
        }
    );
}

export function updateCategoryRequest(
    id: number | string,
    data: IUpdateCategoryRequest
): Promise<ICategory> {
    return apiFetch<ICategory>(
        `/categories/${id}`,
        {
            method: "PATCH",
            body: JSON.stringify(data),
        }
    );
}

export function deleteCategoryRequest(
    id: number | string
): Promise<void> {
    return apiFetch<void>(
        `/categories/${id}`,
        {
            method: "DELETE",
        }
    );
}

export function getCategoryCoverUploadSignatureRequest(
    categoryId: number | string
): Promise<ICategoryUploadSignature> {
    return apiFetch<ICategoryUploadSignature>(
        `/categories/${categoryId}/cover/signature`,
        {
            method: "POST",
        }
    );
}

export function updateCategoryCoverRequest(
    categoryId: number | string,
    data: IUpdateCategoryCoverRequest
): Promise<ICategory> {
    return apiFetch<ICategory>(
        `/categories/${categoryId}/cover`,
        {
            method: "PATCH",
            body: JSON.stringify(data),
        }
    );
}

export async function uploadCategoryCoverRequest(
    categoryId: number | string,
    file: File
): Promise<ICategory> {
    const allowedTypes = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/avif",
    ];

    if (!allowedTypes.includes(file.type)) {
        throw new Error(
            "Solo se permiten imágenes JPEG, PNG, WebP o AVIF."
        );
    }

    if (file.size > MAX_IMAGE_UPLOAD_BYTES) {
        throw new Error(
            "La fotografía no puede superar los 30 MB."
        );
    }

    const signature =
        await getCategoryCoverUploadSignatureRequest(
            categoryId
        );

    const formData = new FormData();

    // Cloudinary's free plan accepts at most 10 MB per image.
    const uploadFile = !signature.local && file.size > 9_000_000
        ? await compressImageBeforeUpload(file)
        : file;
    formData.append("file", uploadFile);

    if (signature.local) {
        const uploaded=await apiFetch<ICategoryCoverUploadResponse>(`/uploads/categories/${categoryId}`,{method:"POST",body:formData});
        return updateCategoryCoverRequest(categoryId,{publicId:uploaded.public_id});
    }

    formData.append(
        "api_key",
        signature.apiKey
    );

    formData.append(
        "timestamp",
        String(signature.timestamp)
    );

    formData.append(
        "signature",
        signature.signature
    );

    formData.append(
        "folder",
        signature.folder
    );

    const cloudinaryUrl =
        `https://api.cloudinary.com/v1_1/${encodeURIComponent(signature.cloudName)}/image/upload`;

    const uploadResponse = await fetch(
        cloudinaryUrl,
        {
            method: "POST",
            body: formData,
        }
    );

    if (!uploadResponse.ok) {
        const errorResponse = await uploadResponse
            .json()
            .catch(() => null);

        const cloudinaryMessage =
            errorResponse?.error?.message;

        throw new Error(
            typeof cloudinaryMessage === "string"
                ? cloudinaryMessage
                : "No se ha podido subir la fotografía a Cloudinary."
        );
    }

    const uploaded =
        (await uploadResponse.json()) as ICategoryCoverUploadResponse;

    return updateCategoryCoverRequest(
        categoryId,
        {
            publicId: uploaded.public_id,
        }
    );
}

export const getCategories =
    getCategoriesRequest;

export const getLandingCategories =
    getLandingCategoriesRequest;

export const getCategoryById =
    getCategoryByIdRequest;

export const createCategory =
    createCategoryRequest;

export const updateCategory =
    updateCategoryRequest;

export const deleteCategory =
    deleteCategoryRequest;

export const uploadCategoryCover =
    uploadCategoryCoverRequest;
