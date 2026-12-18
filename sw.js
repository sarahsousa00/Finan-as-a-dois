// Guarda a app no aparelho para abrir sem internet.
const V = 'financas-v2';
const BASE = ['./', './index.html', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(V).then(c => c.addAll(BASE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== V).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const mine = u.origin === location.origin;
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!mine && !font) return; // o servidor do Google nunca passa por aqui

  e.respondWith(caches.open(V).then(async c => {
    const hit = await c.match(r, { ignoreSearch: mine }) || (r.mode === 'navigate' ? await c.match('./') : null);
    const net = fetch(r).then(res => {
      if (res && (res.ok || res.type === 'opaque')) c.put(r, res.clone());
      return res;
    }).catch(() => hit);
    // Mostra já o que está guardado e atualiza por trás (a versão nova aparece na próxima vez).
    return hit || net;
  }));
});
