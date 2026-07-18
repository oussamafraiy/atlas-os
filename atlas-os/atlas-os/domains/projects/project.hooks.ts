/**
 * Atlas OS — Project Domain Hooks
 *
 * React hooks that bridge the Zustand store to UI components.
 * Each hook encapsulates a specific data concern:
 *   - useProjectsList → filtered, sorted projects for list view
 *   - useProjectDetail → single project with metadata
 *   - useProjectFilters → filter state + setters
 *   - useProjectSort → sort configuration + setter
 *   - useProjectStats → aggregated statistics
 */

import { useMemo, useCallback } from "react";
import { useProjectStore } from "./project.store";
import {
  filterProjects,
  sortProjects,
  toProjectSummary,
  getOverdueProjects,
  countByStatus,
} from "./project.selectors";
import type { Project, ProjectSummary, ProjectFilters, ProjectSortConfig } from "./project.types";

/* -------------------------------------------------------------------------- */
/*  useProjectsList                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Returns filtered and sorted projects as ProjectSummary projections.
 * Re-computes only when store data, filters, or sort change.
 */
export function useProjectsList(): {
  projects: ProjectSummary[];
  totalCount: number;
  filteredCount: number;
  isLoading: boolean;
  error: string | null;
} {
  const rawProjects = useProjectStore((state) => state.projects);
  const filters = useProjectStore((state) => state.filters);
  const sort = useProjectStore((state) => state.sort);
  const isLoading = useProjectStore((state) => state.isLoading);
  const error = useProjectStore((state) => state.error);

  return useMemo(() => {
    const projectList = Object.values(rawProjects);
    const activeProjects = projectList.filter(
      (p) => p.deletedAt === null && p.status !== "cancelled"
    );
    const filtered = filterProjects(activeProjects, filters);
    const sorted = sortProjects(filtered, sort);
    const summaries = sorted.map(toProjectSummary);

    return {
      projects: summaries,
      totalCount: activeProjects.length,
      filteredCount: filtered.length,
      isLoading,
      error,
    };
  }, [rawProjects, filters, sort, isLoading, error]);
}

/* -------------------------------------------------------------------------- */
/*  useProjectDetail                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Returns a single project with computed metadata.
 */
export function useProjectDetail(id: string | null): {
  project: Project | null;
  isLoading: boolean;
} {
  const project = useProjectStore((state) => (id ? state.projects[id] : null));
  const isLoading = useProjectStore((state) => state.isLoading);

  return {
    project: project ?? null,
    isLoading,
  };
}

/* -------------------------------------------------------------------------- */
/*  useSelectedProjectId                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Get and set the currently selected project ID.
 */
export function useSelectedProjectId(): {
  selectedProjectId: string | null;
  selectProject: (id: string | null) => void;
} {
  const selectedProjectId = useProjectStore((state) => state.selectedProjectId);
  const selectProject = useProjectStore((state) => state.selectProject);

  return { selectedProjectId, selectProject };
}

/* -------------------------------------------------------------------------- */
/*  useProjectFilters                                                         */
/* -------------------------------------------------------------------------- */

/**
 * Get and set project list filters.
 */
export function useProjectFilters(): {
  filters: ProjectFilters;
  setFilters: (filters: Partial<ProjectFilters>) => void;
  resetFilters: () => void;
} {
  const filters = useProjectStore((state) => state.filters);
  const setFilters = useProjectStore((state) => state.setFilters);
  const resetFilters = useProjectStore((state) => state.resetFilters);

  return { filters, setFilters, resetFilters };
}

/* -------------------------------------------------------------------------- */
/*  useProjectSort                                                            */
/* -------------------------------------------------------------------------- */

/**
 * Get and set project list sort configuration.
 */
export function useProjectSort(): {
  sort: { field: ProjectSortConfig["field"]; direction: ProjectSortConfig["direction"] };
  setSort: (field: ProjectSortConfig["field"], direction: ProjectSortConfig["direction"]) => void;
} {
  const sort = useProjectStore((state) => state.sort);
  const setSort = useProjectStore((state) => state.setSort);

  return { sort, setSort };
}

/* -------------------------------------------------------------------------- */
/*  useProjectStats                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Aggregated project statistics for dashboard widgets.
 */
export function useProjectStats(): {
  totalProjects: number;
  activeProjects: number;
  completedProjects: number;
  overdueProjects: number;
  byStatus: Record<string, number>;
  averageProgress: number;
} {
  const projects = useProjectStore((state) =>
    Object.values(state.projects).filter((p) => p.deletedAt === null)
  );

  return useMemo(() => {
    const active = projects.filter((p) => p.status === "active");
    const completed = projects.filter((p) => p.status === "completed");
    const overdue = getOverdueProjects(projects);
    const avgProgress =
      projects.length > 0
        ? Math.round(
            projects.reduce((sum, p) => sum + p.progress, 0) / projects.length
          )
        : 0;

    return {
      totalProjects: projects.length,
      activeProjects: active.length,
      completedProjects: completed.length,
      overdueProjects: overdue.length,
      byStatus: countByStatus(projects),
      averageProgress: avgProgress,
    };
  }, [projects]);
}

/* -------------------------------------------------------------------------- */
/*  useProjectMutations                                                       */
/* -------------------------------------------------------------------------- */

/**
 * Convenience hook exposing all mutation actions.
 */
export function useProjectMutations() {
  const store = useProjectStore;

  const setLoading = useCallback(
    (loading: boolean) => store.getState().setLoading(loading),
    [store]
  );
  const setError = useCallback(
    (error: string | null) => store.getState().setError(error),
    [store]
  );

  return {
    setLoading,
    setError,
    setProjects: store.getState().setProjects,
    /** Reset all project state to initial values */
    reset: store.getState().reset,
  } as const;
}