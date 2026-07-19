import { NotificationRepository } from "./repositories/notifications.repository";
import { createNotificationSchema } from "./validators/notifications";
import { getSupabaseClient, validateSchema, defaultQueryParams } from "./services-utils";
import type { ServiceResult, QueryParams, PaginatedResult } from "./types";
import type { NotificationRow } from "./repositories/notifications.repository";

export const notificationService = {
  async create(input: unknown, userId: string): Promise<ServiceResult<NotificationRow>> {
    const validation = validateSchema(createNotificationSchema, input);
    if (!validation.success) return validation as unknown as ServiceResult<NotificationRow>;

    const supabase = await getSupabaseClient();
    const repo = new NotificationRepository(supabase);
    return repo.create({ ...validation.data, user_id: userId });
  },

  async getById(id: string): Promise<ServiceResult<NotificationRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NotificationRepository(supabase);
    return repo.getById(id);
  },

  async getAll(params?: QueryParams): Promise<PaginatedResult<NotificationRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NotificationRepository(supabase);
    const query = defaultQueryParams(params);
    return repo.getAll(query);
  },

  async markRead(id: string): Promise<ServiceResult<NotificationRow>> {
    const supabase = await getSupabaseClient();
    const repo = new NotificationRepository(supabase);
    return repo.update(id, { read_at: new Date().toISOString() });
  },

  async delete(id: string): Promise<ServiceResult<void>> {
    const supabase = await getSupabaseClient();
    const repo = new NotificationRepository(supabase);
    return repo.hardDelete(id);
  },
};
