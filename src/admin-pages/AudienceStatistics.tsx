import { useState } from "react";
import { Globe2, Layers3, Users, MousePointer2 } from "lucide-react";
import type { TrafficAudience } from "../services/site/traffic";

const number = new Intl.NumberFormat("es-ES", { maximumFractionDigits: 2 });
const percent = new Intl.NumberFormat("es-ES", { style: "percent", maximumFractionDigits: 1 });
const region = new Intl.DisplayNames("es", { type: "region", fallback: "none" });
const language = new Intl.DisplayNames("es", { type: "language", fallback: "none" });
const date = new Intl.DateTimeFormat("es-ES", { day: "numeric", month: "short", timeZone: "UTC" });
const channels: Record<string, string> = {
    direct: "Directo o sin referente",
    organic: "Búsqueda orgánica",
    social: "Redes sociales",
    referral: "Otros sitios web",
    paid: "Publicidad",
    email: "Correo electrónico",
    campaign: "Otras campañas",
};
const absent = "Sin datos";
const countryName = (code: string) => /^[A-Z]{2}$/.test(code)
    ? (region.of(code) ?? code)
    : "País desconocido";
const sourceName = (source: string) => source || "Directo o sin referente";

function Ranking({
    title,
    rows,
    format = (label: string) => label || absent,
}: {
    title: string;
    rows: TrafficAudience["countries"];
    format?: (label: string) => string;
}) {
    const max = Math.max(1, ...rows.map((row) => Number(row.count)));
    return (
        <section className="staff-stats-panel audience-ranking">
            <h2>{title}</h2>
            {rows.length ? (
                <ol>
                    {rows.map((row) => (
                        <li key={row.label}>
                            <span>{format(row.label)}</span>
                            <strong>{number.format(Number(row.count))}</strong>
                            <meter
                                min={0}
                                max={max}
                                value={Number(row.count)}
                                aria-label={format(row.label)}
                            />
                        </li>
                    ))}
                </ol>
            ) : (
                <p>{absent} para el periodo.</p>
            )}
        </section>
    );
}

