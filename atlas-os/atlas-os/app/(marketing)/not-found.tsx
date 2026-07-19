import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";

/**
 * Not-found page for the marketing segment.
 */
export default function MarketingNotFound() {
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
      <h1 style={{ fontSize: 48, margin: 0 }}>404</h1>
      <p style={{ maxWidth: 420, opacity: 0.7 }}>
        The page you&apos;re looking for can&apos;t be found.
      </p>
      <Link href="/" style={{ textDecoration: "none" }}>
        <Button>Go home</Button>
      </Link>
    </main>
  );
}
