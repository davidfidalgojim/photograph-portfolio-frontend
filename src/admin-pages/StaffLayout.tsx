import { useEffect, useState } from "react";
import { Link, NavLink, Outlet } from "react-router-dom";
import {
    ArrowUpRight,
    BarChart3,
    Camera,
    Clapperboard,
    FolderOpen,
    Images,
    LayoutDashboard,
    LogOut,
    Menu,
    Settings2,
    Users,
    X,
} from "lucide-react";
import { useAuth } from "../hooks/useAuth";
import "./staff.css";

const groups = [
    {
        label: "Contenido",
        items: [
            { label: "Reportajes", to: "/admin/events", icon: Clapperboard },
            { label: "Categorías", to: "/admin/categories", icon: FolderOpen },
            { label: "Equipo", to: "/admin/equipment", icon: Camera },
        ],
    },
    {
        label: "Landing",
        items: [
            { label: "Carrusel", to: "/admin/hero", icon: Images },
            { label: "Collage", to: "/admin/collage", icon: Images },
            { label: "Reportajes de la landing", to: "/admin/landing-reports", icon: Clapperboard },
            { label: "Configurar Sobre mí", to: "/admin/about", icon: Camera },
            { label: "Presentación y SEO", to: "/admin/settings", icon: Settings2 },
            { label: "Contacto y redes", to: "/admin/social-media", icon: Settings2 },
        ],
    },
    { label: "Acceso", items: [{ label: "Usuarios", to: "/admin/users", icon: Users }] },
];

export default function StaffLayout() {
    const { logout } = useAuth();
    const [expanded, setExpanded] = useState(false);
    useEffect(() => {
        const tag = document.createElement("meta");
        tag.name = "robots";
        tag.content = "noindex,nofollow";
        document.head.append(tag);
        return () => tag.remove();
    }, []);
    return (
        <div
            className="staff-shell"
            onKeyDown={(event) => {
                if (event.key === "Escape") setExpanded(false);
            }}
        >
            <header className="staff-header">
                <Link to="/admin" className="staff-brand">
                    <Camera size={19} aria-hidden="true" /> Administración
                </Link>
                <div className="staff-header__actions">
                    <Link to="/" title="Ver web pública" aria-label="Ver web pública">
                        <ArrowUpRight size={17} />
                        <span>Ver web</span>
                    </Link>
                    <button
                        onClick={() => void logout()}
                        aria-label="Cerrar sesión"
                        title="Cerrar sesión"
                    >
                        <LogOut size={17} />
                        <span>Cerrar sesión</span>
                    </button>
                    <button
                        className="staff-menu"
                        aria-label={expanded ? "Cerrar navegación" : "Abrir navegación"}
                        aria-expanded={expanded}
                        aria-controls="staff-navigation"
                        onClick={() => setExpanded((open) => !open)}
                    >
                        {expanded ? <X size={20} /> : <Menu size={20} />}
                    </button>
                </div>
            </header>
            <aside className="staff-sidebar" data-expanded={expanded}>
                <nav id="staff-navigation" aria-label="Navegación de administración">
                    <NavLink end to="/admin" onClick={() => setExpanded(false)}>
                        <LayoutDashboard size={17} aria-hidden="true" /> Resumen
                    </NavLink>
                    <NavLink to="/admin/statistics" onClick={() => setExpanded(false)}>
                        <BarChart3 size={17} aria-hidden="true" /> Estadísticas
                    </NavLink>
                    {groups.map((group) => (
                        <section key={group.label}>
                            <h2>{group.label}</h2>
                            {group.items.map(({ label, to, icon: Icon }) => (
                                <NavLink key={to} to={to} onClick={() => setExpanded(false)}>
                                    <Icon size={17} aria-hidden="true" />
                                    {label}
                                </NavLink>
                            ))}
                        </section>
                    ))}
                </nav>
            </aside>
            <div className="staff-workspace">
                <Outlet />
            </div>
        </div>
    );
}
