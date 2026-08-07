import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {
    useMemo,
} from "react";

import "./event-calendar.css";


export interface CalendarEvent {
    id: number | string;

    date: string;

    title: string;

    href?: string;

    description?: string;
}


interface EventCalendarProps {
    events: CalendarEvent[];

    month: string;

    title?: string;

    locale?: string;

    className?: string;

    loading?: boolean;

    onMonthChange: (
        month: string,
    ) => void;
}


interface CalendarDay {
    date: string;

    dayNumber: number;

    isCurrentMonth: boolean;
}


const WEEK_DAYS = [
    "Lun",
    "Mar",
    "Mié",
    "Jue",
    "Vie",
    "Sáb",
    "Dom",
];


function formatDateToISO(
    date: Date,
) {
    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1,
        ).padStart(
            2,
            "0",
        );

    const day =
        String(
            date.getDate(),
        ).padStart(
            2,
            "0",
        );


    return `${year}-${month}-${day}`;
}


function getTodayISO() {
    return formatDateToISO(
        new Date(),
    );
}


function getMonthData(
    month: string,
) {
    const [
        year,
        monthNumber,
    ] = month
        .split("-")
        .map(Number);


    return {
        year,

        monthIndex:
            monthNumber - 1,
    };
}


function buildCalendarDays(
    year: number,
    monthIndex: number,
): CalendarDay[] {
    const firstDayOfMonth =
        new Date(
            year,
            monthIndex,
            1,
        );


    const daysInMonth =
        new Date(
            year,
            monthIndex + 1,
            0,
        ).getDate();


    /*
     * JS:
     * domingo = 0
     *
     * Nosotros:
     * lunes = 0
     */
    const startOffset =
        (
            firstDayOfMonth.getDay() +
            6
        ) % 7;


    const totalCells =
        Math.ceil(
            (
                startOffset +
                daysInMonth
            ) / 7,
        ) * 7;


    const firstVisibleDate =
        new Date(
            year,
            monthIndex,
            1 - startOffset,
        );


    return Array.from(
        {
            length:
            totalCells,
        },

        (
            _,
            index,
        ) => {
            const date =
                new Date(
                    firstVisibleDate.getFullYear(),

                    firstVisibleDate.getMonth(),

                    firstVisibleDate.getDate() +
                    index,
                );


            return {
                date:
                    formatDateToISO(
                        date,
                    ),

                dayNumber:
                    date.getDate(),

                isCurrentMonth:
                    date.getMonth() ===
                    monthIndex,
            };
        },
    );
}


function getMonthLabel(
    year: number,
    monthIndex: number,
    locale: string,
) {
    const formatter =
        new Intl.DateTimeFormat(
            locale,
            {
                month:
                    "long",

                year:
                    "numeric",
            },
        );


    return formatter.format(
        new Date(
            year,
            monthIndex,
            1,
        ),
    );
}


function changeMonth(
    month: string,
    offset: number,
) {
    const {
        year,
        monthIndex,
    } = getMonthData(
        month,
    );


    const date =
        new Date(
            year,
            monthIndex + offset,
            1,
        );


    return `${date.getFullYear()}-${String(
        date.getMonth() + 1,
    ).padStart(
        2,
        "0",
    )}`;
}


