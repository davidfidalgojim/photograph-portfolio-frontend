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
        <a
            href={item.href}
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
        </a>
    );
}

export default function FeaturedWorksSection({
                                                 title = "TRABAJOS DESTACADOS",
                                                 viewAllHref = "/reportajes",
                                                 items,
                                             }: FeaturedWorksSectionProps) {
    const main = items.find((item) => item.slot === "main");
    const middleTop = items.find((item) => item.slot === "middleTop");
    const middleBottomLeft = items.find(
        (item) => item.slot === "middleBottomLeft"
    );
    const middleBottomRight = items.find(
        (item) => item.slot === "middleBottomRight"
    );
    const rightTop = items.find((item) => item.slot === "rightTop");
    const rightBottom = items.find((item) => item.slot === "rightBottom");

    return (
        <section
            className="featuredWorks"
            aria-labelledby="featured-works-title"
        >
            <div className="featuredWorks__container">
                <div className="featuredWorks__header">
                    <h2
                        id="featured-works-title"
                        className="featuredWorks__title"
                    >
                        {title}
                    </h2>

                    <a
                        href={viewAllHref}
                        className="featuredWorks__viewAll"
                    >
                        <span>Ver todos</span>
                        <FiArrowRight aria-hidden="true" />
                    </a>
                </div>

                <div className="featuredWorks__layout">
                    <FeaturedWorkCard
                        item={main}
                        className="featuredWorks__card--main"
                    />

                    <div className="featuredWorks__middle">
                        <FeaturedWorkCard
                            item={middleTop}
                            className="featuredWorks__card--medium"
                        />

                        <div className="featuredWorks__middleBottom">
                            <FeaturedWorkCard
                                item={middleBottomLeft}
                                className="featuredWorks__card--small"
                            />

                            <FeaturedWorkCard
                                item={middleBottomRight}
                                className="featuredWorks__card--small"
                            />
                        </div>
                    </div>

                    <div className="featuredWorks__right">
                        <FeaturedWorkCard
                            item={rightTop}
                            className="featuredWorks__card--medium"
                        />

                        <FeaturedWorkCard
                            item={rightBottom}
                            className="featuredWorks__card--medium"
                        />
                    </div>
                </div>
            </div>
        </section>
    );
}