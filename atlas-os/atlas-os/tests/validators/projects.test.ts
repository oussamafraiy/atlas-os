import { describe, it, expect } from "vitest";
import { createProjectSchema, updateProjectSchema } from "@/domains/projects/project.schema";
import { ProjectPriority } from "@/domains/projects/project.types";

describe("createProjectSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createProjectSchema.safeParse({ title: "My Project" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("My Project");
      expect(result.data.priority).toBe(ProjectPriority.Medium);
      expect(result.data.tags).toEqual([]);
      expect(result.data.color).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Full Project",
      description: "A detailed description",
      goalId: "goal-1",
      priority: ProjectPriority.Urgent,
      targetDate: "2026-12-31T00:00:00.000Z",
      startDate: "2026-01-01T00:00:00.000Z",
      tags: ["important", "feature"],
      color: "#3366ff",
    };
    const result = createProjectSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createProjectSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when title is empty string", () => {
    const result = createProjectSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createProjectSchema.safeParse({ title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 2000 characters", () => {
    const result = createProjectSchema.safeParse({ title: "Valid", description: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum value", () => {
    const result = createProjectSchema.safeParse({ title: "Project", priority: "critical" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = createProjectSchema.safeParse({ title: "Project", color: "red" });
    expect(result.success).toBe(false);
  });

  it("fails when tags array exceeds max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createProjectSchema.safeParse({ title: "Project", tags });
    expect(result.success).toBe(false);
  });

  it("fails with invalid targetDate format", () => {
    const result = createProjectSchema.safeParse({ title: "Project", targetDate: "not-a-date" });
    expect(result.success).toBe(false);
  });
});

describe("updateProjectSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", title: "Updated Title" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", status: "paused" });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", targetDate: null, color: null, description: null, goalId: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "proj-1",
      title: "Updated",
      description: "New desc",
      goalId: "goal-1",
      status: "active",
      priority: ProjectPriority.High,
      targetDate: "2026-06-01T00:00:00.000Z",
      startDate: null,
      tags: ["updated"],
      color: "#000000",
      progress: 75,
      confidence: 0.5,
      sortOrder: 1,
    };
    const result = updateProjectSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateProjectSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateProjectSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status enum", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", status: "archived" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", priority: "critical" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", progress: 150 });
    expect(result.success).toBe(false);
  });

  it("fails with confidence out of range", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", confidence: 1.5 });
    expect(result.success).toBe(false);
  });

  it("fails with negative sortOrder", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", sortOrder: -1 });
    expect(result.success).toBe(false);
  });

  it("fails with non-integer sortOrder", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", sortOrder: 1.5 });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = updateProjectSchema.safeParse({ id: "proj-1", color: "abc" });
    expect(result.success).toBe(false);
  });
});