export function EventCalendar({
                                  events,
                                  month,
                                  title =
                                  "Calendario de eventos",
                                  locale =
                                  "es-ES",
                                  className =
                                  "",
                                  loading =
                                  false,
                                  onMonthChange,
                              }: EventCalendarProps) {
    const today =
        getTodayISO();


    const {
        year,
        monthIndex,
    } = useMemo(
        () =>
            getMonthData(
                month,
            ),
        [
            month,
        ],
    );


    const calendarDays =
        useMemo(
            () =>
                buildCalendarDays(
                    year,
                    monthIndex,
                ),
            [
                year,
                monthIndex,
            ],
        );


    const eventsByDate =
        useMemo(() => {
            const map =
                new Map<
                    string,
                    CalendarEvent[]
                >();


            events.forEach(
                (event) => {
                    const date =
                        event.date.substring(
                            0,
                            10,
                        );

                    const currentEvents =
                        map.get(
                            date,
                        ) ?? [];


                    map.set(
                        date,
                        [
                            ...currentEvents,
                            event,
                        ],
                    );
                },
            );


            return map;
        }, [
            events,
        ]);


    const monthLabel =
        getMonthLabel(
            year,
            monthIndex,
            locale,
        );


    const handlePreviousMonth =
        () => {
            onMonthChange(
                changeMonth(
                    month,
                    -1,
                ),
            );
        };


    const handleNextMonth =
        () => {
            onMonthChange(
                changeMonth(
                    month,
                    1,
                ),
            );
        };


    return (
        <section
            className={`portfolio-event-calendar ${className}`.trim()}
            aria-label={title}
        >
            <header className="portfolio-event-calendar__header">

                <div>
                    <span className="portfolio-event-calendar__eyebrow">
                        Portfolio
                    </span>

                    <h2 className="portfolio-event-calendar__title">
                        {title}
                    </h2>
                </div>


                <div className="portfolio-event-calendar__monthNavigation">

                    <button
                        type="button"
                        className="portfolio-event-calendar__monthButton"
                        onClick={
                            handlePreviousMonth
                        }
                        aria-label="Mes anterior"
                        disabled={loading}
                    >
                        <ChevronLeft
                            size={19}
                            strokeWidth={2}
                        />
                    </button>


                    <p className="portfolio-event-calendar__month">
                        {monthLabel}
                    </p>


                    <button
                        type="button"
                        className="portfolio-event-calendar__monthButton"
                        onClick={
                            handleNextMonth
                        }
                        aria-label="Mes siguiente"
                        disabled={loading}
                    >
                        <ChevronRight
                            size={19}
                            strokeWidth={2}
                        />
                    </button>

                </div>
            </header>


            <div className="portfolio-event-calendar__grid">

                {WEEK_DAYS.map(
                    (day) => (
                        <div
                            key={day}
                            className="portfolio-event-calendar__week-day"
                        >
                            {day}
                        </div>
                    ),
                )}


                {calendarDays.map(
                    (day) => {
                        const dayEvents =
                            eventsByDate.get(
                                day.date,
                            ) ?? [];

                        const hasEvents =
                            dayEvents.length >
                            0;


                        return (
                            <div
                                key={
                                    day.date
                                }
                                className={[
                                    "portfolio-event-calendar__day",

                                    !day.isCurrentMonth &&
                                    "portfolio-event-calendar__day--muted",

                                    day.date ===
                                    today &&
                                    "portfolio-event-calendar__day--today",

                                    hasEvents &&
                                    "portfolio-event-calendar__day--has-events",
                                ]
                                    .filter(
                                        Boolean,
                                    )
                                    .join(
                                        " ",
                                    )}
                            >

                                <span className="portfolio-event-calendar__day-number">
                                    {
                                        day.dayNumber
                                    }
                                </span>


                                {hasEvents && (
                                    <div className="portfolio-event-calendar__events">

                                        {dayEvents
                                            .slice(
                                                0,
                                                2,
                                            )
                                            .map(
                                                (
                                                    event,
                                                ) => (
                                                    <a
                                                        key={
                                                            event.id
                                                        }
                                                        className="portfolio-event-calendar__event"
                                                        href={
                                                            event.href ??
                                                            `/event/${event.id}`
                                                        }
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        title={
                                                            event.title
                                                        }
                                                    >
                                                        {
                                                            event.title
                                                        }
                                                    </a>
                                                ),
                                            )}


                                        {dayEvents.length >
                                            2 && (
                                                <span className="portfolio-event-calendar__more">
                                                +
                                                    {dayEvents.length -
                                                        2}{" "}
                                                    más
                                            </span>
                                            )}

                                    </div>
                                )}

                            </div>
                        );
                    },
                )}

            </div>
        </section>
    );
}