/* Research thread: the drawn artwork, alive. Blue strands drift like loose strings and their motes fade at each break.
   Amber sparks ride the decision line and are the only thing that crosses. The still drawing stays as the fallback:
   reduced motion never starts this, and it stops whenever the artwork is off screen or the tab is hidden. */
(function () {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
  document.querySelectorAll(".r-thread").forEach(function (box) {
    var svg = box.querySelector("svg"), cv = document.createElement("canvas"), g = cv.getContext("2d");
    if (!g) return;
    var css = getComputedStyle(document.documentElement), BLUE = css.getPropertyValue("--cyan-400").trim(), AMBER = css.getPropertyValue("--amber-400").trim(), LIGHT = css.getPropertyValue("--amber-300").trim();
    var small = box.classList.contains("r-thread--small"), W = 0, H = 0, D = 1, t = 0, last = 0, raf = 0, seen = false, resized = false, born = 0, px = -1e4, py = 0, pvy = 0;
    /* The rest shape is sampled from the drawing itself, so at rest this is the same picture. x runs 0-1000, y 0-200. */
    function sample(path, n) {
      var len = path.getTotalLength(), s = {x: [], y: [], o: [], v: [], a: +(path.getAttribute("opacity") || 1), f: Math.random() * 6.28, w: 0.75 + Math.random() * 0.5};
      for (var i = 0; i < n; i++) { var p = path.getPointAtLength((len * i) / (n - 1)); s.x.push(p.x); s.y.push(p.y); s.o.push(0); s.v.push(0); }
      return s;
    }
    var strands = [].map.call(svg.querySelectorAll(".strands path"), function (p) { return sample(p, 14); }), line = sample(svg.querySelector(".line"), 81);
    var sparks = (small ? [0.1, 0.6] : [0.05, 0.38, 0.72]).map(function (u) { return {x: u * 1000, v: 34 + Math.random() * 7}; });
    var motes = Array.from({length: small ? 6 : 14}, function () { return mote({}, Math.random()); }), glow = [0, 0, 0];
    function mote(m, u) { m.s = strands[(Math.random() * strands.length) | 0]; m.u = u || 0; m.v = 0.07 + Math.random() * 0.06; return m; }
    function step(s, dt, k, tens, drift, push) {
      var n = s.x.length, sx = W / 1000, sy = H / 200, prev = s.o[0];
      for (var i = 0; i < n; i++) {
        var o = s.o[i], next = i < n - 1 ? s.o[i + 1] : o, want = drift * Math.sin(t * 0.42 * s.w + s.f + s.x[i] * 0.011) + drift * 0.5 * Math.sin(t * 0.27 + s.f * 2 - s.x[i] * 0.019);
        var a = k * (want - o) + tens * (prev + next - 2 * o) - 2.6 * s.v[i], dx = s.x[i] * sx - px, dy = s.y[i] * sy + o - py, q = (dx * dx + dy * dy) / 3600;
        if (q < 4) a += push * Math.exp(-q) * ((dy < 0 ? -1 : 1) * 620 + pvy * 1.6);
        prev = o; s.v[i] += a * dt; s.o[i] = o + s.v[i] * dt;
      }
    }
    function at(s, i) { return [s.x[i] * W / 1000, s.y[i] * H / 200 + s.o[i]]; }
    function along(s, u) { var f = Math.max(0, Math.min(0.9999, u)) * (s.x.length - 1), i = f | 0, a = at(s, i), b = at(s, i + 1); f -= i; return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]; }
    function trace(s, to) {
      var n = s.x.length, p = at(s, 0); g.beginPath(); g.moveTo(p[0], p[1]);
      for (var i = 1; i < n - 1; i++) { var b = at(s, i), c = at(s, i + 1); if (to && s.x[i] > to) break; g.quadraticCurveTo(b[0], b[1], (b[0] + c[0]) / 2, (b[1] + c[1]) / 2); }
      if (!to) { p = at(s, n - 1); g.lineTo(p[0], p[1]); } g.stroke();
    }
    function dot(p, r, c, a) { g.globalAlpha = a; g.fillStyle = c; g.beginPath(); g.arc(p[0], p[1], r, 0, 6.3); g.fill(); }
    function lineAt(x) { return along(line, x / 1000); }
    function tick(now) {
      raf = requestAnimationFrame(tick);
      if (resized) { resized = false; size(); } /* resizing clears the canvas, so it happens right before a draw */
      var dt = Math.min(0.05, (now - last) / 1000 || 0.016); last = now; born += dt;
      for (var left = dt; left > 0.0001; left -= 0.0167) {
        var h = Math.min(left, 0.0167); t += h;
        strands.forEach(function (s) { step(s, h, 9, 26, H * 0.022, 1); });
        step(line, h, 26, 60, H * 0.008, 0.16);
      }
      pvy *= 0.86;
      sparks.forEach(function (p) {
        var was = p.x; p.x += p.v * dt;
        [250, 500, 750].forEach(function (b, i) {
          if (was < b && p.x >= b) { /* The decision arrives: the break lights briefly and the new strands stir. */
            glow[i] = 1; var ly = lineAt(b)[1];
            strands.forEach(function (s) { if (s.x[0] >= b - 1 && s.x[0] < b + 60) { var d = at(s, 0)[1] - ly; for (var j = 0; j < 4; j++) s.v[j] += (d < 0 ? -1 : 1) * 26 * Math.exp(-Math.abs(d) / 60) * (1 - j / 4); } });
          }
        });
        if (p.x > 1000) p.x -= 1000;
      });
      motes.forEach(function (m) { m.u += m.v * dt; if (m.u >= 1) mote(m); });
      g.setTransform(D, 0, 0, D, 0, 0); g.clearRect(0, 0, W, H); g.lineCap = "round";
      g.strokeStyle = BLUE; g.lineWidth = 1.25; strands.forEach(function (s) { g.globalAlpha = s.a * 0.8; trace(s); });
      motes.forEach(function (m) { dot(along(m.s, m.u), 1.7, BLUE, 0.95 * Math.sin(Math.PI * m.u) * Math.min(1, born)); });
      glow.forEach(function (v, i) {
        if (v < 0.01) return; glow[i] = v * Math.exp(-dt * 1.6); var x = W * (i + 1) / 4, y = lineAt((i + 1) * 250)[1], q = g.createLinearGradient(0, y - H * 0.45, 0, y + H * 0.45);
        q.addColorStop(0, "transparent"); q.addColorStop(0.5, LIGHT); q.addColorStop(1, "transparent"); g.globalAlpha = v * 0.8; g.strokeStyle = q; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - H * 0.45); g.lineTo(x, y + H * 0.45); g.stroke();
      });
      var e = small ? 1 : 1 - Math.pow(1 - Math.min(1, born / 1.8), 4);
      g.globalAlpha = 1; g.strokeStyle = AMBER; g.lineWidth = 3; trace(line, e < 1 ? e * 1000 : 0);
      if (e >= 1) sparks.forEach(function (p) {
        var edge = Math.min(1, p.x / 30, (1000 - p.x) / 30);
        for (var i = 8; i > 0; i--) if (p.x - i * 3 > 0) dot(lineAt(p.x - i * 3), 2.2, LIGHT, edge * 0.5 * (1 - i / 9));
        dot(lineAt(p.x), 3.6, "#fff1e2", edge);
      });
      g.globalAlpha = 1;
    }
    function size() { var r = svg.getBoundingClientRect(); W = r.width; H = r.height; D = Math.min(2, window.devicePixelRatio || 1); cv.width = Math.round(W * D); cv.height = Math.round(H * D); cv.style.height = H + "px"; }
    function run() { var on = seen && !document.hidden; if (on && !raf) { last = performance.now(); raf = requestAnimationFrame(tick); } if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } box.dataset.moving = on ? "yes" : "no"; }
    cv.setAttribute("aria-hidden", "true"); cv.style.cssText = "position:absolute;left:0;top:0;width:100%;pointer-events:none"; box.appendChild(cv); svg.style.visibility = "hidden"; size();
    new ResizeObserver(function () { resized = true; }).observe(svg);
    new IntersectionObserver(function (e) { seen = e[e.length - 1].isIntersecting; run(); }).observe(svg);
    document.addEventListener("visibilitychange", run);
    box.addEventListener("pointermove", function (e) { if (e.pointerType === "touch") return; var r = cv.getBoundingClientRect(), y = e.clientY - r.top; if (px > -1e3) pvy = Math.max(-260, Math.min(260, pvy + (y - py) * 12)); px = e.clientX - r.left; py = y; });
    box.addEventListener("pointerleave", function () { px = -1e4; pvy = 0; });
  });
})();
