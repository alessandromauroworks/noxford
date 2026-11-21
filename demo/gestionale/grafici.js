/* Grafici del motore gestionali Noxford (v1, 17/11/2026): SVG disegnato a mano, nessuna libreria.
   Tipi: linea, colonne, torta, confronto, imbuto, nota. Formato dei dati: nicchie/LEGGIMI-blocchi.md
   GX.html(b)        -> corpo del blocco (legenda, contenitore, tabella nascosta per i lettori di schermo)
   GX.disegna(box,b) -> disegna l'SVG nel contenitore .g-ch alla larghezza reale (e lo ridisegna se cambia)
   GX.righe(b)       -> righe per l'esportazione CSV
   Colori: serie "t" = tinta dell'attività, "p" = periodo di confronto (grigio tratteggiato), 1..5 = palette
   categoriale fissa (non dipende dalla tinta, controllata per daltonismo), "Altro" in grigio. */
(function () {
  "use strict";
  var d = document, NS = "http://www.w3.org/2000/svg", uid = 0;
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function punti(n) { var s = String(Math.abs(Math.round(n))).replace(/\B(?=(\d{3})+(?!\d))/g, "."); return (n < 0 ? "−" : "") + s; }
  function dec(n, k) { var f = Math.pow(10, k), r = Math.round(n * f) / f; var p = String(Math.abs(r)).split("."); return (r < 0 ? "−" : "") + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ".") + (p[1] ? "," + p[1] : ""); }

  /* numero completo, per tooltip, legende e tabelle */
  function fmt(n, u) {
    if (n == null || isNaN(n)) return "—";
    if (u === "€") return punti(n) + " €";
    if (u === "k") return punti(n * 1000) + " €";
    if (u === "%") return dec(n, 1) + "%";
    if (!u) return Math.abs(n) < 100 && n % 1 ? dec(n, 1) : punti(n);
    return (n % 1 ? dec(n, 1) : punti(n)) + " " + u;
  }
  /* numero breve, per gli assi */
  function fmtC(n, u) {
    if (u === "k") n = n * 1000, u = "€";
    var s;
    if (Math.abs(n) >= 1e6) s = dec(n / 1e6, 1) + " mln";
    else if (Math.abs(n) >= 10000 || (u === "€" && Math.abs(n) >= 1000)) s = dec(n / 1000, Math.abs(n) < 10000 && n % 1000 ? 1 : 0) + "k";
    else s = n % 1 ? dec(n, 1) : punti(n);
    return s + (u === "€" ? " €" : u === "%" ? "%" : "");
  }
  function pct(a, b) { return b ? (a - b) / Math.abs(b) * 100 : 0; }

  function scala(max) {
    if (!(max > 0)) max = 1;
    var raw = max / 4, mag = Math.pow(10, Math.floor(Math.log(raw) / Math.LN10)), nn = raw / mag;
    var st = (nn <= 1 ? 1 : nn <= 2 ? 2 : nn <= 2.5 ? 2.5 : nn <= 5 ? 5 : 10) * mag;
    var top = Math.ceil(max / st - 1e-9) * st, t = [];
    for (var v = 0; v <= top + st / 2; v += st) t.push(Math.round(v * 1000) / 1000);
    return { top: top, t: t };
  }

  /* colore di ogni serie */
  function colori(b) {
    var s = b.s || [];
    return s.map(function (x, i) {
      if (x.c != null) return String(x.c);
      if (s.length === 1) return "t";
      if (b.confronto) return i === 0 ? "t" : "p";
      return String(i + 1);
    });
  }
  function etichette(b) {
    var n = 0; (b.s || []).forEach(function (x) { n = Math.max(n, x.v.length); });
    if (Array.isArray(b.x)) return b.x;
    var r = []; for (var i = 0; i < n; i++) r.push(String(i + 1)); return r;
  }

  /* ---------- HTML del blocco ---------- */
  function legenda(b, tipo) {
    var c = colori(b);
    if ((b.s || []).length < 2) return "";
    return '<ul class="g-leg" aria-hidden="true">' + b.s.map(function (x, i) {
      return '<li class="g-s-' + c[i] + '"><i class="' + (tipo === "linea" ? "ln" : "sq") + (c[i] === "p" && tipo === "linea" ? " tr" : "") + '"></i>' + esc(x.n) + "</li>";
    }).join("") + "</ul>";
  }
  function tabellaSr(b) {
    var x = etichette(b), xl = b.xl || x;
    return '<div class="nx-sr"><table><caption>' + esc(b.h || "Dati del grafico") + "</caption><thead><tr><th>" + esc(b.asse || "Periodo") + "</th>" + b.s.map(function (s) { return "<th>" + esc(s.n) + "</th>"; }).join("") + "</tr></thead><tbody>" +
      x.map(function (_, i) { return "<tr><th>" + esc(xl[i]) + "</th>" + b.s.map(function (s) { return "<td>" + esc(fmt(s.v[i], b.u)) + "</td>"; }).join("") + "</tr>"; }).join("") + "</tbody></table></div>";
  }
  function riassunto(b) {
    var x = etichette(b), xl = b.xl || x, s0 = b.s[0], ult = -1;
    for (var i = s0.v.length - 1; i >= 0; i--) if (s0.v[i] != null) { ult = i; break; }
    var t = b.s.length + (b.s.length === 1 ? " serie" : " serie") + " su " + x.length + " valori";
    if (ult >= 0) t += "; ultimo valore di " + s0.n + ": " + fmt(s0.v[ult], b.u) + " (" + xl[ult] + ")";
    return t + ". I valori completi sono nella tabella del grafico.";
  }
  function datiTorta(b) {
    var v = (b.v || []).filter(function (r) { return r[1] > 0; }).slice().sort(function (a, c) { return c[1] - a[1]; });
    if (v.length > 5) { var altro = v.slice(4).reduce(function (s, r) { return s + r[1]; }, 0); v = v.slice(0, 4).concat([["Altro", altro, "p"]]); }
    var tot = v.reduce(function (s, r) { return s + r[1]; }, 0) || 1;
    return { v: v.map(function (r, i) { return { n: r[0], val: r[1], c: r[2] || String(i + 1), p: r[1] / tot * 100 }; }), tot: tot };
  }

  function html(b) {
    var t = b.t;
    if (t === "linea" || t === "colonne") {
      return legenda(b, t) + '<div class="g-ch g-ch-' + t + '" tabindex="0" role="group" aria-label="' + esc((b.h || "Grafico") + ". Usa le frecce per leggere i valori") + '"><div class="g-tip" aria-hidden="true"></div></div><p class="nx-sr" aria-live="polite" data-gx-voce></p>' + tabellaSr(b);
    }
    if (t === "torta") {
      var T = datiTorta(b);
      return '<div class="g-torta"><div class="g-ch g-ch-torta"></div><ul class="g-leg-t">' + T.v.map(function (x, i) {
        return '<li class="g-s-' + x.c + '"><button type="button" data-gx-i="' + i + '" aria-pressed="false"><i aria-hidden="true"></i><span class="g-lt-n">' + esc(x.n) + '</span><b class="nx-num">' + dec(x.p, x.p < 10 ? 1 : 0) + '%</b><small class="nx-num">' + esc(fmt(x.val, b.u)) + "</small></button></li>";
      }).join("") + "</ul></div>";
    }
    if (t === "imbuto") {
      var max = Math.max.apply(null, b.v.map(function (r) { return r[1]; })) || 1, pr = b.v[0], ul = b.v[b.v.length - 1];
      return '<ol class="g-imb">' + b.v.map(function (r, i) {
        var conv = i ? '<p class="g-imb-c"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 3v9M4 8.5l4 4 4-4"/></svg><span>' + dec(r[1] / (b.v[i - 1][1] || 1) * 100, 0) + "% dal passo prima</span></p>" : "";
        return "<li>" + conv + '<div class="g-ar"><b>' + esc(r[0]) + '</b><em class="nx-num">' + esc(fmt(r[1], b.u)) + '</em></div><span class="g-imb-b"><i style="--w:' + Math.max(4, Math.round(r[1] / max * 100)) + '%"></i></span></li>';
      }).join("") + '</ol><p class="g-imb-tot">Da «' + esc(pr[0]).toLowerCase() + "» a «" + esc(ul[0]).toLowerCase() + "»: <b>" + dec(ul[1] / (pr[1] || 1) * 100, 0) + "%</b>" + (b.nota ? " · " + esc(b.nota) : "") + "</p>";
    }
    if (t === "confronto") {
      return '<div class="g-kpi n' + Math.min(4, b.v.length) + '">' + b.v.map(function (r) {
        var u = r[3] || "", p = pct(r[1], r[2]), meglio = r[4] === "giu" ? -1 : 1, piatto = Math.abs(p) < .5;
        var cl = piatto ? "pari" : p * meglio > 0 ? "bene" : "male";
        var freccia = piatto ? '<path d="M3 8h10"/>' : p > 0 ? '<path d="M8 13V3.5M4 7.5l4-4 4 4"/>' : '<path d="M8 3v9.5M4 8.5l4 4 4-4"/>';
        var pv = piatto ? "stabile" : (p > 0 ? "+" : "−") + dec(Math.abs(p), Math.abs(p) < 10 ? 1 : 0) + "%";
        return '<div class="g-k g-cf"><span>' + esc(r[0]) + '</span><b class="nx-num">' + esc(fmt(r[1], u)) + '</b><small><em class="g-var ' + cl + '"><svg viewBox="0 0 16 16" aria-hidden="true">' + freccia + "</svg>" + pv + '<span class="nx-sr">' + (cl === "bene" ? " (in meglio)" : cl === "male" ? " (in peggio)" : "") + "</span></em> " + esc(r[5] || "anno prima") + ": " + esc(fmt(r[2], u)) + "</small></div>";
      }).join("") + "</div>";
    }
    if (t === "nota") {
      return '<ul class="g-nota">' + (b.r || []).map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>";
    }
    return "";
  }

  /* ---------- disegno SVG ---------- */
  function el(nome, at, testo) {
    var e = d.createElementNS(NS, nome);
    for (var k in at) if (at[k] != null) e.setAttribute(k, at[k]);
    if (testo != null) e.textContent = testo;
    return e;
  }
  function curva(p) {
    var n = p.length;
    if (n === 1) return "M" + p[0][0] + "," + p[0][1];
    var m = [], t = [], i;
    for (i = 0; i < n - 1; i++) m.push((p[i + 1][1] - p[i][1]) / (p[i + 1][0] - p[i][0]));
    t[0] = m[0]; t[n - 1] = m[n - 2];
    for (i = 1; i < n - 1; i++) t[i] = m[i - 1] * m[i] <= 0 ? 0 : (m[i - 1] + m[i]) / 2;
    for (i = 0; i < n - 1; i++) {
      if (m[i] === 0) { t[i] = 0; t[i + 1] = 0; continue; }
      var a = t[i] / m[i], c = t[i + 1] / m[i], s = a * a + c * c;
      if (s > 9) { var tau = 3 / Math.sqrt(s); t[i] = tau * a * m[i]; t[i + 1] = tau * c * m[i]; }
    }
    var r = "M" + p[0][0].toFixed(1) + "," + p[0][1].toFixed(1);
    for (i = 0; i < n - 1; i++) {
      var h = (p[i + 1][0] - p[i][0]) / 3;
      r += "C" + (p[i][0] + h).toFixed(1) + "," + (p[i][1] + t[i] * h).toFixed(1) + " " + (p[i + 1][0] - h).toFixed(1) + "," + (p[i + 1][1] - t[i + 1] * h).toFixed(1) + " " + p[i + 1][0].toFixed(1) + "," + p[i + 1][1].toFixed(1);
    }
    return r;
  }
  function segmenti(v, X, Y) {
    var out = [], cur = [];
    v.forEach(function (y, i) { if (y == null || isNaN(y)) { if (cur.length) out.push(cur); cur = []; } else cur.push([X(i), Y(y)]); });
    if (cur.length) out.push(cur);
    return out;
  }
  function colonna(x, y, w, yb, r) {
    var h = yb - y; if (h <= 0) return "";
    r = Math.min(r, w / 2, h);
    return "M" + x.toFixed(1) + "," + yb.toFixed(1) + "V" + (y + r).toFixed(1) + "Q" + x.toFixed(1) + "," + y.toFixed(1) + " " + (x + r).toFixed(1) + "," + y.toFixed(1) + "H" + (x + w - r).toFixed(1) + "Q" + (x + w).toFixed(1) + "," + y.toFixed(1) + " " + (x + w).toFixed(1) + "," + (y + r).toFixed(1) + "V" + yb.toFixed(1) + "Z";
  }

  function assi(svg, b, W, H, max, nx, centrato) {
    var sc = scala(max), u = b.u, lw = 0;
    sc.t.forEach(function (v) { lw = Math.max(lw, fmtC(v, u).length); });
    var L = Math.round(lw * 6.6 + 12), R = centrato ? 4 : 10, T = 12, B = 28;
    var pw = W - L - R, ph = H - T - B;
    var g = el("g", { "class": "g-ax", "aria-hidden": "true" });
    sc.t.forEach(function (v) {
      var y = T + ph - v / sc.top * ph;
      g.appendChild(el("line", { x1: L, x2: W - R, y1: y.toFixed(1), y2: y.toFixed(1), "class": v === 0 ? "base" : "" }));
      g.appendChild(el("text", { x: L - 8, y: (y + 4).toFixed(1), "text-anchor": "end" }, fmtC(v, u)));
    });
    svg.appendChild(g);
    var X = centrato ? function (i) { return L + (i + .5) * pw / nx; } : function (i) { return nx === 1 ? L + pw / 2 : L + 6 + i * (pw - 12) / (nx - 1); };
    var Y = function (v) { return T + ph - v / sc.top * ph; };
    /* etichette dell'asse x, senza sovrapposizioni */
    var x = etichette(b), maxl = 0; x.forEach(function (s) { maxl = Math.max(maxl, String(s).length); });
    var serve = maxl * 7 + 10, passo = Math.max(1, Math.ceil(nx * serve / pw));
    var gx = el("g", { "class": "g-ax-x", "aria-hidden": "true" });
    x.forEach(function (s, i) {
      if ((nx - 1 - i) % passo) return;
      gx.appendChild(el("text", { x: X(i).toFixed(1), y: H - 8, "text-anchor": "middle" }, s));
    });
    svg.appendChild(gx);
    return { L: L, R: R, T: T, B: B, pw: pw, ph: ph, X: X, Y: Y };
  }

  function disegna(box, b) {
    if (!box) return;
    var W = Math.round(box.clientWidth) || 600;
    if (box._gxW === W && box._gxB === b) return;
    var primo = !box._gxB;
    box._gxW = W; box._gxB = b;
    var vecchio = box.querySelector("svg"); if (vecchio) vecchio.remove();
    osserva(box);
    if (b.t === "torta") return torta(box, b, W, primo);
    var stretto = W < 520, H = b.alto || (stretto ? 210 : 250);
    var id = "gx" + (++uid), c = colori(b), nx = etichette(b).length;
    var svg = el("svg", { viewBox: "0 0 " + W + " " + H, width: W, height: H, role: "img", "aria-labelledby": id + "t " + id + "d", "class": "g-svg" + (b.pila ? " g-pila" : "") + (primo ? " g-entra" : "") });
    svg.appendChild(el("title", { id: id + "t" }, b.h || "Grafico"));
    svg.appendChild(el("desc", { id: id + "d" }, riassunto(b)));
    var max = 0;
    if (b.t === "colonne" && b.pila) for (var i = 0; i < nx; i++) { var s = 0; b.s.forEach(function (x) { s += +x.v[i] || 0; }); max = Math.max(max, s); }
    else b.s.forEach(function (x) { x.v.forEach(function (v) { if (v != null) max = Math.max(max, v); }); });
    var A = assi(svg, b, W, H, max, nx, b.t === "colonne");
    var yb = A.T + A.ph, gw = A.pw / nx;

    if (b.t === "linea") {
      if (b.area !== false) {
        var gr = el("linearGradient", { id: id + "g", x1: 0, y1: 0, x2: 0, y2: 1 });
        gr.appendChild(el("stop", { offset: "0", "class": "g-s-" + c[0], style: "stop-color:var(--c);stop-opacity:.2" }));
        gr.appendChild(el("stop", { offset: "1", "class": "g-s-" + c[0], style: "stop-color:var(--c);stop-opacity:0" }));
        var defs = el("defs"); defs.appendChild(gr); svg.appendChild(defs);
        segmenti(b.s[0].v, A.X, A.Y).forEach(function (p) {
          if (p.length < 2) return;
          svg.appendChild(el("path", { d: curva(p) + "L" + p[p.length - 1][0].toFixed(1) + "," + yb + "L" + p[0][0].toFixed(1) + "," + yb + "Z", fill: "url(#" + id + "g)", "class": "g-area" }));
        });
      }
      for (var j = b.s.length - 1; j >= 0; j--) {
        segmenti(b.s[j].v, A.X, A.Y).forEach(function (p) {
          svg.appendChild(el("path", { d: curva(p), "class": "g-ln g-s-" + c[j] + (c[j] === "p" ? " tr" : "") }));
        });
      }
      /* pallino sull'ultimo valore della serie principale */
      var v0 = b.s[0].v;
      for (var k = v0.length - 1; k >= 0; k--) if (v0[k] != null) { svg.appendChild(el("circle", { cx: A.X(k).toFixed(1), cy: A.Y(v0[k]).toFixed(1), r: 4.5, "class": "g-pt g-s-" + c[0] })); break; }
    } else {
      var k2 = b.s.length, pad = Math.max(4, gw * (b.pila || k2 === 1 ? .3 : .2));
      var bw = b.pila || k2 === 1 ? Math.min(40, gw - pad) : Math.min(26, (gw - pad - (k2 - 1) * 3) / k2);
      bw = Math.max(3, bw);
      var gall = el("g", { "class": "g-cols" });
      for (var i2 = 0; i2 < nx; i2++) {
        var gg = el("g", { "class": "g-gr", "data-i": i2 });
        if (b.pila) {
          var base = yb, ultimo = -1;
          b.s.forEach(function (x, j2) { if (+x.v[i2] > 0) ultimo = j2; });
          b.s.forEach(function (x, j2) {
            var v = +x.v[i2] || 0; if (!v) return;
            var top = base - (yb - A.Y(v));
            var x0 = A.L + i2 * gw + (gw - bw) / 2;
            var dd = j2 === ultimo ? colonna(x0, top, bw, base, 4) : "M" + x0.toFixed(1) + "," + base.toFixed(1) + "V" + top.toFixed(1) + "H" + (x0 + bw).toFixed(1) + "V" + base.toFixed(1) + "Z";
            if (dd) gg.appendChild(el("path", { d: dd, "class": "g-col g-s-" + c[j2] }));
            base = top;
          });
        } else {
          var x1 = A.L + i2 * gw + (gw - (k2 * bw + (k2 - 1) * 3)) / 2;
          b.s.forEach(function (x, j2) {
            var v = x.v[i2]; if (v == null) return;
            var dd = colonna(x1 + j2 * (bw + 3), A.Y(v), bw, yb, 4);
            if (dd) gg.appendChild(el("path", { d: dd, "class": "g-col g-s-" + c[j2] }));
            if (k2 === 1 && nx <= 8 && v) gg.appendChild(el("text", { x: (x1 + bw / 2).toFixed(1), y: (A.Y(v) - 6).toFixed(1), "text-anchor": "middle", "class": "g-val" }, fmtC(v, b.u)));
          });
        }
        gall.appendChild(gg);
      }
      svg.appendChild(gall);
    }
    /* livello per il passaggio del mouse, il tocco e la tastiera */
    var guida = el("line", { "class": "g-guida", y1: A.T, y2: yb, x1: -10, x2: -10 });
    var pti = el("g", { "class": "g-pti" });
    svg.appendChild(guida); svg.appendChild(pti);
    svg.appendChild(el("rect", { x: A.L, y: 0, width: A.pw, height: H, fill: "transparent", "class": "g-hit" }));
    box.insertBefore(svg, box.firstChild);
    box._gxA = { A: A, c: c, nx: nx, gw: gw, svg: svg, guida: guida, pti: pti, H: H, W: W };
    if (!box._gxEv) eventi(box);
  }

  function mostraPunto(box, i, voce) {
    var S = box._gxA, b = box._gxB; if (!S) return;
    i = Math.max(0, Math.min(S.nx - 1, i)); box._gxI = i;
    var A = S.A, x = A.X(i), xl = (b.xl || etichette(b))[i];
    S.guida.setAttribute("x1", x.toFixed(1)); S.guida.setAttribute("x2", x.toFixed(1));
    S.svg.classList.add("g-attivo");
    while (S.pti.firstChild) S.pti.removeChild(S.pti.firstChild);
    if (b.t === "linea") b.s.forEach(function (s, j) { var v = s.v[i]; if (v != null) S.pti.appendChild(el("circle", { cx: x.toFixed(1), cy: A.Y(v).toFixed(1), r: 4.5, "class": "g-pt g-s-" + S.c[j] })); });
    else S.svg.querySelectorAll(".g-gr").forEach(function (g) { g.classList.toggle("spento", +g.getAttribute("data-i") !== i); });
    var righe = b.s.map(function (s, j) { return '<li class="g-s-' + S.c[j] + '"><i></i><span>' + esc(s.n) + "</span><b>" + esc(fmt(s.v[i], b.u)) + "</b></li>"; });
    if (b.pila) { var tot = 0; b.s.forEach(function (s) { tot += +s.v[i] || 0; }); righe.push('<li class="tot"><span>Totale</span><b>' + esc(fmt(tot, b.u)) + "</b></li>"); }
    var tip = box.querySelector(".g-tip");
    tip.innerHTML = "<p>" + esc(xl) + "</p><ul>" + righe.join("") + "</ul>";
    tip.classList.add("su");
    var tw = tip.offsetWidth, sx = x + 14;
    if (sx + tw > S.W - 2) sx = x - 14 - tw;
    if (sx < 0) sx = Math.max(0, Math.min(S.W - tw, x - tw / 2));
    tip.style.transform = "translate(" + Math.round(sx) + "px,0)";
    if (voce) {
      var sr = box.parentNode.querySelector("[data-gx-voce]");
      if (sr) sr.textContent = xl + ": " + b.s.map(function (s) { return s.n + " " + fmt(s.v[i], b.u); }).join(", ");
    }
  }
  function nascondi(box) {
    var S = box._gxA; if (!S) return;
    S.svg.classList.remove("g-attivo");
    S.svg.querySelectorAll(".g-gr.spento").forEach(function (g) { g.classList.remove("spento"); });
    while (S.pti.firstChild) S.pti.removeChild(S.pti.firstChild);
    var tip = box.querySelector(".g-tip"); if (tip) tip.classList.remove("su");
    box._gxI = null;
  }
  function indice(box, e) {
    var S = box._gxA, r = S.svg.getBoundingClientRect(), x = (e.clientX - r.left) * (S.W / r.width), A = S.A;
    if (box._gxB.t === "colonne") return Math.floor((x - A.L) / S.gw);
    if (S.nx === 1) return 0;
    return Math.round((x - A.L - 6) / ((A.pw - 12) / (S.nx - 1)));
  }
  function eventi(box) {
    box._gxEv = true;
    box.addEventListener("pointermove", function (e) { if (box._gxA && e.target.closest("svg")) mostraPunto(box, indice(box, e)); });
    box.addEventListener("pointerdown", function (e) { if (box._gxA && e.target.closest("svg")) mostraPunto(box, indice(box, e)); });
    box.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse") nascondi(box); });
    box.addEventListener("keydown", function (e) {
      if (!box._gxA) return;
      var i = box._gxI == null ? box._gxA.nx - 1 : box._gxI;
      if (e.key === "ArrowLeft") i--; else if (e.key === "ArrowRight") i++; else if (e.key === "Home") i = 0; else if (e.key === "End") i = box._gxA.nx - 1; else if (e.key === "Escape") { nascondi(box); return; } else return;
      e.preventDefault(); mostraPunto(box, i, true);
    });
    box.addEventListener("focus", function () { if (box._gxA && box.matches(":focus-visible")) mostraPunto(box, box._gxA.nx - 1, true); });
    box.addEventListener("blur", function () { nascondi(box); });
  }
  /* un tocco fuori dal grafico chiude il valore aperto */
  d.addEventListener("pointerdown", function (e) {
    d.querySelectorAll(".g-ch").forEach(function (box) { if (box._gxI != null && !box.contains(e.target)) nascondi(box); });
  });

  /* ---------- ciambella ---------- */
  function arco(cx, cy, R, r, a0, a1) {
    var g = a1 - a0 > Math.PI ? 1 : 0;
    function p(a, rr) { return (cx + rr * Math.cos(a)).toFixed(2) + "," + (cy + rr * Math.sin(a)).toFixed(2); }
    return "M" + p(a0, R) + "A" + R + "," + R + " 0 " + g + " 1 " + p(a1, R) + "L" + p(a1, r) + "A" + r + "," + r + " 0 " + g + " 0 " + p(a0, r) + "Z";
  }
  function torta(box, b, W, primo) {
    var T = datiTorta(b), D = Math.round(Math.max(150, Math.min(196, W))), cx = D / 2, R = D / 2 - 2, r = R - Math.max(22, Math.round(D * .15));
    var id = "gx" + (++uid);
    var svg = el("svg", { viewBox: "0 0 " + D + " " + D, width: D, height: D, role: "img", "aria-labelledby": id + "t", "class": "g-svg g-donut" + (primo ? " g-entra" : "") });
    svg.appendChild(el("title", { id: id + "t" }, (b.h || "Ripartizione") + ": " + T.v.map(function (x) { return x.n + " " + dec(x.p, 0) + "%"; }).join(", ")));
    var a = -Math.PI / 2;
    T.v.forEach(function (x, i) {
      var a1 = a + x.p / 100 * Math.PI * 2;
      if (T.v.length === 1) a1 = a + Math.PI * 2 - .0001;
      svg.appendChild(el("path", { d: arco(cx, cx, R, r, a, a1), "class": "g-fetta g-s-" + x.c, "data-gx-i": i }));
      a = a1;
    });
    var ct = el("g", { "class": "g-centro", "aria-hidden": "true" });
    ct.appendChild(el("text", { x: cx, y: cx - 2, "text-anchor": "middle", "class": "g-c-v" }, fmtC(T.tot, b.u)));
    ct.appendChild(el("text", { x: cx, y: cx + 18, "text-anchor": "middle", "class": "g-c-n" }, b.centro || "Totale"));
    svg.appendChild(ct);
    box.appendChild(svg);
    box._gxT = { T: T, svg: svg, cx: cx };
    if (!box._gxEv) {
      box._gxEv = true;
      var wrap = box.closest(".g-torta");
      var scegli = function (i, fisso) {
        var S = box._gxT, tt = S.svg.querySelectorAll("text");
        if (i == null || isNaN(i)) {
          S.svg.classList.remove("g-attivo"); tt[0].textContent = fmtC(S.T.tot, box._gxB.u); tt[1].textContent = box._gxB.centro || "Totale";
        } else {
          var x = S.T.v[i];
          S.svg.classList.add("g-attivo");
          tt[0].textContent = dec(x.p, x.p < 10 ? 1 : 0) + "%";
          tt[1].textContent = x.n.length > 16 ? x.n.slice(0, 15) + "…" : x.n;
        }
        S.svg.querySelectorAll(".g-fetta").forEach(function (f) { f.classList.toggle("su", +f.getAttribute("data-gx-i") === i); });
        wrap.querySelectorAll(".g-leg-t button").forEach(function (bt) { var on = +bt.getAttribute("data-gx-i") === i; bt.classList.toggle("su", on); if (fisso !== undefined) bt.setAttribute("aria-pressed", on && fisso ? "true" : "false"); });
        box._gxSel = fisso ? i : null;
      };
      wrap.addEventListener("pointerover", function (e) { var t = e.target.closest("[data-gx-i]"); if (t && e.pointerType === "mouse") scegli(+t.getAttribute("data-gx-i")); });
      wrap.addEventListener("pointerout", function (e) { var t = e.target.closest("[data-gx-i]"); if (t && e.pointerType === "mouse" && !wrap.contains(e.relatedTarget && e.relatedTarget.closest ? e.relatedTarget.closest("[data-gx-i]") : null)) scegli(box._gxSel); });
      wrap.addEventListener("click", function (e) {
        var t = e.target.closest("[data-gx-i]"); if (!t) return;
        var i = +t.getAttribute("data-gx-i");
        if (box._gxSel === i) scegli(null, false); else scegli(i, true);
      });
    }
  }

  /* ridisegno quando cambia la larghezza (rotazione, finestra, menu) */
  var ro = window.ResizeObserver ? new ResizeObserver(function (ee) {
    ee.forEach(function (en) {
      var box = en.target;
      if (!box.isConnected) { ro.unobserve(box); return; }
      if (box._gxB && Math.abs(Math.round(box.clientWidth) - box._gxW) > 2) { box._gxW = -1; disegna(box, box._gxB); }
    });
  }) : null;
  function osserva(box) { if (ro && !box._gxOss) { box._gxOss = true; ro.observe(box); } }

  /* righe per il CSV */
  function righe(b) {
    if (b.t === "torta") { var T = datiTorta(b); return [["Voce", "Valore", "Percentuale"]].concat(T.v.map(function (x) { return [x.n, x.val, dec(x.p, 1) + "%"]; })); }
    if (b.t === "imbuto") return [["Passo", "Valore"]].concat(b.v.map(function (r) { return [r[0], r[1]]; }));
    if (b.t === "confronto") return [["Voce", "Periodo", "Anno prima", "Variazione %"]].concat(b.v.map(function (r) { return [r[0], r[1], r[2], dec(pct(r[1], r[2]), 1)]; }));
    var x = b.xl || etichette(b);
    return [[b.asse || "Periodo"].concat(b.s.map(function (s) { return s.n; }))].concat(x.map(function (l, i) { return [l].concat(b.s.map(function (s) { return s.v[i] == null ? "" : s.v[i]; })); }));
  }

  window.GX = { html: html, disegna: disegna, righe: righe, fmt: fmt, fmtC: fmtC, pct: pct, dec: dec, grafico: function (t) { return /^(linea|colonne|torta)$/.test(t); } };
})();
