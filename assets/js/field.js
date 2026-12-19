// Hero vector field. Each mark is a direction; on load they settle out of noise into a
// slow flow, and they turn toward the pointer near it. One canvas, alpha-bucketed paths.
(function () {
  var body = document.body;
  var hero = document.querySelector(".hero");
  var onScroll = function () {
    body.classList.toggle("scrolled", window.scrollY > (hero ? hero.offsetHeight - 80 : 40));
  };
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  var canvas = document.querySelector(".field");
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext("2d");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

  var SPACING = 30, LEN = 11, BUCKETS = 10, RADIUS = 220, SETTLE_MS = 1800;
  var COLOR = "147,164,255";
  var w = 0, h = 0, dpr = 1, cells = [];
  var pointer = { x: -9999, y: -9999, active: false };
  var start = performance.now(), visible = true, raf = 0;

  function resize() {
    var r = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    w = r.width; h = r.height;
    canvas.width = Math.round(w * dpr); canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    var spacing = w < 600 ? 24 : SPACING;
    cells = [];
    for (var y = spacing / 2; y < h; y += spacing) {
      for (var x = spacing / 2; x < w; x += spacing) {
        cells.push({ x: x, y: y, a0: Math.random() * Math.PI * 2, a: 0 });
      }
    }
    draw(performance.now());
  }

  // Smooth flow: a few low-frequency sines, so neighbors agree but the field is not uniform.
  function flow(x, y, t) {
    var s = 0.0021;
    return Math.sin(x * s + t * 0.00011) * 1.4 + Math.cos(y * s * 1.3 - t * 0.00008) * 1.2 + Math.sin((x + y) * s * 0.6) * 0.9;
  }

  function ease(p) { return 1 - Math.pow(1 - p, 3); }

  function draw(now) {
    var t = reduce.matches ? 0 : now - start;
    var settle = reduce.matches ? 1 : ease(Math.min(1, (now - start) / SETTLE_MS));
    ctx.clearRect(0, 0, w, h);
    ctx.lineCap = "round";
    var paths = [];
    for (var b = 0; b < BUCKETS; b++) paths.push(new Path2D());

    for (var i = 0; i < cells.length; i++) {
      var c = cells[i];
      var target = flow(c.x, c.y, t);
      var near = 0;
      if (pointer.active) {
        var dx = pointer.x - c.x, dy = pointer.y - c.y;
        var d2 = dx * dx + dy * dy;
        near = Math.exp(-d2 / (RADIUS * RADIUS));
        if (near > 0.01) {
          var toward = Math.atan2(dy, dx);
          // shortest-arc blend between the flow angle and the pointer angle
          var diff = Math.atan2(Math.sin(toward - target), Math.cos(toward - target));
          target += diff * near;
        }
      }
      var ang = c.a0 + Math.atan2(Math.sin(target - c.a0), Math.cos(target - c.a0)) * settle;
      // fade toward the bottom-left where the name sits, so text stays legible
      var fade = Math.min(1, 0.35 + (c.y / h < 0.45 ? 0.65 : (1 - c.y / h) * 1.2) + (c.x / w) * 0.5);
      var alpha = (0.16 + 0.7 * near) * fade * (0.5 + 0.5 * settle);
      var len = LEN * (1 + near * 0.6);
      var hx = Math.cos(ang) * len / 2, hy = Math.sin(ang) * len / 2;
      var bucket = Math.min(BUCKETS - 1, Math.floor(alpha * BUCKETS));
      paths[bucket].moveTo(c.x - hx, c.y - hy);
      paths[bucket].lineTo(c.x + hx, c.y + hy);
    }
    ctx.lineWidth = 1.4;
    for (var k = 0; k < BUCKETS; k++) {
      ctx.strokeStyle = "rgba(" + COLOR + "," + ((k + 0.5) / BUCKETS).toFixed(3) + ")";
      ctx.stroke(paths[k]);
    }
  }

  function loop(now) {
    raf = 0;
    draw(now);
    if (!reduce.matches && visible && !document.hidden) raf = requestAnimationFrame(loop);
  }
  function kick() { if (!raf) raf = requestAnimationFrame(loop); }

  hero.addEventListener("pointermove", function (e) {
    var r = canvas.getBoundingClientRect();
    pointer.x = e.clientX - r.left; pointer.y = e.clientY - r.top; pointer.active = true;
    kick();
  });
  hero.addEventListener("pointerleave", function () { pointer.active = false; kick(); });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible) kick();
    }).observe(hero);
  }
  document.addEventListener("visibilitychange", function () { if (!document.hidden) kick(); });
  if (reduce.addEventListener) reduce.addEventListener("change", kick);

  var rt;
  window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(resize, 120); });
  resize();
  kick();
})();
