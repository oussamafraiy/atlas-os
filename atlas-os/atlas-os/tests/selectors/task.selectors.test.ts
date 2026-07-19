import { describe, it, expect } from "vitest";
import {
  toTaskSummary,
  filterTasks,
  sortTasks,
  countByStatus,
  groupByStatus,
} from "@/domains/tasks/task.selectors";
import type { Task } from "@/domains/tasks/task.types";

function createMockTask(overrides?: Partial<Task>): Task {
  return {
    id: "task-01",
    userId: "user-1",
    projectId: "proj-1",
    title: "Test Task",
    description: "A description",
    status: "todo",
    priority: "medium",
    dueDate: "2026-12-31T00:00:00.000Z",
    completedAt: null,
    tags: ["frontend", "bug"],
    sortOrder: 0,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

describe("toTaskSummary", () => {
  it("maps all fields from Task to TaskSummary", () => {
    const task = createMockTask();
    const summary = toTaskSummary(task);

    expect(summary.id).toBe(task.id);
    expect(summary.title).toBe(task.title);
    expect(summary.status).toBe(task.status);
    expect(summary.priority).toBe(task.priority);
    expect(summary.dueDate).toBe(task.dueDate);
    expect(summary.tags).toEqual(task.tags);
    expect(summary.projectName).toBeNull();
    expect(summary.createdAt).toBe(task.createdAt);
    expect(summary.updatedAt).toBe(task.updatedAt);
  });

  it("includes projectName when provided", () => {
    const task = createMockTask();
    const summary = toTaskSummary(task, "My Project");
    expect(summary.projectName).toBe("My Project");
  });

  it("handles projectName null", () => {
    const task = createMockTask();
    const summary = toTaskSummary(task, null);
    expect(summary.projectName).toBeNull();
  });

  it("handles undefined projectName", () => {
    const task = createMockTask();
    const summary = toTaskSummary(task);
    expect(summary.projectName).toBeNull();
  });

  it("handles task without projectId", () => {
    const task = createMockTask({ projectId: null });
    const summary = toTaskSummary(task, null);
    expect(summary.projectName).toBeNull();
  });
});

describe("filterTasks", () => {
  const tasks = [
    createMockTask({ id: "t1", status: "todo", priority: "high", tags: ["frontend"], projectId: "proj-1", title: "Alpha", dueDate: "2025-01-01T00:00:00.000Z" }),
    createMockTask({ id: "t2", status: "done", priority: "low", tags: ["backend"], projectId: "proj-2", title: "Beta", dueDate: "2026-12-31T00:00:00.000Z" }),
    createMockTask({ id: "t3", status: "doing", priority: "medium", tags: ["frontend", "docs"], projectId: null, title: "Gamma", dueDate: null }),
    createMockTask({ id: "t4", status: "todo", priority: "high", tags: [], projectId: "proj-1", title: "Delta searchable", description: "findable desc" }),
  ];

  it("returns all tasks when filters is empty", () => {
    expect(filterTasks(tasks, {})).toHaveLength(4);
  });

  it("filters by status", () => {
    const result = filterTasks(tasks, { status: ["todo"] });
    expect(result).toHaveLength(2);
    expect(result.every((t) => t.status === "todo")).toBe(true);
  });

  it("filters by multiple statuses", () => {
    const result = filterTasks(tasks, { status: ["todo", "doing"] });
    expect(result).toHaveLength(3);
  });

  it("filters by priority", () => {
    const result = filterTasks(tasks, { priority: ["high"] });
    expect(result).toHaveLength(2);
  });

  it("filters by projectId", () => {
    const result = filterTasks(tasks, { projectId: ["proj-1"] });
    expect(result).toHaveLength(2);
  });

  it("filters by multiple projectIds", () => {
    const result = filterTasks(tasks, { projectId: ["proj-1", "proj-2"] });
    expect(result).toHaveLength(3);
  });

  it("filters by tags (any match)", () => {
    const result = filterTasks(tasks, { tags: ["backend"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t2");
  });

  it("filters by search in title", () => {
    const result = filterTasks(tasks, { search: "Alpha" });
    expect(result).toHaveLength(1);
  });

  it("filters by search in description", () => {
    const result = filterTasks(tasks, { search: "findable" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t4");
  });

  it("filters by search in tags", () => {
    const result = filterTasks(tasks, { search: "backend" });
    expect(result).toHaveLength(1);
  });

  it("filters by search case-insensitively", () => {
    const result = filterTasks(tasks, { search: "DELTA" });
    expect(result).toHaveLength(1);
  });

  it("filters isOverdue", () => {
    const result = filterTasks(tasks, { isOverdue: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("t1");
  });

  it("excludes done tasks from isOverdue", () => {
    const doneOverdue = createMockTask({ id: "t5", status: "done", dueDate: "2020-01-01T00:00:00.000Z" });
    const result = filterTasks([...tasks, doneOverdue], { isOverdue: true });
    expect(result.find((t) => t.id === "t5")).toBeUndefined();
  });

  it("excludes tasks without dueDate from isOverdue", () => {
    const result = filterTasks(tasks, { isOverdue: true });
    expect(result.find((t) => t.id === "t3")).toBeUndefined();
  });

  it("combines multiple filters", () => {
    const result = filterTasks(tasks, { status: ["todo"], priority: ["high"] });
    expect(result).toHaveLength(2);
  });
});

describe("sortTasks", () => {
  const tasks = [
    createMockTask({ id: "t1", title: "Beta", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z", priority: "low", dueDate: "2026-06-01T00:00:00.000Z" }),
    createMockTask({ id: "t2", title: "Alpha", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z", priority: "high", dueDate: "2026-01-01T00:00:00.000Z" }),
    createMockTask({ id: "t3", title: "Gamma", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-02-01T00:00:00.000Z", priority: "medium", dueDate: null }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortTasks(tasks, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("t1");
    expect(sorted[2].id).toBe("t3");
  });

  it("sorts by createdAt descending", () => {
    const sorted = sortTasks(tasks, { field: "createdAt", direction: "desc" });
    expect(sorted[0].id).toBe("t3");
    expect(sorted[2].id).toBe("t1");
  });

  it("sorts by updatedAt ascending", () => {
    const sorted = sortTasks(tasks, { field: "updatedAt", direction: "asc" });
    expect(sorted[0].id).toBe("t1");
    expect(sorted[2].id).toBe("t2");
  });

  it("sorts by dueDate ascending (nulls last)", () => {
    const sorted = sortTasks(tasks, { field: "dueDate", direction: "asc" });
    expect(sorted[0].id).toBe("t2");
    expect(sorted[2].id).toBe("t3");
    expect(sorted[2].dueDate).toBeNull();
  });

  it("sorts by dueDate descending (nulls last)", () => {
    const sorted = sortTasks(tasks, { field: "dueDate", direction: "desc" });
    expect(sorted[0].id).toBe("t1");
    expect(sorted[2].id).toBe("t3");
  });

  it("sorts by priority ascending (high first)", () => {
    const sorted = sortTasks(tasks, { field: "priority", direction: "asc" });
    expect(sorted[0].id).toBe("t2");
    expect(sorted[1].id).toBe("t3");
    expect(sorted[2].id).toBe("t1");
  });

  it("sorts by priority descending", () => {
    const sorted = sortTasks(tasks, { field: "priority", direction: "desc" });
    expect(sorted[0].id).toBe("t1");
    expect(sorted[2].id).toBe("t2");
  });

  it("sorts by title ascending", () => {
    const sorted = sortTasks(tasks, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("t2");
    expect(sorted[1].id).toBe("t1");
    expect(sorted[2].id).toBe("t3");
  });

  it("does not mutate the original array", () => {
    const original = [...tasks];
    sortTasks(tasks, { field: "title", direction: "asc" });
    expect(tasks).toEqual(original);
  });
});

describe("countByStatus", () => {
  it("counts tasks per status", () => {
    const tasks = [
      createMockTask({ id: "t1", status: "todo" }),
      createMockTask({ id: "t2", status: "todo" }),
      createMockTask({ id: "t3", status: "doing" }),
      createMockTask({ id: "t4", status: "done" }),
    ];
    const counts = countByStatus(tasks);
    expect(counts.todo).toBe(2);
    expect(counts.doing).toBe(1);
    expect(counts.done).toBe(1);
  });

  it("returns zero for all statuses when empty", () => {
    const counts = countByStatus([]);
    expect(counts).toEqual({ todo: 0, doing: 0, done: 0 });
  });
});

describe("groupByStatus", () => {
  it("groups tasks into todo, doing, done", () => {
    const tasks = [
      createMockTask({ id: "t1", status: "todo" }),
      createMockTask({ id: "t2", status: "todo" }),
      createMockTask({ id: "t3", status: "doing" }),
      createMockTask({ id: "t4", status: "done" }),
    ];
    const grouped = groupByStatus(tasks);
    expect(grouped.todo).toHaveLength(2);
    expect(grouped.doing).toHaveLength(1);
    expect(grouped.done).toHaveLength(1);
  });

  it("returns empty arrays for statuses with no tasks", () => {
    const tasks = [createMockTask({ id: "t1", status: "todo" })];
    const grouped = groupByStatus(tasks);
    expect(grouped.todo).toHaveLength(1);
    expect(grouped.doing).toHaveLength(0);
    expect(grouped.done).toHaveLength(0);
  });

  it("returns empty groups for empty input", () => {
    const grouped = groupByStatus([]);
    expect(grouped.todo).toEqual([]);
    expect(grouped.doing).toEqual([]);
    expect(grouped.done).toEqual([]);
  });
});

describe("task selectors edge branches", () => {
  it("sortTasks default case returns 0 for unknown field", () => {
    const tasks = [createMockTask({ id: "t1" }), createMockTask({ id: "t2" })];
    const sorted = sortTasks(
      tasks,
      // @ts-expect-error testing default branch
      { field: "unknown", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });

  it("sortTasks by dueDate handles both null", () => {
    const sorted = sortTasks(
      [createMockTask({ id: "t1", dueDate: null }), createMockTask({ id: "t2", dueDate: null })],
      { field: "dueDate", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });

  it("sortTasks by dueDate pushes missing dueDate last", () => {
    const sorted = sortTasks(
      [createMockTask({ id: "t1", dueDate: null }), createMockTask({ id: "t2", dueDate: "2026-01-01T00:00:00.000Z" })],
      { field: "dueDate", direction: "asc" }
    );
    expect(sorted[0].id).toBe("t2");
  });

  it("sortTasks by priority uses fallback for unknown priority", () => {
    const sorted = sortTasks(
      [createMockTask({ id: "t1", priority: "weird" as never }), createMockTask({ id: "t2", priority: "high" })],
      { field: "priority", direction: "asc" }
    );
    expect(sorted[0].id).toBe("t2");
  });

  it("countByStatus counts unknown statuses via fallback", () => {
    const tasks = [createMockTask({ id: "t1", status: "archived" as never })];
    const counts = countByStatus(tasks);
    expect(counts.archived as unknown as number).toBe(1);
  });

  it("toTaskSummary falls back to null projectName", () => {
    const summary = toTaskSummary(createMockTask({ id: "t1", projectId: null }));
    expect(summary.projectName).toBeNull();
  });
});
