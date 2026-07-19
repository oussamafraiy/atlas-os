import { useMemo } from "react";
import { useCalendarStore } from "./calendar.store";
import { sortEventsByStart, toEventSummary, getEventsForDay, getCalendarStats } from "./calendar.selectors";
import type { EventSummary, CalendarEvent } from "./calendar.types";

export function useEventsList(): {
  events: EventSummary[];
  totalCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const raw = useCalendarStore((state) => state.events);
  const isLoading = useCalendarStore((state) => state.isLoading);
  const error = useCalendarStore((state) => state.error);

  return useMemo(() => {
    const list = Object.values(raw).filter((e) => e.deletedAt === null);
    const sorted = sortEventsByStart(list);
    return {
      events: sorted.map(toEventSummary),
      totalCount: list.length,
      isLoading,
      error,
    };
  }, [raw, isLoading, error]);
}

export function useEventsForDay(dateStr: string): {
  events: EventSummary[];
  isLoading: boolean;
} {
  const raw = useCalendarStore((state) => state.events);
  const isLoading = useCalendarStore((state) => state.isLoading);
  return useMemo(() => {
    const list = Object.values(raw).filter((e) => e.deletedAt === null);
    return {
      events: getEventsForDay(list, dateStr).map(toEventSummary),
      isLoading,
    };
  }, [raw, dateStr, isLoading]);
}

export function useEventDetail(id: string | null): {
  event: CalendarEvent | null;
  isLoading: boolean;
} {
  const event = useCalendarStore((state) => (id ? state.events[id] : null));
  const isLoading = useCalendarStore((state) => state.isLoading);
  return { event: event ?? null, isLoading };
}

export function useCalendarStats() {
  const raw = useCalendarStore((state) => state.events);
  return useMemo(() => getCalendarStats(Object.values(raw)), [raw]);
}
