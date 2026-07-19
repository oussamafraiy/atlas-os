import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface HabitRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  frequency: string;
  category: string | null;
  tags: string[];
  color: string | null;
  target_count: number;
  current_streak: number;
  longest_streak: number;
  total_completions: number;
  sort_order: number;
  is_archived: boolean;
  version: number;
}

export interface HabitLogRow {
  id: string;
  habit_id: string;
  user_id: string;
  date: string;
  completed: boolean;
  note: string | null;
  created_at: string;
}

export class HabitRepository extends BaseRepository<HabitRow> {
  protected tableName = "habits";
  protected selectFields = "*";
}

export class HabitLogRepository extends BaseRepository<HabitLogRow> {
  protected tableName = "habit_logs";
  protected selectFields = "*";
}
