import type { CalendarEvent, FocusBlock, AvailabilitySlot, EventSummary, FocusBlockSummary, AvailabilitySummary } from "./time.types";
import type { CalendarFilters, FocusBlockFilters, AvailabilityFilters } from "./time.types";
import { DayOfWeek } from "./time.types";

/* ---- Calendar ---- */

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

export function getEventsForDay(events: CalendarEvent[], dateStr: string): CalendarEvent[] {
  return events.filter((e) => e.startTime.startsWith(dateStr));
}

export function getEventsInRange(events: CalendarEvent[], from: string, to: string): CalendarEvent[] {
  return events.filter((e) => e.startTime >= from && e.startTime <= to);
}

export function sortEventsByStart(events: CalendarEvent[]): CalendarEvent[] {
  return [...events].sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export interface CalendarStats {
  total: number;
  today: number;
  upcoming: number;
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

/* ---- Focus Blocks ---- */

export function toFocusBlockSummary(block: FocusBlock): FocusBlockSummary {
  const start = block.startTime;
  const end = block.endTime;
  const [sh, sm] = start.split(":").map(Number);
  const [eh, em] = end.split(":").map(Number);
  const durationMinutes = (eh * 60 + em) - (sh * 60 + sm);
  return {
    id: block.id,
    title: block.title,
    date: block.date,
    startTime: block.startTime,
    endTime: block.endTime,
    durationMinutes: Math.max(0, durationMinutes),
    isCompleted: block.isCompleted,
    tags: block.tags,
    color: block.color,
  };
}

export function filterFocusBlocks(blocks: FocusBlock[], filters: FocusBlockFilters): FocusBlock[] {
  let result = blocks;
  if (filters.dateFrom) {
    result = result.filter((b) => b.date >= filters.dateFrom!);
  }
  if (filters.dateTo) {
    result = result.filter((b) => b.date <= filters.dateTo!);
  }
  if (filters.isCompleted !== undefined) {
    result = result.filter((b) => b.isCompleted === filters.isCompleted);
  }
  if (filters.search) {
    const q = filters.search.toLowerCase();
    result = result.filter((b) => b.title.toLowerCase().includes(q) || b.tags.some((t) => t.toLowerCase().includes(q)));
  }
  return result;
}

export function sortByDateDesc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => b.date.localeCompare(a.date));
}

export function sortByDateAsc<T extends { date: string }>(items: T[]): T[] {
  return [...items].sort((a, b) => a.date.localeCompare(b.date));
}

export function sortByStartTime(blocks: FocusBlock[]): FocusBlock[] {
  return [...blocks].sort((a, b) => a.startTime.localeCompare(b.startTime));
}

export interface FocusBlockStats {
  total: number;
  completed: number;
  pending: number;
  totalMinutes: number;
  todayMinutes: number;
}

export function getFocusBlockStats(blocks: FocusBlock[]): FocusBlockStats {
  const today = new Date().toISOString().split("T")[0];
  let totalMinutes = 0;
  let todayMinutes = 0;
  for (const b of blocks) {
    const s = b.startTime.split(":").map(Number);
    const e = b.endTime.split(":").map(Number);
    const mins = Math.max(0, (e[0] * 60 + e[1]) - (s[0] * 60 + s[1]));
    totalMinutes += mins;
    if (b.date === today) todayMinutes += mins;
  }
  return {
    total: blocks.length,
    completed: blocks.filter((b) => b.isCompleted).length,
    pending: blocks.filter((b) => !b.isCompleted).length,
    totalMinutes,
    todayMinutes,
  };
}

/* ---- Availability ---- */

export function toAvailabilitySummary(slot: AvailabilitySlot): AvailabilitySummary {
  return {
    id: slot.id,
    dayOfWeek: slot.dayOfWeek,
    startTime: slot.startTime,
    endTime: slot.endTime,
    isAvailable: slot.isAvailable,
    label: slot.label,
    type: slot.type,
  };
}

export function filterAvailabilitySlots(slots: AvailabilitySlot[], filters: AvailabilityFilters): AvailabilitySlot[] {
  let result = slots;
  if (filters.dayOfWeek && filters.dayOfWeek.length > 0) {
    result = result.filter((s) => filters.dayOfWeek!.includes(s.dayOfWeek));
  }
  if (filters.type && filters.type.length > 0) {
    result = result.filter((s) => filters.type!.includes(s.type));
  }
  return result;
}

const DAY_ORDER: Record<DayOfWeek, number> = {
  [DayOfWeek.Monday]: 0,
  [DayOfWeek.Tuesday]: 1,
  [DayOfWeek.Wednesday]: 2,
  [DayOfWeek.Thursday]: 3,
  [DayOfWeek.Friday]: 4,
  [DayOfWeek.Saturday]: 5,
  [DayOfWeek.Sunday]: 6,
};

export function sortByDayOfWeek(slots: AvailabilitySlot[]): AvailabilitySlot[] {
  return [...slots].sort((a, b) => DAY_ORDER[a.dayOfWeek] - DAY_ORDER[b.dayOfWeek] || a.startTime.localeCompare(b.startTime));
}

export function getSlotsForDay(slots: AvailabilitySlot[], day: DayOfWeek): AvailabilitySlot[] {
  return slots.filter((s) => s.dayOfWeek === day && s.isAvailable);
}

export interface AvailabilityStats {
  total: number;
  available: number;
  unavailable: number;
  focusSlots: number;
  meetingSlots: number;
  breakSlots: number;
  personalSlots: number;
  weeklyFocusMinutes: number;
}

export function getAvailabilityStats(slots: AvailabilitySlot[]): AvailabilityStats {
  let focusSlots = 0;
  let meetingSlots = 0;
  let breakSlots = 0;
  let personalSlots = 0;
  let weeklyFocusMinutes = 0;
  for (const s of slots.filter((s) => s.isAvailable)) {
    const [sh, sm] = s.startTime.split(":").map(Number);
    const [eh, em] = s.endTime.split(":").map(Number);
    const mins = Math.max(0, (eh * 60 + em) - (sh * 60 + sm));
    if (s.type === "focus") { focusSlots++; weeklyFocusMinutes += mins; }
    if (s.type === "meeting") meetingSlots++;
    if (s.type === "break") breakSlots++;
    if (s.type === "personal") personalSlots++;
  }
  return {
    total: slots.length,
    available: slots.filter((s) => s.isAvailable).length,
    unavailable: slots.filter((s) => !s.isAvailable).length,
    focusSlots,
    meetingSlots,
    breakSlots,
    personalSlots,
    weeklyFocusMinutes,
  };
}
