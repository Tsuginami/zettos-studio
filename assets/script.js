(function () {
  var root = document.documentElement;
  var body = document.body;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var isDesktop = function () { return window.matchMedia("(min-width: 1001px)").matches; };
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- smooth scroll (Lenis) ---------- */
  var lenis = null;
  if (window.Lenis) {
    lenis = new Lenis({ duration: 1.25, easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); }, smoothWheel: true });
    var raf = function (t) { lenis.raf(t); requestAnimationFrame(raf); };
    requestAnimationFrame(raf);
  }
  function goTo(target) {
    if (lenis) lenis.scrollTo(target, { offset: 0, duration: 1.6 });
    else if (typeof target === "number") window.scrollTo({ top: target, behavior: "smooth" });
    else target.scrollIntoView({ behavior: "smooth" });
  }

  /* ---------- mobile menu ---------- */
  var burger = $(".burger"), menu = $(".menu");
  function closeMenu() {
    if (!body.classList.contains("menu-open")) return;
    body.classList.remove("menu-open");
    burger.setAttribute("aria-expanded", "false");
    burger.setAttribute("aria-label", "Abrir menu");
    menu.setAttribute("aria-hidden", "true");
    if (lenis) lenis.start();
  }
  if (burger) burger.addEventListener("click", function () {
    var open = !body.classList.contains("menu-open");
    body.classList.toggle("menu-open", open);
    burger.setAttribute("aria-expanded", String(open));
    burger.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.setAttribute("aria-hidden", String(!open));
    if (lenis) { if (open) lenis.stop(); else lenis.start(); }
  });

  $$('a[href^="#"]').forEach(function (a) {
    a.addEventListener("click", function (e) {
      var id = a.getAttribute("href");
      var el = id === "#topo" ? body : $(id);
      if (!el) return;
      e.preventDefault();
      closeMenu();
      goTo(id === "#topo" ? 0 : el);
    });
  });

  /* ---------- loader ---------- */
  function done() { root.classList.add("loaded"); }
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(function (r) { setTimeout(r, 1800); })]).then(function () { setTimeout(done, 900); });
  } else { setTimeout(done, 1200); }

  /* ---------- theme ---------- */
  var themeBtn = $(".theme");
  var meta = $('meta[name="theme-color"]');
  function applyTheme(t) {
    root.setAttribute("data-theme", t);
    if (meta) meta.setAttribute("content", t === "light" ? "#F2EEE6" : "#0E0C0B");
  }
  applyTheme(root.getAttribute("data-theme") || "dark");
  if (themeBtn) themeBtn.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
    try { localStorage.setItem("zs-theme", next); } catch (e) {}
    if (!document.startViewTransition) { applyTheme(next); return; }
    var r = themeBtn.getBoundingClientRect();
    var x = r.left + r.width / 2, y = r.top + r.height / 2;
    var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    var vt = document.startViewTransition(function () { applyTheme(next); });
    vt.ready.then(function () {
      root.animate({ clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
        { duration: 950, easing: "cubic-bezier(.76,0,.24,1)", pseudoElement: "::view-transition-new(root)" });
    });
  });

  /* ---------- reveals ---------- */
  [".stats .stat", ".steps .step", ".concept-txt .rv"].forEach(function (sel) {
    $$(sel).forEach(function (el, i) { el.style.setProperty("--d", (i * 0.1) + "s"); });
  });
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
  $$(".rv").forEach(function (el) { io.observe(el); });

  /* ---------- tabs ---------- */
  var tabs = $$('[role="tab"]'), ink = $(".tab-ink");
  function moveInk(t) {
    if (!ink || !t) return;
    ink.style.setProperty("--w", t.offsetWidth + "px");
    ink.style.setProperty("--x", t.offsetLeft + "px");
  }
  function select(t, focus) {
    tabs.forEach(function (b) {
      var on = b === t, p = $("#" + b.getAttribute("aria-controls"));
      b.setAttribute("aria-selected", String(on));
      b.tabIndex = on ? 0 : -1;
      p.hidden = !on;
      p.classList.remove("active");
      if (on) { void p.offsetWidth; p.classList.add("active"); }
    });
    moveInk(t);
    if (focus) t.focus();
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { select(t); });
    t.addEventListener("keydown", function (e) {
      var n = null;
      if (e.key === "ArrowRight") n = tabs[(i + 1) % tabs.length];
      if (e.key === "ArrowLeft") n = tabs[(i - 1 + tabs.length) % tabs.length];
      if (e.key === "Home") n = tabs[0];
      if (e.key === "End") n = tabs[tabs.length - 1];
      if (n) { e.preventDefault(); select(n, true); }
    });
  });
  function inkNow() { moveInk($('[role="tab"][aria-selected="true"]')); }
  inkNow();
  window.addEventListener("resize", inkNow);
  if (document.fonts) document.fonts.ready.then(inkNow);

  /* ---------- horizontal gallery ---------- */
  var hs = $(".hscroll"), track = $(".hs-track"), hsBar = $(".hs-bar"), hsCount = $(".hs-count");
  var cards = $$(".hs-track .card");
  function sizeHS() {
    if (!hs || !track) return;
    if (isDesktop()) {
      var dist = Math.max(0, track.scrollWidth - innerWidth);
      hs.style.setProperty("--hs-h", (innerHeight + dist) + "px");
    } else {
      hs.style.removeProperty("--hs-h");
      track.style.transform = "";
    }
  }
  sizeHS();
  window.addEventListener("resize", sizeHS);
  if (document.fonts) document.fonts.ready.then(sizeHS);
  function setCount(p) {
    if (hsBar) hsBar.style.setProperty("--p", p.toFixed(4));
    if (hsCount && cards.length) {
      var idx = clamp(Math.round(p * (cards.length - 1)) + 1, 1, cards.length);
      hsCount.textContent = String(idx).padStart(2, "0") + " / " + String(cards.length).padStart(2, "0");
    }
  }
  if (track) track.addEventListener("scroll", function () {
    if (isDesktop()) return;
    var max = track.scrollWidth - track.clientWidth;
    setCount(max > 0 ? track.scrollLeft / max : 0);
  }, { passive: true });

  /* ---------- scroll-driven effects ---------- */
  var bar = $(".progress"), top = $(".top"), house = $(".house"), spiral = $(".hero-spiral");
  var expand = $(".expand"), card = $(".expand-card"), espiral = $(".expand-spiral");
  var giant = $(".giant"), foot = $(".foot");
  var links = $$(".nav a"), sections = links.map(function (a) { return $(a.getAttribute("href")); });
  var lastY = 0;

  function frame() {
    var y = window.scrollY, vh = innerHeight;
    var docH = document.documentElement.scrollHeight - vh;
    if (bar) bar.style.transform = "scaleX(" + (docH > 0 ? y / docH : 0) + ")";

    if (top && !body.classList.contains("menu-open")) {
      top.classList.toggle("scrolled", y > 60);
      top.classList.toggle("hidden", y > lastY + 2 && y > vh * 0.9);
    }
    lastY = y;

    if (y < vh * 1.2) {
      if (house) house.style.transform = "translate3d(0," + (y * 0.22) + "px,0)";
      if (spiral) spiral.style.transform = "translate3d(0," + (y * -0.12) + "px,0) rotate(" + (y * 0.02) + "deg)";
    }

    if (expand && card) {
      var r = expand.getBoundingClientRect();
      var p = clamp(-r.top / (r.height - vh), 0, 1);
      var e = 1 - Math.pow(1 - clamp(p / 0.65, 0, 1), 3);
      var desk = isDesktop();
      card.style.setProperty("--ci", ((1 - e) * (desk ? 22 : 18)) + "%");
      card.style.setProperty("--cx", ((1 - e) * (desk ? 26 : 8)) + "%");
      card.style.setProperty("--cr", ((1 - e) * 18) + "px");
      card.style.setProperty("--to", clamp((p - 0.45) / 0.3, 0, 1).toFixed(3));
      if (espiral) espiral.style.setProperty("--sc", (1.25 - e * 0.2 + p * 0.08).toFixed(3));
    }

    if (hs && track && isDesktop()) {
      var hr = hs.getBoundingClientRect();
      var dist = track.scrollWidth - innerWidth;
      var hp = clamp(-hr.top / Math.max(1, hr.height - vh), 0, 1);
      track.style.transform = "translate3d(" + (-hp * dist) + "px,0,0)";
      setCount(hp);
    }

    if (giant && foot) {
      var fr = foot.getBoundingClientRect();
      var fp = clamp((vh - fr.top) / fr.height, 0, 1);
      giant.style.setProperty("--gy", ((1 - fp) * 40) + "%");
    }

    var current = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < vh * 0.45) current = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === current); });
  }
  if (lenis) lenis.on("scroll", frame);
  else window.addEventListener("scroll", function () { requestAnimationFrame(frame); }, { passive: true });
  window.addEventListener("resize", frame);
  frame();

  /* ---------- magnetic buttons ---------- */
  if (finePointer) {
    $$(".pill, .theme").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = "translate(" + (dx * 8) + "px," + (dy * 8) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }

  var ano = $("#ano");
  if (ano) ano.textContent = new Date().getFullYear();
})();
