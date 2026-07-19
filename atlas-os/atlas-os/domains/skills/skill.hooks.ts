import { useMemo } from "react";
import { useSkillStore } from "./skill.store";
import { filterSkills, sortSkills, toSkillSummary } from "./skill.selectors";
import type { Skill, SkillSummary, SkillFilters, SkillSortConfig } from "./skill.types";

export function useSkillsList(): {
  skills: SkillSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const rawSkills = useSkillStore((state) => state.skills);
  const filters = useSkillStore((state) => state.filters);
  const sort = useSkillStore((state) => state.sort);
  const isLoading = useSkillStore((state) => state.isLoading);
  const error = useSkillStore((state) => state.error);

  return useMemo(() => {
    const skillList = Object.values(rawSkills).filter((s) => s.deletedAt === null);
    const filtered = filterSkills(skillList, filters);
    const sorted = sortSkills(filtered, sort);
    const summaries = sorted.map(toSkillSummary);

    return {
      skills: summaries,
      totalCount: skillList.length,
      filteredCount: filtered.length,
      isLoading,
      error,
    };
  }, [rawSkills, filters, sort, isLoading, error]);
}

export function useSkillDetail(id: string | null): {
  skill: Skill | null;
  isLoading: boolean;
} {
  const skill = useSkillStore((state) => (id ? state.skills[id] : null));
  const isLoading = useSkillStore((state) => state.isLoading);

  return { skill: skill ?? null, isLoading };
}

export function useSkillFilters(): {
  filters: SkillFilters;
  setFilters: (filters: Partial<SkillFilters>) => void;
  resetFilters: () => void;
} {
  const filters = useSkillStore((state) => state.filters);
  const setFilters = useSkillStore((state) => state.setFilters);
  const resetFilters = useSkillStore((state) => state.resetFilters);

  return { filters, setFilters, resetFilters };
}

export function useSkillSort(): {
  sort: { field: SkillSortConfig["field"]; direction: SkillSortConfig["direction"] };
  setSort: (field: SkillSortConfig["field"], direction: SkillSortConfig["direction"]) => void;
} {
  const sort = useSkillStore((state) => state.sort);
  const setSort = useSkillStore((state) => state.setSort);

  return { sort, setSort };
}
