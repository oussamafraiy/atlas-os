import { semanticColors } from "@/design-system/tokens/colors";
import { textStyles } from "@/design-system/tokens/typography";

/**
 * Root loading skeleton. Shown during initial route/data load before any
 * closer `loading.tsx` takes over. Minimal by design.
 */
export default function GlobalLoading() {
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
        background: "var(--background, #0a0a0a)",
        color: "var(--foreground, #ededed)",
        fontFamily: "system-ui, sans-serif",
      }}
      aria-busy="true"
      aria-live="polite"
    >
      <div
        style={{
          width: 40,
          height: 40,
          borderRadius: "50%",
          border: `3px solid ${semanticColors.border.default}`,
          borderTopColor: semanticColors.interactive.primary,
          animation: "spin 0.8s linear infinite",
        }}
      />
      <p style={{ ...textStyles.body, opacity: 0.7 }}>Loading…</p>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </main>
  );
}
