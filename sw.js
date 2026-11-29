/* اهرب من الظل — الإصدار 2.0.0
   تغيير اسم الذاكرة (CACHE) أو أي بايت في هذا الملف يجعل المتصفح يثبّت نسخة جديدة ويُفعّل إشعار التحديث. */
/* Service Worker: يخزّن اللعبة لتعمل بدون إنترنت بعد أول زيارة */
const CACHE = 'escape-shadow-v4';
const ASSETS = [
  './', './index.html', './manifest.webmanifest',
  './icons/icon-192.png', './icons/icon-512.png', './icons/icon-180.png', './icons/favicon-64.png',
  './icons/icon-maskable-192.png', './icons/icon-maskable-512.png'
];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// من الذاكرة فورًا، وتُحدَّث نسخة الذاكرة في الخلفية (تظهر في الفتحة التالية)
self.addEventListener('fetch', e => {
  const req = e.request;
  const u = new URL(req.url);
  if (req.method !== 'GET' || u.origin !== self.location.origin || u.pathname.endsWith('.apk')) return;   // الـ APK دائمًا من الشبكة
  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(hit => {
      const net = fetch(req).then(res => {
        if (res && res.ok) { const copy = res.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
        return res;
      }).catch(() => hit || (req.mode === 'navigate' ? caches.match('./index.html') : undefined));
      return hit || net;
    })
  );
});
