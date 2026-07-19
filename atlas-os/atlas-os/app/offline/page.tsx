"use client";

import Link from "next/link";

/**
 * Offline fallback page. Served by the service worker when a navigation
 * request fails and there is no cached version. Kept dependency-light so it
 * renders without network access.
 */
export default function OfflinePage() {
  return (
    <main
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
      <h1 style={{ fontSize: 28, margin: 0 }}>You&apos;re offline</h1>
      <p style={{ maxWidth: 420, opacity: 0.7, lineHeight: 1.5 }}>
        Atlas OS needs a connection to load this page. Your data is safe — any
        changes you make while offline will sync automatically when you&apos;re
        back online.
      </p>
      <Link
        href="/dashboard"
        style={{
          padding: "10px 18px",
          borderRadius: 8,
          background: "var(--color-accent, #5e9eff)",
          color: "#fff",
          textDecoration: "none",
          fontWeight: 600,
        }}
      >
        Try again
      </Link>
    </main>
  );
}
