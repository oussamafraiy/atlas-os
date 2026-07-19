import { describe, it, expect } from "vitest";
import {
  createGoalSchema,
  updateGoalSchema,
  createKeyResultSchema,
  createMilestoneSchema,
  goalFiltersSchema,
  goalSortSchema,
} from "@/domains/goals/goal.schema";
import { GoalStatus, GoalPriority, GoalTimeframe } from "@/domains/goals/goal.types";

describe("createGoalSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createGoalSchema.safeParse({ title: "My Goal" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("My Goal");
      expect(result.data.priority).toBe(GoalPriority.Medium);
      expect(result.data.tags).toEqual([]);
      expect(result.data.color).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Full Goal",
      description: "A detailed description",
      priority: GoalPriority.Urgent,
      visibility: "team" as const,
      timeframe: GoalTimeframe.Quarterly,
      targetDate: "2026-12-31T00:00:00.000Z",
      startDate: "2026-01-01T00:00:00.000Z",
      parentGoalId: "parent-1",
      tags: ["important", "feature"],
      color: "#ff6600",
    };
    const result = createGoalSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createGoalSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when title is empty string", () => {
    const result = createGoalSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createGoalSchema.safeParse({ title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 2000 characters", () => {
    const result = createGoalSchema.safeParse({ title: "Valid", description: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum value", () => {
    const result = createGoalSchema.safeParse({ title: "Goal", priority: "critical" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid visibility enum value", () => {
    const result = createGoalSchema.safeParse({ title: "Goal", visibility: "internal" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid timeframe enum value", () => {
    const result = createGoalSchema.safeParse({ title: "Goal", timeframe: "decade" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = createGoalSchema.safeParse({ title: "Goal", color: "red" });
    expect(result.success).toBe(false);
  });

  it("fails when tags array exceeds max of 20", () => {
    const result = createGoalSchema.safeParse({ title: "Goal", tags: Array.from({ length: 21 }, (_, i) => `tag-${i}`) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid targetDate format", () => {
    const result = createGoalSchema.safeParse({ title: "Goal", targetDate: "not-a-date" });
    expect(result.success).toBe(false);
  });
});

describe("updateGoalSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateGoalSchema.safeParse({ id: "goal-1", title: "Updated Title" });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "goal-1",
      title: "Updated",
      description: "New desc",
      status: GoalStatus.Active,
      priority: GoalPriority.High,
      visibility: "private" as const,
      timeframe: GoalTimeframe.Weekly,
      targetDate: "2026-06-01T00:00:00.000Z",
      startDate: null,
      parentGoalId: null,
      tags: ["updated"],
      color: "#000000",
      confidence: 0.5,
      progress: 75,
      sortOrder: 1,
    };
    const result = updateGoalSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateGoalSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateGoalSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status enum", () => {
    const result = updateGoalSchema.safeParse({ id: "goal-1", status: "in_progress" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum", () => {
    const result = updateGoalSchema.safeParse({ id: "goal-1", priority: "critical" });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range", () => {
    const result = updateGoalSchema.safeParse({ id: "goal-1", progress: 150 });
    expect(result.success).toBe(false);
  });

  it("fails with confidence out of range", () => {
    const result = updateGoalSchema.safeParse({ id: "goal-1", confidence: 1.5 });
    expect(result.success).toBe(false);
  });

  it("fails with negative sortOrder", () => {
    const result = updateGoalSchema.safeParse({ id: "goal-1", sortOrder: -1 });
    expect(result.success).toBe(false);
  });
});

describe("createKeyResultSchema", () => {
  it("passes with valid data", () => {
    const result = createKeyResultSchema.safeParse({ goalId: "goal-1", title: "KR Title", targetValue: 100 });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.startValue).toBe(0);
      expect(result.data.currentValue).toBe(0);
      expect(result.data.unit).toBe("count");
    }
  });

  it("passes with all fields", () => {
    const result = createKeyResultSchema.safeParse({
      goalId: "goal-1",
      title: "KR",
      description: "Details",
      startValue: 10,
      targetValue: 90,
      currentValue: 45,
      unit: "percentage",
    });
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createKeyResultSchema.safeParse({ goalId: "goal-1" });
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createKeyResultSchema.safeParse({ goalId: "goal-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails when goalId is missing", () => {
    const result = createKeyResultSchema.safeParse({ title: "KR", targetValue: 100 });
    expect(result.success).toBe(false);
  });

  it("fails with negative targetValue", () => {
    const result = createKeyResultSchema.safeParse({ goalId: "goal-1", title: "KR", targetValue: -1 });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createKeyResultSchema.safeParse({ goalId: "goal-1", title: "x".repeat(201), targetValue: 100 });
    expect(result.success).toBe(false);
  });
});

describe("createMilestoneSchema", () => {
  it("passes with valid data", () => {
    const result = createMilestoneSchema.safeParse({ goalId: "goal-1", title: "Milestone" });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const result = createMilestoneSchema.safeParse({
      goalId: "goal-1",
      title: "M1",
      description: "Desc",
      dueDate: "2026-06-01T00:00:00.000Z",
    });
    expect(result.success).toBe(true);
  });

  it("fails when goalId is missing", () => {
    const result = createMilestoneSchema.safeParse({ title: "M1" });
    expect(result.success).toBe(false);
  });

  it("fails when title is missing", () => {
    const result = createMilestoneSchema.safeParse({ goalId: "goal-1" });
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createMilestoneSchema.safeParse({ goalId: "goal-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid dueDate format", () => {
    const result = createMilestoneSchema.safeParse({ goalId: "goal-1", title: "M1", dueDate: "bad-date" });
    expect(result.success).toBe(false);
  });
});

describe("goalFiltersSchema", () => {
  it("passes with empty object", () => {
    const result = goalFiltersSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("passes with all filter fields", () => {
    const result = goalFiltersSchema.safeParse({
      status: [GoalStatus.Active, GoalStatus.Draft],
      priority: [GoalPriority.High],
      timeframe: [GoalTimeframe.Quarterly],
      tags: ["dev"],
      search: "keyword",
      isOverdue: true,
      isCompleted: false,
    });
    expect(result.success).toBe(true);
  });

  it("fails with invalid status value in array", () => {
    const result = goalFiltersSchema.safeParse({ status: ["invalid_status"] });
    expect(result.success).toBe(false);
  });

  it("fails with non-boolean isOverdue", () => {
    const result = goalFiltersSchema.safeParse({ isOverdue: "yes" });
    expect(result.success).toBe(false);
  });
});

describe("goalSortSchema", () => {
  it("applies defaults for empty input", () => {
    const result = goalSortSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.field).toBe("createdAt");
      expect(result.data.direction).toBe("desc");
    }
  });

  it("passes with valid sort config", () => {
    const result = goalSortSchema.safeParse({ field: "priority", direction: "asc" });
    expect(result.success).toBe(true);
  });

  it("fails with invalid field", () => {
    const result = goalSortSchema.safeParse({ field: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid direction", () => {
    const result = goalSortSchema.safeParse({ field: "title", direction: "sideways" });
    expect(result.success).toBe(false);
  });
});
