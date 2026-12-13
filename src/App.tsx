import {lazy, Suspense} from "react";
import "./App.css";
import PublicTraffic from "./newComponents/PublicTraffic";

import {

    Navigate,
    Route,
    Routes,
} from "react-router-dom";

import {
    ProtectedRoute,
} from "./components/protectedRoute/protectedRoute";

const Login = lazy(() => import("./components/Login/login").then(module => ({default:module.Login})));

const LandingView = lazy(() => import("./pages/landing/LandingView").then(module => ({default:module.LandingView})));
const AdminHome = lazy(() => import("./admin-pages/home/AdminHome.tsx").then(module => ({default:module.AdminHome})));
const CategoriesAdmin = lazy(() => import("./admin-pages/categories/categories-admin.tsx").then(module => ({default:module.CategoriesAdmin})));
const CreateCategory = lazy(() => import("./admin-pages/categories/create-category.tsx").then(module => ({default:module.CreateCategory})));
const EditCategory = lazy(() => import("./admin-pages/categories/edit-category.tsx").then(module => ({default:module.EditCategory})));
const EditEvent = lazy(() => import("./admin-pages/events/EditEvent.tsx").then(module => ({default:module.EditEvent})));
const EventsAdmin = lazy(() => import("./admin-pages/events/events-admin.tsx").then(module => ({default:module.EventsAdmin})));
const CreateEvent = lazy(() => import("./admin-pages/events/CreateEvent.tsx").then(module => ({default:module.CreateEvent})));
const EventView = lazy(() => import("./pages/EventView/EventView.tsx").then(module => ({default:module.EventView})));
const HeroAdminView = lazy(() => import("./admin-pages/hero-selector/hero-admin-view.tsx").then(module => ({default:module.HeroAdminView})));
const EventsGalleryView = lazy(() => import("./pages/GalleryView/EventsGalleryView.tsx").then(module => ({default:module.EventsGalleryView})));
const ContactSettingsView = lazy(() => import("./admin-pages/contact-config/ContactSettingsView.tsx").then(module => ({default:module.ContactSettingsView})));
const EditEquipment = lazy(() => import("./admin-pages/equipment/EditEquipment.tsx").then(module => ({default:module.EditEquipment})));
const EquipmentAdmin = lazy(() => import("./admin-pages/equipment/EquipmentAdmin.tsx").then(module => ({default:module.EquipmentAdmin})));
const CreateEquipment = lazy(() => import("./admin-pages/equipment/CreateEquipment.tsx").then(module => ({default:module.CreateEquipment})));

const Users = lazy(() => import("./newAdminPages/Users"));
const AccountAction = lazy(() => import("./newPages/AccountAction"));
const Statistics = lazy(() => import("./newAdminPages/Statistics"));
const StaffLayout = lazy(() => import("./newAdminPages/StaffLayout"));
const Dashboard = lazy(() => import("./newAdminPages/EditorialDashboard"));
const EditorialHero = lazy(() => import("./newAdminPages/HeroAdmin/HeroAdmin").then(module => ({default:module.HeroAdminView})));
const LandingReports = lazy(() => import("./newAdminPages/LandingReports"));
const Settings = lazy(() => import("./newAdminPages/Settings"));
const AboutSettings = lazy(() => import("./newAdminPages/AboutSettings"));
const PhotoManager = lazy(() => import("./newAdminPages/PhotoManager"));
const Preview = lazy(() => import("./newPages/Report").then(module=>({default:module.Report})));
const Topic = lazy(() => import("./newPages/Topic"));
const ReportPage = lazy(() => import("./newPages/Report").then(module=>({default:module.ReportPage})));
const Editorial = lazy(() => import("./newPages/Editorial"));
export default function App() {
    return (
        <Suspense fallback={<p role="status">Cargando…</p>}><PublicTraffic/><Routes>
            {import.meta.env.VITE_CLASSIC_HOME === "true" && <Route path="/" element={<LandingView/>}/>}
            <Route
                path="/clasica"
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

            <Route path="/reset-password" element={<AccountAction kind="reset-password"/>}/>
            <Route path="/verify-email" element={<AccountAction kind="verify-email"/>}/>
            <Route path="/forgot-password" element={<AccountAction kind="forgot-password"/>}/>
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
                <Route element={<StaffLayout/>}>
                    <Route path="/admin" element={<Dashboard/>}/>
                    <Route path="/admin/statistics" element={<Statistics/>}/>
                    <Route path="/admin/publication" element={<Navigate to="/admin/events" replace/>}/>
                    <Route path="/admin/collage" element={<Dashboard section="collage"/>}/>
                    <Route path="/admin/category-order" element={<Navigate to="/admin/categories" replace/>}/>
                    <Route path="/admin/users" element={<Users/>}/>
                    <Route path="/admin/landing-reports" element={<LandingReports/>}/>
                    <Route path="/admin/settings" element={<Settings/>}/>
                    <Route path="/admin/about" element={<AboutSettings/>}/>
                    <Route path="/admin/photos/:id" element={<PhotoManager/>}/>
                    <Route path="/admin/hero" element={<EditorialHero/>}/>
                    <Route path="/admin/preview/:id" element={<main className="jf-site"><Suspense fallback={<p>Cargando…</p>}><Preview preview/></Suspense></main>}/>
                    <Route
                        path="/admin/clasica"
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
                        element={<Dashboard/>}
                    />

                    <Route
                        path="/admin/carousel"
                        element={
                            <HeroAdminView />
                        }
                    />


                </Route>
            </Route>

            <Route path="/topic/:id" element={<Topic/>}/>
            <Route path="/reportajes/:id/:slug?" element={<ReportPage/>}/>
            <Route path="/*" element={<Suspense fallback={<p>Cargando…</p>}><Editorial/></Suspense>}/>
        </Routes></Suspense>
    );
}
