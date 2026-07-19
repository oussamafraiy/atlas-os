/**
 * Atlas OS — Task Domain Actions
 *
 * Business logic for task CRUD and bulk operations.
 */

import { useTaskStore } from "./task.store";
import type { Task, TaskStatus, TaskPriority } from "./task.types";
import { createTaskSchema, updateTaskSchema, type CreateTaskInput, type UpdateTaskInput } from "./task.schema";
import { serviceMutation } from "@/lib/services/mutation-bridge";
import { taskService } from "@/lib/services/tasks.service";
import type { TaskRow } from "@/lib/services/repositories/tasks.repository";

function toTask(r: TaskRow): Task {
  return {
    id: r.id,
    userId: r.user_id,
    projectId: r.project_id,
    title: r.title,
    description: r.description,
    status: r.status as TaskStatus,
    priority: r.priority as TaskPriority,
    dueDate: r.due_date,
    completedAt: r.completed_at,
    tags: r.tags,
    sortOrder: r.sort_order,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    deletedAt: r.deleted_at,
    deletedBy: r.deleted_by,
    version: r.version,
  };
}

export async function createTask(input: CreateTaskInput): Promise<Task | null> {
  const parsed = createTaskSchema.parse(input);

  const result = await serviceMutation(
    () => taskService.create(parsed, "current-user", "current-workspace"),
    {
      onSuccess: (data) => {
        useTaskStore.getState().addTask(toTask(data as TaskRow));
        useTaskStore.getState().setLoading(false);
      },
      setError: useTaskStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toTask(result.data as TaskRow);
  }
  return null;
}

export async function updateTask(input: UpdateTaskInput): Promise<Task | null> {
  const parsed = updateTaskSchema.parse(input);
  const { id, ...updates } = parsed;

  const result = await serviceMutation(
    () => taskService.update(id, updates),
    {
      onSuccess: (data) => {
        useTaskStore.getState().updateTask(id, toTask(data as TaskRow));
        useTaskStore.getState().setLoading(false);
      },
      setError: useTaskStore.getState().setError,
    }
  );

  if (result.success && result.data) {
    return toTask(result.data as TaskRow);
  }
  return null;
}

export async function deleteTask(id: string): Promise<void> {
  const store = useTaskStore.getState();
  await serviceMutation(
    () => taskService.delete(id),
    {
      onSuccess: () => {
        store.removeTask(id);
        store.setLoading(false);
      },
      setError: store.setError,
    }
  );
}

export async function bulkDeleteTasks(ids: string[]): Promise<void> {
  const store = useTaskStore.getState();
  await Promise.all(ids.map((id) =>
    serviceMutation(
      () => taskService.delete(id),
      {
        onSuccess: () => {
          store.removeTask(id);
          store.setLoading(false);
        },
        setError: store.setError,
      }
    )
  ));
}

export async function bulkUpdateStatus(ids: string[], status: TaskStatus): Promise<void> {
  const store = useTaskStore.getState();
  await Promise.all(ids.map((id) => {
    const existing = store.tasks[id];
    if (existing) {
      return serviceMutation(
        () => taskService.update(id, { status, completed_at: status === "done" ? new Date().toISOString() : null }),
        {
          onSuccess: () => {
            store.updateTask(id, { status, completedAt: status === "done" ? new Date().toISOString() : null });
            store.setLoading(false);
          },
          setError: store.setError,
        }
      );
    }
    return Promise.resolve();
  }));
}

export async function bulkUpdatePriority(ids: string[], priority: TaskPriority): Promise<void> {
  const store = useTaskStore.getState();
  await Promise.all(ids.map((id) => {
    if (store.tasks[id]) {
      return serviceMutation(
        () => taskService.update(id, { priority }),
        {
          onSuccess: () => {
            store.updateTask(id, { priority });
            store.setLoading(false);
          },
          setError: store.setError,
        }
      );
    }
    return Promise.resolve();
  }));
}