
const CACHE = 'tatu-v1-0-3-backup';

const FILES = [
  './',
  './index.html',
  './TATU_logo.jpg',
  './apple-touch-icon.png',
  './icon-512.png',
  './manifest.webmanifest'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(FILES))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(
        keys.filter(key => key !== CACHE)
          .map(key => caches.delete(key))
      ))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isLogo =
    url.origin === self.location.origin &&
    url.pathname.endsWith('/TATU_logo.jpg');

  if (isLogo) {
    event.respondWith(
      fetch(event.request)
        .then(response => {
          if (response.ok) {
            const copy = response.clone();
            caches.open(CACHE).then(cache =>
              cache.put('./TATU_logo.jpg', copy)
            );
          }
          return response;
        })
        .catch(() => caches.match('./TATU_logo.jpg'))
    );
    return;
  }

  event.respondWith(
    caches.match(event.request)
      .then(cached => cached || fetch(event.request)
        .then(response => {
          if (response.ok && url.origin === self.location.origin) {
            const copy = response.clone();
            caches.open(CACHE).then(cache =>
              cache.put(event.request, copy)
            );
          }
          return response;
        })
        .catch(() => event.request.mode === 'navigate'
          ? caches.match('./index.html')
          : new Response('', { status: 504 })
        )
      )
  );
});
