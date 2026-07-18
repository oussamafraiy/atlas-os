/**
 * Atlas OS — Project Domain Actions
 *
 * Server-side and client-side action functions for the Projects domain.
 * These encapsulate business logic, validation, and side effects.
 *
 * Actions are the only way to modify domain state beyond simple CRUD.
 * They handle: validation, authorization checks, side effects (notifications, sync).
 */

import { useProjectStore } from "./project.store";
import {
  ProjectStatus,
  ProjectPriority,
  type Project,
} from "./project.types";

import {
  createProjectSchema,
  updateProjectSchema,
  type CreateProjectInput,
  type UpdateProjectInput,
} from "./project.schema";

/* -------------------------------------------------------------------------- */
/*  ID Generation                                                             */
/* -------------------------------------------------------------------------- */

/** Generate a simple unique ID (replace with ULID/cuid in production) */
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

/** Get current ISO timestamp */
function now(): string {
  return new Date().toISOString();
}

/* -------------------------------------------------------------------------- */
/*  Project Actions                                                           */
/* -------------------------------------------------------------------------- */

/**
 * Create a new project with validation.
 */
export function createProject(input: CreateProjectInput): Project {
  const parsed = createProjectSchema.parse(input);

  const project: Project = {
    id: generateId(),
    userId: "current-user", // TODO: replace with actual auth context
    goalId: parsed.goalId,
    title: parsed.title,
    description: parsed.description,
    status: ProjectStatus.Planning,
    priority: parsed.priority,
    targetDate: parsed.targetDate,
    startDate: parsed.startDate,
    completedAt: null,
    progress: 0,
    confidence: 1,
    sortOrder: 0,
    tags: parsed.tags,
    color: parsed.color,
    taskCount: 0,
    completedTaskCount: 0,
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };

  useProjectStore.getState().addProject(project);
  return project;
}

/**
 * Update an existing project with partial validation.
 */
export function updateProject(input: UpdateProjectInput): Project | null {
  const parsed = updateProjectSchema.parse(input);
  const store = useProjectStore.getState();
  const existing = store.projects[parsed.id];
  if (!existing) return null;

  const updated: Project = {
    ...existing,
    ...parsed,
    updatedAt: now(),
    version: existing.version + 1,
  };

  store.updateProject(parsed.id, updated);
  return updated;
}

/**
 * Archive a project (soft delete).
 */
export function archiveProject(id: string): void {
  const store = useProjectStore.getState();
  const existing = store.projects[id];
  if (!existing) return;

  store.updateProject(id, {
    status: ProjectStatus.Cancelled,
    deletedAt: now(),
    deletedBy: "current-user",
  });
}

/**
 * Complete a project.
 */
export function completeProject(id: string): void {
  const store = useProjectStore.getState();
  const existing = store.projects[id];
  if (!existing) return;

  store.updateProject(id, {
    status: ProjectStatus.Completed,
    completedAt: now(),
    progress: 100,
  });
}

/**
 * Duplicate a project.
 */
export function duplicateProject(id: string): Project | null {
  const store = useProjectStore.getState();
  const original = store.projects[id];
  if (!original) return null;

  const newId = generateId();
  const timestamp = now();

  const duplicate: Project = {
    ...original,
    id: newId,
    title: `${original.title} (Copy)`,
    status: ProjectStatus.Planning,
    progress: 0,
    completedAt: null,
    taskCount: 0,
    completedTaskCount: 0,
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };

  store.addProject(duplicate);
  return duplicate;
}