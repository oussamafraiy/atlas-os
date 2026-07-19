"use client";

import { useCallback, useState } from "react";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { resetPassword } from "../actions";

export default function ResetPasswordPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = useCallback(async (formData: FormData) => {
    setIsLoading(true);
    setServerError(null);

    const result = await resetPassword(formData);

    if (result?.error) {
      setServerError(result.error);
      setIsLoading(false);
      return;
    }

    setSent(true);
    setIsLoading(false);
  }, []);

  if (sent) {
    return (
      <div
        style={{
          display: "flex",
          minHeight: "100vh",
          alignItems: "center",
          justifyContent: "center",
          padding: 24,
        }}
      >
        <div style={{ width: "100%", maxWidth: 400, textAlign: "center" }}>
          <div
            style={{
              width: 48,
              height: 48,
              borderRadius: "50%",
              backgroundColor: "rgba(34, 197, 94, 0.1)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              margin: "0 auto 16px",
              fontSize: 24,
            }}
          >
            ✓
          </div>
          <h1
            style={{
              fontSize: 24,
              fontWeight: 700,
              margin: "0 0 8px",
              color: "var(--color-text-primary)",
            }}
          >
            Check your email
          </h1>
          <p
            style={{
              margin: 0,
              color: "var(--color-text-secondary)",
              fontSize: 15,
              lineHeight: 1.5,
            }}
          >
            We&apos;ve sent a password reset link to your email. The link will expire
            in 1 hour.
          </p>
          <p
            style={{
              marginTop: 24,
              fontSize: 14,
              color: "var(--color-text-tertiary)",
            }}
          >
            <a
              href="/auth/login"
              style={{
                color: "var(--color-interactive-primary)",
                textDecoration: "none",
              }}
            >
              Back to sign in
            </a>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        minHeight: "100vh",
        alignItems: "center",
        justifyContent: "center",
        padding: 24,
      }}
    >
      <div style={{ width: "100%", maxWidth: 400 }}>
        <div style={{ textAlign: "center", marginBottom: 32 }}>
          <h1
            style={{
              fontSize: 28,
              fontWeight: 700,
              margin: "0 0 8px",
              color: "var(--color-text-primary)",
            }}
          >
            Reset your password
          </h1>
          <p
            style={{
              margin: 0,
              color: "var(--color-text-secondary)",
              fontSize: 15,
            }}
          >
            Enter your email and we&apos;ll send you a reset link
          </p>
        </div>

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
            label="Email"
            name="email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            required
            fullWidth
          />

          <Button type="submit" fullWidth loading={isLoading}>
            Send reset link
          </Button>
        </form>

        <p
          style={{
            textAlign: "center",
            marginTop: 24,
            fontSize: 14,
          }}
        >
          <a
            href="/auth/login"
            style={{
              color: "var(--color-text-tertiary)",
              textDecoration: "none",
            }}
          >
            Back to sign in
          </a>
        </p>
      </div>
    </div>
  );
}
