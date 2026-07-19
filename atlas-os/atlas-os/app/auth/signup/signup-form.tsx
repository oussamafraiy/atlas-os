"use client";

import { useCallback, useState } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { signUpWithEmail } from "../actions";

export function SignUpForm() {
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (formData: FormData) => {
    setIsLoading(true);
    setServerError(null);

    const password = formData.get("password") as string;
    const confirmPassword = formData.get("confirm_password") as string;

    if (password !== confirmPassword) {
      setServerError("Passwords do not match");
      setIsLoading(false);
      return;
    }

    const result = await signUpWithEmail(formData);
    if (result?.error) {
      setServerError(result.error);
      setIsLoading(false);
    }
  }, []);

  const handleGoogleSignIn = useCallback(async () => {
    setIsLoading(true);
    const { createClient } = await import("@/lib/supabase/client");
    const supabase = createClient();

    const { data } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=/dashboard`,
      },
    });

    if (data.url) {
      window.location.href = data.url;
    }
    setIsLoading(false);
  }, []);

  return (
    <>
      {serverError && (
        <div
          role="alert"
          style={{
            padding: "12px 16px",
            marginBottom: 16,
            borderRadius: 8,
            backgroundColor: "rgba(239, 68, 68, 0.1)",
            border: "1px solid rgba(239, 68, 68, 0.3)",
            color: "#ef4444",
            fontSize: 14,
          }}
        >
          {serverError}
        </div>
      )}

      <form action={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
        <Input
          label="Display name"
          name="display_name"
          type="text"
          autoComplete="name"
          placeholder="Your name"
          required
          fullWidth
        />

        <Input
          label="Email"
          name="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          required
          fullWidth
        />

        <Input
          label="Password"
          name="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 6 characters"
          required
          fullWidth
        />

        <Input
          label="Confirm password"
          name="confirm_password"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          required
          fullWidth
        />

        <Button type="submit" fullWidth loading={isLoading}>
          Create account
        </Button>
      </form>

      <div
        style={{
          display: "flex",
          alignItems: "center",
          gap: 16,
          margin: "24px 0",
        }}
      >
        <div style={{ flex: 1, height: 1, backgroundColor: "var(--color-border-default)" }} />
        <span style={{ fontSize: 14, color: "var(--color-text-tertiary)" }}>or</span>
        <div style={{ flex: 1, height: 1, backgroundColor: "var(--color-border-default)" }} />
      </div>

      <Button
        type="button"
        variant="secondary"
        fullWidth
        loading={isLoading}
        onClick={handleGoogleSignIn}
      >
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" style={{ marginRight: 8 }}>
          <path
            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 01-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z"
            fill="#4285F4"
          />
          <path
            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            fill="#34A853"
          />
          <path
            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            fill="#FBBC05"
          />
          <path
            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            fill="#EA4335"
          />
        </svg>
        Continue with Google
      </Button>
    </>
  );
}
