import { describe, it, expect, beforeEach } from "vitest";
import { useTimeStore } from "@/domains/time/time.store";
import { DayOfWeek, AvailabilityType } from "@/domains/time/time.types";

describe("time actions", () => {
  beforeEach(() => {
    useTimeStore.setState({
      events: {},
      focusBlocks: {},
      availabilitySlots: {},
      calendarFilters: {},
      focusBlockFilters: {},
      availabilityFilters: {},
      isLoading: false,
      error: null,
    });
  });

  describe("createCalendarEvent", () => {
    it("creates event and adds to store", async () => {
      const { createCalendarEvent } = await import("@/domains/time/time.actions");

      const event = createCalendarEvent({
        title: "Test Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      expect(event).toBeDefined();
      expect(event.id).toBeDefined();
      expect(event.title).toBe("Test Event");
      expect(event.userId).toBe("current-user");
      expect(useTimeStore.getState().events[event.id]).toBeDefined();
    });
  });

  describe("updateCalendarEvent", () => {
    it("updates existing event", async () => {
      const { createCalendarEvent, updateCalendarEvent } = await import("@/domains/time/time.actions");
      const event = createCalendarEvent({
        title: "Test Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      const updated = updateCalendarEvent({ id: event.id, title: "Updated" });

      expect(updated?.title).toBe("Updated");
      expect(useTimeStore.getState().events[event.id].title).toBe("Updated");
    });

    it("returns null if event not in store", async () => {
      const { updateCalendarEvent } = await import("@/domains/time/time.actions");

      const result = updateCalendarEvent({ id: "nonexistent", title: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("deleteCalendarEvent", () => {
    it("soft deletes event", async () => {
      const { createCalendarEvent, deleteCalendarEvent } = await import("@/domains/time/time.actions");
      const event = createCalendarEvent({
        title: "Test Event",
        startTime: "2024-01-01T09:00:00.000Z",
        endTime: "2024-01-01T10:00:00.000Z",
      });

      deleteCalendarEvent(event.id);

      const storeEvent = useTimeStore.getState().events[event.id];
      expect(storeEvent.deletedAt).not.toBeNull();
      expect(storeEvent.deletedBy).toBe("current-user");
    });
  });

  describe("createFocusBlock", () => {
    it("creates block and adds to store", async () => {
      const { createFocusBlock } = await import("@/domains/time/time.actions");

      const block = createFocusBlock({
        title: "Focus Block",
        date: "2024-01-01",
        startTime: "09:00",
        endTime: "10:00",
      });

      expect(block).toBeDefined();
      expect(block.isCompleted).toBe(false);
      expect(useTimeStore.getState().focusBlocks[block.id]).toBeDefined();
    });
  });

  describe("updateFocusBlock", () => {
    it("updates existing block", async () => {
      const { createFocusBlock, updateFocusBlock } = await import("@/domains/time/time.actions");
      const block = createFocusBlock({
        title: "Focus Block",
        date: "2024-01-01",
        startTime: "09:00",
        endTime: "10:00",
      });

      const updated = updateFocusBlock({ id: block.id, title: "Updated" });

      expect(updated?.title).toBe("Updated");
    });

    it("returns null if block not in store", async () => {
      const { updateFocusBlock } = await import("@/domains/time/time.actions");

      const result = updateFocusBlock({ id: "nonexistent", title: "Updated" });

      expect(result).toBeNull();
    });
  });

  describe("toggleFocusBlock", () => {
    it("toggles isCompleted state", async () => {
      const { createFocusBlock, toggleFocusBlock } = await import("@/domains/time/time.actions");
      const block = createFocusBlock({
        title: "Focus Block",
        date: "2024-01-01",
        startTime: "09:00",
        endTime: "10:00",
      });

      const toggled = toggleFocusBlock(block.id);

      expect(toggled?.isCompleted).toBe(true);

      const toggledBack = toggleFocusBlock(block.id);

      expect(toggledBack?.isCompleted).toBe(false);
    });

    it("returns null if block not in store", async () => {
      const { toggleFocusBlock } = await import("@/domains/time/time.actions");

      const result = toggleFocusBlock("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("deleteFocusBlock", () => {
    it("soft deletes block", async () => {
      const { createFocusBlock, deleteFocusBlock } = await import("@/domains/time/time.actions");
      const block = createFocusBlock({
        title: "Focus Block",
        date: "2024-01-01",
        startTime: "09:00",
        endTime: "10:00",
      });

      deleteFocusBlock(block.id);

      expect(useTimeStore.getState().focusBlocks[block.id].deletedAt).not.toBeNull();
    });
  });

  describe("createAvailabilitySlot", () => {
    it("creates slot and adds to store", async () => {
      const { createAvailabilitySlot } = await import("@/domains/time/time.actions");

      const slot = createAvailabilitySlot({
        dayOfWeek: DayOfWeek.Monday,
        startTime: "09:00",
        endTime: "10:00",
        type: AvailabilityType.Focus,
      });

      expect(slot).toBeDefined();
      expect(slot.dayOfWeek).toBe(DayOfWeek.Monday);
      expect(useTimeStore.getState().availabilitySlots[slot.id]).toBeDefined();
    });
  });

  describe("updateAvailabilitySlot", () => {
    it("updates existing slot", async () => {
      const { createAvailabilitySlot, updateAvailabilitySlot } = await import("@/domains/time/time.actions");
      const slot = createAvailabilitySlot({
        dayOfWeek: DayOfWeek.Monday,
        startTime: "09:00",
        endTime: "10:00",
        type: AvailabilityType.Focus,
      });

      const updated = updateAvailabilitySlot({ id: slot.id, label: "Deep work" });

      expect(updated?.label).toBe("Deep work");
    });

    it("returns null if slot not in store", async () => {
      const { updateAvailabilitySlot } = await import("@/domains/time/time.actions");

      const result = updateAvailabilitySlot({ id: "nonexistent", label: "Label" });

      expect(result).toBeNull();
    });
  });

  describe("toggleAvailabilitySlot", () => {
    it("toggles isAvailable state", async () => {
      const { createAvailabilitySlot, toggleAvailabilitySlot } = await import("@/domains/time/time.actions");
      const slot = createAvailabilitySlot({
        dayOfWeek: DayOfWeek.Monday,
        startTime: "09:00",
        endTime: "10:00",
        type: AvailabilityType.Focus,
      });

      const toggled = toggleAvailabilitySlot(slot.id);

      expect(toggled?.isAvailable).toBe(false);
    });

    it("returns null if slot not in store", async () => {
      const { toggleAvailabilitySlot } = await import("@/domains/time/time.actions");

      const result = toggleAvailabilitySlot("nonexistent");

      expect(result).toBeNull();
    });
  });

  describe("deleteAvailabilitySlot", () => {
    it("soft deletes slot", async () => {
      const { createAvailabilitySlot, deleteAvailabilitySlot } = await import("@/domains/time/time.actions");
      const slot = createAvailabilitySlot({
        dayOfWeek: DayOfWeek.Monday,
        startTime: "09:00",
        endTime: "10:00",
        type: AvailabilityType.Focus,
      });

      deleteAvailabilitySlot(slot.id);

      expect(useTimeStore.getState().availabilitySlots[slot.id].deletedAt).not.toBeNull();
    });
  });
});
