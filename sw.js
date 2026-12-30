const V = 'brief-221953fc45f7';
const FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png'];
addEventListener('install', e => e.waitUntil(
  (async () => {
    const salt = async c => (await (await c.match('index.html'))?.text())?.match(/"salt":"([^"]+)"/)?.[1];
    const old = (await caches.keys()).filter(k => k.startsWith('brief-') && k !== V);
    const c = await caches.open(V);
    await c.addAll(FILES.map(f => new Request(f, {cache: 'reload'})));
    const now = await salt(c);
    // 비밀번호가 바뀌었으면 기다리지 않고 바로 새 버전을 쓴다
    for (const k of old) if (await salt(await caches.open(k)) !== now) return skipWaiting();
  })()));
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
