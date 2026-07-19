import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, act, waitFor } from "@testing-library/react";
import { createClient } from "@/lib/supabase/client";

const mockGetSession = vi.hoisted(() => vi.fn());
const mockOnAuthStateChange = vi.hoisted(() => vi.fn());
const mockRefreshSession = vi.hoisted(() => vi.fn());
const mockUnsubscribe = vi.hoisted(() => vi.fn());

function mockClient() {
  vi.mocked(createClient).mockReturnValue({
    auth: {
      getSession: mockGetSession,
      onAuthStateChange: mockOnAuthStateChange,
      refreshSession: mockRefreshSession,
    },
  } as unknown as ReturnType<typeof createClient>);
}

import { useSession } from "@/lib/supabase/auth/hooks/use-session";

describe("useSession", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockOnAuthStateChange.mockReturnValue({ data: { subscription: { unsubscribe: mockUnsubscribe } } });
  });

  it("starts in a loading state", () => {
    
    mockClient();
    mockGetSession.mockReturnValue(new Promise(() => {}));
    const { result } = renderHook(() => useSession());
    expect(result.current.isLoading).toBe(true);
    expect(result.current.session).toBeNull();
  });

  it("loads the initial session", async () => {
    const session = { user: { id: "u1" } } as never;
    
    mockClient();
    mockGetSession.mockResolvedValue({ data: { session } });
    const { result } = renderHook(() => useSession());
    await waitFor(() => {
      expect(result.current.isLoading).toBe(false);
    });
    expect(result.current.session).toBe(session);
  });

  it("updates the session on auth state change", async () => {
    const initial = { user: { id: "u1" } } as never;
    const updated = { user: { id: "u2" } } as never;
    
    mockClient();
    mockGetSession.mockResolvedValue({ data: { session: initial } });
    const { result } = renderHook(() => useSession());
    await waitFor(() => {
      expect(result.current.session).toBe(initial);
    });
    const onChange = mockOnAuthStateChange.mock.calls[0][0] as (event: string, s: never) => void;
    expect(typeof onChange).toBe("function");
    act(() => {
      onChange("SIGNED_IN", updated);
    });
    expect(result.current.session).toBe(updated);
  });

  it("refreshes the session", async () => {
    const refreshed = { user: { id: "u3" } } as never;
    
    mockClient();
    mockGetSession.mockResolvedValue({ data: { session: null } });
    
    mockClient();
    mockRefreshSession.mockResolvedValue({ data: { session: refreshed } });
    const { result } = renderHook(() => useSession());
    await waitFor(() => expect(result.current.isLoading).toBe(false));
    await act(async () => {
      await result.current.refreshSession();
    });
    expect(result.current.session).toBe(refreshed);
  });

  it("unsubscribes on unmount", async () => {
    
    mockClient();
    mockGetSession.mockResolvedValue({ data: { session: null } });
    const { unmount } = renderHook(() => useSession());
    await waitFor(() => {});
    unmount();
    expect(mockUnsubscribe).toHaveBeenCalled();
  });
});
