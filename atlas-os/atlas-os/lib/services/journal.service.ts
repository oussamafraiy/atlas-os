import { JournalEntryRepository } from "./repositories/journal.repository";
import { createJournalEntrySchema, updateJournalEntrySchema } from "./validators/journal";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { JournalEntryRow } from "./repositories/journal.repository";

export const journalService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<JournalEntryRow>> {
    const validation = validateSchema(createJournalEntrySchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<JournalEntryRow>;

    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<JournalEntryRow>> {
    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<JournalEntryRow>> {
    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<JournalEntryRow>> {
    const validation = validateSchema(updateJournalEntrySchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<JournalEntryRow>;

    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<JournalEntryRow>> {
    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<JournalEntryRow>> {
    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new JournalEntryRepository(supabase);
    return repo.hardDelete(id);
  },
};
