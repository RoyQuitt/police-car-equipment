// Offline support. CACHE and PRECACHE are rewritten at deploy time (see the
// "Stamp service worker" step in .github/workflows/pages.yml): PRECACHE becomes the list of
// built files and CACHE gets the commit id, so every deploy refreshes the cache.
const CACHE = 'car-equip-dev';
const PRECACHE = ['./'];

self.addEventListener('install', (e) => {
  // cache: 'reload' bypasses the HTTP cache; one failing file must not block the update
  e.waitUntil(
    caches
      .open(CACHE)
      .then((c) =>
        Promise.all(
          PRECACHE.map((u) => c.add(new Request(u, { cache: 'reload' })).catch(() => undefined)),
        ),
      ),
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// Network first, so updates show up as soon as the phone is online; the cache is the offline fallback.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== self.location.origin) return;
  e.respondWith(
    fetch(req, { cache: 'no-cache' })
      .then((res) => {
        if (res.status === 200) {
          const copy = res.clone();
          caches
            .open(CACHE)
            .then((c) => c.put(req, copy))
            .catch(() => undefined);
        }
        return res;
      })
      .catch(() =>
        caches
          .match(req, { ignoreSearch: true })
          // only pages fall back to the app shell; a missing script or style must not get HTML
          .then((r) => r || (req.mode === 'navigate' ? caches.match('./') : undefined))
          .then((r) => r || Response.error()),
      ),
  );
});
