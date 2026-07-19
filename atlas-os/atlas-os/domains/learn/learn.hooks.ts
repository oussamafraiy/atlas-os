import { useMemo } from "react";
import { useLearnStore } from "./learn.store";
import { filterKnowledgeItems, filterSkills, sortKnowledgeItems, sortSkills, toKnowledgeSummary, toSkillSummary, getKnowledgeStats, getSkillStats } from "./learn.selectors";
import type { KnowledgeSummary, SkillSummary, KnowledgeItem, Skill } from "./learn.types";

export function useKnowledgeList(): {
  items: KnowledgeSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
} {
  const raw = useLearnStore((state) => state.knowledgeItems);
  const filters = useLearnStore((state) => state.knowledgeFilters);
  const sort = useLearnStore((state) => state.knowledgeSort);
  const isLoading = useLearnStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((i) => i.deletedAt === null);
    const filtered = filterKnowledgeItems(list, filters);
    const sorted = sortKnowledgeItems(filtered, sort);
    return {
      items: sorted.map(toKnowledgeSummary),
      totalCount: list.length,
      filteredCount: filtered.length,
      isLoading,
    };
  }, [raw, filters, sort, isLoading]);
}

export function useKnowledgeDetail(id: string | null): {
  item: KnowledgeItem | null;
  isLoading: boolean;
} {
  const item = useLearnStore((state) => (id ? state.knowledgeItems[id] : null));
  const isLoading = useLearnStore((state) => state.isLoading);
  return { item: item ?? null, isLoading };
}

export function useSkillsList(): {
  skills: SkillSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
} {
  const raw = useLearnStore((state) => state.skills);
  const filters = useLearnStore((state) => state.skillFilters);
  const sort = useLearnStore((state) => state.skillSort);
  const isLoading = useLearnStore((state) => state.isLoading);

  return useMemo(() => {
    const list = Object.values(raw).filter((s) => s.deletedAt === null);
    const filtered = filterSkills(list, filters);
    const sorted = sortSkills(filtered, sort);
    return {
      skills: sorted.map(toSkillSummary),
      totalCount: list.length,
      filteredCount: filtered.length,
      isLoading,
    };
  }, [raw, filters, sort, isLoading]);
}

export function useSkillDetail(id: string | null): {
  skill: Skill | null;
  linkedKnowledge: KnowledgeSummary[];
  isLoading: boolean;
} {
  const skill = useLearnStore((state) => (id ? state.skills[id] : null));
  const allKnowledge = useLearnStore((state) => state.knowledgeItems);
  const isLoading = useLearnStore((state) => state.isLoading);

  return useMemo(() => {
    if (!skill) return { skill: null, linkedKnowledge: [], isLoading };

    const linked = skill.knowledgeItemIds
      .map((kid) => allKnowledge[kid])
      .filter(Boolean)
      .map(toKnowledgeSummary);

    return { skill, linkedKnowledge: linked, isLoading };
  }, [skill, allKnowledge, isLoading]);
}

export function useKnowledgeStats() {
  const raw = useLearnStore((state) => state.knowledgeItems);
  return useMemo(() => getKnowledgeStats(Object.values(raw)), [raw]);
}

export function useSkillStats() {
  const raw = useLearnStore((state) => state.skills);
  return useMemo(() => getSkillStats(Object.values(raw)), [raw]);
}


