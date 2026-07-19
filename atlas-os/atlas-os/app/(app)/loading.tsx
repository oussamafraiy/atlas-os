import { semanticColors } from "@/design-system/tokens/colors";

/**
 * Loading skeleton for the authenticated app segment. Shows a centered spinner
 * while the route and its data load. Finer-grained per-page loading states can
 * be added in individual route folders.
 */
export default function AppLoading() {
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
