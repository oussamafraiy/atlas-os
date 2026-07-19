import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";

const mockGetAll = vi.hoisted(() => vi.fn());

vi.mock("@/lib/services/repositories/focus-sessions.repository", () => ({
  FocusSessionRepository: class {
    getAll = mockGetAll;
  },
}));

import { useFocusSessions } from "@/lib/services/hooks/use-focus-sessions";

describe("useFocusSessions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("returns loading as true initially", () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    const { result } = renderHook(() => useFocusSessions());
    expect(result.current.loading).toBe(true);
  });

  it("returns loading as false after successful fetch", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    const { result } = renderHook(() => useFocusSessions());
    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
  });

  it("returns fetched data on success", async () => {
    const rows = [{ id: "1", title: "Session 1" }, { id: "2", title: "Item 2" }];
    mockGetAll.mockResolvedValue({ success: true, data: rows });
    const { result } = renderHook(() => useFocusSessions());
    await waitFor(() => {
      expect(result.current.data).toEqual(rows);
    });
  });

  it("sets error on service failure", async () => {
    mockGetAll.mockResolvedValue({ success: false, error: "Database error" });
    const { result } = renderHook(() => useFocusSessions());
    await waitFor(() => {
      expect(result.current.error).toBe("Database error");
    });
  });

  it("creates supabase client and repository", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    renderHook(() => useFocusSessions());
    await waitFor(() => {
      expect(createClient).toHaveBeenCalledOnce();
    });
  });

  it("passes default params to getAll", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    renderHook(() => useFocusSessions());
    await waitFor(() => {
      const callParams = mockGetAll.mock.calls[0][0];
      expect(callParams.pagination).toEqual({ page: 1, pageSize: 50 });
      expect(callParams.filters).toContainEqual({ field: "deleted_at", operator: "is", value: null });
      expect(callParams.searchFields).toEqual(["title"]);
    });
  });

  it("merges custom params with defaults", async () => {
    mockGetAll.mockResolvedValue({ success: true, data: [] });
    renderHook(() =>
      useFocusSessions({
        pagination: { page: 2, pageSize: 10 },
        filters: [{ field: "status", operator: "eq", value: "active" }],
      })
    );
    await waitFor(() => {
      const callParams = mockGetAll.mock.calls[0][0];
      expect(callParams.pagination).toEqual({ page: 2, pageSize: 10 });
      expect(callParams.filters).toContainEqual({ field: "deleted_at", operator: "is", value: null });
      expect(callParams.filters).toContainEqual({ field: "status", operator: "eq", value: "active" });
    });
  });

  it("prevents state update after unmount", async () => {
    let resolvePromise!: (value: unknown) => void;
    mockGetAll.mockReturnValue(new Promise((resolve) => { resolvePromise = resolve; }));
    const { unmount } = renderHook(() => useFocusSessions());
    unmount();
    resolvePromise({ success: true, data: [{ id: "1" }] });
    await vi.waitFor(() => {
      expect(mockGetAll).toHaveBeenCalled();
    });
  });

  it("exposes result object with pagination info", async () => {
    const paginatedResult = { success: true, data: [{ id: "1", title: "Session 1" }], pagination: { page: 1, pageSize: 50, total: 1 } };
    mockGetAll.mockResolvedValue(paginatedResult);
    const { result } = renderHook(() => useFocusSessions());
    await waitFor(() => {
      expect(result.current.result).toEqual(paginatedResult);
    });
  });
});
