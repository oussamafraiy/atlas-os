import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCreateClient = vi.hoisted(() => vi.fn(() => ({ from: vi.fn() })));

vi.mock("@supabase/supabase-js", () => ({
  createClient: mockCreateClient,
}));

import { createAdminClient } from "@/lib/supabase/admin";

describe("supabase admin client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.SUPABASE_SERVICE_ROLE_KEY = "test-service-role-key";
  });

  it("creates a client with the supabase URL and service role key", () => {
    createAdminClient();

    expect(mockCreateClient).toHaveBeenCalledWith(
      "https://test.supabase.co",
      "test-service-role-key",
      expect.any(Object)
    );
  });

  it("disables autoRefreshToken", () => {
    createAdminClient();

    const options = mockCreateClient.mock.calls[0][2];
    expect(options.auth.autoRefreshToken).toBe(false);
  });

  it("disables persistSession", () => {
    createAdminClient();

    const options = mockCreateClient.mock.calls[0][2];
    expect(options.auth.persistSession).toBe(false);
  });

  it("passes auth options correctly", () => {
    createAdminClient();

    const options = mockCreateClient.mock.calls[0][2];
    expect(options.auth).toEqual({
      autoRefreshToken: false,
      persistSession: false,
    });
  });

  it("returns the created client", () => {
    const client = createAdminClient();

    expect(client).toBeDefined();
    expect(mockCreateClient).toHaveBeenCalledOnce();
  });

  it("uses NEXT_PUBLIC_SUPABASE_URL env var", () => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://custom.supabase.co";

    createAdminClient();

    expect(mockCreateClient).toHaveBeenCalledWith(
      "https://custom.supabase.co",
      expect.any(String),
      expect.any(Object)
    );
  });

  it("uses SUPABASE_SERVICE_ROLE_KEY env var", () => {
    process.env.SUPABASE_SERVICE_ROLE_KEY = "custom-service-key";

    createAdminClient();

    expect(mockCreateClient).toHaveBeenCalledWith(
      expect.any(String),
      "custom-service-key",
      expect.any(Object)
    );
  });

  it("passes undefined when service role key is missing", () => {
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;

    createAdminClient();

    expect(mockCreateClient).toHaveBeenCalledWith(
      expect.any(String),
      undefined,
      expect.any(Object)
    );
  });

  it("passes undefined when supabase URL is missing", () => {
    delete process.env.NEXT_PUBLIC_SUPABASE_URL;

    createAdminClient();

    expect(mockCreateClient).toHaveBeenCalledWith(
      undefined,
      expect.any(String),
      expect.any(Object)
    );
  });
});
