"use client";

import { useEffect } from "react";
import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";

/**
 * Error boundary for the marketing segment (`(marketing)`, e.g. showcase).
 */
export default function MarketingError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    if (process.env.NODE_ENV === "production") {
      console.error("Marketing error:", error);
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
        We hit a snag loading this page. Please try again.
      </p>
      <div style={{ display: "flex", gap: 12 }}>
        <Button onClick={reset}>Try again</Button>
        <Link href="/" style={{ textDecoration: "none" }}>
          <Button variant="secondary">Home</Button>
        </Link>
      </div>
    </main>
  );
}
