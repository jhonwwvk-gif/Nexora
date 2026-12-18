// NEXORA — service worker v253: o jogo (index.html etc.) busca SEMPRE a versão nova na internet primeiro;
// os modelos 3D (nx-*.glb, ~5 MB cada) ficam guardados e saem do cache NA HORA (antes baixavam de novo a cada herói = ~5 s de espera).
// Se trocar algum .glb, mude MODELS (ex.: nexora-models-2) para forçar baixar de novo.
const CACHE = 'nexora-v253', MODELS = 'nexora-models-1';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k !== CACHE && k !== MODELS) await caches.delete(k);
    await self.clients.claim();
  })());
});
self.addEventListener('fetch', (e) => {
  const r = e.request;
  if (r.method !== 'GET' || !r.url.startsWith(self.location.origin)) return;   // Firebase e fontes passam direto
  const u = new URL(r.url);
  if (u.pathname.endsWith('.glb')) {
    e.respondWith((async () => {
      const c = await caches.open(MODELS), hit = await c.match(u.pathname);
      if (hit) return hit;
      const res = await fetch(r); if (res && res.ok) c.put(u.pathname, res.clone()); return res;
    })());
    return;
  }
  e.respondWith((async () => {
    try {
      const res = await fetch(r, { cache: 'no-store' });
      if (res && res.ok) { const c = await caches.open(CACHE); c.put(r, res.clone()); }
      return res;
    } catch (err) {
      const hit = await caches.match(r); if (hit) return hit;
      throw err;
    }
  })());
});
