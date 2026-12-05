const CACHE_NAME = 'weblopk-site-v4';
const CORE_SHELL_URLS = [
  '/',
  '/services',
  '/work',
  '/about',
  '/contact',
  '/start-project',
  '/policy',
  '/sitemap',
  '/robots.txt',
  '/sitemap.xml',
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) =>
        Promise.allSettled(
          CORE_SHELL_URLS.map((url) =>
            cache.add(new Request(url, { credentials: 'same-origin' }))
          )
        )
      )
      .catch(() => undefined)
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key.startsWith('weblopk-site-') && key !== CACHE_NAME)
            .map((key) => caches.delete(key))
        )
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'PRECACHE_URLS' && Array.isArray(event.data.urls)) {
    event.waitUntil(
      caches
        .open(CACHE_NAME)
        .then((cache) =>
          Promise.allSettled(
            event.data.urls.map((url) =>
              cache.match(url).then((existing) => {
                if (existing) return existing;
                return fetch(url, { credentials: 'same-origin' }).then((res) => {
                  if (res && res.ok) {
                    return cache.put(url, res.clone());
                  }
                  return undefined;
                });
              })
            )
          )
        )
        .catch(() => undefined)
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  const isGoogleFont =
    url.origin === 'https://fonts.googleapis.com' ||
    url.origin === 'https://fonts.gstatic.com';

  if (url.origin !== self.location.origin && !isGoogleFont) {
    return;
  }

  // Navigation requests: network-first with instant cached SPA fallback
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          if (response && response.ok) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() =>
          caches.match(request).then((cached) => cached || caches.match('/'))
        )
    );
    return;
  }

  // Static assets, images, scripts, stylesheets, and Google Fonts: cache-first + stale-while-revalidate
  const isStaticAsset =
    isGoogleFont ||
    url.pathname.startsWith('/assets/') ||
    /\.(webp|jpg|jpeg|png|svg|woff2|js|css|txt|xml)$/i.test(url.pathname);

  if (isStaticAsset) {
    event.respondWith(
      caches.open(CACHE_NAME).then((cache) =>
        cache.match(request).then((cached) => {
          const networkFetch = fetch(request)
            .then((response) => {
              if (response && response.ok) {
                cache.put(request, response.clone());
              }
              return response;
            })
            .catch(() => cached);

          return cached || networkFetch;
        })
      )
    );
  }
});
