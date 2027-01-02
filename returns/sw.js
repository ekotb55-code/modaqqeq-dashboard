// تطبيق مرتجعات أبو سمرة (بيتسطب على اللاب أو الموبايل)
// الصفحة بتتجاب من النت الأول علشان أي تحديث يظهر على طول، ولو النت قاطع بتفتح آخر نسخة محفوظة
const CACHE = 'modaqqeq-returns-v53';
const SHELL = ['./', './index.html', './review.js?v=5', './rep.js?v=7', './collect.js?v=12', './c90.js?v=1', './perms.js?v=3', './staff.js?v=2', './colme.js?v=10', './look.js?v=1', './area.js?v=1', './manifest.webmanifest', './ret-icon-192.png', './ret-icon-512.png', '../logo_wide.png', './qr.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('modaqqeq-returns-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return; // السيرفر (جوجل) من النت على طول
  e.respondWith(
    ((e.request.mode === 'navigate') ? fetch(e.request.url, { cache: 'no-cache', credentials: 'same-origin' }) : fetch(e.request)).then(r => {
      if (r.ok) { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); }
      return r;
    }).catch(() => caches.match(e.request).then(r => r || caches.match('./index.html')))
  );
});
