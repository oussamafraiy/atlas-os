import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface TaskRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  project_id: string | null;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  due_date: string | null;
  completed_at: string | null;
  tags: string[];
  sort_order: number;
  version: number;
}

export class TaskRepository extends BaseRepository<TaskRow> {
  protected tableName = "tasks";
  protected selectFields = "*";
}
