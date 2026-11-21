/* Avvio del motore gestionali Noxford (v4, 18/11/2026): script async con blocking="render" nel <head>:
   non ferma lo scaricamento degli altri file ma gira prima del primo disegno.
   - tema: parametro ?tema= > scelta salvata > sistema (niente lampo bianco);
   - vetro: ?vetro= > scelta salvata; su dispositivi deboli o con "meno trasparenza" si segna data-g-debole e app.js lo spegne;
   - comincia subito a scaricare il file della nicchia scelta, così l'apertura è più veloce sui telefoni lenti.
   File separato (non script in linea) per la Content-Security-Policy script-src 'self'. */
(function () {
  var r = document.documentElement, q = new URLSearchParams(location.search), t = q.get("tema"), v = q.get("vetro"), s = null, sv = null;
  try { s = localStorage.getItem("nx-tema"); sv = localStorage.getItem("nx-vetro"); } catch (e) {}
  t = t === "scuro" || t === "chiaro" ? t : s || (matchMedia("(prefers-color-scheme: dark)").matches ? "scuro" : "chiaro");
  r.setAttribute("data-nx-tema", t);
  r.setAttribute("data-nx-vetro", (v || sv) === "no" ? "no" : "si");
  if (q.get("foto") === "1") r.classList.add("g-foto");
  var ua = navigator.userAgent || "", m = /Android (\d+)/.exec(ua), ios = /OS (\d+)_\d.* like Mac OS X/.exec(ua);
  var debole = (m && +m[1] < 10) || (ios && +ios[1] < 14) || (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 2) ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2) || (navigator.connection && navigator.connection.saveData) ||
    (window.matchMedia && matchMedia("(prefers-reduced-transparency: reduce)").matches);
  if (debole) { r.setAttribute("data-g-debole", "1"); if (!v && !sv) r.setAttribute("data-nx-vetro", "no"); }
  var k = q.get("nicchia");
  if (k && /^[a-z0-9-]{2,30}$/.test(k) && !(window.NICCHIE && window.NICCHIE[k]) && !document.querySelector('script[src^="nicchie/' + k + '.js"]')) {
    var sc = document.createElement("script");
    sc.src = "nicchie/" + k + ".js"; sc.setAttribute("data-g-nicchia", k);
    document.head.appendChild(sc);
  }
})();
