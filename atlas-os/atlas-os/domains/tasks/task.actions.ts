/**
 * Atlas OS — Task Domain Actions
 *
 * Business logic for task CRUD and bulk operations.
 */

import { useTaskStore } from "./task.store";
import type { Task, TaskStatus, TaskPriority } from "./task.types";
import { createTaskSchema, updateTaskSchema, type CreateTaskInput, type UpdateTaskInput } from "./task.schema";

function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substring(2, 11)}`;
}

function now(): string {
  return new Date().toISOString();
}

export function createTask(input: CreateTaskInput): Task {
  const parsed = createTaskSchema.parse(input);
  const task: Task = {
    id: generateId(),
    userId: "current-user",
    projectId: parsed.projectId,
    title: parsed.title,
    description: parsed.description,
    status: parsed.status,
    priority: parsed.priority,
    dueDate: parsed.dueDate,
    completedAt: null,
    tags: parsed.tags,
    sortOrder: 0,
    createdAt: now(),
    updatedAt: now(),
    deletedAt: null,
    deletedBy: null,
    version: 1,
  };
  useTaskStore.getState().addTask(task);
  return task;
}

export function updateTask(input: UpdateTaskInput): Task | null {
  const parsed = updateTaskSchema.parse(input);
  const store = useTaskStore.getState();
  const existing = store.tasks[parsed.id];
  if (!existing) return null;
  const updated: Task = { ...existing, ...parsed, updatedAt: now(), version: existing.version + 1 };
  store.updateTask(parsed.id, updated);
  return updated;
}

export function deleteTask(id: string): void {
  useTaskStore.getState().removeTask(id);
}

export function bulkDeleteTasks(ids: string[]): void {
  const store = useTaskStore.getState();
  ids.forEach((id) => store.removeTask(id));
}

export function bulkUpdateStatus(ids: string[], status: TaskStatus): void {
  const store = useTaskStore.getState();
  ids.forEach((id) => {
    const existing = store.tasks[id];
    if (existing) {
      store.updateTask(id, {
        status,
        completedAt: status === "done" ? now() : null,
      });
    }
  });
}

export function bulkUpdatePriority(ids: string[], priority: TaskPriority): void {
  const store = useTaskStore.getState();
  ids.forEach((id) => {
    if (store.tasks[id]) {
      store.updateTask(id, { priority });
    }
  });
}