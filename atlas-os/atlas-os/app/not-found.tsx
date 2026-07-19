import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";
import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";

/**
 * Root not-found page. Catches unmatched routes that are not handled by a
 * closer `not-found.tsx`. Uses a Link/Button styled consistently with the app.
 */
export default function GlobalNotFound() {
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
      <h1 style={{ fontSize: 48, margin: 0, color: semanticColors.interactive.primary }}>
        404
      </h1>
      <p style={{ ...textStyles.callout, opacity: 0.7, maxWidth: 420 }}>
        We couldn&apos;t find the page you were looking for.
      </p>
      <Link href="/dashboard" style={{ textDecoration: "none" }}>
        <Button>Back to dashboard</Button>
      </Link>
    </main>
  );
}
