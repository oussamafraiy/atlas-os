import { FocusSessionRepository, FocusBlockRepository, AvailabilitySlotRepository } from "./repositories/focus-sessions.repository";
import {
  createFocusSessionSchema,
  updateFocusSessionSchema,
  createFocusBlockSchema,
  updateFocusBlockSchema,
  createAvailabilitySlotSchema,
  updateAvailabilitySlotSchema,
} from "./validators/focus-sessions";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { FocusSessionRow, FocusBlockRow, AvailabilitySlotRow } from "./repositories/focus-sessions.repository";

export const focusSessionService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<FocusSessionRow>> {
    const validation = validateSchema(createFocusSessionSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<FocusSessionRow>;

    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<FocusSessionRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<FocusSessionRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<FocusSessionRow>> {
    const validation = validateSchema(updateFocusSessionSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<FocusSessionRow>;

    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<FocusSessionRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<FocusSessionRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusSessionRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const focusBlockService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<FocusBlockRow>> {
    const validation = validateSchema(createFocusBlockSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<FocusBlockRow>;

    const supabase = await getSupabaseClient();
    const repo = new FocusBlockRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<FocusBlockRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusBlockRepository(supabase);
    return repo.getById(id);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<FocusBlockRow>> {
    const validation = validateSchema(updateFocusBlockSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<FocusBlockRow>;

    const supabase = await getSupabaseClient();
    const repo = new FocusBlockRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<FocusBlockRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusBlockRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<FocusBlockRow>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusBlockRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new FocusBlockRepository(supabase);
    return repo.hardDelete(id);
  },
};

export const availabilitySlotService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<AvailabilitySlotRow>> {
    const validation = validateSchema(createAvailabilitySlotSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<AvailabilitySlotRow>;

    const supabase = await getSupabaseClient();
    const repo = new AvailabilitySlotRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async update(id: string, input: unknown): Promise<ServiceResult<AvailabilitySlotRow>> {
    const validation = validateSchema(updateAvailabilitySlotSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<AvailabilitySlotRow>;

    const supabase = await getSupabaseClient();
    const repo = new AvailabilitySlotRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new AvailabilitySlotRepository(supabase);
    return repo.hardDelete(id);
  },
};
