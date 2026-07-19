"use client";

import { useEffect } from "react";

/**
 * Registers the service worker from the root scope.
 * Mounted once in the root layout. No-ops in dev/unsupported browsers.
 */
export function ServiceWorkerRegistrar() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!("serviceWorker" in navigator)) return;
    if (process.env.NODE_ENV !== "production") return;

    const onLoad = () => {
      navigator.serviceWorker
        .register("/sw.js", { scope: "/" })
        .then((reg) => {
          // Proactively enable background sync if supported.
          if ("sync" in reg) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            (reg as any).sync.register("atlas-sync").catch(() => {});
          }
        })
        .catch(() => {});
    };

    if (document.readyState === "complete") onLoad();
    else window.addEventListener("load", onLoad, { once: true });

    return () => window.removeEventListener("load", onLoad);
  }, []);

  return null;
}
