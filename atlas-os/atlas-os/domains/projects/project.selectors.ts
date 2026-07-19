/**
 * Atlas OS — Project Domain Selectors
 *
 * Pure functions for deriving data from the Project store.
 * These are memoization-friendly and should be used in components
 * via the useProjectSelectors hook.
 */

import type { Project, ProjectSummary, ProjectFilters, ProjectSortConfig } from "./project.types";
import { ProjectStatus } from "./project.types";

/* -------------------------------------------------------------------------- */
/*  Project Projection                                                       */
/* -------------------------------------------------------------------------- */

/** Project a full Project into a lightweight ProjectSummary */
export function toProjectSummary(project: Project): ProjectSummary {
  return {
    id: project.id,
    title: project.title,
    status: project.status,
    priority: project.priority,
    progress: project.progress,
    confidence: project.confidence,
    targetDate: project.targetDate,
    tags: project.tags,
    color: project.color,
    taskCount: project.taskCount,
    completedTaskCount: project.completedTaskCount,
    createdAt: project.createdAt,
    updatedAt: project.updatedAt,
  };
}

/* -------------------------------------------------------------------------- */
/*  Filtering                                                                 */
/* -------------------------------------------------------------------------- */

/** Apply filters to a list of projects */
export function filterProjects(projects: Project[], filters: ProjectFilters): Project[] {
  return projects.filter((project) => {
    if (filters.status && filters.status.length > 0) {
      if (!filters.status.includes(project.status)) return false;
    }
    if (filters.priority && filters.priority.length > 0) {
      if (!filters.priority.includes(project.priority)) return false;
    }
    if (filters.tags && filters.tags.length > 0) {
      if (!filters.tags.some((tag) => project.tags.includes(tag))) return false;
    }
    if (filters.search) {
      const query = filters.search.toLowerCase();
      if (
        !project.title.toLowerCase().includes(query) &&
        !(project.description?.toLowerCase()?.includes(query) ?? false)
      ) {
        return false;
      }
    }
    if (filters.isCompleted) {
      if (project.status !== ProjectStatus.Completed) return false;
    }
    if (filters.isOverdue) {
      if (!project.targetDate) return false;
      if (new Date(project.targetDate) >= new Date()) return false;
      if (project.status === ProjectStatus.Completed) return false;
    }
    return true;
  });
}

/* -------------------------------------------------------------------------- */
/*  Sorting                                                                   */
/* -------------------------------------------------------------------------- */

/** Sort projects by a given field and direction */
export function sortProjects(
  projects: Project[],
  sort: ProjectSortConfig
): Project[] {
  const { field, direction } = sort;
  const multiplier = direction === "asc" ? 1 : -1;

  return [...projects].sort((a, b) => {
    switch (field) {
      case "createdAt":
        return multiplier * (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
      case "updatedAt":
        return multiplier * (new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime());
      case "targetDate": {
        if (!a.targetDate && !b.targetDate) return 0;
        if (!a.targetDate) return 1;
        if (!b.targetDate) return -1;
        return multiplier * (new Date(a.targetDate).getTime() - new Date(b.targetDate).getTime());
      }
      case "priority": {
        const priorityOrder = { urgent: 0, high: 1, medium: 2, low: 3 };
        return multiplier * ((priorityOrder[a.priority] ?? 99) - (priorityOrder[b.priority] ?? 99));
      }
      case "progress":
        return multiplier * (a.progress - b.progress);
      case "title":
        return multiplier * a.title.localeCompare(b.title);
      default:
        return 0;
    }
  });
}

/* -------------------------------------------------------------------------- */
/*  Aggregation                                                               */
/* -------------------------------------------------------------------------- */

/** Get overdue projects */
export function getOverdueProjects(projects: Project[]): Project[] {
  const now = new Date();
  return projects.filter(
    (p) =>
      p.targetDate &&
      new Date(p.targetDate) < now &&
      p.status !== ProjectStatus.Completed &&
      p.status !== ProjectStatus.Cancelled
  );
}

/** Count projects by status */
export function countByStatus(projects: Project[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const status of Object.values(ProjectStatus)) {
    counts[status] = 0;
  }
  for (const project of projects) {
    counts[project.status] = (counts[project.status] ?? 0) + 1;
  }
  return counts;
}