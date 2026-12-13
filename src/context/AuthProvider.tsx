import React, { useState } from "react";

import type {
    ILoginRequest,
    IRegisterRequest,
    IUser,
} from "../services/auth/IAuth.interfaces.ts";

import {
    loginRequest,
    logoutRequest,
    registerRequest,
} from "../services/auth/auth.service.ts";

import {
    clearAuthData,
    getStoredUser,
    saveAuthData,
    saveStoredUser,
} from "../services/api";

import { AuthContext } from "./authContext.ts";

export function AuthProvider({
                                 children,
                             }: {
    children: React.ReactNode;
}) {
    const [user, setUser] = useState<IUser | null>(() =>
        getStoredUser<IUser>()
    );

    React.useEffect(() => {
        const expired = () => setUser(null);
        window.addEventListener("auth-expired", expired);
        return () => window.removeEventListener("auth-expired", expired);
    }, []);
    const [loading] = useState(false);

    const updateAuthUser = (updatedUser: IUser) => {
        setUser(updatedUser);

        saveStoredUser(updatedUser);
    };

    const login = async (data: ILoginRequest) => {
        const response = await loginRequest(data);

        saveAuthData(
            response.accessToken,
            response.refreshToken,
            response.user,
            data.rememberMe
        );

        setUser(response.user);
    };

    const register = async (data: IRegisterRequest) => {
        await registerRequest(data);

        clearAuthData();

        setUser(null);
    };

    const logout = async () => {
        const revoke=logoutRequest();
        clearAuthData();
        setUser(null);
        await revoke;
    };

    const hasRole = (role: string) =>
        user?.roles?.some(
            (userRole) => userRole.name === role
        ) ?? false;

    return (
        <AuthContext.Provider
            value={{
                user,
                isAuthenticated: Boolean(user),
                loading,
                login,
                register,
                logout,
                updateAuthUser,
                hasRole,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
}