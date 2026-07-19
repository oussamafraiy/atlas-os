"use client";

import { useEffect } from "react";
import { Button } from "@/design-system/components/primitives/Button";

/**
 * Error boundary for the auth segment (login, signup, reset, verify, callback).
 */
export default function AuthError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      console.error("Auth error:", error);
    }
  }, [error]);

  return (
    <main
      role="alert"
      style={{
        minHeight: "100vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 16,
        padding: 24,
        textAlign: "center",
        background: "var(--background, #0a0a0a)",
        color: "var(--foreground, #ededed)",
        fontFamily: "system-ui, sans-serif",
      }}
    >
      <h1 style={{ fontSize: 26, margin: 0 }}>Something went wrong</h1>
      <p style={{ maxWidth: 420, opacity: 0.7, lineHeight: 1.5 }}>
        We couldn&apos;t complete that action. Please try again.
      </p>
      <Button onClick={reset}>Try again</Button>
    </main>
  );
}
