import { useMemo } from "react";
import { useTimeStore } from "./time.store";
import {
  filterEvents, toEventSummary, sortEventsByStart, getEventsForDay,
  filterFocusBlocks, toFocusBlockSummary, sortByDateDesc, sortByStartTime,
  filterAvailabilitySlots, toAvailabilitySummary, sortByDayOfWeek,
  getCalendarStats, getFocusBlockStats, getAvailabilityStats,
} from "./time.selectors";
import type { CalendarEvent, FocusBlock, EventSummary, FocusBlockSummary, AvailabilitySummary } from "./time.types";

/* ---- Calendar ---- */

export function useEventsList(): {
  events: EventSummary[];
  totalCount: number;
  isLoading: boolean;
} {
  const raw = useTimeStore((state) => state.events);
  const filters = useTimeStore((state) => state.calendarFilters);
  const isLoading = useTimeStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((e) => e.deletedAt === null);
    const filtered = filterEvents(list, filters);
    const sorted = sortEventsByStart(filtered);
    return {
      events: sorted.map(toEventSummary),
      totalCount: list.length,
      isLoading,
    };
  }, [raw, filters, isLoading]);
}

export function useEventsForDay(dateStr: string): {
  events: EventSummary[];
  isLoading: boolean;
} {
  const raw = useTimeStore((state) => state.events);
  const isLoading = useTimeStore((state) => state.isLoading);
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
  const event = useTimeStore((state) => (id ? state.events[id] : null));
  const isLoading = useTimeStore((state) => state.isLoading);
  return { event: event ?? null, isLoading };
}

export function useCalendarStats() {
  const raw = useTimeStore((state) => state.events);
  return useMemo(() => getCalendarStats(Object.values(raw)), [raw]);
}

/* ---- Focus Blocks ---- */

export function useFocusBlocksList(): {
  blocks: FocusBlockSummary[];
  totalCount: number;
  isLoading: boolean;
} {
  const raw = useTimeStore((state) => state.focusBlocks);
  const filters = useTimeStore((state) => state.focusBlockFilters);
  const isLoading = useTimeStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((b) => b.deletedAt === null);
    const filtered = filterFocusBlocks(list, filters);
    const sorted = sortByDateDesc(filtered);
    return {
      blocks: sorted.map(toFocusBlockSummary),
      totalCount: list.length,
      isLoading,
    };
  }, [raw, filters, isLoading]);
}

export function useFocusBlocksForDate(dateStr: string): {
  blocks: FocusBlockSummary[];
  isLoading: boolean;
} {
  const raw = useTimeStore((state) => state.focusBlocks);
  const isLoading = useTimeStore((state) => state.isLoading);
  return useMemo(() => {
    const list = Object.values(raw).filter((b) => b.deletedAt === null && b.date === dateStr);
    const sorted = sortByStartTime(list);
    return {
      blocks: sorted.map(toFocusBlockSummary),
      isLoading,
    };
  }, [raw, dateStr, isLoading]);
}

export function useFocusBlockDetail(id: string | null): {
  block: FocusBlock | null;
  isLoading: boolean;
} {
  const block = useTimeStore((state) => (id ? state.focusBlocks[id] : null));
  const isLoading = useTimeStore((state) => state.isLoading);
  return { block: block ?? null, isLoading };
}

export function useFocusBlockStats() {
  const raw = useTimeStore((state) => state.focusBlocks);
  return useMemo(() => getFocusBlockStats(Object.values(raw)), [raw]);
}

/* ---- Availability ---- */

export function useAvailabilitySlotsList(): {
  slots: AvailabilitySummary[];
  totalCount: number;
  isLoading: boolean;
} {
  const raw = useTimeStore((state) => state.availabilitySlots);
  const filters = useTimeStore((state) => state.availabilityFilters);
  const isLoading = useTimeStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((s) => s.deletedAt === null);
    const filtered = filterAvailabilitySlots(list, filters);
    const sorted = sortByDayOfWeek(filtered);
    return {
      slots: sorted.map(toAvailabilitySummary),
      totalCount: list.length,
      isLoading,
    };
  }, [raw, filters, isLoading]);
}

export function useAvailabilityStats() {
  const raw = useTimeStore((state) => state.availabilitySlots);
  return useMemo(() => getAvailabilityStats(Object.values(raw)), [raw]);
}

export function useAvailabilityForDay(day: import("./time.types").DayOfWeek): {
  slots: AvailabilitySummary[];
  isLoading: boolean;
} {
  const raw = useTimeStore((state) => state.availabilitySlots);
  const isLoading = useTimeStore((state) => state.isLoading);
  return useMemo(() => {
    const list = Object.values(raw).filter((s) => s.deletedAt === null && s.dayOfWeek === day);
    return {
      slots: sortByDayOfWeek(list).map(toAvailabilitySummary),
      isLoading,
    };
  }, [raw, day, isLoading]);
}
