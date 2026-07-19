import { NoteRepository } from "./repositories/notes.repository";
import { createNoteSchema, updateNoteSchema } from "./validators/notes";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { NoteRow } from "./repositories/notes.repository";

export const noteService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<NoteRow>> {
    const validation = validateSchema(createNoteSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<NoteRow>;

    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<NoteRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<NoteRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<NoteRow>> {
    const validation = validateSchema(updateNoteSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<NoteRow>;

    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<NoteRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<NoteRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new NoteRepository(supabase);
    return repo.hardDelete(id);
  },
};
