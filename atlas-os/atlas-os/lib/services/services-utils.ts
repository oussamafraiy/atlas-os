import { createClient } from "@/lib/supabase/client";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { QueryParams, ServiceResult, FilterParam } from "./types";

let browserClient: SupabaseClient | null = null;

function getBrowserClient(): SupabaseClient {
  if (!browserClient) {
    browserClient = createClient();
  }
  return browserClient;
}

export async function getSupabaseClient(): Promise<SupabaseClient> {
  return getBrowserClient();
}

export function validateSchema<T>(schema: { parse: (data: unknown) => T; safeParse: (data: unknown) => { success: true; data: T } | { success: false; error: { issues: { message: string }[] } } }, data: unknown): ServiceResult<T> {
  const result = schema.safeParse(data);

  if (!result.success) {
    const firstError = result.error.issues[0];
    return {
      success: false,
      data: null,
      error: firstError?.message ?? "Validation failed",
    };
  }

  return { success: true, data: result.data, error: null };
}

export function defaultQueryParams(params?: Partial<QueryParams>): QueryParams {
  return {
    pagination: { page: 1, pageSize: 50 },
    sort: [{ field: "created_at", direction: "desc" }],
    filters: [],
    search: "",
    searchFields: ["title"],
    ...params,
  };
}

export function notDeletedFilter(): FilterParam {
  return { field: "deleted_at", operator: "is", value: null };
}
