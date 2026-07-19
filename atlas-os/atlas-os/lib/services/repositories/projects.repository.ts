import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface ProjectRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  goal_id: string | null;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  target_date: string | null;
  start_date: string | null;
  completed_at: string | null;
  progress: number;
  confidence: number;
  sort_order: number;
  tags: string[];
  color: string | null;
  version: number;
}

export class ProjectRepository extends BaseRepository<ProjectRow> {
  protected tableName = "projects";
  protected selectFields = "*";
}
