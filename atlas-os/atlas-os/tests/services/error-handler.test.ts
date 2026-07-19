import { describe, it, expect } from "vitest";
import {
  handlePostgrestError,
  success,
  failure,
  paginatedSuccess,
  paginatedFailure,
} from "@/lib/services/error-handler";
import type { PostgrestError } from "@supabase/supabase-js";

function createPostgrestError(code: string, message: string, details?: string, hint?: string): PostgrestError {
  return { code, message, details: details ?? "", hint: hint ?? "" };
}

describe("handlePostgrestError", () => {
  it("maps code 23505 to duplicate record message", () => {
    const error = createPostgrestError("23505", "duplicate key");
    const result = handlePostgrestError(error);
    expect(result.success).toBe(false);
    expect(result.data).toBeNull();
    expect(result.error).toBe("A record with this value already exists");
  });

  it("maps code 23503 to referenced record not found", () => {
    const error = createPostgrestError("23503", "foreign key violation");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("Referenced record not found");
  });

  it("maps code 23502 to required field missing", () => {
    const error = createPostgrestError("23502", "null value in column");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("A required field is missing");
  });

  it("maps code 42P01 to table not found", () => {
    const error = createPostgrestError("42P01", "relation does not exist");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("Table not found");
  });

  it("maps code 42501 to no permission", () => {
    const error = createPostgrestError("42501", "permission denied");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("You don't have permission to perform this action");
  });

  it("maps code PGRST116 to record not found", () => {
    const error = createPostgrestError("PGRST116", "JSON object requested");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("Record not found");
  });

  it("maps unknown code to default message using error.message", () => {
    const error = createPostgrestError("99999", "Some unknown error");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("Some unknown error");
  });

  it("handles unknown code with empty message", () => {
    const error = createPostgrestError("99999", "");
    const result = handlePostgrestError(error);
    expect(result.error).toBe("An unexpected database error occurred");
  });
});

describe("success", () => {
  it("returns success result with data", () => {
    const result = success({ id: "1", name: "test" });
    expect(result.success).toBe(true);
    expect(result.data).toEqual({ id: "1", name: "test" });
    expect(result.error).toBeNull();
  });

  it("works with primitive values", () => {
    const result = success(42);
    expect(result.success).toBe(true);
    expect(result.data).toBe(42);
  });

  it("works with null data", () => {
    const result = success(null);
    expect(result.success).toBe(true);
    expect(result.data).toBeNull();
  });
});

describe("failure", () => {
  it("returns failure result with error message", () => {
    const result = failure("Something went wrong");
    expect(result.success).toBe(false);
    expect(result.data).toBeNull();
    expect(result.error).toBe("Something went wrong");
  });

  it("works with empty string", () => {
    const result = failure("");
    expect(result.success).toBe(false);
    expect(result.error).toBe("");
  });
});

describe("paginatedSuccess", () => {
  it("returns paginated result with calculated totalPages", () => {
    const data = [{ id: 1 }, { id: 2 }, { id: 3 }];
    const result = paginatedSuccess(data, 30, 2, 10);
    expect(result.success).toBe(true);
    expect(result.data).toEqual(data);
    expect(result.error).toBeNull();
    expect(result.count).toBe(30);
    expect(result.page).toBe(2);
    expect(result.pageSize).toBe(10);
    expect(result.totalPages).toBe(3);
  });

  it("handles empty data with zero count", () => {
    const result = paginatedSuccess([], 0, 1, 50);
    expect(result.success).toBe(true);
    expect(result.data).toEqual([]);
    expect(result.totalPages).toBe(0);
  });

  it("handles count less than pageSize", () => {
    const result = paginatedSuccess([{ id: 1 }], 1, 1, 50);
    expect(result.totalPages).toBe(1);
  });

  it("handles exact division", () => {
    const result = paginatedSuccess([{ id: 1 }], 50, 1, 10);
    expect(result.totalPages).toBe(5);
  });

  it("rounds up totalPages", () => {
    const result = paginatedSuccess([{ id: 1 }], 51, 1, 10);
    expect(result.totalPages).toBe(6);
  });
});

describe("paginatedFailure", () => {
  it("returns empty paginated failure", () => {
    const result = paginatedFailure("Failed to fetch");
    expect(result.success).toBe(false);
    expect(result.data).toEqual([]);
    expect(result.error).toBe("Failed to fetch");
    expect(result.count).toBe(0);
    expect(result.page).toBe(0);
    expect(result.pageSize).toBe(0);
    expect(result.totalPages).toBe(0);
  });
});
