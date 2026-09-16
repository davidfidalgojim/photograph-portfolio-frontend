import {
    useMemo,
    useState,
} from "react";

import {
    ChevronLeft,
    ChevronRight,
} from "lucide-react";

import {
    useNavigate,
} from "react-router-dom";

import {
    useEventsByMonth,
} from "../hooks/events/useEventsByMonth.ts";

import "./portfolio-events-calendar.css";


const MONTH_NAMES = [
    "Enero",
    "Febrero",
    "Marzo",
    "Abril",
    "Mayo",
    "Junio",
    "Julio",
    "Agosto",
    "Septiembre",
    "Octubre",
    "Noviembre",
    "Diciembre",
];


const WEEK_DAYS = [
    "L",
    "M",
    "X",
    "J",
    "V",
    "S",
    "D",
];


function getCurrentYear(): number {
    return new Date().getFullYear();
}


function getMonthString(
    year: number,
    monthIndex: number,
): string {
    return `${year}-${String(
        monthIndex + 1,
    ).padStart(
        2,
        "0",
    )}`;
}


function getDaysInMonth(
    year: number,
    monthIndex: number,
): number {
    return new Date(
        year,
        monthIndex + 1,
        0,
    ).getDate();
}


function getFirstDayOfMonth(
    year: number,
    monthIndex: number,
): number {
    const day =
        new Date(
            year,
            monthIndex,
            1,
        ).getDay();

    /*
     * JS:
     * Domingo = 0
     * Lunes   = 1
     *
     * Nosotros queremos:
     * Lunes   = 0
     * Domingo = 6
     */
    return (
        day +
        6
    ) % 7;
}


interface MonthCalendarProps {
    year: number;
    monthIndex: number;
}


function MonthCalendar({
                           year,
                           monthIndex,
                       }: MonthCalendarProps) {
    const navigate =
        useNavigate();


    const month =
        getMonthString(
            year,
            monthIndex,
        );


    const {
        events,
        loading,
        error,
    } =
        useEventsByMonth(
            month,
        );


    const daysInMonth =
        getDaysInMonth(
            year,
            monthIndex,
        );


    const firstDay =
        getFirstDayOfMonth(
            year,
            monthIndex,
        );


    const eventsByDay =
        useMemo(
            () => {
                const map =
                    new Map<
                        number,
                        typeof events
                    >();


                events.forEach(
                    (
                        event,
                    ) => {
                        const eventDate =
                            event.event_date.substring(
                                0,
                                10,
                            );


                        const [
                            eventYear,
                            eventMonth,
                            eventDay,
                        ] =
                            eventDate
                                .split(
                                    "-",
                                )
                                .map(
                                    Number,
                                );


                        if (
                            eventYear !==
                            year ||
                            eventMonth !==
                            monthIndex +
                            1
                        ) {
                            return;
                        }


                        const existing =
                            map.get(
                                eventDay,
                            ) ??
                            [];


                        map.set(
                            eventDay,
                            [
                                ...existing,
                                event,
                            ],
                        );
                    },
                );


                return map;
            },
            [
                events,
                monthIndex,
                year,
            ],
        );


    const today =
        new Date();


    const isCurrentMonth =
        today.getFullYear() ===
        year &&
        today.getMonth() ===
        monthIndex;


    const calendarCells =
        useMemo(
            () => {
                const cells:
                    (
                        | number
                        | null
                        )[] =
                    [];


                for (
                    let i = 0;
                    i < firstDay;
                    i += 1
                ) {
                    cells.push(
                        null,
                    );
                }


                for (
                    let day = 1;
                    day <=
                    daysInMonth;
                    day += 1
                ) {
                    cells.push(
                        day,
                    );
                }


                while (
                    cells.length %
                    7 !==
                    0
                    ) {
                    cells.push(
                        null,
                    );
                }


                return cells;
            },
            [
                daysInMonth,
                firstDay,
            ],
        );


    return (
        <article className="portfolio-year-calendar__month">

            <header className="portfolio-year-calendar__month-header">

                <h3>
                    {
                        MONTH_NAMES[
                            monthIndex
                            ]
                    }
                </h3>

            </header>


            <div className="portfolio-year-calendar__weekdays">

                {WEEK_DAYS.map(
                    (
                        weekDay,
                    ) => (
                        <span
                            key={
                                weekDay
                            }
                        >
                            {
                                weekDay
                            }
                        </span>
                    ),
                )}

            </div>


            {loading && (
                <div className="portfolio-year-calendar__state">
                    Cargando…
                </div>
            )}


            {Boolean(
                error && (
                    <div
                        className="portfolio-year-calendar__state portfolio-year-calendar__state--error"
                        role="alert"
                    >
                        Error
                    </div>
                )
            )}


            {!loading &&
                !error && (
                    <div className="portfolio-year-calendar__days">

                        {calendarCells.map(
                            (
                                day,
                                index,
                            ) => {

                                if (
                                    day ===
                                    null
                                ) {
                                    return (
                                        <span
                                            key={
                                                `empty-${index}`
                                            }
                                            className="portfolio-year-calendar__day portfolio-year-calendar__day--empty"
                                            aria-hidden="true"
                                        />
                                    );
                                }


                                const dayEvents =
                                    eventsByDay.get(
                                        day,
                                    ) ??
                                    [];


                                const hasEvents =
                                    dayEvents.length >
                                    0;


                                const isToday =
                                    isCurrentMonth &&
                                    today.getDate() ===
                                    day;


                                const firstEvent =
                                    dayEvents[
                                        0
                                        ];


                                return (
                                    <button
                                        key={
                                            day
                                        }
                                        type="button"
                                        className={[
                                            "portfolio-year-calendar__day",

                                            hasEvents
                                                ? "portfolio-year-calendar__day--event"
                                                : "",

                                            isToday
                                                ? "portfolio-year-calendar__day--today"
                                                : "",
                                        ]
                                            .filter(
                                                Boolean,
                                            )
                                            .join(
                                                " ",
                                            )}
                                        disabled={
                                            !hasEvents
                                        }
                                        title={
                                            hasEvents
                                                ? dayEvents
                                                    .map(
                                                        (
                                                            event,
                                                        ) =>
                                                            event.title_esp,
                                                    )
                                                    .join(
                                                        "\n",
                                                    )
                                                : undefined
                                        }
                                        onClick={() => {
                                            if (
                                                !firstEvent
                                            ) {
                                                return;
                                            }

                                            navigate(
                                                `/event/${firstEvent.id}`,
                                            );
                                        }}
                                    >

                                        <span>
                                            {
                                                day
                                            }
                                        </span>


                                        {hasEvents && (
                                            <span
                                                className="portfolio-year-calendar__event-dot"
                                                aria-hidden="true"
                                            />
                                        )}

                                    </button>
                                );
                            },
                        )}

                    </div>
                )}

        </article>
    );
}


