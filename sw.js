/* RBvisor3D · service worker: guarda el visor y sus librerías para abrir más rápido y sin conexión (tras la 1.ª carga).
   Nunca guarda Supabase (login/datos): siempre va a la red. */
const V = 'rbvisor3d-v6';
const SHELL = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(V).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== V).map(x => caches.delete(x)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.hostname.endsWith('supabase.co')) return;
  const mismoOrigen = u.origin === location.origin;
  const libs = /(^|\.)jsdelivr\.net$|fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!mismoOrigen && !libs) return;
  if (r.mode === 'navigate' || mismoOrigen) {      /* página propia: red primero, caché si no hay conexión */
    e.respondWith(fetch(r).then(res => { if (res.ok) { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })
      .catch(() => caches.match(r).then(m => m || caches.match('./'))));
  } else {                                           /* librerías (three.js, fuentes): caché primero */
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => { if (res.ok || res.type === 'opaque') { const cp = res.clone(); caches.open(V).then(c => c.put(r, cp)); } return res; })));
  }
});
