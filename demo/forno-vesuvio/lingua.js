/* Forno Vesuvio - lingua dell'app: italiano (base) o inglese americano per i turisti.
   ?lang=en oppure la scelta salvata. tr("testo italiano") restituisce la traduzione se serve.
   I nomi dei piatti napoletani restano in italiano. Il dizionario è in lingua-en.js. */
(function () {
  "use strict";
  var q = new URLSearchParams(location.search).get("lang"), salvata = null;
  try { salvata = localStorage.getItem("fv_lang"); } catch (e) {}
  var lang = q === "en" || q === "it" ? q : salvata === "en" ? "en" : "it";
  var D = {};
  function tr(s) { if (lang !== "en" || s == null) return s; var t = D[s]; return t == null ? s : t; }
  // testo con segnaposto: trf("Ordine {n} confermato", {n: "FV-101"})
  function trf(s, v) { return tr(s).replace(/\{(\w+)\}/g, function (m, k) { return v && k in v ? v[k] : m; }); }
  function imposta(l) { lang = l === "en" ? "en" : "it"; try { localStorage.setItem("fv_lang", lang); } catch (e) {} document.documentElement.lang = lang; }
  document.documentElement.lang = lang;
  window.FVL = { tr: tr, trf: trf, lang: function () { return lang; }, imposta: imposta, aggiungi: function (o) { for (var k in o) D[k] = o[k]; } };
})();