export function PortfolioEventsCalendar() {
    const [
        year,
        setYear,
    ] =
        useState(
            getCurrentYear,
        );


    function showPreviousYear() {
        setYear(
            (
                currentYear,
            ) =>
                currentYear -
                1,
        );
    }


    function showNextYear() {
        setYear(
            (
                currentYear,
            ) =>
                currentYear +
                1,
        );
    }


    function showCurrentYear() {
        setYear(
            getCurrentYear(),
        );
    }


    return (
        <section className="portfolio-year-calendar">

            <header className="portfolio-year-calendar__header">

                <button
                    type="button"
                    className="portfolio-year-calendar__navigation-button"
                    aria-label="Año anterior"
                    onClick={
                        showPreviousYear
                    }
                >
                    <ChevronLeft
                        size={
                            20
                        }
                        aria-hidden="true"
                    />
                </button>


                <button
                    type="button"
                    className="portfolio-year-calendar__year"
                    onClick={
                        showCurrentYear
                    }
                    title="Volver al año actual"
                >
                    {
                        year
                    }
                </button>


                <button
                    type="button"
                    className="portfolio-year-calendar__navigation-button"
                    aria-label="Año siguiente"
                    onClick={
                        showNextYear
                    }
                >
                    <ChevronRight
                        size={
                            20
                        }
                        aria-hidden="true"
                    />
                </button>

            </header>


            <div className="portfolio-year-calendar__grid">

                {MONTH_NAMES.map(
                    (
                        monthName,
                        monthIndex,
                    ) => (
                        <MonthCalendar
                            key={
                                `${year}-${monthName}`
                            }
                            year={
                                year
                            }
                            monthIndex={
                                monthIndex
                            }
                        />
                    ),
                )}

            </div>

        </section>
    );
}