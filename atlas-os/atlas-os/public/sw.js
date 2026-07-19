/* ============================================================================
 * Atlas OS — Service Worker
 * Caching strategy + offline support + background sync.
 * No external build dependency; plain SW registered from the root scope.
 * ==========================================================================*/

const VERSION = "atlas-os-v1";
const STATIC_CACHE = `${VERSION}-static`;
const RUNTIME_CACHE = `${VERSION}-runtime`;
const OFFLINE_CACHE = `${VERSION}-offline`;

const APP_SHELL = ["/", "/dashboard", "/offline", "/manifest.json"];

const SUPABASE_HOST = "supabase.co";

/* Assets we never want to serve stale from cache. */
const NEVER_CACHE = ["/auth/login", "/auth/signup", "/auth/callback"];

self.addEventListener("install", (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(OFFLINE_CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .catch(() => {})
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => !k.startsWith(VERSION))
            .map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  );
});

/* ---------------------------------------------------------------------------
 * Fetch strategy
 * -------------------------------------------------------------------------*/
self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") {
    // Mutations: try network; on failure, queue for background sync.
    event.respondWith(handleMutation(request));
    return;
  }

  const url = new URL(request.url);

  // Never cache auth pages.
  if (NEVER_CACHE.some((p) => url.pathname.startsWith(p))) {
    event.respondWith(fetch(request));
    return;
  }

  // Supabase REST/Realtime/Storage: network-first with runtime cache fallback.
  if (url.hostname.includes(SUPABASE_HOST)) {
    event.respondWith(networkFirst(request, RUNTIME_CACHE));
    return;
  }

  // Next.js static build assets: cache-first (immutable).
  if (
    url.pathname.startsWith("/_next/static") ||
    url.pathname.startsWith("/icons") ||
    url.pathname === "/favicon.ico"
  ) {
    event.respondWith(cacheFirst(request, STATIC_CACHE));
    return;
  }

  // Navigations (HTML pages): network-first, offline fallback page.
  if (request.mode === "navigate") {
    event.respondWith(
      networkFirst(request, RUNTIME_CACHE, "/offline").catch(() =>
        caches.match("/offline")
      )
    );
    return;
  }

  // Everything else: stale-while-revalidate.
  event.respondWith(staleWhileRevalidate(request, RUNTIME_CACHE));
});

/* ---------------------------------------------------------------------------
 * Strategies
 * -------------------------------------------------------------------------*/
async function cacheFirst(request, cacheName) {
  const cached = await caches.match(request);
  if (cached) return cached;
  try {
    const res = await fetch(request);
    if (res.ok) (await caches.open(cacheName)).put(request, res.clone());
    return res;
  } catch (e) {
    return cached || Response.error();
  }
}

async function networkFirst(request, cacheName, fallbackPath) {
  try {
    const res = await fetch(request);
    if (res.ok) (await caches.open(cacheName)).put(request, res.clone());
    return res;
  } catch (e) {
    const cached = await caches.match(request);
    if (cached) return cached;
    if (fallbackPath) {
      const fb = await caches.match(fallbackPath);
      if (fb) return fb;
    }
    return Response.error();
  }
}

async function staleWhileRevalidate(request, cacheName) {
  const cached = await caches.match(request);
  const network = fetch(request)
    .then((res) => {
      if (res.ok) (caches.open(cacheName)).then((c) => c.put(request, res.clone()));
      return res;
    })
    .catch(() => cached);
  return cached || network;
}

/* ---------------------------------------------------------------------------
 * Background sync for offline mutations
 * -------------------------------------------------------------------------*/
async function handleMutation(request) {
  try {
    return await fetch(request);
  } catch (e) {
    // Queue the failed mutation and ask the browser to retry when online.
    await enqueueMutation(request.clone());
    await registerSync("atlas-sync");
    return new Response(
      JSON.stringify({ queued: true, offline: true }),
      { status: 202, headers: { "Content-Type": "application/json" } }
    );
  }
}

async function enqueueMutation(request) {
  const store = await openQueueDb();
  const body = await request.text();
  await store.add({
    url: request.url,
    method: request.method,
    headers: JSON.stringify([...request.headers.entries()]),
    body,
    timestamp: Date.now(),
  });
}

async function openQueueDb() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open("atlas-sync-queue", 1);
    req.onupgradeneeded = () => {
      req.result.createObjectStore("mutations", {
        autoIncrement: true,
        keyPath: "id",
      });
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function registerSync(tag) {
  if ("sync" in self.registration) {
    try {
      await self.registration.sync.register(tag);
    } catch (e) {
      /* ignore */
    }
  }
}

self.addEventListener("sync", (event) => {
  if (event.tag === "atlas-sync") {
    event.waitUntil(flushQueue());
  }
});

async function flushQueue() {
  const db = await openQueueDb();
  const tx = db.transaction("mutations", "readwrite");
  const store = tx.objectStore("mutations");
  const all = await new Promise((resolve) => {
    const r = store.getAll();
    r.onsuccess = () => resolve(r.result);
  });

  for (const item of all) {
    try {
      const res = await fetch(item.url, {
        method: item.method,
        headers: JSON.parse(item.headers),
        body: item.body || undefined,
      });
      if (res.ok) store.delete(item.id);
    } catch (e) {
      // Stay queued; will retry on next sync.
      break;
    }
  }
}

/* ---------------------------------------------------------------------------
 * Push (optional hook for future notifications)
 * -------------------------------------------------------------------------*/
self.addEventListener("push", (event) => {
  if (!event.data) return;
  const data = event.data.json().catch(() => ({}));
  event.waitUntil(
    self.registration.showNotification(data.title || "Atlas OS", {
      body: data.body || "",
      icon: "/icons/icon-192.png",
      badge: "/icons/icon-192.png",
    })
  );
});

self.addEventListener("notificationclick", (event) => {
  event.notification.close();
  event.waitUntil(
    self.clients.matchAll({ type: "window" }).then((clients) => {
      const c = clients.find((c) => "focus" in c);
      return c ? c.focus() : self.clients.openWindow("/dashboard");
    })
  );
});
