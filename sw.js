// Keeps the planner and viewed or saved photos available without signal. Map tiles are not stored.
const CACHE = 'trackside-v1';
const APP = ['./', 'index.html', 'manifest.json', 'apple-touch-icon.png',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css',
  'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js'];
self.addEventListener('install', e => e.waitUntil(
  caches.open(CACHE).then(c => Promise.allSettled(APP.map(u => c.add(u)))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  const mine = u.origin === location.origin || u.host === 'cdnjs.cloudflare.com';
  if (e.request.method !== 'GET' || !mine) return;
  const keep = r => { if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); } return r; };
  if (u.pathname.includes('/photos/'))
    e.respondWith(caches.match(e.request).then(hit => hit || fetch(e.request).then(keep)));
  else
    e.respondWith(fetch(e.request).then(keep).catch(() => caches.match(e.request, {ignoreSearch: true})));
});
