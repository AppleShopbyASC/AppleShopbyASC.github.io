const CACHE = 'mac-guide-20261217a';
const PRECACHE = [
  './',
  './index.html',
  './guide.html',
  './windows.html',
  './en/',
  './en/index.html',
  './en/guide.html',
  './en/windows.html',
  './vi/',
  './vi/index.html',
  './vi/guide.html',
  './vi/windows.html',
  './404.html',
  './favicon.svg',
  './manifest.json',
  './css/w1.css?v=20261217a',
  './js/boot.js',
  './js/inner.js?v=20261217a',
  './js/book.js?v=20261217a',
  './js/reveal.js?v=20261217a',
  './img/app-activity-monitor.png',
  './img/app-app-store.png',
  './img/app-apps.png',
  './img/app-calendar.png',
  './img/app-find-my.png',
  './img/app-finder.png',
  './img/app-freeform.png',
  './img/app-iphone-mirroring.png',
  './img/app-mail.png',
  './img/app-messages.png',
  './img/app-migration-assistant.png',
  './img/app-music.png',
  './img/app-notes.png',
  './img/app-passwords.png',
  './img/app-phone.png',
  './img/app-photos.png',
  './img/app-preview.png',
  './img/app-safari.png',
  './img/app-screenshot.png',
  './img/app-settings.png',
  './img/app-time-machine.png',
  './img/app-tips.png',
  './img/fig-windows-02-1.png',
  './img/fig-windows-03-1.png',
  './img/fig-windows-04-1.png',
  './img/fig-windows-04-2.png',
  './img/fig-windows-05-1.png',
  './img/fig-windows-06-1.png',
  './img/fig-windows-06-2.png',
  './img/fig-windows-07-1.png'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => cache.addAll(PRECACHE))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const isNav = req.mode === 'navigate' || (req.headers.get('accept') || '').includes('text/html');
  if (isNav) {
    event.respondWith(
      fetch(req)
        .then(res => {
          if (res && res.ok && res.type === 'basic') {
            const copy = res.clone();
            caches.open(CACHE).then(cache => cache.put(req, copy));
          }
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then(m => m || caches.match('./index.html')))
    );
    return;
  }

  event.respondWith(
    caches.match(req).then(cached => {
      if (cached) return cached;
      return fetch(req).then(res => {
        if (res && res.ok && res.type === 'basic') {
          const copy = res.clone();
          caches.open(CACHE).then(cache => cache.put(req, copy));
        }
        return res;
      });
    })
  );
});
