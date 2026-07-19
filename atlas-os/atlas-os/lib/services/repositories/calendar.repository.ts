import { BaseRepository } from "../base.repository";
import type { SoftDeletableEntity } from "../types";

export interface CalendarEventRow extends SoftDeletableEntity {
  user_id: string;
  workspace_id: string;
  title: string;
  description: string | null;
  start_time: string;
  end_time: string;
  all_day: boolean;
  color: string | null;
  category: string | null;
  tags: string[];
  location: string | null;
  url: string | null;
}

export class CalendarEventRepository extends BaseRepository<CalendarEventRow> {
  protected tableName = "calendar_events";
  protected selectFields = "*";
}
