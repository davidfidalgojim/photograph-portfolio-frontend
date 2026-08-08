import type {
    IPortfolioEvent,
} from "./IPortfolioEvent.interfaces.ts";
import {apiFetch} from "../api.ts";


export async function getPortfolioEventsRequest(
    categoryId?:
        number |
        null,
): Promise<IPortfolioEvent[]> {
    const query =
        categoryId
            ? `?categoryId=${categoryId}`
            : "";


    return await apiFetch<
        IPortfolioEvent[]
    >(
        `/events/gallery${query}`,
    );
}