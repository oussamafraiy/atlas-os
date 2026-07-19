import { SettingRepository } from "./repositories/settings.repository";
import { createSettingSchema, updateSettingSchema } from "./validators/settings";
import { getSupabaseClient, validateSchema, defaultQueryParams } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { SettingRow } from "./repositories/settings.repository";

export const settingService = {
  async create(input: unknown, userId: string): Promise<ServiceResult<SettingRow>> {
    const validation = validateSchema(createSettingSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<SettingRow>;

    const supabase = await getSupabaseClient();
    const repo = new SettingRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId });
  },

  async getById(id: string): Promise<ServiceResult<SettingRow>> {
    const supabase = await getSupabaseClient();
    const repo = new SettingRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<SettingRow>> {
    const supabase = await getSupabaseClient();
    const repo = new SettingRepository(supabase);
    const query = defaultQueryParams(params);
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<SettingRow>> {
    const validation = validateSchema(updateSettingSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<SettingRow>;

    const supabase = await getSupabaseClient();
    const repo = new SettingRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new SettingRepository(supabase);
    return repo.hardDelete(id);
  },
};
