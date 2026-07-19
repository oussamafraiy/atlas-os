import { describe, it, expect } from "vitest";
import {
  toEventSummary,
  filterEvents,
  getEventsForDay,
  getEventsInRange,
  sortEventsByStart,
  getCalendarStats,
  toFocusBlockSummary,
  filterFocusBlocks,
  sortByDateDesc,
  sortByDateAsc,
  sortByStartTime,
  getFocusBlockStats,
  toAvailabilitySummary,
  filterAvailabilitySlots,
  sortByDayOfWeek,
  getSlotsForDay,
  getAvailabilityStats,
} from "@/domains/time/time.selectors";
import type { CalendarEvent, FocusBlock, AvailabilitySlot } from "@/domains/time/time.types";
import { DayOfWeek, AvailabilityType } from "@/domains/time/time.types";

function createMockCalendarEvent(overrides?: Partial<CalendarEvent>): CalendarEvent {
  return {
    id: "evt-01",
    userId: "user-1",
    title: "Team Standup",
    description: "Daily sync",
    startTime: "2026-07-18T09:00:00.000Z",
    endTime: "2026-07-18T09:30:00.000Z",
    allDay: false,
    color: "#4f46e5",
    category: "meeting",
    tags: ["team", "standup"],
    location: "Room A",
    url: null,
    createdAt: "2026-07-01T00:00:00.000Z",
    updatedAt: "2026-07-01T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

function createMockFocusBlock(overrides?: Partial<FocusBlock>): FocusBlock {
  return {
    id: "block-01",
    userId: "user-1",
    title: "Deep Work",
    description: null,
    date: "2026-07-18",
    startTime: "09:00",
    endTime: "11:00",
    isCompleted: true,
    isRecurring: false,
    recurringPattern: null,
    tags: ["coding"],
    color: "#22c55e",
    createdAt: "2026-07-01T00:00:00.000Z",
    updatedAt: "2026-07-18T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

function createMockAvailabilitySlot(overrides?: Partial<AvailabilitySlot>): AvailabilitySlot {
  return {
    id: "slot-01",
    userId: "user-1",
    dayOfWeek: DayOfWeek.Monday,
    startTime: "09:00",
    endTime: "10:00",
    isAvailable: true,
    label: "Deep work",
    type: AvailabilityType.Focus,
    createdAt: "2026-07-01T00:00:00.000Z",
    updatedAt: "2026-07-01T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

/* ---- Calendar ---- */

describe("toEventSummary", () => {
  it("maps all fields from CalendarEvent to EventSummary", () => {
    const event = createMockCalendarEvent();
    const summary = toEventSummary(event);
    expect(summary.id).toBe(event.id);
    expect(summary.title).toBe(event.title);
    expect(summary.startTime).toBe(event.startTime);
    expect(summary.endTime).toBe(event.endTime);
    expect(summary.allDay).toBe(event.allDay);
    expect(summary.color).toBe(event.color);
    expect(summary.category).toBe(event.category);
  });

  it("handles null color and category", () => {
    const event = createMockCalendarEvent({ color: null, category: null });
    const summary = toEventSummary(event);
    expect(summary.color).toBeNull();
    expect(summary.category).toBeNull();
  });
});

describe("filterEvents", () => {
  const events = [
    createMockCalendarEvent({ id: "e1", title: "Standup", startTime: "2026-07-18T09:00:00.000Z", category: "meeting", tags: ["team"] }),
    createMockCalendarEvent({ id: "e2", title: "Workshop", startTime: "2026-07-19T14:00:00.000Z", category: "workshop", tags: ["tech"] }),
    createMockCalendarEvent({ id: "e3", title: "Lunch", startTime: "2026-07-20T12:00:00.000Z", category: null, tags: [] }),
  ];

  it("returns all events when filters is empty", () => {
    expect(filterEvents(events, {})).toHaveLength(3);
  });

  it("filters by dateFrom", () => {
    const result = filterEvents(events, { dateFrom: "2026-07-19T00:00:00.000Z" });
    expect(result).toHaveLength(2);
  });

  it("filters by dateTo", () => {
    const result = filterEvents(events, { dateTo: "2026-07-18T23:59:59.999Z" });
    expect(result).toHaveLength(1);
  });

  it("filters by category", () => {
    const result = filterEvents(events, { category: ["meeting"] });
    expect(result).toHaveLength(1);
  });

  it("filters by tags", () => {
    const result = filterEvents(events, { tags: ["tech"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("filters by search", () => {
    const result = filterEvents(events, { search: "workshop" });
    expect(result).toHaveLength(1);
  });

  it("filters by search case-insensitively", () => {
    const result = filterEvents(events, { search: "STANDUP" });
    expect(result).toHaveLength(1);
  });
});

describe("getEventsForDay", () => {
  const events = [
    createMockCalendarEvent({ id: "e1", startTime: "2026-07-18T09:00:00.000Z" }),
    createMockCalendarEvent({ id: "e2", startTime: "2026-07-18T14:00:00.000Z" }),
    createMockCalendarEvent({ id: "e3", startTime: "2026-07-19T09:00:00.000Z" }),
  ];

  it("returns events for the given date", () => {
    expect(getEventsForDay(events, "2026-07-18")).toHaveLength(2);
  });

  it("returns empty when no events match", () => {
    expect(getEventsForDay(events, "2026-07-20")).toHaveLength(0);
  });
});

describe("getEventsInRange", () => {
  const events = [
    createMockCalendarEvent({ id: "e1", startTime: "2026-07-18T09:00:00.000Z" }),
    createMockCalendarEvent({ id: "e2", startTime: "2026-07-19T09:00:00.000Z" }),
    createMockCalendarEvent({ id: "e3", startTime: "2026-07-20T09:00:00.000Z" }),
  ];

  it("returns events within range inclusive", () => {
    expect(getEventsInRange(events, "2026-07-18T00:00:00.000Z", "2026-07-19T23:59:59.999Z")).toHaveLength(2);
  });

  it("returns empty when no events in range", () => {
    expect(getEventsInRange(events, "2026-08-01T00:00:00.000Z", "2026-08-31T00:00:00.000Z")).toHaveLength(0);
  });
});

describe("sortEventsByStart", () => {
  it("sorts events by startTime ascending", () => {
    const events = [
      createMockCalendarEvent({ id: "e1", startTime: "2026-07-20T09:00:00.000Z" }),
      createMockCalendarEvent({ id: "e2", startTime: "2026-07-18T09:00:00.000Z" }),
      createMockCalendarEvent({ id: "e3", startTime: "2026-07-19T09:00:00.000Z" }),
    ];
    const sorted = sortEventsByStart(events);
    expect(sorted[0].id).toBe("e2");
    expect(sorted[2].id).toBe("e1");
  });

  it("does not mutate original array", () => {
    const events = [
      createMockCalendarEvent({ id: "e1", startTime: "2026-07-20T09:00:00.000Z" }),
      createMockCalendarEvent({ id: "e2", startTime: "2026-07-18T09:00:00.000Z" }),
    ];
    const original = [...events];
    sortEventsByStart(events);
    expect(events).toEqual(original);
  });
});

describe("getCalendarStats", () => {
  it("counts total, today, and upcoming events", () => {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    const events = [
      createMockCalendarEvent({ id: "e1", startTime: `${today}T09:00:00.000Z` }),
      createMockCalendarEvent({ id: "e2", startTime: `${tomorrow}T09:00:00.000Z` }),
      createMockCalendarEvent({ id: "e3", startTime: "2025-01-01T00:00:00.000Z" }),
    ];
    const stats = getCalendarStats(events);
    expect(stats.total).toBe(3);
    expect(stats.today).toBe(1);
    expect(stats.upcoming).toBe(1);
  });

  it("returns zeros for empty array", () => {
    expect(getCalendarStats([])).toEqual({ total: 0, today: 0, upcoming: 0 });
  });
});

/* ---- Focus Blocks ---- */

describe("toFocusBlockSummary", () => {
  it("maps all fields from FocusBlock to FocusBlockSummary", () => {
    const block = createMockFocusBlock();
    const summary = toFocusBlockSummary(block);
    expect(summary.id).toBe(block.id);
    expect(summary.title).toBe(block.title);
    expect(summary.date).toBe(block.date);
    expect(summary.startTime).toBe(block.startTime);
    expect(summary.endTime).toBe(block.endTime);
    expect(summary.durationMinutes).toBe(120);
    expect(summary.isCompleted).toBe(block.isCompleted);
    expect(summary.tags).toEqual(block.tags);
    expect(summary.color).toBe(block.color);
  });

  it("calculates non-zero duration correctly", () => {
    const block = createMockFocusBlock({ startTime: "10:00", endTime: "10:30" });
    expect(toFocusBlockSummary(block).durationMinutes).toBe(30);
  });

  it("clamps duration to zero when end < start", () => {
    const block = createMockFocusBlock({ startTime: "11:00", endTime: "10:00" });
    expect(toFocusBlockSummary(block).durationMinutes).toBe(0);
  });

  it("handles zero-length block", () => {
    const block = createMockFocusBlock({ startTime: "09:00", endTime: "09:00" });
    expect(toFocusBlockSummary(block).durationMinutes).toBe(0);
  });
});

describe("filterFocusBlocks", () => {
  const blocks = [
    createMockFocusBlock({ id: "b1", date: "2026-07-18", title: "Deep Work", isCompleted: true, tags: ["coding"] }),
    createMockFocusBlock({ id: "b2", date: "2026-07-19", title: "Meeting Prep", isCompleted: false, tags: ["meeting"] }),
    createMockFocusBlock({ id: "b3", date: "2026-07-20", title: "Code Review", isCompleted: false, tags: ["code"] }),
  ];

  it("returns all blocks when filters is empty", () => {
    expect(filterFocusBlocks(blocks, {})).toHaveLength(3);
  });

  it("filters by dateFrom", () => {
    const result = filterFocusBlocks(blocks, { dateFrom: "2026-07-19" });
    expect(result).toHaveLength(2);
  });

  it("filters by dateTo", () => {
    const result = filterFocusBlocks(blocks, { dateTo: "2026-07-18" });
    expect(result).toHaveLength(1);
  });

  it("filters by date range", () => {
    const result = filterFocusBlocks(blocks, { dateFrom: "2026-07-18", dateTo: "2026-07-19" });
    expect(result).toHaveLength(2);
  });

  it("filters by isCompleted", () => {
    const result = filterFocusBlocks(blocks, { isCompleted: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("b1");
  });

  it("filters by isCompleted false", () => {
    const result = filterFocusBlocks(blocks, { isCompleted: false });
    expect(result).toHaveLength(2);
  });

  it("filters by search in title", () => {
    const result = filterFocusBlocks(blocks, { search: "Deep" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("b1");
  });

  it("filters by search in tags", () => {
    const result = filterFocusBlocks(blocks, { search: "meeting" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("b2");
  });

  it("combines date and isCompleted filters", () => {
    const result = filterFocusBlocks(blocks, { isCompleted: false, dateFrom: "2026-07-19" });
    expect(result).toHaveLength(2);
  });
});

describe("sortByDateDesc", () => {
  it("sorts by date descending", () => {
    const items = [{ date: "2026-07-20" }, { date: "2026-07-18" }, { date: "2026-07-19" }];
    const sorted = sortByDateDesc(items);
    expect(sorted[0].date).toBe("2026-07-20");
    expect(sorted[1].date).toBe("2026-07-19");
    expect(sorted[2].date).toBe("2026-07-18");
  });

  it("does not mutate original array", () => {
    const items = [{ date: "2026-07-20" }, { date: "2026-07-18" }];
    const original = [...items];
    sortByDateDesc(items);
    expect(items).toEqual(original);
  });
});

describe("sortByDateAsc", () => {
  it("sorts by date ascending", () => {
    const items = [{ date: "2026-07-20" }, { date: "2026-07-18" }, { date: "2026-07-19" }];
    const sorted = sortByDateAsc(items);
    expect(sorted[0].date).toBe("2026-07-18");
    expect(sorted[1].date).toBe("2026-07-19");
    expect(sorted[2].date).toBe("2026-07-20");
  });
});

describe("sortByStartTime", () => {
  it("sorts focus blocks by startTime ascending", () => {
    const blocks = [
      createMockFocusBlock({ id: "b1", startTime: "11:00" }),
      createMockFocusBlock({ id: "b2", startTime: "09:00" }),
      createMockFocusBlock({ id: "b3", startTime: "10:00" }),
    ];
    const sorted = sortByStartTime(blocks);
    expect(sorted[0].id).toBe("b2");
    expect(sorted[1].id).toBe("b3");
    expect(sorted[2].id).toBe("b1");
  });
});

describe("getFocusBlockStats", () => {
  it("computes stats from blocks", () => {
    const today = new Date().toISOString().split("T")[0];
    const blocks = [
      createMockFocusBlock({ id: "b1", date: today, startTime: "09:00", endTime: "11:00", isCompleted: true }),
      createMockFocusBlock({ id: "b2", date: today, startTime: "13:00", endTime: "14:00", isCompleted: false }),
      createMockFocusBlock({ id: "b3", date: "2026-07-17", startTime: "10:00", endTime: "12:00", isCompleted: true }),
    ];
    const stats = getFocusBlockStats(blocks);
    expect(stats.total).toBe(3);
    expect(stats.completed).toBe(2);
    expect(stats.pending).toBe(1);
    expect(stats.totalMinutes).toBe(300);
    expect(stats.todayMinutes).toBe(180);
  });

  it("returns zeros for empty array", () => {
    expect(getFocusBlockStats([])).toEqual({ total: 0, completed: 0, pending: 0, totalMinutes: 0, todayMinutes: 0 });
  });

  it("clamps negative duration to zero", () => {
    const blocks = [createMockFocusBlock({ startTime: "14:00", endTime: "13:00" })];
    const stats = getFocusBlockStats(blocks);
    expect(stats.totalMinutes).toBe(0);
  });
});

/* ---- Availability ---- */

describe("toAvailabilitySummary", () => {
  it("maps all fields from AvailabilitySlot to AvailabilitySummary", () => {
    const slot = createMockAvailabilitySlot();
    const summary = toAvailabilitySummary(slot);
    expect(summary.id).toBe(slot.id);
    expect(summary.dayOfWeek).toBe(slot.dayOfWeek);
    expect(summary.startTime).toBe(slot.startTime);
    expect(summary.endTime).toBe(slot.endTime);
    expect(summary.isAvailable).toBe(slot.isAvailable);
    expect(summary.label).toBe(slot.label);
    expect(summary.type).toBe(slot.type);
  });

  it("handles unavailable slot", () => {
    const slot = createMockAvailabilitySlot({ isAvailable: false });
    expect(toAvailabilitySummary(slot).isAvailable).toBe(false);
  });

  it("handles null label", () => {
    const slot = createMockAvailabilitySlot({ label: null });
    expect(toAvailabilitySummary(slot).label).toBeNull();
  });
});

describe("filterAvailabilitySlots", () => {
  const slots = [
    createMockAvailabilitySlot({ id: "s1", dayOfWeek: DayOfWeek.Monday, type: AvailabilityType.Focus }),
    createMockAvailabilitySlot({ id: "s2", dayOfWeek: DayOfWeek.Tuesday, type: AvailabilityType.Meeting }),
    createMockAvailabilitySlot({ id: "s3", dayOfWeek: DayOfWeek.Wednesday, type: AvailabilityType.Break }),
    createMockAvailabilitySlot({ id: "s4", dayOfWeek: DayOfWeek.Monday, type: AvailabilityType.Personal }),
  ];

  it("returns all slots when filters is empty", () => {
    expect(filterAvailabilitySlots(slots, {})).toHaveLength(4);
  });

  it("filters by dayOfWeek", () => {
    const result = filterAvailabilitySlots(slots, { dayOfWeek: [DayOfWeek.Monday] });
    expect(result).toHaveLength(2);
  });

  it("filters by type", () => {
    const result = filterAvailabilitySlots(slots, { type: [AvailabilityType.Focus] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("filters by multiple days", () => {
    const result = filterAvailabilitySlots(slots, { dayOfWeek: [DayOfWeek.Monday, DayOfWeek.Tuesday] });
    expect(result).toHaveLength(3);
  });

  it("combines dayOfWeek and type filters", () => {
    const result = filterAvailabilitySlots(slots, { dayOfWeek: [DayOfWeek.Monday], type: [AvailabilityType.Focus] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("returns empty when no slots match", () => {
    const result = filterAvailabilitySlots(slots, { dayOfWeek: [DayOfWeek.Sunday] });
    expect(result).toHaveLength(0);
  });
});

describe("sortByDayOfWeek", () => {
  it("sorts by day of week order then startTime", () => {
    const slots = [
      createMockAvailabilitySlot({ id: "s1", dayOfWeek: DayOfWeek.Tuesday, startTime: "10:00" }),
      createMockAvailabilitySlot({ id: "s2", dayOfWeek: DayOfWeek.Monday, startTime: "09:00" }),
      createMockAvailabilitySlot({ id: "s3", dayOfWeek: DayOfWeek.Monday, startTime: "08:00" }),
      createMockAvailabilitySlot({ id: "s4", dayOfWeek: DayOfWeek.Wednesday, startTime: "11:00" }),
    ];
    const sorted = sortByDayOfWeek(slots);
    expect(sorted[0].id).toBe("s3");
    expect(sorted[1].id).toBe("s2");
    expect(sorted[2].id).toBe("s1");
    expect(sorted[3].id).toBe("s4");
  });

  it("does not mutate original array", () => {
    const slots = [
      createMockAvailabilitySlot({ id: "s1", dayOfWeek: DayOfWeek.Tuesday, startTime: "10:00" }),
      createMockAvailabilitySlot({ id: "s2", dayOfWeek: DayOfWeek.Monday, startTime: "09:00" }),
    ];
    const original = [...slots];
    sortByDayOfWeek(slots);
    expect(slots).toEqual(original);
  });
});

describe("getSlotsForDay", () => {
  it("returns available slots for the given day", () => {
    const slots = [
      createMockAvailabilitySlot({ id: "s1", dayOfWeek: DayOfWeek.Monday, isAvailable: true }),
      createMockAvailabilitySlot({ id: "s2", dayOfWeek: DayOfWeek.Monday, isAvailable: false }),
      createMockAvailabilitySlot({ id: "s3", dayOfWeek: DayOfWeek.Tuesday, isAvailable: true }),
    ];
    const result = getSlotsForDay(slots, DayOfWeek.Monday);
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("returns empty when no available slots for day", () => {
    const slots = [
      createMockAvailabilitySlot({ id: "s1", dayOfWeek: DayOfWeek.Monday, isAvailable: false }),
    ];
    expect(getSlotsForDay(slots, DayOfWeek.Monday)).toHaveLength(0);
  });

  it("returns empty when no slots match the day", () => {
    const slots = [createMockAvailabilitySlot({ dayOfWeek: DayOfWeek.Monday })];
    expect(getSlotsForDay(slots, DayOfWeek.Tuesday)).toHaveLength(0);
  });
});

describe("getAvailabilityStats", () => {
  it("computes stats from availability slots", () => {
    const slots = [
      createMockAvailabilitySlot({ id: "s1", isAvailable: true, type: AvailabilityType.Focus, startTime: "09:00", endTime: "11:00" }),
      createMockAvailabilitySlot({ id: "s2", isAvailable: true, type: AvailabilityType.Meeting, startTime: "11:00", endTime: "12:00" }),
      createMockAvailabilitySlot({ id: "s3", isAvailable: true, type: AvailabilityType.Break, startTime: "12:00", endTime: "12:30" }),
      createMockAvailabilitySlot({ id: "s4", isAvailable: true, type: AvailabilityType.Personal, startTime: "17:00", endTime: "18:00" }),
      createMockAvailabilitySlot({ id: "s5", isAvailable: false, type: AvailabilityType.Focus, startTime: "14:00", endTime: "15:00" }),
    ];
    const stats = getAvailabilityStats(slots);
    expect(stats.total).toBe(5);
    expect(stats.available).toBe(4);
    expect(stats.unavailable).toBe(1);
    expect(stats.focusSlots).toBe(1);
    expect(stats.meetingSlots).toBe(1);
    expect(stats.breakSlots).toBe(1);
    expect(stats.personalSlots).toBe(1);
    expect(stats.weeklyFocusMinutes).toBe(120);
  });

  it("returns zeros for empty array", () => {
    const stats = getAvailabilityStats([]);
    expect(stats).toEqual({ total: 0, available: 0, unavailable: 0, focusSlots: 0, meetingSlots: 0, breakSlots: 0, personalSlots: 0, weeklyFocusMinutes: 0 });
  });

  it("handles all unavailable slots", () => {
    const slots = [
      createMockAvailabilitySlot({ id: "s1", isAvailable: false, type: AvailabilityType.Focus }),
    ];
    const stats = getAvailabilityStats(slots);
    expect(stats.available).toBe(0);
    expect(stats.unavailable).toBe(1);
    expect(stats.focusSlots).toBe(0);
    expect(stats.weeklyFocusMinutes).toBe(0);
  });
});
