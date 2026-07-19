import { describe, it, expect } from "vitest";
import { createFocusSessionSchema, updateFocusSessionSchema } from "@/domains/focus/focus.schema";

describe("createFocusSessionSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createFocusSessionSchema.safeParse({ title: "Deep Work", plannedMinutes: 25 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Deep Work");
      expect(result.data.plannedMinutes).toBe(25);
      expect(result.data.tags).toEqual([]);
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Coding Session",
      plannedMinutes: 50,
      tags: ["coding", "focus"],
    };
    const result = createFocusSessionSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toHaveLength(2);
    }
  });

  it("fails when title is missing", () => {
    const result = createFocusSessionSchema.safeParse({ plannedMinutes: 25 });
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createFocusSessionSchema.safeParse({ title: "", plannedMinutes: 25 });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createFocusSessionSchema.safeParse({ title: "x".repeat(201), plannedMinutes: 25 });
    expect(result.success).toBe(false);
  });

  it("fails when plannedMinutes is missing", () => {
    const result = createFocusSessionSchema.safeParse({ title: "Session" });
    expect(result.success).toBe(false);
  });

  it("fails when plannedMinutes is less than 1", () => {
    const result = createFocusSessionSchema.safeParse({ title: "Session", plannedMinutes: 0 });
    expect(result.success).toBe(false);
  });

  it("fails when plannedMinutes exceeds 480", () => {
    const result = createFocusSessionSchema.safeParse({ title: "Session", plannedMinutes: 481 });
    expect(result.success).toBe(false);
  });

  it("fails when plannedMinutes is not an integer", () => {
    const result = createFocusSessionSchema.safeParse({ title: "Session", plannedMinutes: 25.5 });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createFocusSessionSchema.safeParse({ title: "Session", plannedMinutes: 25, tags });
    expect(result.success).toBe(false);
  });

  it("fails when a tag exceeds 50 characters", () => {
    const result = createFocusSessionSchema.safeParse({ title: "Session", plannedMinutes: 25, tags: ["x".repeat(51)] });
    expect(result.success).toBe(false);
  });
});

describe("updateFocusSessionSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", title: "Updated Session" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", isCompleted: true });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "session-1",
      title: "Updated",
      plannedMinutes: 30,
      actualSeconds: 1500,
      isCompleted: true,
      tags: ["updated"],
    };
    const result = updateFocusSessionSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateFocusSessionSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with title exceeding 200 characters", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails with plannedMinutes less than 1", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", plannedMinutes: 0 });
    expect(result.success).toBe(false);
  });

  it("fails with plannedMinutes exceeding 480", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", plannedMinutes: 481 });
    expect(result.success).toBe(false);
  });

  it("fails with negative actualSeconds", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", actualSeconds: -1 });
    expect(result.success).toBe(false);
  });

  it("fails with non-integer actualSeconds", () => {
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", actualSeconds: 1.5 });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = updateFocusSessionSchema.safeParse({ id: "session-1", tags });
    expect(result.success).toBe(false);
  });
});
