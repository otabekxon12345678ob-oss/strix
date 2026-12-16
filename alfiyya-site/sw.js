const CACHE = 'alfiyya-web-v7';
const KEEP = ['alfiyya-aqil-pages-v2']; // built-in sharh pages, cached by sharh.js
const FILES = [
  './', './style.css', './app.js', './extras.js', './data.js', './i18n.js',
  './sharh-map.js', './sharh-map-h.js', './sharh.js', './sharh-aqil.json', './manifest.json', './icon.svg', './icon-180.png', './apple-touch-icon.png', './fonts/amiri.css', './fonts/J7aRnpd8CGxBHpUrtLMA7w.woff2', './fonts/J7acnpd8CGxBHp2VkaY6zp5yGw.woff2',
  './vendor/pdf.min.mjs', './vendor/pdf.worker.min.mjs'
];
// Cloudflare redirects /index.html to /. A redirected response must never be handed to a page
// navigation (the browser shows ERR_FAILED), so copy such responses into plain ones.
function clean(res) {
  if (!res || !res.redirected) return Promise.resolve(res);
  return res.blob().then(b => new Response(b, { status: res.status, statusText: res.statusText, headers: res.headers }));
}
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f =>
    fetch(f, { cache: 'reload' }).then(clean).then(r => { if (r.ok) return c.put(f, r); })
  ))).then(() => self.skipWaiting()));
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
  if (req.mode === 'navigate') {
    // Pages: always the app shell, fresh when online, saved copy when offline.
    e.respondWith(fetch('./', { cache: 'no-cache' }).then(clean).then(res => {
      if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put('./', copy)); }
      return res;
    }).catch(() => caches.match('./').then(r => r || Response.error())));
    return;
  }
  e.respondWith(caches.match(req).then(r => r ? clean(r) : fetch(req).then(clean).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return res;
  })));
});
