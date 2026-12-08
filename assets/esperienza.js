/* Noxford Agency - movimento e interazioni (16/11/2026). Nessuna libreria esterna.
   Tutto si ferma con "Disattiva animazioni" o se il telefono/PC chiede meno movimento. */
(function () {
  "use strict";
  var d = document, root = d.documentElement, W = window;
  var EN = root.lang === "en"; /* pagine in /en/: scritte in inglese */
  var mq = W.matchMedia ? W.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var fine = W.matchMedia ? W.matchMedia("(hover: hover) and (pointer: fine)").matches : false;
  var prova = /[?&]movimento=1/.test(location.search); /* solo per il collaudo: ignora "riduci animazioni" */
  /* spento: l'utente ha premuto "Disattiva le animazioni" -> niente si muove.
     piano: il sistema chiede meno movimento -> restano dissolvenze e luci, niente rotazioni o spostamenti grandi. */
  function spento() { return root.classList.contains("no-anim"); }
  function piano() { return spento() || (mq.matches && !prova); }
  var ferme = piano;

  /* ---------- interruttore animazioni (ricordato su questo dispositivo) ---------- */
  try { if (localStorage.getItem("nox-anim") === "off") root.classList.add("no-anim"); } catch (e) {}
  var tb = d.querySelector(".anim");
  function etichetta() { if (tb) tb.textContent = root.classList.contains("no-anim") ? (EN ? "Turn animations back on" : "Riattiva le animazioni") : (EN ? "Turn off animations" : "Disattiva le animazioni"); }
  if (tb) {
    etichetta();
    tb.addEventListener("click", function () {
      root.classList.toggle("no-anim");
      try { localStorage.setItem("nox-anim", root.classList.contains("no-anim") ? "off" : "on"); } catch (e) {}
      etichetta();
      d.querySelectorAll(".rv").forEach(function (el) { el.classList.add("in"); });
      azzera();
      tick();
    });
  }

  /* ---------- titoli parola per parola ---------- */
  d.querySelectorAll("h1, .sh h2, .pronto h2, .two h2, .ct h2, #chi h2").forEach(function (h) {
    var i = 0;
    (function spezza(n) {
      Array.prototype.slice.call(n.childNodes).forEach(function (c) {
        if (c.nodeType === 3) {
          var parti = c.textContent.split(/(\s+)/), frag = d.createDocumentFragment();
          parti.forEach(function (p) {
            if (!p) return;
            if (/^\s+$/.test(p)) { frag.appendChild(d.createTextNode(" ")); return; }
            var w = d.createElement("span"), s = d.createElement("span");
            w.className = "w"; s.textContent = p; s.style.setProperty("--i", i++);
            w.appendChild(s); frag.appendChild(w);
          });
          n.replaceChild(frag, c);
        } else if (c.nodeType === 1) { spezza(c); }
      });
    })(h);
    h.classList.add("parole");
  });

  /* ---------- barra di avanzamento ---------- */
  var av = d.createElement("div");
  av.className = "avanz"; av.setAttribute("aria-hidden", "true");
  d.body.appendChild(av);

  /* ---------- conversazione di esempio: i messaggi arrivano uno alla volta, con "sta scrivendo" ---------- */
  var chatDaAvviare = [];
  d.querySelectorAll(".chatp").forEach(function (c) {
    var ms = c.querySelectorAll(".m"), dots = c.querySelector(".scrive"), partita = false;
    function mostraTutto() { ms.forEach(function (m) { m.classList.add("on"); }); if (dots) dots.classList.remove("on"); }
    function parti() {
      if (partita) return; partita = true;
      if (spento()) { mostraTutto(); return; }
      var i = 0;
      (function prossimo() {
        if (i >= ms.length) { if (dots) dots.classList.remove("on"); return; }
        var m = ms[i], loro = !m.classList.contains("io");
        if (loro && dots) { m.parentNode.insertBefore(dots, m); dots.classList.add("on"); }
        setTimeout(function () {
          if (dots) dots.classList.remove("on");
          m.classList.add("on"); i++;
          setTimeout(prossimo, loro ? 700 : 900);
        }, loro && dots ? 1100 : 500);
      })();
    }
    chatDaAvviare.push({ el: c, parti: parti });
  });

  /* ---------- luce e inclinazione sulle schede, telefoni che seguono il mouse ---------- */
  if (fine) {
    d.querySelectorAll(".card, .prog, .tile, .rec a, .box, .g").forEach(function (el) {
      el.classList.add("spot");
      var inclina = false; /* schede ferme: solo bordo dorato e piccolo sollevamento dal CSS */
      el.addEventListener("pointermove", function (e) {
        var r = el.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        el.style.setProperty("--mx", x + "px"); el.style.setProperty("--my", y + "px");
        if (inclina && !ferme()) {
          var ry = (x / r.width - 0.5) * 7, rx = (0.5 - y / r.height) * 6;
          el.style.transform = "perspective(1000px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-5px)";
        }
      });
      el.addEventListener("pointerleave", function () { el.style.transform = ""; });
    });
    d.querySelectorAll(".vid .iph, .schermi .iph").forEach(function (t) {
      t.addEventListener("pointermove", function (e) {
        if (ferme()) return;
        var r = t.getBoundingClientRect();
        var ry = ((e.clientX - r.left) / r.width - 0.5) * 18, rx = (0.5 - (e.clientY - r.top) / r.height) * 12;
        t.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) scale(1.03)";
      });
      t.addEventListener("pointerleave", function () { t.style.transform = ""; });
    });
  }

  /* la prima schermata della home ha il suo script (hero.js) */

  /* ---------- elementi legati allo scorrimento ---------- */
  var passi = d.querySelectorAll(".steps"), schermi = d.querySelectorAll(".ph-img .pc");
  var testate = d.querySelectorAll("main .sh"); /* titoli di sezione: salgono piano piano mentre entrano */

  /* ---------- menu: evidenzia la pagina e la sezione in cui ti trovi ---------- */
  var voci = Array.prototype.slice.call(d.querySelectorAll(".nav a[href], .mob a[href]")), spia_s = [];
  voci.forEach(function (a) {
    if (a.classList.contains("lang") || a.classList.contains("btn")) return;
    var h = a.getAttribute("href") || "", m = h.match(/^#([\w-]+)$/);
    if (m) { var sec = d.getElementById(m[1]); if (sec) spia_s.push({ a: a, sec: sec }); return; }
    try {
      var u = new URL(h, location.href), pulisci = function (x) { return x.replace(/index\.html$/, ""); };
      if (!u.hash && pulisci(u.pathname) === pulisci(location.pathname)) a.setAttribute("aria-current", "page");
    } catch (e) {}
  });
  var spia_ora = null;
  function spia() {
    if (!spia_s.length) return;
    var vh = W.innerHeight, ora = null;
    spia_s.forEach(function (v) { var r = v.sec.getBoundingClientRect(); if (r.top < vh * 0.4 && r.bottom > vh * 0.4) ora = v; });
    var sec_ora = ora ? ora.sec : null; /* stessa sezione = voce del menu del computer e del telefono insieme */
    if (sec_ora === spia_ora) return;
    spia_ora = sec_ora;
    spia_s.forEach(function (v) { if (v.sec === sec_ora) v.a.setAttribute("aria-current", "location"); else v.a.removeAttribute("aria-current"); });
  }
  var barra = d.querySelector(".barra"), fondo = d.querySelector("#contatti") || d.querySelector("footer");

  function azzera() {
    schermi.forEach(function (s) { s.style.setProperty("--rx", "0deg"); s.style.setProperty("--sc", "1"); });
    testate.forEach(function (t) { t.style.setProperty("--sp", "1"); });
  }

  function tick() {
    var y = W.pageYOffset || 0, vh = W.innerHeight, fermo = spento();
    var tot = root.scrollHeight - vh;
    av.style.setProperty("--a", tot > 0 ? (y / tot).toFixed(4) : "0");

    /* riserva: le sezioni compaiono e la chat parte anche se il browser non segnala l'ingresso nello schermo */
    d.querySelectorAll(".rv:not(.in)").forEach(function (el) { if (el.getBoundingClientRect().top < vh * 0.94) el.classList.add("in"); });
    chatDaAvviare = chatDaAvviare.filter(function (c) {
      var r = c.el.getBoundingClientRect();
      if (r.top < vh * 0.7 && r.bottom > 0) { c.parti(); return false; }
      return true;
    });

    passi.forEach(function (ol) {
      /* in colonna (telefono) la linea scende con lo scorrimento; in riga (computer) si riempie in un tratto di 35% di schermo */
      var r = ol.getBoundingClientRect(), lim = vh * 0.68, colonna = r.height > r.width;
      var p = fermo ? 1 : Math.min(1, Math.max(0, (lim - r.top) / Math.max(1, colonna ? r.height : vh * 0.35)));
      ol.style.setProperty("--p", p.toFixed(3));
      var li = ol.children, n = li.length;
      for (var i = 0; i < n; i++) {
        var on = fermo || (colonna ? li[i].getBoundingClientRect().top < lim : p >= (i + 0.5) / n);
        li[i].classList.toggle("on", on);
      }
    });

    if (barra && fondo) {
      var fr = fondo.getBoundingClientRect();
      barra.classList.toggle("via", fr.top < vh * 0.85 || d.body.style.overflow === "hidden");
    }

    spia();
    if (piano()) { azzera(); return; }

    testate.forEach(function (t) {
      var r = t.getBoundingClientRect();
      if (r.bottom < -80 || r.top > vh * 1.3) return; /* fuori schermo: niente lavoro */
      t.style.setProperty("--sp", Math.min(1, Math.max(0, (vh * 1.05 - r.top) / (vh * 0.65))).toFixed(3));
    });

    schermi.forEach(function (s) {
      var r = s.getBoundingClientRect(), q = Math.min(1, Math.max(0, (vh * 1.1 - r.top) / (vh * 0.9)));
      s.style.setProperty("--rx", (10 * (1 - q)).toFixed(2) + "deg");
      s.style.setProperty("--sc", (0.92 + 0.08 * q).toFixed(3));
    });

  }

  var corre = false;
  function ciclo() { tick(); corre = false; }
  function sveglia() { if (!corre) { corre = true; requestAnimationFrame(ciclo); } }
  W.addEventListener("scroll", sveglia, { passive: true });
  W.addEventListener("resize", sveglia);
  if (mq.addEventListener) mq.addEventListener("change", sveglia);
  tick();

  /* ---------- modulo "Nuovo progetto": controlla i campi e apre WhatsApp con il messaggio pronto ---------- */
  var fp = d.getElementById("progetto");
  if (fp) {
    var controlla = function (el) {
      var v = (el.value || "").trim(), err = "";
      if (el.required && !v) err = el.tagName === "SELECT" ? (EN ? "Choose an option." : "Scegli un'opzione.") : (EN ? "This field is required." : "Campo obbligatorio.");
      else if (el.type === "email" && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) err = EN ? "Check your email, for example name@domain.com." : "Controlla l'email, ad esempio nome@dominio.it.";
      var box = el.parentNode.querySelector(".er");
      if (box) box.textContent = err;
      if (err) el.setAttribute("aria-invalid", "true"); else el.removeAttribute("aria-invalid");
      return !err;
    };
    fp.querySelectorAll("input,select,textarea").forEach(function (el) {
      el.addEventListener("input", function () { if (el.hasAttribute("aria-invalid")) controlla(el); });
      el.addEventListener("change", function () { if (el.hasAttribute("aria-invalid")) controlla(el); });
    });
    fp.addEventListener("submit", function (e) {
      e.preventDefault();
      var campi = fp.querySelectorAll("input,select,textarea"), primo = null;
      campi.forEach(function (el) { if (!controlla(el) && !primo) primo = el; });
      if (primo) { primo.focus(); return; }
      var f = fp.elements, nome = (f.nome.value + " " + f.cognome.value).trim();
      var testo = EN
        ? "Hi Noxford, I'm " + nome + ".\nEmail: " + f.email.value.trim() + "\nProject: " + f.tipo.value + "\n\n" + f.msg.value.trim()
        : "Ciao Noxford, sono " + nome + ".\nEmail: " + f.email.value.trim() + "\nProgetto: " + f.tipo.value + "\n\n" + f.msg.value.trim();
      var url = "https://wa.me/393394052935?text=" + encodeURIComponent(testo);
      var w = W.open(url, "_blank", "noopener");
      if (!w) location.href = url;
    });
  }

  /* ---------- menu del telefono: il tasto Tab resta dentro il menu aperto ---------- */
  var burger = d.querySelector(".burger"), mob = d.getElementById("mob");
  if (burger && mob) {
    d.addEventListener("keydown", function (e) {
      if (e.key !== "Tab" || !mob.classList.contains("open")) return;
      var el = [burger].concat(Array.prototype.slice.call(mob.querySelectorAll("a")));
      var i = el.indexOf(d.activeElement);
      if (e.shiftKey && (i <= 0)) { e.preventDefault(); el[el.length - 1].focus(); }
      else if (!e.shiftKey && i === el.length - 1) { e.preventDefault(); el[0].focus(); }
    });
    burger.addEventListener("click", function () { setTimeout(sveglia, 30); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape") setTimeout(sveglia, 30); });
    mob.querySelectorAll("a").forEach(function (a) { a.addEventListener("click", function () { setTimeout(sveglia, 30); }); });
  }
})();
