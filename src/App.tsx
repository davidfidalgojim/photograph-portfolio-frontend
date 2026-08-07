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
import {AdminHome} from "./admin-pages/home/AdminHome.tsx";
import {CategoriesAdmin} from "./admin-pages/categories/categories-admin.tsx";
import {CreateCategory} from "./admin-pages/categories/create-category.tsx";
import {EditCategory} from "./admin-pages/categories/edit-category.tsx";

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

                <Route
                    path="/admin/categories"
                    element={<CategoriesAdmin />}
                />

                <Route
                    path="/admin/categories/create"
                    element={<CreateCategory />}
                />

                <Route
                    path="/admin/categories/:id/edit"
                    element={<EditCategory />}
                />

                <Route
                    path="/admin/statistics"
                    element={null}
                />

                <Route
                    path="/admin/events"
                    element={null}
                />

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