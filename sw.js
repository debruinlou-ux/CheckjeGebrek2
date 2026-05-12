const CACHE = 'checkjegebrek-v4';
const ASSETS = [
  '/',
  '/index.html',
  '/informatie.html',
  '/beslisboom.html',
  '/generator.html',
  '/contact.html',
  '/css/styles.css',
  '/js/main.js',
  '/js/beslisboom.js',
  '/js/generator.js',
  '/img/logo.svg',
  '/img/logo.png',
  '/manifest.json'
];

self.addEventListener('install', e => {
  e.waitUntil(
    caches.open(CACHE).then(c => c.addAll(ASSETS.filter(Boolean)))
  );
  self.skipWaiting();
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request).then(r => r || fetch(e.request).catch(() => caches.match('/index.html')))
  );
});
