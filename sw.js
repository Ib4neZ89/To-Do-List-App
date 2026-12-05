// Offline-Cache: App-Dateien werden zwischengespeichert, Daten liegen im localStorage.
const CACHE = 'todo-v23';
const FILES = ['./', 'index.html', 'style.css', 'icons.js', 'app.js', 'manifest.webmanifest', 'icon-32.png', 'icon-192.png', 'icon-512.png', 'icon-maskable-192.png', 'icon-maskable-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Icons: Cache zuerst (ändern sich nicht); sonst Netz zuerst (immer aktuelle Fassung), bei Offline aus dem Cache
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  if (/\/icons\/[^/]+\.webp$/.test(new URL(e.request.url).pathname)) {
    e.respondWith(caches.match(e.request).then(m => m || fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; })));
    return;
  }
  // cache: 'no-cache' fragt immer beim Server nach (GitHub Pages erlaubt dem Browser sonst bis zu 10 min alte Dateien)
  e.respondWith(fetch(e.request, { cache: 'no-cache' }).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
});
