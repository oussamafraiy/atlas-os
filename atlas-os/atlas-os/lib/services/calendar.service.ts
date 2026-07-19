import { CalendarEventRepository } from "./repositories/calendar.repository";
import { createCalendarEventSchema, updateCalendarEventSchema } from "./validators/calendar";
import { getSupabaseClient, validateSchema, defaultQueryParams, notDeletedFilter } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { CalendarEventRow } from "./repositories/calendar.repository";

export const calendarService = {
  async create(input: unknown, userId: string, workspaceId: string): Promise<ServiceResult<CalendarEventRow>> {
    const validation = validateSchema(createCalendarEventSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<CalendarEventRow>;

    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId, workspace_id: workspaceId });
  },

  async getById(id: string): Promise<ServiceResult<CalendarEventRow>> {
    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<CalendarEventRow>> {
    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    const query = defaultQueryParams(params);
    query.filters = [notDeletedFilter(), ...(query.filters ?? [])];
    return repo.getAll(query);
  },

  async update(id: string, input: unknown): Promise<ServiceResult<CalendarEventRow>> {
    const validation = validateSchema(updateCalendarEventSchema, { ...(input as Record<string, unknown>), id });
    if (!validation.success) return validation as unknown as ServiceResult<CalendarEventRow>;

    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    return repo.update(id, validation.data as Record<string, unknown>);
  },

  async archive(id: string, userId: string): Promise<ServiceResult<CalendarEventRow>> {
    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    return repo.softDelete(id, userId);
  },

  async restore(id: string): Promise<ServiceResult<CalendarEventRow>> {
    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    return repo.restore(id);
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new CalendarEventRepository(supabase);
    return repo.hardDelete(id);
  },
};
