/**
 * Atlas OS — Projects Domain Barrel Export
 *
 * Single import point for the Projects domain.
 * External modules should only import from here.
 *
 * Usage:
 *   import { createProject, useProjectsList, ProjectStatus } from '@domains/projects'
 */

/* ---- Types ---- */
export {
  ProjectStatus,
  ProjectPriority,
} from "./project.types";

export type {
  Project,
  ProjectSummary,
  ProjectFilters,
  ProjectSortConfig,
  ProjectSortField,
  SortDirection,
} from "./project.types";

/* ---- Schemas ---- */
export {
  createProjectSchema,
  updateProjectSchema,
  projectFiltersSchema,
  projectSortSchema,
} from "./project.schema";

export type {
  CreateProjectInput,
  UpdateProjectInput,
  ProjectFiltersInput,
  ProjectSortInput,
} from "./project.schema";

/* ---- Store ---- */
export { useProjectStore } from "./project.store";
export type { ProjectState, ProjectActions } from "./project.store";

/* ---- Selectors ---- */
export {
  toProjectSummary,
  filterProjects,
  sortProjects,
  getOverdueProjects,
  countByStatus,
} from "./project.selectors";

/* ---- Actions ---- */
export {
  createProject,
  updateProject,
  archiveProject,
  completeProject,
  duplicateProject,
} from "./project.actions";

/* ---- Hooks ---- */
export {
  useProjectsList,
  useProjectDetail,
  useSelectedProjectId,
  useProjectFilters,
  useProjectSort,
  useProjectStats,
  useProjectMutations,
} from "./project.hooks";