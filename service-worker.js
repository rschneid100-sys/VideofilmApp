
const STATIC_CACHE = "videofilme-static-v3";
const RUNTIME_CACHE = "videofilme-runtime-v3";
const PRECACHE = [
  "./videofilme.html",
  "./manifest.json",
  "./icon-192.png",
  "./icon-512.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(STATIC_CACHE).then(c => c.addAll(PRECACHE)));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(keys.map(k => {
      if (![STATIC_CACHE,RUNTIME_CACHE].includes(k)) return caches.delete(k);
    })))
  );
  self.clients.claim();
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request).then(res => res || fetch(e.request)));
    return;
  }
  e.respondWith(
    caches.open(RUNTIME_CACHE).then(cache =>
      fetch(e.request).then(resp => { cache.put(e.request, resp.clone()); return resp; })
      .catch(() => caches.match(e.request))
    )
  );
});
