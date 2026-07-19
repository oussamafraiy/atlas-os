import { GoalRepository, KeyResultRepository, MilestoneRepository } from "./repositories/goals.repository";
import {
  createGoalSchema,
  updateGoalSchema,
  createKeyResultSchema,
  updateKeyResultSchema,
  createMilestoneSchema,
  updateMilestoneSchema,
} from "./validators/goals";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { GoalRow, KeyResultRow, MilestoneRow } from "./repositories/goals.repository";

export const goalService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<GoalRow>> {
    const validation = validateSchema(createGoalSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<GoalRow>;

    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<GoalRow>> {
    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<GoalRow>> {
    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<GoalRow>> {
    const validation = validateSchema(updateGoalSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<GoalRow>;

    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<GoalRow>> {
    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<GoalRow>> {
    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new GoalRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const keyResultService = {
  async create(input: unknown): Promise<ServiceResult<KeyResultRow>> {
    const validation = validateSchema(createKeyResultSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<KeyResultRow>;

    const supabase = await getSupabaseClient();
    const repo = new KeyResultRepository(supabase);
    return repo.create(validation.data as Record<string, unknown>);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<KeyResultRow>> {
    const validation = validateSchema(updateKeyResultSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<KeyResultRow>;

    const supabase = await getSupabaseClient();
    const repo = new KeyResultRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new KeyResultRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const milestoneService = {
  async create(input: unknown): Promise<ServiceResult<MilestoneRow>> {
    const validation = validateSchema(createMilestoneSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<MilestoneRow>;

    const supabase = await getSupabaseClient();
    const repo = new MilestoneRepository(supabase);
    return repo.create(validation.data as Record<string, unknown>);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<MilestoneRow>> {
    const validation = validateSchema(updateMilestoneSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<MilestoneRow>;

    const supabase = await getSupabaseClient();
    const repo = new MilestoneRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new MilestoneRepository(supabase);
    return repo.hardDelete(id);
  },
};
