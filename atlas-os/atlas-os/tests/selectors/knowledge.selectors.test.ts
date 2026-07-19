import { describe, it, expect } from "vitest";
import {
  toKnowledgeSummary,
  filterKnowledgeNotes,
  sortKnowledgeNotes,
} from "@/domains/knowledge/knowledge.selectors";
import type { KnowledgeNote } from "@/domains/knowledge/knowledge.types";
import { KnowledgeStatus, KnowledgeCategory } from "@/domains/knowledge/knowledge.types";

function createMockNote(overrides?: Partial<KnowledgeNote>): KnowledgeNote {
  return {
    id: "note-01",
    userId: "user-1",
    title: "React Patterns",
    content: "A comprehensive guide to advanced React patterns including render props, compound components, and hooks.",
    category: KnowledgeCategory.Article,
    status: KnowledgeStatus.Published,
    tags: ["react", "frontend"],
    linkedTaskIds: ["task-1"],
    linkedProjectIds: ["proj-1"],
    linkedGoalIds: [],
    createdAt: "2026-07-01T00:00:00.000Z",
    updatedAt: "2026-07-15T00:00:00.000Z",
    deletedAt: null,
    deletedBy: null,
    version: 1,
    ...overrides,
  };
}

describe("toKnowledgeSummary", () => {
  it("maps all fields from KnowledgeNote to KnowledgeSummary", () => {
    const note = createMockNote();
    const summary = toKnowledgeSummary(note);
    expect(summary.id).toBe(note.id);
    expect(summary.title).toBe(note.title);
    expect(summary.category).toBe(note.category);
    expect(summary.status).toBe(note.status);
    expect(summary.tags).toEqual(note.tags);
    expect(summary.linkedTaskCount).toBe(note.linkedTaskIds.length);
    expect(summary.linkedProjectCount).toBe(note.linkedProjectIds.length);
    expect(summary.linkedGoalCount).toBe(note.linkedGoalIds.length);
    expect(summary.createdAt).toBe(note.createdAt);
    expect(summary.updatedAt).toBe(note.updatedAt);
  });

  it("creates excerpt from short content without truncation", () => {
    const note = createMockNote({ content: "Short content" });
    const summary = toKnowledgeSummary(note);
    expect(summary.excerpt).toBe("Short content");
  });

  it("truncates long content for excerpt", () => {
    const note = createMockNote({ content: "x".repeat(200) });
    const summary = toKnowledgeSummary(note);
    expect(summary.excerpt).toHaveLength(151);
    expect(summary.excerpt).toMatch(/…$/);
  });

  it("handles content exactly at boundary", () => {
    const note = createMockNote({ content: "y".repeat(150) });
    const summary = toKnowledgeSummary(note);
    expect(summary.excerpt).toBe("y".repeat(150));
    expect(summary.excerpt).not.toMatch(/…$/);
  });

  it("counts linked items correctly", () => {
    const note = createMockNote({
      linkedTaskIds: ["t1", "t2", "t3"],
      linkedProjectIds: ["p1"],
      linkedGoalIds: [],
    });
    const summary = toKnowledgeSummary(note);
    expect(summary.linkedTaskCount).toBe(3);
    expect(summary.linkedProjectCount).toBe(1);
    expect(summary.linkedGoalCount).toBe(0);
  });

  it("handles draft status", () => {
    const note = createMockNote({ status: KnowledgeStatus.Draft });
    const summary = toKnowledgeSummary(note);
    expect(summary.status).toBe(KnowledgeStatus.Draft);
  });

  it("handles archived status", () => {
    const note = createMockNote({ status: KnowledgeStatus.Archived });
    const summary = toKnowledgeSummary(note);
    expect(summary.status).toBe(KnowledgeStatus.Archived);
  });
});

