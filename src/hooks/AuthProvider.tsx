import {
    type ReactNode,
    useCallback,
    useEffect,
    useState,
} from "react";

import {
    AuthContext,
} from "./AuthContext.ts";

import type {
    ILoginRequest,
    IRegisterRequest,
    IUser,
} from "../services/auth/IAuth.interfaces.ts";

import {
    loginRequest,
    logoutRequest,
    meRequest,
    registerRequest,
} from "../services/auth/auth.service.ts";


interface AuthProviderProps {
    children: ReactNode;
}


export function AuthProvider({
                                 children,
                             }: AuthProviderProps) {
    const [
        user,
        setUser,
    ] = useState<IUser | null>(
        null,
    );

    const [
        loading,
        setLoading,
    ] = useState(true);


    useEffect(() => {
        let cancelled = false;

        meRequest()
            .then((authenticatedUser) => {
                if (cancelled) {
                    return;
                }

                setUser(
                    authenticatedUser,
                );
            })
            .catch(() => {
                if (cancelled) {
                    return;
                }

                setUser(null);
            })
            .finally(() => {
                if (cancelled) {
                    return;
                }

                setLoading(false);
            });


        return () => {
            cancelled = true;
        };
    }, []);


    const login =
        useCallback(
            async (
                data: ILoginRequest,
            ) => {
                const response =
                    await loginRequest(
                        data,
                    );

                /*
                 * Si loginRequest devuelve
                 * directamente el usuario:
                 */
                setUser(
                    response.user,
                );
            },
            [],
        );


    const register =
        useCallback(
            async (
                data: IRegisterRequest,
            ) => {
                const response =
                    await registerRequest(
                        data,
                    );

                setUser(
                    response.user,
                );
            },
            [],
        );


    const logout =
        useCallback(
            async () => {
                try {
                    /*
                     * Backend:
                     * elimina/invalida refresh token
                     * y limpia la cookie.
                     */
                    await logoutRequest();
                } finally {
                    /*
                     * ESTO ES LO QUE TE FALTA.
                     *
                     * Aunque falle la petición,
                     * limpiamos la sesión visual
                     * del frontend.
                     */
                    setUser(null);

                    /*
                     * Solo si guardas access token
                     * en localStorage.
                     *
                     * localStorage.removeItem(
                     *     "accessToken",
                     * );
                     */
                }
            },
            [],
        );


    const updateAuthUser =
        useCallback(
            (
                updatedUser: IUser,
            ) => {
                setUser(
                    updatedUser,
                );
            },
            [],
        );


    const hasRole =
        useCallback(
            (
                role: string,
            ) => {
                return (
                    user?.roles?.some(
                        (userRole) =>
                            userRole.name ===
                            role,
                    ) ?? false
                );
            },
            [
                user,
            ],
        );


    const isAuthenticated =
        user !== null;


    return (
        <AuthContext.Provider
            value={{
                user,

                isAuthenticated,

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