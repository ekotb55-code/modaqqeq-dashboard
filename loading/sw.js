// تطبيق التحميل والتفريغ: الصفحة بتتجاب من النت الأول (علشان التحديث يظهر على طول)، ولو النت قاطع بتفتح آخر نسخة محفوظة
const CACHE = 'modaqqeq-loading-v20';
const SHELL = ['./', './index.html', './app.js?v=19', './qrcode.js?v=1', './manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'apple-touch-icon.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('modaqqeq-loading-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request).then(r => r || (u.pathname.includes('/factory/') ? Response.error() : caches.match('./index.html')))));
});
