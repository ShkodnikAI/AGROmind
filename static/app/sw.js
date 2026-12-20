// AGROmind service worker — offline-first app shell (W01).
// Precache the shell; cache-first for app assets; network-first for API cards (falls back to cache).
const CACHE = "agromind-w01-v1";
const SHELL = [
  "/app/",
  "/app/index.html",
  "/app/app.js",
  "/app/styles.css",
  "/app/manifest.webmanifest",
  "/static/logo.png"
];

self.addEventListener("install", (ev) => {
  ev.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (ev) => {
  ev.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (ev) => {
  const url = new URL(ev.request.url);
  if (ev.request.method !== "GET") return;

  // API: network-first, fall back to cached response when offline.
  if (url.pathname.startsWith("/api/")) {
    ev.respondWith(
      fetch(ev.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(ev.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(ev.request))
    );
    return;
  }

  // App shell + static: cache-first.
  if (url.pathname.startsWith("/app/") || url.pathname.startsWith("/static/")) {
    ev.respondWith(caches.match(ev.request).then((hit) => hit || fetch(ev.request)));
  }
});
