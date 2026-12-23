// Network first, so updates arrive as soon as they're published.
// The saved copy is used when offline, or when the network is too slow.
const CACHE = 'meal-batch-planner-v1';
const FILES = [
  './', 'styles.css', 'app.js', 'logic.js', 'data.js', 'manifest.webmanifest',
  'fonts/gabarito.woff2', 'icons/icon.svg', 'icons/icon-180.png', 'icons/icon-192.png', 'icons/icon-512.png',
];
const SLOW_MS = 3000;

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(FILES.map((file) => new Request(file, { cache: 'reload' }))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  // Other sites share this origin, so only clear this app's own old caches.
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('meal-batch-planner-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.registration.scope)) return;

  const fromNetwork = fetch(request.url, { cache: 'no-cache' }).then(async (response) => {
    if (response.ok) await (await caches.open(CACHE)).put(request.url, response.clone());
    return response;
  });
  event.waitUntil(fromNetwork.catch(() => {}));

  event.respondWith((async () => {
    const saved = await caches.match(request.url, { cacheName: CACHE, ignoreSearch: true });
    if (!saved) return fromNetwork;
    const slow = new Promise((resolve) => setTimeout(resolve, SLOW_MS, saved));
    return Promise.race([fromNetwork.catch(() => saved), slow]);
  })());
});
