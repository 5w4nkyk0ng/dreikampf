/* Erst das Netz, damit Updates sofort ankommen. Ohne Netz kommt die letzte gespeicherte Fassung. */
const C = 'dreikampf', DATEIEN = ['./', 'base.css', 'color.css', 'drei.css', 'stil.css', 'archivo.woff2', 'icon-192.png', 'manifest.webmanifest', ...['lokal', 'plan', 'motion', 'core', 'training', 'ki', 'ui', 'views', 'view', 'ziele', 'main'].map(n => n + '.js')];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(C).then(c => c.addAll(DATEIEN))); });
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); e.waitUntil(caches.open(C).then(c => c.put(e.request, k))); } return r; }).catch(async () => await caches.match(e.request, { ignoreSearch: true }) || Response.error()));
});
