import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest, NextResponse } from "next/server";

const mockExchange = vi.hoisted(() => vi.fn());
const captured = vi.hoisted(() => ({ setAll: undefined as ((c: { name: string; value: string; options?: Record<string, unknown> }[]) => void) | undefined }));

vi.mock("@supabase/ssr", () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      exchangeCodeForSession: mockExchange,
    },
  })),
}));

import { GET } from "@/app/auth/callback/route";

function makeRequest(url: string): NextRequest {
  return new NextRequest(url);
}

describe("GET /auth/callback", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.NEXT_PUBLIC_SUPABASE_URL = "https://example.supabase.co";
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = "public-anon-key";
  });

  it("redirects to login when an oauth error is present", async () => {
    const req = makeRequest("https://app.test/auth/callback?error=access_denied");
    const res = await GET(req);
    expect(res).toBeInstanceOf(NextResponse);
    expect(res.headers.get("location")).toContain("/auth/login?error=oauth_failed");
  });

  it("redirects to login when the code is missing", async () => {
    const req = makeRequest("https://app.test/auth/callback");
    const res = await GET(req);
    expect(res.headers.get("location")).toContain("/auth/login?error=missing_code");
  });

  it("redirects to login when the code exchange fails", async () => {
    mockExchange.mockResolvedValue({ error: { message: "bad code" } });
    const req = makeRequest("https://app.test/auth/callback?code=abc");
    const res = await GET(req);
    expect(res.headers.get("location")).toContain("/auth/login?error=auth_failed");
  });

  it("redirects to the next path on success", async () => {
    mockExchange.mockResolvedValue({ error: null });
    const req = makeRequest("https://app.test/auth/callback?code=abc&next=/projects/p1");
    const res = await GET(req);
    const location = res.headers.get("location") ?? "";
    expect(location).toContain("/projects/p1");
    expect(location.startsWith("https://app.test")).toBe(true);
  });

  it("defaults to /dashboard when next is absent", async () => {
    mockExchange.mockResolvedValue({ error: null });
    const req = makeRequest("https://app.test/auth/callback?code=abc");
    const res = await GET(req);
    expect(res.headers.get("location")).toBe("https://app.test/dashboard");
  });
});
