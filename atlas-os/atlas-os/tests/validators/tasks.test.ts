import { describe, it, expect } from "vitest";
import { createTaskSchema, updateTaskSchema } from "@/domains/tasks/task.schema";

describe("createTaskSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createTaskSchema.safeParse({ title: "My Task" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("My Task");
      expect(result.data.status).toBe("todo");
      expect(result.data.priority).toBe("medium");
      expect(result.data.tags).toEqual([]);
      expect(result.data.projectId).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Full Task",
      description: "Detailed description",
      status: "doing" as const,
      priority: "high" as const,
      projectId: "proj-1",
      dueDate: "2026-12-31T00:00:00.000Z",
      tags: ["frontend", "urgent"],
    };
    const result = createTaskSchema.safeParse(data);
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.tags).toHaveLength(2);
    }
  });

  it("fails when title is missing", () => {
    const result = createTaskSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when title is empty string", () => {
    const result = createTaskSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createTaskSchema.safeParse({ title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 2000 characters", () => {
    const result = createTaskSchema.safeParse({ title: "Valid", description: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status enum", () => {
    const result = createTaskSchema.safeParse({ title: "Task", status: "in_progress" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum", () => {
    const result = createTaskSchema.safeParse({ title: "Task", priority: "critical" });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createTaskSchema.safeParse({ title: "Task", tags });
    expect(result.success).toBe(false);
  });

  it("fails with non-nullable dueDate as number", () => {
    const result = createTaskSchema.safeParse({ title: "Task", dueDate: 123 });
    expect(result.success).toBe(false);
  });
});

describe("updateTaskSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", title: "Updated" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", status: "done" });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "task-1",
      title: "Updated",
      description: "New description",
      status: "doing" as const,
      priority: "high" as const,
      projectId: null,
      dueDate: "2026-06-01T00:00:00.000Z",
      tags: ["updated"],
      sortOrder: 2,
    };
    const result = updateTaskSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateTaskSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateTaskSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status enum", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", status: "archived" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", priority: "critical" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with title exceeding 200 characters", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails with negative sortOrder", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", sortOrder: -1 });
    expect(result.success).toBe(false);
  });

  it("fails with non-integer sortOrder", () => {
    const result = updateTaskSchema.safeParse({ id: "task-1", sortOrder: 1.5 });
    expect(result.success).toBe(false);
  });
});
