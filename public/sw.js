// WARNA service worker: the app opens offline after the first visit.
// Pages: network first (so a new deploy shows up at once), cached copy when offline.
// Engine files, icons and fonts: served from cache, refreshed in the background.
const CACHE = 'warna-v3';
const CORE = ['/', '/manifest.webmanifest', '/icons/icon-192.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin, font = /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!same && !font) return;
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => { if (res.ok && !res.redirected) { const c = res.clone(); caches.open(CACHE).then(k => k.put('/', c)); } return res; }).catch(() => caches.match('/')));   // only the app itself is kept for offline, never the lock screen
    return;
  }
  e.respondWith(caches.open(CACHE).then(async k => {
    const hit = await k.match(r);
    const net = fetch(r).then(res => { if (res.ok || res.type === 'opaque') k.put(r, res.clone()); return res; }).catch(() => hit);
    return hit || net;
  }));
});
