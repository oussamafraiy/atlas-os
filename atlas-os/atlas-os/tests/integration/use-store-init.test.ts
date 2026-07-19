import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useStoreInit } from "@/lib/services/use-store-init";

function createMockResult<T>(overrides?: Partial<{ success: boolean; data: T[]; error: string | null }>) {
  return {
    success: true,
    data: [] as T[],
    error: null,
    ...overrides,
  };
}

describe("useStoreInit", () => {
  const defaultProps = {
    fetchFn: vi.fn(),
    onSuccess: vi.fn(),
    setLoading: vi.fn(),
    setError: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("calls fetchFn on mount", () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult({ data: [{ id: 1 }] }));
    renderHook(() => useStoreInit({ ...defaultProps, fetchFn }));
    expect(fetchFn).toHaveBeenCalledOnce();
  });

  it("calls onSuccess with result data on success", async () => {
    const data = [{ id: 1, name: "Test" }];
    const fetchFn = vi.fn().mockResolvedValue(createMockResult({ data }));
    const onSuccess = vi.fn();

    renderHook(() => useStoreInit({ ...defaultProps, fetchFn, onSuccess }));

    await vi.waitFor(() => {
      expect(onSuccess).toHaveBeenCalledWith(data);
    });
  });

  it("calls setError on service failure", async () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult({ success: false, error: "Load failed" }));
    const setError = vi.fn();

    renderHook(() => useStoreInit({ ...defaultProps, fetchFn, setError }));

    await vi.waitFor(() => {
      expect(setError).toHaveBeenCalledWith("Load failed");
    });
  });

  it("calls setError on exception", async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error("Network error"));
    const setError = vi.fn();

    renderHook(() => useStoreInit({ ...defaultProps, fetchFn, setError }));

    await vi.waitFor(() => {
      expect(setError).toHaveBeenCalledWith("Network error");
    });
  });

  it("handles non-Error exceptions", async () => {
    const fetchFn = vi.fn().mockRejectedValue("string error");
    const setError = vi.fn();

    renderHook(() => useStoreInit({ ...defaultProps, fetchFn, setError }));

    await vi.waitFor(() => {
      expect(setError).toHaveBeenCalledWith("An unexpected error occurred");
    });
  });

  it("does not fetch when enabled is false", () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult());

    renderHook(() => useStoreInit({ ...defaultProps, fetchFn, enabled: false }));

    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("fetches when enabled changes from false to true", async () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult());

    const { rerender } = renderHook(
      ({ enabled }) => useStoreInit({ ...defaultProps, fetchFn, enabled }),
      { initialProps: { enabled: false } }
    );

    expect(fetchFn).not.toHaveBeenCalled();

    rerender({ enabled: true });

    await vi.waitFor(() => {
      expect(fetchFn).toHaveBeenCalledTimes(1);
    });
  });

  it("returns isLoading as true initially", () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult());
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn }));
    expect(result.current.isLoading).toBe(true);
  });

  it("returns isLoading as false after successful fetch", async () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult());
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn }));

    await vi.waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it("returns isLoading as false after failed fetch", async () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult({ success: false, error: "err" }));
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn }));

    await vi.waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
  });

  it("refetch works and calls fetchFn again", async () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult());
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn }));

    await vi.waitFor(() => {
      expect(fetchFn).toHaveBeenCalledTimes(1);
    });

    await act(async () => {
      await result.current.refetch();
    });

    expect(fetchFn).toHaveBeenCalledTimes(2);
  });

  it("refetch calls onSuccess with data", async () => {
    const data = [{ id: 99 }];
    const fetchFn = vi.fn().mockResolvedValue(createMockResult({ data }));
    const onSuccess = vi.fn();
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn, onSuccess }));

    await act(async () => {
      await result.current.refetch();
    });

    expect(onSuccess).toHaveBeenCalledWith(data);
  });

  it("refetch calls setError on failure", async () => {
    const fetchFn = vi.fn().mockResolvedValue(createMockResult({ success: false, error: "Refetch error" }));
    const setError = vi.fn();
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn, setError }));

    await act(async () => {
      await result.current.refetch();
    });

    expect(setError).toHaveBeenCalledWith("Refetch error");
  });

  it("refetch catches exceptions", async () => {
    const fetchFn = vi.fn().mockRejectedValue(new Error("Refetch crash"));
    const setError = vi.fn();
    const { result } = renderHook(() => useStoreInit({ ...defaultProps, fetchFn, setError }));

    await act(async () => {
      await result.current.refetch();
    });

    expect(setError).toHaveBeenCalledWith("Refetch crash");
  });

  it("does not call onSuccess or setError after unmount", async () => {
    const onSuccess = vi.fn();
    const setError = vi.fn();

    let resolvePromise!: (value: unknown) => void;
    const fetchFn = vi.fn().mockReturnValue(new Promise((resolve) => { resolvePromise = resolve; }));

    const { unmount } = renderHook(() =>
      useStoreInit({ ...defaultProps, fetchFn, onSuccess, setError })
    );

    unmount();

    resolvePromise(createMockResult({ data: [{ id: 1 }] }));

    await vi.waitFor(() => {
      expect(onSuccess).not.toHaveBeenCalled();
      expect(setError).not.toHaveBeenCalled();
    });
  });

  it("prevents state updates after unmount on error", async () => {
    const setError = vi.fn();

    let rejectPromise!: (reason: Error) => void;
    const fetchFn = vi.fn().mockReturnValue(new Promise((_, reject) => { rejectPromise = reject; }));

    const { unmount } = renderHook(() =>
      useStoreInit({ ...defaultProps, fetchFn, setError })
    );

    unmount();

    rejectPromise(new Error("Late error"));

    await vi.waitFor(() => {
      expect(setError).not.toHaveBeenCalled();
    });
  });
});
