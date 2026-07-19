"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/design-system/components/primitives/Button";
import { Input } from "@/design-system/components/primitives/Input";
import { createClient } from "@/lib/supabase/client";

export default function UpdatePasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [serverError, setServerError] = useState<string | null>(null);

  const handleSubmit = useCallback(
    async (formData: FormData) => {
      setIsLoading(true);
      setServerError(null);

      const password = formData.get("password") as string;
      const confirmPassword = formData.get("confirm_password") as string;

      if (password !== confirmPassword) {
        setServerError("Passwords do not match");
        setIsLoading(false);
        return;
      }

      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });

      if (error) {
        setServerError("Unable to update password. Please try again.");
        setIsLoading(false);
        return;
      }

      router.push("/dashboard");
    },
    [router]
  );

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
            Update your password
          </h1>
          <p
            style={{
              margin: 0,
              color: "var(--color-text-secondary)",
              fontSize: 15,
            }}
          >
            Choose a new password for your account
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
            label="New password"
            name="password"
            type="password"
            autoComplete="new-password"
            placeholder="At least 6 characters"
            required
            fullWidth
          />

          <Input
            label="Confirm new password"
            name="confirm_password"
            type="password"
            autoComplete="new-password"
            placeholder="Repeat your password"
            required
            fullWidth
          />

          <Button type="submit" fullWidth loading={isLoading}>
            Update password
          </Button>
        </form>
      </div>
    </div>
  );
}
