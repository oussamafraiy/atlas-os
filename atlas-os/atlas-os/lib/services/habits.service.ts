import { HabitRepository, HabitLogRepository } from "./repositories/habits.repository";
import { createHabitSchema, updateHabitSchema, createHabitLogSchema, updateHabitLogSchema } from "./validators/habits";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { HabitRow, HabitLogRow } from "./repositories/habits.repository";

export const habitService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<HabitRow>> {
    const validation = validateSchema(createHabitSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<HabitRow>;

    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<HabitRow>> {
    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<HabitRow>> {
    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<HabitRow>> {
    const validation = validateSchema(updateHabitSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<HabitRow>;

    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<HabitRow>> {
    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<HabitRow>> {
    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new HabitRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const habitLogService = {
  async create(input: unknown, userId: string): Promise<ServiceResult<HabitLogRow>> {
    const validation = validateSchema(createHabitLogSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<HabitLogRow>;

    const supabase = await getSupabaseClient();
    const repo = new HabitLogRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId });
  },

  async update(id: string, input: unknown): Promise<ServiceResult<HabitLogRow>> {
    const validation = validateSchema(updateHabitLogSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<HabitLogRow>;

    const supabase = await getSupabaseClient();
    const repo = new HabitLogRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new HabitLogRepository(supabase);
    return repo.hardDelete(id);
  },
};
