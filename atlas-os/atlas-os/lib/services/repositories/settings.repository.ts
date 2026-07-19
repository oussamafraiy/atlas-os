import { BaseRepository } from "../base.repository";

export interface SettingRow {
  id: string;
  user_id: string;
  workspace_id: string | null;
  key: string;
  value: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export class SettingRepository extends BaseRepository<SettingRow> {
  protected tableName = "settings";
  protected selectFields = "*";
}
