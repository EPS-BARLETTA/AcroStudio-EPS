const CACHE = 'acrostudio-offline-v36-20261215';
const ASSETS = [
  './jb-cover.webp','./jb.webp','./logo-anime.svg','./memo.html','./prof.html','./cycle-qr.js?v=1','./prof.js?v=12','./seance.js?v=4','./eleves.js?v=3', './', './index.html', './manifest.webmanifest', './correctifs.js',
  './acro-fiches.css?v=2.8', './acro-roles.css?v=2.5',
  './acro-evaluation.css?v=2.9', './acro-composition.css?v=2.8',
  './acro-sauvegarde.css?v=2.7', './acro-ux.css?v=2',
  './figures-reelles.js?v=planches-16', './figure-duo-nv1.js?v=1',
  './figures-planches.js?v=3', './acro-couverture.js?v=22',
  './acro-fiches.js?v=26', './acro-roles.js?v=2.7',
  './acro-evaluation.js?v=3.7', './acro-composition.js?v=3.0',
  './acro-sauvegarde.js?v=3.1', './acro-ux.js?v=32',
  './acro-lexique.js?v=4', './acro-splash-triangle-v5.js?v=5'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('acrostudio-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      const response = await fetch(e.request);
      if (response.ok) {
        try { await cache.put(e.request, response.clone()); } catch (_) {}
      }
      return response;
    } catch (_) {
      const cached = await cache.match(e.request);
      if (cached) return cached;
      if (e.request.mode === 'navigate') {
        const page = await cache.match(new URL(e.request.url).pathname.endsWith('/prof.html')?'./prof.html':'./index.html');
        if (page) return page;
      }
      return Response.error();
    }
  })());
});
