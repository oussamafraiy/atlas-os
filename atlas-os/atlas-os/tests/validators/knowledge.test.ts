import { describe, it, expect } from "vitest";
import {
  createKnowledgeNoteSchema,
  updateKnowledgeNoteSchema,
  knowledgeFiltersSchema,
  knowledgeSortSchema,
} from "@/domains/knowledge/knowledge.schema";
import { KnowledgeStatus, KnowledgeCategory } from "@/domains/knowledge/knowledge.types";

describe("createKnowledgeNoteSchema", () => {
  it("passes with valid minimal data", () => {
    const result = createKnowledgeNoteSchema.safeParse({ title: "My Note" });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.title).toBe("My Note");
      expect(result.data.content).toBe("");
      expect(result.data.category).toBe(KnowledgeCategory.Documentation);
      expect(result.data.tags).toEqual([]);
      expect(result.data.linkedTaskIds).toEqual([]);
    }
  });

  it("passes with all fields filled", () => {
    const data = {
      title: "Full Note",
      content: "Detailed content here",
      category: KnowledgeCategory.Guide,
      tags: ["reference", "howto"],
      linkedTaskIds: ["task-1"],
      linkedProjectIds: ["proj-1"],
      linkedGoalIds: ["goal-1"],
    };
    const result = createKnowledgeNoteSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when title is missing", () => {
    const result = createKnowledgeNoteSchema.safeParse({});
    expect(result.success).toBe(false);
  });

  it("fails when title is empty", () => {
    const result = createKnowledgeNoteSchema.safeParse({ title: "" });
    expect(result.success).toBe(false);
  });

  it("fails when title exceeds 300 characters", () => {
    const result = createKnowledgeNoteSchema.safeParse({ title: "x".repeat(301) });
    expect(result.success).toBe(false);
  });

  it("fails with invalid category enum value", () => {
    const result = createKnowledgeNoteSchema.safeParse({ title: "Note", category: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = createKnowledgeNoteSchema.safeParse({ title: "Note", tags });
    expect(result.success).toBe(false);
  });

  it("fails when a tag exceeds 50 characters", () => {
    const result = createKnowledgeNoteSchema.safeParse({ title: "Note", tags: ["x".repeat(51)] });
    expect(result.success).toBe(false);
  });
});

describe("updateKnowledgeNoteSchema", () => {
  it("passes with valid partial data", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", title: "Updated Note" });
    expect(result.success).toBe(true);
  });

  it("passes with single field update", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", status: KnowledgeStatus.Published });
    expect(result.success).toBe(true);
  });

  it("passes with category update", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", category: KnowledgeCategory.Article });
    expect(result.success).toBe(true);
  });

  it("passes with all fields", () => {
    const data = {
      id: "note-1",
      title: "Updated Note",
      content: "New content",
      category: KnowledgeCategory.Article,
      status: KnowledgeStatus.Archived,
      tags: ["updated"],
      linkedTaskIds: ["task-1"],
      linkedProjectIds: ["proj-1"],
      linkedGoalIds: ["goal-1"],
    };
    const result = updateKnowledgeNoteSchema.safeParse(data);
    expect(result.success).toBe(true);
  });

  it("fails when id is missing", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ title: "Updated" });
    expect(result.success).toBe(false);
  });

  it("fails when id is empty", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "" });
    expect(result.success).toBe(false);
  });

  it("fails with empty title when provided", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", title: "" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid category enum", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", category: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status enum", () => {
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", status: "unknown" });
    expect(result.success).toBe(false);
  });

  it("fails when tags exceed max of 20", () => {
    const tags = Array.from({ length: 21 }, (_, i) => `tag-${i}`);
    const result = updateKnowledgeNoteSchema.safeParse({ id: "note-1", tags });
    expect(result.success).toBe(false);
  });
});

describe("knowledgeFiltersSchema", () => {
  it("passes with empty object", () => {
    const result = knowledgeFiltersSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("passes with all filter fields", () => {
    const result = knowledgeFiltersSchema.safeParse({
      category: [KnowledgeCategory.Article, KnowledgeCategory.Guide],
      status: [KnowledgeStatus.Published],
      tags: ["dev"],
      search: "keyword",
    });
    expect(result.success).toBe(true);
  });

  it("fails with invalid category value in array", () => {
    const result = knowledgeFiltersSchema.safeParse({ category: ["invalid"] });
    expect(result.success).toBe(false);
  });

  it("fails with invalid status value in array", () => {
    const result = knowledgeFiltersSchema.safeParse({ status: ["unknown"] });
    expect(result.success).toBe(false);
  });
});

describe("knowledgeSortSchema", () => {
  it("applies defaults for empty input", () => {
    const result = knowledgeSortSchema.safeParse({});
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.field).toBe("createdAt");
      expect(result.data.direction).toBe("desc");
    }
  });

  it("passes with valid sort config", () => {
    const result = knowledgeSortSchema.safeParse({ field: "title", direction: "asc" });
    expect(result.success).toBe(true);
  });

  it("fails with invalid field", () => {
    const result = knowledgeSortSchema.safeParse({ field: "invalid" });
    expect(result.success).toBe(false);
  });

  it("fails with invalid direction", () => {
    const result = knowledgeSortSchema.safeParse({ field: "title", direction: "sideways" });
    expect(result.success).toBe(false);
  });
});
