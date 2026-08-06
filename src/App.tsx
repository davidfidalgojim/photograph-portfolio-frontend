import "./App.css";

import {
    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import {
    ProtectedRoute,
} from "./components/protectedRoute/protectedRoute";

import {
    Login,
} from "./components/Login/login";

import {
    LandingView,
} from "./pages/landing/LandingView";

function AdminHome() {
    return (
        <main
            style={{
                minHeight: "100vh",
                padding: "var(--space-8)",
                background: "var(--color-bg)",
                color: "var(--color-text)",
            }}
        >
            <h1>Panel de administración</h1>
        </main>
    );
}

export default function App() {
    return (
        <Routes>
            {/* Página pública */}
            <Route
                path="/"
                element={<LandingView />}
            />

            {/* Inicio de sesión */}
            <Route
                path="/login"
                element={<Login />}
            />

            {/* Rutas protegidas para administradores */}
            <Route
                element={
                    <ProtectedRoute
                        allowedRoles={["admin"]}
                    />
                }
            >
                <Route
                    path="/admin"
                    element={<AdminHome />}
                />

                {/* Añade aquí más rutas administrativas */}

                {/*
                <Route
                    path="/admin/users"
                    element={<Users />}
                />

                <Route
                    path="/admin/settings"
                    element={<AdminSettings />}
                />
                */}
            </Route>

            {/* Ruta no encontrada */}
            <Route
                path="*"
                element={
                    <Navigate
                        to="/"
                        replace
                    />
                }
            />
        </Routes>
    );
}