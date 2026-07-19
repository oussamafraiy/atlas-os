import { describe, it, expect, vi, beforeEach } from "vitest";

const mockCookieStore = vi.hoisted(() => ({
  getAll: vi.fn(() => []),
  set: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(() => Promise.resolve(mockCookieStore)),
}));

const mockCreateServerClient = vi.hoisted(() => vi.fn(() => ({ from: vi.fn() })));

vi.mock("@supabase/ssr", () => ({
  createServerClient: mockCreateServerClient,
}));

import { createClient } from "@/lib/supabase/server";

describe("supabase server client", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://test.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";
  });

  it("creates a server client with env vars", async () => {
    await createClient();

    expect(mockCreateServerClient).toHaveBeenCalledWith(
      "https://test.supabase.co",
      "test-anon-key",
      expect.any(Object)
    );
  });

  it("provides cookies.getAll from the cookie store", async () => {
    const testCookies = [
      { name: "session", value: "abc" },
      { name: "csrf", value: "xyz" },
    ];
    mockCookieStore.getAll.mockReturnValue(testCookies);

    await createClient();

    const cookiesConfig = mockCreateServerClient.mock.calls[0][2].cookies;
    const retrieved = cookiesConfig.getAll();

    expect(retrieved).toEqual(testCookies);
    expect(mockCookieStore.getAll).toHaveBeenCalledOnce();
  });

  it("provides cookies.setAll that sets each cookie on the store", async () => {
    await createClient();

    const cookiesConfig = mockCreateServerClient.mock.calls[0][2].cookies;

    cookiesConfig.setAll([
      { name: "token", value: "new-token", options: { httpOnly: true } },
    ]);

    expect(mockCookieStore.set).toHaveBeenCalledWith("token", "new-token", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
  });

  it("handles setAll with multiple cookies", async () => {
    await createClient();

    const cookiesConfig = mockCreateServerClient.mock.calls[0][2].cookies;

    cookiesConfig.setAll([
      { name: "a", value: "1", options: {} },
      { name: "b", value: "2", options: { path: "/" } },
    ]);

    expect(mockCookieStore.set).toHaveBeenCalledTimes(2);
    expect(mockCookieStore.set).toHaveBeenCalledWith("a", "1", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
    expect(mockCookieStore.set).toHaveBeenCalledWith("b", "2", {
      httpOnly: true,
      sameSite: "lax",
      secure: false,
      path: "/",
    });
  });

  it("returns the created client", async () => {
    const client = await createClient();

    expect(client).toBeDefined();
    expect(mockCreateServerClient).toHaveBeenCalledOnce();
  });

  it("awaits cookies before creating client", async () => {
    const cookiesSpy = vi.fn(() => Promise.resolve(mockCookieStore));
    vi.mocked((await import("next/headers")).cookies).mockImplementation(cookiesSpy);

    await createClient();

    expect(cookiesSpy).toHaveBeenCalledOnce();
  });
});
