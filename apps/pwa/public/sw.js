const CACHE_NAME = 'hamburger-rapid-v1';
const ASSETS_TO_CACHE = ['/app/', '/app/manifest.json', '/app/icon-192.svg'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(ASSETS_TO_CACHE)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key))))
      .then(() => self.clients.claim())
  );
});

const save = (request, response) => {
  if (response.ok) {
    const copy = response.clone();
    caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
  }
  return response;
};

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return;

  // Páginas: primero la red, para no quedarse con una versión antigua tras un despliegue.
  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).then((res) => save('/app/', res)).catch(() => caches.match('/app/')));
    return;
  }
  // Assets con hash en el nombre: primero la caché.
  event.respondWith(caches.match(request).then((cached) => cached || fetch(request).then((res) => save(request, res))));
});
