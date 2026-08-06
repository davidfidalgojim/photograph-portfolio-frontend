import { useMemo } from "react";
import "./event-calendar.css";

export interface CalendarEvent {
    id: string;
    date: string; // YYYY-MM-DD
    title: string;
    href?: string;
    description?: string;
}

interface EventCalendarProps {
    events: CalendarEvent[];
    month?: string; // YYYY-MM, ejemplo: "2026-07"
    title?: string;
    locale?: string;
    className?: string;
    onDayClick?: (date: string, events: CalendarEvent[]) => void;
}

interface CalendarDay {
    date: string;
    dayNumber: number;
    isCurrentMonth: boolean;
}

const WEEK_DAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

function formatDateToISO(date: Date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function getTodayISO() {
    return formatDateToISO(new Date());
}

function getMonthData(month?: string) {
    if (month && /^\d{4}-\d{2}$/.test(month)) {
        const [year, monthNumber] = month.split("-").map(Number);

        return {
            year,
            monthIndex: monthNumber - 1,
        };
    }

    const today = new Date();

    return {
        year: today.getFullYear(),
        monthIndex: today.getMonth(),
    };
}

function buildCalendarDays(year: number, monthIndex: number): CalendarDay[] {
    const firstDayOfMonth = new Date(year, monthIndex, 1);
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

    const startOffset = (firstDayOfMonth.getDay() + 6) % 7;
    const totalCells = Math.ceil((startOffset + daysInMonth) / 7) * 7;

    const firstVisibleDate = new Date(year, monthIndex, 1 - startOffset);

    return Array.from({ length: totalCells }, (_, index) => {
        const date = new Date(
            firstVisibleDate.getFullYear(),
            firstVisibleDate.getMonth(),
            firstVisibleDate.getDate() + index,
        );

        return {
            date: formatDateToISO(date),
            dayNumber: date.getDate(),
            isCurrentMonth: date.getMonth() === monthIndex,
        };
    });
}

function getMonthLabel(year: number, monthIndex: number, locale: string) {
    const formatter = new Intl.DateTimeFormat(locale, {
        month: "long",
        year: "numeric",
    });

    return formatter.format(new Date(year, monthIndex, 1));
}

export function EventCalendar({
                                  events,
                                  month,
                                  title = "Event Calendar",
                                  locale = "es-ES",
                                  className = "",
                                  onDayClick,
                              }: EventCalendarProps) {
    const today = getTodayISO();

    const { year, monthIndex } = useMemo(() => getMonthData(month), [month]);

    const calendarDays = useMemo(
        () => buildCalendarDays(year, monthIndex),
        [year, monthIndex],
    );

    const eventsByDate = useMemo(() => {
        const map = new Map<string, CalendarEvent[]>();

        events.forEach((event) => {
            const currentEvents = map.get(event.date) ?? [];
            map.set(event.date, [...currentEvents, event]);
        });

        return map;
    }, [events]);

    const monthLabel = getMonthLabel(year, monthIndex, locale);

    function handleDayClick(date: string, dayEvents: CalendarEvent[]) {
        if (dayEvents.length === 0) {
            return;
        }

        if (onDayClick) {
            onDayClick(date, dayEvents);
            return;
        }

        const firstEventWithHref = dayEvents.find((event) => event.href);

        if (firstEventWithHref?.href) {
            window.location.assign(firstEventWithHref.href);
        }
    }

    return (
        <section
            className={`portfolio-event-calendar ${className}`.trim()}
            aria-label={title}
        >
            <header className="portfolio-event-calendar__header">
                <div>
                    <span className="portfolio-event-calendar__eyebrow">
                        Schedule
                    </span>

                    <h2 className="portfolio-event-calendar__title">
                        {title}
                    </h2>
                </div>

                <p className="portfolio-event-calendar__month">
                    {monthLabel}
                </p>
            </header>

            <div className="portfolio-event-calendar__grid">
                {WEEK_DAYS.map((day) => (
                    <div
                        key={day}
                        className="portfolio-event-calendar__week-day"
                    >
                        {day}
                    </div>
                ))}

                {calendarDays.map((day) => {
                    const dayEvents = eventsByDate.get(day.date) ?? [];
                    const hasEvents = dayEvents.length > 0;
                    const eventTitles = dayEvents
                        .map((event) => event.title)
                        .join(", ");

                    return (
                        <button
                            key={day.date}
                            type="button"
                            className={[
                                "portfolio-event-calendar__day",
                                !day.isCurrentMonth &&
                                "portfolio-event-calendar__day--muted",
                                day.date === today &&
                                "portfolio-event-calendar__day--today",
                                hasEvents &&
                                "portfolio-event-calendar__day--has-events",
                            ]
                                .filter(Boolean)
                                .join(" ")}
                            disabled={!hasEvents}
                            title={hasEvents ? eventTitles : undefined}
                            aria-label={
                                hasEvents
                                    ? `${day.date}. Eventos: ${eventTitles}`
                                    : day.date
                            }
                            onClick={() => handleDayClick(day.date, dayEvents)}
                        >
                            <span className="portfolio-event-calendar__day-number">
                                {day.dayNumber}
                            </span>

                            {hasEvents && (
                                <span
                                    className="portfolio-event-calendar__event-indicator"
                                    aria-hidden="true"
                                >
                                    {dayEvents.slice(0, 3).map((event) => (
                                        <span
                                            key={event.id}
                                            className="portfolio-event-calendar__dot"
                                        />
                                    ))}

                                    {dayEvents.length > 3 && (
                                        <span className="portfolio-event-calendar__more">
                                            +{dayEvents.length - 3}
                                        </span>
                                    )}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}