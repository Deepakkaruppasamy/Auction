// Network-first service worker: always fresh when online, works offline for the app shell.
const CACHE = 'arena-v6';
const SHELL = ['/', '/css/theme.css', '/css/app.css', '/js/rating.js', '/js/core.js', '/js/lobby.js', '/js/live.js', '/js/tabs.js', '/js/trades.js', '/js/extras.js', '/js/charts.js', '/js/features.js', '/js/main.js', '/icons/icon.svg', '/manifest.webmanifest'];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/socket.io')) return;
  const key = e.request.mode === 'navigate' ? '/' : e.request;
  e.respondWith(fetch(e.request).then((res) => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(key, copy)); }
    return res;
  }).catch(() => caches.match(key).then((r) => r || caches.match('/'))));
});
