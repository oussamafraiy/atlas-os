import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface NoteRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string;
  content: string;
  tags: string[];
  version: number;
}

export class NoteRepository extends BaseRepository<NoteRow> {
  protected tableName = "knowledge_notes";
  protected selectFields = "*";
}
