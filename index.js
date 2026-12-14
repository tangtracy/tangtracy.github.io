(function () {
  "use strict";

  var reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;

  /* ---------- Starfield ---------- */
  function stars() {
    var canvas = document.getElementById("stars");
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext("2d");
    var dots = [];
    var w, h;

    function resize() {
      w = canvas.width = window.innerWidth;
      h = canvas.height = window.innerHeight;
      var count = Math.round((w * h) / 9000);
      dots = [];
      for (var i = 0; i < count; i++) {
        dots.push({
          x: Math.random() * w,
          y: Math.random() * h,
          s: Math.random() < 0.85 ? 1 : 2,
          v: 0.05 + Math.random() * 0.25,
          p: Math.random() * Math.PI * 2,
          c: Math.random() < 0.2 ? "79,243,255" : Math.random() < 0.5 ? "217,166,255" : "255,255,255",
        });
      }
    }

    function draw(t) {
      ctx.clearRect(0, 0, w, h);
      for (var i = 0; i < dots.length; i++) {
        var d = dots[i];
        var a = 0.35 + 0.65 * Math.abs(Math.sin(d.p + t / 900));
        ctx.fillStyle = "rgba(" + d.c + "," + a.toFixed(2) + ")";
        ctx.fillRect(Math.round(d.x), Math.round(d.y), d.s, d.s);
        if (!reduceMotion) {
          d.y += d.v;
          if (d.y > h) {
            d.y = 0;
            d.x = Math.random() * w;
          }
        }
      }
      if (!reduceMotion) requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener("resize", resize);
    if (reduceMotion) draw(0);
    else requestAnimationFrame(draw);
  }

  /* ---------- XP bar = scroll progress ---------- */
  function xp() {
    var fill = document.querySelector(".xp-fill");
    if (!fill) return;
    var maxed = false;
    function update() {
      var max = document.documentElement.scrollHeight - window.innerHeight;
      var pct = max > 0 ? Math.min(1, window.scrollY / max) : 1;
      fill.style.width = (pct * 100).toFixed(1) + "%";
      if (max > 0 && pct > 0.995 && !maxed) {
        maxed = true;
        toast("XP MAXED · YOU REACHED THE END");
      }
    }
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Typewriter ---------- */
  function typewriter() {
    if (reduceMotion) return;
    var els = document.querySelectorAll("[data-type]");
    Array.prototype.forEach.call(els, function (el) {
      var text = el.textContent;
      el.setAttribute("aria-label", text);
      el.textContent = "";
      var i = 0;
      var delay = 300;
      setTimeout(function tick() {
        el.textContent = text.slice(0, ++i);
        if (i < text.length) setTimeout(tick, 55);
      }, delay);
    });
  }

  /* ---------- Reveal timeline items on scroll ---------- */
  function reveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    var items = document.querySelectorAll(".tl-item, .skills > div, .shot");
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) {
            e.target.classList.add("in");
            io.unobserve(e.target);
          }
        });
      },
      { threshold: 0.2 }
    );
    Array.prototype.forEach.call(items, function (el, i) {
      el.classList.add("reveal");
      el.style.transitionDelay = (i % 5) * 70 + "ms";
      io.observe(el);
    });
  }

  /* ---------- Toast ---------- */
  var toastTimer;
  function toast(msg) {
    var el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.classList.remove("show");
    }, 2600);
  }

  /* ---------- Konami code ---------- */
  function konami() {
    var code = [
      "ArrowUp", "ArrowUp", "ArrowDown", "ArrowDown",
      "ArrowLeft", "ArrowRight", "ArrowLeft", "ArrowRight", "b", "a",
    ];
    var pos = 0;
    window.addEventListener("keydown", function (e) {
      var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      pos = key === code[pos] ? pos + 1 : key === code[0] ? 1 : 0;
      if (pos === code.length) {
        pos = 0;
        document.body.classList.toggle("rainbow");
        toast("CHEAT ACTIVATED · +30 LIVES");
        if (!reduceMotion) confetti();
      }
    });
  }

  function confetti() {
    var colors = ["#b44dff", "#ff4fd8", "#4ff3ff", "#ffe14f", "#7dff6b"];
    for (var i = 0; i < 80; i++) {
      var p = document.createElement("span");
      p.className = "pixel-bit";
      p.style.left = Math.random() * 100 + "vw";
      p.style.background = colors[i % colors.length];
      p.style.animationDuration = 1.2 + Math.random() * 1.4 + "s";
      p.style.animationDelay = Math.random() * 0.4 + "s";
      p.style.setProperty("--drift", (Math.random() * 160 - 80).toFixed(0) + "px");
      document.body.appendChild(p);
      p.addEventListener("animationend", function () {
        this.remove();
      });
    }
  }

  /* ---------- Featured photo carousel ---------- */
  function carousel() {
    var root = document.querySelector(".carousel");
    if (!root) return;
    var slides = root.querySelectorAll(".slide");
    var dots = root.querySelectorAll(".car-dots button");
    var current = 0;
    var timer = null;
    var paused = false;

    function show(i) {
      current = (i + slides.length) % slides.length;
      Array.prototype.forEach.call(slides, function (s, n) {
        var on = n === current;
        s.classList.toggle("is-active", on);
        if (on) {
          s.removeAttribute("aria-hidden");
          s.removeAttribute("tabindex");
        } else {
          s.setAttribute("aria-hidden", "true");
          s.setAttribute("tabindex", "-1");
        }
      });
      Array.prototype.forEach.call(dots, function (d, n) {
        if (n === current) d.setAttribute("aria-current", "true");
        else d.removeAttribute("aria-current");
      });
    }

    function start() {
      if (reduceMotion) return;
      stop();
      timer = setInterval(function () {
        if (!paused && !document.hidden) show(current + 1);
      }, 5000);
    }

    function stop() {
      if (timer) clearInterval(timer);
      timer = null;
    }

    root.querySelector(".car-prev").addEventListener("click", function () {
      show(current - 1);
      start();
    });
    root.querySelector(".car-next").addEventListener("click", function () {
      show(current + 1);
      start();
    });
    Array.prototype.forEach.call(dots, function (d, n) {
      d.addEventListener("click", function () {
        show(n);
        start();
      });
    });

    root.addEventListener("mouseenter", function () { paused = true; });
    root.addEventListener("mouseleave", function () { paused = false; });
    root.addEventListener("focusin", function () { paused = true; });
    root.addEventListener("focusout", function () { paused = false; });

    var x0 = null;
    root.addEventListener("touchstart", function (e) {
      x0 = e.touches[0].clientX;
    }, { passive: true });
    root.addEventListener("touchend", function (e) {
      if (x0 === null) return;
      var dx = e.changedTouches[0].clientX - x0;
      x0 = null;
      if (Math.abs(dx) > 40) {
        show(current + (dx < 0 ? 1 : -1));
        start();
      }
    });

    start();
  }

  function lavaLamp() {
    var lamp = document.querySelector(".lava-lamp");
    if (!lamp) return;
    var themes = [
      ["#7dff6b", "rgba(125, 255, 107, 0.45)"],
      ["#ff4fd8", "rgba(255, 79, 216, 0.55)"],
      ["#4ff3ff", "rgba(79, 243, 255, 0.5)"],
      ["#b44dff", "rgba(180, 77, 255, 0.6)"],
      ["#ffb347", "rgba(255, 179, 71, 0.5)"],
    ];
    var i = 0;
    lamp.addEventListener("click", function () {
      i = (i + 1) % themes.length;
      lamp.style.setProperty("--lava", themes[i][0]);
      lamp.style.setProperty("--glow-c", themes[i][1]);
    });
  }

  stars();
  xp();
  typewriter();
  reveal();
  konami();
  carousel();
  lavaLamp();
})();
