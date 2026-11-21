/* Forno Vesuvio · sito (demo Noxford Agency)
   La storia a scorrimento: la pallina galleggia, cade nella sezione rossa e diventa il disco,
   gli ingredienti si posano, la pizza entra nel forno ed esce cotta.
   Se esiste una sequenza di fotogrammi (window.FVS_SEQ da seq/seq.js) la parte centrale
   la disegna la canvas; altrimenti la compongono i livelli di immagini.
   Formato di seq/seq.js (da includere prima di app.js):
   window.FVS_SEQ = { bg: "#B13527",                       // colore del fondo del video
     d: { frames: 150, path: "seq/d/f{n}.webp", w: 1600, h: 900, cx: 800, cy: 452, dia: 696, dia0: 414 },  // computer
     m: { frames: 80,  path: "seq/m/f{n}.webp", w: 800,  h: 800, cx: 400, cy: 400, dia: 348, dia0: 207 } }; // telefono
   cx/cy = centro del soggetto nel fotogramma, dia = diametro della pizza finita, dia0 = diametro della pallina iniziale. */
(function () {
  "use strict";
  var root = document.documentElement;
  var EN = root.lang === "en";
  var D = window.FVS_EN || {};
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var APP = "../forno-vesuvio/";

  /* ---------- lingua ---------- */
  if (EN) {
    $$("[data-t]").forEach(function (el) { var v = D[el.getAttribute("data-t")]; if (v != null) el.innerHTML = v; });
    $$("[data-t-alt]").forEach(function (el) { var v = D[el.getAttribute("data-t-alt")]; if (v != null) el.alt = v; });
    $$("[data-t-aria]").forEach(function (el) { var v = D[el.getAttribute("data-t-aria")]; if (v != null) el.setAttribute("aria-label", v); });
    document.title = "Forno Vesuvio · Wood-fired Neapolitan pizzeria (demo website)";
  }
  $$(".lingua a").forEach(function (a) {
    a.setAttribute("aria-current", a.getAttribute("data-l") === root.lang ? "true" : "false");
    a.addEventListener("click", function () { try { localStorage.setItem("fv_lang", a.getAttribute("data-l")); } catch (e) {} });
  });
  // i collegamenti all'app portano la lingua scelta
  $$("[data-app]").forEach(function (a) { a.href = APP + (EN ? "?lang=en" : "") + a.getAttribute("data-app"); });

  function euro(n) { return EN ? "€" + n.toFixed(2) : n.toFixed(2).replace(".", ",") + " €"; }

  /* ---------- menu (stessi dati e prezzi dell'app) ---------- */
  var MENU = [
    ["margherita", "Margherita", 6.0, "Pomodoro San Marzano, fior di latte, basilico, olio extravergine", "San Marzano tomato, fior di latte mozzarella, basil, extra virgin olive oil"],
    ["marinara", "Marinara", 5.0, "Pomodoro, aglio, origano, olio extravergine", "Tomato, garlic, oregano, extra virgin olive oil"],
    ["diavola", "Diavola", 7.5, "Pomodoro, fior di latte, salame piccante, peperoncino", "Tomato, fior di latte mozzarella, spicy salami, chili"],
    ["capricciosa", "Capricciosa", 8.5, "Pomodoro, fior di latte, prosciutto cotto, funghi, carciofini, olive nere", "Tomato, fior di latte mozzarella, cooked ham, mushrooms, baby artichokes, black olives"],
    ["napoli", "Napoli", 7.0, "Pomodoro, fior di latte, alici, capperi, origano", "Tomato, fior di latte mozzarella, anchovies, capers, oregano"],
    ["friarielli", "Salsiccia e friarielli", 9.0, "Provola affumicata, friarielli saltati, salsiccia di maiale, olio", "Smoked provola, sautéed friarielli (Neapolitan broccoli rabe), pork sausage, olive oil"],
    ["bufalina", "Bufalina", 9.0, "Pomodorini, mozzarella di bufala campana aggiunta in uscita, basilico", "Cherry tomatoes, buffalo mozzarella added after baking, basil"]
  ];
  var schede = $("#schede");
  if (schede) {
    schede.innerHTML = MENU.map(function (p) {
      return '<li class="scheda"><div class="scheda-img"><img src="img/' + p[0] + '.webp" width="800" height="800" alt="' + (EN ? "Pizza " : "Pizza ") + p[1] + '" loading="lazy" decoding="async"></div>' +
        '<div class="scheda-c"><div class="scheda-r"><h3>' + p[1] + '</h3><span class="prezzo">' + euro(p[2]) + "</span></div><p>" + (EN ? p[4] : p[3]) + "</p>" +
        '<a class="btn" href="' + APP + (EN ? "?lang=en" : "") + '#/menu">' + (EN ? "Order" : "Ordina") + ' <span class="sr">' + p[1] + "</span></a></div></li>";
    }).join("");
    var frecce = $$(".freccia");
    var aggiorna = function () {
      var max = schede.scrollWidth - schede.clientWidth - 2;
      frecce[0].disabled = schede.scrollLeft <= 2; frecce[1].disabled = schede.scrollLeft >= max;
    };
    frecce.forEach(function (b) {
      b.addEventListener("click", function () {
        var w = schede.querySelector(".scheda").offsetWidth + 18;
        schede.scrollBy({ left: w * Number(b.getAttribute("data-dir")) * (window.innerWidth > 1100 ? 2 : 1), behavior: root.classList.contains("fermo") ? "auto" : "smooth" });
      });
    });
    schede.addEventListener("scroll", aggiorna, { passive: true }); window.addEventListener("resize", aggiorna); aggiorna();
  }

  /* ---------- zone, mappa e aperto ora ---------- */
  var ZONE = [["centro", "Centro storico", "z1", 2.0], ["chiaia", "Chiaia e lungomare", "z2", 2.5], ["vomero", "Vomero e Arenella", "z3", 3.0]];
  var zl = $("#zone-lista");
  if (zl) zl.innerHTML = ZONE.map(function (z) { return '<li><b>' + (EN ? D[z[2]] : z[1]) + '</b><span class="num">' + euro(z[3]) + "</span></li>"; }).join("");
  $$(".mappa-leg button").forEach(function (b) {
    b.addEventListener("click", function () {
      var on = b.getAttribute("aria-pressed") !== "true", z = b.getAttribute("data-z");
      $$(".mappa-leg button").forEach(function (x) { x.setAttribute("aria-pressed", on && x === b ? "true" : "false"); });
      $$(".mappa .zona").forEach(function (g) { g.style.opacity = !on || g.getAttribute("data-z") === z ? "1" : ".25"; });
    });
  });
  (function aperto() {
    var el = $("#aperto"); if (!el) return;
    var ora;
    try {
      var f = new Intl.DateTimeFormat("en-GB", { timeZone: "Europe/Rome", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
      var g = {}; f.forEach(function (p) { g[p.type] = p.value; });
      ora = { giorno: g.weekday, min: Number(g.hour) * 60 + Number(g.minute) };
    } catch (e) { var d = new Date(); ora = { giorno: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][d.getDay()], min: d.getHours() * 60 + d.getMinutes() }; }
    var turni = [[720, 900], [1140, 1410]], open = ora.giorno !== "Mon" && turni.some(function (t) { return ora.min >= t[0] && ora.min < t[1]; });
    el.classList.toggle("chiuso", !open);
    el.querySelector("span").textContent = open ? (EN ? "Open now (Naples time)" : "Aperto ora (ora di Napoli)") : (EN ? "Closed now (Naples time)" : "Chiuso in questo momento (ora di Napoli)");
  })();
  $$("[data-anno]").forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- menu del telefono ---------- */
  var mBtn = $(".menu-btn"), mTel = $("#menu-tel");
  function menu(apri, fuoco) {
    if (!mBtn || !mTel) return;
    if (apri) mTel.style.top = Math.max(0, $(".testata").getBoundingClientRect().bottom) + "px";
    mTel.hidden = !apri; mBtn.setAttribute("aria-expanded", apri ? "true" : "false");
    mBtn.setAttribute("aria-label", apri ? (EN ? D["menu-chiudi"] : "Chiudi il menu delle sezioni") : (EN ? D["menu-apri"] : "Apri il menu delle sezioni"));
    if (apri) { var a = mTel.querySelector("a"); if (a) a.focus(); } else if (fuoco) mBtn.focus();
  }
  if (mBtn && mTel) {
    mBtn.addEventListener("click", function () { menu(mTel.hidden); });
    mTel.addEventListener("click", function (e) { if (e.target.closest("a")) menu(false); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !mTel.hidden) menu(false, true); });
    document.addEventListener("pointerdown", function (e) { if (!mTel.hidden && !mTel.contains(e.target) && !mBtn.contains(e.target)) menu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 860 && !mTel.hidden) menu(false); });
  }

  /* ---------- interruttore animazioni ---------- */
  var fermo = root.classList.contains("fermo");
  $$(".anim-toggle").forEach(function (b) {
    b.textContent = fermo ? (EN ? "Turn animations on" : "Riattiva le animazioni") : (EN ? "Turn animations off" : "Disattiva le animazioni");
    b.addEventListener("click", function () {
      try { localStorage.setItem("fvs_anim", fermo ? "1" : "0"); } catch (e) {}
      location.reload();
    });
  });

  /* ---------- comparse ---------- */
  var rv = $$(".rv");
  if (fermo || !("IntersectionObserver" in window)) rv.forEach(function (el) { el.classList.add("vis"); });
  else {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("vis"); io.unobserve(e.target); } }); }, { rootMargin: "0px 0px -10% 0px" });
    rv.forEach(function (el) { io.observe(el); });
  }

  if (fermo || !window.gsap || !window.ScrollTrigger) {
    if (!fermo && !window.gsap) root.classList.add("fermo"); // senza librerie: la versione ferma è completa
    return;
  }

  /* ================= LA STORIA ================= */
  gsap.registerPlugin(ScrollTrigger);
  var storia = $("#storia"), palco = $(".palco"), testata = $(".testata");
  var pal = $(".ogg-pallina"), palMoto = $(".pal-moto"), palTilt = $(".pal-tilt"), palOmbra = $(".pal-ombra");
  var disco = $(".ogg-disco"), cotta = $(".ogg-cotta"), sopra = $(".forno-sopra"), canvas = $(".seq");
  var sCrema = $(".s-crema"), sRosso = $(".s-rosso"), sForno = $(".s-forno");
  var heroTx = $(".hero-tx"), txRosso = $(".tx-rosso"), ets = $$(".et"), fornoTx = $(".forno-tx"), prontaTx = $(".pronta-tx");

  // posizioni dei pezzi sul disco (percentuali), uguali all'immagine composta per la versione ferma
  var L = {
    mozz: [[31, 33, -20, 1], [63, 30, 40, 2], [50, 51, 10, 3], [27, 61, 70, 4], [71, 59, -35, 5], [45, 76, 15, 6], [66, 79, 95, 2]],
    basil: [[42, 37, 30, 1], [57, 41, -60, 2], [37, 50, 110, 3], [61, 66, 20, 4], [48, 63, -140, 5], [30, 73, 60, 6]],
    olio: [[40, 45], [55, 57], [64, 46], [36, 64], [52, 32]]
  };
  var WH = { fiordilatte: [195, 190, 190, 206, 186, 143], basilico: [143, 156, 149, 159, 139, 133] };
  function pezzo(cls, src, x, y, r, h, w) {
    return '<span class="od-p ' + cls + '" style="left:' + x + "%;top:" + y + "%;height:" + h + "%;--r:" + r + 'deg"><img src="' + src + '" width="' + w + '" height="240" alt="" decoding="async"></span>';
  }
  disco.innerHTML = '<i class="od-ombra"></i><img class="od-impasto" src="img/impasto-1000.webp" width="1000" height="1000" alt="" decoding="async"><img class="od-sugo" src="img/sugo-rosso.webp" width="860" height="860" alt="" decoding="async">' +
    L.mozz.map(function (m) { return pezzo("od-m", "img/p/fiordilatte-" + m[3] + ".webp", m[0], m[1], m[2], 16, WH.fiordilatte[m[3] - 1]); }).join("") +
    L.basil.map(function (b) { return pezzo("od-b", "img/p/basilico-" + b[3] + ".webp", b[0], b[1], b[2], 16, WH.basilico[b[3] - 1]); }).join("") +
    L.olio.map(function (o) { return '<span class="od-p od-o" style="left:' + o[0] + "%;top:" + o[1] + '%;height:3.2%;--r:0deg"><img src="img/olio-1.webp" width="160" height="160" alt="" decoding="async"></span>'; }).join("");
  var sugo = $(".od-sugo", disco), mozz = $$(".od-m img", disco), basil = $$(".od-b img", disco), olio = $$(".od-o img", disco);

  /* ---------- geometria: tutto in pixel del palco, ricalcolata a ogni ridimensionamento ---------- */
  var G = {};
  var BOCCA = { x: 0.515, y: 0.5, rx: 0.27, ry: 0.3, px: 0.55, py: 0.68, pw: 0.25 }; // nella foto del forno (proporzioni)
  function geo() {
    var W = palco.clientWidth, H = palco.clientHeight, mob = W < 861;
    G.W = W; G.H = H; G.mob = mob;
    G.cx = W / 2; G.cy = mob ? H * 0.56 : H * 0.575;
    G.ds = mob ? Math.min(W * 0.84, H * 0.46) : Math.min(H * 0.6, W * 0.4);
    G.pd = mob ? Math.min(W * 0.64, H * 0.36) : Math.min(H * 0.6, W * 0.34);
    G.px = mob ? W / 2 : W * 0.7; G.py = mob ? H * 0.7 : H * 0.52;
    if (mob && G.py + G.pd / 2 > H - 10) G.py = H - 10 - G.pd / 2;
    // forno: la foto copre la parte alta del palco con object-position 50% 58%
    var fh = mob ? H * 0.5 : H * 0.62, s = Math.max(W / 1600, fh / 893), iw = 1600 * s, ih = 893 * s, ox = (W - iw) / 2, oy = (fh - ih) * 0.58;
    G.fh = fh;
    G.bx = ox + BOCCA.px * iw; G.by = oy + BOCCA.py * ih; G.bw = BOCCA.pw * iw;
    var ex = ox + BOCCA.x * iw, ey = oy + BOCCA.y * ih, erx = BOCCA.rx * iw, ery = BOCCA.ry * ih;
    G.maschera = "radial-gradient(" + erx.toFixed(0) + "px " + ery.toFixed(0) + "px at " + ex.toFixed(0) + "px " + ey.toFixed(0) + "px, transparent 96%, #000 100%)";
    // pizza cotta all'uscita
    G.cd = mob ? Math.min(W * 0.66, H * 0.32) : Math.min(H * 0.62, W * 0.36);
    G.ox = mob ? W / 2 : W * 0.7; G.oy = mob ? H * 0.32 : H * 0.6;
    palco.style.setProperty("--pd", G.pd + "px");
    palco.style.setProperty("--ds", G.ds + "px");
    palco.style.setProperty("--cd", G.cd + "px");
    palco.style.setProperty("--fh", fh + "px");
    palco.style.setProperty("--maschera", G.maschera);
    disco.style.left = G.cx + "px"; disco.style.top = G.cy + "px";
    // etichette con le linee che toccano il bordo della pizza
    ets.forEach(function (el, i) {
      if (mob) { el.style.left = el.style.top = el.style.right = ""; el.style.removeProperty("--linea"); return; }
      var dyk = [-0.36, -0.24, -0.02, 0.16, 0.3][i], top = G.cy + dyk * G.ds - 14, dy = top + 14 - G.cy;
      var r = G.ds / 2, edge = Math.sqrt(Math.max(r * r - dy * dy, 0)) - G.ds * 0.05, w = el.offsetWidth || 240, gap = 64;
      if (el.classList.contains("sx")) {
        var right = G.cx - r - gap; el.style.left = (right - w) + "px";
        el.style.setProperty("--linea", Math.max(G.cx - edge - right - 14, 20) + "px");
      } else {
        var left = G.cx + r + gap; el.style.left = left + "px";
        el.style.setProperty("--linea", Math.max(left - 14 - (G.cx + edge), 20) + "px");
      }
      el.style.top = top + "px";
    });
    if (G.seq) G.seq.layout();
    G.land = (G.seq ? G.seq.dia0 / 0.966 : G.ds * 0.46) / G.pd; // la pallina occupa il 96,6% della sua immagine
  }

  /* ---------- sequenza di fotogrammi (facoltativa) ---------- */
  function Sequenza(m) {
    var mob = window.innerWidth < 861, set = mob && m.m ? m.m : m.d, n = set.frames, img = new Array(n), ok = new Array(n), prove = {}, ctx = canvas.getContext("2d"), cur = -1, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var self = { dia0: 0, pronta: false, frame: 0 };
    function url(i) { var s = String(i + 1); while (s.length < 3) s = "0" + s; return set.path.replace("{n}", s); }
    function carica(i) {
      if (img[i]) return; var im = new Image(); img[i] = im; im.decoding = "async";
      im.onload = function () { ok[i] = true; if (!self.pronta && ok[0]) { self.pronta = true; canvas.classList.add("pronta"); } if (Math.abs(i - self.frame) < 3) disegna(true); };
      im.onerror = function () { if ((prove[i] = (prove[i] || 0) + 1) < 3) { img[i] = null; setTimeout(function () { carica(i); }, 900); } };
      im.src = url(i);
    }
    // prima il primo e l'ultimo, poi uno ogni 16, 8, 4, 2, 1
    var ordine = [0, n - 1]; [16, 8, 4, 2, 1].forEach(function (p) { for (var i = 0; i < n; i += p) if (ordine.indexOf(i) < 0) ordine.push(i); });
    // subito il primo e l'ultimo; il resto dopo il caricamento della pagina, così la prima schermata arriva prima
    var k = 2; carica(0); carica(n - 1);
    function giro() { var lotto = 6; while (lotto-- && k < ordine.length) carica(ordine[k++]); if (k < ordine.length) setTimeout(giro, 60); }
    if (document.readyState === "complete") setTimeout(giro, 300); else window.addEventListener("load", function () { setTimeout(giro, 300); });
    self.layout = function () {
      canvas.width = Math.round(G.W * dpr); canvas.height = Math.round(G.H * dpr);
      self.sc = G.ds / set.dia; self.dia0 = set.dia0 * self.sc;
      self.dx0 = ((set.x0 || set.cx) - set.cx) * self.sc; self.dy0 = ((set.y0 || set.cy) - set.cy) * self.sc;
      // i bordi del fotogramma sfumano nel rosso della sezione: cerchio attorno alla pizza
      var R = Math.min(set.w, set.h) * self.sc / 2 * 0.98, in0 = Math.min(Math.max((G.ds / 2 + 18) / R, 0.6), 0.9),
        mk = "radial-gradient(" + R.toFixed(0) + "px " + R.toFixed(0) + "px at " + G.cx.toFixed(0) + "px " + G.cy.toFixed(0) + "px, #000 " + (in0 * 100).toFixed(0) + "%, transparent 100%)";
      canvas.style.webkitMaskImage = mk; canvas.style.maskImage = mk;
      disegna(true);
    };
    function vicino(i) { for (var d = 0; d < n; d++) { if (ok[i - d]) return i - d; if (ok[i + d]) return i + d; } return -1; }
    function disegna(forza) {
      var i = vicino(self.frame); if (i < 0 || (i === cur && !forza)) return; cur = i;
      var s = self.sc * dpr, w = set.w * s, h = set.h * s;
      ctx.fillStyle = m.bg; ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img[i], G.cx * dpr - set.cx * s, G.cy * dpr - set.cy * s, w, h);
    }
    function mappa(p) {
      var k = m.mappa; if (!k) return p;
      for (var j = 1; j < k.length; j++) if (p <= k[j][0]) return k[j - 1][1] + (k[j][1] - k[j - 1][1]) * (p - k[j - 1][0]) / (k[j][0] - k[j - 1][0]);
      return 1;
    }
    self.vai = function (p) { self.frame = Math.max(0, Math.min(n - 1, Math.round(mappa(p) * (n - 1)))); disegna(false); };
    root.style.setProperty("--rosso-video", m.bg);
    return self;
  }
  var risparmio = navigator.connection && navigator.connection.saveData; // risparmio dati: restano i livelli di immagini, più leggeri
  if (window.FVS_SEQ && window.FVS_SEQ.d && !risparmio) { G.seq = Sequenza(window.FVS_SEQ); disco.style.display = "none"; }

  geo();

  /* ---------- la pallina viva: galleggia, ondeggia, segue il puntatore ---------- */
  gsap.set(pal, { x: function () { return G.px; }, y: function () { return G.py; } });
  var vivo = gsap.timeline({ repeat: -1, yoyo: true, defaults: { ease: "sine.inOut", duration: 2.8 } })
    .to(palMoto, { y: -16, rotation: 4 }, 0)
    .to(palOmbra, { scaleX: 0.86, opacity: 0.7 }, 0);
  var tiltX = gsap.quickTo(palTilt, "rotationX", { duration: 0.8, ease: "power3" }), tiltY = gsap.quickTo(palTilt, "rotationY", { duration: 0.8, ease: "power3" });
  gsap.set(palTilt, { transformPerspective: 900 });
  var luce = $(".pal-luce");
  if (window.matchMedia("(pointer: fine)").matches) {
    storia.addEventListener("pointermove", function (e) {
      if (!vivo.isActive()) return;
      var r = palco.getBoundingClientRect(), mx = (e.clientX - r.left) / r.width - 0.5, my = (e.clientY - r.top) / r.height - 0.5;
      tiltY(mx * 26); tiltX(-my * 20);
      luce.style.setProperty("--lx", (35 - mx * 30) + "%"); luce.style.setProperty("--ly", (30 - my * 30) + "%");
    }, { passive: true });
  } else {
    // sul telefono la pallina gira piano da sola
    gsap.to(palTilt, { rotationY: 14, rotationX: -8, duration: 3.4, yoyo: true, repeat: -1, ease: "sine.inOut" });
  }

  /* ---------- la linea del tempo legata allo scorrimento (0 → 1) ---------- */
  gsap.set(heroTx, { y: 0, yPercent: G.mob ? 0 : -50 });
  var tl = gsap.timeline({ defaults: { ease: "none" }, paused: true });
  var H = function () { return G.H; };

  // 1. apertura → sezione rossa: la pallina cade e si schiaccia
  tl.to(heroTx, { y: -70, opacity: 0, duration: 0.07, ease: "power1.in" }, 0.07)
    .fromTo(sRosso, { y: 0, yPercent: 100 }, { yPercent: 0, duration: 0.12 }, 0.06)
    .fromTo(txRosso, { y: H }, { y: 0, duration: 0.12 }, 0.06)
    .fromTo(txRosso, { opacity: 0 }, { opacity: 1, duration: 0.035 }, 0.165)
    .to(palTilt, { rotationX: 0, rotationY: 0, duration: 0.05 }, 0.07)
    .to(pal, { x: function () { return G.cx + (G.seq ? G.seq.dx0 : 0); }, y: function () { return G.cy + (G.seq ? G.seq.dy0 : 0); }, scale: function () { return G.land; }, duration: 0.12, ease: "power2.in" }, 0.075)
    .to(palOmbra, { opacity: 0, duration: 0.05 }, 0.08)
    .to(palMoto, { y: 0, rotation: 0, duration: 0.04 }, 0.07)
    .to(palMoto, { scaleY: G.seq ? 1.14 : 0.62, scaleX: G.seq ? 1 : 1.22, duration: G.seq ? 0.03 : 0.02, ease: "power2.out" }, G.seq ? 0.17 : 0.195)
    .to(pal, { opacity: 0, duration: G.seq ? 0.018 : 0.025 }, G.seq ? 0.197 : 0.205);

  if (!G.seq) {
    // 2. il disco: la pallina si allarga in impasto
    tl.fromTo(disco, { opacity: 0, scale: 0.46 }, { opacity: 1, scale: 1, duration: 0.04, ease: "power2.out" }, 0.2)
      // 3. il sugo a spirale dal centro
      .fromTo(sugo, { clipPath: "circle(0% at 50% 50%)", rotation: -140 }, { clipPath: "circle(71% at 50% 50%)", rotation: 0, duration: 0.09, ease: "power1.inOut" }, 0.25)
      // 4. il fior di latte
      .fromTo(mozz, { y: function () { return -G.ds * 0.35; }, scale: 1.6, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.035, stagger: 0.011, ease: "power2.in" }, 0.35)
      // 5. il basilico
      .fromTo(basil, { y: function () { return -G.ds * 0.5; }, rotation: 110, scale: 1.3, opacity: 0 }, { y: 0, rotation: 0, scale: 1, opacity: 1, duration: 0.04, stagger: 0.01, ease: "power1.out" }, 0.45)
      // 6. l'olio
      .fromTo(olio, { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.02, stagger: 0.008, ease: "back.out(2)" }, 0.54);
  } else {
    var sq = { p: 0 };
    tl.to(canvas, { opacity: 1, duration: 0.02 }, 0.193)
      .fromTo(sq, { p: 0 }, { p: 1, duration: 0.4, onUpdate: function () { G.seq.vai(sq.p); } }, 0.2)
      .fromTo(canvas, { clipPath: "circle(150% at 50% 50%)" }, { clipPath: function () { return "circle(" + (G.ds / 2) + "px at " + G.cx + "px " + G.cy + "px)"; }, duration: 0.04 }, 0.62);
  }

  // etichette: sul computer restano tutte, sul telefono una alla volta
  var tempi = G.seq && window.FVS_SEQ.etichette ? window.FVS_SEQ.etichette : [0.22, 0.27, 0.36, 0.46, 0.55];
  ets.forEach(function (el, i) {
    var dx = el.classList.contains("sx") ? 30 : -30;
    tl.fromTo(el, { opacity: 0, x: function () { return G.mob ? 0 : dx; }, y: function () { return G.mob ? 16 : 0; } }, { opacity: 1, x: 0, y: 0, duration: 0.03, ease: "power2.out" }, tempi[i]);
    var fine = i < 4 ? tempi[i + 1] - 0.025 : 0.615;
    tl.to(el, { opacity: function () { return G.mob || i === 4 ? 0 : 1; }, duration: 0.02 }, G.mob ? fine : 0.615);
  });
  tl.to(ets, { opacity: 0, duration: 0.025 }, 0.62)
    .to(txRosso, { y: -40, opacity: 0, duration: 0.04, ease: "power1.in" }, 0.625);

  // 7. il forno: la sezione scura sale, la pizza entra nella bocca
  var pizza = G.seq ? canvas : disco;
  tl.fromTo(sForno, { y: 0, yPercent: 100 }, { yPercent: 0, duration: 0.08 }, 0.645)
    .fromTo(sopra, { y: H }, { y: 0, duration: 0.08 }, 0.645)
    .fromTo(fornoTx, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.035, ease: "power2.out" }, 0.755)
    .to(pizza, {
      x: function () { return G.bx - G.cx; }, y: function () { return G.by - G.cy; },
      scaleX: function () { return G.bw / G.ds; }, scaleY: function () { return G.bw / G.ds * 0.42; },
      transformOrigin: function () { return G.seq ? G.cx + "px " + G.cy + "px" : "50% 50%"; },
      duration: 0.08, ease: "power2.inOut"
    }, 0.705)
    .to(sopra, { opacity: 1, duration: 0.03 }, 0.735)
    .to(pizza, { opacity: 0, duration: 0.025 }, 0.77)
    // 8. esce cotta
    .fromTo(cotta, {
      x: function () { return G.bx; }, y: function () { return G.by; }, scaleX: function () { return G.bw / G.cd; }, scaleY: function () { return G.bw / G.cd * 0.42; }, rotation: -40, opacity: 0
    }, {
      x: function () { return G.ox; }, y: function () { return G.oy; }, scaleX: 1, scaleY: 1, rotation: 0, opacity: 1, duration: 0.075, ease: "power2.out"
    }, 0.835)
    .to(sopra, { opacity: 0, duration: 0.03 }, 0.845)
    .to(fornoTx, { opacity: 0, y: -24, duration: 0.025 }, 0.83)
    .fromTo(prontaTx, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.035, ease: "power2.out" }, 0.895)
    .to({}, { duration: 0.08 }, 0.92);

  // i bottoni della sezione "pronta" si cliccano solo quando si vedono
  prontaTx.style.pointerEvents = "none";

  /* ---------- scorrimento morbido sul computer (Lenis), nativo sul telefono ---------- */
  var lenis = null;
  if (window.Lenis && window.matchMedia("(pointer: fine)").matches) {
    lenis = new Lenis({ lerp: 0.12, wheelMultiplier: 1, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    gsap.ticker.add(function (t) { lenis.raf(t * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  var st = ScrollTrigger.create({
    trigger: storia,
    start: function () { return "top " + testata.offsetHeight; },
    end: function () { return "+=" + (storia.offsetHeight - palco.offsetHeight); },
    scrub: lenis ? true : 0.35,
    animation: tl,
    invalidateOnRefresh: true,
    onUpdate: function (self) {
      var p = self.progress;
      if (p > 0.07 && vivo.isActive()) vivo.pause();
      else if (p <= 0.07 && !vivo.isActive()) vivo.play();
      prontaTx.style.pointerEvents = p > 0.9 ? "auto" : "none";
    }
  });
  ScrollTrigger.addEventListener("refreshInit", geo);
  // dopo ogni ricalcolo: tutti i passaggi tornano allo stato giusto, anche quelli non ancora raggiunti
  ScrollTrigger.addEventListener("refresh", function () { var p = tl.progress(); tl.progress(1, true).progress(p, true); });
  // passando da computer a telefono (o viceversa) la scena cambia impaginazione: si ricarica
  var eraMob = G.mob;
  window.addEventListener("resize", function () { if ((palco.clientWidth < 861) !== eraMob) location.reload(); });

  // ancore dentro la storia: portano al momento giusto
  var PUNTI = { ingredienti: 0.3, forno: 0.8, storia: 0 };
  function vaiA(y) { if (lenis) lenis.scrollTo(y, { duration: 1.4 }); else window.scrollTo({ top: y, behavior: "smooth" }); }
  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href").slice(1), p = a.getAttribute("data-p") || (id === "storia" ? "storia" : null), y;
      if (p && PUNTI[p] != null) y = st.start + (st.end - st.start) * PUNTI[p];
      else { var t = document.getElementById(id); if (!t) return; y = t.getBoundingClientRect().top + window.scrollY - testata.offsetHeight + 1; }
      e.preventDefault(); vaiA(y);
      if (history.replaceState) history.replaceState(null, "", "#" + id);
    });
  });
  // pausa quando la scheda è nascosta
  document.addEventListener("visibilitychange", function () { if (document.hidden) vivo.pause(); else if (st.progress <= 0.07) vivo.play(); });
  window.addEventListener("load", function () { ScrollTrigger.refresh(); });
})();
