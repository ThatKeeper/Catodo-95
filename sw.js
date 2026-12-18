/* Catodo-95 sin conexión. Primero se pide a la red (así nunca se juega con una versión vieja);
   si no hay red, se usa lo último que se guardó. Solo se guardan archivos del propio sitio. */
const CAJA = 'catodo-95-v1';
self.addEventListener('install', e => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET' || new URL(r.url).origin !== location.origin) return;
  e.respondWith(fetch(r).then(res => {
    if (res.ok) { const copia = res.clone(); caches.open(CAJA).then(c => c.put(r, copia)); }
    return res;
  }).catch(() => caches.match(r).then(m => m || caches.match('/'))));
});
