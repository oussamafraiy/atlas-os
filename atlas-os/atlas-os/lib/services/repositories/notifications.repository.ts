import { BaseRepository } from "../base.repository";

export interface NotificationRow {
  id: string;
  user_id: string;
  type: string;
  title: string;
  body: string | null;
  data: Record<string, unknown> | null;
  read_at: string | null;
  created_at: string;
}

export class NotificationRepository extends BaseRepository<NotificationRow> {
  protected tableName = "notifications";
  protected selectFields = "*";
}