describe("filterKnowledgeNotes", () => {
  const notes = [
    createMockNote({ id: "n1", title: "React Guide", category: KnowledgeCategory.Article, status: KnowledgeStatus.Published, tags: ["react"], content: "A comprehensive guide to React patterns." }),
    createMockNote({ id: "n2", title: "API Docs", category: KnowledgeCategory.Documentation, status: KnowledgeStatus.Published, tags: ["api", "backend"], content: "API documentation for the backend service." }),
    createMockNote({ id: "n3", title: "Draft Note", category: KnowledgeCategory.Guide, status: KnowledgeStatus.Draft, tags: ["draft"], content: "This is still a draft." }),
    createMockNote({ id: "n4", title: "Archived Ref", category: KnowledgeCategory.Reference, status: KnowledgeStatus.Archived, tags: ["reference"], content: "Archived reference material." }),
  ];

  it("returns all notes when filters is empty", () => {
    expect(filterKnowledgeNotes(notes, {})).toHaveLength(4);
  });

  it("filters by category", () => {
    const result = filterKnowledgeNotes(notes, { category: [KnowledgeCategory.Article] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n1");
  });

  it("filters by multiple categories", () => {
    const result = filterKnowledgeNotes(notes, { category: [KnowledgeCategory.Article, KnowledgeCategory.Documentation] });
    expect(result).toHaveLength(2);
  });

  it("filters by status", () => {
    const result = filterKnowledgeNotes(notes, { status: [KnowledgeStatus.Draft] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n3");
  });

  it("filters by multiple statuses", () => {
    const result = filterKnowledgeNotes(notes, { status: [KnowledgeStatus.Published, KnowledgeStatus.Archived] });
    expect(result).toHaveLength(3);
  });

  it("filters by tags (any match)", () => {
    const result = filterKnowledgeNotes(notes, { tags: ["api"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n2");
  });

  it("filters by search in title", () => {
    const result = filterKnowledgeNotes(notes, { search: "API Docs" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n2");
  });

  it("filters by search in content", () => {
    const result = filterKnowledgeNotes(notes, { search: "comprehensive guide" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n1");
  });

  it("filters by search case-insensitively", () => {
    const result = filterKnowledgeNotes(notes, { search: "API" });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n2");
  });

  it("combines multiple filters", () => {
    const result = filterKnowledgeNotes(notes, { status: [KnowledgeStatus.Published], tags: ["react"] });
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("n1");
  });

  it("returns empty array when no notes match", () => {
    const result = filterKnowledgeNotes(notes, { search: "nonexistent" });
    expect(result).toHaveLength(0);
  });

  it("handles empty notes array", () => {
    expect(filterKnowledgeNotes([], { status: [KnowledgeStatus.Published] })).toHaveLength(0);
  });
});

describe("sortKnowledgeNotes", () => {
  const notes = [
    createMockNote({ id: "n1", title: "Beta", createdAt: "2026-03-01T00:00:00.000Z", updatedAt: "2026-06-01T00:00:00.000Z" }),
    createMockNote({ id: "n2", title: "Alpha", createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-03-01T00:00:00.000Z" }),
    createMockNote({ id: "n3", title: "Gamma", createdAt: "2026-02-01T00:00:00.000Z", updatedAt: "2026-05-01T00:00:00.000Z" }),
  ];

  it("sorts by createdAt ascending", () => {
    const sorted = sortKnowledgeNotes(notes, { field: "createdAt", direction: "asc" });
    expect(sorted[0].id).toBe("n2");
    expect(sorted[1].id).toBe("n3");
    expect(sorted[2].id).toBe("n1");
  });

  it("sorts by createdAt descending", () => {
    const sorted = sortKnowledgeNotes(notes, { field: "createdAt", direction: "desc" });
    expect(sorted[0].id).toBe("n1");
    expect(sorted[1].id).toBe("n3");
    expect(sorted[2].id).toBe("n2");
  });

  it("sorts by updatedAt ascending", () => {
    const sorted = sortKnowledgeNotes(notes, { field: "updatedAt", direction: "asc" });
    expect(sorted[0].id).toBe("n2");
    expect(sorted[1].id).toBe("n3");
    expect(sorted[2].id).toBe("n1");
  });

  it("sorts by title ascending", () => {
    const sorted = sortKnowledgeNotes(notes, { field: "title", direction: "asc" });
    expect(sorted[0].id).toBe("n2");
    expect(sorted[1].id).toBe("n1");
    expect(sorted[2].id).toBe("n3");
  });

  it("sorts by title descending", () => {
    const sorted = sortKnowledgeNotes(notes, { field: "title", direction: "desc" });
    expect(sorted[0].id).toBe("n3");
    expect(sorted[1].id).toBe("n1");
    expect(sorted[2].id).toBe("n2");
  });

  it("does not mutate the original array", () => {
    const original = [...notes];
    sortKnowledgeNotes(notes, { field: "title", direction: "asc" });
    expect(notes).toEqual(original);
  });

  it("handles empty array", () => {
    expect(sortKnowledgeNotes([], { field: "createdAt", direction: "asc" })).toEqual([]);
  });

  it("handles default case in switch (unknown field)", () => {
    const sorted = sortKnowledgeNotes(notes, { field: "unknown" as "createdAt", direction: "asc" });
    expect(sorted).toHaveLength(3);
  });
});
