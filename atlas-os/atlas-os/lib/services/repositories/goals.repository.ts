import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface GoalRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  visibility: string;
  timeframe: string;
  target_date: string | null;
  start_date: string | null;
  completed_at: string | null;
  progress: number;
  confidence: number;
  parent_goal_id: string | null;
  sort_order: number;
  tags: string[];
  color: string | null;
  version: number;
}

export interface KeyResultRow extends SoftDeletableEntity {
  goal_id: string;
  title: string;
  description: string | null;
  current_value: number;
  start_value: number;
  target_value: number;
  unit: string;
  status: string;
  sort_order: number;
}

export interface MilestoneRow extends SoftDeletableEntity {
  goal_id: string;
  title: string;
  description: string | null;
  due_date: string | null;
  status: string;
  achieved_at: string | null;
}

export interface GoalNoteRow {
  id: string;
  goal_id: string;
  content: string;
  type: string;
  created_at: string;
}

export class GoalRepository extends BaseRepository<GoalRow> {
  protected tableName = "goals";
  protected selectFields = "*";
}

export class KeyResultRepository extends BaseRepository<KeyResultRow> {
  protected tableName = "key_results";
  protected selectFields = "*";
}

export class MilestoneRepository extends BaseRepository<MilestoneRow> {
  protected tableName = "milestones";
  protected selectFields = "*";
}

export class GoalNoteRepository extends BaseRepository<GoalNoteRow> {
  protected tableName = "goal_notes";
  protected selectFields = "*";
}
