import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface JournalEntryRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string | null;
  content: string;
  mood: string | null;
  tags: string[];
  entry_date: string;
}

export class JournalEntryRepository extends BaseRepository<JournalEntryRow> {
  protected tableName = "journal_entries";
  protected selectFields = "*";
}
