import { H1, H2, H3 } from "../../components/Heading/Heading";
import { Card } from "../../components/Card/Card";
import {
    EventCalendar,
    type CalendarEvent,
} from "../../components/EventCalendar/EventCalendar";

import {
    LanguageSelector,
} from "../../components/LanguageSelector/LanguageSelector";

import {
    ThemeToggle,
} from "../../components/ThemeToggle/ThemeToggle";

import "./landing-view.css";

interface FeaturedPhoto {
    title: string;
    category: string;
    image: string;
}

const featuredPhotos: FeaturedPhoto[] = [
    {
        title: "Mountain Silence",
        category: "Landscape",
        image:
            "https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=1200&q=80",
    },
    {
        title: "Forest Road",
        category: "Nature",
        image:
            "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=1200&q=80",
    },
    {
        title: "Ocean Light",
        category: "Travel",
        image:
            "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=1200&q=80",
    },
];

const photographyEvents: CalendarEvent[] = [
    {
        id: "mountain-session",
        date: "2026-07-08",
        title: "Mountain Landscape Session",
        description:
            "Outdoor landscape photography session focused on natural light and mountain scenery.",
    },
    {
        id: "forest-workshop",
        date: "2026-07-14",
        title: "Forest Photography Workshop",
        description:
            "Creative workshop about composition, atmosphere and storytelling in forest environments.",
    },
    {
        id: "coastal-shoot",
        date: "2026-07-21",
        title: "Coastal Sunset Shoot",
        description:
            "Golden hour session by the ocean, focused on cinematic landscape photography.",
    },
];

export function LandingView() {
    function handleCalendarDayClick(
        _: string,
        events: CalendarEvent[],
    ) {
        const firstEvent = events[0];

        if (!firstEvent) {
            return;
        }

        document
            .getElementById(`event-${firstEvent.id}`)
            ?.scrollIntoView({
                behavior: "smooth",
                block: "center",
            });
    }

    return (
        <main className="portfolio-landing">
            <div
                className="portfolio-landing__preferences"
                role="group"
                aria-label="Language and appearance preferences"
            >
                <LanguageSelector />

                <ThemeToggle />
            </div>

            <section className="portfolio-landing__hero">
                <div className="portfolio-landing__hero-content">
                    <span className="portfolio-landing__eyebrow">
                        Photography Portfolio
                    </span>

                    <H1>
                        Capturing Stories Through Light
                    </H1>

                    <p className="portfolio-landing__description">
                        Professional photography focused on portraits,
                        editorial work and visual storytelling with a clean,
                        cinematic and timeless style.
                    </p>

                    <div className="portfolio-landing__actions">
                        <a
                            href="#work"
                            className={[
                                "portfolio-landing__button",
                                "portfolio-landing__button--primary",
                            ].join(" ")}
                        >
                            View Work
                        </a>

                        <a
                            href="#contact"
                            className={[
                                "portfolio-landing__button",
                                "portfolio-landing__button--secondary",
                            ].join(" ")}
                        >
                            Contact Me
                        </a>
                    </div>
                </div>

                <div className="portfolio-landing__hero-image-wrapper">
                    <img
                        className="portfolio-landing__hero-image"
                        src="https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=1600&q=80"
                        alt="Landscape photography portfolio hero"
                    />

                    <div className="portfolio-landing__hero-badge">
                        <span>Available</span>
                        <strong>Worldwide</strong>
                    </div>
                </div>
            </section>

            <section
                className={[
                    "portfolio-landing__section",
                    "portfolio-landing__calendar-section",
                ].join(" ")}
            >
                <div className="portfolio-landing__section-header">
                    <span className="portfolio-landing__eyebrow">
                        Calendar
                    </span>

                    <H2>
                        Upcoming Shoots
                    </H2>

                    <p>
                        Check the next available photography sessions,
                        workshops and outdoor shoots.
                    </p>
                </div>

                <div className="portfolio-landing__calendar-layout">
                    <EventCalendar
                        title="Photography Events"
                        month="2026-07"
                        events={photographyEvents}
                        onDayClick={handleCalendarDayClick}
                    />

                    <div className="portfolio-landing__event-list">
                        {photographyEvents.map((event) => (
                            <Card
                                key={event.id}
                                variant="outlined"
                                padding="md"
                                id={`event-${event.id}`}
                                className="portfolio-landing__event-card"
                            >
                                <span className="portfolio-landing__event-date">
                                    {event.date}
                                </span>

                                <H3>
                                    {event.title}
                                </H3>

                                {event.description && (
                                    <p>
                                        {event.description}
                                    </p>
                                )}
                            </Card>
                        ))}
                    </div>
                </div>
            </section>

            <section
                id="work"
                className="portfolio-landing__section"
            >
                <div className="portfolio-landing__section-header">
                    <span className="portfolio-landing__eyebrow">
                        Selected Work
                    </span>

                    <H2>
                        Featured Photography
                    </H2>

                    <p>
                        A curated selection of recent photography projects,
                        focused on atmosphere, emotion and visual identity.
                    </p>
                </div>

                <div className="portfolio-landing__gallery">
                    {featuredPhotos.map((photo) => (
                        <article
                            key={photo.title}
                            className="portfolio-landing__photo-card"
                        >
                            <img
                                src={photo.image}
                                alt={photo.title}
                                loading="lazy"
                            />

                            <div className="portfolio-landing__photo-content">
                                <span>
                                    {photo.category}
                                </span>

                                <H3>
                                    {photo.title}
                                </H3>
                            </div>
                        </article>
                    ))}
                </div>
            </section>

            <section className="portfolio-landing__section">
                <div className="portfolio-landing__services">
                    <Card
                        variant="outlined"
                        padding="lg"
                    >
                        <div className="portfolio-landing__service">
                            <H3>
                                Portrait Sessions
                            </H3>

                            <p>
                                Personal, professional and creative
                                portraits with a refined visual direction.
                            </p>
                        </div>
                    </Card>

                    <Card
                        variant="outlined"
                        padding="lg"
                    >
                        <div className="portfolio-landing__service">
                            <H3>
                                Editorial Work
                            </H3>

                            <p>
                                Photography for magazines, campaigns,
                                artists and visual brands.
                            </p>
                        </div>
                    </Card>

                    <Card
                        variant="outlined"
                        padding="lg"
                    >
                        <div className="portfolio-landing__service">
                            <H3>
                                Brand Stories
                            </H3>

                            <p>
                                Visual storytelling for brands that need a
                                strong and consistent image.
                            </p>
                        </div>
                    </Card>
                </div>
            </section>

            <section
                id="contact"
                className="portfolio-landing__cta"
            >
                <span className="portfolio-landing__eyebrow">
                    Let&apos;s Work Together
                </span>

                <H2>
                    Have a Shoot in Mind?
                </H2>

                <p>
                    Tell me about your idea, location and goals. I&apos;ll
                    help you shape it into a strong visual story.
                </p>

                <a
                    href="mailto:hello@example.com"
                    className={[
                        "portfolio-landing__button",
                        "portfolio-landing__button--primary",
                    ].join(" ")}
                >
                    hello@example.com
                </a>
            </section>
        </main>
    );
}