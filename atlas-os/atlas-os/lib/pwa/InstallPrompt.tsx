"use client";

import { useInstallPrompt } from "@/lib/pwa/use-install-prompt";

/**
 * Renders a custom "Install app" button when the PWA is installable.
 * Returns null when not installable or already installed.
 */
export function InstallPrompt() {
  const { canInstall, promptInstall } = useInstallPrompt();

  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => void promptInstall()}
      aria-label="Install Atlas OS as an app"
      style={{
        position: "fixed",
        bottom: 16,
        right: 16,
        zIndex: 50,
        padding: "10px 16px",
        borderRadius: 8,
        border: "none",
        cursor: "pointer",
        background: "var(--color-accent, #5e9eff)",
        color: "#fff",
        fontSize: 14,
        fontWeight: 600,
      }}
    >
      Install app
    </button>
  );
}
