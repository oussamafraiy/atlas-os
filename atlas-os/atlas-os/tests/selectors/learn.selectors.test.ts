import { describe, it, expect } from "vitest";
import {
  toKnowledgeSummary,
  toSkillSummary,
  filterKnowledgeItems,
  filterSkills,
  sortKnowledgeItems,
  sortSkills,
  getKnowledgeStats,
  getSkillStats,
} from "@/domains/learn/learn.selectors";
import type { KnowledgeItem, Skill } from "@/domains/learn/learn.types";
import { KnowledgeStatus, KnowledgeType, KnowledgePriority, ProficiencyLevel } from "@/domains/learn/learn.types";

function createMockKnowledgeItem(overrides?: Partial<KnowledgeItem>): KnowledgeItem {
  return {
    id: "ki-01",
    userId: "user-1",
    title: "Rust Book",
    description: "Learning Rust",
    type: KnowledgeType.Book,
    url: "https://example.com/rust",
    tags: ["rust", "systems"],
    status: KnowledgeStatus.Reading,
    priority: KnowledgePriority.High,
    progress: 45,
    notes: null,
    estimatedMinutes: 1200,
    actualMinutes: 540,
    source: "online",
    author: "Author Name",
    skillIds: ["skill-1"],
    completedAt: null,
    sortOrder: 0,
    createdAt: "2026-07-01T00:00:00.000Z",
    updatedAt: "2026-07-10T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

function createMockSkill(overrides?: Partial<Skill>): Skill {
  return {
    id: "skill-01",
    userId: "user-1",
    name: "Rust Programming",
    description: "Systems programming in Rust",
    category: "backend",
    proficiency: ProficiencyLevel.Intermediate,
    targetProficiency: ProficiencyLevel.Advanced,
    progress: 35,
    tags: ["rust", "systems"],
    color: "#ff5722",
    knowledgeItemIds: ["ki-01", "ki-02"],
    notes: null,
    startedAt: "2026-06-01T00:00:00.000Z",
    completedAt: null,
    sortOrder: 0,
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-07-10T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

describe("toKnowledgeSummary", () => {
  it("maps all fields from KnowledgeItem to KnowledgeSummary", () => {
    const item = createMockKnowledgeItem();
    const summary = toKnowledgeSummary(item);
    expect(summary.id).toBe(item.id);
    expect(summary.title).toBe(item.title);
    expect(summary.type).toBe(item.type);
    expect(summary.status).toBe(item.status);
    expect(summary.priority).toBe(item.priority);
    expect(summary.progress).toBe(item.progress);
    expect(summary.tags).toEqual(item.tags);
    expect(summary.estimatedMinutes).toBe(item.estimatedMinutes);
    expect(summary.actualMinutes).toBe(item.actualMinutes);
    expect(summary.source).toBe(item.source);
    expect(summary.author).toBe(item.author);
    expect(summary.createdAt).toBe(item.createdAt);
    expect(summary.updatedAt).toBe(item.updatedAt);
  });

  it("handles null optional fields", () => {
    const item = createMockKnowledgeItem({ estimatedMinutes: null, actualMinutes: null, source: null, author: null });
    const summary = toKnowledgeSummary(item);
    expect(summary.estimatedMinutes).toBeNull();
    expect(summary.actualMinutes).toBeNull();
    expect(summary.source).toBeNull();
    expect(summary.author).toBeNull();
  });

  it("handles unread status", () => {
    const item = createMockKnowledgeItem({ status: KnowledgeStatus.Unread });
    const summary = toKnowledgeSummary(item);
    expect(summary.status).toBe(KnowledgeStatus.Unread);
  });
});

describe("toSkillSummary", () => {
  it("maps all fields from Skill to SkillSummary", () => {
    const skill = createMockSkill();
    const summary = toSkillSummary(skill);
    expect(summary.id).toBe(skill.id);
    expect(summary.name).toBe(skill.name);
    expect(summary.category).toBe(skill.category);
    expect(summary.proficiency).toBe(skill.proficiency);
    expect(summary.targetProficiency).toBe(skill.targetProficiency);
    expect(summary.progress).toBe(skill.progress);
    expect(summary.tags).toEqual(skill.tags);
    expect(summary.color).toBe(skill.color);
    expect(summary.knowledgeItemCount).toBe(skill.knowledgeItemIds.length);
    expect(summary.startedAt).toBe(skill.startedAt);
    expect(summary.completedAt).toBe(skill.completedAt);
    expect(summary.createdAt).toBe(skill.createdAt);
    expect(summary.updatedAt).toBe(skill.updatedAt);
  });

  it("handles completed skill", () => {
    const skill = createMockSkill({ completedAt: "2026-07-15T00:00:00.000Z" });
    const summary = toSkillSummary(skill);
    expect(summary.completedAt).toBe("2026-07-15T00:00:00.000Z");
  });

  it("handles skill with zero knowledge items", () => {
    const skill = createMockSkill({ knowledgeItemIds: [] });
    const summary = toSkillSummary(skill);
    expect(summary.knowledgeItemCount).toBe(0);
  });

  it("handles null color", () => {
    const skill = createMockSkill({ color: null });
    const summary = toSkillSummary(skill);
    expect(summary.color).toBeNull();
  });
});

describe("filterKnowledgeItems", () => {
  const items = [
    createMockKnowledgeItem({ id: "i1", type: KnowledgeType.Book, status: KnowledgeStatus.Reading, priority: KnowledgePriority.High, tags: ["rust"], title: "Rust Book" }),
    createMockKnowledgeItem({ id: "i2", type: KnowledgeType.Video, status: KnowledgeStatus.Completed, priority: KnowledgePriority.Medium, tags: ["typescript"], title: "TS Tutorial", description: "Video tutorial" }),
    createMockKnowledgeItem({ id: "i3", type: KnowledgeType.Article, status: KnowledgeStatus.Unread, priority: KnowledgePriority.Low, tags: ["rust"], title: "Async Rust", description: "Async concepts" }),
    createMockKnowledgeItem({ id: "i4", type: KnowledgeType.Course, status: KnowledgeStatus.Archived, priority: KnowledgePriority.Critical, tags: ["devops"], title: "Docker Course", description: "Docker deep dive" }),
  ];

  it("returns all items when filters is empty", () => {
    expect(filterKnowledgeItems(items, {})).toHaveLength(4);
  });

  it("filters by type", () => {
    const result = filterKnowledgeItems(items, { type: [KnowledgeType.Book] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i1");
  });

  it("filters by multiple types", () => {
    const result = filterKnowledgeItems(items, { type: [KnowledgeType.Book, KnowledgeType.Video] });
    expect(result).toHaveLength(2);
  });

  it("filters by status", () => {
    const result = filterKnowledgeItems(items, { status: [KnowledgeStatus.Unread] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i3");
  });

  it("filters by priority", () => {
    const result = filterKnowledgeItems(items, { priority: [KnowledgePriority.Critical] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i4");
  });

  it("filters by tags (any match)", () => {
    const result = filterKnowledgeItems(items, { tags: ["typescript"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i2");
  });

  it("filters by search in title", () => {
    const result = filterKnowledgeItems(items, { search: "Docker" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i4");
  });

  it("filters by search in description", () => {
    const result = filterKnowledgeItems(items, { search: "Learning Rust" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i1");
  });

  it("filters by search case-insensitively", () => {
    const result = filterKnowledgeItems(items, { search: "tutorial" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i2");
  });

  it("filters by isUnread", () => {
    const result = filterKnowledgeItems(items, { isUnread: true });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i3");
  });

  it("combines multiple filters", () => {
    const result = filterKnowledgeItems(items, { tags: ["rust"], status: [KnowledgeStatus.Unread] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("i3");
  });

  it("returns empty array when no items match", () => {
    const result = filterKnowledgeItems(items, { search: "nonexistent" });
    expect(result).toHaveLength(0);
  });
});

describe("filterSkills", () => {
  const skills = [
    createMockSkill({ id: "s1", name: "Rust", category: "backend", proficiency: ProficiencyLevel.Intermediate, tags: ["rust"] }),
    createMockSkill({ id: "s2", name: "TypeScript", category: "frontend", proficiency: ProficiencyLevel.Advanced, tags: ["typescript"], description: "Frontend TS" }),
    createMockSkill({ id: "s3", name: "Docker", category: "devops", proficiency: ProficiencyLevel.Beginner, tags: ["devops", "containers"], description: "Containerization" }),
  ];

  it("returns all skills when filters is empty", () => {
    expect(filterSkills(skills, {})).toHaveLength(3);
  });

  it("filters by category", () => {
    const result = filterSkills(skills, { category: ["backend"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("filters by multiple categories", () => {
    const result = filterSkills(skills, { category: ["backend", "frontend"] });
    expect(result).toHaveLength(2);
  });

  it("filters by proficiency", () => {
    const result = filterSkills(skills, { proficiency: [ProficiencyLevel.Beginner] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s3");
  });

  it("filters by tags (any match)", () => {
    const result = filterSkills(skills, { tags: ["containers"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s3");
  });

  it("filters by search in name", () => {
    const result = filterSkills(skills, { search: "TypeScript" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s2");
  });

  it("filters by search in description", () => {
    const result = filterSkills(skills, { search: "systems programming" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("combines multiple filters", () => {
    const result = filterSkills(skills, { category: ["devops"], tags: ["devops"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s3");
  });

  it("returns empty array when no skills match", () => {
    const result = filterSkills(skills, { search: "nonexistent" });
    expect(result).toHaveLength(0);
  });
});

describe("sortKnowledgeItems", () => {
  const items = [
    createMockKnowledgeItem({ id: "i1", title: "Beta", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-06-01T00:00:00.000Z", priority: KnowledgePriority.Low, progress: 20 }),
    createMockKnowledgeItem({ id: "i2", title: "Alpha", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z", priority: KnowledgePriority.High, progress: 80 }),
    createMockKnowledgeItem({ id: "i3", title: "Gamma", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z", priority: KnowledgePriority.Critical, progress: 50 }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortKnowledgeItems(items, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("i2");
    expect(sorted[2].id).toBe("i1");
  });

  it("sorts by updatedAt descending", () => {
    const sorted = sortKnowledgeItems(items, { field: "updatedAt", direction: "desc" });
    expect(sorted[0].id).toBe("i1");
    expect(sorted[2].id).toBe("i2");
  });

  it("sorts by priority ascending (critical first)", () => {
    const sorted = sortKnowledgeItems(items, { field: "priority", direction: "asc" });
    expect(sorted[0].id).toBe("i3");
    expect(sorted[1].id).toBe("i2");
    expect(sorted[2].id).toBe("i1");
  });

  it("sorts by priority descending", () => {
    const sorted = sortKnowledgeItems(items, { field: "priority", direction: "desc" });
    expect(sorted[0].id).toBe("i1");
    expect(sorted[1].id).toBe("i2");
    expect(sorted[2].id).toBe("i3");
  });

  it("sorts by progress ascending", () => {
    const sorted = sortKnowledgeItems(items, { field: "progress", direction: "asc" });
    expect(sorted[0].id).toBe("i1");
    expect(sorted[2].id).toBe("i2");
  });

  it("sorts by title ascending", () => {
    const sorted = sortKnowledgeItems(items, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("i2");
    expect(sorted[1].id).toBe("i1");
    expect(sorted[2].id).toBe("i3");
  });

  it("does not mutate original array", () => {
    const original = [...items];
    sortKnowledgeItems(items, { field: "title", direction: "asc" });
    expect(items).toEqual(original);
  });
});

describe("sortSkills", () => {
  const skills = [
    createMockSkill({ id: "s1", name: "Zebra", createdAt: "2026-03-01T00:00:00.000Z", progress: 20 }),
    createMockSkill({ id: "s2", name: "Alpha", createdAt: "2026-01-01T00:00:00.000Z", progress: 80 }),
    createMockSkill({ id: "s3", name: "Gamma", createdAt: "2026-02-01T00:00:00.000Z", progress: 50 }),
  ];

  it("sorts by name ascending", () => {
    const sorted = sortSkills(skills, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[1].id).toBe("s3");
    expect(sorted[2].id).toBe("s1");
  });

  it("sorts by progress descending", () => {
    const sorted = sortSkills(skills, { field: "progress", direction: "desc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[2].id).toBe("s1");
  });

  it("sorts by createdAt ascending", () => {
    const sorted = sortSkills(skills, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[2].id).toBe("s1");
  });
});

describe("getKnowledgeStats", () => {
  it("counts items by status excluding deleted", () => {
    const items = [
      createMockKnowledgeItem({ id: "i1", status: KnowledgeStatus.Unread }),
      createMockKnowledgeItem({ id: "i2", status: KnowledgeStatus.Reading }),
      createMockKnowledgeItem({ id: "i3", status: KnowledgeStatus.Completed }),
      createMockKnowledgeItem({ id: "i4", status: KnowledgeStatus.Archived }),
      createMockKnowledgeItem({ id: "i5", status: KnowledgeStatus.Unread, deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getKnowledgeStats(items);
    expect(stats.total).toBe(4);
    expect(stats.unread).toBe(1);
    expect(stats.reading).toBe(1);
    expect(stats.completed).toBe(1);
    expect(stats.archived).toBe(1);
  });

  it("returns zeros for empty array", () => {
    const stats = getKnowledgeStats([]);
    expect(stats).toEqual({ total: 0, unread: 0, reading: 0, completed: 0, archived: 0 });
  });

  it("handles all items deleted", () => {
    const items = [
      createMockKnowledgeItem({ id: "i1", status: KnowledgeStatus.Unread, deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getKnowledgeStats(items);
    expect(stats.total).toBe(0);
    expect(stats.unread).toBe(0);
  });
});

describe("getSkillStats", () => {
  it("counts total, active, and mastered skills", () => {
    const skills = [
      createMockSkill({ id: "s1", proficiency: ProficiencyLevel.Expert, completedAt: null }),
      createMockSkill({ id: "s2", proficiency: ProficiencyLevel.Beginner, completedAt: null }),
      createMockSkill({ id: "s3", proficiency: ProficiencyLevel.Advanced, completedAt: "2026-07-15T00:00:00.000Z" }),
      createMockSkill({ id: "s4", proficiency: ProficiencyLevel.Intermediate, deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getSkillStats(skills);
    expect(stats.total).toBe(3);
    expect(stats.active).toBe(2);
    expect(stats.mastered).toBe(1);
  });

  it("returns zeros for empty array", () => {
    const stats = getSkillStats([]);
    expect(stats).toEqual({ total: 0, active: 0, mastered: 0 });
  });

  it("handles all deleted skills", () => {
    const skills = [
      createMockSkill({ id: "s1", deletedAt: "2026-07-20T00:00:00.000Z" }),
    ];
    const stats = getSkillStats(skills);
    expect(stats.total).toBe(0);
    expect(stats.active).toBe(0);
    expect(stats.mastered).toBe(0);
  });
});

describe("learn selectors edge branches", () => {
  it("sortKnowledgeItems default case returns 0 for unknown field", () => {
    const items = [createMockKnowledgeItem({ id: "i1" }), createMockKnowledgeItem({ id: "i2" })];
    const sorted = sortKnowledgeItems(
      items,
      // @ts-expect-error testing default branch
      { field: "unknown", direction: "asc" }
    );
    expect(sorted).toHaveLength(2);
  });

  it("sortKnowledgeItems uses fallback order for unknown priority", () => {
    const items = [
      createMockKnowledgeItem({ id: "i1", priority: "weird" as KnowledgePriority }),
      createMockKnowledgeItem({ id: "i2", priority: KnowledgePriority.High }),
    ];
    const sorted = sortKnowledgeItems(items, { field: "priority", direction: "asc" });
    expect(sorted[0].id).toBe("i2");
  });

  it("sortSkills by priority uses fallback order (no skill priority)", () => {
    const skills = [createMockSkill({ id: "s1" }), createMockSkill({ id: "s2" })];
    const sorted = sortSkills(skills, { field: "priority", direction: "asc" });
    expect(sorted).toHaveLength(2);
  });

  it("filterKnowledgeItems search on undefined description when title does not match", () => {
    const items = [createMockKnowledgeItem({ id: "i1", title: "Alpha", description: undefined })];
    expect(filterKnowledgeItems(items, { search: "zzz" })).toHaveLength(0);
  });

  it("filterSkills search on undefined description when name does not match", () => {
    const skills = [createMockSkill({ id: "s1", name: "Alpha", description: undefined })];
    expect(filterSkills(skills, { search: "zzz" })).toHaveLength(0);
  });
});
