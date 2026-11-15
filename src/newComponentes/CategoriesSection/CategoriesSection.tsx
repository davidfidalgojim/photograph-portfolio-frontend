import { FiArrowRight } from "react-icons/fi";
import "./CategoriesSection.scss";

export interface CategoryCardItem {
    id: string;
    name: string;
    imageUrl: string;
    href: string;
}

interface CategoriesSectionProps {
    title?: string;
    viewAllHref?: string;
    categories: CategoryCardItem[];
}

export default function CategoriesSection({
                                              title = "CATEGORÍAS",
                                              viewAllHref = "/categorias",
                                              categories,
                                          }: CategoriesSectionProps) {
    if (!categories.length) {
        return null;
    }

    return (
        <section className="categories-section" aria-labelledby="categories-title">
            <div className="categories-section__container">
                <div className="categories-section__header">
                    <h2 id="categories-title" className="categories-section__title">
                        {title}
                    </h2>

                    <a
                        href={viewAllHref}
                        className="categories-section__view-all"
                    >
                        <span>Ver todas</span>
                        <FiArrowRight aria-hidden="true" />
                    </a>
                </div>

                <div className="categories-section__grid">
                    {categories.map((category) => (
                        <a
                            key={category.id}
                            href={category.href}
                            className="category-card"
                            aria-label={`Ir a la categoría ${category.name}`}
                        >
                            <div className="category-card__image-wrapper">
                                <img
                                    src={category.imageUrl}
                                    alt={category.name}
                                    className="category-card__image"
                                    loading="lazy"
                                    decoding="async"
                                />
                                <div className="category-card__overlay" />
                            </div>

                            <div className="category-card__content">
                                <h3 className="category-card__name">
                                    {category.name}
                                </h3>

                                <span className="category-card__arrow">
                  <FiArrowRight aria-hidden="true" />
                </span>
                            </div>
                        </a>
                    ))}
                </div>
            </div>
        </section>
    );
}