/* ============================================
   sw.js - Service Worker cho PWA (Offline)
   ============================================ */

const CACHE_NAME = 'tu-tien-cache-v1';
const ASSETS = [
  './',
  './index.html',
  './style.css',
  './data.js',
  './game.js',
  './manifest.json'
];

// Cài đặt và lưu cache
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS);
    })
  );
});

// Kích hoạt và xóa cache cũ
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    })
  );
});

// Phục vụ từ cache khi offline
self.addEventListener('fetch', (e) => {
  e.respondWith(
    caches.match(e.request).then((cachedResponse) => {
      return cachedResponse || fetch(e.request);
    })
  );
});
