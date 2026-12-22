// ILMA virtual tour: keeps the 3D tour's files (models, textures, scripts) on the device after the first visit,
// so the tour opens like an installed game: from the phone's storage, not over the network.
// Only files under assets/ are handled. Pages, the API and the admin always come from the network.
// Versioned files (?v=...) are served from storage; other files are served from storage and refreshed in the
// background, so an update shows on the next visit.
const CACHE = 'ilma-tour-v1';
const BASE = new URL('assets/', self.registration.scope).pathname;

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('ilma-tour-') && k !== CACHE) await caches.delete(k);
  await self.clients.claim();
})()));

async function store(c, req, res) {
  const u = new URL(req.url);
  if (u.search.includes('v=')) {          // drop older versions of the same file
    for (const k of await c.keys()) { const ku = new URL(k.url); if (ku.pathname === u.pathname && k.url !== req.url) await c.delete(k); }
  }
  await c.put(req, res);
}

self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url);
  if (u.origin !== self.location.origin || !u.pathname.startsWith(BASE)) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE);
    const hit = await c.match(r);
    const net = fetch(r).then((res) => { if (res.ok && res.type === 'basic') e.waitUntil(store(c, r, res.clone())); return res; });
    if (hit) { if (!u.search.includes('v=')) e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  })());
});
