/* Forno Vesuvio - la pizza in 3D vero (WebGL con three.js r128).
   Ogni foto (impasto, sugo, ogni pezzo) diventa una superficie illuminata: dalla foto ricaviamo qui, nel browser,
   una mappa di rilievo (normal map), così la luce da sinistra accende i bordi, il sugo e la mozzarella luccicano
   e quando la pizza si inclina col dito o col mouse la luce cambia davvero. Ombre di contatto morbide sotto ogni pezzo,
   pezzi che cadono dall'alto verso chi guarda, si trascinano, si spostano e si tolgono col dito.
   All'Inforna la pala porta la pizza nella bocca del forno (foto vera) e la riporta fuori cotta, con la mozzarella fusa.
   Se WebGL o three.js mancano resta la versione di pizza.js. Con movimento ridotto tutto arriva subito. */
(function () {
  "use strict";
  if (!window.THREE || !window.FVPizza || !FVPizza._) return;
  var T = THREE, P = FVPizza._, DIR = FVPizza.DIR, fermo = FVPizza.fermo, vibra = FVPizza.vibra;
  function webgl() { try { var c = document.createElement("canvas"); return !!(window.WebGLRenderingContext && (c.getContext("webgl") || c.getContext("experimental-webgl"))); } catch (e) { return false; } }
  if (!webgl()) return;

  var FUSI = { fiordilatte: ["fusofiordilatte", 5], senzalattosio: ["fusofiordilatte", 5], bufala: ["fusobufala", 4], provola: ["fusoprovola", 5] };
  var ROUGH = { fiordilatte: .45, bufala: .4, provola: .5, ricotta: .6, stracciatella: .4, burrata: .42, olive: .3, pomodorini: .32, pesto: .35, acciughe: .35, tonno: .55, capperi: .4 };
  var LUCE = new T.Vector2(.55, -.62).normalize(); // direzione dell'ombra sullo schermo (luce da sinistra, in alto)
  var LIVELLO = { c: 10, t: 20, u: 30, f: 40 }, QUOTA = { c: .004, t: .01, u: .018, f: .024 };

  // ---------- texture: foto + rilievo + ombra morbida, preparate una volta sola ----------
  var cache = {};
  function canvas(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rilievo(im, max, forza, soloLuce) {
    var s = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight)), w = Math.max(4, Math.round(im.naturalWidth * s)), h = Math.max(4, Math.round(im.naturalHeight * s));
    var c = canvas(w, h), g = c.getContext("2d"); g.drawImage(im, 0, 0, w, h);
    var d = g.getImageData(0, 0, w, h).data, H = new Float32Array(w * h), H2 = new Float32Array(w * h);
    for (var i = 0; i < w * h; i++) { var a = soloLuce ? 1 : d[i * 4 + 3] / 255, l = (d[i * 4] * .3 + d[i * 4 + 1] * .59 + d[i * 4 + 2] * .11) / 255; H[i] = a * (soloLuce ? l : .62 + .38 * l); }
    // ammorbidisce: bordi arrotondati, non taglienti
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) {
      var t = 0, n = 0;
      for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) { var xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < w && yy < h) { t += H[yy * w + xx]; n++; } }
      H2[y * w + x] = t / n;
    }
    var out = g.createImageData(w, h), o = out.data;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) {
      var k = y * w + x, gx = H2[y * w + Math.min(w - 1, x + 1)] - H2[y * w + Math.max(0, x - 1)], gy = H2[Math.min(h - 1, y + 1) * w + x] - H2[Math.max(0, y - 1) * w + x];
      var nx = -gx * forza, ny = gy * forza, l2 = Math.sqrt(nx * nx + ny * ny + 1);
      o[k * 4] = (nx / l2 * .5 + .5) * 255; o[k * 4 + 1] = (ny / l2 * .5 + .5) * 255; o[k * 4 + 2] = (1 / l2 * .5 + .5) * 255; o[k * 4 + 3] = 255;
    }
    g.putImageData(out, 0, 0);
    return new T.CanvasTexture(c);
  }
  function ombra(im) {
    // sagoma scura sfocata (rimpicciolita e riallargata: sfocatura che funziona anche su Safari)
    var S = 96, p = 14, c = canvas(S + p * 2, S + p * 2), g = c.getContext("2d"), r = Math.min(S / im.naturalWidth, S / im.naturalHeight);
    var w = im.naturalWidth * r, h = im.naturalHeight * r;
    var m = canvas(S + p * 2, S + p * 2), gm = m.getContext("2d");
    gm.drawImage(im, p + (S - w) / 2, p + (S - h) / 2, w, h);
    gm.globalCompositeOperation = "source-in"; gm.fillStyle = "#fff"; gm.fillRect(0, 0, m.width, m.height);
    var small = canvas(Math.ceil(m.width / 5), Math.ceil(m.height / 5)), gs = small.getContext("2d");
    gs.imageSmoothingQuality = "high"; gs.drawImage(m, 0, 0, small.width, small.height);
    g.imageSmoothingQuality = "high"; g.globalAlpha = .75; g.drawImage(small, 0, 0, c.width, c.height);
    var mid = canvas(Math.ceil(m.width / 2.2), Math.ceil(m.height / 2.2)); mid.getContext("2d").drawImage(m, 0, 0, mid.width, mid.height);
    g.globalAlpha = .55; g.drawImage(mid, 0, 0, c.width, c.height);
    var t = new T.CanvasTexture(c); t.userData = { pad: (S + p * 2) / S };
    return t;
  }
  function carica(nome, opz) {
    opz = opz || {};
    var key = nome + (opz.soloLuce ? "#l" : "");
    if (cache[key]) return cache[key];
    cache[key] = new Promise(function (ok) {
      var im = new Image(); im.decoding = "async";
      im.onload = function () {
        var map = new T.Texture(im); map.encoding = T.sRGBEncoding; map.needsUpdate = true; map.anisotropy = 4;
        var r = { map: map, w: im.naturalWidth, h: im.naturalHeight, img: im };
        r.normal = rilievo(im, opz.max || 128, (opz.forza || 6) * (opz.max ? 1 : .6), opz.soloLuce);
        if (opz.ombra !== false && !opz.soloLuce) r.ombra = ombra(im);
        ok(r);
      };
      im.onerror = function () { ok(null); };
      im.src = DIR + nome;
    });
    return cache[key];
  }

  // ---------- la scena ----------
  function crea(box, opz) {
    opz = opz || {};
    var scena = box.closest(".f-scena") || box.parentNode;
    scena.classList.add("f-3d");
    box.innerHTML = "";
    var renderer;
    try { renderer = new T.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" }); } catch (e) { scena.classList.remove("f-3d"); return FVPizza.crea(box, opz); }
    renderer.setPixelRatio(Math.min(innerWidth < 700 ? 1.75 : 2, window.devicePixelRatio || 1));
    renderer.outputEncoding = T.sRGBEncoding;
    renderer.setClearColor(0x000000, 0);
    var cv = renderer.domElement; cv.className = "f-cv"; cv.setAttribute("aria-hidden", "true");
    box.appendChild(cv);
    var fotoForno = document.createElement("img"); fotoForno.className = "f-forno-foto"; fotoForno.alt = ""; fotoForno.decoding = "async";
    fotoForno.src = DIR + (innerWidth > 900 ? "forno-bocca.webp" : "forno-bocca-900.webp");
    scena.insertBefore(fotoForno, scena.firstChild);
    var vapore = document.createElement("div"); vapore.className = "pzv-vapore f-vapore3d"; vapore.innerHTML = "<i></i><i></i><i></i><i></i>"; box.appendChild(vapore);

    var scene = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, .1, 50);
    scene.add(new T.HemisphereLight(0xfff6ea, 0x3b2a1e, .52));
    var sole = new T.DirectionalLight(0xfff1df, .78); sole.position.set(-1.3, 1.1, 2.4); scene.add(sole);
    var riflesso = new T.PointLight(0xffffff, .18, 8); riflesso.position.set(-.6, .9, 2.2); scene.add(riflesso);

    var piano = new T.PlaneGeometry(1, 1);
    function mat(o) { var m = new T.MeshStandardMaterial(Object.assign({ transparent: true, depthTest: false, depthWrite: false, metalness: 0, roughness: .7 }, o)); return m; }
    function mesh(m, ord) { var x = new T.Mesh(piano, m); x.renderOrder = ord || 0; return x; }

    // tavolo di legno infarinato
    var tavolo = mesh(mat({ roughness: .86, transparent: true }), 0); tavolo.scale.set(16, 9, 1); tavolo.position.z = -.03; scene.add(tavolo);
    carica(innerWidth > 900 ? "tavolo-1600.webp" : "tavolo-800.webp", { soloLuce: true, max: 512, forza: 3 }).then(function (r) {
      if (!r) return; tavolo.material.map = r.map; tavolo.material.normalMap = r.normal; tavolo.material.normalScale = new T.Vector2(.5, .5);
      r.map.wrapS = r.map.wrapT = T.ClampToEdgeWrapping; tavolo.material.needsUpdate = true; adatta(); sporca();
    });

    var piatto = new T.Group(); scene.add(piatto);
    var giro = new T.Group(); piatto.add(giro);
    var sopra = new T.Group(); giro.add(sopra);
    // ombra della pizza sul tavolo
    var co = canvas(128, 128), gco = co.getContext("2d"), grad = gco.createRadialGradient(64, 64, 34, 64, 64, 64);
    grad.addColorStop(0, "rgba(0,0,0,.75)"); grad.addColorStop(.6, "rgba(0,0,0,.42)"); grad.addColorStop(1, "rgba(0,0,0,0)"); gco.fillStyle = grad; gco.fillRect(0, 0, 128, 128);
    var ombraPizza = new T.Mesh(piano, new T.MeshBasicMaterial({ map: new T.CanvasTexture(co), transparent: true, depthTest: false, depthWrite: false, opacity: .62 }));
    ombraPizza.renderOrder = 1; ombraPizza.scale.set(2.36, 2.36, 1); ombraPizza.position.set(.05, -.08, -.01); piatto.add(ombraPizza);
    // pala (sotto la pizza)
    var pala = mesh(mat({ roughness: .8, opacity: 0 }), 1.5); pala.visible = false; piatto.add(pala);
    carica("pala.webp", { max: 256, forza: 2, ombra: false }).then(function (r) { if (!r) return; pala.material.map = r.map; pala.material.normalMap = r.normal; var hh = 2.45 * r.h / r.w; pala.scale.set(2.45, hh, 1); pala.position.set(0, -(hh / 2) + 1.02, -.005); pala.userData.h = hh; pala.material.needsUpdate = true; });
    // impasto crudo e cotto
    var crudo = mesh(mat({ roughness: .85 }), 2), cotto = mesh(mat({ roughness: .8, opacity: 0 }), 3), crusca = mesh(mat({ roughness: .9, opacity: 0 }), 4);
    crudo.scale.set(2, 2, 1); cotto.scale.set(2.06, 2.06, 1); crusca.scale.set(1.84, 1.84, 1); giro.add(crudo); giro.add(cotto); giro.add(crusca);
    function texDisco(m, nome, forza) { return carica(nome, { max: 512, forza: forza || 7, ombra: false }).then(function (r) { if (!r) return; m.material.map = r.map; m.material.normalMap = r.normal; m.material.normalScale = new T.Vector2(1, 1); m.material.needsUpdate = true; sporca(); }); }
    texDisco(crudo, "impasto-1000.webp", 6);
    var nomeCotto = "";
    function impostaCotto(n) { if (n === nomeCotto) return; nomeCotto = n; texDisco(cotto, n, 8); }
    impostaCotto("cotto-1000.webp");
    // sugo o crema (rivelato a spirale con una maschera), olio
    var sugo = mesh(mat({ roughness: .42, alphaTest: .01 }), 5); sugo.scale.set(1.9, 1.9, 1); sugo.position.z = .002; sopra.add(sugo);
    var maschera = canvas(256, 256), gm = maschera.getContext("2d"), tm = new T.CanvasTexture(maschera); gm.fillStyle = "#fff"; gm.fillRect(0, 0, 256, 256); sugo.material.alphaMap = tm;
    var co2 = canvas(128, 128), go2 = co2.getContext("2d"), g2 = go2.createRadialGradient(56, 52, 4, 64, 64, 64); g2.addColorStop(0, "rgba(255,238,170,.85)"); g2.addColorStop(.7, "rgba(226,178,72,.45)"); g2.addColorStop(1, "rgba(226,178,72,0)"); go2.fillStyle = g2; go2.fillRect(0, 0, 128, 128);
    var olio = mesh(mat({ map: new T.CanvasTexture(co2), roughness: .18, opacity: 0 }), 6); olio.scale.set(1.5, 1.5, 1); olio.position.z = .003; sopra.add(olio);
    var strati = { c: new T.Group(), t: new T.Group(), u: new T.Group(), f: new T.Group() };
    ["c", "t", "u", "f"].forEach(function (k) { sopra.add(strati[k]); });
    // linea della metà e metà, tagli a spicchi
    var linea = new T.Mesh(piano, new T.MeshBasicMaterial({ color: 0xfff7ea, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); linea.renderOrder = 50; linea.scale.set(.012, 1.62, 1); linea.position.z = .03; sopra.add(linea);
    var tagli = []; for (var ti = 0; ti < 4; ti++) { var tg = new T.Mesh(piano, new T.MeshBasicMaterial({ color: 0x3a1806, transparent: true, opacity: 0, depthTest: false, depthWrite: false })); tg.renderOrder = 51; tg.scale.set(.006, 1.9, 1); tg.rotation.z = ti * Math.PI / 4; tg.position.z = .032; giro.add(tg); tagli.push(tg); }
    // superficie per toccare la pizza (non si vede)
    var tocco = new T.Mesh(new T.PlaneGeometry(2.2, 2.2), new T.MeshBasicMaterial({ visible: false })); giro.add(tocco);

    // ---------- misure e camera ----------
    var W = 1, H = 1, piccolo = innerWidth < 700;
    function adatta() {
      var r = scena.getBoundingClientRect(); W = Math.max(50, r.width); H = Math.max(50, r.height);
      renderer.setSize(W, H, false); cv.style.width = W + "px"; cv.style.height = H + "px";
      cam.aspect = W / H;
      var basso = parseFloat(getComputedStyle(scena).getPropertyValue("--riserva")) || 0, alto = 34;
      var disp = Math.min(W * .9, (H - basso - alto) * .9), frac = disp / Math.min(W, H);
      var visH = 2 / (disp / H);
      cam.position.set(0, 0, visH / 2 / Math.tan(cam.fov * Math.PI / 360));
      cam.lookAt(0, 0, 0); cam.updateProjectionMatrix();
      var wpp = visH / H; base.y = ((H / 2) - (alto + (H - basso - alto) / 2)) * wpp; piatto.position.y = base.y + spost.y;
      tavolo.scale.set(visH * cam.aspect * 1.3, visH * 1.3, 1);
      sporca();
      return frac;
    }
    var base = { y: 0 }, spost = { y: 0 };
    var ro = window.ResizeObserver ? new ResizeObserver(function () { adatta(); }) : null;
    if (ro) ro.observe(scena); else window.addEventListener("resize", adatta);

    // ---------- ciclo di disegno: solo quando serve ----------
    var animi = [], raf = 0, inclin = { x: 0, y: 0, tx: 0, ty: 0 }, spin = { v: 0 };
    function sporca() { if (!raf) raf = requestAnimationFrame(frame); }
    function anima(dur, fn, fine, rit) { var a = { t0: performance.now() + (rit || 0), dur: dur, fn: fn, fine: fine }; animi.push(a); sporca(); return a; }
    function frame(now) {
      raf = 0;
      var vive = false;
      animi = animi.filter(function (a) {
        var k = (now - a.t0) / a.dur;
        if (k < 0) { vive = true; return true; }
        if (k >= 1) { a.fn(1); if (a.fine) a.fine(); return false; }
        a.fn(k); vive = true; return true;
      });
      // inclinazione morbida verso il puntatore
      inclin.x += (inclin.tx - inclin.x) * .12; inclin.y += (inclin.ty - inclin.y) * .12;
      if (Math.abs(inclin.tx - inclin.x) > .0005 || Math.abs(inclin.ty - inclin.y) > .0005) vive = true;
      piatto.rotation.x = inclin.x + forno.rx; piatto.rotation.y = inclin.y;
      if (!trasc && Math.abs(spin.v) > .0004 && !fermo()) { giro.rotation.z += spin.v; spin.v *= .88; vive = true; aggiornaOmbre(); }
      // la luce "riflesso" segue l'inclinazione: il lucido scivola su sugo e mozzarella
      riflesso.position.set(-.6 + inclin.y * 3, .9 - inclin.x * 3, 2.2);
      if (cv.style.opacity !== "0") renderer.render(scene, cam);
      cv.dataset.pezzi = posati.length; cv.dataset.uscita = posati.filter(function (p) { return p.g === "u" || (p.g === "f" && P.inUscita(p.id)); }).length; cv.dataset.cotta = cotta ? "1" : "0";
      if (vive || trasc) raf = requestAnimationFrame(frame);
    }

    // ---------- pezzi ----------
    var gruppi = {}, posati = [], via = {}, spostati = {}, caduta = null, stato = null, cotta = false, inCorso = false, nCont = 0;
    function lmesh(tex, ord, rough, colore) {
      var m = mat({ map: tex.map, normalMap: tex.normal, normalScale: new T.Vector2(1.1, 1.1), roughness: rough, color: colore || 0xffffff, alphaTest: .02 });
      return mesh(m, ord);
    }
    function ombraMesh(tex, ord) {
      var m = new T.MeshBasicMaterial({ color: 0x1a0c04, alphaMap: tex.ombra, transparent: true, opacity: .5, depthTest: false, depthWrite: false });
      var o = new T.Mesh(piano, m); o.renderOrder = ord; return o;
    }
    function dirOmbra() { var a = -giro.rotation.z, c = Math.cos(a), s = Math.sin(a); return { x: LUCE.x * c - LUCE.y * s, y: LUCE.x * s + LUCE.y * c }; }
    function posaOmbra(p) {
      var d = dirOmbra(), z = p.z, k = .014 + z * .32;
      p.om.position.set(p.mesh.position.x + d.x * k, p.mesh.position.y + d.y * k, p.mesh.position.z - .0005);
      var sc = 1 + z * .7; p.om.scale.set(p.sx * sc * p.om.userData.pad, p.sy * sc * p.om.userData.pad, 1); p.om.rotation.z = p.mesh.rotation.z;
      p.om.material.opacity = p.vis * .5 / (1 + z * 5);
    }
    function aggiornaOmbre() { posati.forEach(posaOmbra); }
    function imposta(p) {
      p.mesh.position.set(p.x, -p.y, QUOTA[p.g] + p.z); p.mesh.material.opacity = p.vis;
      if (p.fuso) { p.fuso.position.copy(p.mesh.position); p.fuso.position.z += .0004; }
      var sk = 1 + p.z * .9; p.mesh.scale.set(p.sx * sk, p.sy * sk, 1);
      posaOmbra(p);
    }
    function chiave(id, lato) { return id + "@" + lato; }
    function creaPezzi(id, lato, s, animo, rit) {
      var k = chiave(id, lato), g = P.strato(id);
      if (id === "origano" || id === "olio") return creaTocco(id, lato, animo, rit);
      if (!P.FOTO[id]) return Promise.resolve(0);
      var R = P.rng((g === "c" ? "c-" : "t-") + id + lato), nuovi = P.sparsi(id, P.quanti(id, s, lato), posati, R, g === "u" ? "u" : g, lato);
      // si posano dove li hai lasciati: i più vicini al punto vanno proprio lì, poi gli altri in ordine di distanza
      var cd = caduta && caduta.id === id ? caduta : null; caduta = null;
      if (cd) {
        nuovi.sort(function (a, b) { return Math.hypot(a.x - cd.x, a.y - cd.y) - Math.hypot(b.x - cd.x, b.y - cd.y); });
        nuovi.slice(0, Math.min(2, nuovi.length)).forEach(function (q, i) { q.x = cd.x + (i ? (R() - .5) * .14 : 0); q.y = cd.y + (i ? (R() - .5) * .14 : 0); });
      }
      var nomi = nuovi.map(function (q) { return id + "-" + q.f + ".webp"; });
      var fz = FUSI[id];
      return Promise.all(nomi.map(function (n) { return carica(n, { forza: 5 }); }).concat(fz ? nuovi.map(function (q, i) { return carica(fz[0] + "-" + (1 + (i % fz[1])) + ".webp", { forza: 4, ombra: false }); }) : [])).then(function (tex) {
        if (!stato || !gruppi[k] || gruppi[k].tok !== tok) return 0;
        var gr = gruppi[k];
        nuovi.forEach(function (q, i) {
          var tx = tex[i]; if (!tx) return;
          var pk = k + "#" + i; if (via[pk]) return;
          if (spostati[pk]) { q.x = spostati[pk].x; q.y = spostati[pk].y; }
          var side = q.d * 2 * q.sc, asp = tx.w / tx.h, sx = side * Math.min(1, asp), sy = side * Math.min(1, 1 / asp);
          var tint = .93 + (P.rng(pk)() * .1), col = new T.Color(tint, tint * (.98 + P.rng(pk + "c")() * .03), tint * (.95 + P.rng(pk + "d")() * .05));
          var ord = LIVELLO[g] * 1000 + (++nCont % 900);
          var m = lmesh(tx, ord + .5, ROUGH[id] || .62, col), om = ombraMesh(tx, ord);
          om.userData.pad = tx.ombra.userData.pad;
          m.rotation.z = -q.rot * Math.PI / 180; if (q.fl) sx = -sx;
          var p = { id: id, lato: lato, k: k, pk: pk, i: i, g: g, x: q.x, y: q.y, z: 0, vis: 1, sx: sx, sy: sy, mesh: m, om: om, d: q.d };
          if (fz && tex[nuovi.length + i]) {
            var tf = tex[nuovi.length + i], s2 = side * 1.22, a2 = tf.w / tf.h;
            p.fuso = lmesh(tf, ord + .6, .32, col); p.fuso.material.opacity = cotta ? 1 : 0; p.fuso.userData.s = { x: s2 * Math.min(1, a2), y: s2 * Math.min(1, 1 / a2) };
            p.fuso.scale.set(p.fuso.userData.s.x * (cotta ? 1.1 : 1), p.fuso.userData.s.y * (cotta ? 1.1 : 1), 1); p.fuso.rotation.z = m.rotation.z;
            if (cotta) m.material.opacity = 0;
            strati[g].add(p.fuso);
          }
          m.userData.p = p;
          strati[g].add(om); strati[g].add(m);
          gr.pezzi.push(p); posati.push(p); imposta(p);
          if (cotta && fz) { m.visible = false; }
          if (animo) cade(p, rit + (cd ? Math.hypot(q.x - cd.x, q.y - cd.y) * 420 : i * Math.min(42, 520 / nuovi.length)) + Math.random() * 30);
        });
        sporca(); return nuovi.length;
      });
    }
    function creaTocco(id, lato, animo, rit) {
      var k = chiave(id, lato), nome = id === "origano" ? "origano.webp" : null;
      var gr = gruppi[k];
      var fatto = function (tex) {
        if (!gruppi[k] || gruppi[k].tok !== gr.tok) return 0;
        var m;
        if (tex) { m = lmesh(tex, LIVELLO.u * 1000 + 950, .7); m.scale.set(1.62, 1.62, 1); }
        else { m = mesh(mat({ map: olio.material.map, roughness: .12, opacity: .0 }), LIVELLO.u * 1000 + 960); m.scale.set(1.25, 1.25, 1); }
        m.position.z = .028;
        if (lato) { m.scale.x *= .5; m.position.x = lato * .4; }
        var p = { id: id, lato: lato, k: k, pk: k + "#0", g: "u", tocco: true, mesh: m, z: 0, vis: 1 };
        strati.f.add(m); gr.pezzi.push(p);
        var fin = id === "olio" ? .75 : 1;
        if (animo) anima(700, function (t) { m.material.opacity = t * fin; }, null, rit); else m.material.opacity = fin;
        sporca(); return 1;
      };
      if (nome) return carica(nome, { forza: 2, ombra: false }).then(fatto);
      return Promise.resolve(fatto(null));
    }
    // caduta in prospettiva: parte vicino a chi guarda (in alto, grande), con la gravità, un piccolo rimbalzo
    function cade(p, rit) {
      var x1 = p.x, y1 = p.y, dx = (p.x * .35) + (Math.random() - .5) * .1, dy = (p.y * .35) - .25, r0 = p.mesh.rotation.z, w = (Math.random() - .5) * 1.4;
      p.z = 1.6; p.vis = 0; imposta(p);
      anima(640, function (t) {
        var g = t < .72 ? t / .72 : 1;
        p.z = t < .72 ? 1.6 * (1 - g * g) : .045 * Math.sin((t - .72) / .28 * Math.PI) * (1 - (t - .72) / .28);
        p.x = x1 + dx * (1 - g) * (1 - g); p.y = y1 + dy * (1 - g) * (1 - g);
        p.vis = Math.min(1, t * 4); p.mesh.rotation.z = r0 + w * (1 - g);
        imposta(p);
      }, function () { p.x = x1; p.y = y1; p.z = 0; p.vis = 1; p.mesh.rotation.z = r0; imposta(p); }, rit);
    }
    function vola(p, poi) {
      if (p.tocco) { var m0 = p.mesh.material.opacity; anima(300, function (t) { p.mesh.material.opacity = m0 * (1 - t); }, poi); return; }
      var z0 = p.z, v0 = p.vis;
      anima(320, function (t) { p.z = z0 + t * .9; p.vis = v0 * (1 - t); imposta(p); if (p.fuso) p.fuso.material.opacity = Math.min(p.fuso.material.opacity, 1 - t); }, poi);
    }
    function togliMesh(p) {
      [p.mesh, p.om, p.fuso].forEach(function (m) { if (m && m.parent) { m.parent.remove(m); m.material.dispose(); } });
      posati = posati.filter(function (x) { return x !== p; });
    }
    function leva(k, animo) {
      var gr = gruppi[k]; if (!gr) return; delete gruppi[k];
      gr.pezzi.forEach(function (p, i) {
        posati = posati.filter(function (x) { return x !== p; });
        if (animo && !fermo()) setTimeout(function () { vola(p, function () { togliMesh(p); }); }, i * 16); else togliMesh(p);
      });
      Object.keys(via).forEach(function (pk) { if (pk.indexOf(k + "#") === 0) delete via[pk]; });
      Object.keys(spostati).forEach(function (pk) { if (pk.indexOf(k + "#") === 0) delete spostati[pk]; });
      sporca();
    }
    var tok = 0;
    function voluti(s, conUscita) {
      var o = {};
      if (s.formaggio && P.FORMAGGIO_N[s.formaggio]) o[chiave(s.formaggio, 0)] = "f";
      P.meta(s).forEach(function (m) { P.ordinati(m.lista).forEach(function (id) { if (P.inUscita(id) && !conUscita) return; o[chiave(id, m.lato)] = (s.q || {})[id] || "normale"; }); });
      return o;
    }
    function allinea(s, animo, rit, conUscita) {
      var vuoi = voluti(s, conUscita), agg = 0;
      Object.keys(gruppi).forEach(function (k) { if (vuoi[k] !== gruppi[k].q) leva(k, animo); });
      Object.keys(vuoi).sort(function (a, b) { return P.ordine().indexOf(a.split("@")[0]) - P.ordine().indexOf(b.split("@")[0]); }).forEach(function (k) {
        if (gruppi[k]) return;
        gruppi[k] = { q: vuoi[k], pezzi: [], tok: tok };
        var id = k.split("@")[0], lato = +k.split("@")[1];
        creaPezzi(id, lato, s, animo, rit);
        rit += animo ? (P.FORMAGGIO_N[id] ? 260 : 160) : 0; agg++;
      });
      return agg;
    }

    // ---------- sugo a spirale ----------
    var salsaOra = null;
    function stendi(nome, animo, rit) {
      if (!nome) { anima(animo ? 420 : 1, function (t) { sugo.material.opacity = 1 - t; }, function () { sugo.visible = false; }, rit); return 0; }
      carica(nome, { max: 512, forza: 9, ombra: false }).then(function (r) {
        if (!r) return;
        sugo.visible = true; sugo.material.opacity = 1; sugo.material.map = r.map; sugo.material.normalMap = r.normal; sugo.material.normalScale = new T.Vector2(1.3, 1.3); sugo.material.needsUpdate = true;
        if (!animo || fermo()) { gm.fillStyle = "#fff"; gm.fillRect(0, 0, 256, 256); tm.needsUpdate = true; sporca(); return; }
        var c = 128, Rm = 118, giri = 3.4, larg = Rm / giri * 1.5;
        anima(1150, function (k) {
          var e = 1 - Math.pow(1 - k, 2.2), th = e * giri * Math.PI * 2;
          gm.fillStyle = "#000"; gm.fillRect(0, 0, 256, 256); gm.strokeStyle = "#fff"; gm.fillStyle = "#fff"; gm.lineCap = "round"; gm.lineJoin = "round"; gm.lineWidth = larg;
          gm.beginPath(); gm.moveTo(c, c);
          for (var a = 0; a <= th; a += .12) { var rr = Rm * a / (giri * Math.PI * 2); gm.lineTo(c + Math.cos(a) * rr, c + Math.sin(a) * rr); }
          gm.stroke();
          if (k > .82) { gm.beginPath(); gm.arc(c, c, Rm * 1.2 * (k - .82) / .18 + 1, 0, 7); gm.fill(); }
          tm.needsUpdate = true;
        }, null, rit);
      });
      return 820;
    }

    // ---------- aggiorna dallo stato dell'app ----------
    var COLORI = { classico: [1, 1, 1], integrale: [.88, .76, .62], multicereali: [.82, .7, .56], canapa: [.76, .64, .5], senzaglutine: [1.03, .97, .86] };
    function aggiorna(s, animo) {
      s = FV.normalizza(s); stato = s; tok++;
      Object.keys(gruppi).forEach(function (k) { gruppi[k].tok = tok; });
      animo = animo && !fermo();
      var m = (FV.trova(FV.COMPONI.misure, s.misura) || { scala: 1 }).scala;
      if (Math.abs(piatto.scale.x - m) > .001) { var m0 = piatto.scale.x; anima(animo ? 520 : 1, function (t) { var e = 1 - Math.pow(1 - t, 3), v = m0 + (m - m0) * e; piatto.scale.set(v, v, v); }); }
      var cc = COLORI[s.impasto] || COLORI.classico;
      [crudo, cotto].forEach(function (x) { x.material.color.setRGB(cc[0], cc[1], cc[2]); });
      if ((s.impasto === "integrale" || s.impasto === "multicereali") && !crusca.material.map) carica("crusca.webp", { forza: 2, ombra: false }).then(function (r) { if (r) { crusca.material.map = r.map; crusca.material.needsUpdate = true; sporca(); } });
      crusca.material.opacity = s.impasto === "integrale" || s.impasto === "multicereali" ? .85 : 0;
      impostaCotto(s.bordo === "ripieno" ? "ripieno-1000.webp" : "cotto-1000.webp");
      var firma = s.salsa + s.formaggio + JSON.stringify(voluti(s, false)) + s.meta;
      var rit = 0;
      if (cotta && firma !== ultimaFirma) rit = scuoci(animo);
      ultimaFirma = firma;
      if (s.salsa !== salsaOra) { rit += stendi(P.BASE[s.salsa] || null, animo, rit); salsaOra = s.salsa; }
      olio.material.opacity = s.salsa === "bianca" ? .55 : 0;
      linea.material.opacity = s.meta ? .7 : 0;
      tagli.forEach(function (x) { x.material.opacity = cotta && s.cottura === "tagliata" ? .35 : 0; });
      if (s.cottura === "bencotta") cotto.material.color.multiplyScalar(.86);
      var n0 = Object.keys(gruppi).length, agg = allinea(s, animo, rit, cotta);
      if (animo && agg) vibra(8); else if (animo && Object.keys(gruppi).length < n0) vibra(5);
      sporca();
    }
    var ultimaFirma = "";

    // ---------- cottura ----------
    var forno = { rx: 0 };
    function cuoci(subito) {
      cotta = true;
      var fai = function (t) {
        crudo.material.opacity = 1 - t; cotto.material.opacity = t;
        var sc = 1 - .14 * t * (stato && stato.bordo === "ripieno" ? 1.25 : 1); sopra.scale.set(sc, sc, 1);
        posati.forEach(function (p) {
          if (p.fuso) { p.mesh.material.opacity = 1 - t; p.fuso.material.opacity = t; var k = 1 + .1 * t, b = p.fuso.userData.s; p.fuso.scale.set(b.x * k, b.y * k, 1); }
          else if (!p.tocco) { var c0 = p.mesh.userData.c0 || (p.mesh.userData.c0 = p.mesh.material.color.clone()); p.mesh.material.color.copy(c0).lerp(new T.Color(.95, .9, .82), t * .12); }
        });
        tagli.forEach(function (x) { x.material.opacity = stato && stato.cottura === "tagliata" ? .35 * t : 0; });
      };
      if (subito) fai(1); else anima(900, fai);
    }
    function scuoci(animo) {
      if (!cotta) return 0;
      cotta = false; inCorso = false;
      Object.keys(gruppi).forEach(function (k) { if (P.inUscita(k.split("@")[0])) leva(k, animo); });
      var fai = function (t) {
        crudo.material.opacity = t; cotto.material.opacity = 1 - t; var sc = .86 + .14 * t; sopra.scale.set(sc, sc, 1);
        posati.forEach(function (p) { if (p.fuso) { p.mesh.visible = true; p.mesh.material.opacity = t; p.fuso.material.opacity = 1 - t; } else if (!p.tocco && p.mesh.userData.c0) p.mesh.material.color.copy(p.mesh.userData.c0); });
        tagli.forEach(function (x) { x.material.opacity = 0; });
      };
      if (animo) anima(380, fai); else fai(1);
      return animo ? 380 : 0;
    }
    function inforna(fatto) {
      if (cotta || inCorso) { if (fatto && cotta) fatto(); return; }
      var fine = function () { allinea(stato, !fermo(), 0, true); };
      if (fermo()) { cuoci(true); fine(); sporca(); if (fatto) fatto(); return; }
      inCorso = true; vibra([12, 60, 12]);
      var hh = pala.userData.h || 4.2;
      pala.visible = true;
      // 1. la pala entra da sotto e si mette sotto la pizza
      anima(480, function (t) { var e = 1 - Math.pow(1 - t, 3); pala.material.opacity = Math.min(1, t * 2); pala.position.y = -(hh / 2) + 1.02 - (1 - e) * 2.6; });
      // 2. la pizza va verso la bocca del forno: si vede di taglio, entra, il tavolo lascia il posto al forno
      var yB = 0;
      anima(760, function (t) {
        var e = t * t * (3 - 2 * t);
        if (t === 0 || !yB) yB = boccaY();
        forno.rx = -1.02 * e; spost.y = yB * e; piatto.position.y = base.y + spost.y; piatto.position.z = -2.4 * e * e;
        var s = 1 - .5 * e; giro.scale.set(s, s, 1); pala.scale.set(2.45 * s, hh * s, 1);
        tavolo.material.opacity = 1 - e; ombraPizza.material.opacity = .62 * (1 - e);
        scena.style.setProperty("--forno", String(e));
      }, null, 500);
      anima(260, function (t) { cv.style.opacity = String(1 - t); }, null, 1100);
      setTimeout(function () { scena.classList.add("in-forno"); }, 500);
      // mentre la pizza è nel forno (non si vede) si preparano le foto degli ingredienti a crudo: all'uscita niente scatti
      setTimeout(function () {
        P.meta(stato).forEach(function (m) { m.lista.forEach(function (id) { if (P.inUscita(id) && P.FOTO[id]) for (var i = 1; i <= P.FOTO[id][0]; i++) carica(id + "-" + i + ".webp", { forza: 5 }); }); });
      }, 1120);
      setTimeout(function () { cuoci(true); }, 1400);
      // 3. esce cotta
      anima(240, function (t) { cv.style.opacity = String(t); }, null, 2000);
      anima(780, function (t) {
        var e = 1 - t * t * (3 - 2 * t);
        forno.rx = -1.02 * e; spost.y = yB * e; piatto.position.y = base.y + spost.y; piatto.position.z = -2.4 * e * e;
        var s = 1 - .5 * e; giro.scale.set(s, s, 1); pala.scale.set(2.45 * s, hh * s, 1);
        tavolo.material.opacity = 1 - e; ombraPizza.material.opacity = .62 * (1 - e);
        scena.style.setProperty("--forno", String(e));
      }, function () { scena.classList.remove("in-forno"); }, 2050);
      anima(520, function (t) { var e = t * t; pala.position.y = -(hh / 2) + 1.02 - e * 2.8; pala.material.opacity = 1 - t; }, function () { pala.visible = false; }, 2900);
      setTimeout(function () { vibra(14); vapore.classList.remove("su"); void vapore.offsetWidth; vapore.classList.add("su"); }, 2850);
      setTimeout(function () { fine(); }, 3250);
      setTimeout(function () { inCorso = false; if (fatto) fatto(); }, 3600);
      setTimeout(function () { vapore.classList.remove("su"); }, 5600);
    }
    // altezza (in coordinate del mondo) della bocca del forno nella foto: centro orizzontale, al 64% dell'altezza
    function boccaY() {
      var v = new T.Vector3(0, -(.64 * 2 - 1), .5).unproject(cam), dir = v.sub(cam.position).normalize(), d = (-2.4 - cam.position.z) / dir.z;
      return cam.position.y + dir.y * d - base.y;
    }

    // ---------- tocco: inclinare, girare, prendere i pezzi ----------
    var ray = new T.Raycaster(), ndc = new T.Vector2(), trasc = null;
    function locale(cx, cy, gruppo) {
      var r = cv.getBoundingClientRect();
      ndc.set(((cx - r.left) / r.width) * 2 - 1, -((cy - r.top) / r.height) * 2 + 1);
      ray.setFromCamera(ndc, cam);
      var hit = ray.intersectObject(tocco)[0]; if (!hit) return null;
      var p = (gruppo || sopra).worldToLocal(hit.point.clone());
      return { x: p.x, y: -p.y };
    }
    function pezzoSotto(cx, cy) {
      var l = locale(cx, cy); if (!l) return null;
      for (var i = posati.length - 1; i >= 0; i--) {
        var p = posati[i]; if (p.tocco || p.vis < .5) continue;
        if (Math.hypot(l.x - p.x, l.y - p.y) < Math.max(.05, Math.abs(p.sx) * .42)) return p;
      }
      return null;
    }
    function dentro(cx, cy) { var l = locale(cx, cy); return l && Math.hypot(l.x, l.y) < .72 ? l : null; }
    function centroSchermo() { var v = new T.Vector3(); piatto.getWorldPosition(v); v.project(cam); var r = cv.getBoundingClientRect(); return { x: r.left + (v.x + 1) / 2 * r.width, y: r.top + (1 - v.y) / 2 * r.height }; }
    function inclina(cx, cy, forza) {
      if (fermo()) return;
      var r = cv.getBoundingClientRect(), x = Math.max(-1, Math.min(1, (cx - r.left) / r.width * 2 - 1)), y = Math.max(-1, Math.min(1, (cy - r.top) / r.height * 2 - 1));
      inclin.ty = x * .22 * (forza || 1); inclin.tx = y * .2 * (forza || 1); sporca();
    }
    function segui(area) {
      cv.style.touchAction = "none";
      cv.addEventListener("pointerdown", function (e) {
        if (inCorso) return;
        var p = pezzoSotto(e.clientX, e.clientY), l = locale(e.clientX, e.clientY);
        if (!l || Math.hypot(l.x, l.y) > 1.15) return;
        cv.setPointerCapture(e.pointerId);
        var c = centroSchermo();
        trasc = { p: p, x0: e.clientX, y0: e.clientY, mosso: false, a0: Math.atan2(e.clientY - c.y, e.clientX - c.x), c: c, t: performance.now() };
        if (p) { p.z0 = p.z; }
        spin.v = 0; sporca();
      });
      cv.addEventListener("pointermove", function (e) {
        if (!trasc) { if (e.pointerType === "mouse") inclina(e.clientX, e.clientY, 1); return; }
        var d = Math.hypot(e.clientX - trasc.x0, e.clientY - trasc.y0);
        if (d > 6) trasc.mosso = true;
        if (!trasc.mosso) return;
        if (trasc.p) {
          var l = locale(e.clientX, e.clientY); if (!l) return;
          var p = trasc.p; p.x = l.x; p.y = l.y; p.z = .12; imposta(p); p.mesh.renderOrder = 59000; p.om.renderOrder = 58999;
          cv.style.cursor = Math.hypot(l.x, l.y) > .92 ? "no-drop" : "grabbing";
        } else {
          var a = Math.atan2(e.clientY - trasc.c.y, e.clientX - trasc.c.x), da = a - trasc.a0;
          if (da > Math.PI) da -= Math.PI * 2; if (da < -Math.PI) da += Math.PI * 2;
          giro.rotation.z -= da; spin.v = -da * .3; trasc.a0 = a; aggiornaOmbre();
          inclina(e.clientX, e.clientY, .6);
        }
        sporca();
      });
      function su(e) {
        if (!trasc) return;
        var t = trasc; trasc = null; cv.style.cursor = "";
        if (t.p) {
          var p = t.p;
          if (!t.mosso) togliPezzo(p);
          else if (Math.hypot(p.x, p.y) > .92) togliPezzo(p);
          else {
            spostati[p.pk] = { x: p.x, y: p.y }; p.mesh.renderOrder = LIVELLO[p.g] * 1000 + 999; p.om.renderOrder = LIVELLO[p.g] * 1000 + 998;
            anima(fermo() ? 1 : 360, function (k) { p.z = .12 * (1 - k) + (k > .6 ? .02 * Math.sin((k - .6) / .4 * Math.PI) : 0); imposta(p); }, function () { p.z = 0; imposta(p); });
            vibra(6);
          }
        } else if (fermo()) spin.v = 0;
        if (e.pointerType !== "mouse") { inclin.tx = 0; inclin.ty = 0; }
        sporca();
      }
      cv.addEventListener("pointerup", su); cv.addEventListener("pointercancel", su);
      cv.addEventListener("pointerleave", function (e) { if (e.pointerType === "mouse" && !trasc) { inclin.tx = 0; inclin.ty = 0; sporca(); } });
    }
    function togliPezzo(p) {
      via[p.pk] = true; vibra(6);
      var gr = gruppi[p.k];
      if (gr) gr.pezzi = gr.pezzi.filter(function (x) { return x !== p; });
      posati = posati.filter(function (x) { return x !== p; });
      vola(p, function () { togliMesh(p); });
      if (gr && !gr.pezzi.length && opz.vuoto) opz.vuoto(p.id, p.lato);
    }

    adatta();
    return {
      aggiorna: aggiorna, inforna: inforna, scuoci: function () { return scuoci(true); }, cotta: function () { return cotta; }, inCorso: function () { return inCorso; },
      segui: segui, el: cv, dentro: dentro, tipo: "3d",
      caduta: function (id, l) { caduta = l ? { id: id, x: l.x, y: l.y } : null; },
      gira: function (gradi) { if (fermo()) { giro.rotation.z += gradi * Math.PI / 180; aggiornaOmbre(); sporca(); return; } var r0 = giro.rotation.z; anima(400, function (t) { giro.rotation.z = r0 + gradi * Math.PI / 180 * (1 - Math.pow(1 - t, 3)); aggiornaOmbre(); }); }
    };
  }

  var coda = [], inCoda = {};
  function precarica(nomi) {
    nomi.forEach(function (n) { if (!cache[n] && !inCoda[n]) { inCoda[n] = 1; coda.push(n); } });
    var idle = window.requestIdleCallback || function (f) { return setTimeout(function () { f({ timeRemaining: function () { return 8; } }); }, 60); };
    (function passo() { if (!coda.length) return; idle(function () { var n = coda.shift(); if (!n) return; carica(n, { forza: 5 }).then(function () { setTimeout(passo, 30); }); }); })();
  }
  window.FV3D = { crea: crea, ok: true, precarica: precarica };
})();
