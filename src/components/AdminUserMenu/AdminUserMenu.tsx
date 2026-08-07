import {
    ChevronDown,
    LogOut,
    UserRound,
} from "lucide-react";

import {
    useNavigate,
} from "react-router-dom";

import {
    useAuth,
} from "../../hooks/useAuth.ts";

import "./admin-user-menu.css";


export function AdminUserMenu() {
    const navigate =
        useNavigate();


    const {
        user,
        loading,
        logout,
    } = useAuth();


    const displayName =
        user?.name ??
        user?.email ??
        "Usuario";


    const handleLogout =
        async () => {
            await logout();

            navigate(
                "/login",
                {
                    replace: true,
                },
            );
        };


    return (
        <details className="adminUserMenu">
            <summary className="adminUserMenu__trigger">

                <span
                    className="adminUserMenu__avatar"
                    aria-hidden="true"
                >
                    <UserRound
                        size={18}
                        strokeWidth={2}
                    />
                </span>


                <span className="adminUserMenu__name">
                    {loading
                        ? "Cargando..."
                        : displayName}
                </span>


                <ChevronDown
                    className="adminUserMenu__chevron"
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                />
            </summary>


            <div className="adminUserMenu__dropdown">

                <button
                    type="button"
                    className="adminUserMenu__logout"
                    disabled={loading}
                    onClick={() =>
                        void handleLogout()
                    }
                >
                    <LogOut
                        size={17}
                        strokeWidth={2}
                        aria-hidden="true"
                    />

                    <span>
                        Cerrar sesión
                    </span>
                </button>

            </div>
        </details>
    );
}