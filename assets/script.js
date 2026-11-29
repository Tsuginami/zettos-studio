(function () {
  var root = document.documentElement;
  var reduce = false; /* anima sempre, independente da preferência do sistema */
  var btn = document.querySelector(".theme");
  var meta = document.querySelector('meta[name="theme-color"]');

  /* ---- theme ---- */
  function apply(t) {
    root.setAttribute("data-theme", t);
    if (meta) meta.setAttribute("content", t === "light" ? "#F4F1EA" : "#12100E");
  }
  apply(root.getAttribute("data-theme") || "dark");
  if (btn) {
    btn.addEventListener("click", function (ev) {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      try { localStorage.setItem("zs-theme", next); } catch (e) {}
      if (!document.startViewTransition || reduce) { apply(next); return; }
      var r = btn.getBoundingClientRect();
      var x = r.left + r.width / 2, y = r.top + r.height / 2;
      var end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
      var vt = document.startViewTransition(function () { apply(next); });
      vt.ready.then(function () {
        root.animate(
          { clipPath: ["circle(0px at " + x + "px " + y + "px)", "circle(" + end + "px at " + x + "px " + y + "px)"] },
          { duration: 900, easing: "cubic-bezier(.65,0,.35,1)", pseudoElement: "::view-transition-new(root)" }
        );
      });
    });
  }

  var yEl = document.getElementById("ano");
  if (yEl) yEl.textContent = new Date().getFullYear();

  /* ---- staggered reveals ---- */
  var groups = [".services .svc", ".process .step", ".projects .proj", ".facts", ".contact .list"];
  groups.forEach(function (sel) {
    document.querySelectorAll(sel).forEach(function (el, i) { el.style.setProperty("--d", (i * 0.09) + "s"); });
  });
  var els = document.querySelectorAll(".reveal, .head");
  if ("IntersectionObserver" in window && !reduce) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.15, rootMargin: "0px 0px -8% 0px" });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---- scroll: progress, header, parallax, active nav ---- */
  var bar = document.querySelector(".progress");
  var top = document.querySelector(".top");
  var spiral = document.querySelector(".hero .bgspiral");
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); });
  var ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.transform = "scaleX(" + (h > 0 ? y / h : 0) + ")";
    if (top) top.classList.toggle("scrolled", y > 40);
    if (spiral && !reduce && y < innerHeight * 1.2) spiral.style.transform = "translate3d(0," + (y * 0.18) + "px,0) rotate(" + (y * 0.012) + "deg)";
    var current = -1;
    sections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top < innerHeight * 0.4) current = i; });
    links.forEach(function (a, i) { a.classList.toggle("active", i === current); });
    ticking = false;
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---- magnetic buttons (pointer devices only) ---- */
  if (!reduce && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    document.querySelectorAll(".btn, .theme").forEach(function (b) {
      b.addEventListener("pointermove", function (e) {
        var r = b.getBoundingClientRect();
        var dx = (e.clientX - r.left - r.width / 2) / r.width, dy = (e.clientY - r.top - r.height / 2) / r.height;
        b.style.transform = "translate(" + (dx * 6) + "px," + (dy * 6) + "px)";
      });
      b.addEventListener("pointerleave", function () { b.style.transform = ""; });
    });
  }
})();
