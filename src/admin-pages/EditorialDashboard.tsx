import FeaturedLayout from "./FeaturedLayout";
import { Link } from "react-router-dom";
import { Resource } from "../components/Resource";
import { getDashboard } from "../services/site/admin";
import "../pages/site/editorial.css";

const titles = { overview: "Resumen", collage: "Collage de la landing" };

export default function EditorialDashboard({
    section = "overview",
}: {
    section?: keyof typeof titles;
}) {
    return (
        <main className="jf-site">
            <div className="jf-content">
                <h1>{titles[section]}</h1>
                <Resource load={getDashboard}>
                    {({ events, categories, photos }) => (
                        <>
                            {section === "overview" && (
                                <>
                                    <div className="staff-metrics">
                                        <div>
                                            <strong>{events.length}</strong>Reportajes
                                        </div>
                                        <div>
                                            <strong>{photos.total}</strong>Fotografías
                                        </div>
                                        <div>
                                            <strong>{categories.length}</strong>Categorías
                                        </div>
                                        <div>
                                            <strong>
                                                {
                                                    events.filter((event) => event.is_published)
                                                        .length
                                                }
                                            </strong>
                                            Publicados
                                        </div>
                                    </div>
                                    <h2>Accesos rápidos</h2>
                                    <div className="staff-shortcuts">
                                        <Link to="/admin/events/create">Crear reportaje</Link>
                                        <Link to="/admin/events">Gestionar contenido</Link>
                                        <Link to="/admin/collage">Editar collage</Link>
                                    </div>
                                </>
                            )}
                            {section === "collage" && <FeaturedLayout events={events} />}
                        </>
                    )}
                </Resource>
            </div>
        </main>
    );
}
