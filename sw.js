// オフライン起動用。ファイルを更新したら VERSION を変え、index.html の APP_VERSION も同じ値にそろえる。
const VERSION = 'v1.5.0';
const FILES = ['./', './index.html', './manifest.webmanifest', './icon.svg', './icon-192.png', './icon-512.png', './fonts/DelaGothicOne-sub.woff2', './fonts/ZenKakuGothicAntique-Bold-sub.woff2'];

self.addEventListener('install', e => {
  // cache:'reload' でブラウザの一時保存を通さず、必ずサーバーから最新を取る
  e.waitUntil(
    caches.open(VERSION)
      .then(c => c.addAll(FILES.map(u => new Request(u, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});
self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true })
      .then(hit => hit || fetch(e.request).catch(() => caches.match('./index.html')))
  );
});
