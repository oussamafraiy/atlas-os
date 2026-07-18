/**
 * Atlas OS — Task Domain Types
 *
 * Core domain model for tasks — the atomic unit of execution.
 * A Task represents a single actionable item with status,
 * priority, and metadata for scheduling and tracking.
 */

import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

export type TaskStatus = "todo" | "doing" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Task extends Entity, SoftDeletable, Versioned {
  userId: string;
  projectId: string | null;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  completedAt: string | null;
  tags: string[];
  sortOrder: number;
}

export interface TaskSummary {
  id: string;
  title: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  tags: string[];
  projectName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface TaskFilters {
  status?: TaskStatus[];
  priority?: TaskPriority[];
  projectId?: string[];
  tags?: string[];
  search?: string;
  isOverdue?: boolean;
}

export interface TaskSortConfig {
  field: "createdAt" | "updatedAt" | "dueDate" | "priority" | "title";
  direction: "asc" | "desc";
}