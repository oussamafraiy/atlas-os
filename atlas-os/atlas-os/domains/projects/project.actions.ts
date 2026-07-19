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

import { serviceMutation } from "@/lib/services/mutation-bridge";
import { projectService } from "@/lib/services/projects.service";
import type { ProjectRow } from "@/lib/services/repositories/projects.repository";

function toProject(r: ProjectRow): Project {
  return {
    id: r.id,
    userId: r.user_id,
    goalId: r.goal_id,
    title: r.title,
    description: r.description,
    status: r.status as ProjectStatus,
    priority: r.priority as ProjectPriority,
    targetDate: r.target_date,
    completedAt: r.completed_at,
    startDate: r.start_date,
    progress: r.progress,
    confidence: r.confidence,
    sortOrder: r.sort_order,
    tags: r.tags,
    color: r.color,
    taskCount: 0,
    completedTaskCount: 0,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

/* -------------------------------------------------------------------------- */
/*  Project Actions                                                           */
/* -------------------------------------------------------------------------- */

export async function createProject(input: CreateProjectInput): Promise<Project | null> {
  const parsed = createProjectSchema.parse(input);

  const result = await serviceMutation(
    () => projectService.create(parsed, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        useProjectStore.getState().addProject(toProject(data as ProjectRow));
        useProjectStore.getState().setLoading(false);
      },
      setError: useProjectStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toProject(result.data as ProjectRow);
  }
  return null;
}

export async function updateProject(input: UpdateProjectInput): Promise<Project | null> {
  const parsed = updateProjectSchema.parse(input);
  const { id, ...updates } = parsed;

  const result = await serviceMutation(
    () => projectService.update(id, updates),
    {
      onSuccess: (data) => {
        useProjectStore.getState().updateProject(id, toProject(data as ProjectRow));
        useProjectStore.getState().setLoading(false);
      },
      setError: useProjectStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toProject(result.data as ProjectRow);
  }
  return null;
}

export async function archiveProject(id: string): Promise<void> {
  await serviceMutation(
    () => projectService.archive(id, "current-user"),
    {
      onSuccess: () => {
        const store = useProjectStore.getState();
        store.updateProject(id, { status: ProjectStatus.Cancelled, deletedAt: new Date().toISOString(), deletedBy: "current-user" });
        store.setLoading(false);
      },
      setError: useProjectStore.getState().setError,
    }
  );
}

export async function completeProject(id: string): Promise<void> {
  const store = useProjectStore.getState();
  const existing = store.projects[id];
  if (!existing) return;

  await serviceMutation(
    () => projectService.update(id, { status: "completed", completed_at: new Date().toISOString(), progress: 100 }),
    {
      onSuccess: () => {
        store.updateProject(id, { status: ProjectStatus.Completed, completedAt: new Date().toISOString(), progress: 100 });
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );
}

export async function duplicateProject(id: string): Promise<Project | null> {
  const store = useProjectStore.getState();
  const original = store.projects[id];
  if (!original) return null;

  const result = await serviceMutation(
    () => projectService.create({
      title: `${original.title} (Copy)`,
      description: original.description,
      priority: original.priority,
      goalId: null,
      targetDate: null,
      startDate: null,
      tags: [],
      color: null,
    }, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        store.addProject(toProject(data as ProjectRow));
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );

  if (result.success && result.data) {
    return toProject(result.data as ProjectRow);
  }
  return null;
}