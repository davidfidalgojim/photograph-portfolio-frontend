import {
    BarChart3,
    CalendarRange,
    ChevronRight,
    ShieldCheck,
    Tags,
    Image,
    type LucideIcon, Star, Video,
} from "lucide-react";

import {
    NavLink,
} from "react-router-dom";

import "./admin-home.css";
import {AdminUserMenu} from "../../components/AdminUserMenu/AdminUserMenu.tsx";


interface AdminNavigationItem {
    label: string;

    description: string;

    href: string;

    icon: LucideIcon;
}


const adminNavigation:
    AdminNavigationItem[] = [
    {
        label:
            "Gestionar eventos",

        description:
            "Crea, edita y administra los eventos disponibles.",

        href:
            "/admin/events",

        icon:
        CalendarRange,
    },

    {
        label:
            "Gestionar categorías",

        description:
            "Organiza y configura las categorías de los eventos.",

        href:
            "/admin/categories",

        icon:
        Tags,
    },

    {
        label:
            "Gestión redes sociales",

        description:
            "Añade o actualiza los enlaces de las redes sociales visibles en la web",

        href:
            "/admin/social-media",

        icon:
        Video,
    },
    {
        label:
            "Gestionar carrusel fotos",

        description:
            "Gestiona las imágenes que aparecerán en el carrusel de la página de inicio",

        href:
            "/admin/carousel",

        icon:
        Image,
    },
    {
        label:
            "Gestionar trabajo seleccionado",

        description:
            "Gestiona los eventos que aparecerán como trabajos principales en la página de inicio",

        href:
            "/admin/carousel",

        icon:
        Star,
    },
    {
        label:
            "Estadísticas",

        description:
            "Consulta métricas y datos generales de la plataforma.",

        href:
            "/admin/statistics",

        icon:
        BarChart3,
    },

];


export function AdminHome() {
    return (
        <main className="adminHome">

            <div className="adminHome__content">

                <div className="adminHome__topbar">
                    <AdminUserMenu />
                </div>


                <header className="adminHome__header">

                    <span
                        className="adminHome__headerIcon"
                        aria-hidden="true"
                    >
                        <ShieldCheck
                            size={24}
                            strokeWidth={2}
                        />
                    </span>


                    <span className="adminHome__eyebrow">
                        Administración
                    </span>


                    <h1 className="adminHome__title">
                        Panel de administración
                    </h1>


                    <p className="adminHome__description">
                        Selecciona una sección para comenzar
                        a gestionar la plataforma.
                    </p>

                </header>


                <nav
                    className="adminHome__navigation"
                    aria-label="Navegación de administración"
                >

                    {adminNavigation.map(
                        ({
                             label,
                             description,
                             href,
                             icon: Icon,
                         }) => (
                            <NavLink
                                key={href}
                                to={href}
                                className="adminHome__navItem"
                            >

                                <span
                                    className="adminHome__navIcon"
                                    aria-hidden="true"
                                >
                                    <Icon
                                        size={23}
                                        strokeWidth={1.9}
                                    />
                                </span>


                                <span className="adminHome__navContent">

                                    <strong className="adminHome__navLabel">
                                        {label}
                                    </strong>

                                    <span className="adminHome__navDescription">
                                        {description}
                                    </span>

                                </span>


                                <ChevronRight
                                    className="adminHome__navArrow"
                                    size={19}
                                    strokeWidth={2}
                                    aria-hidden="true"
                                />

                            </NavLink>
                        ),
                    )}

                </nav>

            </div>

        </main>
    );
}