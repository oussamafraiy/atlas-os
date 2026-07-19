import { describe, it, expect } from "vitest";
import { createCalendarEventSchema, updateCalendarEventSchema } from "@/domains/calendar/calendar.schema";

describe("createCalendarEventSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Team Standup",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T09:15:00.000Z",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Team Standup");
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
      tags: ["important", "team"],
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

  it("fails when title exceeds 200 characters", () => {
    const result = createCalendarEventSchema.safeParse({ title: "x".repeat(201), startTime: "2026-07-20T09:00:00.000Z", endTime: "2026-07-20T10:00:00.000Z" });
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

  it("fails when description exceeds 2000 characters", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      description: "x".repeat(2001),
    });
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

  it("fails when a tag exceeds 50 characters", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      tags: ["x".repeat(51)],
    });
    expect(result.success).toBe(false);
  });

  it("fails when location exceeds 500 characters", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      location: "x".repeat(501),
    });
    expect(result.success).toBe(false);
  });

  it("fails when url exceeds 2000 characters", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      url: "https://example.com/" + "x".repeat(1981),
    });
    expect(result.success).toBe(false);
  });

  it("fails when category exceeds 100 characters", () => {
    const result = createCalendarEventSchema.safeParse({
      title: "Event",
      startTime: "2026-07-20T09:00:00.000Z",
      endTime: "2026-07-20T10:00:00.000Z",
      category: "x".repeat(101),
    });
    expect(result.success).toBe(false);
  });
});

describe("updateCalendarEventSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", title: "Updated Event" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", allDay: true });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", description: null, color: null, location: null, url: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "event-1",
      title: "Updated Event",
      description: "New description",
      startTime: "2026-07-20T10:00:00.000Z",
      endTime: "2026-07-20T11:00:00.000Z",
      allDay: false,
      color: "#000000",
      category: "meeting",
      tags: ["updated"],
      location: "Room 2",
      url: "https://example.com/updated",
    };
    const result = updateCalendarEventSchema.safeParse(data);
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

  it("fails with title exceeding 200 characters", () => {
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = updateCalendarEventSchema.safeParse({ id: "event-1", tags });
    expect(result.success).toBe(false);
  });
});
