// Le mie ore: copia dell'app sul telefono per funzionare anche senza internet.
// Cambia VERSIONE a ogni aggiornamento dei file, così i telefoni scaricano la nuova versione.
// il nome della cache contiene la cartella del sito, così prova e versione normale non si cancellano a vicenda
const VERSIONE = 'le-mie-ore-v24|' + self.registration.scope;
const FILES = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSIONE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSIONE && (k.endsWith('|' + self.registration.scope) || !k.includes('|'))).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// Prima la rete (per ricevere gli aggiornamenti), se manca internet la copia salvata
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    // cache: 'no-cache' = chiede sempre al sito se c'è una versione nuova (GitHub Pages altrimenti
    // lascerebbe usare per 10 minuti la copia già scaricata e l'aggiornamento arriverebbe in ritardo)
    fetch(e.request, { cache: 'no-cache' })
      .then((r) => { const copy = r.clone(); caches.open(VERSIONE).then((c) => c.put(e.request, copy)); return r; })
      .catch(() => caches.match(e.request).then((r) => r || caches.match('./index.html')))
  );
});
