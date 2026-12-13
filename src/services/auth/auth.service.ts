import { apiFetch, getRefreshToken } from "../api.ts";
import type {IAuthResponse, ILoginRequest, IRegisterRequest, IUser} from "./IAuth.interfaces.ts";

export function loginRequest(data: ILoginRequest) {
    return apiFetch<IAuthResponse>("/auth/login", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function registerRequest(data: IRegisterRequest) {
    return apiFetch<IAuthResponse>("/auth/register", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function logoutRequest() {
    const refreshToken = getRefreshToken();

    if (!refreshToken) {
        return Promise.resolve();
    }

    return apiFetch<{ message: string }>("/auth/logout", {
        method: "POST",
        keepalive:true,
        body: JSON.stringify({ refreshToken }),
    });
}

export function verifyEmail(token: string) {
    return apiFetch<{ message: string }>(
        `/auth/verify-email?token=${encodeURIComponent(token)}`
    );
}

export function resetPasswordRequest(data: {
    token: string;
    password: string;
    repeatPassword: string;
}) {
    return apiFetch<{ message: string }>("/auth/reset-password", {
        method: "POST",
        body: JSON.stringify(data),
    });
}

export function meRequest() {
    return apiFetch<IUser>(
        "/auth/me",
    );
}