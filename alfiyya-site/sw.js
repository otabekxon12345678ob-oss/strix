const CACHE = 'alfiyya-web-v2';
const KEEP = ['alfiyya-aqil-pages-v2']; // built-in sharh pages, cached by sharh.js
const FILES = [
  './', './index.html', './style.css', './app.js', './extras.js', './data.js', './i18n.js',
  './sharh-map.js', './sharh-map-h.js', './sharh.js', './sharh-aqil.json', './manifest.json', './icon.svg', './icon-180.png',
  './vendor/pdf.min.mjs', './vendor/pdf.worker.min.mjs'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && !KEEP.includes(k)).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Cross-origin files and the large reader PDFs are never cached by the worker.
  if (url.origin !== self.location.origin || url.pathname.endsWith('.pdf') || url.pathname.includes('/aqil')) return;
  e.respondWith(caches.match(req).then(r => r || fetch(req).then(res => {
    if (res.ok) caches.open(CACHE).then(c => c.put(req, res.clone()));
    return res;
  }).catch(() => (req.mode === 'navigate' ? caches.match('./index.html') : Response.error()))));
});
