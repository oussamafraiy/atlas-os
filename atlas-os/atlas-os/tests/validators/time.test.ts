import { describe, it, expect } from "vitest";
import {
  createCalendarEventSchema,
  updateCalendarEventSchema,
  createFocusBlockSchema,
  updateFocusBlockSchema,
  createAvailabilitySlotSchema,
  updateAvailabilitySlotSchema,
} from "@/domains/time/time.schema";
import { DayOfWeek, AvailabilityType } from "@/domains/time/time.types";

describe("createCalendarEventSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Meeting",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Meeting");
      expect(result.data.allDay).toBe(false);
      expect(result.data.tags).toEqual([]);
      expect(result.data.color).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Full Event",
      description: "A detailed description",
      startTime: "2026-07-20T10:00:00.000Z",
      endTime: "2026-07-20T11:00:00.000Z",
      allDay: true,
      color: "#ff6600",
      category: "meeting",
      tags: ["important"],
      location: "Room 101",
      url: "https://example.com/meet",
    };
    const result = createCalendarEventSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createCalendarEventSchema.safeParse({ startTime: "2026-07-20T09:00:00.000Z", endTime: "2026-07-20T10:00:00.000Z" });
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createCalendarEventSchema.safeParse({ title: "", startTime: "2026-07-20T09:00:00.000Z", endTime: "2026-07-20T10:00:00.000Z" });
    expect(result.success).toBe(false);
  });

  it("fails when startTime is missing", () => {
    const result = createCalendarEventSchema.safeParse({ title: "Event", endTime: "2026-07-20T10:00:00.000Z" });
    expect(result.success).toBe(false);
  });

  it("fails when endTime is missing", () => {
    const result = createCalendarEventSchema.safeParse({ title: "Event", startTime: "2026-07-20T09:00:00.000Z" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      color: "red",
    });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      tags,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateCalendarEventSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", title: "Updated Event" });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", description: null, color: null, location: null, url: null });
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateCalendarEventSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", color: "abc" });
    expect(result.success).toBe(false);
  });
});

describe("createFocusBlockSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createFocusBlockSchema.safeParse({
      title: "Deep Work",
      date: "2026-07-20",
      startTime: "09:00",
      endTime: "11:00",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Deep Work");
      expect(result.data.isRecurring).toBe(false);
      expect(result.data.tags).toEqual([]);
      expect(result.data.color).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Focus Block",
      description: "No distractions",
      date: "2026-07-20",
      startTime: "09:00",
      endTime: "12:00",
      isRecurring: true,
      recurringPattern: "weekly",
      tags: ["focus", "deep-work"],
      color: "#3366ff",
    };
    const result = createFocusBlockSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createFocusBlockSchema.safeParse({ date: "2026-07-20", startTime: "09:00", endTime: "11:00" });
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createFocusBlockSchema.safeParse({ title: "", date: "2026-07-20", startTime: "09:00", endTime: "11:00" });
    expect(result.success).toBe(false);
  });

  it("fails when date is missing", () => {
    const result = createFocusBlockSchema.safeParse({ title: "Block", startTime: "09:00", endTime: "11:00" });
    expect(result.success).toBe(false);
  });

  it("fails when startTime is missing", () => {
    const result = createFocusBlockSchema.safeParse({ title: "Block", date: "2026-07-20", endTime: "11:00" });
    expect(result.success).toBe(false);
  });

  it("fails when endTime is missing", () => {
    const result = createFocusBlockSchema.safeParse({ title: "Block", date: "2026-07-20", startTime: "09:00" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = createFocusBlockSchema.safeParse({
      title: "Block",
      date: "2026-07-20",
      startTime: "09:00",
      endTime: "11:00",
      color: "red",
    });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createFocusBlockSchema.safeParse({
      title: "Block",
      date: "2026-07-20",
      startTime: "09:00",
      endTime: "11:00",
      tags,
    });
    expect(result.success).toBe(false);
  });
});

describe("updateFocusBlockSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateFocusBlockSchema.safeParse({ id: "block-1", title: "Updated Block" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateFocusBlockSchema.safeParse({ id: "block-1", isCompleted: true });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateFocusBlockSchema.safeParse({ id: "block-1", description: null, color: null, recurringPattern: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "block-1",
      title: "Updated Block",
      description: "New description",
      date: "2026-07-21",
      startTime: "10:00",
      endTime: "12:00",
      isCompleted: true,
      isRecurring: false,
      recurringPattern: null,
      tags: ["updated"],
      color: "#000000",
    };
    const result = updateFocusBlockSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateFocusBlockSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateFocusBlockSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateFocusBlockSchema.safeParse({ id: "block-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = updateFocusBlockSchema.safeParse({ id: "block-1", color: "abc" });
    expect(result.success).toBe(false);
  });
});

describe("createAvailabilitySlotSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createAvailabilitySlotSchema.safeParse({
      dayOfWeek: DayOfWeek.Monday,
      startTime: "09:00",
      endTime: "17:00",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.dayOfWeek).toBe(DayOfWeek.Monday);
      expect(result.data.startTime).toBe("09:00");
      expect(result.data.endTime).toBe("17:00");
      expect(result.data.isAvailable).toBe(true);
      expect(result.data.type).toBe(AvailabilityType.Focus);
      expect(result.data.label).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      dayOfWeek: DayOfWeek.Wednesday,
      startTime: "08:00",
      endTime: "12:00",
      isAvailable: false,
      label: "Team standup",
      type: AvailabilityType.Meeting,
    };
    const result = createAvailabilitySlotSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when dayOfWeek is missing", () => {
    const result = createAvailabilitySlotSchema.safeParse({ startTime: "09:00", endTime: "17:00" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid dayOfWeek enum value", () => {
    const result = createAvailabilitySlotSchema.safeParse({
      dayOfWeek: "funday",
      startTime: "09:00",
      endTime: "17:00",
    });
    expect(result.success).toBe(false);
  });

  it("fails when startTime is missing", () => {
    const result = createAvailabilitySlotSchema.safeParse({ dayOfWeek: DayOfWeek.Monday, endTime: "17:00" });
    expect(result.success).toBe(false);
  });

  it("fails when endTime is missing", () => {
    const result = createAvailabilitySlotSchema.safeParse({ dayOfWeek: DayOfWeek.Monday, startTime: "09:00" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid type enum value", () => {
    const result = createAvailabilitySlotSchema.safeParse({
      dayOfWeek: DayOfWeek.Monday,
      startTime: "09:00",
      endTime: "17:00",
      type: "invalid",
    });
    expect(result.success).toBe(false);
  });

  it("fails when label exceeds 200 characters", () => {
    const result = createAvailabilitySlotSchema.safeParse({
      dayOfWeek: DayOfWeek.Monday,
      startTime: "09:00",
      endTime: "17:00",
      label: "x".repeat(201),
    });
    expect(result.success).toBe(false);
  });
});

describe("updateAvailabilitySlotSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ id: "slot-1", isAvailable: false });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ id: "slot-1", type: AvailabilityType.Break });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ id: "slot-1", label: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "slot-1",
      dayOfWeek: DayOfWeek.Friday,
      startTime: "10:00",
      endTime: "16:00",
      isAvailable: true,
      label: "Focus time",
      type: AvailabilityType.Focus,
    };
    const result = updateAvailabilitySlotSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ isAvailable: false });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid dayOfWeek enum", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ id: "slot-1", dayOfWeek: "funday" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid type enum", () => {
    const result = updateAvailabilitySlotSchema.safeParse({ id: "slot-1", type: "invalid" });
    expect(result.success).toBe(false);
  });
});
