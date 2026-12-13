import ReportLink from "../../newComponents/ReportLink";
import {renderInlineMarkdown} from "../../newComponents/reportMarkdown";
import type {CSSProperties} from "react";
import { FiArrowRight } from "react-icons/fi";
import "./LatestReportsSection.scss";

export interface LatestReportItem {
    id: string;
    title: string;
    imageUrl: string;
    href: string;
    date: string;
    category?:string;
    excerpt: string;
}

interface LatestReportsSectionProps {
    title?: string;
    viewAllHref?: string;
    items: LatestReportItem[];
    columns?:number;
}

export default function LatestReportsSection({
                                                 title = "ÚLTIMOS REPORTAJES",
                                                 viewAllHref,
                                                 items,
                                                 columns=5,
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

                    {viewAllHref && <a
                        href={viewAllHref}
                        className="latestReports__viewAll"
                    >
                        <span>Ver todos los reportajes</span>
                        <FiArrowRight aria-hidden="true" />
                    </a>}
                </div>

                <div className="latestReports__grid" style={{"--report-columns":columns} as CSSProperties}>
                    {items.map((item) => (
                        <article
                            key={item.id}
                            className="latestReports__card"
                        >
                            <ReportLink reportId={item.id}
                                to={item.href}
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
                    {item.date}{item.category && " · "+item.category}
                  </span>

                                    <div className="latestReports__imageOverlay" />
                                </div>
                            </ReportLink>

                            <div className="latestReports__content">
                                <h3 className="latestReports__cardTitle">
                                    <ReportLink reportId={item.id} to={item.href}>
                                        {item.title}
                                    </ReportLink>
                                </h3>

                                <p className="latestReports__excerpt">
                                    {renderInlineMarkdown(item.excerpt.replace(/\s*\r?\n\s*/g," "))}
                                </p>

                                <ReportLink reportId={item.id}
                                    to={item.href}
                                    className="latestReports__readMore"
                                >
                                    <span>Leer reportaje</span>
                                    <FiArrowRight aria-hidden="true" />
                                </ReportLink>
                            </div>
                        </article>
                    ))}
                </div>
            </div>
        </section>
    );
}