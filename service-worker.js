const CACHE_NAME = 'pwa-note-v5';
const ASSETS = ['./', './index.html', './manifest.json', './icon.png',
  './icon-512.png', './style.css', './app.js', './function.wasm'];
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE_NAME)
    .then(cache => cache.addAll(ASSETS)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(k => k.startsWith('pwa-note-') && k !== CACHE_NAME)
      .map(k => caches.delete(k))
  )));
});
self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET' ||
      new URL(event.request.url).origin !== self.location.origin) return;
  event.respondWith(caches.match(event.request)
    .then(cached => cached || fetch(event.request)));
});
