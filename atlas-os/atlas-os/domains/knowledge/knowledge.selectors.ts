import type { KnowledgeNote, KnowledgeSummary, KnowledgeFilters, KnowledgeSortConfig } from "./knowledge.types";

export function toKnowledgeSummary(note: KnowledgeNote): KnowledgeSummary {
  return {
    id: note.id,
    title: note.title,
    category: note.category,
    status: note.status,
    tags: note.tags,
    excerpt: note.content.length > 150 ? note.content.slice(0, 150) + "…" : note.content,
    linkedTaskCount: note.linkedTaskIds.length,
    linkedProjectCount: note.linkedProjectIds.length,
    linkedGoalCount: note.linkedGoalIds.length,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

export function filterKnowledgeNotes(notes: KnowledgeNote[], filters: KnowledgeFilters): KnowledgeNote[] {
  return notes.filter((note) => {
    if (filters.category && filters.category.length > 0) {
      if (!filters.category.includes(note.category)) return false;
    }
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(note.status)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => note.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const q = filters.search.toLowerCase();
      if (!note.title.toLowerCase().includes(q) && !note.content.toLowerCase().includes(q)) {
        return false;
      }
    }
    return true;
  });
}

export function sortKnowledgeNotes(notes: KnowledgeNote[], sort: KnowledgeSortConfig): KnowledgeNote[] {
  const { field, direction } = sort;
  const mult = direction === "asc" ? 1 : -1;

  return [...notes].sort((a, b) => {
    switch (field) {
      case "createdAt":
        return mult * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case "updatedAt":
        return mult * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      case "title":
        return mult * a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}
