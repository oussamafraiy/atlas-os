import { semanticColors } from "@/design-system/tokens/colors";

/**
 * Route-level loading fallback for `(app)/focus/sessions/[sessionId]`.
 * Shown while the page and its data stream in. Mirrors the segment-level
 * loading style (see app/(app)/loading.tsx).
 */
export default function RouteLoading() {
  return (
    <div
      role="status"
      aria-busy="true"
      aria-live="polite"
      style={{
        minHeight: "60vh",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        padding: 24,
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: "50%",
          border: `3px solid ${semanticColors.border.default}`,
          borderTopColor: semanticColors.interactive.primary,
          animation: "spin 0.8s linear infinite",
        }}
      />
      <span style={{ opacity: 0.7, fontSize: 14 }}>Loading…</span>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
