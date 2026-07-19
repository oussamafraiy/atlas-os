import { describe, it, expect, beforeEach } from "vitest";
import { useTimeStore } from "@/domains/time/time.store";
import { DayOfWeek, AvailabilityType } from "@/domains/time/time.types";
import type { CalendarEvent, FocusBlock, AvailabilitySlot } from "@/domains/time/time.types";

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

const baseFocusBlock: FocusBlock = {
  id: "fb-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  title: "Deep work",
  description: null,
  date: "2024-01-15",
  startTime: "09:00",
  endTime: "11:00",
  isCompleted: false,
  isRecurring: false,
  recurringPattern: null,
  tags: ["coding"],
  color: "#10b981",
};

const baseAvailabilitySlot: AvailabilitySlot = {
  id: "as-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  userId: "user-1",
  dayOfWeek: DayOfWeek.Monday,
  startTime: "09:00",
  endTime: "12:00",
  isAvailable: true,
  label: null,
  type: AvailabilityType.Focus,
};

const initialState = {
  events: {},
  focusBlocks: {},
  availabilitySlots: {},
  calendarFilters: {},
  focusBlockFilters: {},
  availabilityFilters: {},
  isLoading: false,
  error: null,
};

describe("useTimeStore", () => {
  beforeEach(() => {
    useTimeStore.setState(initialState);
  });

  it("should have correct initial state", () => {
    const state = useTimeStore.getState();
    expect(state.events).toEqual({});
    expect(state.focusBlocks).toEqual({});
    expect(state.availabilitySlots).toEqual({});
    expect(state.calendarFilters).toEqual({});
    expect(state.focusBlockFilters).toEqual({});
    expect(state.availabilityFilters).toEqual({});
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Event CRUD", () => {
    it("setEvents should replace all events", () => {
      useTimeStore.getState().setEvents([baseEvent]);
      expect(useTimeStore.getState().events).toEqual({ "event-1": baseEvent });
    });

    it("addEvent should add an event", () => {
      useTimeStore.getState().addEvent(baseEvent);
      expect(useTimeStore.getState().events["event-1"]).toEqual(baseEvent);
    });

    it("addEvent should append to existing events", () => {
      const e2: CalendarEvent = { ...baseEvent, id: "event-2", title: "Sprint planning" };
      useTimeStore.getState().addEvent(baseEvent);
      useTimeStore.getState().addEvent(e2);
      expect(Object.keys(useTimeStore.getState().events)).toHaveLength(2);
    });

    it("updateEvent should update an existing event", () => {
      useTimeStore.getState().addEvent(baseEvent);
      useTimeStore.getState().updateEvent("event-1", { title: "Daily standup" });
      expect(useTimeStore.getState().events["event-1"].title).toBe("Daily standup");
    });

    it("updateEvent should do nothing for non-existent event", () => {
      useTimeStore.getState().addEvent(baseEvent);
      useTimeStore.getState().updateEvent("nonexistent", { title: "Nope" });
      expect(useTimeStore.getState().events["event-1"]).toEqual(baseEvent);
    });

    it("removeEvent should remove an event", () => {
      useTimeStore.getState().addEvent(baseEvent);
      useTimeStore.getState().removeEvent("event-1");
      expect(useTimeStore.getState().events).toEqual({});
    });
  });

  describe("FocusBlock CRUD", () => {
    it("setFocusBlocks should replace all focus blocks", () => {
      useTimeStore.getState().setFocusBlocks([baseFocusBlock]);
      expect(useTimeStore.getState().focusBlocks).toEqual({ "fb-1": baseFocusBlock });
    });

    it("addFocusBlock should add a focus block", () => {
      useTimeStore.getState().addFocusBlock(baseFocusBlock);
      expect(useTimeStore.getState().focusBlocks["fb-1"]).toEqual(baseFocusBlock);
    });

    it("addFocusBlock should append to existing blocks", () => {
      const fb2: FocusBlock = { ...baseFocusBlock, id: "fb-2", date: "2024-01-16" };
      useTimeStore.getState().addFocusBlock(baseFocusBlock);
      useTimeStore.getState().addFocusBlock(fb2);
      expect(Object.keys(useTimeStore.getState().focusBlocks)).toHaveLength(2);
    });

    it("updateFocusBlock should update an existing focus block", () => {
      useTimeStore.getState().addFocusBlock(baseFocusBlock);
      useTimeStore.getState().updateFocusBlock("fb-1", { isCompleted: true });
      expect(useTimeStore.getState().focusBlocks["fb-1"].isCompleted).toBe(true);
    });

    it("updateFocusBlock should do nothing for non-existent block", () => {
      useTimeStore.getState().addFocusBlock(baseFocusBlock);
      useTimeStore.getState().updateFocusBlock("nonexistent", { isCompleted: true });
      expect(useTimeStore.getState().focusBlocks["fb-1"]).toEqual(baseFocusBlock);
    });

    it("removeFocusBlock should remove a focus block", () => {
      useTimeStore.getState().addFocusBlock(baseFocusBlock);
      useTimeStore.getState().removeFocusBlock("fb-1");
      expect(useTimeStore.getState().focusBlocks).toEqual({});
    });
  });

  describe("AvailabilitySlot CRUD", () => {
    it("setAvailabilitySlots should replace all availability slots", () => {
      useTimeStore.getState().setAvailabilitySlots([baseAvailabilitySlot]);
      expect(useTimeStore.getState().availabilitySlots).toEqual({ "as-1": baseAvailabilitySlot });
    });

    it("addAvailabilitySlot should add an availability slot", () => {
      useTimeStore.getState().addAvailabilitySlot(baseAvailabilitySlot);
      expect(useTimeStore.getState().availabilitySlots["as-1"]).toEqual(baseAvailabilitySlot);
    });

    it("addAvailabilitySlot should append to existing slots", () => {
      const as2: AvailabilitySlot = {
        ...baseAvailabilitySlot,
        id: "as-2",
        dayOfWeek: DayOfWeek.Tuesday,
        startTime: "14:00",
        endTime: "16:00",
      };
      useTimeStore.getState().addAvailabilitySlot(baseAvailabilitySlot);
      useTimeStore.getState().addAvailabilitySlot(as2);
      expect(Object.keys(useTimeStore.getState().availabilitySlots)).toHaveLength(2);
    });

    it("updateAvailabilitySlot should update an existing slot", () => {
      useTimeStore.getState().addAvailabilitySlot(baseAvailabilitySlot);
      useTimeStore.getState().updateAvailabilitySlot("as-1", { isAvailable: false });
      expect(useTimeStore.getState().availabilitySlots["as-1"].isAvailable).toBe(false);
    });

    it("updateAvailabilitySlot should do nothing for non-existent slot", () => {
      useTimeStore.getState().addAvailabilitySlot(baseAvailabilitySlot);
      useTimeStore.getState().updateAvailabilitySlot("nonexistent", { isAvailable: false });
      expect(useTimeStore.getState().availabilitySlots["as-1"]).toEqual(baseAvailabilitySlot);
    });

    it("removeAvailabilitySlot should remove an availability slot", () => {
      useTimeStore.getState().addAvailabilitySlot(baseAvailabilitySlot);
      useTimeStore.getState().removeAvailabilitySlot("as-1");
      expect(useTimeStore.getState().availabilitySlots).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setCalendarFilters should set calendar filters", () => {
      useTimeStore.getState().setCalendarFilters({ dateFrom: "2024-01-01", dateTo: "2024-01-31" });
      expect(useTimeStore.getState().calendarFilters).toEqual({
        dateFrom: "2024-01-01",
        dateTo: "2024-01-31",
      });
    });

    it("setCalendarFilters should overwrite previous filters", () => {
      useTimeStore.getState().setCalendarFilters({ dateFrom: "2024-01-01" });
      useTimeStore.getState().setCalendarFilters({ dateTo: "2024-02-01" });
      expect(useTimeStore.getState().calendarFilters).toEqual({ dateTo: "2024-02-01" });
    });

    it("setFocusBlockFilters should set focus block filters", () => {
      useTimeStore.getState().setFocusBlockFilters({ isCompleted: false });
      expect(useTimeStore.getState().focusBlockFilters).toEqual({ isCompleted: false });
    });

    it("setAvailabilityFilters should set availability filters", () => {
      useTimeStore.getState().setAvailabilityFilters({ dayOfWeek: [DayOfWeek.Monday] });
      expect(useTimeStore.getState().availabilityFilters).toEqual({ dayOfWeek: [DayOfWeek.Monday] });
    });

    it("setLoading should set isLoading", () => {
      useTimeStore.getState().setLoading(true);
      expect(useTimeStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useTimeStore.getState().setError("Failed to load time data");
      expect(useTimeStore.getState().error).toBe("Failed to load time data");
    });
  });
});
