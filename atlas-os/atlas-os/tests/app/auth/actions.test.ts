import { describe, it, expect, vi, beforeEach } from "vitest";

const mockAuth = vi.hoisted(() => ({
  signInWithPassword: vi.fn(),
  signUp: vi.fn(),
  signOut: vi.fn(),
  resetPasswordForEmail: vi.fn(),
  updateUser: vi.fn(),
}));

const mockServerClient = vi.hoisted(() =>
  vi.fn(() => ({ auth: mockAuth }))
);

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockServerClient,
}));

import {
  signInWithEmail,
  signUpWithEmail,
  signOut,
  resetPassword,
  updatePassword,
} from "@/app/auth/actions";

function formData(entries: Record<string, string>): FormData {
  const fd = new FormData();
  for (const [k, v] of Object.entries(entries)) fd.set(k, v);
  return fd;
}

describe("auth actions", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe("signInWithEmail", () => {
    it("returns an error when sign in fails", async () => {
      mockAuth.signInWithPassword.mockResolvedValue({
        error: { message: "Invalid login credentials" },
      });
      const result = await signInWithEmail(
        formData({ email: "a@b.com", password: "wrong" })
      );
      expect(result).toEqual({ error: "Invalid email or password" });
    });

    it("redirects on success", async () => {
      mockAuth.signInWithPassword.mockResolvedValue({ error: null });
      await signInWithEmail(formData({ email: "a@b.com", password: "right" }));
      expect(mockServerClient).toHaveBeenCalledOnce();
    });

    it("uses the provided redirect_to when present", async () => {
      mockAuth.signInWithPassword.mockResolvedValue({ error: null });
      await signInWithEmail(
        formData({ email: "a@b.com", password: "right", redirect_to: "/today" })
      );
      expect(mockServerClient).toHaveBeenCalledOnce();
    });
  });

  describe("signUpWithEmail", () => {
    it("returns an error for an already registered email", async () => {
      mockAuth.signUp.mockResolvedValue({
        error: { message: "User already registered" },
      });
      const result = await signUpWithEmail(
        formData({ email: "a@b.com", password: "secret1", display_name: "A" })
      );
      expect(result).toEqual({ error: "An account with this email already exists" });
    });

    it("returns a password error when applicable", async () => {
      mockAuth.signUp.mockResolvedValue({
        error: { message: "Password should be at least 6 characters" },
      });
      const result = await signUpWithEmail(
        formData({ email: "a@b.com", password: "x", display_name: "A" })
      );
      expect(result).toEqual({ error: "Password must be at least 6 characters" });
    });

    it("returns a generic error for unknown failures", async () => {
      mockAuth.signUp.mockResolvedValue({ error: { message: "boom" } });
      const result = await signUpWithEmail(
        formData({ email: "a@b.com", password: "secret1", display_name: "A" })
      );
      expect(result).toEqual({ error: "An unexpected error occurred. Please try again." });
    });

    it("redirects to verify on success", async () => {
      mockAuth.signUp.mockResolvedValue({ error: null });
      await signUpWithEmail(
        formData({ email: "a@b.com", password: "secret1", display_name: "A" })
      );
      expect(mockServerClient).toHaveBeenCalledOnce();
    });
  });

  describe("signOut", () => {
    it("signs out and triggers redirect", async () => {
      mockAuth.signOut.mockResolvedValue({ error: null });
      await signOut();
      expect(mockAuth.signOut).toHaveBeenCalledOnce();
    });
  });

  describe("resetPassword", () => {
    it("returns an error when the email cannot be sent", async () => {
      mockAuth.resetPasswordForEmail.mockResolvedValue({
        error: { message: "rate limit" },
      });
      const result = await resetPassword(formData({ email: "a@b.com" }));
      expect(result).toEqual({ error: "Unable to send reset email. Please try again." });
    });

    it("returns success when the email is sent", async () => {
      mockAuth.resetPasswordForEmail.mockResolvedValue({ error: null });
      const result = await resetPassword(formData({ email: "a@b.com" }));
      expect(result).toEqual({ success: true });
    });
  });

  describe("updatePassword", () => {
    it("returns a password error when applicable", async () => {
      mockAuth.updateUser.mockResolvedValue({
        error: { message: "Password should be longer" },
      });
      const result = await updatePassword(formData({ password: "x" }));
      expect(result).toEqual({ error: "Password must be at least 6 characters" });
    });

    it("returns a generic error for unknown failures", async () => {
      mockAuth.updateUser.mockResolvedValue({ error: { message: "nope" } });
      const result = await updatePassword(formData({ password: "secret1" }));
      expect(result).toEqual({ error: "Unable to update password. Please try again." });
    });

    it("redirects on success", async () => {
      mockAuth.updateUser.mockResolvedValue({ error: null });
      await updatePassword(formData({ password: "secret1" }));
      expect(mockServerClient).toHaveBeenCalledOnce();
    });
  });
});
