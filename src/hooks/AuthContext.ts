import {
    createContext,
} from "react";

import type {
    ILoginRequest,
    IRegisterRequest,
    IUser,
} from "../services/auth/IAuth.interfaces.ts";


export interface AuthContextValue {
    user: IUser | null;

    isAuthenticated: boolean;

    loading: boolean;

    login: (
        data: ILoginRequest,
    ) => Promise<void>;

    register: (
        data: IRegisterRequest,
    ) => Promise<void>;

    logout: () => Promise<void>;

    updateAuthUser: (
        user: IUser,
    ) => void;

    hasRole: (
        role: string,
    ) => boolean;
}


export const AuthContext =
    createContext<AuthContextValue | null>(
        null,
    );