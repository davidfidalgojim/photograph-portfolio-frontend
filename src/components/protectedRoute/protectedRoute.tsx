import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../../hooks/useAuth.ts";
import { Loading } from "../loading/loading.tsx";

interface ProtectedRouteProps {
    allowedRoles?: string[];
}

export function ProtectedRoute({ allowedRoles }: ProtectedRouteProps) {
    const { user, loading, hasRole } = useAuth();

    if (loading) {
        return <Loading fullPage />;
    }

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (allowedRoles && !allowedRoles.some(hasRole)) {
        return <Navigate to="/" replace />;
    }

    return <Outlet />;
}
