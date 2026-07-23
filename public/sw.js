var CACHE = 'atlas-os-v1';
var STATIC_ASSETS = [
  '/',
  '/manifest.json',
  '/icons/icon-192.svg',
  '/icons/icon-512.svg',
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE).then(function(cache) { return cache.addAll(STATIC_ASSETS); })
  );
  self.skipWaiting();
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(keys) {
      return Promise.all(keys.filter(function(k) { return k !== CACHE; }).map(function(k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener('fetch', function(event) {
  var request = event.request;
  var url = new URL(request.url);

  if (url.pathname.startsWith('/icons/') || url.pathname === '/manifest.json') {
    event.respondWith(
      caches.match(request).then(function(cached) { return cached || fetch(request); })
    );
    return;
  }

  if (request.method !== 'GET') return;

  event.respondWith(
    fetch(request).then(function(response) {
      var clone = response.clone();
      if (response.ok) {
        caches.open(CACHE).then(function(cache) { return cache.put(request, clone); });
      }
      return response;
    }).catch(function() {
      return caches.match(request).then(function(cached) {
        if (cached) return cached;
        if (request.headers.get('Accept') && request.headers.get('Accept').indexOf('text/html') !== -1) {
          return caches.match('/');
        }
        return new Response('Offline', { status: 503 });
      });
    })
  );
});
