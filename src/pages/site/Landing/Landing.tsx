import Header from "../../../components/site/Header/Header";
import CategoriesSection from "../../../components/site/CategoriesSection/CategoriesSection";
import FeaturedWorksSection from "../../../components/site/FeaturedWorksSection/FeaturedWorksSection";
import LatestReportsSection from "../../../components/site/LatestReportsSection/LatestReportsSection";
import { getCatalogue, imageUrl } from "../../../services/site/editorial";
import { Resource } from "../../../components/Resource";

import {
    featuredWorkSlots,
    landingReportCards,
    selectLandingReports,
} from "../../../services/site/landingReports";
import { latestReportsDefaults, type EditorialSettings } from "../../../services/site/settings";

export default function Landing({
    socials,
    activeHref,
    editorial = {},
}: {
    socials: Record<string, string>;
    activeHref: string;
    editorial?: EditorialSettings;
}) {
    const { featuredSlots, latestReportColumns } = editorial;
    return (
        <>
            <Header
                editorial={editorial}
                activeHref={activeHref}
                socials={socials}
                autoPlay={!window.matchMedia("(prefers-reduced-motion: reduce)").matches}
            />
            <Resource load={getCatalogue}>
                {({ events, categories }) => {
                    const cards = landingReportCards(events);
                    const featured = featuredSlots
                        ? featuredSlots.flatMap((id, index) => {
                              const card = cards.find((item) => item.id === String(id));
                              return card ? [{ ...card, slot: featuredWorkSlots[index] }] : [];
                          })
                        : cards
                              .filter((card) => card.selected)
                              .sort((a, b) => a.order - b.order)
                              .slice(0, 6)
                              .map((card, index) => ({ ...card, slot: featuredWorkSlots[index] }));
                    return (
                        <>
                            <CategoriesSection
                                categories={categories
                                    .filter((c) => c.isOnLanding && c.coverImageUrl)
                                    .map((c) => ({
                                        id: String(c.id),
                                        name: c.name_esp,
                                        imageUrl: imageUrl(c.coverImageUrl!, 600),
                                        href: "/topic/" + c.id,
                                    }))}
                            />
                            {featured.length > 0 && <FeaturedWorksSection items={featured} />}
                            <div id="reportajes">
                                <LatestReportsSection
                                    columns={latestReportColumns ?? latestReportsDefaults.columns}
                                    items={selectLandingReports(cards, editorial)}
                                />
                            </div>
                            {!cards.length && <p>Todavía no hay reportajes publicados.</p>}
                        </>
                    );
                }}
            </Resource>
        </>
    );
}
