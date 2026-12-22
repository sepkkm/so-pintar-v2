// Naikkan nombor versi setiap kali index.html dikemas kini
const CACHE = 'so-pintar-v1';
const FAIL = ['./', './index.html', 'https://cdn.jsdelivr.net/npm/chart.js'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAIL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('so-pintar-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Hanya fail borang diambil dari cache. Data Apps Script sentiasa terus ke internet.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  const u = e.request.url;
  if (!u.startsWith(self.registration.scope) && !u.startsWith(FAIL[2])) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(r => r || fetch(e.request)));
});