export default function AudienceStatistics({
    audience,
    start,
    days,
    reportTitle,
    categoryTitle,
}: {
    audience: TrafficAudience;
    start: string;
    days: number;
    reportTitle: (id: number) => string | undefined;
    categoryTitle: (id: number) => string | undefined;
}) {
    const [metric, setMetric] = useState<"sessions" | "views">("sessions");
    const [periodView, setPeriodView] = useState<"daily" | "hourly">("daily");
    function pageName(path: string) {
        if (path === "/") return "Inicio";
        if (path === "/clasica") return "Portada clásica";
        if (path === "/events") return "Archivo de reportajes";
        const id = Number(path.split("/").at(-1));
        return path.startsWith("/topic/")
            ? categoryTitle(id) || "Categoría #" + id
            : reportTitle(id) || "Reportaje #" + id;
    }

    const visits = Number(audience.sessions);
    const views = Number(audience.views);
    const active = Number(audience.activeSessions);
    const timeline = new Map(audience.daily.map((row) => [row.day, Number(row[metric])]));
    const hours = new Map(audience.hours.map((row) => [Number(row.hour), Number(row.count)]));
    const series =
        periodView === "hourly"
            ? Array.from({ length: 24 }, (_, hour) => ({
                  label: String(hour).padStart(2, "0") + ":00",
                  count: hours.get(hour) ?? 0,
              }))
            : Array.from({ length: days }, (_, index) => {
                  const day = new Date(Date.parse(start + "T00:00:00Z") + index * 86400000);
                  return {
                      label: date.format(day),
                      count: timeline.get(day.toISOString().slice(0, 10)) ?? 0,
                  };
              });
    const maximum = Math.max(1, ...series.map((row) => row.count));
    const cards = [
        {
            label: "Visitas",
            value: number.format(visits),
            detail: "Sesiones iniciadas",
            Icon: Globe2,
        },
        {
            label: "Navegadores únicos",
            value: number.format(Number(audience.visitors)),
            detail:
                number.format(Number(audience.returningVisitors)) +
                " ya habían visitado el sitio antes del periodo",
            Icon: Users,
        },
        {
            label: "Páginas vistas",
            value: number.format(views),
            detail: active
                ? number.format(views / active) + " páginas por visita activa"
                : "Sin visitas en este periodo",
            Icon: Layers3,
        },
        {
            label: "Visitas de una página",
            value: active ? percent.format(Number(audience.singlePage) / active) : "—",
            detail:
                number.format(Number(audience.singlePage)) +
                " visitas de una sola página en el periodo",
            Icon: MousePointer2,
        },
    ];
    return (
        <section aria-labelledby="stats-audience">
            <h2 id="stats-audience" className="audience-section-title">
                Audiencia y adquisición
            </h2>
            <div className="staff-stats-metrics audience-metrics">
                {cards.map(({ label, value, detail, Icon }) => (
                    <div key={label}>
                        <span>
                            <Icon size={18} aria-hidden="true" /> {label}
                        </span>
                        <strong>{value}</strong>
                        <small>{detail}</small>
                    </div>
                ))}
            </div>
            {views > 0 ? (
                <>
                    <section className="staff-stats-panel">
                        <div className="audience-chart-heading">
                            <h2>
                                {periodView === "hourly"
                                    ? "Páginas vistas por hora (UTC)"
                                    : "Actividad por día (UTC)"}
                            </h2>
                            <div className="staff-action-row">
                                <button
                                    type="button"
                                    aria-pressed={periodView === "daily" && metric === "sessions"}
                                    onClick={() => {
                                        setPeriodView("daily");
                                        setMetric("sessions");
                                    }}
                                >
                                    Visitas activas
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={periodView === "daily" && metric === "views"}
                                    onClick={() => {
                                        setPeriodView("daily");
                                        setMetric("views");
                                    }}
                                >
                                    Páginas vistas
                                </button>
                                <button
                                    type="button"
                                    aria-pressed={periodView === "hourly"}
                                    onClick={() => setPeriodView("hourly")}
                                >
                                    Por hora
                                </button>
                            </div>
                        </div>
                        <div
                            className="staff-chart-scroll"
                            tabIndex={0}
                            aria-label="Gráfica de audiencia desplazable"
                        >
                            <ol className="staff-chart">
                                {series.map((row) => (
                                    <li key={row.label}>
                                        <div className="staff-chart-track">
                                            <span
                                                style={{
                                                    height: (row.count / maximum) * 100 + "%",
                                                }}
                                            />
                                        </div>
                                        <small>{row.label}</small>
                                        <strong>{number.format(row.count)}</strong>
                                    </li>
                                ))}
                            </ol>
                        </div>
                    </section>
                    <div className="audience-rankings">
                        <Ranking
                            title="Países"
                            rows={audience.countries}
                            format={countryName}
                        />
                        <Ranking
                            title="Canales"
                            rows={audience.channels}
                            format={(key) => channels[key] ?? key}
                        />
                        <Ranking
                            title="Fuentes atribuidas"
                            rows={audience.sources}
                            format={sourceName}
                        />
                        {audience.referrers && (
                            <Ranking title="Sitios de procedencia" rows={audience.referrers}
                                format={(label) => label || "Sin referente de navegador"} />
                        )}
                        <Ranking
                            title="Páginas de entrada"
                            rows={audience.entries}
                            format={pageName}
                        />
                        <Ranking
                            title="Páginas más vistas"
                            rows={audience.pages}
                            format={pageName}
                        />
                        <Ranking title="Dispositivos" rows={audience.devices} />
                        <Ranking title="Navegadores" rows={audience.browsers} />
                        <Ranking title="Sistemas operativos" rows={audience.systems} />
                        <Ranking
                            title="Idiomas del navegador"
                            rows={audience.languages}
                            format={(code) => (code ? (language.of(code) ?? code) : "Sin idioma")}
                        />
                    </div>
                    {!!audience.origins?.length && (
                        <section className="staff-stats-panel">
                            <h2>Cómo llegan a la web</h2>
                            <div className="staff-stats-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th scope="col">País</th>
                                            <th scope="col">Canal</th>
                                            <th scope="col">Fuente</th>
                                            <th scope="col">Página de entrada</th>
                                            <th scope="col">Visitas</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {audience.origins.map(({ country, channel, source, path, count }) => (
                                            <tr key={JSON.stringify([country, channel, source, path])}>
                                                <th scope="row">{countryName(country)}</th>
                                                <td>{channels[channel] ?? channel}</td>
                                                <td>{sourceName(source)}</td>
                                                <td>{pageName(path)}</td>
                                                <td>{number.format(Number(count))}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </section>
                    )}
                    <section className="staff-stats-panel">
                        <h2>Campañas UTM</h2>
                        {audience.campaigns.length ? (
                            <div className="staff-stats-table">
                                <table>
                                    <thead>
                                        <tr>
                                            <th>Campaña</th>
                                            <th>Fuente</th>
                                            <th>Medio</th>
                                            <th>Visitas</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {audience.campaigns.map((row) => (
                                            <tr
                                                key={JSON.stringify([
                                                    row.campaign,
                                                    row.source,
                                                    row.medium,
                                                ])}
                                            >
                                                <th scope="row">{row.campaign}</th>
                                                <td>{row.source || "—"}</td>
                                                <td>{row.medium || "—"}</td>
                                                <td>{number.format(Number(row.count))}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <p>
                                Todavía no hay visitas con <code>utm_campaign</code> en este
                                periodo.
                            </p>
                        )}
                    </section>
                </>
            ) : (
                <p className="staff-stats-panel">
                    Todavía no hay páginas vistas en este periodo. Los datos de audiencia se recogen
                    desde la activación del seguimiento.
                </p>
            )}
            <p className="audience-notes">
                Una visita agrupa páginas de la misma pestaña con hasta 30 minutos entre páginas. El
                país se estima por IP. Si el navegador no envía el sitio de procedencia, los enlaces
                con parámetros UTM pueden identificar el origen.
            </p>
        </section>
    );
}
