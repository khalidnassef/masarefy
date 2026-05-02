// Service Worker - مصاريفي
// يدعم GitHub Pages باستخدام مسارات نسبية

const CACHE_NAME = 'masarefy-v3';

// نحسب المسار الأساسي تلقائياً (يشتغل على GitHub Pages وأي استضافة تانية)
const BASE_PATH = self.registration.scope;

const urlsToCache = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png'
];

// التثبيت: تخزين الملفات الأساسية
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(urlsToCache))
      .catch(err => console.log('Cache addAll error:', err))
  );
  self.skipWaiting();
});

// Fetch: عرض من الكاش، ولو مش موجود نجيب من النت
self.addEventListener('fetch', event => {
  // نتجاهل طلبات غير GET ونتجاهل النطاقات الخارجية
  if (event.request.method !== 'GET') return;

  event.respondWith(
    caches.match(event.request)
      .then(response => {
        if (response) return response;
        return fetch(event.request).catch(() => {
          // لو كان طلب صفحة وفشل، رجّع index.html
          if (event.request.mode === 'navigate') {
            return caches.match('./index.html');
          }
        });
      })
  );
});

// التفعيل: حذف الكاش القديم
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(cacheNames => {
      return Promise.all(
        cacheNames.map(cacheName => {
          if (cacheName !== CACHE_NAME) {
            return caches.delete(cacheName);
          }
        })
      );
    })
  );
  self.clients.claim();
});
