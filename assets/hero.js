/* Noxford Agency - prima schermata della home (18/11/2026). Nessuna libreria esterna.
   Quattro tappe (sito, app, gestionale, automazioni) sulla stessa pizzeria demo.
   Avanzano da sole solo se il movimento è permesso; si fermano col mouse sopra, col focus,
   con il tasto Pausa, fuori schermo e con "Disattiva le animazioni". */
(function () {
  "use strict";
  var d = document, root = d.documentElement, W = window;
  var pl = d.getElementById("hx-pl");
  if (!pl) return;
  var stage = pl.querySelector(".hx-stage"), tel = pl.querySelector(".hx-tel");
  var tabs = Array.prototype.slice.call(pl.querySelectorAll(".hx-tab"));
  var linea = pl.querySelector(".hx-linea"), fill = linea ? linea.querySelector("i") : null;
  var txt = pl.querySelector(".hx-txt"), pausa = pl.querySelector(".hx-pausa");
  var chat = pl.querySelector(".hx-chat");
  var hero = pl.closest(".hero");
  var mq = W.matchMedia ? W.matchMedia("(prefers-reduced-motion: reduce)") : { matches: false };
  var prova = /[?&]movimento=1/.test(location.search); /* solo per il collaudo, come in esperienza.js */

  var EN = root.lang === "en"; /* pagine in /en/: scritte in inglese */
  var TAPPE = EN ? [
    { t: "The website", p: "The pizza takes shape as you scroll. Then the menu, opening hours and delivery, on phone and computer.", fuoco: "scr" },
    { t: "The ordering app", p: "Customers build their pizza and order from their phone. The order reaches the counter right away.", fuoco: "scr" },
    { t: "The management software", p: "Tables, orders, stock and the day's takings, on computer and phone.", fuoco: "scr" },
    { t: "The automations", p: "Order alerts, reminders and review requests go out on their own. Sample messages.", fuoco: "tel" }
  ] : [
    { t: "Il sito", p: "La pizza nasce mentre scorri. Poi il menu, gli orari e la consegna, dal telefono e dal computer.", fuoco: "scr" },
    { t: "L'app per ordinare", p: "Il cliente compone la pizza e ordina dal telefono. L'ordine arriva subito al banco.", fuoco: "scr" },
    { t: "Il gestionale", p: "Sala e ordini. Poi il magazzino e gli incassi della giornata, tutto sul computer e sul telefono.", fuoco: "scr" },
    { t: "Le automazioni", p: "Gli avvisi d'ordine e i promemoria partono da soli, e con loro le richieste di recensione. I messaggi qui sono di esempio.", fuoco: "tel" }
  ];
  var DURATA = 6500;

  function spento() { return root.classList.contains("no-anim"); }
  function piano() { return spento() || (mq.matches && !prova); }

  var cur = 0, k = 0, ultimo = 0, raf = 0;
  var fermoUtente = false, sopra = false, dentro = false, visibile = true;

  function strati(sel) { return Array.prototype.slice.call(pl.querySelectorAll(sel + " .hx-l")); }
  var scr = strati(".hx-scr"), ph = strati(".hx-tel");

  /* ---------- filo tra le tappe ---------- */
  function centri() {
    if (!linea || !tabs.length) return [];
    var base = linea.parentNode.getBoundingClientRect();
    return tabs.map(function (b) { var dot = b.querySelector(".hx-dot").getBoundingClientRect(); return dot.left + dot.width / 2 - base.left; });
  }
  var cx = [];
  function misura() {
    cx = centri();
    if (!cx.length) return;
    var w = linea.parentNode.getBoundingClientRect().width;
    linea.style.setProperty("--l0", cx[0].toFixed(1) + "px");
    linea.style.setProperty("--l1", (w - cx[cx.length - 1]).toFixed(1) + "px");
    var top = tabs[0].querySelector(".hx-dot");
    linea.style.top = (top.offsetTop + top.offsetHeight / 2) + "px";
    disegnaFilo();
  }
  function disegnaFilo() {
    if (!fill || !cx.length) return;
    var a = cx[cur] - cx[0], b = cur < cx.length - 1 ? cx[cur + 1] - cx[0] : a;
    fill.style.setProperty("--lf", (a + (b - a) * k).toFixed(1) + "px");
  }

  /* ---------- chat: i messaggi arrivano uno alla volta ---------- */
  var chatTimer = [];
  function avviaChat() {
    if (!chat) return;
    chatTimer.forEach(clearTimeout); chatTimer = [];
    var ms = chat.querySelectorAll(".hx-m");
    if (piano()) { chat.classList.remove("anima"); ms.forEach(function (m) { m.classList.add("on"); }); return; }
    chat.classList.add("anima");
    ms.forEach(function (m) { m.classList.remove("on"); });
    ms.forEach(function (m, i) { chatTimer.push(setTimeout(function () { m.classList.add("on"); }, 350 + i * 1150)); });
  }

  /* ---------- cambio di tappa ---------- */
  function vai(i, daUtente) {
    var n = TAPPE.length; i = (i + n) % n;
    var prima = cur; cur = i; k = 0;
    function scambia(lista) {
      lista.forEach(function (el) {
        var t = +el.getAttribute("data-t");
        el.classList.toggle("via", t === prima && prima !== i);
        el.classList.toggle("on", t === i);
      });
      setTimeout(function () { lista.forEach(function (el) { if (+el.getAttribute("data-t") !== cur) el.classList.remove("via"); }); }, 750);
    }
    scambia(scr); scambia(ph);
    tabs.forEach(function (b, j) {
      b.classList.toggle("on", j === i);
      b.classList.toggle("fatto", j < i);
      b.setAttribute("aria-pressed", j === i ? "true" : "false");
    });
    var T = TAPPE[i];
    stage.setAttribute("data-fuoco", T.fuoco);
    if (txt) {
      txt.setAttribute("aria-live", daUtente ? "polite" : "off");
      txt.querySelector("b").textContent = T.t;
      txt.querySelector("span").textContent = T.p;
    }
    if (fill) { if (i === 0 && prima === n - 1) { fill.classList.add("vai"); disegnaFilo(); void fill.offsetWidth; fill.classList.remove("vai"); } }
    disegnaFilo();
    if (i === 3) avviaChat();
  }

  tabs.forEach(function (b, j) {
    b.addEventListener("click", function () {
      /* chi sceglie da solo prende il controllo: l'avanzamento automatico si ferma */
      fermoUtente = true; aggiornaPausa();
      vai(j, true);
    });
    b.addEventListener("keydown", function (e) {
      var dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!dir) return;
      e.preventDefault();
      var nx = tabs[(j + dir + tabs.length) % tabs.length];
      nx.focus(); nx.click();
    });
  });

  /* ---------- pausa ---------- */
  function aggiornaPausa() {
    if (!pausa) return;
    var auto = !piano();
    pausa.hidden = !auto;
    pausa.setAttribute("aria-pressed", fermoUtente ? "true" : "false");
    pausa.querySelector("span").textContent = fermoUtente ? (EN ? "Play" : "Avvia") : (EN ? "Pause" : "Pausa");
    pausa.setAttribute("aria-label", fermoUtente ? (EN ? "Resume the automatic slideshow" : "Riprendi lo scorrimento automatico delle tappe") : (EN ? "Stop the automatic slideshow" : "Ferma lo scorrimento automatico delle tappe"));
  }
  if (pausa) pausa.addEventListener("click", function () {
    fermoUtente = !fermoUtente; aggiornaPausa();
    if (!fermoUtente) { k = 0; ultimo = 0; sveglia(); }
  });
  pl.addEventListener("pointerenter", function (e) { if (e.pointerType === "mouse") sopra = true; });
  pl.addEventListener("pointerleave", function () { sopra = false; ultimo = 0; sveglia(); });
  pl.addEventListener("focusin", function () { dentro = true; });
  pl.addEventListener("focusout", function () { dentro = false; ultimo = 0; sveglia(); });

  /* ---------- avanzamento automatico ---------- */
  function puoAndare() { return !piano() && !fermoUtente && !sopra && !dentro && visibile && !d.hidden; }
  function passo(ts) {
    raf = 0;
    if (!puoAndare()) { ultimo = 0; return; }
    if (ultimo) {
      k += (ts - ultimo) / DURATA;
      if (k >= 1) { vai(cur + 1, false); }
      else disegnaFilo();
    }
    ultimo = ts;
    raf = requestAnimationFrame(passo);
  }
  function sveglia() { if (!raf && puoAndare()) raf = requestAnimationFrame(passo); }

  if ("IntersectionObserver" in W) {
    new IntersectionObserver(function (es) {
      visibile = es[0].isIntersecting;
      if (visibile) { ultimo = 0; sveglia(); }
    }, { threshold: 0.25 }).observe(stage);
  }
  d.addEventListener("visibilitychange", function () { ultimo = 0; sveglia(); });

  /* ---------- scorrimento: i due dispositivi si separano appena ---------- */
  var scrollRaf = 0;
  function scorri() {
    scrollRaf = 0;
    if (!hero) return;
    if (piano()) { pl.style.removeProperty("--hy"); return; }
    var r = hero.getBoundingClientRect(), vh = W.innerHeight || 1;
    var p = Math.min(1, Math.max(0, -r.top / Math.max(1, r.height * 0.8)));
    pl.style.setProperty("--hy", p.toFixed(3));
  }
  W.addEventListener("scroll", function () { if (!scrollRaf) scrollRaf = requestAnimationFrame(scorri); }, { passive: true });

  /* ---------- cambi di preferenza: "Disattiva le animazioni" o movimento ridotto ---------- */
  function preferenze() {
    aggiornaPausa();
    if (piano()) { k = 0; disegnaFilo(); if (chat && cur === 3) avviaChat(); }
    scorri(); ultimo = 0; sveglia();
  }
  if (W.MutationObserver) new MutationObserver(preferenze).observe(root, { attributes: true, attributeFilter: ["class"] });
  if (mq.addEventListener) mq.addEventListener("change", preferenze);

  var rt = 0;
  W.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(misura, 120); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(misura);

  /* chat già piena se qualcuno ci arriva senza movimento */
  if (chat && piano()) chat.querySelectorAll(".hx-m").forEach(function (m) { m.classList.add("on"); });
  misura(); aggiornaPausa(); scorri(); sveglia();
})();
