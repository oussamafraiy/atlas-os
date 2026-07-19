import { describe, it, expect, vi, beforeEach } from "vitest";
import { createClient } from "@/lib/supabase/client";

vi.mock("@/lib/supabase/server", () => ({
  createClient: vi.fn(),
}));

import { createClient as createServerClient } from "@/lib/supabase/server";
import {
  getClientSession,
  getServerSession,
  refreshClientSession,
  onSessionChange,
} from "@/lib/supabase/auth/services/session-service";

const mockCreateClient = createClient as ReturnType<typeof vi.fn>;
const mockCreateServerClient = createServerClient as unknown as ReturnType<typeof vi.fn>;

function mockAuthMethods(client: ReturnType<typeof vi.fn>, overrides?: Record<string, ReturnType<typeof vi.fn>>) {
  const defaults = {
    getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: "1" } } }, error: null }),
    getUser: vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null }),
    signInWithPassword: vi.fn().mockResolvedValue({ data: {}, error: null }),
    signUp: vi.fn().mockResolvedValue({ data: {}, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    resetPasswordForEmail: vi.fn().mockResolvedValue({ data: {}, error: null }),
    updateUser: vi.fn().mockResolvedValue({ data: {}, error: null }),
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
    refreshSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: "1" } } }, error: null }),
  };
  client.mockReturnValue({
    auth: { ...defaults, ...overrides },
  });
}

beforeEach(() => {
  vi.clearAllMocks();
});

describe("getClientSession", () => {
  it("returns session from supabase client auth.getSession", async () => {
    const session = { user: { id: "1" }, access_token: "token" };
    mockAuthMethods(mockCreateClient, {
      getSession: vi.fn().mockResolvedValue({ data: { session }, error: null }),
    });
    const result = await getClientSession();
    expect(result).toEqual(session);
  });

  it("returns null when no session", async () => {
    mockAuthMethods(mockCreateClient, {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    });
    const result = await getClientSession();
    expect(result).toBeNull();
  });
});

describe("getServerSession", () => {
  it("returns session from server supabase client", async () => {
    const session = { user: { id: "2" }, access_token: "server-token" };
    mockAuthMethods(mockCreateServerClient, {
      getSession: vi.fn().mockResolvedValue({ data: { session }, error: null }),
    });
    const result = await getServerSession();
    expect(result).toEqual(session);
  });

  it("returns null when no server session", async () => {
    mockAuthMethods(mockCreateServerClient, {
      getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    });
    const result = await getServerSession();
    expect(result).toBeNull();
  });
});

describe("refreshClientSession", () => {
  it("returns session after refreshing", async () => {
    const session = { user: { id: "1" }, access_token: "refreshed-token" };
    mockAuthMethods(mockCreateClient, {
      refreshSession: vi.fn().mockResolvedValue({ data: { session }, error: null }),
    });
    const result = await refreshClientSession();
    expect(result).toEqual(session);
  });

  it("returns null when refresh fails", async () => {
    mockAuthMethods(mockCreateClient, {
      refreshSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    });
    const result = await refreshClientSession();
    expect(result).toBeNull();
  });
});

describe("onSessionChange", () => {
  it("subscribes to auth state changes", () => {
    const mockUnsubscribe = vi.fn();
    const mockOnAuthStateChange = vi.fn(
      () => ({ data: { subscription: { unsubscribe: mockUnsubscribe } } })
    );
    mockAuthMethods(mockCreateClient, { onAuthStateChange: mockOnAuthStateChange });

    const callback = vi.fn();
    onSessionChange(callback);

    expect(mockOnAuthStateChange).toHaveBeenCalledOnce();

    const handler = mockOnAuthStateChange.mock.calls[0][0];
    handler("SIGNED_IN", { user: { id: "1" } });
    expect(callback).toHaveBeenCalledWith({ user: { id: "1" } });

    handler("SIGNED_OUT", null);
    expect(callback).toHaveBeenCalledWith(null);
  });

  it("returns unsubscribe function", () => {
    const mockUnsubscribe = vi.fn();
    const mockOnAuthStateChange = vi.fn(
      () => ({ data: { subscription: { unsubscribe: mockUnsubscribe } } })
    );
    mockAuthMethods(mockCreateClient, { onAuthStateChange: mockOnAuthStateChange });

    const unsubscribe = onSessionChange(vi.fn());
    unsubscribe();
    expect(mockUnsubscribe).toHaveBeenCalledOnce();
  });
});
