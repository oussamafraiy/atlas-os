import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";

const mockGetAll = vi.hoisted(() => vi.fn());

vi.mock("@/lib/services/repositories/knowledge.repository", () => ({
  KnowledgeRepository: class {
    getAll = mockGetAll;
  },
}));

import { useKnowledge } from "@/lib/services/hooks/use-knowledge";

describe("useKnowledge", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns loading as true initially", () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    const { result } = renderHook(() => useKnowledge());
    expect(result.current.loading).toBe(true);
  });

  it("returns loading as false after successful fetch", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    const { result } = renderHook(() => useKnowledge());
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it("returns fetched data on success", async () => {
    const rows = [{ id: "1", title: "Doc 1" }, { id: "2", title: "Doc 2" }];
    mockGetAll.mockResolvedValue({ success: true, data: rows });
    const { result } = renderHook(() => useKnowledge());
    await waitFor(() => {
      expect(result.current.data).toEqual(rows);
    });
  });

  it("sets error on service failure", async () => {
    mockGetAll.mockResolvedValue({ success: false, error: "Database error" });
    const { result } = renderHook(() => useKnowledge());
    await waitFor(() => {
      expect(result.current.error).toBe("Database error");
    });
  });

  it("creates supabase client and repository", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    renderHook(() => useKnowledge());
    await waitFor(() => {
      expect(createClient).toHaveBeenCalledOnce();
    });
  });

  it("passes default params to getAll", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    renderHook(() => useKnowledge());
    await waitFor(() => {
      const callParams = mockGetAll.mock.calls[0][0];
      expect(callParams.pagination).toEqual({ page: 1, pageSize: 50 });
      expect(callParams.filters).toContainEqual({ field: "deleted_at", operator: "is", value: null });
      expect(callParams.searchFields).toEqual(["title", "content"]);
    });
  });

  it("merges custom params with defaults", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    renderHook(() =>
      useKnowledge({
        pagination: { page: 2, pageSize: 10 },
        filters: [{ field: "type", operator: "eq", value: "article" }],
      })
    );
    await waitFor(() => {
      const callParams = mockGetAll.mock.calls[0][0];
      expect(callParams.pagination).toEqual({ page: 2, pageSize: 10 });
      expect(callParams.filters).toContainEqual({ field: "deleted_at", operator: "is", value: null });
      expect(callParams.filters).toContainEqual({ field: "type", operator: "eq", value: "article" });
    });
  });

  it("exposes result object", async () => {
    const paginatedResult = { success: true, data: [{ id: "1", title: "Doc 1" }], count: 1, page: 1, pageSize: 50, totalPages: 1 };
    mockGetAll.mockResolvedValue(paginatedResult);
    const { result } = renderHook(() => useKnowledge());
    await waitFor(() => {
      expect(result.current.result).toEqual(paginatedResult);
    });
  });
});
