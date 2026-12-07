// Updates: index.html and this worker are always fetched from the network first, so a new upload at the same
// link replaces the old build. Build files have content-hashed names and are cached for offline replays.
const BUILD = "20261208-0219";
const CACHE = "gm-" + BUILD;

self.addEventListener("install", () => self.skipWaiting());

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("gm-") && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET" || new URL(request.url).origin !== self.location.origin) return;
  const isBuildFile = request.url.includes("/Build/");
  event.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (isBuildFile) {
      const hit = await cache.match(request);
      if (hit) return hit;
    }
    try {
      const response = await fetch(request, isBuildFile ? {} : { cache: "no-store" });
      if (response.ok) cache.put(request, response.clone());
      return response;
    } catch (error) {
      const fallback = await cache.match(request);
      if (fallback) return fallback;
      throw error;
    }
  })());
});
