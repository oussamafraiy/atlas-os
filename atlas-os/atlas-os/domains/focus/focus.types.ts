import type { Entity, SoftDeletable } from "@/shared/types/entity";

export interface FocusSession extends Entity, SoftDeletable {
  userId: string;
  title: string;
  plannedMinutes: number;
  actualSeconds: number;
  isCompleted: boolean;
  tags: string[];
}

export interface FocusSessionSummary {
  id: string;
  title: string;
  plannedMinutes: number;
  actualSeconds: number;
  isCompleted: boolean;
  tags: string[];
  createdAt: string;
}

export interface FocusSessionStats {
  total: number;
  completed: number;
  totalMinutes: number;
  todayMinutes: number;
}

export type TimerState = "idle" | "running" | "paused" | "finished";
