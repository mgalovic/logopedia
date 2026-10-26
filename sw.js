// Offline support. Network first (fresh app and recordings when online), cache as fallback (offline).
const CACHE = 'kralovstvo-v2';
const CORE = ['./', 'index.html', 'css/app.css', 'js/main.js', 'manifest.webmanifest', 'icons/icon.svg',
  'fonts/baloo2-latin.woff2', 'fonts/baloo2-latin-ext.woff2'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

const timeout = (ms) => new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms));

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== location.origin) return;
  // hashed recordings never change: cache first
  const immutable = /\/audio\/rec\//.test(url.pathname) || /\/fonts\//.test(url.pathname);
  e.respondWith(caches.open(CACHE).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (immutable && hit) return hit;
    try {
      const res = await Promise.race([fetch(req), timeout(hit ? 4000 : 15000)]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      return hit || Response.error();
    }
  }));
});
