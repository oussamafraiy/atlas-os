import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface FocusSessionRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string;
  planned_minutes: number;
  actual_seconds: number;
  is_completed: boolean;
  tags: string[];
}

export interface FocusBlockRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  block_date: string;
  start_time: string;
  end_time: string;
  is_completed: boolean;
  is_recurring: boolean;
  recurring_pattern: string | null;
  tags: string[];
  color: string | null;
}

export interface AvailabilitySlotRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  day_of_week: string;
  start_time: string;
  end_time: string;
  is_available: boolean;
  label: string | null;
  type: string;
}

export class FocusSessionRepository extends BaseRepository<FocusSessionRow> {
  protected tableName = "focus_sessions";
  protected selectFields = "*";
}

export class FocusBlockRepository extends BaseRepository<FocusBlockRow> {
  protected tableName = "focus_blocks";
  protected selectFields = "*";
}

export class AvailabilitySlotRepository extends BaseRepository<AvailabilitySlotRow> {
  protected tableName = "availability_slots";
  protected selectFields = "*";
}
