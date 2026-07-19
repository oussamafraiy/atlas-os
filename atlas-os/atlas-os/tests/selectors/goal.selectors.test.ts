import { describe, it, expect } from "vitest";
import {
  toGoalSummary,
  filterGoals,
  sortGoals,
  computeProgress,
  buildGoalTree,
  getOverdueGoals,
  getGoalsByTimeframe,
  countByStatus,
} from "@/domains/goals/goal.selectors";
import { GoalStatus, GoalPriority, GoalVisibility, GoalTimeframe } from "@/domains/goals/goal.types";
import type { Goal, KeyResult } from "@/domains/goals/goal.types";

function createMockGoal(overrides?: Partial<Goal>): Goal {
  return {
    id: "goal-01",
    userId: "user-1",
    title: "Test Goal",
    description: "A description",
    status: GoalStatus.Active,
    priority: GoalPriority.Medium,
    visibility: GoalVisibility.Private,
    timeframe: GoalTimeframe.Quarterly,
    targetDate: "2026-12-31T00:00:00.000Z",
    completedAt: null,
    startDate: "2026-01-01T00:00:00.000Z",
    progress: 50,
    confidence: 0.8,
    parentGoalId: null,
    sortOrder: 0,
    tags: ["test", "demo"],
    color: "#ff0000",
    keyResults: [],
    milestones: [],
    notes: [],
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

function createMockKeyResult(overrides?: Partial<KeyResult>): KeyResult {
  return {
    id: "kr-1",
    goalId: "goal-01",
    title: "Key Result 1",
    description: null,
    currentValue: 50,
    startValue: 0,
    targetValue: 100,
    unit: "percentage",
    status: "in_progress" as const,
    sortOrder: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    ...overrides,
  };
}

describe("toGoalSummary", () => {
  it("maps all fields from Goal to GoalSummary", () => {
    const goal = createMockGoal({
      keyResults: [createMockKeyResult(), createMockKeyResult({ id: "kr-2" })],
      milestones: [
        { id: "ms-1", goalId: "goal-01", title: "M1", description: null, dueDate: null, status: "achieved" as const, achievedAt: "2026-03-01T00:00:00.000Z", createdAt: "", updatedAt: "", deletedAt: null, deletedBy: null },
        { id: "ms-2", goalId: "goal-01", title: "M2", description: null, dueDate: null, status: "pending" as const, achievedAt: null, createdAt: "", updatedAt: "", deletedAt: null, deletedBy: null },
      ],
      notes: [
        { id: "n-1", goalId: "goal-01", content: "Note", type: "reflection", createdAt: "", updatedAt: "" },
      ],
    });

    const summary = toGoalSummary(goal);

    expect(summary.id).toBe(goal.id);
    expect(summary.title).toBe(goal.title);
    expect(summary.status).toBe(goal.status);
    expect(summary.priority).toBe(goal.priority);
    expect(summary.timeframe).toBe(goal.timeframe);
    expect(summary.progress).toBe(goal.progress);
    expect(summary.confidence).toBe(goal.confidence);
    expect(summary.targetDate).toBe(goal.targetDate);
    expect(summary.tags).toEqual(goal.tags);
    expect(summary.color).toBe(goal.color);
    expect(summary.keyResultCount).toBe(2);
    expect(summary.milestoneCount).toBe(2);
    expect(summary.completedMilestoneCount).toBe(1);
    expect(summary.noteCount).toBe(1);
    expect(summary.createdAt).toBe(goal.createdAt);
    expect(summary.updatedAt).toBe(goal.updatedAt);
  });

  it("handles zero milestones and key results", () => {
    const goal = createMockGoal();
    const summary = toGoalSummary(goal);
    expect(summary.keyResultCount).toBe(0);
    expect(summary.milestoneCount).toBe(0);
    expect(summary.completedMilestoneCount).toBe(0);
    expect(summary.noteCount).toBe(0);
  });
});

describe("filterGoals", () => {
  const goals = [
    createMockGoal({ id: "g1", status: GoalStatus.Active, priority: GoalPriority.High, timeframe: GoalTimeframe.Quarterly, tags: ["dev"], title: "Alpha", targetDate: "2025-01-01T00:00:00.000Z" }),
    createMockGoal({ id: "g2", status: GoalStatus.Completed, priority: GoalPriority.Low, timeframe: GoalTimeframe.Monthly, tags: ["design"], title: "Beta", targetDate: "2026-12-31T00:00:00.000Z" }),
    createMockGoal({ id: "g3", status: GoalStatus.Draft, priority: GoalPriority.Urgent, timeframe: GoalTimeframe.Weekly, tags: ["dev", "docs"], title: "Gamma", targetDate: null }),
    createMockGoal({ id: "g4", status: GoalStatus.Active, priority: GoalPriority.Medium, timeframe: GoalTimeframe.Yearly, tags: [], title: "Delta searchable", targetDate: "2024-01-01T00:00:00.000Z", description: "findable desc" }),
    createMockGoal({ id: "g5", status: GoalStatus.Archived, priority: GoalPriority.High, timeframe: GoalTimeframe.Quarterly, tags: ["dev"], title: "Epsilon", targetDate: "2024-06-01T00:00:00.000Z" }),
  ];

  it("returns all goals when filters is empty", () => {
    const result = filterGoals(goals, {});
    expect(result).toHaveLength(5);
  });

  it("filters by status", () => {
    const result = filterGoals(goals, { status: [GoalStatus.Active] });
    expect(result).toHaveLength(2);
    expect(result.every((g) => g.status === GoalStatus.Active)).toBe(true);
  });

  it("filters by multiple statuses", () => {
    const result = filterGoals(goals, { status: [GoalStatus.Active, GoalStatus.Draft] });
    expect(result).toHaveLength(3);
  });

  it("filters by priority", () => {
    const result = filterGoals(goals, { priority: [GoalPriority.High] });
    expect(result).toHaveLength(2);
  });

  it("filters by timeframe", () => {
    const result = filterGoals(goals, { timeframe: [GoalTimeframe.Quarterly] });
    expect(result).toHaveLength(2);
  });

  it("filters by tags (any match)", () => {
    const result = filterGoals(goals, { tags: ["design"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("g2");
  });

  it("filters by search in title", () => {
    const result = filterGoals(goals, { search: "Alpha" });
    expect(result).toHaveLength(1);
  });

  it("filters by search in description", () => {
    const result = filterGoals(goals, { search: "findable" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("g4");
  });

  it("filters by search case-insensitively", () => {
    const result = filterGoals(goals, { search: "DELTA" });
    expect(result).toHaveLength(1);
  });

  it("filters isCompleted", () => {
    const result = filterGoals(goals, { isCompleted: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("g2");
  });

  it("filters isOverdue (only excludes Completed)", () => {
    const result = filterGoals(goals, { isOverdue: true });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((g) => g.status !== GoalStatus.Completed)).toBe(true);
    expect(result.some((g) => g.status === GoalStatus.Archived)).toBe(true);
  });

  it("filters by multiple criteria together", () => {
    const result = filterGoals(goals, { status: [GoalStatus.Active], priority: [GoalPriority.High] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("g1");
  });

  it("matches search by title when description is undefined", () => {
    const result = filterGoals(
      [createMockGoal({ id: "g9", title: "Titled", description: undefined })],
      { search: "Titled" }
    );
    expect(result).toHaveLength(1);
  });

  it("excludes isOverdue goals with a future targetDate", () => {
    const futureDate = "2099-12-31T00:00:00.000Z";
    const result = filterGoals(
      [createMockGoal({ id: "g10", status: GoalStatus.Active, targetDate: futureDate })],
      { isOverdue: true }
    );
    expect(result).toHaveLength(0);
  });
});

describe("sortGoals", () => {
  const baseDate = "2026-01-01T00:00:00.000Z";
  const goals = [
    createMockGoal({ id: "g1", title: "Beta", createdAt: baseDate, updatedAt: baseDate, priority: GoalPriority.Low, progress: 10, targetDate: "2026-06-01T00:00:00.000Z" }),
    createMockGoal({ id: "g2", title: "Alpha", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z", priority: GoalPriority.Urgent, progress: 90, targetDate: "2026-01-01T00:00:00.000Z" }),
    createMockGoal({ id: "g3", title: "Gamma", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-02-01T00:00:00.000Z", priority: GoalPriority.High, progress: 50, targetDate: null }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortGoals(goals, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("g1");
    expect(sorted[2].id).toBe("g3");
  });

  it("sorts by createdAt descending", () => {
    const sorted = sortGoals(goals, { field: "createdAt", direction: "desc" });
    expect(sorted[0].id).toBe("g3");
    expect(sorted[2].id).toBe("g1");
  });

  it("sorts by updatedAt ascending", () => {
    const sorted = sortGoals(goals, { field: "updatedAt", direction: "asc" });
    expect(sorted[0].id).toBe("g1");
    expect(sorted[2].id).toBe("g2");
  });

  it("sorts by targetDate ascending (nulls last)", () => {
    const sorted = sortGoals(goals, { field: "targetDate", direction: "asc" });
    expect(sorted[0].id).toBe("g2");
    expect(sorted[2].id).toBe("g3");
    expect(sorted[2].targetDate).toBeNull();
  });

  it("sorts by targetDate descending (nulls last)", () => {
    const sorted = sortGoals(goals, { field: "targetDate", direction: "desc" });
    expect(sorted[0].id).toBe("g1");
    expect(sorted[2].id).toBe("g3");
  });

  it("sorts by priority ascending (urgent first)", () => {
    const sorted = sortGoals(goals, { field: "priority", direction: "asc" });
    expect(sorted[0].id).toBe("g2");
    expect(sorted[1].id).toBe("g3");
    expect(sorted[2].id).toBe("g1");
  });

  it("sorts by priority descending", () => {
    const sorted = sortGoals(goals, { field: "priority", direction: "desc" });
    expect(sorted[0].id).toBe("g1");
    expect(sorted[2].id).toBe("g2");
  });

  it("sorts by progress ascending", () => {
    const sorted = sortGoals(goals, { field: "progress", direction: "asc" });
    expect(sorted[0].id).toBe("g1");
    expect(sorted[2].id).toBe("g2");
  });

  it("sorts by title ascending", () => {
    const sorted = sortGoals(goals, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("g2");
    expect(sorted[1].id).toBe("g1");
    expect(sorted[2].id).toBe("g3");
  });

  it("does not mutate the original array", () => {
    const original = [...goals];
    sortGoals(goals, { field: "title", direction: "asc" });
    expect(goals).toEqual(original);
  });

  it("returns 0 for an unknown sort field (default case)", () => {
    const sorted = sortGoals(goals, { field: "unknownField" as never, direction: "asc" });
    expect(sorted).toHaveLength(3);
  });
});

describe("computeProgress", () => {
  it("returns 0 for empty key results", () => {
    expect(computeProgress([])).toBe(0);
  });

  it("computes progress from key results", () => {
    const krs = [
      createMockKeyResult({ currentValue: 50, startValue: 0, targetValue: 100 }),
      createMockKeyResult({ id: "kr-2", currentValue: 25, startValue: 0, targetValue: 100 }),
    ];
    const progress = computeProgress(krs);
    expect(progress).toBe(38);
  });

  it("handles key result with range <= 0 as fully complete", () => {
    const krs = [createMockKeyResult({ currentValue: 5, startValue: 10, targetValue: 10 })];
    expect(computeProgress(krs)).toBe(100);
  });

  it("clamps currentValue to 0..1 range", () => {
    const krs = [
      createMockKeyResult({ currentValue: -10, startValue: 0, targetValue: 100 }),
      createMockKeyResult({ id: "kr-2", currentValue: 200, startValue: 0, targetValue: 100 }),
    ];
    const progress = computeProgress(krs);
    expect(progress).toBe(50);
  });

  it("rounds to nearest integer", () => {
    const krs = [
      createMockKeyResult({ currentValue: 33, startValue: 0, targetValue: 100 }),
    ];
    expect(computeProgress(krs)).toBe(33);
  });
});

describe("buildGoalTree", () => {
  it("returns empty array for empty list", () => {
    expect(buildGoalTree([])).toEqual([]);
  });

  it("builds flat tree when no parentGoalId", () => {
    const goals = [createMockGoal({ id: "g1" }), createMockGoal({ id: "g2" })];
    const tree = buildGoalTree(goals);
    expect(tree).toHaveLength(2);
    expect(tree[0].children).toEqual([]);
  });

  it("builds nested tree with parent-child relationships", () => {
    const goals = [
      createMockGoal({ id: "parent", title: "Parent" }),
      createMockGoal({ id: "child1", parentGoalId: "parent", title: "Child 1" }),
      createMockGoal({ id: "child2", parentGoalId: "parent", title: "Child 2" }),
    ];
    const tree = buildGoalTree(goals);
    expect(tree).toHaveLength(1);
    expect(tree[0].goal.id).toBe("parent");
    expect(tree[0].children).toHaveLength(2);
    expect(tree[0].children[0].goal.id).toBe("child1");
    expect(tree[0].children[1].goal.id).toBe("child2");
  });

  it("treats orphan parentGoalId as root", () => {
    const goals = [createMockGoal({ id: "orphan", parentGoalId: "nonexistent" })];
    const tree = buildGoalTree(goals);
    expect(tree).toHaveLength(1);
    expect(tree[0].goal.id).toBe("orphan");
  });

  it("supports multi-level nesting", () => {
    const goals = [
      createMockGoal({ id: "g1" }),
      createMockGoal({ id: "g2", parentGoalId: "g1" }),
      createMockGoal({ id: "g3", parentGoalId: "g2" }),
    ];
    const tree = buildGoalTree(goals);
    expect(tree).toHaveLength(1);
    expect(tree[0].goal.id).toBe("g1");
    expect(tree[0].children).toHaveLength(1);
    expect(tree[0].children[0].children).toHaveLength(1);
    expect(tree[0].children[0].children[0].goal.id).toBe("g3");
  });
});

describe("getOverdueGoals", () => {
  const futureDate = "2099-12-31T00:00:00.000Z";
  const pastDate = "2020-01-01T00:00:00.000Z";

  it("returns goals with past targetDate and not completed/archived", () => {
    const goals = [
      createMockGoal({ id: "g1", status: GoalStatus.Active, targetDate: pastDate }),
      createMockGoal({ id: "g2", status: GoalStatus.Draft, targetDate: pastDate }),
    ];
    const overdue = getOverdueGoals(goals);
    expect(overdue).toHaveLength(2);
  });

  it("excludes completed goals", () => {
    const goals = [createMockGoal({ id: "g1", status: GoalStatus.Completed, targetDate: pastDate })];
    expect(getOverdueGoals(goals)).toHaveLength(0);
  });

  it("excludes archived goals", () => {
    const goals = [createMockGoal({ id: "g1", status: GoalStatus.Archived, targetDate: pastDate })];
    expect(getOverdueGoals(goals)).toHaveLength(0);
  });

  it("excludes goals with no targetDate", () => {
    const goals = [createMockGoal({ id: "g1", targetDate: null })];
    expect(getOverdueGoals(goals)).toHaveLength(0);
  });

  it("excludes goals with future targetDate", () => {
    const goals = [createMockGoal({ id: "g1", targetDate: futureDate })];
    expect(getOverdueGoals(goals)).toHaveLength(0);
  });
});

describe("getGoalsByTimeframe", () => {
  it("filters goals by timeframe", () => {
    const goals = [
      createMockGoal({ id: "g1", timeframe: GoalTimeframe.Quarterly }),
      createMockGoal({ id: "g2", timeframe: GoalTimeframe.Monthly }),
      createMockGoal({ id: "g3", timeframe: GoalTimeframe.Quarterly }),
    ];
    expect(getGoalsByTimeframe(goals, GoalTimeframe.Quarterly)).toHaveLength(2);
  });

  it("returns empty when no match", () => {
    const goals = [createMockGoal({ timeframe: GoalTimeframe.Weekly })];
    expect(getGoalsByTimeframe(goals, GoalTimeframe.Yearly)).toHaveLength(0);
  });
});

describe("countByStatus", () => {
  it("counts goals per status", () => {
    const goals = [
      createMockGoal({ id: "g1", status: GoalStatus.Active }),
      createMockGoal({ id: "g2", status: GoalStatus.Active }),
      createMockGoal({ id: "g3", status: GoalStatus.Completed }),
      createMockGoal({ id: "g4", status: GoalStatus.Draft }),
    ];
    const counts = countByStatus(goals);
    expect(counts[GoalStatus.Active]).toBe(2);
    expect(counts[GoalStatus.Completed]).toBe(1);
    expect(counts[GoalStatus.Draft]).toBe(1);
    expect(counts[GoalStatus.Paused]).toBe(0);
    expect(counts[GoalStatus.Archived]).toBe(0);
  });

  it("returns zero for all statuses when empty", () => {
    const counts = countByStatus([]);
    for (const status of Object.values(GoalStatus)) {
      expect(counts[status]).toBe(0);
    }
  });
});

describe("goal selectors edge branches", () => {
  it("isOverdue filter excludes goals without a targetDate", () => {
    const goals = [
      createMockGoal({ id: "g1", targetDate: null, status: GoalStatus.Active }),
      createMockGoal({ id: "g2", targetDate: "2020-01-01T00:00:00.000Z", status: GoalStatus.Active }),
    ];
    const result = filterGoals(goals, { isOverdue: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("g2");
  });

  it("isOverdue filter excludes completed goals with past targetDate", () => {
    const goals = [createMockGoal({ id: "g1", targetDate: "2020-01-01T00:00:00.000Z", status: GoalStatus.Completed })];
    expect(filterGoals(goals, { isOverdue: true })).toHaveLength(0);
  });

  it("search returns false on undefined description when title does not match", () => {
    const goals = [createMockGoal({ id: "g1", title: "Alpha", description: undefined })];
    expect(filterGoals(goals, { search: "zzz" })).toHaveLength(0);
  });

  it("sortGoals by targetDate returns 0 when both lack targetDate", () => {
    const sorted = sortGoals(
      [createMockGoal({ id: "a", targetDate: null }), createMockGoal({ id: "b", targetDate: null })],
      { field: "targetDate", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });

  it("sortGoals by targetDate pushes missing targetDate last", () => {
    const sorted = sortGoals(
      [createMockGoal({ id: "a", targetDate: null }), createMockGoal({ id: "b", targetDate: "2026-01-01T00:00:00.000Z" })],
      { field: "targetDate", direction: "asc" }
    );
    expect(sorted[0].id).toBe("b");
  });

  it("sortGoals uses fallback order for unknown priority", () => {
    const sorted = sortGoals(
      [
        createMockGoal({ id: "a", priority: "weird" as GoalPriority }),
        createMockGoal({ id: "b", priority: GoalPriority.High }),
      ],
      { field: "priority", direction: "asc" }
    );
    expect(sorted[0].id).toBe("b");
  });

  it("sortGoals default case returns 0 for unknown field", () => {
    const sorted = sortGoals(
      [createMockGoal({ id: "a" }), createMockGoal({ id: "b" })],
      // @ts-expect-error testing default branch
      { field: "unknown", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });
});
