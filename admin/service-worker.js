const CACHE_NAME = 'arsa-pwa-network-first';

// Install: Simpan file penting ke cache
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(['./', './index.html', './app.js', './manifest.json']);
    })
  );
});

// Fetch: SELALU cek internet dulu! (Network First Strategy)
self.addEventListener('fetch', (event) => {
  const url = new URL(event.request.url);
  
  // ⚡ BYPASS: Jangan intercept folder /admin/ — biarkan admin app handle sendiri
  if (url.pathname.startsWith('/arsakaryagroup/admin/')) {
    return; // Keluar, biarkan browser request langsung ke network
  }
  
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        if (response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      })
      .catch(() => {
        return caches.match(event.request);
      })
  );
});

// Activate: Hapus cache lama jika ada
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cacheName) => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
});
