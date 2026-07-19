import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCreateBrowserClient = vi.fn(() => ({ from: vi.fn() }));

vi.mock("@supabase/ssr", () => ({
  createBrowserClient: mockCreateBrowserClient,
}));

vi.mock("@/lib/supabase/client", async () => {
  const actual = await vi.importActual<typeof import("@/lib/supabase/client")>("@/lib/supabase/client");
  return { createClient: actual.createClient };
});

describe("createClient", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;
    delete process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  });

  it("calls createBrowserClient with env vars", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";

    const { createClient } = await import("@/lib/supabase/client");
    const client = createClient();

    expect(mockCreateBrowserClient).toHaveBeenCalledWith(
      "https://test.supabase.co",
      "test-anon-key",
      { cookieOptions: { sameSite: "lax", secure: false, path: "/" } }
    );
    expect(client).toBeDefined();
  });

  it("uses NEXT_PUBLIC_SUPABASE_URL env var", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://custom.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "key-123";

    const { createClient } = await import("@/lib/supabase/client");
    createClient();

    expect(mockCreateBrowserClient).toHaveBeenCalledWith(
      "https://custom.supabase.co",
      expect.any(String),
      expect.objectContaining({ cookieOptions: expect.objectContaining({ sameSite: "lax", path: "/" }) })
    );
  });

  it("uses NEXT_PUBLIC_SUPABASE_ANON_KEY env var", async () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://url.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "anon-key-456";

    const { createClient } = await import("@/lib/supabase/client");
    createClient();

    expect(mockCreateBrowserClient).toHaveBeenCalledWith(
      expect.any(String),
      "anon-key-456",
      expect.objectContaining({ cookieOptions: expect.objectContaining({ sameSite: "lax", path: "/" }) })
    );
  });
});
