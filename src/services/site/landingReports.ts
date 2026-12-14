import type { FeaturedWorkSlot } from "../../components/site/FeaturedWorksSection/FeaturedWorksSection";
import { imageUrl, reportPath } from "./editorial";
import { latestReportsDefaults, type EditorialSettings } from "./settings";
import type { IEvent } from "../events/IEvent.interfaces.ts";

export const featuredWorkSlots: FeaturedWorkSlot[] = [
    "main",
    "middleTop",
    "middleBottomLeft",
    "middleBottomRight",
    "rightTop",
    "rightBottom",
];

export function landingReportCards(events: IEvent[]) {
    return [...events]
        .sort((a, b) => b.event_date.localeCompare(a.event_date) || b.id - a.id)
        .flatMap((event) =>
            event.is_published && event.front_page
                ? [
                      {
                          id: String(event.id),
                          title: event.title_esp,
                          imageUrl: imageUrl(event.front_page.secure_url, 1000),
                          href: reportPath(event),
                          category: event.categories
                              .map((category) => category.name_esp)
                              .join(" / "),
                          date: event.event_date.slice(0, 10),
                          excerpt: event.introduction?.trim() || event.description_esp,
                          selected: event.is_selected,
                          order: event.featured_order,
                      },
                  ]
                : [],
        );
}

export function selectLandingReports(
    cards: ReturnType<typeof landingReportCards>,
    settings: EditorialSettings,
) {
    const chosen = new Set(settings.landingReportIds ?? []);
    const candidates =
        settings.landingReportMode === "manual"
            ? cards.filter((card) => chosen.has(Number(card.id)))
            : cards;
    const byId = new Map(candidates.map((card) => [Number(card.id), card]));
    const pinned = new Set(settings.pinnedReportIds ?? []);
    const ordered = Array.from(pinned, (id) => byId.get(id)).filter((card) => card !== undefined);
    return [...ordered, ...candidates.filter((card) => !pinned.has(Number(card.id)))].slice(
        0,
        settings.latestReportCount ?? latestReportsDefaults.count,
    );
}
