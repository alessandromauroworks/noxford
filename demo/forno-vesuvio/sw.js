/* Forno Vesuvio - service worker della demo, versione sicura.
   - HTML, JS, CSS, JSON e manifest: SEMPRE prima la rete. La copia salvata serve solo senza rete.
     Così non si mescolano mai file vecchi e nuovi.
   - Immagini e font: prima la copia salvata (non cambiano nome quando cambiano i dati della pagina).
   - VERSIONE cambia a ogni modifica: la nuova si attiva subito (skipWaiting + clients.claim),
     cancella la cache vecchia e la pagina si ricarica una volta da sola (vedi index.html). */
var VERSIONE = "fv-2026-11-22-6";
var BASE = [
  "./", "index.html", "style.css", "app.js", "data.js", "pizza.js", "pizza3d.js", "lingua.js", "lingua-en.js", "manifest.webmanifest",
  "../../assets/kit/noxford-kit.css", "../../assets/kit/noxford-kit.js",
  "../../assets/fonts/manrope-latin-400-normal.woff2", "../../assets/fonts/manrope-latin-600-normal.woff2",
  "fonts/cormorant-garamond-latin-600-normal.woff2", "fonts/cormorant-garamond-latin-500-italic.woff2",
  "img/forno.webp", "img/sala.webp", "img/impasto.webp", "img/ingredienti.webp", "img/margherita.webp", "img/diavola.webp", "img/friarielli.webp", "img/fritti.webp", "img/pizza/impasto-480.webp", "img/pizza/impasto-1000.webp", "img/pizza/cotto-1000.webp", "img/pizza/sugo-rosso.webp",
  "img/pizza/tavolo-1600.webp", "img/pizza/tavolo-800.webp", "img/pizza/forno-bocca.webp", "img/pizza/pala.webp", "img/icone/icona-192.png"
];
var CDN = "https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js";

self.addEventListener("install", function (e) {
  self.skipWaiting();
  e.waitUntil(caches.open(VERSIONE).then(function (c) {
    return Promise.all(BASE.map(function (u) { return c.add(new Request(u, { cache: "reload" })).catch(function () {}); })
      .concat([fetch(CDN, { mode: "no-cors" }).then(function (r) { return c.put(CDN, r); }).catch(function () {})]));
  }));
});

self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (k) {
    return Promise.all(k.filter(function (x) { return x.indexOf("fv-") === 0 && x !== VERSIONE; }).map(function (x) { return caches.delete(x); }));
  }).then(function () { return self.clients.claim(); }));
});

function salva(req, res) {
  if (res && (res.ok || res.type === "opaque")) { var copia = res.clone(); caches.open(VERSIONE).then(function (c) { c.put(req, copia); }); }
  return res;
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== location.origin && req.url !== CDN) return;
  var media = /\.(webp|png|jpg|jpeg|svg|woff2)$/i.test(url.pathname) || req.url === CDN;
  if (media) {
    e.respondWith(caches.match(req).then(function (c) { return c || fetch(req).then(function (r) { return salva(req, r); }); }));
    return;
  }
  // rete prima, senza cache HTTP del browser: sempre i file nuovi tutti insieme
  e.respondWith(fetch(req, { cache: "no-store" }).then(function (r) { return salva(req, r); }).catch(function () {
    return caches.match(req, { ignoreSearch: true }).then(function (c) { return c || (req.mode === "navigate" ? caches.match("index.html") : undefined); });
  }));
});
