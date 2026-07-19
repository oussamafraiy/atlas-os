import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface KnowledgeRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string;
  url: string | null;
  content: string | null;
  type: string;
  tags: string[];
  version: number;
}

export class KnowledgeRepository extends BaseRepository<KnowledgeRow> {
  protected tableName = "knowledge";
  protected selectFields = "*";
}
