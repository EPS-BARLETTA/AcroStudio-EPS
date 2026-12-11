const CACHE = 'acrostudio-offline-v8-20261211';
const ASSETS = [
  './', './index.html', './manifest.webmanifest', './correctifs.js',
  './acro-fiches.css?v=2.8', './acro-roles.css?v=2.5',
  './acro-evaluation.css?v=2.9', './acro-composition.css?v=2.8',
  './acro-sauvegarde.css?v=2.7', './acro-ux.css?v=2',
  './figures-reelles.js?v=planches-16', './figure-duo-nv1.js?v=1',
  './figures-planches.js?v=3', './acro-couverture.js?v=22',
  './acro-fiches.js?v=25', './acro-roles.js?v=2.5',
  './acro-evaluation.js?v=2.9', './acro-composition.js?v=2.8',
  './acro-sauvegarde.js?v=2.7', './acro-ux.js?v=3',
  './acro-lexique.js?v=2', './acro-splash-triangle-v5.js?v=5', './acro-rappels.js?v=1'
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
        const page = await cache.match('./index.html');
        if (page) return page;
      }
      return Response.error();
    }
  })());
});
