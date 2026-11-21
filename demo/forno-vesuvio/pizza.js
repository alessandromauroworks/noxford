/* Forno Vesuvio - la pizza fatta con foto vere.
   Impasto, basi e ogni pezzo di ingrediente sono fotografie scontornate (img/pizza/).
   La pizza vive in uno spazio 3D: il disco, il sugo, i formaggi, gli ingredienti e quelli "in uscita"
   stanno a quote diverse, quindi quando si inclina col dito o col mouse si muovono con la loro parallasse.
   Gli ingredienti arrivano dall'alto verso lo spettatore, il sugo si stende a spirale, la pala porta la pizza
   nel forno e la riporta fuori cotta, con un filo di vapore. Metà e metà, quantità e ingredienti in uscita.
   Con "riduci movimento" del sistema o con l'interruttore Animazioni tutto arriva subito allo stato finale. */
(function () {
  "use strict";
  var DIR = "img/pizza/";

  // pezzi fotografati per ingrediente e grandezza (frazione del diametro)
  var FOTO = {
    fiordilatte: [6, .158], senzalattosio: [6, .158], bufala: [5, .172], provola: [6, .108], ricotta: [6, .1],
    salsiccia: [7, .07], salame: [5, .118], prosciutto: [4, .16], nduja: [6, .078],
    funghi: [6, .108], peperoni: [6, .12], cipolla: [5, .112], carciofi: [5, .108],
    friarielli: [5, .125], pomodorini: [6, .088], olive: [7, .056], acciughe: [4, .14],
    basilico: [6, .092], rucola: [7, .118],
    speck: [4, .15], crudo: [4, .165], mortadella: [4, .17], wurstel: [7, .07], porchetta: [4, .13],
    gorgonzola: [6, .08], scamorza: [6, .08], parmigiano: [6, .1], pecorino: [6, .085], burrata: [3, .27], stracciatella: [5, .13],
    zucchine: [6, .1], melanzane: [5, .12], patate: [6, .1], tonno: [6, .085], capperi: [9, .036],
    peperoncino: [8, .045], pesto: [5, .07], pistacchio: [5, .085], patatine: [7, .12]
  };
  var FORMAGGIO_N = { fiordilatte: 11, bufala: 8, provola: 12, senzalattosio: 11 };
  var FOGLIE = { basilico: 1, rucola: 1 };
  var BASE = { rossa: "sugo-rosso.webp", giallo: "sugo-giallo.webp", pistacchio: "crema-pistacchio.webp", zucca: "crema-zucca.webp" };

  function fermo() {
    var r = document.documentElement;
    if (r.classList.contains("no-anim")) return true;
    try { if (localStorage.getItem("nox-anim") === "off") return true; } catch (e) {}
    return !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  }
  function vibra(p) { try { if (navigator.vibrate && !fermo()) navigator.vibrate(p); } catch (e) {} }
  function ing(id) { return FV.trova(FV.COMPONI.ingredienti, id); }
  function inUscita(id) { var x = ing(id); return !!(x && x.uscita); }

  // ---------- casualità ripetibile ----------
  function seme(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(s) { var a = seme(String(s)); return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* Posizioni ben distribuite: per ogni pezzo provo molti punti e tengo quello più lontano dagli altri.
     Cerchio di raggio 1 = tutto il disco. lato: 0 tutta la pizza, -1 metà sinistra, 1 metà destra. */
  function sparsi(id, n, gia, R, gruppo, lato) {
    var dim = FOTO[id][1], out = [], maxR = .66 - dim * .55;
    for (var i = 0; i < n; i++) {
      var best = null, bestS = -1e9;
      for (var k = 0; k < 30; k++) {
        var rr = Math.sqrt(R()) * maxR, a = R() * Math.PI * 2, x = Math.cos(a) * rr, y = Math.sin(a) * rr, s = 1e9;
        if (lato && x * lato < dim * .38 + .03) { x = -x; if (x * lato < dim * .38 + .03) x = lato * (dim * .38 + .03 + R() * .2); }
        if (id === "burrata") { x = lato ? lato * .3 : (R() - .5) * .06; y = (R() - .5) * .06; }
        var tutti = gia.concat(out);
        for (var j = 0; j < tutti.length; j++) {
          var q = tutti[j], peso = q.id === id ? 1.05 : q.g === gruppo ? (gruppo === "f" ? 0 : .72) : gruppo === "f" ? .12 : q.g === "c" ? .25 : .1;
          if (!peso) continue;
          var d = Math.sqrt((q.x - x) * (q.x - x) + (q.y - y) * (q.y - y)) - (q.d + dim) * .5 * peso;
          if (d < s) s = d;
        }
        s += (R() - .5) * .012 - rr * .015;
        if (s > bestS) { bestS = s; best = { x: x, y: y }; }
      }
      out.push({ id: id, g: gruppo, x: best.x, y: best.y, d: dim, rot: Math.round(R() * 360), sc: .86 + R() * .3, fl: R() < .5, f: id === "burrata" ? 3 : 1 + Math.floor(R() * FOTO[id][0]), lato: lato || 0 });
    }
    return out;
  }
  function gruppoDi(id) { return FORMAGGIO_N[id] ? "c" : FOGLIE[id] ? "f" : inUscita(id) ? "u" : "t"; }
  function strato(id) { return FORMAGGIO_N[id] ? "c" : FOGLIE[id] ? "f" : inUscita(id) ? "u" : "t"; }
  function quanti(id, s, lato) {
    if (FORMAGGIO_N[id]) return FORMAGGIO_N[id];
    var x = ing(id), n = x ? x.n : 8;
    var qq = FV.trova(FV.COMPONI.quantita, (s.q || {})[id] || "normale");
    n = id === "burrata" ? (qq && qq.id === "doppio" && !lato ? 2 : 1) : Math.max(1, Math.round(n * (qq ? qq.pezzi : 1) * (lato ? .55 : 1)));
    return n;
  }
  function ordine() { return FV.COMPONI.ingredienti.map(function (i) { return i.id; }); }
  function ordinati(top) { return ordine().filter(function (id) { return top.indexOf(id) >= 0; }); }
  // le metà: [{lato, lista}]
  function meta(s) { return s.meta ? [{ lato: -1, lista: s.top }, { lato: 1, lista: s.top2 }] : [{ lato: 0, lista: s.top }]; }

  function pezzoHtml(p, cls, ombra) {
    var giro = "rotate:" + p.rot + "deg;scale:" + (p.fl ? -p.sc : p.sc).toFixed(3) + " " + p.sc.toFixed(3);
    var src = DIR + p.id + "-" + p.f + ".webp", fuso = FORMAGGIO_N[p.id] ? '<img class="pzp-f" src="' + DIR + p.id + "-" + p.f + '-fuso.webp" alt="" decoding="async">' : "";
    var pos = "left:" + (50 + p.x * 50).toFixed(2) + "%;top:" + (50 + p.y * 50).toFixed(2) + "%;width:" + (p.d * 100).toFixed(2) + "%";
    if (ombra) return '<span class="pzp pzp-o" style="' + pos + '"><span class="pzp-c" style="' + giro + '"><img src="' + src + '" alt="" decoding="async"></span></span>';
    return '<div class="pzp ' + (cls || "") + '" style="' + pos + '"><span class="pzp-c" style="' + giro + '"><img class="pzp-i" src="' + src + '" alt="" decoding="async">' + fuso + "</span></div>";
  }
  // tocchi disegnati: origano sparso, filo d'olio a crudo
  function extraHtml(id, lato, cls) {
    var clip = lato < 0 ? "clip-path:inset(0 50% 0 0)" : lato > 0 ? "clip-path:inset(0 0 0 50%)" : "";
    if (id === "origano") return '<img class="pzx pzx-origano ' + (cls || "") + '" data-ing="origano" data-lato="' + lato + '" src="' + DIR + 'origano.webp" alt="" style="' + clip + '">';
    if (id === "olio") {
      var R = rng("olio" + lato), d = "";
      for (var k = 0; k < 4; k++) {
        var y0 = 26 + k * 15 + R() * 4, x0 = 22 + R() * 6, x1 = 78 - R() * 6;
        d += "M" + x0.toFixed(1) + " " + y0.toFixed(1) + " C" + (x0 + 15).toFixed(1) + " " + (y0 - 9 + R() * 6).toFixed(1) + " " + (x1 - 15).toFixed(1) + " " + (y0 + 9 - R() * 6).toFixed(1) + " " + x1.toFixed(1) + " " + (y0 + (R() - .5) * 6).toFixed(1) + " ";
      }
      return '<svg class="pzx pzx-olio ' + (cls || "") + '" data-ing="olio" data-lato="' + lato + '" viewBox="0 0 100 100" style="' + clip + '" aria-hidden="true"><path d="' + d + '" fill="none" stroke="rgba(214,170,46,.55)" stroke-width="1.5" stroke-linecap="round"/><path d="' + d + '" fill="none" stroke="rgba(255,246,200,.75)" stroke-width=".45" stroke-linecap="round" transform="translate(-.35 -.4)"/></svg>';
    }
    return "";
  }

  // ---------- pizze ferme (menu, carrello, pannello del titolare): sempre cotte ----------
  var CSS_FERMA = ".pzs{position:relative;display:block;width:100%;height:100%;aspect-ratio:1}" +
    ".pzs img,.pzs svg{position:absolute;display:block;max-width:none}" +
    ".pzs .pzs-d{inset:0;width:100%;height:100%}" +
    ".pzs-in{position:absolute;inset:0;transform:scale(var(--m,1))}" +
    ".pzs .pzs-s{position:absolute;inset:0;transform:scale(.86)}" +
    ".pzs .pzs-sugo{left:2.5%;top:2.5%;width:95%;height:95%}" +
    ".pzs .pzs-olio{position:absolute;inset:16%;border-radius:50%;background:radial-gradient(circle at 42% 38%,rgba(255,232,150,.5),rgba(226,178,72,.28) 60%,transparent 72%)}" +
    ".pzs .pzp{position:absolute;aspect-ratio:1;translate:-50% -50%}.pzs .pzp-c{position:absolute;inset:0}" +
    ".pzs .pzp img{inset:0;width:100%;height:100%;object-fit:contain}.pzs .pzp-i{opacity:1}.pzs .pzp .pzp-f{opacity:0;inset:-18%;width:136%;height:136%}.pzs .c .pzp-i{opacity:0}.pzs .c .pzp-f{opacity:1}.pzs .c .pzp-c{transform:scale(1.04)}" +
    ".pzs .pzx{inset:0;width:100%;height:100%}" +
    ".pzs .pzs-linea{position:absolute;left:50%;top:9%;bottom:9%;width:1px;margin-left:-.5px;background:linear-gradient(rgba(255,248,236,0),rgba(255,248,236,.55) 15%,rgba(255,248,236,.55) 85%,rgba(255,248,236,0))}" +
    ".pzs[data-impasto=integrale] .pzs-d{filter:sepia(.3) saturate(1.2) hue-rotate(-8deg) brightness(.88)}" +
    ".pzs[data-impasto=multicereali] .pzs-d{filter:sepia(.4) saturate(1.1) brightness(.82) contrast(1.05)}" +
    ".pzs[data-impasto=canapa] .pzs-d{filter:sepia(.5) saturate(1.25) hue-rotate(-10deg) brightness(.78) contrast(1.04)}" +
    ".pzs[data-impasto=senzaglutine] .pzs-d{filter:sepia(.2) saturate(1.15) brightness(1.03)}" +
    ".pzs[data-cottura=bencotta] .pzs-d{filter:brightness(.88) contrast(1.08) saturate(1.1)}" +
    ".pzs .pzs-l{position:absolute;inset:1%;border-radius:50%;background:linear-gradient(110deg,rgba(255,250,235,.16),transparent 45%,rgba(40,18,6,.18));pointer-events:none}";
  function assicuraCss() {
    if (document.getElementById("fvPzCss")) return;
    var s = document.createElement("style"); s.id = "fvPzCss"; s.textContent = CSS_FERMA; document.head.appendChild(s);
  }

  function disposizione(s, conUscita) {
    var pezzi = [];
    if (s.formaggio && FORMAGGIO_N[s.formaggio]) pezzi = pezzi.concat(sparsi(s.formaggio, FORMAGGIO_N[s.formaggio], [], rng("c-" + s.formaggio), "c", 0));
    meta(s).forEach(function (m) {
      ordinati(m.lista).forEach(function (id) {
        if (!FOTO[id] || (!conUscita && inUscita(id))) return;
        pezzi = pezzi.concat(sparsi(id, quanti(id, s, m.lato), pezzi, rng("t-" + id + m.lato), gruppoDi(id), m.lato));
      });
    });
    return pezzi;
  }

  function statica(s, etichetta) {
    assicuraCss();
    s = FV.normalizza(s);
    var m = (FV.trova(FV.COMPONI.misure, s.misura) || { scala: 1 }).scala;
    var pz = disposizione(s, true);
    var sotto = pz.filter(function (p) { return p.g !== "u"; }), sopra = pz.filter(function (p) { return p.g === "u"; });
    var extra = "";
    meta(s).forEach(function (mm) { ["origano", "olio"].forEach(function (id) { if (mm.lista.indexOf(id) >= 0) extra += extraHtml(id, mm.lato); }); });
    var base = BASE[s.salsa] ? '<img class="pzs-sugo" src="' + DIR + BASE[s.salsa] + '" alt="" decoding="async">' : '<i class="pzs-olio"></i>';
    return '<span class="pzs" role="img" aria-label="' + (etichetta || "Pizza") + '" data-impasto="' + s.impasto + '" data-cottura="' + s.cottura + '">' +
      '<span class="pzs-in" style="--m:' + m + '"><img class="pzs-d" src="' + DIR + (s.bordo === "ripieno" ? "ripieno" : "cotto") + '-480.webp" alt="" decoding="async"><span class="pzs-s">' + base +
      sotto.map(function (p) { return pezzoHtml(p, p.g === "c" ? "c" : ""); }).join("") + extra + sopra.map(function (p) { return pezzoHtml(p); }).join("") +
      (s.meta ? '<i class="pzs-linea"></i>' : "") + '</span><i class="pzs-l"></i></span></span>';
  }

  function icona(id) {
    if (id === "origano" || id === "olio") return '<span class="ico-f" aria-hidden="true"><img src="' + DIR + id + '-1.webp" alt="" loading="lazy" decoding="async" width="64" height="64"></span>';
    if (!FOTO[id]) return '<span class="ico-f" aria-hidden="true"></span>';
    return '<span class="ico-f" aria-hidden="true"><img src="' + DIR + id + "-" + (id === "burrata" ? 1 : 1) + '.webp" alt="" loading="lazy" decoding="async" width="64" height="64"></span>';
  }

  // ---------- pizza viva (Componi) ----------
  function precarica(src) { var i = new Image(); i.decoding = "async"; i.src = src; return i; }

  function crea(box, opz) {
    box.innerHTML = '<div class="pzv-viaggio"><div class="pzv-pala" aria-hidden="true"><img src="' + DIR + 'pala.webp" alt=""></div>' +
      '<div class="pzv" data-impasto="classico" data-cottura="classica">' +
      '<i class="pzv-ombra" aria-hidden="true"></i>' +
      '<div class="pzv-giro">' +
      '<div class="pzv-disco"><img class="pzv-crudo" src="' + DIR + 'impasto-480.webp" alt="" decoding="async"><img class="pzv-cotto" alt="" decoding="async"><img class="pzv-crusca" alt="" decoding="async"></div>' +
      '<div class="pzv-sopra"><i class="pzv-olio"></i><div class="pzv-l pzv-sughi"></div>' +
      '<div class="pzv-l pzv-co"></div><div class="pzv-l pzv-c"></div><div class="pzv-l pzv-x"></div><div class="pzv-l pzv-to"></div><div class="pzv-l pzv-t"></div>' +
      '<div class="pzv-l pzv-uo"></div><div class="pzv-l pzv-u"></div><div class="pzv-l pzv-ux"></div><i class="pzv-linea"></i></div>' +
      '<i class="pzv-tosta" aria-hidden="true"></i>' +
      '<svg class="pzv-tagli" viewBox="0 0 100 100" aria-hidden="true">' + [0, 45, 90, 135].map(function (g, i) {
        return '<line x1="50" y1="9" x2="50" y2="91" transform="rotate(' + g + ' 50 50)" style="--i:' + i + '"/>';
      }).join("") + "</svg></div>" +
      '<i class="pzv-luce" aria-hidden="true"></i><i class="pzv-forno" aria-hidden="true"></i></div>' +
      '<div class="pzv-vapore" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>';
    var viaggio = box.firstChild, pz = box.querySelector(".pzv"), q = function (c) { return box.querySelector(c); };
    var L = { sughi: q(".pzv-sughi"), co: q(".pzv-co"), c: q(".pzv-c"), x: q(".pzv-x"), to: q(".pzv-to"), t: q(".pzv-t"), uo: q(".pzv-uo"), u: q(".pzv-u"), ux: q(".pzv-ux") };
    var prima = { salsa: null, formaggio: null, gruppi: {} }, posati = [], cotta = false, inCorso = false, timers = [], statoOra = null;

    var crudo = q(".pzv-crudo"), grande = precarica(DIR + "impasto-1000.webp");
    grande.onload = function () { crudo.src = grande.src; };
    var avvia = window.requestIdleCallback || function (f) { return setTimeout(f, 900); };
    avvia(function () { q(".pzv-cotto").src = DIR + "cotto-1000.webp"; precarica(DIR + "ripieno-1000.webp"); });

    function anim(el, frames, opt) { if (!el || !el.animate || fermo()) return null; return el.animate(frames, opt); }
    function dopo(ms, f) { var t = setTimeout(f, ms); timers.push(t); return t; }

    // il sugo (o la crema) si stende a spirale col dorso del mestolo, dal centro verso il bordo
    function stendi(src, rit, animo) {
      var img = document.createElement("img");
      img.className = "pzv-sugo"; img.alt = ""; img.decoding = "async";
      var vecchi = Array.prototype.slice.call(L.sughi.children);
      function togliVecchi() { vecchi.forEach(function (v) { if (v.parentNode) v.parentNode.removeChild(v); }); }
      if (!animo || fermo() || !window.HTMLCanvasElement) { img.src = src; L.sughi.appendChild(img); togliVecchi(); return 0; }
      var tela = document.createElement("canvas"); tela.className = "pzv-sugo pzv-tela";
      L.sughi.appendChild(tela);
      var fonte = new Image(); fonte.decoding = "async"; fonte.src = src;
      var dur = 1150;
      function parti() {
        var lato = Math.min(900, Math.round(tela.getBoundingClientRect().width * Math.min(2, window.devicePixelRatio || 1))) || 500;
        tela.width = tela.height = lato;
        var g = tela.getContext("2d"), c = lato / 2, Rm = lato * .45, giri = 3.4, larg = Rm / giri * 1.5, t0 = performance.now() + (rit || 0);
        function frame(t) {
          var k = Math.max(0, Math.min(1, (t - t0) / dur)), e = 1 - Math.pow(1 - k, 2.2), th = e * giri * Math.PI * 2;
          g.globalCompositeOperation = "source-over"; g.clearRect(0, 0, lato, lato);
          if (k > 0) {
            g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = larg; g.strokeStyle = "#000"; g.fillStyle = "#000";
            g.beginPath(); g.moveTo(c, c);
            for (var a = 0; a <= th; a += .12) { var r = Rm * a / (giri * Math.PI * 2); g.lineTo(c + Math.cos(a) * r, c + Math.sin(a) * r); }
            g.stroke();
            if (k > .82) { g.beginPath(); g.arc(c, c, Rm * 1.2 * (k - .82) / .18 + 1, 0, 7); g.fill(); }
            g.globalCompositeOperation = "source-in"; g.drawImage(fonte, 0, 0, lato, lato);
            if (k < .97) {
              var rt = Rm * th / (giri * Math.PI * 2), px = c + Math.cos(th) * rt, py = c + Math.sin(th) * rt, gr = g.createRadialGradient(px - larg * .18, py - larg * .2, 0, px, py, larg * .62);
              gr.addColorStop(0, "rgba(255,236,220,.34)"); gr.addColorStop(.55, "rgba(255,200,180,.1)"); gr.addColorStop(1, "rgba(255,255,255,0)");
              g.globalCompositeOperation = "source-atop"; g.fillStyle = gr; g.beginPath(); g.arc(px, py, larg * .62, 0, 7); g.fill();
            }
          }
          if (k < 1) requestAnimationFrame(frame);
          else { img.src = src; L.sughi.insertBefore(img, tela); setTimeout(function () { if (tela.parentNode) tela.parentNode.removeChild(tela); }, 60); togliVecchi(); }
        }
        requestAnimationFrame(frame);
      }
      if (fonte.complete) parti(); else { fonte.onload = parti; fonte.onerror = function () { img.src = src; L.sughi.appendChild(img); togliVecchi(); }; }
      return dur * .72;
    }

    // caduta in prospettiva: il pezzo parte vicino allo spettatore (grande, spostato verso l'esterno) e si posa
    function posa(el, om, rit, p) {
      var fuori = 28 + Math.random() * 10, dx = (p.x * fuori).toFixed(1), dy = (p.y * fuori - 8).toFixed(1);
      var a = anim(el.querySelector(".pzp-c"), [
        { transform: "translate(" + dx + "%," + dy + "%) scale(2.1)", opacity: 0 },
        { opacity: 1, offset: .28 },
        { transform: "translate(0,1%) scale(.94)", offset: .76 },
        { transform: "translate(0,-.5%) scale(1.025)", offset: .89 },
        { transform: "none", opacity: 1 }
      ], { duration: 600, delay: rit, easing: "cubic-bezier(.5,.02,.55,.95)", fill: "backwards" });
      if (a && om) anim(om.querySelector(".pzp-c"), [
        { transform: "translate(" + (dx * .2).toFixed(1) + "%," + (dy * .2 + 10).toFixed(1) + "%) scale(1.7)", opacity: 0 },
        { opacity: .35, offset: .45 },
        { transform: "translate(0,1%) scale(1.04)", opacity: 1, offset: .76 },
        { transform: "none", opacity: 1 }
      ], { duration: 600, delay: rit, easing: "cubic-bezier(.5,.02,.55,.95)", fill: "backwards" });
    }
    function solleva(el, i) {
      var a = anim(el.querySelector(".pzp-c") || el, [{ transform: "none", opacity: 1 }, { transform: "translate(-2%,-10%) scale(1.35)", opacity: 0 }], { duration: 320, delay: i, easing: "cubic-bezier(.4,0,.8,.4)", fill: "forwards" });
      var via = function () { if (el.parentNode) el.parentNode.removeChild(el); };
      if (a) a.onfinish = via; else via();
    }

    function chiave(id, lato) { return id + "@" + lato; }
    function metti(id, lato, rit, animo, s) {
      var k = chiave(id, lato);
      if (id === "origano" || id === "olio") {
        var dest = inUscita(id) ? L.ux : L.x, tmp = document.createElement("div");
        tmp.innerHTML = extraHtml(id, lato); var el = tmp.firstChild; el.setAttribute("data-k", k); dest.appendChild(el);
        if (animo) anim(el, [{ opacity: 0, transform: "scale(1.08)" }, { opacity: 1, transform: "none" }], { duration: 700, delay: rit, easing: "ease-out", fill: "backwards" });
        return 200;
      }
      if (!FOTO[id]) return 0;
      var g = gruppoDi(id), nuovi = sparsi(id, quanti(id, s, lato), posati, rng((g === "c" ? "c-" : "t-") + id + lato), g, lato);
      posati = posati.concat(nuovi);
      var lay = g === "c" ? L.c : g === "u" || g === "f" ? L.u : L.t, layO = g === "c" ? L.co : g === "u" || g === "f" ? L.uo : L.to;
      var gr = document.createElement("div"); gr.className = "pzv-g"; gr.setAttribute("data-k", k);
      var go = document.createElement("div"); go.className = "pzv-g"; go.setAttribute("data-k", k);
      gr.innerHTML = nuovi.map(function (p) { return pezzoHtml(p); }).join("");
      go.innerHTML = nuovi.map(function (p) { return pezzoHtml(p, "", true); }).join("");
      var ord = ordine(), prima0 = null;
      Array.prototype.slice.call(lay.children).some(function (n) { if (ord.indexOf(n.getAttribute("data-k").split("@")[0]) > ord.indexOf(id)) { prima0 = n; return true; } return false; });
      lay.insertBefore(gr, prima0); layO.appendChild(go);
      if (animo) {
        var passo = Math.min(42, 520 / nuovi.length);
        Array.prototype.slice.call(gr.children).forEach(function (el, i) { posa(el, go.children[i], rit + Math.round(i * passo + Math.random() * 30), nuovi[i]); });
      }
      return nuovi.length * Math.min(42, 520 / nuovi.length);
    }
    function leva(k, animo) {
      var id = k.split("@")[0], lato = +k.split("@")[1];
      posati = posati.filter(function (p) { return !(p.id === id && p.lato === lato); });
      Array.prototype.slice.call(pz.querySelectorAll('[data-k="' + k + '"]:not(.va)')).forEach(function (gr) {
        gr.classList.add("va");
        if (!animo || fermo()) { gr.parentNode.removeChild(gr); return; }
        if (gr.classList.contains("pzx")) { var a = anim(gr, [{ opacity: 1 }, { opacity: 0 }], { duration: 300, fill: "forwards" }); if (a) a.onfinish = function () { if (gr.parentNode) gr.parentNode.removeChild(gr); }; return; }
        var figli = Array.prototype.slice.call(gr.children);
        figli.forEach(function (el, i) { solleva(el, Math.round(i * 16)); });
        setTimeout(function () { if (gr.parentNode) gr.parentNode.removeChild(gr); }, 360 + figli.length * 16);
      });
    }

    // quello che deve stare sulla pizza adesso (gli ingredienti in uscita solo se è cotta)
    function voluti(s, ancheUscita) {
      var o = {};
      meta(s).forEach(function (m) {
        ordinati(m.lista).forEach(function (id) {
          if (inUscita(id) && !ancheUscita) return;
          var q = (s.q || {})[id] || "normale";
          o[chiave(id, m.lato)] = q;
        });
      });
      return o;
    }

    function scuoci(animo) {
      if (!cotta) return 0;
      cotta = false; timers.forEach(clearTimeout); timers = []; inCorso = false;
      pz.classList.remove("cotta"); viaggio.classList.remove("in-forno");
      // via quello messo a crudo dopo il forno
      Object.keys(prima.gruppi).forEach(function (k) { if (inUscita(k.split("@")[0])) { leva(k, animo); delete prima.gruppi[k]; } });
      if (!animo || fermo()) { pz.classList.add("subito"); void pz.offsetWidth; pz.classList.remove("subito"); return 0; }
      return 380;
    }

    function allinea(s, animo, rit, conUscita) {
      var vuoi = voluti(s, conUscita), ora = prima.gruppi;
      // via i gruppi tolti o con quantità cambiata
      Object.keys(ora).forEach(function (k) { if (vuoi[k] !== ora[k]) { leva(k, animo); delete ora[k]; } });
      var aggiunti = 0;
      Object.keys(vuoi).sort(function (a, b) { return ordine().indexOf(a.split("@")[0]) - ordine().indexOf(b.split("@")[0]); }).forEach(function (k) {
        if (ora[k]) return;
        rit += metti(k.split("@")[0], +k.split("@")[1], rit, animo, s) * .6 + (animo ? 90 : 0);
        ora[k] = vuoi[k]; aggiunti++;
      });
      return aggiunti;
    }

    function aggiorna(s, animo) {
      s = FV.normalizza(s); statoOra = s;
      animo = animo && !fermo();
      var m = (FV.trova(FV.COMPONI.misure, s.misura) || { scala: 1 }).scala;
      pz.style.setProperty("--m", m);
      pz.classList.toggle("meta", s.meta);
      if (pz.getAttribute("data-impasto") !== s.impasto) {
        pz.setAttribute("data-impasto", s.impasto);
        if ((s.impasto === "integrale" || s.impasto === "multicereali") && !q(".pzv-crusca").src) q(".pzv-crusca").src = DIR + "crusca.webp";
        if (animo) anim(q(".pzv-disco"), [{ transform: "scale(1)" }, { transform: "scale(.965)" }, { transform: "scale(1)" }], { duration: 520, easing: "cubic-bezier(.2,.9,.25,1.12)" });
      }
      pz.setAttribute("data-bordo", s.bordo);
      q(".pzv-cotto").setAttribute("data-src", DIR + (s.bordo === "ripieno" ? "ripieno" : "cotto") + "-1000.webp");
      if (cotta) q(".pzv-cotto").src = q(".pzv-cotto").getAttribute("data-src");
      pz.setAttribute("data-cottura", s.cottura);
      pz.setAttribute("data-salsa", s.salsa);
      var firmaNuova = s.salsa + s.formaggio + JSON.stringify(voluti(s, false)) + s.meta;
      var rit = 0;
      if (cotta && firmaNuova !== pz.getAttribute("data-firma")) rit = scuoci(animo);
      pz.setAttribute("data-firma", firmaNuova);

      if (s.salsa !== prima.salsa) {
        if (BASE[s.salsa]) rit += stendi(DIR + BASE[s.salsa], rit, animo);
        else Array.prototype.slice.call(L.sughi.children).forEach(function (v) {
          if (!animo) { v.parentNode.removeChild(v); return; }
          var a = anim(v, [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "scale(.97)" }], { duration: 420, delay: rit, fill: "forwards", easing: "ease-in" });
          if (a) a.onfinish = function () { if (v.parentNode) v.parentNode.removeChild(v); }; else v.parentNode.removeChild(v);
        });
      }
      if (s.formaggio !== prima.formaggio) {
        if (prima.formaggio) leva(chiave(prima.formaggio, 0), animo);
        if (FORMAGGIO_N[s.formaggio]) rit += metti(s.formaggio, 0, rit, animo, s) * .5 + (animo ? 160 : 0);
      }
      var n0 = Object.keys(prima.gruppi).length, agg = allinea(s, animo, rit, cotta);
      if (animo && agg) vibra(8); else if (animo && Object.keys(prima.gruppi).length < n0) vibra(5);
      prima.salsa = s.salsa; prima.formaggio = s.formaggio;
    }

    // in forno: la pala entra sotto la pizza, la porta nel forno, la riporta fuori cotta; poi gli ingredienti a crudo
    function inforna(fatto) {
      if (cotta || inCorso) { if (fatto && cotta) fatto(); return; }
      var cottoImg = q(".pzv-cotto");
      cottoImg.src = cottoImg.getAttribute("data-src") || DIR + "cotto-1000.webp";
      var fineCrudo = function () { allinea(statoOra, !fermo(), 0, true); };
      if (fermo()) {
        cotta = true; pz.classList.add("subito", "cotta"); void pz.offsetWidth; pz.classList.remove("subito");
        fineCrudo(); if (fatto) fatto(); return;
      }
      inCorso = true; vibra([12, 60, 12]);
      var pala = q(".pzv-pala img");
      anim(pala, [{ transform: "translateY(85%)", opacity: 0 }, { opacity: 1, offset: .3 }, { transform: "translateY(0)", opacity: 1 }], { duration: 480, easing: "cubic-bezier(.2,.8,.25,1)", fill: "forwards" });
      dopo(500, function () {
        viaggio.classList.add("in-forno");
        anim(viaggio, [{ transform: "none", opacity: 1 }, { transform: "translate3d(0,-46%,-420px) rotateX(18deg)", opacity: 0 }], { duration: 680, easing: "cubic-bezier(.55,0,.75,.3)", fill: "forwards" });
      });
      dopo(1200, function () { cotta = true; pz.classList.add("subito", "cotta"); void pz.offsetWidth; pz.classList.remove("subito"); pz.classList.add("fonde"); });
      dopo(1950, function () {
        anim(viaggio, [{ transform: "translate3d(0,-46%,-420px) rotateX(18deg)", opacity: 0 }, { opacity: 1, offset: .35 }, { transform: "none", opacity: 1 }], { duration: 760, easing: "cubic-bezier(.2,.75,.25,1)", fill: "forwards" });
      });
      dopo(2700, function () {
        viaggio.classList.remove("in-forno"); vibra(14);
        anim(pala, [{ transform: "translateY(0)", opacity: 1 }, { transform: "translateY(95%)", opacity: 0 }], { duration: 520, easing: "cubic-bezier(.5,0,.75,.4)", fill: "forwards" });
        viaggio.classList.remove("vapore"); void viaggio.offsetWidth; viaggio.classList.add("vapore");
      });
      dopo(3150, function () { pz.classList.remove("fonde"); fineCrudo(); });
      dopo(3500, function () { inCorso = false; if (fatto) fatto(); });
      dopo(5200, function () { viaggio.classList.remove("vapore"); });
    }

    // inclinazione 3D delicata che segue il mouse o il dito
    function inclina(x, y) {
      pz.style.setProperty("--rx", (-y * 13).toFixed(2) + "deg"); pz.style.setProperty("--ry", (x * 13).toFixed(2) + "deg");
      pz.style.setProperty("--lx", (50 + x * 34).toFixed(1) + "%"); pz.style.setProperty("--ly", (38 + y * 30).toFixed(1) + "%");
    }
    function segui(area) {
      var giu = false;
      area.addEventListener("pointermove", function (e) {
        if (fermo() || (e.pointerType !== "mouse" && !giu)) return;
        var r = pz.getBoundingClientRect();
        inclina(Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width - .5)), Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height - .5)));
      });
      area.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" || fermo() || e.target.closest("button")) return; giu = true;
        var r = pz.getBoundingClientRect(); inclina(((e.clientX - r.left) / r.width - .5) * .9, ((e.clientY - r.top) / r.height - .5) * .9);
      });
      ["pointerup", "pointercancel", "pointerleave"].forEach(function (t) { area.addEventListener(t, function () { giu = false; inclina(0, 0); }); });
    }

    // trascinamento dalle ciotole anche nella versione senza WebGL: si posa dove si lascia (approssimato)
    function dentro(cx, cy) { var r = pz.getBoundingClientRect(), x = ((cx - r.left) / r.width - .5) * 2, y = ((cy - r.top) / r.height - .5) * 2; return Math.sqrt(x * x + y * y) < .72 ? { x: x, y: y } : null; }
    return { aggiorna: aggiorna, inforna: inforna, scuoci: function () { return scuoci(true); }, cotta: function () { return cotta; }, inCorso: function () { return inCorso; }, segui: segui, el: pz, dentro: dentro, caduta: function () {}, tipo: "css" };
  }

  window.FVPizza = { crea: crea, statica: statica, icona: icona, fermo: fermo, vibra: vibra, DIR: DIR,
    _: { FOTO: FOTO, FORMAGGIO_N: FORMAGGIO_N, FOGLIE: FOGLIE, BASE: BASE, sparsi: sparsi, strato: strato, quanti: quanti, ordine: ordine, ordinati: ordinati, meta: meta, inUscita: inUscita, rng: rng } };
})();
