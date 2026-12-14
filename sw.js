// Guarda los discos en el móvil para que se abra también sin internet.
const CACHE = 'discos-arian-v30';
const FILES = ["./", "index.html", "icono.png", "denver-tapa.webp", "denver-cuerpo.webp", "denver-cerrado.webp", "denver-vista-v0.webp", "denver-vista-v1.webp", "denver-vista-v2.webp", "denver-vista-v3.webp", "denver-vista-v4.webp", "denver.jpg", "manifest.webmanifest", "fuentes/0319ea60ff.woff2", "fuentes/1badecf1b0.woff2", "fuentes/39ce2001bb.woff2", "fuentes/3c18ea2f5e.woff2", "fuentes/7967160614.woff2", "fuentes/80f4a047a9.woff2", "fuentes/ca0ae6c1f4.woff2", "fuentes/ddaaa58483.woff2", "fuentes/e04b1d07ab.woff2", "fuentes/e6e23c51d4.woff2", "fuentes/fuentes.css?v=2", "fuentes/pinyon.woff2"];
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const copy = r.clone(); caches.open(CACHE).then(c => c.put(e.request, copy)); return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html'))));
});
