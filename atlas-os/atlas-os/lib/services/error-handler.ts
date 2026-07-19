import type { PostgrestError } from "@supabase/supabase-js";
import type { ServiceResult } from "./types";

function mapPostgrestError(error: PostgrestError): string {
  switch (error.code) {
    case "23505":
      return "A record with this value already exists";
    case "23503":
      return "Referenced record not found";
    case "23502":
      return "A required field is missing";
    case "42P01":
      return "Table not found";
    case "42501":
      return "You don't have permission to perform this action";
    case "PGRST116":
      return "Record not found";
    default:
      return error.message || "An unexpected database error occurred";
  }
}

export function handlePostgrestError<T>(error: PostgrestError): ServiceResult<T> {
  return {
    success: false,
    data: null,
    error: mapPostgrestError(error),
  };
}

export function success<T>(data: T): ServiceResult<T> {
  return { success: true, data, error: null };
}

export function failure<T>(message: string): ServiceResult<T> {
  return { success: false, data: null, error: message };
}

export function paginatedSuccess<T>(
  data: T[],
  count: number,
  page: number,
  pageSize: number
) {
  return {
    success: true as const,
    data,
    error: null,
    count,
    page,
    pageSize,
    totalPages: count > 0 ? Math.ceil(count / pageSize) : 0,
  };
}

export function paginatedFailure<T>(message: string) {
  return {
    success: false as const,
    data: [] as T[],
    error: message,
    count: 0,
    page: 0,
    pageSize: 0,
    totalPages: 0,
  };
}
