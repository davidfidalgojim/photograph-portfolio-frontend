import { renderDescription } from "../../components/reportMarkdown";
import { trackTraffic } from "../../services/site/traffic";
import { useEffect } from "react";
import { useCallback, useLayoutEffect } from "react";
import { Camera, CalendarDays, Images, MapPin, Aperture } from "lucide-react";
import { useParams, useSearchParams, Link } from "react-router-dom";
import { Resource } from "../../components/Resource";
import PhotoGallery from "../../components/PhotoGallery";
import { getReport, reportPath } from "../../services/site/editorial";
import { Meta } from "./EditorialContent";
import "./editorial.css";

export function ReportPage() {
    const { id } = useParams();
    useLayoutEffect(() => {
        window.scrollTo({ top: 0, behavior: "instant" });
    }, [id]);
    return (
        <main className="jf-site">
            <Report standalone />
        </main>
    );
}

export function Report({
    preview = false,
    standalone = false,
}: {
    preview?: boolean;
    standalone?: boolean;
}) {
    const { id = "" } = useParams();
    const [search] = useSearchParams();
    const photoId = Number(search.get("foto")) || undefined;
    const load = useCallback(
        (signal: AbortSignal) => getReport(id, signal, preview),
        [id, preview],
    );

    return (
        <Resource key={id} load={load} fullPage={standalone}>
            {(event) => {
                const photos = event.images || [];
                const date = event.event_date.slice(0, 10);
                const cameras = event.equipment?.filter((item) => item.type === "camera") ?? [];
                const lenses =
                    event.equipment?.filter(
                        (item) => item.type === "objective" || item.type === "lens",
                    ) ?? [];
                const other =
                    event.equipment?.filter(
                        (item) => !cameras.includes(item) && !lenses.includes(item),
                    ) ?? [];
                const topic = event.categories.find(
                    (category) => String(category.id) === search.get("tema"),
                );
                const returnPage = search.get("pagina");
                const back = topic
                    ? "/topic/" +
                      topic.id +
                      (returnPage && /^[1-9]\d*$/.test(returnPage) ? "?pagina=" + returnPage : "")
                    : "/#reportajes";
                const facts = [
                    {
                        label: "Fecha",
                        icon: CalendarDays,
                        value: new Date(date + "T12:00:00Z").toLocaleDateString("es-ES", {
                            dateStyle: "long",
                            timeZone: "UTC",
                        }),
                    },
                    { label: "Lugar", icon: MapPin, value: event.location },
                    {
                        label: "Galería",
                        icon: Images,
                        value:
                            photos.length +
                            " " +
                            (photos.length === 1 ? "fotografía" : "fotografías"),
                    },
                    {
                        label: cameras.length === 1 ? "Cámara" : "Cámaras",
                        icon: Camera,
                        value: cameras.map((item) => item.name).join(", "),
                    },
                    {
                        label: lenses.length === 1 ? "Objetivo" : "Objetivos",
                        icon: Aperture,
                        value: lenses.map((item) => item.name).join(", "),
                    },
                    {
                        label: "Otro equipo",
                        icon: Camera,
                        value: other.map((item) => item.name).join(", "),
                    },
                ];
                return (
                    <article className="jf-content jf-report">
                        {!preview && (
                            <script type="application/ld+json">
                                {JSON.stringify({
                                    "@context": "https://schema.org",
                                    "@type": "Article",
                                    headline: event.title_esp,
                                    datePublished: event.published_at || event.event_date,
                                    image: event.front_page?.secure_url,
                                    author: { "@type": "Person", name: "Javier Fidalgo" },
                                    url: location.origin + reportPath(event),
                                }).replace(/</g, "\\u003c")}
                            </script>
                        )}
                        <ReportVisit id={event.id} enabled={!preview} />
                        <Meta
                            canonicalPath={reportPath(event)}
                            image={event.front_page?.secure_url}
                            title={event.title_esp}
                            description={event.description_esp.slice(0, 160)}
                        />
                        {standalone && (
                            <Link className="jf-back" to={back}>
                                ← {topic ? "Volver a " + topic.name_esp : "Volver a reportajes"}
                            </Link>
                        )}
                        <header className="jf-report__heading">
                            <div>
                                <div className="jf-report__topics">
                                    {event.categories.map((category) => (
                                        <Link key={category.id} to={"/topic/" + category.id}>
                                            {category.name_esp}
                                        </Link>
                                    ))}
                                </div>
                                <h1>{event.title_esp}</h1>
                            </div>
                            <dl className="jf-report__facts">
                                {facts
                                    .filter((fact) => fact.value)
                                    .map(({ label, icon: Icon, value }) => (
                                        <div key={label}>
                                            <dt>
                                                <Icon size={16} aria-hidden="true" />
                                                {label}
                                            </dt>
                                            <dd>{value}</dd>
                                        </div>
                                    ))}
                            </dl>
                        </header>
                        <section className="jf-report__story">
                            <h2>Sobre el reportaje</h2>
                            {event.introduction && (
                                <div className="jf-intro">
                                    {renderDescription(event.introduction)}
                                </div>
                            )}
                            <div className="jf-body">
                                {renderDescription(event.description_esp)}
                            </div>
                        </section>
                        <section className="jf-report__gallery">
                            <h2>Fotografías del reportaje</h2>
                            {photos.length ? (
                                <PhotoGallery
                                    key={id + ":" + photoId}
                                    photos={photos}
                                    track={!preview}
                                    title={event.title_esp}
                                    initialPhotoId={photoId}
                                />
                            ) : (
                                <p>Este reportaje todavía no tiene fotografías.</p>
                            )}
                        </section>
                    </article>
                );
            }}
        </Resource>
    );
}

function ReportVisit({ id, enabled }: { id: number; enabled: boolean }) {
    useEffect(() => {
        if (!enabled) return;

        const timer = window.setTimeout(() => trackTraffic("report_open", id), 0);
        return () => window.clearTimeout(timer);
    }, [id, enabled]);
    return null;
}
