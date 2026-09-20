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
import {EditEvent} from "./admin-pages/events/EditEvent.tsx";
import {EventsAdmin} from "./admin-pages/events/events-admin.tsx";
import {CreateEvent} from "./admin-pages/events/CreateEvent.tsx";
import {EventView} from "./pages/EventView/EventView.tsx";
import {HeroAdminView} from "./admin-pages/hero-selector/hero-admin-view.tsx";
import {EventsGalleryView} from "./pages/GalleryView/EventsGalleryView.tsx";
import {ContactSettingsView} from "./admin-pages/contact-config/ContactSettingsView.tsx";
import {EditEquipment} from "./admin-pages/equipment/EditEquipment.tsx";
import {EquipmentAdmin} from "./admin-pages/equipment/EquipmentAdmin.tsx";
import {CreateEquipment} from "./admin-pages/equipment/CreateEquipment.tsx";

export default function App() {
    return (
        <Routes>
            {/* Página pública */}
            <Route
                path="/"
                element={<LandingView />}
            />

            <Route
                path="/event/:id"
                element={
                    <EventView />
                }
            />

            <Route
                path="/events"
                element={
                    <EventsGalleryView />
                }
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
                    path="/admin/events"
                    element={
                        <EventsAdmin />
                    }
                />

                <Route
                    path="/admin/events/create"
                    element={
                        <CreateEvent />
                    }
                />

                <Route
                    path="/admin/events/:id/edit"
                    element={
                        <EditEvent />
                    }
                />

                <Route
                    path="/admin/social-media"
                    element={
                        <ContactSettingsView />
                    }
                />

                <Route
                    path="/admin/equipment"
                    element={
                        <EquipmentAdmin />
                    }
                />

                <Route
                    path="/admin/equipment/create"
                    element={
                        <CreateEquipment />
                    }
                />

                <Route
                    path="/admin/equipment/:id/edit"
                    element={
                        <EditEquipment />
                    }
                />

                <Route
                    path="/admin/statistics"
                    element={null}
                />

                <Route
                    path="/admin/carousel"
                    element={
                        <HeroAdminView />
                    }
                />


            </Route>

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