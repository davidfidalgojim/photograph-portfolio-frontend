import ReportLink from "../../components/ReportLink";
import { useCallback, useLayoutEffect } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { Resource } from "../../components/Resource";
import { galleryCategories } from "../../services/site/gallery";
import { findReports, imageUrl, reportPath } from "../../services/site/editorial";
import { Meta, NoIndex } from "./EditorialContent";
import { topicGraph } from "./seo";
import "./editorial.css";
import "./topic.css";

const pageSize = 12;

export default function Topic() {
    const { id = "" } = useParams();
    const [params] = useSearchParams();
    const requested = Number(params.get("pagina"));
    const page = Number.isSafeInteger(requested) && requested > 0 ? requested : 1;
    const validId = /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id));
    const load = useCallback(
        async (signal: AbortSignal) => {
            const categories = await galleryCategories(signal);
            const category = categories.find((item) => String(item.id) === id);
            if (!category) return null;
            const reports = await findReports(
                new URLSearchParams({ category: id, page: String(page), order: "desc" }),
                signal,
            );
            return { category, categories, reports };
        },
        [id, page],
    );

    useLayoutEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [id, page]);

    return (
        <main className="jf-site jf-topic-page">
            <div className="jf-topic">
                <Link className="jf-back" to="/#categorias">
                    ← Volver a categorías
                </Link>
                {!validId ? (
                    <MissingCategory />
                ) : (
                    <Resource key={id + ":" + page} load={load}>
                        {(result) => {
                            if (!result) return <MissingCategory />;
                            const { category, categories, reports } = result;
                            const pages = Math.max(1, Math.ceil(reports.total / pageSize));
                            const path = "/topic/" + id + (page > 1 ? "?pagina=" + page : "");
                            const title = category.name_esp + (page > 1 ? " · Página " + page : "");
                            const description =
                                "Reportajes fotográficos de " + category.name_esp +
                                " por Javier Fidalgo." + (page > 1 ? " Página " + page + "." : "");
                            return (
                                <>
                                    <Meta
                                        title={title}
                                        description={description}
                                        canonicalPath={path}
                                        image={category.coverImageUrl || undefined}
                                        graph={topicGraph(category.name_esp, description, path, page)}
                                        noindex={reports.items.length === 0 || page > pages}
                                    />
                                    <header className="jf-topic__heading">
                                        <h1>{category.name_esp}</h1>
                                        <p>
                                            {reports.total}{" "}
                                            {reports.total === 1 ? "reportaje" : "reportajes"}
                                        </p>
                                    </header>
                                    <nav
                                        aria-label="Categorías de reportajes"
                                        className="jf-topic__navigation"
                                    >
                                        {categories.map((item) => (
                                            <Link
                                                key={item.id}
                                                to={"/topic/" + item.id}
                                                aria-current={
                                                    item.id === category.id ? "page" : undefined
                                                }
                                            >
                                                {item.name_esp}
                                            </Link>
                                        ))}
                                    </nav>
                                    {reports.items.length > 0 ? (
                                        <div
                                            className="jf-topic__grid"
                                            data-sparse={reports.items.length <= 2}
                                        >
                                            {reports.items.map((event) => (
                                                <ReportLink
                                                    reportId={event.id}
                                                    key={event.id}
                                                    className="jf-topic__card"
                                                    to={
                                                        reportPath(event) +
                                                        "?" +
                                                        new URLSearchParams({
                                                            tema: id,
                                                            pagina: String(page),
                                                        })
                                                    }
                                                >
                                                    <div className="jf-topic__media">
                                                        {event.front_page && (
                                                            <img
                                                                src={imageUrl(
                                                                    event.front_page.secure_url,
                                                                    900,
                                                                )}
                                                                alt=""
                                                                data-portrait={
                                                                    event.front_page.height >
                                                                    event.front_page.width
                                                                }
                                                                loading="lazy"
                                                                decoding="async"
                                                            />
                                                        )}
                                                    </div>
                                                    <div className="jf-topic__card-content">
                                                        <time
                                                            dateTime={event.event_date.slice(0, 10)}
                                                        >
                                                            {new Date(
                                                                event.event_date.slice(0, 10) +
                                                                    "T12:00:00Z",
                                                            ).toLocaleDateString("es-ES", {
                                                                dateStyle: "medium",
                                                                timeZone: "UTC",
                                                            })}
                                                        </time>
                                                        <h2>{event.title_esp}</h2>
                                                        <span
                                                            className="jf-topic__arrow"
                                                            aria-hidden="true"
                                                        >
                                                            ↗
                                                        </span>
                                                    </div>
                                                </ReportLink>
                                            ))}
                                        </div>
                                    ) : (
                                        <p>
                                            {reports.total
                                                ? "No hay reportajes en esta página."
                                                : "Todavía no hay reportajes publicados en esta categoría."}
                                        </p>
                                    )}
                                    {(pages > 1 || page > 1) && (
                                        <nav
                                            className="jf-tools jf-topic__pages"
                                            aria-label="Páginas de reportajes"
                                        >
                                            {page > 1 && (
                                                <Link to={"?pagina=" + Math.min(page - 1, pages)}>
                                                    ← Anterior
                                                </Link>
                                            )}
                                            <span>
                                                Página {page} de {pages}
                                            </span>
                                            {page < pages && (
                                                <Link to={"?pagina=" + (page + 1)}>
                                                    Siguiente →
                                                </Link>
                                            )}
                                        </nav>
                                    )}
                                </>
                            );
                        }}
                    </Resource>
                )}
            </div>
        </main>
    );
}

function MissingCategory() {
    return (
        <>
            <NoIndex />
            <h1>Categoría no encontrada</h1>
        </>
    );
}
