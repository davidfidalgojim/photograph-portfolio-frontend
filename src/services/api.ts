import {apiBase} from "./config";


const ACCESS_TOKEN_KEY = "accessToken";
const REFRESH_TOKEN_KEY = "refreshToken";
const USER_KEY = "user";

export function getAccessToken() {
    return (
        localStorage.getItem(ACCESS_TOKEN_KEY) ||
        sessionStorage.getItem(ACCESS_TOKEN_KEY)
    );
}

export function getRefreshToken() {
    return (
        localStorage.getItem(REFRESH_TOKEN_KEY) ||
        sessionStorage.getItem(REFRESH_TOKEN_KEY)
    );
}

export function saveAuthData(
    accessToken: string,
    refreshToken: string,
    user: unknown,
    rememberMe: boolean
) {
    const storage = rememberMe ? localStorage : sessionStorage;
    const otherStorage = rememberMe ? sessionStorage : localStorage;

    storage.setItem(ACCESS_TOKEN_KEY, accessToken);
    storage.setItem(REFRESH_TOKEN_KEY, refreshToken);
    storage.setItem(USER_KEY, JSON.stringify(user));

    otherStorage.removeItem(ACCESS_TOKEN_KEY);
    otherStorage.removeItem(REFRESH_TOKEN_KEY);
    otherStorage.removeItem(USER_KEY);
}

export function saveStoredUser(user: unknown) {
    const storage = localStorage.getItem(USER_KEY)
        ? localStorage
        : sessionStorage;

    storage.setItem(USER_KEY, JSON.stringify(user));
}

export function clearAuthData() {
    localStorage.removeItem(ACCESS_TOKEN_KEY);
    localStorage.removeItem(REFRESH_TOKEN_KEY);
    localStorage.removeItem(USER_KEY);

    sessionStorage.removeItem(ACCESS_TOKEN_KEY);
    sessionStorage.removeItem(REFRESH_TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
}

export function getStoredUser<T>() {
    const rawUser =
        localStorage.getItem(USER_KEY) ||
        sessionStorage.getItem(USER_KEY);

    if (!rawUser || rawUser === "undefined" || rawUser === "null") {
        return null;
    }

    try {
        return JSON.parse(rawUser) as T;
    } catch {
        return null;
    }
}

function getApiUrl(endpoint: string) {
    return `${apiBase}${endpoint}`;
}

function getErrorCode(error: unknown) {
    if (
        typeof error === "object" &&
        error !== null &&
        "code" in error
    ) {
        const code = (error as { code?: unknown }).code;

        if (typeof code === "string" && code.trim()) {
            return code;
        }
    }

    if (
        typeof error === "object" &&
        error !== null &&
        "message" in error
    ) {
        const message = (error as { message?: unknown }).message;

        if (Array.isArray(message)) {
            const firstCode = message.find(
                (item) => typeof item === "string" && item.trim()
            );

            if (firstCode) {
                return firstCode;
            }
        }

        if (
            typeof message === "object" &&
            message !== null &&
            "code" in message
        ) {
            const code = (message as { code?: unknown }).code;

            if (typeof code === "string" && code.trim()) {
                return code;
            }
        }

        if (typeof message === "string" && message.trim()) {
            return message;
        }
    }

    return "GENERIC_ERROR";
}

async function refreshAccessToken() {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        throw new Error("NO_VALID_REFRESH_TOKEN");
    }

    const response = await fetch(getApiUrl("/auth/refresh"), {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
        },
        body: JSON.stringify({ refreshToken }),
    });

    if (!response.ok) {
        const error = await response.json().catch(() => null);
        throw new Error(getErrorCode(error));
    }

    const data = await response.json();

    if (getRefreshToken() !== refreshToken) throw new Error("SESSION_CHANGED");
    const storage = localStorage.getItem(REFRESH_TOKEN_KEY)
        ? localStorage
        : sessionStorage;

    storage.setItem(ACCESS_TOKEN_KEY, data.accessToken);

    if (data.user) {
        storage.setItem(USER_KEY, JSON.stringify(data.user));
    }

    return data.accessToken as string;
}

let pendingRefresh: Promise<string> | undefined;

export async function apiResponse(
    endpoint: string,
    options: RequestInit = {}
): Promise<Response> {
    const accessToken = getAccessToken();

    const headers = new Headers(options.headers);

    if (!(options.body instanceof FormData)) {
        headers.set("Content-Type", "application/json");
    }

    if (accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`);
    }

    const isAuthEndpoint =
        endpoint === "/auth/login" ||
        endpoint === "/auth/register" ||
        endpoint === "/auth/refresh" ||
        endpoint === "/auth/logout";

    let response = await fetch(getApiUrl(endpoint), {
        ...options,
        headers,
    });

    if (response.status === 401 && !isAuthEndpoint) {
        const sessionToken = getRefreshToken();
        try {
            pendingRefresh ??= refreshAccessToken().finally(() => {pendingRefresh = undefined;});
            const newAccessToken = await pendingRefresh;

            headers.set("Authorization", `Bearer ${newAccessToken}`);

            response = await fetch(getApiUrl(endpoint), {
                ...options,
                headers,
            });
        } catch {
            if(getRefreshToken() !== sessionToken) throw new Error("SESSION_CHANGED");
            clearAuthData();
            window.dispatchEvent(new Event("auth-expired"));
            throw new Error("NO_VALID_REFRESH_TOKEN");
        }
    }

    return response;
}

export async function apiFetch<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
    const response = await apiResponse(endpoint, options);
    const text = await response.text();

    if (!response.ok) {
        if (!text) {
            throw new Error("GENERIC_ERROR");
        }

        let parsedError: unknown;

        try {
            parsedError = JSON.parse(text);
        } catch {
            throw new Error(text);
        }

        throw new Error(getErrorCode(parsedError));
    }

    if (!text) {
        return null as T;
    }

    try {
        return JSON.parse(text) as T;
    } catch {
        return text as T;
    }
}