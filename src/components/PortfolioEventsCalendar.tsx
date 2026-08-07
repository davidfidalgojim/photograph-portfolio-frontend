import {
    useMemo,
    useState,
} from "react";
import {useEventsByMonth} from "../hooks/events/useEventsByMonth.ts";
import {type CalendarEvent, EventCalendar} from "./EventCalendar/EventCalendar.tsx";


function getCurrentMonth() {
    const date =
        new Date();

    const year =
        date.getFullYear();

    const month =
        String(
            date.getMonth() + 1,
        ).padStart(
            2,
            "0",
        );


    return `${year}-${month}`;
}


export function PortfolioEventsCalendar() {
    const [
        month,
        setMonth,
    ] = useState(
        getCurrentMonth,
    );


    const {
        events,
        loading,
        error,
    } = useEventsByMonth(
        month,
    );


    const calendarEvents =
        useMemo<
            CalendarEvent[]
        >(
            () =>
                events.map(
                    (event) => ({
                        id:
                        event.id,

                        date:
                            event.event_date.substring(
                                0,
                                10,
                            ),

                        title:
                        event.title_esp,

                        description:
                        event.description_esp,

                        href:
                            `/event/${event.id}`,
                    }),
                ),
            [
                events,
            ],
        );


    if (error) {
        return (
            <div role="alert">
                No se han podido cargar
                los eventos.
            </div>
        );
    }


    return (
        <EventCalendar
            events={
                calendarEvents
            }
            month={
                month
            }
            loading={
                loading
            }
            title="Eventos"
            locale="es-ES"
            onMonthChange={
                setMonth
            }
        />
    );
}