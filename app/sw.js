// Service worker: salva i file dell'app così funziona anche senza internet.
// Quando modifichi l'app, aumenta il numero di versione qui sotto.
const VERSIONE = 'spese-v9';
const FILE = ['./', './index.html', './style.css', './voce.js', './scadenze.js', './app.js', './manifest.json', './icon-192.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILE)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((chiavi) =>
    Promise.all(chiavi.filter((k) => k !== VERSIONE).map((k) => caches.delete(k)))));
  self.clients.claim();
});

// Prima prova la rete (così vedi sempre l'ultima versione), se manca usa la copia salvata.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    fetch(e.request)
      .then((r) => { const copia = r.clone(); caches.open(VERSIONE).then((c) => c.put(e.request, copia)); return r; })
      .catch(() => caches.match(e.request))
  );
});
