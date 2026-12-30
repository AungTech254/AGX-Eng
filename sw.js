/* AGX English- Myanmar Dictionary — Offline Service Worker (iPhone Safari & Android) */
const CACHE_NAME = 'agx-dict-v311';
const CORE_ASSETS = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './dictionary-data.js',
  './vocab-5000.js',
  './vocab-3000.js',
  './manifest.json',
  './ios/ios-install.html',
  './android/android-install.html',
  './icons/app-logo.png',
  './icons/apple-touch-icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-maskable-512.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
      )
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Only cache same-origin app assets (leave online dictionary/translate APIs network-only)
  if (url.origin !== self.location.origin) return;

  // Network-first for HTML, app.js, and styles.css so iPhone Safari & Home Screen Apps always receive updates immediately!
  const isAppShell =
    req.mode === 'navigate' ||
    url.pathname.endsWith('/') ||
    url.pathname.endsWith('.html') ||
    url.pathname.endsWith('/app.js') ||
    url.pathname.endsWith('/styles.css') ||
    url.pathname.endsWith('/manifest.json');

  if (isAppShell) {
    event.respondWith(
      fetch(req)
        .then((resp) => {
          if (resp && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return resp;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((c) => c || caches.match('./index.html')))
    );
    return;
  }

  // Cache-first (with ignoreSearch) for large offline dictionary bundles & icons (refreshed cleanly on every new CACHE_NAME)
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then((cached) => {
      if (cached) return cached;
      return fetch(req).then((resp) => {
        if (resp && resp.status === 200) {
          const copy = resp.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
        }
        return resp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
