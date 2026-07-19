import { describe, it, expect } from "vitest";
import {
  toEventSummary,
  filterEvents,
  sortEventsByStart,
  getEventsForDay,
  getEventsInRange,
  getCalendarStats,
} from "@/domains/calendar/calendar.selectors";
import type { CalendarEvent } from "@/domains/calendar/calendar.types";

function createMockEvent(overrides?: Partial<CalendarEvent>): CalendarEvent {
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

describe("toEventSummary", () => {
  it("maps all fields from CalendarEvent to EventSummary", () => {
    const event = createMockEvent();
    const summary = toEventSummary(event);
    expect(summary.id).toBe(event.id);
    expect(summary.title).toBe(event.title);
    expect(summary.startTime).toBe(event.startTime);
    expect(summary.endTime).toBe(event.endTime);
    expect(summary.allDay).toBe(event.allDay);
    expect(summary.color).toBe(event.color);
    expect(summary.category).toBe(event.category);
  });

  it("handles null color", () => {
    const event = createMockEvent({ color: null });
    const summary = toEventSummary(event);
    expect(summary.color).toBeNull();
  });

  it("handles null category", () => {
    const event = createMockEvent({ category: null });
    const summary = toEventSummary(event);
    expect(summary.category).toBeNull();
  });

  it("handles allDay event", () => {
    const event = createMockEvent({ allDay: true });
    const summary = toEventSummary(event);
    expect(summary.allDay).toBe(true);
  });
});

describe("filterEvents", () => {
  const events = [
    createMockEvent({ id: "e1", title: "Standup", startTime: "2026-07-18T09:00:00.000Z", category: "meeting", tags: ["team"] }),
    createMockEvent({ id: "e2", title: "Workshop", startTime: "2026-07-19T14:00:00.000Z", category: "workshop", tags: ["tech"] }),
    createMockEvent({ id: "e3", title: "Lunch", startTime: "2026-07-20T12:00:00.000Z", category: null, tags: [] }),
    createMockEvent({ id: "e4", title: "Review", startTime: "2026-07-18T15:00:00.000Z", category: "meeting", tags: ["team", "code"] }),
  ];

  it("returns all events when filters is empty", () => {
    expect(filterEvents(events, {})).toHaveLength(4);
  });

  it("filters by dateFrom", () => {
    const result = filterEvents(events, { dateFrom: "2026-07-19T00:00:00.000Z" });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("e2");
    expect(result[1].id).toBe("e3");
  });

  it("filters by dateTo", () => {
    const result = filterEvents(events, { dateTo: "2026-07-18T23:59:59.999Z" });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("e1");
    expect(result[1].id).toBe("e4");
  });

  it("filters by dateFrom and dateTo combined", () => {
    const result = filterEvents(events, { dateFrom: "2026-07-19T00:00:00.000Z", dateTo: "2026-07-19T23:59:59.999Z" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("filters by category", () => {
    const result = filterEvents(events, { category: ["meeting"] });
    expect(result).toHaveLength(2);
    expect(result.every((e) => e.category === "meeting")).toBe(true);
  });

  it("filters by multiple categories", () => {
    const result = filterEvents(events, { category: ["meeting", "workshop"] });
    expect(result).toHaveLength(3);
  });

  it("filters by tags (any match)", () => {
    const result = filterEvents(events, { tags: ["tech"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("filters by tags with multiple matches", () => {
    const result = filterEvents(events, { tags: ["team"] });
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("e1");
    expect(result[1].id).toBe("e4");
  });

  it("filters by search in title", () => {
    const result = filterEvents(events, { search: "workshop" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("filters by search case-insensitively", () => {
    const result = filterEvents(events, { search: "STANDUP" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e1");
  });

  it("combines multiple filters", () => {
    const result = filterEvents(events, { category: ["meeting"], tags: ["code"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e4");
  });

  it("returns empty array when no events match", () => {
    const result = filterEvents(events, { search: "nonexistent" });
    expect(result).toHaveLength(0);
  });

  it("handles empty events array", () => {
    expect(filterEvents([], { category: ["meeting"] })).toHaveLength(0);
  });

  it("handles event with null category when filtering by category", () => {
    const result = filterEvents(events, { category: ["meeting"] });
    expect(result.find((e) => e.category === null)).toBeUndefined();
  });
});

describe("sortEventsByStart", () => {
  it("sorts events by startTime ascending", () => {
    const events = [
      createMockEvent({ id: "e1", startTime: "2026-07-20T09:00:00.000Z" }),
      createMockEvent({ id: "e2", startTime: "2026-07-18T09:00:00.000Z" }),
      createMockEvent({ id: "e3", startTime: "2026-07-19T09:00:00.000Z" }),
    ];
    const sorted = sortEventsByStart(events);
    expect(sorted[0].id).toBe("e2");
    expect(sorted[1].id).toBe("e3");
    expect(sorted[2].id).toBe("e1");
  });

  it("does not mutate the original array", () => {
    const events = [
      createMockEvent({ id: "e1", startTime: "2026-07-20T09:00:00.000Z" }),
      createMockEvent({ id: "e2", startTime: "2026-07-18T09:00:00.000Z" }),
    ];
    const original = [...events];
    sortEventsByStart(events);
    expect(events).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortEventsByStart([])).toEqual([]);
  });

  it("handles single element", () => {
    const events = [createMockEvent()];
    expect(sortEventsByStart(events)).toEqual(events);
  });
});

describe("getEventsForDay", () => {
  const events = [
    createMockEvent({ id: "e1", startTime: "2026-07-18T09:00:00.000Z" }),
    createMockEvent({ id: "e2", startTime: "2026-07-18T14:00:00.000Z" }),
    createMockEvent({ id: "e3", startTime: "2026-07-19T09:00:00.000Z" }),
  ];

  it("returns events for the given date", () => {
    const result = getEventsForDay(events, "2026-07-18");
    expect(result).toHaveLength(2);
    expect(result[0].id).toBe("e1");
    expect(result[1].id).toBe("e2");
  });

  it("returns empty array when no events match the date", () => {
    const result = getEventsForDay(events, "2026-07-20");
    expect(result).toHaveLength(0);
  });

  it("handles empty events array", () => {
    expect(getEventsForDay([], "2026-07-18")).toHaveLength(0);
  });
});

describe("getEventsInRange", () => {
  const events = [
    createMockEvent({ id: "e1", startTime: "2026-07-18T09:00:00.000Z" }),
    createMockEvent({ id: "e2", startTime: "2026-07-19T09:00:00.000Z" }),
    createMockEvent({ id: "e3", startTime: "2026-07-20T09:00:00.000Z" }),
    createMockEvent({ id: "e4", startTime: "2026-07-21T09:00:00.000Z" }),
  ];

  it("returns events within the range inclusive", () => {
    const result = getEventsInRange(events, "2026-07-18T09:00:00.000Z", "2026-07-20T09:00:00.000Z");
    expect(result).toHaveLength(3);
  });

  it("returns events with exact boundary match", () => {
    const result = getEventsInRange(events, "2026-07-19T09:00:00.000Z", "2026-07-19T09:00:00.000Z");
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("e2");
  });

  it("returns empty array when no events in range", () => {
    const result = getEventsInRange(events, "2026-08-01T00:00:00.000Z", "2026-08-31T00:00:00.000Z");
    expect(result).toHaveLength(0);
  });

  it("handles empty events array", () => {
    expect(getEventsInRange([], "2026-07-01T00:00:00.000Z", "2026-07-31T00:00:00.000Z")).toHaveLength(0);
  });
});

describe("getCalendarStats", () => {
  it("counts total, today, and upcoming events", () => {
    const today = new Date().toISOString().split("T")[0];
    const tomorrow = new Date(Date.now() + 86400000).toISOString().split("T")[0];
    const events = [
      createMockEvent({ id: "e1", startTime: `${today}T09:00:00.000Z` }),
      createMockEvent({ id: "e2", startTime: `${today}T14:00:00.000Z` }),
      createMockEvent({ id: "e3", startTime: `${tomorrow}T09:00:00.000Z` }),
      createMockEvent({ id: "e4", startTime: "2025-01-01T00:00:00.000Z" }),
    ];
    const stats = getCalendarStats(events);
    expect(stats.total).toBe(4);
    expect(stats.today).toBe(2);
    expect(stats.upcoming).toBe(1);
  });

  it("returns zeros for empty array", () => {
    const stats = getCalendarStats([]);
    expect(stats.total).toBe(0);
    expect(stats.today).toBe(0);
    expect(stats.upcoming).toBe(0);
  });

  it("handles events only in the past", () => {
    const events = [
      createMockEvent({ id: "e1", startTime: "2025-06-01T00:00:00.000Z" }),
      createMockEvent({ id: "e2", startTime: "2025-07-01T00:00:00.000Z" }),
    ];
    const stats = getCalendarStats(events);
    expect(stats.total).toBe(2);
    expect(stats.today).toBe(0);
    expect(stats.upcoming).toBe(0);
  });
});
