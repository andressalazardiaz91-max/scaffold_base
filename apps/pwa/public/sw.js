const CACHE_NAME = 'cooking-with-molly-v1';
const PHOTOS = [
  'lomo-saltado', 'ceviche', 'ensalada-de-quinua', 'papa-a-la-huancaina', 'aji-de-gallina', 'sudado-de-pescado',
  'quinua-con-frejoles', 'solterito', 'anticuchos', 'arroz-chaufa', 'chupe-de-camarones', 'causa-de-palta'
].map((slug) => `/platos/${slug}-mini.webp`);
const ASSETS_TO_CACHE = ['/app/', '/app/manifest.json', '/app/icon-192.svg'];

// Guarda la página junto con el JS y CSS que usa, para abrir sin conexión desde la primera visita.
async function precache() {
  const cache = await caches.open(CACHE_NAME);
  await cache.addAll(ASSETS_TO_CACHE);
  const html = await (await cache.match('/app/')).text();
  await cache.addAll([...new Set(html.match(/\/app\/assets\/[\w.-]+/g) || [])]);
  // Sin las fotos la app también sirve: si una falla, no se cancela la instalación.
  await Promise.allSettled(PHOTOS.map((url) => cache.add(url)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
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
