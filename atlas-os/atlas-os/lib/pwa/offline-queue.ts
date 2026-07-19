"use client";

/**
 * Client-side helper for queueing mutations while offline.
 *
 * When the network is unavailable, the service worker already intercepts
 * failed POST/PUT/PATCH/DELETE requests and stores them in IndexedDB for
 * background sync. This module provides a manual fallback + status hook so the
 * UI can surface "queued, will sync when online" state and force a retry.
 */

const DB_NAME = "atlas-sync-queue";
const STORE = "mutations";

export interface QueuedMutation {
  id?: number;
  url: string;
  method: string;
  headers: Record<string, string>;
  body: string;
  timestamp: number;
}

export async function getQueuedCount(): Promise<number> {
  if (typeof indexedDB === "undefined") return 0;
  const db = await openDb();
  return new Promise((resolve) => {
    const tx = db.transaction(STORE, "readonly");
    const req = tx.objectStore(STORE).count();
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => resolve(0);
  });
}

export async function triggerSync(): Promise<void> {
  if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
  const reg = (await navigator.serviceWorker.ready) as ServiceWorkerRegistration & {
    sync?: { register: (tag: string) => Promise<void> };
  };
  if (reg.sync) {
    await reg.sync.register("atlas-sync").catch(() => {});
  }
}

export function useOnlineStatus(): boolean {
  if (typeof navigator === "undefined") return true;
  return typeof navigator.onLine === "boolean" ? navigator.onLine : true;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE)) {
        db.createObjectStore(STORE, { autoIncrement: true, keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}
