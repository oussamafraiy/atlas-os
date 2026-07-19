import { describe, it, expect, beforeEach } from "vitest";
import { useKnowledgeStore } from "@/domains/knowledge/knowledge.store";
import { KnowledgeStatus, KnowledgeCategory } from "@/domains/knowledge/knowledge.types";
import type { KnowledgeNote } from "@/domains/knowledge/knowledge.types";

const baseNote: KnowledgeNote = {
  id: "note-1",
  createdAt: "2024-01-01T00:00:00Z",
  updatedAt: "2024-01-01T00:00:00Z",
  deletedAt: null,
  deletedBy: null,
  version: 1,
  userId: "user-1",
  title: "React hooks guide",
  content: "How to use hooks effectively",
  category: KnowledgeCategory.Guide,
  status: KnowledgeStatus.Published,
  tags: ["react", "hooks"],
  linkedTaskIds: [],
  linkedProjectIds: [],
  linkedGoalIds: [],
};

describe("useKnowledgeStore", () => {
  beforeEach(() => {
    useKnowledgeStore.getState().reset();
  });

  it("should have correct initial state", () => {
    const state = useKnowledgeStore.getState();
    expect(state.notes).toEqual({});
    expect(state.filters).toEqual({});
    expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
    expect(state.selectedNoteId).toBeNull();
    expect(state.isLoading).toBe(false);
    expect(state.error).toBeNull();
  });

  describe("Note CRUD", () => {
    it("setNotes should replace all notes", () => {
      useKnowledgeStore.getState().setNotes([baseNote]);
      expect(useKnowledgeStore.getState().notes).toEqual({ "note-1": baseNote });
    });

    it("addNote should add a note", () => {
      useKnowledgeStore.getState().addNote(baseNote);
      expect(useKnowledgeStore.getState().notes["note-1"]).toEqual(baseNote);
    });

    it("addNote should append to existing notes", () => {
      const n2: KnowledgeNote = {
        ...baseNote,
        id: "note-2",
        title: "Tailwind tips",
        category: KnowledgeCategory.Reference,
      };
      useKnowledgeStore.getState().addNote(baseNote);
      useKnowledgeStore.getState().addNote(n2);
      expect(Object.keys(useKnowledgeStore.getState().notes)).toHaveLength(2);
    });

    it("updateNote should update an existing note", () => {
      useKnowledgeStore.getState().addNote(baseNote);
      useKnowledgeStore.getState().updateNote("note-1", { title: "React Hooks Deep Dive", tags: ["react", "advanced"] });
      const updated = useKnowledgeStore.getState().notes["note-1"];
      expect(updated.title).toBe("React Hooks Deep Dive");
      expect(updated.tags).toEqual(["react", "advanced"]);
      expect(updated.updatedAt).not.toBe(baseNote.updatedAt);
    });

    it("updateNote should do nothing for non-existent note", () => {
      useKnowledgeStore.getState().addNote(baseNote);
      useKnowledgeStore.getState().updateNote("nonexistent", { title: "Nope" });
      expect(useKnowledgeStore.getState().notes["note-1"]).toEqual(baseNote);
    });

    it("removeNote should remove a note", () => {
      useKnowledgeStore.getState().addNote(baseNote);
      useKnowledgeStore.getState().removeNote("note-1");
      expect(useKnowledgeStore.getState().notes).toEqual({});
    });
  });

  describe("UI Actions", () => {
    it("setFilters should merge filters", () => {
      useKnowledgeStore.getState().setFilters({ status: [KnowledgeStatus.Published] });
      expect(useKnowledgeStore.getState().filters).toEqual({ status: [KnowledgeStatus.Published] });
    });

    it("setFilters should merge with existing filters", () => {
      useKnowledgeStore.getState().setFilters({ status: [KnowledgeStatus.Published] });
      useKnowledgeStore.getState().setFilters({ category: [KnowledgeCategory.Guide] });
      expect(useKnowledgeStore.getState().filters).toEqual({
        status: [KnowledgeStatus.Published],
        category: [KnowledgeCategory.Guide],
      });
    });

    it("resetFilters should clear filters", () => {
      useKnowledgeStore.getState().setFilters({ status: [KnowledgeStatus.Published] });
      useKnowledgeStore.getState().resetFilters();
      expect(useKnowledgeStore.getState().filters).toEqual({});
    });

    it("setSort should update sort", () => {
      useKnowledgeStore.getState().setSort("title", "asc");
      expect(useKnowledgeStore.getState().sort).toEqual({ field: "title", direction: "asc" });
    });

    it("selectNote should set selectedNoteId", () => {
      useKnowledgeStore.getState().selectNote("note-1");
      expect(useKnowledgeStore.getState().selectedNoteId).toBe("note-1");
    });

    it("selectNote should accept null", () => {
      useKnowledgeStore.getState().selectNote("note-1");
      useKnowledgeStore.getState().selectNote(null);
      expect(useKnowledgeStore.getState().selectedNoteId).toBeNull();
    });

    it("setLoading should set isLoading", () => {
      useKnowledgeStore.getState().setLoading(true);
      expect(useKnowledgeStore.getState().isLoading).toBe(true);
    });

    it("setError should set error", () => {
      useKnowledgeStore.getState().setError("Failed to load notes");
      expect(useKnowledgeStore.getState().error).toBe("Failed to load notes");
    });
  });

  describe("Reset", () => {
    it("reset should restore initial state", () => {
      useKnowledgeStore.getState().addNote(baseNote);
      useKnowledgeStore.getState().selectNote("note-1");
      useKnowledgeStore.getState().setFilters({ status: [KnowledgeStatus.Published] });
      useKnowledgeStore.getState().setLoading(true);
      useKnowledgeStore.getState().setError("err");

      useKnowledgeStore.getState().reset();

      const state = useKnowledgeStore.getState();
      expect(state.notes).toEqual({});
      expect(state.filters).toEqual({});
      expect(state.sort).toEqual({ field: "createdAt", direction: "desc" });
      expect(state.selectedNoteId).toBeNull();
      expect(state.isLoading).toBe(false);
      expect(state.error).toBeNull();
    });
  });
});
