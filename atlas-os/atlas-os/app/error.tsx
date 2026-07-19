"use client";

import { useEffect } from "react";
import { Button } from "@/design-system/components/primitives/Button";

/**
 * Root error boundary for the application. Catches errors in any nested
 * segment that is not itself wrapped by a closer `error.tsx`. Renders a
 * standalone fallback (does not depend on AppShell, which may be the source
 * of the error).
 */
export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Forward to an error tracker in production.
    if (process.env.NODE_ENV === "production") {
      console.error("Global error:", error);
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
      <h1 style={{ fontSize: 28, margin: 0 }}>Something went wrong</h1>
      <p style={{ maxWidth: 420, opacity: 0.7, lineHeight: 1.5 }}>
        An unexpected error occurred while loading Atlas OS. You can try again,
        or return to the start page.
      </p>
      {error?.digest ? (
        <p style={{ opacity: 0.5, fontSize: 13, fontFamily: "monospace" }}>
          Reference: {error.digest}
        </p>
      ) : null}
      <div style={{ display: "flex", gap: 12 }}>
        <Button onClick={reset}>Try again</Button>
        <Button variant="secondary" onClick={() => (window.location.href = "/")}>
          Go home
        </Button>
      </div>
    </main>
  );
}
