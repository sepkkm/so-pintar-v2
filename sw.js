// Tak perlu diubah bila index.html dikemas kini
const CACHE = 'so-pintar-v12';
const FAIL = ['./', './index.html'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FAIL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(k => Promise.all(k.filter(n => n.startsWith('so-pintar-') && n !== CACHE).map(n => caches.delete(n))))
    .then(() => self.clients.claim()));
});

// Internet dahulu; salinan telefon jika offline atau lebih 4 saat.
// Data Apps Script tidak disentuh.
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  const simpan = () => caches.match(e.request, { ignoreSearch: true });
  const baharu = fetch(e.request.url, { cache: 'no-cache' }).then(async res => {
    if (res.ok) await (await caches.open(CACHE)).put(e.request, res.clone());
    return res;
  });
  e.waitUntil(baharu.catch(() => {}));
  const lambat = new Promise(r => setTimeout(r, 4000)).then(simpan).then(r => r || baharu);
  e.respondWith(Promise.race([baharu.then(async r => r.ok ? r : (await simpan()) || r), lambat])
    .catch(async () => (await simpan()) || Response.error()));
});
