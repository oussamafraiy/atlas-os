import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface ReviewRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  type: string;
  period_start: string;
  period_end: string;
  title: string;
  content: string | null;
  wins: string[];
  challenges: string[];
  learnings: string[];
  next_actions: string[];
  mood: string | null;
  productivity: number | null;
  is_completed: boolean;
}

export class ReviewRepository extends BaseRepository<ReviewRow> {
  protected tableName = "reviews";
  protected selectFields = "*";
}
