import { describe, it, expect } from "vitest";
import {
  toProjectSummary,
  filterProjects,
  sortProjects,
  getOverdueProjects,
  countByStatus,
} from "@/domains/projects/project.selectors";
import { ProjectStatus, ProjectPriority } from "@/domains/projects/project.types";
import type { Project } from "@/domains/projects/project.types";

function createMockProject(overrides?: Partial<Project>): Project {
  return {
    id: "proj-01",
    userId: "user-1",
    goalId: null,
    title: "Test Project",
    description: "A description",
    status: ProjectStatus.Active,
    priority: ProjectPriority.Medium,
    targetDate: "2026-12-31T00:00:00.000Z",
    completedAt: null,
    startDate: "2026-01-01T00:00:00.000Z",
    progress: 50,
    confidence: 0.8,
    sortOrder: 0,
    tags: ["frontend", "api"],
    color: "#00ff00",
    taskCount: 10,
    completedTaskCount: 5,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

describe("toProjectSummary", () => {
  it("maps all fields from Project to ProjectSummary", () => {
    const project = createMockProject();
    const summary = toProjectSummary(project);

    expect(summary.id).toBe(project.id);
    expect(summary.title).toBe(project.title);
    expect(summary.status).toBe(project.status);
    expect(summary.priority).toBe(project.priority);
    expect(summary.progress).toBe(project.progress);
    expect(summary.confidence).toBe(project.confidence);
    expect(summary.targetDate).toBe(project.targetDate);
    expect(summary.tags).toEqual(project.tags);
    expect(summary.color).toBe(project.color);
    expect(summary.taskCount).toBe(10);
    expect(summary.completedTaskCount).toBe(5);
    expect(summary.createdAt).toBe(project.createdAt);
    expect(summary.updatedAt).toBe(project.updatedAt);
  });

  it("maps null color and targetDate correctly", () => {
    const project = createMockProject({ color: null, targetDate: null });
    const summary = toProjectSummary(project);
    expect(summary.color).toBeNull();
    expect(summary.targetDate).toBeNull();
  });
});

describe("filterProjects", () => {
  const projects = [
    createMockProject({ id: "p1", status: ProjectStatus.Active, priority: ProjectPriority.High, tags: ["frontend"], title: "Alpha", targetDate: "2025-01-01T00:00:00.000Z" }),
    createMockProject({ id: "p2", status: ProjectStatus.Completed, priority: ProjectPriority.Low, tags: ["backend"], title: "Beta", targetDate: "2026-12-31T00:00:00.000Z" }),
    createMockProject({ id: "p3", status: ProjectStatus.Planning, priority: ProjectPriority.Urgent, tags: ["frontend", "docs"], title: "Gamma", targetDate: null }),
    createMockProject({ id: "p4", status: ProjectStatus.Active, priority: ProjectPriority.Medium, tags: [], title: "Delta searchable", description: "findable desc" }),
    createMockProject({ id: "p5", status: ProjectStatus.Cancelled, priority: ProjectPriority.High, tags: ["frontend"], title: "Epsilon", targetDate: "2024-01-01T00:00:00.000Z" }),
  ];

  it("returns all projects when filters is empty", () => {
    expect(filterProjects(projects, {})).toHaveLength(5);
  });

  it("filters by status", () => {
    const result = filterProjects(projects, { status: [ProjectStatus.Active] });
    expect(result).toHaveLength(2);
    expect(result.every((p) => p.status === ProjectStatus.Active)).toBe(true);
  });

  it("filters by multiple statuses", () => {
    const result = filterProjects(projects, { status: [ProjectStatus.Active, ProjectStatus.Planning] });
    expect(result).toHaveLength(3);
  });

  it("filters by priority", () => {
    const result = filterProjects(projects, { priority: [ProjectPriority.High] });
    expect(result).toHaveLength(2);
  });

  it("filters by tags (any match)", () => {
    const result = filterProjects(projects, { tags: ["backend"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("p2");
  });

  it("filters by search in title", () => {
    const result = filterProjects(projects, { search: "Alpha" });
    expect(result).toHaveLength(1);
  });

  it("filters by search in description", () => {
    const result = filterProjects(projects, { search: "findable" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("p4");
  });

  it("filters by search case-insensitively", () => {
    const result = filterProjects(projects, { search: "DELTA" });
    expect(result).toHaveLength(1);
  });

  it("filters isCompleted", () => {
    const result = filterProjects(projects, { isCompleted: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("p2");
  });

  it("filters isOverdue (only excludes Completed)", () => {
    const result = filterProjects(projects, { isOverdue: true });
    expect(result.length).toBeGreaterThan(0);
    expect(result.every((p) => p.status !== ProjectStatus.Completed)).toBe(true);
    expect(result.some((p) => p.status === ProjectStatus.Cancelled)).toBe(true);
  });

  it("combines multiple filters", () => {
    const result = filterProjects(projects, { status: [ProjectStatus.Active], priority: [ProjectPriority.High] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("p1");
  });

  it("matches search by title when description is undefined", () => {
    const result = filterProjects(
      [createMockProject({ id: "p9", title: "Titled", description: undefined })],
      { search: "Titled" }
    );
    expect(result).toHaveLength(1);
  });

  it("excludes isOverdue projects with a future targetDate", () => {
    const futureDate = "2099-12-31T00:00:00.000Z";
    const result = filterProjects(
      [createMockProject({ id: "p10", status: ProjectStatus.Active, targetDate: futureDate })],
      { isOverdue: true }
    );
    expect(result).toHaveLength(0);
  });
});

describe("sortProjects", () => {
  const baseDate = "2026-01-01T00:00:00.000Z";
  const projects = [
    createMockProject({ id: "p1", title: "Beta", createdAt: baseDate, updatedAt: baseDate, priority: ProjectPriority.Low, progress: 10, targetDate: "2026-06-01T00:00:00.000Z" }),
    createMockProject({ id: "p2", title: "Alpha", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z", priority: ProjectPriority.Urgent, progress: 90, targetDate: "2026-01-01T00:00:00.000Z" }),
    createMockProject({ id: "p3", title: "Gamma", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-02-01T00:00:00.000Z", priority: ProjectPriority.High, progress: 50, targetDate: null }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortProjects(projects, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("p1");
    expect(sorted[2].id).toBe("p3");
  });

  it("sorts by createdAt descending", () => {
    const sorted = sortProjects(projects, { field: "createdAt", direction: "desc" });
    expect(sorted[0].id).toBe("p3");
    expect(sorted[2].id).toBe("p1");
  });

  it("sorts by updatedAt ascending", () => {
    const sorted = sortProjects(projects, { field: "updatedAt", direction: "asc" });
    expect(sorted[0].id).toBe("p1");
    expect(sorted[2].id).toBe("p2");
  });

  it("sorts by targetDate ascending (nulls last)", () => {
    const sorted = sortProjects(projects, { field: "targetDate", direction: "asc" });
    expect(sorted[0].id).toBe("p2");
    expect(sorted[2].id).toBe("p3");
    expect(sorted[2].targetDate).toBeNull();
  });

  it("sorts by targetDate descending (nulls last)", () => {
    const sorted = sortProjects(projects, { field: "targetDate", direction: "desc" });
    expect(sorted[0].id).toBe("p1");
    expect(sorted[2].id).toBe("p3");
  });

  it("sorts by priority ascending (urgent first)", () => {
    const sorted = sortProjects(projects, { field: "priority", direction: "asc" });
    expect(sorted[0].id).toBe("p2");
    expect(sorted[1].id).toBe("p3");
    expect(sorted[2].id).toBe("p1");
  });

  it("sorts by progress ascending", () => {
    const sorted = sortProjects(projects, { field: "progress", direction: "asc" });
    expect(sorted[0].id).toBe("p1");
    expect(sorted[2].id).toBe("p2");
  });

  it("sorts by title ascending", () => {
    const sorted = sortProjects(projects, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("p2");
    expect(sorted[1].id).toBe("p1");
    expect(sorted[2].id).toBe("p3");
  });

  it("does not mutate the original array", () => {
    const original = [...projects];
    sortProjects(projects, { field: "title", direction: "asc" });
    expect(projects).toEqual(original);
  });

  it("returns 0 for an unknown sort field (default case)", () => {
    const sorted = sortProjects(projects, { field: "unknownField" as never, direction: "asc" });
    expect(sorted).toHaveLength(3);
  });
});

describe("getOverdueProjects", () => {
  const pastDate = "2020-01-01T00:00:00.000Z";
  const futureDate = "2099-12-31T00:00:00.000Z";

  it("returns projects with past targetDate and not completed/cancelled", () => {
    const projects = [
      createMockProject({ id: "p1", status: ProjectStatus.Active, targetDate: pastDate }),
      createMockProject({ id: "p2", status: ProjectStatus.Planning, targetDate: pastDate }),
    ];
    expect(getOverdueProjects(projects)).toHaveLength(2);
  });

  it("excludes completed projects", () => {
    const projects = [createMockProject({ id: "p1", status: ProjectStatus.Completed, targetDate: pastDate })];
    expect(getOverdueProjects(projects)).toHaveLength(0);
  });

  it("excludes cancelled projects", () => {
    const projects = [createMockProject({ id: "p1", status: ProjectStatus.Cancelled, targetDate: pastDate })];
    expect(getOverdueProjects(projects)).toHaveLength(0);
  });

  it("excludes projects with no targetDate", () => {
    const projects = [createMockProject({ id: "p1", targetDate: null })];
    expect(getOverdueProjects(projects)).toHaveLength(0);
  });

  it("excludes projects with future targetDate", () => {
    const projects = [createMockProject({ id: "p1", targetDate: futureDate })];
    expect(getOverdueProjects(projects)).toHaveLength(0);
  });
});

describe("countByStatus", () => {
  it("counts projects per status", () => {
    const projects = [
      createMockProject({ id: "p1", status: ProjectStatus.Active }),
      createMockProject({ id: "p2", status: ProjectStatus.Active }),
      createMockProject({ id: "p3", status: ProjectStatus.Completed }),
      createMockProject({ id: "p4", status: ProjectStatus.Planning }),
    ];
    const counts = countByStatus(projects);
    expect(counts[ProjectStatus.Active]).toBe(2);
    expect(counts[ProjectStatus.Completed]).toBe(1);
    expect(counts[ProjectStatus.Planning]).toBe(1);
    expect(counts[ProjectStatus.Paused]).toBe(0);
    expect(counts[ProjectStatus.Cancelled]).toBe(0);
  });

  it("returns zero for all statuses when empty", () => {
    const counts = countByStatus([]);
    for (const status of Object.values(ProjectStatus)) {
      expect(counts[status]).toBe(0);
    }
  });
});

describe("project selectors edge branches", () => {
  it("isOverdue filter excludes projects without a targetDate", () => {
    const projects = [
      createMockProject({ id: "p1", targetDate: null, status: ProjectStatus.Active }),
      createMockProject({ id: "p2", targetDate: "2020-01-01T00:00:00.000Z", status: ProjectStatus.Active }),
    ];
    const result = filterProjects(projects, { isOverdue: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("p2");
  });

  it("isOverdue filter excludes completed projects with past targetDate", () => {
    const projects = [createMockProject({ id: "p1", targetDate: "2020-01-01T00:00:00.000Z", status: ProjectStatus.Completed })];
    expect(filterProjects(projects, { isOverdue: true })).toHaveLength(0);
  });

  it("search returns false on undefined description when title does not match", () => {
    const projects = [createMockProject({ id: "p1", title: "Alpha", description: undefined })];
    expect(filterProjects(projects, { search: "zzz" })).toHaveLength(0);
  });

  it("sortProjects by targetDate returns 0 when both lack targetDate", () => {
    const sorted = sortProjects(
      [createMockProject({ id: "a", targetDate: null }), createMockProject({ id: "b", targetDate: null })],
      { field: "targetDate", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });

  it("sortProjects by targetDate pushes missing targetDate last", () => {
    const sorted = sortProjects(
      [createMockProject({ id: "a", targetDate: null }), createMockProject({ id: "b", targetDate: "2026-01-01T00:00:00.000Z" })],
      { field: "targetDate", direction: "asc" }
    );
    expect(sorted[0].id).toBe("b");
  });

  it("sortProjects uses fallback order for unknown priority", () => {
    const sorted = sortProjects(
      [
        createMockProject({ id: "a", priority: "weird" as ProjectPriority }),
        createMockProject({ id: "b", priority: ProjectPriority.High }),
      ],
      { field: "priority", direction: "asc" }
    );
    expect(sorted[0].id).toBe("b");
  });

  it("sortProjects default case returns 0 for unknown field", () => {
    const sorted = sortProjects(
      [createMockProject({ id: "a" }), createMockProject({ id: "b" })],
      // @ts-expect-error testing default branch
      { field: "unknown", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });
});
