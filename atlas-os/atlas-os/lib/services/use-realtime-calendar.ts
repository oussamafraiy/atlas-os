"use client";

import { useCallback } from "react";
import { useRealtimeSubscription } from "./use-realtime";
import { useCalendarStore } from "@/domains/calendar/calendar.store";
import type { CalendarEvent } from "@/domains/calendar/calendar.types";

export function useRealtimeCalendar(enabled = true) {
  const addEvent = useCalendarStore((s) => s.addEvent);
  const updateEvent = useCalendarStore((s) => s.updateEvent);
  const removeEvent = useCalendarStore((s) => s.removeEvent);

  const onInsert = useCallback((event: CalendarEvent) => {
    addEvent(event);
  }, [addEvent]);

  const onUpdate = useCallback((event: CalendarEvent) => {
    updateEvent(event.id, event);
  }, [updateEvent]);

  const onDelete = useCallback(({ id }: { id: string }) => {
    removeEvent(id);
  }, [removeEvent]);

  return useRealtimeSubscription<CalendarEvent>({
    table: "calendar_events",
    onInsert,
    onUpdate,
    onDelete,
    enabled,
  });
}
