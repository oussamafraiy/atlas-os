/**
 * Atlas OS — Project Domain Types
 *
 * Core domain model for projects.
 * A Project represents a structured execution unit with a defined scope,
 * timeline, and completion criteria. Unlike Goals (aspirational/strategic),
 * Projects are tactical and have clear completion states.
 *
 * Concepts:
 *   - Project: A concrete deliverable or initiative (e.g., "Build MVP", "Design system migration")
 *   - Status: Lifecycle state of a project
 *   - Priority: Relative importance within the project hierarchy
 */

import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

/* -------------------------------------------------------------------------- */
/*  Enums                                                                     */
/* -------------------------------------------------------------------------- */

/** Lifecycle status of a project */
export enum ProjectStatus {
  /** Project is defined but work hasn't started */
  Planning = "planning",
  /** Work is actively in progress */
  Active = "active",
  /** Project is paused temporarily */
  Paused = "paused",
  /** Project has been completed successfully */
  Completed = "completed",
  /** Project was cancelled or abandoned */
  Cancelled = "cancelled",
}

/** Priority level within the project hierarchy */
export enum ProjectPriority {
  /** Low priority — nice to have */
  Low = "low",
  /** Medium priority — important but not urgent */
  Medium = "medium",
  /** High priority — critical for current quarter */
  High = "high",
  /** Urgent priority — immediate attention required */
  Urgent = "urgent",
}

/* -------------------------------------------------------------------------- */
/*  Core Entity Interface                                                     */
/* -------------------------------------------------------------------------- */

/**
 * A Project is a concrete execution unit with a defined scope and timeline.
 * Projects can optionally be linked to a parent Goal for strategic alignment.
 */
export interface Project extends Entity, SoftDeletable, Versioned {
  /** User/owner ID */
  userId: string;
  /** Optional foreign key — parent goal for strategic alignment */
  goalId: string | null;
  /** Project title */
  title: string;
  /** Detailed description */
  description: string | null;
  /** Current lifecycle status */
  status: ProjectStatus;
  /** Priority level */
  priority: ProjectPriority;

  /** Target completion date */
  targetDate: string | null;
  /** Actual completion date */
  completedAt: string | null;
  /** Start date for the project period */
  startDate: string | null;

  /** Progress percentage (0–100) */
  progress: number;
  /** Confidence level (0–1) */
  confidence: number;

  /** Order among sibling projects */
  sortOrder: number;

  /** Tags for categorization */
  tags: string[];
  /** Color for visual identification */
  color: string | null;

  /** Total number of tasks in this project (cached) */
  taskCount: number;
  /** Number of completed tasks (cached) */
  completedTaskCount: number;
}

/* -------------------------------------------------------------------------- */
/*  Aggregate / View Models                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Project Summary — lightweight projection for list views.
 * Includes computed fields and omits nested collections.
 */
export interface ProjectSummary {
  id: string;
  title: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  progress: number;
  confidence: number;
  targetDate: string | null;
  tags: string[];
  color: string | null;
  taskCount: number;
  completedTaskCount: number;
  createdAt: string;
  updatedAt: string;
}

/* -------------------------------------------------------------------------- */
/*  Filter & Query Types                                                      */
/* -------------------------------------------------------------------------- */

/** Filters for querying projects */
export interface ProjectFilters {
  status?: ProjectStatus[];
  priority?: ProjectPriority[];
  tags?: string[];
  search?: string;
  isOverdue?: boolean;
  isCompleted?: boolean;
}

/** Sort options for project lists */
export type ProjectSortField = "createdAt" | "updatedAt" | "targetDate" | "priority" | "progress" | "title";
export type SortDirection = "asc" | "desc";

export interface ProjectSortConfig {
  field: ProjectSortField;
  direction: SortDirection;
}