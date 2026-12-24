// Keeps the whole game on the phone so it opens without internet.
// With internet it always loads the newest game first; without internet it uses the saved copy.
const V = 'antariksh-v13', FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(V).then((c) => c.addAll(FILES.map((u) => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n !== V).map((n) => caches.delete(n)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const r = e.request; if (r.method !== 'GET') return;
  const same = new URL(r.url).origin === location.origin;
  if (same) { // newest first, saved copy when offline
    e.respondWith(fetch(r, { cache: 'no-cache' }).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((k) => k.put(r, c)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then((h) => h || caches.match('./index.html'))));
    return;
  }
  e.respondWith(caches.match(r).then((h) => h || fetch(r).then((res) => { if (res.ok) { const c = res.clone(); caches.open(V).then((k) => k.put(r, c)); } return res; })));
});
