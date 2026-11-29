(function () {
  var root = document.documentElement;
  var btn = document.querySelector(".theme");
  var meta = document.querySelector('meta[name="theme-color"]');
  function apply(t) {
    root.setAttribute("data-theme", t);
    if (meta) meta.setAttribute("content", t === "light" ? "#F4F1EA" : "#12100E");
  }
  apply(root.getAttribute("data-theme") || "dark");
  if (btn) {
    btn.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "light" ? "dark" : "light";
      apply(next);
      try { localStorage.setItem("zs-theme", next); } catch (e) {}
    });
  }

  var y = document.getElementById("ano");
  if (y) y.textContent = new Date().getFullYear();

  var els = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
  } else {
    els.forEach(function (el) { el.classList.add("in"); });
  }
})();
