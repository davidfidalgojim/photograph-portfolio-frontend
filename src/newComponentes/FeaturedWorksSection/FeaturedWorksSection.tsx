import {useId,type ReactNode} from "react";
import ReportLink from "../../newComponents/ReportLink";
import { FiArrowRight } from "react-icons/fi";
import "./FeaturedWorksSection.scss";

export type FeaturedWorkSlot =
    | "main"
    | "middleTop"
    | "middleBottomLeft"
    | "middleBottomRight"
    | "rightTop"
    | "rightBottom";

export interface FeaturedWorkItem {
    id: string;
    title: string;
    imageUrl: string;
    href: string;
    slot: FeaturedWorkSlot;
}

interface FeaturedWorksSectionProps {
    title?: string;
    viewAllHref?: string;
    items: FeaturedWorkItem[];
    renderSlot?: (slot: FeaturedWorkSlot, className: string, item?: FeaturedWorkItem) => ReactNode;
}

function FeaturedWorkCard({
                              item,
                              className,
                          }: {
    item?: FeaturedWorkItem;
    className?: string;
}) {
    if (!item) {
        return (
            <div className={`featuredWorks__card featuredWorks__card--empty ${className ?? ""}`} />
        );
    }

    return (
        <ReportLink reportId={item.id}
            to={item.href}
            className={`featuredWorks__card ${className ?? ""}`}
            aria-label={`Ir al trabajo destacado ${item.title}`}
        >
            <img
                src={item.imageUrl}
                alt={item.title}
                className="featuredWorks__image"
                loading="lazy"
                decoding="async"
            />

            <div className="featuredWorks__overlay" />

            <div className="featuredWorks__content">
                <span className="featuredWorks__cardTitle">{item.title}</span>
            </div>
        </ReportLink>
    );
}

export default function FeaturedWorksSection({
                                                 title = "TRABAJOS DESTACADOS",
                                                 viewAllHref,
                                                 items,
                                                 renderSlot,
                                             }: FeaturedWorksSectionProps) {
    const titleId = useId();
    function card(slot: FeaturedWorkSlot, size: string) {
        const item = items.find(work => work.slot === slot);
        const className = "featuredWorks__card--" + size;
        return renderSlot ? renderSlot(slot, className, item) : <FeaturedWorkCard item={item} className={className}/>;
    }

    return (
        <section
            className="featuredWorks"
            aria-labelledby={titleId}
        >
            <div className="featuredWorks__container">
                <div className="featuredWorks__header">
                    <h2
                        id={titleId}
                        className="featuredWorks__title"
                    >
                        {title}
                    </h2>

                    {viewAllHref && <a
                        href={viewAllHref}
                        className="featuredWorks__viewAll"
                    >
                        <span>Ver todos</span>
                        <FiArrowRight aria-hidden="true" />
                    </a>}
                </div>

                <div className="featuredWorks__layout">
                    {card("main", "main")}

                    <div className="featuredWorks__middle">
                        {card("middleTop", "medium")}

                        <div className="featuredWorks__middleBottom">
                            {card("middleBottomLeft", "small")}

                            {card("middleBottomRight", "small")}
                        </div>
                    </div>

                    <div className="featuredWorks__right">
                        {card("rightTop", "medium")}

                        {card("rightBottom", "medium")}
                    </div>
                </div>
            </div>
        </section>
    );
}