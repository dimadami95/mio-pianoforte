// Copia l'app sul dispositivo, così si apre anche senza internet. Cambia il numero a ogni modifica.
const C = 'piano-2', FILES = ['./', 'index.html', 'app.js', 'data.js', 'manifest.webmanifest', 'icona-180.png', 'icona-512.png'], FONT = 'https://fonts.googleapis.com/css2?family=Fredoka:wght@500;600&family=Nunito:wght@600;800&family=Noto+Music&display=swap';
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(C); await c.addAll(FILES);
  try { const r = await fetch(FONT), t = await r.clone().text(); await c.put(FONT, r); await Promise.all([...t.matchAll(/url\((https:[^)]+)\)/g)].map(m => c.add(m[1]).catch(() => {}))); } catch (x) {}
  self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => { if (e.request.method === 'GET') e.respondWith(caches.match(e.request, { ignoreSearch: e.request.mode === 'navigate' }).then(r => r || fetch(e.request))); });
