/* Finisin — service worker: app tetap terbuka saat sinyal jelek. */
const VERSION = 'finisin-v3';
const SHELL = ['./', './index.html', './config.js', './manifest.webmanifest', './js/plan.js', './js/exercises.js', './js/figure3d.js', './js/store.js', './js/strava-import.js', './js/app.js', './icons/icon-192.png', './icons/apple-touch-icon.png'];
const CDN = ['cdn.jsdelivr.net', 'fonts.googleapis.com', 'fonts.gstatic.com'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSION && k !== VERSION + '-cdn').map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin === location.origin) {
    // network-first: selalu versi terbaru kalau online
    e.respondWith(fetch(req).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
      return res;
    }).catch(() => caches.match(req, { ignoreSearch: true }).then(r => r || (req.mode === 'navigate' ? caches.match('./index.html') : undefined))));
    return;
  }
  const isFirebaseSdk = url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/');
  if (CDN.includes(url.hostname) || isFirebaseSdk) {
    // cache-first: file CDN berversi, tidak berubah
    e.respondWith(caches.open(VERSION + '-cdn').then(c => c.match(req).then(hit => hit || fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }))));
  }
  // lainnya (login Google, Firestore) langsung ke jaringan
});
