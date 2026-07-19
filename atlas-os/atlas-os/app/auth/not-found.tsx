import Link from "next/link";
import { Button } from "@/design-system/components/primitives/Button";

/**
 * Not-found page for the auth segment.
 */
export default function AuthNotFound() {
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
      <h1 style={{ fontSize: 40, margin: 0 }}>404</h1>
      <p style={{ maxWidth: 420, opacity: 0.7 }}>
        That page doesn&apos;t exist.
      </p>
      <Link href="/auth/login" style={{ textDecoration: "none" }}>
        <Button>Sign in</Button>
      </Link>
    </main>
  );
}
