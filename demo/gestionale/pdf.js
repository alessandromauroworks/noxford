/* PDF vero, scritto dal motore gestionali Noxford (v1, 18/11/2026). Nessuna libreria, niente eval.
   Formato PDF 1.4, pagine A4, font standard Helvetica e Helvetica-Bold (non incorporati: li ha ogni lettore PDF),
   codifica WinAnsi (lettere accentate ed euro). Coordinate in punti, origine in alto a sinistra.
   Uso:
     var p = GPDF.nuovo({ titolo: "Bilancio di novembre" });
     p.testo(40, 60, "Ciao", { size: 18, bold: true });      // al: "dx" allinea a destra su x, "centro"
     p.linea(40, 70, 555, 70); p.rett(40, 80, 515, 20, [0.95, 0.95, 0.95]); p.pagina();
     GPDF.scarica("file.pdf", p.fine());                     // il file inizia con %PDF */
(function () {
  "use strict";
  var W = 595.28, H = 841.89;
  /* larghezze dei caratteri 32-126 (metriche standard Adobe, millesimi di em) */
  var HV = [278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
  var HB = [278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
  var SPECIALI = { "€": 128, "‚": 130, "„": 132, "…": 133, "‘": 145, "’": 146, "“": 147, "”": 148, "•": 149, "–": 150, "—": 151, "−": 45, " ": 32, " ": 32, "→": 45 };
  /* testo -> codici WinAnsi */
  function codici(s) {
    var out = [];
    String(s == null ? "" : s).split("").forEach(function (ch) {
      if (ch === "→") { out.push(45, 62); return; }
      var c = ch.charCodeAt(0);
      if (SPECIALI[ch] != null) out.push(SPECIALI[ch]);
      else if (c >= 32 && c < 127) out.push(c);
      else if (c >= 160 && c <= 255) out.push(c);
      else if (c === 9) out.push(32);
      else if (c >= 32) { var b = ch.normalize("NFD").charCodeAt(0); out.push(b >= 32 && b < 127 ? b : 63); }
    });
    return out;
  }
  function larghezza(s, size, bold) {
    var t = bold ? HB : HV, w = 0;
    codici(s).forEach(function (c) {
      if (c >= 32 && c < 127) w += t[c - 32];
      else if (c === 128 || c === 150) w += 556;
      else if (c === 151) w += 1000;
      else if (c >= 192) { var b = String.fromCharCode(c).normalize("NFD").charCodeAt(0); w += b >= 32 && b < 127 ? t[b - 32] : 556; }
      else w += 333;
    });
    return w * size / 1000;
  }
  function stringa(s) {
    return "(" + codici(s).map(function (c) {
      if (c === 40 || c === 41 || c === 92) return "\\" + String.fromCharCode(c);
      if (c < 32 || c > 126) return "\\" + ("00" + c.toString(8)).slice(-3);
      return String.fromCharCode(c);
    }).join("") + ")";
  }
  function n2(x) { return (Math.round(x * 100) / 100).toString(); }
  function colore(c) { c = c || [0, 0, 0]; return n2(c[0]) + " " + n2(c[1]) + " " + n2(c[2]); }

  function nuovo(opz) {
    opz = opz || {};
    var pagine = [], cur = null;
    function pagina() { cur = []; pagine.push(cur); return api; }
    pagina();
    var api = {
      W: W, H: H,
      pagina: pagina,
      numero: function () { return pagine.length; },
      vai: function (i) { cur = pagine[i]; },
      larghezza: larghezza,
      /* spezza un testo in righe che stanno in una larghezza */
      righe: function (s, max, size, bold) {
        var parole = String(s || "").split(/\s+/), out = [], r = "";
        parole.forEach(function (p) {
          var prova = r ? r + " " + p : p;
          if (larghezza(prova, size, bold) <= max || !r) r = prova; else { out.push(r); r = p; }
        });
        if (r) out.push(r);
        return out;
      },
      testo: function (x, y, s, o) {
        o = o || {};
        var size = o.size || 10, bold = !!o.bold, t = String(s == null ? "" : s);
        if (o.max) { while (t.length > 1 && larghezza(t, size, bold) > o.max) t = t.slice(0, -2) + "…"; }
        var w = larghezza(t, size, bold), xx = o.al === "dx" ? x - w : o.al === "centro" ? x - w / 2 : x;
        cur.push("BT /" + (bold ? "F2" : "F1") + " " + n2(size) + " Tf " + colore(o.col) + " rg " + n2(xx) + " " + n2(H - y) + " Td " + stringa(t) + " Tj ET");
        return w;
      },
      linea: function (x1, y1, x2, y2, o) {
        o = o || {};
        cur.push(colore(o.col || [0.82, 0.82, 0.84]) + " RG " + n2(o.sp || 0.6) + " w " + n2(x1) + " " + n2(H - y1) + " m " + n2(x2) + " " + n2(H - y2) + " l S");
      },
      rett: function (x, y, w, h, fill) { cur.push(colore(fill || [0.95, 0.95, 0.96]) + " rg " + n2(x) + " " + n2(H - y - h) + " " + n2(w) + " " + n2(h) + " re f"); },
      /* restituisce il PDF come testo ASCII (un carattere = un byte) */
      fine: function () {
        var ogg = [], n = pagine.length;
        var kids = []; for (var i = 0; i < n; i++) kids.push((5 + i * 2) + " 0 R");
        ogg[1] = "<< /Type /Catalog /Pages 2 0 R >>";
        ogg[2] = "<< /Type /Pages /Kids [" + kids.join(" ") + "] /Count " + n + " >>";
        ogg[3] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>";
        ogg[4] = "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>";
        pagine.forEach(function (p, i) {
          var corpo = p.join("\n");
          ogg[5 + i * 2] = "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + n2(W) + " " + n2(H) + "] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents " + (6 + i * 2) + " 0 R >>";
          ogg[6 + i * 2] = "<< /Length " + corpo.length + " >>\nstream\n" + corpo + "\nendstream";
        });
        var info = ogg.length;
        var dt = new Date(), p2 = function (x) { return (x < 10 ? "0" : "") + x; };
        ogg[info] = "<< /Title " + stringa(opz.titolo || "Documento") + " /Producer (Noxford Agency - motore gestionali demo) /CreationDate (D:" + dt.getFullYear() + p2(dt.getMonth() + 1) + p2(dt.getDate()) + p2(dt.getHours()) + p2(dt.getMinutes()) + "00) >>";
        var out = "%PDF-1.4\n", off = [];
        for (var k = 1; k < ogg.length; k++) { off[k] = out.length; out += k + " 0 obj\n" + ogg[k] + "\nendobj\n"; }
        var xref = out.length;
        out += "xref\n0 " + ogg.length + "\n0000000000 65535 f \n";
        for (k = 1; k < ogg.length; k++) out += ("0000000000" + off[k]).slice(-10) + " 00000 n \n";
        out += "trailer\n<< /Size " + ogg.length + " /Root 1 0 R /Info " + info + " 0 R >>\nstartxref\n" + xref + "\n%%EOF\n";
        return out;
      }
    };
    return api;
  }
  function blob(testo) {
    var b = new Uint8Array(testo.length);
    for (var i = 0; i < testo.length; i++) b[i] = testo.charCodeAt(i) & 255;
    return new Blob([b], { type: "application/pdf" });
  }
  window.GPDF = {
    nuovo: nuovo, larghezza: larghezza, blob: blob,
    scarica: function (nome, testo) { (window.G && G.scaricaBlob ? G.scaricaBlob : function () {})(nome, blob(testo)); }
  };
})();
