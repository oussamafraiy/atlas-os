import { describe, it, expect, vi, beforeEach } from "vitest";
import { createClient } from "@/lib/supabase/client";
import { signIn, signUp, signOut, resetPassword, updatePassword } from "@/lib/supabase/auth/services/auth-service";

const mockCreateClient = createClient as ReturnType<typeof vi.fn>;

function mockAuthMethods(overrides?: Record<string, ReturnType<typeof vi.fn>>) {
  const defaults = {
    signInWithPassword: vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null }),
    signUp: vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null }),
    signOut: vi.fn().mockResolvedValue({ error: null }),
    resetPasswordForEmail: vi.fn().mockResolvedValue({ data: {}, error: null }),
    updateUser: vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null }),
    getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }),
    getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    onAuthStateChange: vi.fn(() => ({ data: { subscription: { unsubscribe: vi.fn() } } })),
  };

  mockCreateClient.mockReturnValue({
    auth: { ...defaults, ...overrides },
  } as ReturnType<typeof createClient>);
}

beforeEach(() => {
  vi.clearAllMocks();
  process.env.NEXT_PUBLIC_SITE_URL = "http://localhost:3000";
});

describe("signIn", () => {
  it("returns success on valid credentials", async () => {
    mockAuthMethods();
    const result = await signIn("test@test.com", "password123");
    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
  });

  it("returns failure on invalid credentials", async () => {
    const mockError = { message: "Invalid login credentials", status: 400 };
    mockAuthMethods({ signInWithPassword: vi.fn().mockResolvedValue({ data: {}, error: mockError }) });
    const result = await signIn("wrong@test.com", "wrong");
    expect(result.success).toBe(false);
    expect(result.error).toEqual({ code: "invalid_credentials", message: "Invalid email or password" });
  });

  it("calls supabase.auth.signInWithPassword with email and password", async () => {
    const mockSignIn = vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null });
    mockAuthMethods({ signInWithPassword: mockSignIn });
    await signIn("user@example.com", "pass");
    expect(mockSignIn).toHaveBeenCalledWith({ email: "user@example.com", password: "pass" });
  });
});

describe("signUp", () => {
  it("returns success on valid registration", async () => {
    mockAuthMethods();
    const result = await signUp("new@test.com", "password123", "New User");
    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
  });

  it("returns failure on email already registered", async () => {
    const mockError = { message: "User already registered", status: 400 };
    mockAuthMethods({ signUp: vi.fn().mockResolvedValue({ data: {}, error: mockError }) });
    const result = await signUp("existing@test.com", "password123", "User");
    expect(result.success).toBe(false);
    expect(result.error).toEqual({ code: "email_taken", message: "An account with this email already exists" });
  });

  it("returns failure on weak password", async () => {
    const mockError = { message: "Password should be at least 6 characters", status: 422 };
    mockAuthMethods({ signUp: vi.fn().mockResolvedValue({ data: {}, error: mockError }) });
    const result = await signUp("test@test.com", "12", "User");
    expect(result.success).toBe(false);
    expect(result.error).toEqual({ code: "weak_password", message: "Password must be at least 6 characters" });
  });

  it("calls signUp with email, password, and display name", async () => {
    const mockSignUp = vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null });
    mockAuthMethods({ signUp: mockSignUp });
    await signUp("user@example.com", "securePass1", "Display Name");
    expect(mockSignUp).toHaveBeenCalledWith({
      email: "user@example.com",
      password: "securePass1",
      options: {
        data: { display_name: "Display Name" },
        emailRedirectTo: "http://localhost:3000/auth/callback?next=/dashboard",
      },
    });
  });
});

describe("signOut", () => {
  it("calls supabase.auth.signOut", async () => {
    const mockSignOut = vi.fn().mockResolvedValue({ error: null });
    mockAuthMethods({ signOut: mockSignOut });
    await signOut();
    expect(mockSignOut).toHaveBeenCalledOnce();
  });

  it("does not throw on success", async () => {
    mockAuthMethods();
    await expect(signOut()).resolves.toBeUndefined();
  });
});

describe("resetPassword", () => {
  it("returns success when email is valid", async () => {
    mockAuthMethods();
    const result = await resetPassword("test@test.com");
    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
  });

  it("calls resetPasswordForEmail with correct redirect", async () => {
    const mockReset = vi.fn().mockResolvedValue({ data: {}, error: null });
    mockAuthMethods({ resetPasswordForEmail: mockReset });
    await resetPassword("user@example.com");
    expect(mockReset).toHaveBeenCalledWith("user@example.com", {
      redirectTo: "http://localhost:3000/auth/update-password",
    });
  });

  it("maps rate limit error", async () => {
    const mockError = { message: "rate limit exceeded", status: 429 };
    mockAuthMethods({ resetPasswordForEmail: vi.fn().mockResolvedValue({ data: {}, error: mockError }) });
    const result = await resetPassword("test@test.com");
    expect(result.success).toBe(false);
    expect(result.error).toEqual({ code: "rate_limited", message: "Too many attempts. Please try again later." });
  });
});

describe("updatePassword", () => {
  it("returns success when password is updated", async () => {
    mockAuthMethods();
    const result = await updatePassword("newPassword123");
    expect(result.success).toBe(true);
    expect(result.error).toBeNull();
  });

  it("calls supabase.auth.updateUser with new password", async () => {
    const mockUpdate = vi.fn().mockResolvedValue({ data: { user: { id: "1" } }, error: null });
    mockAuthMethods({ updateUser: mockUpdate });
    await updatePassword("newPass123");
    expect(mockUpdate).toHaveBeenCalledWith({ password: "newPass123" });
  });

  it("returns failure on error", async () => {
    const mockError = { message: "weak password", status: 422 };
    mockAuthMethods({ updateUser: vi.fn().mockResolvedValue({ data: {}, error: mockError }) });
    const result = await updatePassword("12");
    expect(result.success).toBe(false);
    expect(result.error).toEqual({ code: "weak_password", message: "Password must be at least 6 characters" });
  });
});
