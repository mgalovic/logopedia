// Offline support. Network first (fresh app and recordings when online), cache as fallback (offline).
const CACHE = 'kralovstvo-v4';
// all modules, so one version is always complete offline (saved progress is not in here: it lives in localStorage)
const CORE = ['./', 'index.html', 'css/app.css', 'manifest.webmanifest', 'icons/icon.svg',
  'fonts/baloo2-latin.woff2', 'fonts/baloo2-latin-ext.woff2',
  'js/art.js', 'js/audio.js', 'js/content.js', 'js/db.js', 'js/games/bridgehold.js',
  'js/games/bursts.js', 'js/games/cage.js', 'js/games/common.js', 'js/games/echo.js', 'js/games/frozen.js',
  'js/games/gate.js', 'js/games/index.js', 'js/games/middle.js', 'js/games/position.js', 'js/games/realspell.js',
  'js/games/reindeer.js', 'js/games/sentences.js', 'js/games/snowball.js', 'js/games/sort.js', 'js/games/sustain.js',
  'js/games/syllables.js', 'js/games/village.js', 'js/games/window.js', 'js/main.js', 'js/mic.js', 'js/rewards.js',
  'js/screens/album.js', 'js/screens/common.js', 'js/screens/courtyard.js', 'js/screens/grownup.js', 'js/screens/home.js',
  'js/screens/setup.js', 'js/screens/treasury.js', 'js/screens/wardrobe.js', 'js/session.js', 'js/state.js',
  'js/ui.js'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(CORE.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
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
      const res = await Promise.race([fetch(req, immutable ? {} : { cache: 'no-cache' }), timeout(hit ? 4000 : 15000)]);
      if (res.ok) cache.put(req, res.clone());
      return res;
    } catch {
      return hit || Response.error();
    }
  }));
});
