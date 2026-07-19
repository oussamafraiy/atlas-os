import { describe, it, expect } from "vitest";
import {
  createKnowledgeItemSchema,
  updateKnowledgeItemSchema,
  createSkillSchema,
  updateSkillSchema,
} from "@/domains/learn/learn.schema";
import {
  KnowledgeType,
  KnowledgeStatus,
  KnowledgePriority,
  ProficiencyLevel,
} from "@/domains/learn/learn.types";

describe("createKnowledgeItemSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Learn Zod" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("Learn Zod");
      expect(result.data.type).toBe(KnowledgeType.Article);
      expect(result.data.priority).toBe(KnowledgePriority.Medium);
      expect(result.data.tags).toEqual([]);
      expect(result.data.skillIds).toEqual([]);
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Full Knowledge Item",
      description: "A detailed description",
      type: KnowledgeType.Book,
      url: "https://example.com/book",
      tags: ["programming", "zod"],
      priority: KnowledgePriority.High,
      notes: "Some notes",
      estimatedMinutes: 120,
      source: "Online",
      author: "John Doe",
      skillIds: ["skill-1"],
    };
    const result = createKnowledgeItemSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createKnowledgeItemSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 200 characters", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 2000 characters", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Valid", description: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid type enum value", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", type: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid priority enum value", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", priority: "urgent" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid url format", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", url: "not-a-url" });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", tags });
    expect(result.success).toBe(false);
  });

  it("fails when notes exceeds 10000 characters", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", notes: "x".repeat(10001) });
    expect(result.success).toBe(false);
  });

  it("fails with negative estimatedMinutes", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", estimatedMinutes: -1 });
    expect(result.success).toBe(false);
  });

  it("fails when source exceeds 200 characters", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", source: "x".repeat(201) });
    expect(result.success).toBe(false);
  });

  it("fails when author exceeds 200 characters", () => {
    const result = createKnowledgeItemSchema.safeParse({ title: "Item", author: "x".repeat(201) });
    expect(result.success).toBe(false);
  });
});

describe("updateKnowledgeItemSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", title: "Updated Item" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", status: KnowledgeStatus.Completed });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", description: null, url: null, notes: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "item-1",
      title: "Updated",
      description: "New desc",
      type: KnowledgeType.Video,
      url: "https://example.com/video",
      tags: ["updated"],
      status: KnowledgeStatus.Completed,
      priority: KnowledgePriority.High,
      progress: 75,
      notes: "Some notes",
      estimatedMinutes: 60,
      actualMinutes: 55,
      source: "YouTube",
      author: "Jane",
      skillIds: ["skill-1"],
      sortOrder: 1,
    };
    const result = updateKnowledgeItemSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateKnowledgeItemSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid type enum", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", type: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status enum", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", status: "unknown" });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", progress: 150 });
    expect(result.success).toBe(false);
  });

  it("fails with negative sortOrder", () => {
    const result = updateKnowledgeItemSchema.safeParse({ id: "item-1", sortOrder: -1 });
    expect(result.success).toBe(false);
  });
});

describe("createSkillSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "Programming" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("TypeScript");
      expect(result.data.category).toBe("Programming");
      expect(result.data.targetProficiency).toBe(ProficiencyLevel.Intermediate);
      expect(result.data.tags).toEqual([]);
      expect(result.data.color).toBeNull();
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      name: "React",
      description: "Frontend library",
      category: "Frontend",
      targetProficiency: ProficiencyLevel.Advanced,
      tags: ["ui", "components"],
      color: "#61dafb",
      notes: "Learning hooks",
    };
    const result = createSkillSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when name is missing", () => {
    const result = createSkillSchema.safeParse({ category: "Programming" });
    expect(result.success).toBe(false);
  });

  it("fails when name is empty", () => {
    const result = createSkillSchema.safeParse({ name: "", category: "Programming" });
    expect(result.success).toBe(false);
  });

  it("fails when name exceeds 200 characters", () => {
    const result = createSkillSchema.safeParse({ name: "x".repeat(201), category: "Programming" });
    expect(result.success).toBe(false);
  });

  it("fails when category is missing", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript" });
    expect(result.success).toBe(false);
  });

  it("fails when category is empty", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "" });
    expect(result.success).toBe(false);
  });

  it("fails when category exceeds 100 characters", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "x".repeat(101) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid targetProficiency enum", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "Programming", targetProficiency: "master" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "Programming", color: "blue" });
    expect(result.success).toBe(false);
  });

  it("fails when description exceeds 2000 characters", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "Programming", description: "x".repeat(2001) });
    expect(result.success).toBe(false);
  });

  it("fails when notes exceeds 10000 characters", () => {
    const result = createSkillSchema.safeParse({ name: "TypeScript", category: "Programming", notes: "x".repeat(10001) });
    expect(result.success).toBe(false);
  });
});

describe("updateSkillSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", name: "Updated Skill" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", proficiency: ProficiencyLevel.Advanced });
    expect(result.success).toBe(true);
  });

  it("passes with nullable fields set to null", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", description: null, color: null, notes: null });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "skill-1",
      name: "Updated Skill",
      description: "New description",
      category: "Backend",
      proficiency: ProficiencyLevel.Intermediate,
      targetProficiency: ProficiencyLevel.Expert,
      progress: 50,
      tags: ["updated"],
      color: "#000000",
      knowledgeItemIds: ["item-1"],
      notes: "Some notes",
      sortOrder: 2,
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

  it("fails with invalid proficiency enum", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", proficiency: "novice" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid targetProficiency enum", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", targetProficiency: "novice" });
    expect(result.success).toBe(false);
  });

  it("fails with progress out of range", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", progress: 150 });
    expect(result.success).toBe(false);
  });

  it("fails with negative sortOrder", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", sortOrder: -1 });
    expect(result.success).toBe(false);
  });

  it("fails with invalid color format", () => {
    const result = updateSkillSchema.safeParse({ id: "skill-1", color: "abc" });
    expect(result.success).toBe(false);
  });
});
