import { useMemo } from "react";
import { useKnowledgeStore } from "./knowledge.store";
import { filterKnowledgeNotes, sortKnowledgeNotes, toKnowledgeSummary } from "./knowledge.selectors";
import type { KnowledgeNote, KnowledgeSummary, KnowledgeFilters, KnowledgeSortConfig } from "./knowledge.types";

export function useKnowledgeList(): {
  notes: KnowledgeSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const rawNotes = useKnowledgeStore((state) => state.notes);
  const filters = useKnowledgeStore((state) => state.filters);
  const sort = useKnowledgeStore((state) => state.sort);
  const isLoading = useKnowledgeStore((state) => state.isLoading);
  const error = useKnowledgeStore((state) => state.error);

  return useMemo(() => {
    const noteList = Object.values(rawNotes).filter((n) => n.deletedAt === null);
    const filtered = filterKnowledgeNotes(noteList, filters);
    const sorted = sortKnowledgeNotes(filtered, sort);
    const summaries = sorted.map(toKnowledgeSummary);

    return {
      notes: summaries,
      totalCount: noteList.length,
      filteredCount: filtered.length,
      isLoading,
      error,
    };
  }, [rawNotes, filters, sort, isLoading, error]);
}

export function useKnowledgeNote(id: string | null): {
  note: KnowledgeNote | null;
  isLoading: boolean;
} {
  const note = useKnowledgeStore((state) => (id ? state.notes[id] : null));
  const isLoading = useKnowledgeStore((state) => state.isLoading);

  return { note: note ?? null, isLoading };
}

export function useKnowledgeFilters(): {
  filters: KnowledgeFilters;
  setFilters: (filters: Partial<KnowledgeFilters>) => void;
  resetFilters: () => void;
} {
  const filters = useKnowledgeStore((state) => state.filters);
  const setFilters = useKnowledgeStore((state) => state.setFilters);
  const resetFilters = useKnowledgeStore((state) => state.resetFilters);

  return { filters, setFilters, resetFilters };
}

export function useKnowledgeSort(): {
  sort: { field: KnowledgeSortConfig["field"]; direction: KnowledgeSortConfig["direction"] };
  setSort: (field: KnowledgeSortConfig["field"], direction: KnowledgeSortConfig["direction"]) => void;
} {
  const sort = useKnowledgeStore((state) => state.sort);
  const setSort = useKnowledgeStore((state) => state.setSort);

  return { sort, setSort };
}
