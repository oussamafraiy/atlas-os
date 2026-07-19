import { describe, it, expect, beforeEach } from "vitest";
import { useCalendarStore } from "@/domains/calendar/calendar.store";
import type { CalendarEvent } from "@/domains/calendar/calendar.types";

const baseEvent: CalendarEvent = {
  id: "event-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  title: "Team standup",
  description: null,
  startTime: "2024-01-15T09:00:00Z",
  endTime: "2024-01-15T09:30:00Z",
  allDay: false,
  color: "#3b82f6",
  category: "meeting",
  tags: ["team"],
  location: null,
  url: null,
};

describe("useCalendarStore", () => {
  beforeEach(() => {
    useCalendarStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useCalendarStore.getState();
    expect(state.events).toEqual({});
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Event CRUD", () => {
    it("setEvents should replace all events", () => {
      useCalendarStore.getState().setEvents([baseEvent]);
      expect(useCalendarStore.getState().events).toEqual({ "event-1": baseEvent });
    });

    it("addEvent should add an event", () => {
      useCalendarStore.getState().addEvent(baseEvent);
      expect(useCalendarStore.getState().events["event-1"]).toEqual(baseEvent);
    });

    it("addEvent should append to existing events", () => {
      const e2: CalendarEvent = {
        ...baseEvent,
        id: "event-2",
        title: "Sprint planning",
        startTime: "2024-01-16T10:00:00Z",
        endTime: "2024-01-16T11:00:00Z",
      };
      useCalendarStore.getState().addEvent(baseEvent);
      useCalendarStore.getState().addEvent(e2);
      expect(Object.keys(useCalendarStore.getState().events)).toHaveLength(2);
    });

    it("updateEvent should update an existing event", () => {
      useCalendarStore.getState().addEvent(baseEvent);
      useCalendarStore.getState().updateEvent("event-1", { title: "Daily standup", startTime: "2024-01-15T09:15:00Z" });
      const updated = useCalendarStore.getState().events["event-1"];
      expect(updated.title).toBe("Daily standup");
      expect(updated.startTime).toBe("2024-01-15T09:15:00Z");
      expect(updated.updatedAt).not.toBe(baseEvent.updatedAt);
    });

    it("updateEvent should do nothing for non-existent event", () => {
      useCalendarStore.getState().addEvent(baseEvent);
      useCalendarStore.getState().updateEvent("nonexistent", { title: "Nope" });
      expect(useCalendarStore.getState().events["event-1"]).toEqual(baseEvent);
    });

    it("removeEvent should remove an event", () => {
      useCalendarStore.getState().addEvent(baseEvent);
      useCalendarStore.getState().removeEvent("event-1");
      expect(useCalendarStore.getState().events).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setLoading should set isLoading", () => {
      useCalendarStore.getState().setLoading(true);
      expect(useCalendarStore.getState().isLoading).toBe(true);
      useCalendarStore.getState().setLoading(false);
      expect(useCalendarStore.getState().isLoading).toBe(false);
    });

    it("setError should set error", () => {
      useCalendarStore.getState().setError("Failed to fetch events");
      expect(useCalendarStore.getState().error).toBe("Failed to fetch events");
      useCalendarStore.getState().setError(null);
      expect(useCalendarStore.getState().error).toBeNull();
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useCalendarStore.getState().addEvent(baseEvent);
      useCalendarStore.getState().setLoading(true);
      useCalendarStore.getState().setError("some error");

      useCalendarStore.getState().reset();

      const state = useCalendarStore.getState();
      expect(state.events).toEqual({});
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
