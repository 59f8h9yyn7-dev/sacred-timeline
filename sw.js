// Sacred Timeline — offline cache. Cambiare VERSION a ogni aggiornamento dell'app.
const VERSION = 'v102';
const CORE = `core-${VERSION}`, RUN = 'run';
const PRE = ['./', 'index.html', 'manifest.webmanifest', 'vendor/three.module.min.js', `app/mondi-${VERSION.slice(1)}.js`, `app/doomsday-${VERSION.slice(1)}.js`, `app/ddmondi-${VERSION.slice(1)}.js`, `app/terre-${VERSION.slice(1)}.js`, `app/archivio-${VERSION.slice(1)}.js`, `app/album-${VERSION.slice(1)}.js`, 'app/terra-v1.webp', 'app/notte-v1.webp', 'th/mini.webp', 'th/mini2.webp', 'th/mini3.webp', 'data/map.json', 'data/chrono.json', 'data/cards.json', 'data/testimoni.json', 'data/loghi.json', 'data/retri.json', 'data/offline.json', 'sky/sky.json', 'icons/marvel-192.png', 'data/world/index.json', 'data/luoghi616.json', 'data/catalogo616.json'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CORE).then(c => Promise.all(PRE.map(u => c.add(u).catch(() => {})))).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('core-') && k !== CORE).map(k => caches.delete(k)))).then(() => caches.open(RUN)).then(c => c.keys().then(ks => Promise.all(ks.filter(k => /\/app\/\w+-\d+\.js$/.test(new URL(k.url).pathname) && !k.url.endsWith(`-${VERSION.slice(1)}.js`)).map(k => c.delete(k))))).then(() => self.clients.claim())); });
const fresh = (req, ms) => new Promise((ok, no) => { const t = setTimeout(() => no('timeout'), ms); fetch(req).then(r => { clearTimeout(t); ok(r); }, e => { clearTimeout(t); no(e); }); });
// i tasselli della mappa del Mondo 616 (OpenFreeMap): una volta visti restano qui, per rivederli anche senza rete
const TILES = 'tiles';
async function trimTiles(c, u){
  const ver = u.pathname.split('/')[2], ks = await c.keys(), old = ks.filter(k => new URL(k.url).pathname.split('/')[2] !== ver);
  for (const k of old) await c.delete(k);
  const rest = ks.filter(k => !old.includes(k)); if (rest.length > 6000) for (const k of rest.slice(0, rest.length - 5000)) await c.delete(k);
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET') return;
  const u = new URL(r.url);
  if (u.hostname === 'tiles.openfreemap.org' && u.pathname.endsWith('.pbf')){
    if (r.redirect === 'error') return; // è il segno di «Tutto senza rete», che la scarica e la mette da parte da solo
    // prima le città scaricate (cache «viaggio», senza la settimana nell'indirizzo), poi quelle già viste, poi la rete
    const zxy = u.pathname.split('/').slice(-3).join('/').replace(/\.pbf$/, '');
    e.respondWith(caches.match(new URL('stl-viaggio/' + zxy, self.registration.scope).href, { cacheName: 'viaggio' }).then(v => v || caches.open(TILES).then(c => c.match(r).then(m => m || fetch(r).then(res => { if (res.ok){ c.put(r, res.clone()); if (Math.random() < 0.02) trimTiles(c, u); } return res; })))));
    return;
  }
  // i caratteri di Google: la copia salvata subito, e intanto si rinnova
  if (u.hostname === 'fonts.googleapis.com' || u.hostname === 'fonts.gstatic.com'){
    const q = new Request(r.url, { mode: 'cors', credentials: 'omit' });
    e.respondWith(caches.open('font').then(c => c.match(r.url, { ignoreVary: true }).then(m => { const net = fetch(q).then(res => { if (res.ok) c.put(r.url, res.clone()); return res; }); if (m){ net.catch(() => {}); return m; } return net.catch(() => fetch(r)); })));
    return;
  }
  if (u.origin !== location.origin) return;
  const path = u.pathname, soft = /\/(data\/|tools\/|icons\/|index\.html$|sw\.js$|manifest\.webmanifest$)|\/$/.test(path) && !/\/data\/world\/(?:earth\/)?[^/]+-v\d+[^/]*\.(json|webp|jpg)$/.test(path); // zone e Terra del Mondo 616 hanno la versione nel nome: si tengono per sempre (offline)
  if (soft) {
    // pagina e dati: prima la rete (aggiornamenti subito), se lenta o assente la copia salvata
    e.respondWith(fresh(new Request(r.url, { cache: 'no-store', credentials: 'same-origin' }), 6000).then(res => { if (res.ok) { const cp = res.clone(); caches.open(CORE).then(c => c.put(r, cp)); } return res; }).catch(() => caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r))));
  } else {
    // immagini, cielo, motore 3D: prima la copia salvata (le foto senza estensione ricevono il tipo giusto)
    const typed = res => !/\/_blob\/[0-9a-f]+$/.test(path) || !res.ok ? res : res.arrayBuffer().then(b => { const h = new Uint8Array(b.slice(0, 12)), t = h[0] === 0xFF && h[1] === 0xD8 ? 'image/jpeg' : h[0] === 0x89 && h[1] === 0x50 ? 'image/png' : h[8] === 0x57 && h[9] === 0x45 ? 'image/webp' : (h[4] === 0x66 && h[5] === 0x74 ? 'image/avif' : 'application/octet-stream'); return new Response(b, { status: 200, headers: { 'Content-Type': t } }); });
    e.respondWith(caches.match(r, { ignoreSearch: true }).then(m => m || fetch(r).then(typed).then(res => { if (res.ok && res.status === 200) { const cp = res.clone(); caches.open(RUN).then(c => c.put(r, cp)); } return res; })));
  }
});
