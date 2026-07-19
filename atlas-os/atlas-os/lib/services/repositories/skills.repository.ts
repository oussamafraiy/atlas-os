import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface SkillRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  category: string;
  level: string;
  progress: number;
  tags: string[];
  version: number;
}

export interface SkillRoadmapItemRow {
  id: string;
  skill_id: string;
  title: string;
  description: string | null;
  completed: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

export interface PracticeSessionRow {
  id: string;
  skill_id: string;
  date: string;
  duration: number;
  notes: string;
  type: string;
  created_at: string;
}

export interface SkillNoteRow {
  id: string;
  skill_id: string;
  content: string;
  created_at: string;
}

export class SkillRepository extends BaseRepository<SkillRow> {
  protected tableName = "skills";
  protected selectFields = "*";
}

export class SkillRoadmapItemRepository extends BaseRepository<SkillRoadmapItemRow> {
  protected tableName = "skill_roadmap_items";
  protected selectFields = "*";
}

export class PracticeSessionRepository extends BaseRepository<PracticeSessionRow> {
  protected tableName = "practice_sessions";
  protected selectFields = "*";
}

export class SkillNoteRepository extends BaseRepository<SkillNoteRow> {
  protected tableName = "skill_notes";
  protected selectFields = "*";
}
