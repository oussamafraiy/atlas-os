import type { CalendarEvent, EventSummary, CalendarFilters, CalendarStats } from "./calendar.types";

export function toEventSummary(event: CalendarEvent): EventSummary {
  return {
    id: event.id,
    title: event.title,
    startTime: event.startTime,
    endTime: event.endTime,
    allDay: event.allDay,
    color: event.color,
    category: event.category,
  };
}

export function filterEvents(events: CalendarEvent[], filters: CalendarFilters): CalendarEvent[] {
  let result = events;
  if (filters.dateFrom) {
    result = result.filter((e) => e.startTime >= filters.dateFrom!);
  }
  if (filters.dateTo) {
    result = result.filter((e) => e.startTime <= filters.dateTo!);
  }
  if (filters.category && filters.category.length > 0) {
    result = result.filter((e) => e.category && filters.category!.includes(e.category));
  }
  if (filters.tags && filters.tags.length > 0) {
    result = result.filter((e) => e.tags.some((t) => filters.tags!.includes(t)));
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter((e) => e.title.toLowerCase().includes(q));
  }
  return result;
}

export function sortEventsByStart(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export function getEventsForDay(events: CalendarEvent[], dateStr: string): CalendarEvent[] {
  return events.filter((e) => e.startTime.startsWith(dateStr));
}

export function getEventsInRange(events: CalendarEvent[], from: string, to: string): CalendarEvent[] {
  return events.filter((e) => e.startTime >= from && e.startTime <= to);
}

export function getCalendarStats(events: CalendarEvent[]): CalendarStats {
  const today = new Date().toISOString().split("T")[0];
  const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
  return {
    total: events.length,
    today: events.filter((e) => e.startTime.startsWith(today)).length,
    upcoming: events.filter((e) => e.startTime >= tomorrow).length,
  };
}
