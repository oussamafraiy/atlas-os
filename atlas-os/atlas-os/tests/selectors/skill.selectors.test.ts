import { describe, it, expect } from "vitest";
import {
  toSkillSummary,
  filterSkills,
  sortSkills,
} from "@/domains/skills/skill.selectors";
import type { Skill } from "@/domains/skills/skill.types";
import { SkillLevel, SkillCategory } from "@/domains/skills/skill.types";

function createMockSkill(overrides?: Partial<Skill>): Skill {
  return {
    id: "skill-01",
    userId: "user-1",
    name: "TypeScript",
    description: "TypeScript development",
    category: SkillCategory.Frontend,
    level: SkillLevel.Advanced,
    progress: 75,
    tags: ["typescript", "frontend"],
    linkedKnowledgeIds: ["kn-1", "kn-2"],
    linkedTaskIds: ["task-1"],
    roadmap: [
      { id: "rm-1", skillId: "skill-01", title: "Basics", description: null, completed: true, sortOrder: 0 },
      { id: "rm-2", skillId: "skill-01", title: "Advanced Types", description: null, completed: false, sortOrder: 1 },
    ],
    practiceHistory: [
      { id: "ph-1", skillId: "skill-01", date: "2026-07-15", duration: 60, notes: "Good session", type: "practice" },
    ],
    notes: [],
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-07-15T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

describe("toSkillSummary", () => {
  it("maps all fields from Skill to SkillSummary", () => {
    const skill = createMockSkill();
    const summary = toSkillSummary(skill);
    expect(summary.id).toBe(skill.id);
    expect(summary.name).toBe(skill.name);
    expect(summary.category).toBe(skill.category);
    expect(summary.level).toBe(skill.level);
    expect(summary.progress).toBe(skill.progress);
    expect(summary.tags).toEqual(skill.tags);
    expect(summary.roadmapCompleted).toBe(1);
    expect(summary.roadmapTotal).toBe(2);
    expect(summary.practiceCount).toBe(1);
    expect(summary.createdAt).toBe(skill.createdAt);
    expect(summary.updatedAt).toBe(skill.updatedAt);
  });

  it("counts roadmap completed items correctly", () => {
    const skill = createMockSkill({
      roadmap: [
        { id: "rm-1", skillId: "s1", title: "A", description: null, completed: true, sortOrder: 0 },
        { id: "rm-2", skillId: "s1", title: "B", description: null, completed: true, sortOrder: 1 },
        { id: "rm-3", skillId: "s1", title: "C", description: null, completed: false, sortOrder: 2 },
      ],
    });
    const summary = toSkillSummary(skill);
    expect(summary.roadmapCompleted).toBe(2);
    expect(summary.roadmapTotal).toBe(3);
  });

  it("handles empty roadmap", () => {
    const skill = createMockSkill({ roadmap: [] });
    const summary = toSkillSummary(skill);
    expect(summary.roadmapCompleted).toBe(0);
    expect(summary.roadmapTotal).toBe(0);
  });

  it("handles empty practice history", () => {
    const skill = createMockSkill({ practiceHistory: [] });
    const summary = toSkillSummary(skill);
    expect(summary.practiceCount).toBe(0);
  });

  it("handles beginner level skill", () => {
    const skill = createMockSkill({ level: SkillLevel.Beginner, progress: 10 });
    const summary = toSkillSummary(skill);
    expect(summary.level).toBe(SkillLevel.Beginner);
    expect(summary.progress).toBe(10);
  });
});

describe("filterSkills", () => {
  const skills = [
    createMockSkill({ id: "s1", name: "TypeScript", category: SkillCategory.Frontend, level: SkillLevel.Advanced, tags: ["typescript"] }),
    createMockSkill({ id: "s2", name: "Rust", category: SkillCategory.Backend, level: SkillLevel.Intermediate, tags: ["rust", "systems"], description: "Systems level" }),
    createMockSkill({ id: "s3", name: "Docker", category: SkillCategory.DevOps, level: SkillLevel.Beginner, tags: ["devops"], description: "Container orchestration" }),
    createMockSkill({ id: "s4", name: "Figma", category: SkillCategory.Design, level: SkillLevel.Expert, tags: ["design"], description: "UI/UX design" }),
  ];

  it("returns all skills when filters is empty", () => {
    expect(filterSkills(skills, {})).toHaveLength(4);
  });

  it("filters by category", () => {
    const result = filterSkills(skills, { category: [SkillCategory.Frontend] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("filters by multiple categories", () => {
    const result = filterSkills(skills, { category: [SkillCategory.Frontend, SkillCategory.Backend] });
    expect(result).toHaveLength(2);
  });

  it("filters by level", () => {
    const result = filterSkills(skills, { level: [SkillLevel.Beginner] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s3");
  });

  it("filters by multiple levels", () => {
    const result = filterSkills(skills, { level: [SkillLevel.Advanced, SkillLevel.Expert] });
    expect(result).toHaveLength(2);
  });

  it("filters by tags (any match)", () => {
    const result = filterSkills(skills, { tags: ["systems"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s2");
  });

  it("filters by search in name", () => {
    const result = filterSkills(skills, { search: "Rust" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s2");
  });

  it("filters by search in description", () => {
    const result = filterSkills(skills, { search: "UI/UX" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s4");
  });

  it("filters by search case-insensitively", () => {
    const result = filterSkills(skills, { search: "TYPESCRIPT" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s1");
  });

  it("combines category and level filters", () => {
    const result = filterSkills(skills, { category: [SkillCategory.Design], level: [SkillLevel.Expert] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("s4");
  });

  it("returns empty array when no skills match", () => {
    const result = filterSkills(skills, { search: "nonexistent" });
    expect(result).toHaveLength(0);
  });

  it("handles empty skills array", () => {
    expect(filterSkills([], { level: [SkillLevel.Beginner] })).toHaveLength(0);
  });
});

describe("sortSkills", () => {
  const skills = [
    createMockSkill({ id: "s1", name: "Zebra", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-06-01T00:00:00.000Z", progress: 20 }),
    createMockSkill({ id: "s2", name: "Alpha", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z", progress: 80 }),
    createMockSkill({ id: "s3", name: "Gamma", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z", progress: 50 }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortSkills(skills, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[1].id).toBe("s3");
    expect(sorted[2].id).toBe("s1");
  });

  it("sorts by createdAt descending", () => {
    const sorted = sortSkills(skills, { field: "createdAt", direction: "desc" });
    expect(sorted[0].id).toBe("s1");
    expect(sorted[2].id).toBe("s2");
  });

  it("sorts by updatedAt ascending", () => {
    const sorted = sortSkills(skills, { field: "updatedAt", direction: "asc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[2].id).toBe("s1");
  });

  it("sorts by updatedAt descending", () => {
    const sorted = sortSkills(skills, { field: "updatedAt", direction: "desc" });
    expect(sorted[0].id).toBe("s1");
    expect(sorted[2].id).toBe("s2");
  });

  it("sorts by name ascending", () => {
    const sorted = sortSkills(skills, { field: "name", direction: "asc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[1].id).toBe("s3");
    expect(sorted[2].id).toBe("s1");
  });

  it("sorts by name descending", () => {
    const sorted = sortSkills(skills, { field: "name", direction: "desc" });
    expect(sorted[0].id).toBe("s1");
    expect(sorted[2].id).toBe("s2");
  });

  it("sorts by progress ascending", () => {
    const sorted = sortSkills(skills, { field: "progress", direction: "asc" });
    expect(sorted[0].id).toBe("s1");
    expect(sorted[1].id).toBe("s3");
    expect(sorted[2].id).toBe("s2");
  });

  it("sorts by progress descending", () => {
    const sorted = sortSkills(skills, { field: "progress", direction: "desc" });
    expect(sorted[0].id).toBe("s2");
    expect(sorted[2].id).toBe("s1");
  });

  it("does not mutate the original array", () => {
    const original = [...skills];
    sortSkills(skills, { field: "name", direction: "asc" });
    expect(skills).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortSkills([], { field: "createdAt", direction: "asc" })).toEqual([]);
  });

  it("handles default case in switch (unknown field)", () => {
    const sorted = sortSkills(skills, { field: "unknown" as "createdAt", direction: "asc" });
    expect(sorted).toHaveLength(3);
  });
});
