/* Service worker : met l'appli en cache pour un usage hors ligne.
   Stratégie « réseau d'abord » avec délai court : la dernière version est servie
   quand le réseau répond vite (< 2,5 s), sinon la copie en cache (hors ligne, réseau faible). */
const VERSION = 'fodmap-v6';
const ASSETS = [
  './',
  'index.html',
  // Même numéro que dans index.html (?v=) : la page, son code et ses données restent assortis.
  'styles.css?v=6',
  'app.js?v=6',
  'manifest.webmanifest',
  'data/niveau-1.txt?v=6',
  'data/niveau-2.txt?v=6',
  'data/niveau-3.txt?v=6',
  'data/recettes.txt?v=6',
  'icons/icon.svg',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/apple-touch-icon.png',
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(ASSETS.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(VERSION);
    // « no-cache » : revalide auprès du serveur (réponse 304 légère) au lieu de lire le cache HTTP.
    const network = fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) cache.put(req, res.clone());
      return res;
    });
    // Correspondance exacte pour les fichiers versionnés (app.js?v=…), souple pour les pages (?r=…, #…).
    const cached = await cache.match(req, { ignoreSearch: req.mode === 'navigate' });
    if (!cached) return network;
    const timeout = new Promise(resolve => setTimeout(() => resolve(cached), 2500));
    return Promise.race([network.catch(() => cached), timeout]);
  })());
});
