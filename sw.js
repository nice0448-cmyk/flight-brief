const V = 'brief-320600fb5c74';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
addEventListener('install', e => e.waitUntil(
  caches.open(V).then(c => c.addAll(FILES.map(f => new Request(f, {cache: 'reload'}))))));
addEventListener('activate', e => e.waitUntil(
  caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('brief-') && x !== V).map(x => caches.delete(x))))
    .then(() => clients.claim())));
addEventListener('message', e => { if (e.data === 'go') skipWaiting(); });
addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(V).then(async c =>
    (await c.match(e.request, {ignoreSearch: true}))
    || (e.request.mode === 'navigate' && await c.match('index.html'))
    || fetch(e.request)));
});
