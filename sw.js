const CACHE = 'quiz-offline-v1';
const CDN = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.googleapis\.com|fonts\.gstatic\.com|telegram\.org)\//;
const LIBS = [
  'https://telegram.org/js/telegram-web-app.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(async c => {
    await c.addAll(['./', './index.html']);
    await Promise.allSettled(LIBS.map(u => fetch(u, {mode: 'no-cors'}).then(r => c.put(u, r))));
  }).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const req = e.request, url = req.url;
  const own = url.startsWith(self.registration.scope);
  if(req.method !== 'GET' || !(own || CDN.test(url))) return;
  const save = r => {
    if(r.ok || r.type === 'opaque'){ const copy = r.clone(); caches.open(CACHE).then(c => c.put(req, copy)); }
    return r;
  };
  const cached = () => caches.match(req, {ignoreSearch: own});
  // Ilova: avval internetdan (yangilanish uchun), bo'lmasa xotiradan
  e.respondWith(own
    ? fetch(req).then(save).catch(() => cached().then(r => r || caches.match('./index.html')))
    : cached().then(r => r || fetch(req).then(save)));
});
