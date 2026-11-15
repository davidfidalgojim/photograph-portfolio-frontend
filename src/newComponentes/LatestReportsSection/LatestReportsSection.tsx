import { FiArrowRight } from "react-icons/fi";
import "./LatestReportsSection.scss";

export interface LatestReportItem {
    id: string;
    title: string;
    imageUrl: string;
    href: string;
    date: string;
    excerpt: string;
}

interface LatestReportsSectionProps {
    title?: string;
    viewAllHref?: string;
    items: LatestReportItem[];
}

export default function LatestReportsSection({
                                                 title = "ÚLTIMOS REPORTAJES",
                                                 viewAllHref = "/reportajes",
                                                 items,
                                             }: LatestReportsSectionProps) {
    if (!items.length) {
        return null;
    }

    return (
        <section
            className="latestReports"
            aria-labelledby="latest-reports-title"
        >
            <div className="latestReports__container">
                <div className="latestReports__header">
                    <h2
                        id="latest-reports-title"
                        className="latestReports__title"
                    >
                        {title}
                    </h2>

                    <a
                        href={viewAllHref}
                        className="latestReports__viewAll"
                    >
                        <span>Ver todos los reportajes</span>
                        <FiArrowRight aria-hidden="true" />
                    </a>
                </div>

                <div className="latestReports__grid">
                    {items.map((item) => (
                        <article
                            key={item.id}
                            className="latestReports__card"
                        >
                            <a
                                href={item.href}
                                className="latestReports__imageLink"
                                aria-label={`Ir al reportaje ${item.title}`}
                            >
                                <div className="latestReports__imageWrapper">
                                    <img
                                        src={item.imageUrl}
                                        alt={item.title}
                                        className="latestReports__image"
                                        loading="lazy"
                                        decoding="async"
                                    />

                                    <span className="latestReports__date">
                    {item.date}
                  </span>

                                    <div className="latestReports__imageOverlay" />
                                </div>
                            </a>

                            <div className="latestReports__content">
                                <h3 className="latestReports__cardTitle">
                                    <a href={item.href}>
                                        {item.title}
                                    </a>
                                </h3>

                                <p className="latestReports__excerpt">
                                    {item.excerpt}
                                </p>

                                <a
                                    href={item.href}
                                    className="latestReports__readMore"
                                >
                                    <span>Leer reportaje</span>
                                    <FiArrowRight aria-hidden="true" />
                                </a>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}