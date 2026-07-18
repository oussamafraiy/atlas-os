/**
 * Atlas OS — Goal Domain Types
 *
 * Core domain model for goals, objectives, and key results.
 * A Goal represents a desired outcome with measurable progress.
 *
 * Concepts:
 *   - Goal: A desired outcome (e.g., "Learn TypeScript", "Run a marathon")
 *   - KeyResult: Measurable milestone tracking goal progress (OKR model)
 *   - Milestone: Time-bound checkpoints within a goal's lifecycle
 *   - Status: Lifecycle state of a goal
 *   - Priority: Relative importance within the goal hierarchy
 */

import type { Entity, SoftDeletable, Versioned } from "@/shared/types/entity";

/* -------------------------------------------------------------------------- */
/*  Enums                                                                     */
/* -------------------------------------------------------------------------- */

/** Lifecycle status of a goal */
export enum GoalStatus {
  /** Goal is defined but work hasn't started */
  Draft = "draft",
  /** Work is actively in progress */
  Active = "active",
  /** Goal is paused temporarily */
  Paused = "paused",
  /** Goal has been completed successfully */
  Completed = "completed",
  /** Goal was abandoned or no longer relevant */
  Archived = "archived",
}

/** Priority level within the goal hierarchy */
export enum GoalPriority {
  /** Low priority — nice to have */
  Low = "low",
  /** Medium priority — important but not urgent */
  Medium = "medium",
  /** High priority — critical for current quarter */
  High = "high",
  /** Urgent priority — immediate attention required */
  Urgent = "urgent",
}

/** Visibility of a goal */
export enum GoalVisibility {
  /** Visible only to the owner */
  Private = "private",
  /** Visible to the workspace/team */
  Team = "team",
  /** Visible to everyone */
  Public = "public",
}

/** Timeframe category for goal planning */
export enum GoalTimeframe {
  /** A single day goal */
  Daily = "daily",
  /** Weekly sprint goal */
  Weekly = "weekly",
  /** Monthly objective */
  Monthly = "monthly",
  /** Quarterly OKR */
  Quarterly = "quarterly",
  /** Yearly aspiration */
  Yearly = "yearly",
  /** Long-term aspiration with no fixed end date */
  LongTerm = "long_term",
}

/** Key Result status */
export enum KeyResultStatus {
  /** Not started */
  NotStarted = "not_started",
  /** In progress */
  InProgress = "in_progress",
  /** At risk of not meeting target */
  AtRisk = "at_risk",
  /** On track to meet target */
  OnTrack = "on_track",
  /** Completed */
  Completed = "completed",
}

/** Milestone status */
export enum MilestoneStatus {
  Pending = "pending",
  InProgress = "in_progress",
  Achieved = "achieved",
  Missed = "missed",
}

/* -------------------------------------------------------------------------- */
/*  Core Entity Interfaces                                                    */
/* -------------------------------------------------------------------------- */

/**
 * A Key Result is a measurable outcome that defines success for a goal.
 * Adapted from the OKR framework.
 */
export interface KeyResult extends Entity, SoftDeletable {
  /** Foreign key — parent goal */
  goalId: string;
  /** Title (e.g., "Increase test coverage to 80%") */
  title: string;
  /** Optional detailed description */
  description: string | null;
  /** Current measured value */
  currentValue: number;
  /** Starting value when the key result was created */
  startValue: number;
  /** Target value to achieve */
  targetValue: number;
  /** Unit of measurement (e.g., "percentage", "count", "dollars") */
  unit: string;
  /** Current status */
  status: KeyResultStatus;
  /** Order within the goal's key results list */
  sortOrder: number;
}

/**
 * A Milestone is a significant event or checkpoint within a goal's timeline.
 */
export interface Milestone extends Entity, SoftDeletable {
  /** Foreign key — parent goal */
  goalId: string;
  /** Milestone title */
  title: string;
  /** Optional description */
  description: string | null;
  /** Target date for this milestone */
  dueDate: string | null;
  /** Whether this milestone was achieved */
  status: MilestoneStatus;
  /** When the milestone was actually achieved */
  achievedAt: string | null;
}

/**
 * A Note attached to a goal — can be used for reflections, context, or updates.
 */
export interface GoalNote extends Entity {
  /** Foreign key — parent goal */
  goalId: string;
  /** Note content (markdown supported) */
  content: string;
  /** Type of note for filtering */
  type: "reflection" | "update" | "context" | "resource";
}

/* -------------------------------------------------------------------------- */
/*  Main Goal Entity                                                          */
/* -------------------------------------------------------------------------- */

/**
 * Goal is the central entity of the Goals domain.
 * It represents a desired outcome with measurable progress,
 * tracked via key results and milestones.
 */
export interface Goal extends Entity, SoftDeletable, Versioned {
  /** User/owner ID */
  userId: string;
  /** Goal title */
  title: string;
  /** Detailed description */
  description: string | null;
  /** Current lifecycle status */
  status: GoalStatus;
  /** Priority level */
  priority: GoalPriority;
  /** Visibility */
  visibility: GoalVisibility;
  /** Timeframe category */
  timeframe: GoalTimeframe;

  /** Target completion date */
  targetDate: string | null;
  /** Actual completion date */
  completedAt: string | null;
  /** Start date for the goal period */
  startDate: string | null;

  /** Progress percentage (cached, computed from key results) */
  progress: number;
  /** Confidence level (0–1) */
  confidence: number;

  /** Optional parent goal for hierarchical goals */
  parentGoalId: string | null;
  /** Order among sibling goals */
  sortOrder: number;

  /** Tags for categorization */
  tags: string[];
  /** Color for visual identification */
  color: string | null;

  /** Related key results */
  keyResults: KeyResult[];
  /** Related milestones */
  milestones: Milestone[];
  /** Related notes */
  notes: GoalNote[];
}

/* -------------------------------------------------------------------------- */
/*  Aggregate / View Models                                                   */
/* -------------------------------------------------------------------------- */

/**
 * Goal Summary — lightweight projection for list views.
 * Includes computed fields and omits nested collections.
 */
export interface GoalSummary {
  id: string;
  title: string;
  status: GoalStatus;
  priority: GoalPriority;
  timeframe: GoalTimeframe;
  progress: number;
  confidence: number;
  targetDate: string | null;
  tags: string[];
  color: string | null;
  keyResultCount: number;
  milestoneCount: number;
  completedMilestoneCount: number;
  noteCount: number;
  createdAt: string;
  updatedAt: string;
}

/**
 * Goal Tree Node — for hierarchical goal visualization.
 */
export interface GoalTreeNode {
  goal: GoalSummary;
  children: GoalTreeNode[];
}

/* -------------------------------------------------------------------------- */
/*  Filter & Query Types                                                      */
/* -------------------------------------------------------------------------- */

/** Filters for querying goals */
export interface GoalFilters {
  status?: GoalStatus[];
  priority?: GoalPriority[];
  timeframe?: GoalTimeframe[];
  tags?: string[];
  search?: string;
  isOverdue?: boolean;
  isCompleted?: boolean;
}

/** Sort options for goal lists */
export type GoalSortField = "createdAt" | "updatedAt" | "targetDate" | "priority" | "progress" | "title";
export type SortDirection = "asc" | "desc";

export interface GoalSortConfig {
  field: GoalSortField;
  direction: SortDirection;
}