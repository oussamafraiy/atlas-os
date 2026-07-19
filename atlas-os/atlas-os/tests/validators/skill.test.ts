import { describe, it, expect } from "vitest";
import {
  createSkillSchema,
  updateSkillSchema,
  skillFiltersSchema,
  skillSortSchema,
} from "@/domains/skills/skill.schema";
import { SkillLevel, SkillCategory } from "@/domains/skills/skill.types";

describe("createSkillSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("TypeScript");
      expect(result.data.category).toBe(SkillCategory.Other);
      expect(result.data.level).toBe(SkillLevel.Beginner);
      expect(result.data.progress).toBe(0);
      expect(result.data.tags).toEqual([]);
      expect(result.data.linkedKnowledgeIds).toEqual([]);
      expect(result.data.linkedTaskIds).toEqual([]);
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      name: "React",
      description: "Frontend library",
      category: SkillCategory.Frontend,
      level: SkillLevel.Intermediate,
      progress: 50,
      tags: ["ui", "components"],
      linkedKnowledgeIds: ["knowledge-1"],
      linkedTaskIds: ["task-1"],
    };
    const result = createSkillSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when name is missing", () => {
    const result = createSkillSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when name is empty", () => {
    const result = createSkillSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });

  it("fails when name exceeds 200 characters", () => {
    const result = createSkillSchema.safeParse({ name: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid category enum value", () => {
    const result = createSkillSchema.safeParse({ name: "Skill", category: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid level enum value", () => {
    const result = createSkillSchema.safeParse({ name: "Skill", level: "novice" });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range (negative)", () => {
    const result = createSkillSchema.safeParse({ name: "Skill", progress: -1 });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range (above 100)", () => {
    const result = createSkillSchema.safeParse({ name: "Skill", progress: 101 });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 2000 characters", () => {
    const result = createSkillSchema.safeParse({ name: "Skill", description: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createSkillSchema.safeParse({ name: "Skill", tags });
    expect(result.success).toBe(false);
  });

  it("fails when a tag exceeds 50 characters", () => {
    const result = createSkillSchema.safeParse({ name: "Skill", tags: ["x".repeat(51)] });
    expect(result.success).toBe(false);
  });
});

describe("updateSkillSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", name: "Updated Skill" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", level: SkillLevel.Advanced });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", description: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "skill-1",
      name: "Updated Skill",
      description: "New description",
      category: SkillCategory.Backend,
      level: SkillLevel.Intermediate,
      progress: 75,
      tags: ["updated"],
      linkedKnowledgeIds: ["knowledge-1"],
      linkedTaskIds: ["task-1"],
    };
    const result = updateSkillSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateSkillSchema.safeParse({ name: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateSkillSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty name when provided", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", name: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid category enum", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", category: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid level enum", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", level: "novice" });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", progress: 150 });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = updateSkillSchema.safeParse({ id: "skill-1", tags });
    expect(result.success).toBe(false);
  });
});

describe("skillFiltersSchema", () => {
  it("passes with empty object", () => {
    const result = skillFiltersSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("passes with all filter fields", () => {
    const result = skillFiltersSchema.safeParse({
      category: [SkillCategory.Frontend, SkillCategory.Backend],
      level: [SkillLevel.Intermediate, SkillLevel.Advanced],
      tags: ["react"],
      search: "keyword",
    });
    expect(result.success).toBe(true);
  });

  it("fails with invalid category value in array", () => {
    const result = skillFiltersSchema.safeParse({ category: ["invalid"] });
    expect(result.success).toBe(false);
  });

  it("fails with invalid level value in array", () => {
    const result = skillFiltersSchema.safeParse({ level: ["unknown"] });
    expect(result.success).toBe(false);
  });
});

describe("skillSortSchema", () => {
  it("applies defaults for empty input", () => {
    const result = skillSortSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.field).toBe("createdAt");
      expect(result.data.direction).toBe("desc");
    }
  });

  it("passes with valid sort config", () => {
    const result = skillSortSchema.safeParse({ field: "progress", direction: "asc" });
    expect(result.success).toBe(true);
  });

  it("fails with invalid field", () => {
    const result = skillSortSchema.safeParse({ field: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid direction", () => {
    const result = skillSortSchema.safeParse({ field: "name", direction: "sideways" });
    expect(result.success).toBe(false);
  });
});
