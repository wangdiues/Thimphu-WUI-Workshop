/* Live night sky behind the page: a fixed canvas under all content.
   Dark theme: twinkling stars that drift and move a little with scrolling, a few bright stars with a soft glow,
   a faint Milky Way, six constellations seen from Bhutan (Big Dipper, Cassiopeia, Orion, Cygnus, Scorpius, Leo)
   whose lines and names fade slowly in and out, and an occasional shooting star.
   Light theme: faint royal-green specks and constellation lines only.
   Reduced motion: a still sky with the constellations shown. Paused while the tab is hidden. Not printed.
   Nothing is drawn over a sidebar that has no panel behind it, so the sky never sits between its small text. */
(() => {
  if (window.__bgStars) return;
  window.__bgStars = true;
  const css = document.createElement("style");
  css.textContent = ".bg-stars{position:fixed;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}@media print{.bg-stars{display:none}}";
  document.head.append(css);
  const c = document.createElement("canvas");
  c.className = "bg-stars";
  c.setAttribute("aria-hidden", "true");
  document.body.append(c);
  const ctx = c.getContext("2d");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const darkOS = matchMedia("(prefers-color-scheme: dark)");
  const TAU = Math.PI * 2;

  /* Constellations: star positions in a unit box, the lines between them, and where the box sits on screen
     (x, y as a share of the viewport, size as a share of the viewport's larger side). */
  const SKY = [
    { name: "Big Dipper", at: [0.05, 0.07, 0.17], phase: 0,
      s: [[0, 0.05], [0.02, 0.38], [0.3, 0.45], [0.34, 0.17], [0.56, 0.13], [0.76, 0.08], [1, 0.27]],
      e: [[0, 1], [1, 2], [2, 3], [3, 0], [3, 4], [4, 5], [5, 6]] },
    { name: "Cassiopeia", at: [0.8, 0.05, 0.12], phase: 3.1,
      s: [[0, 0.2], [0.25, 0.8], [0.5, 0.36], [0.75, 0.86], [1, 0.1]],
      e: [[0, 1], [1, 2], [2, 3], [3, 4]] },
    { name: "Orion", at: [0.86, 0.5, 0.11], phase: 1.4,
      s: [[0.15, 0.12], [0.78, 0.16], [0.35, 0.52], [0.47, 0.49], [0.59, 0.46], [0.24, 0.96], [0.88, 0.92], [0.46, -0.08]],
      e: [[7, 0], [7, 1], [0, 2], [1, 4], [2, 3], [3, 4], [2, 5], [4, 6]] },
    { name: "Cygnus", at: [0.02, 0.58, 0.1], phase: 4.4,
      s: [[0.5, 0], [0.5, 0.4], [0.52, 1], [0.08, 0.36], [0.92, 0.3]],
      e: [[0, 1], [1, 2], [3, 1], [1, 4]] },
    { name: "Scorpius", at: [0.52, 0.74, 0.15], phase: 2.2,
      s: [[0, 0.06], [0.08, 0.24], [0.04, 0.42], [0.25, 0.34], [0.38, 0.44], [0.48, 0.6], [0.53, 0.8], [0.68, 0.95], [0.86, 0.96], [0.97, 0.83], [0.91, 0.7]],
      e: [[0, 1], [1, 2], [1, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [9, 10]] },
    { name: "Leo", at: [0.36, 0.08, 0.14], phase: 5.3,
      s: [[0.1, 0.9], [0.14, 0.56], [0.26, 0.36], [0.15, 0.15], [0.32, 0], [1, 0.62], [0.7, 0.36], [0.72, 0.62]],
      e: [[0, 1], [1, 2], [2, 3], [3, 4], [2, 6], [6, 5], [5, 7], [7, 1]] },
  ];

  let W = 0, H = 0, dpr = 1, stars = [], bright = [], shapes = [], milky = null, shoot = null;
  let raf = 0, last = 0, holes = [], holesAt = -1e9;

  const alpha = (col) => { const m = col.match(/[\d.]+/g); return !m ? 0 : m.length > 3 ? +m[3] : 1; };
  const bare = (el) => {
    for (let p = el; p && p !== document.body; p = p.parentElement) if (alpha(getComputedStyle(p).backgroundColor) >= 0.5) return false;
    return ![...el.children].some((ch) => alpha(getComputedStyle(ch).backgroundColor) >= 0.5);
  };
  const findHoles = () => {
    holes = [];
    for (const el of document.querySelectorAll("nav.rail, .rail-box")) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && bare(el)) holes.push([r.left - 6, r.top - 6, r.right - r.left + 12, r.bottom - r.top + 12]);
    }
  };
  const isDark = () => {
    const t = document.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : darkOS.matches;
  };
  const gauss = () => (Math.random() + Math.random() + Math.random() - 1.5) / 1.5;

  const seed = () => {
    const n = Math.round(Math.min(240, (W * H) / 6500));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.05 + 0.3,
      p: Math.random() * TAU, s: 0.5 + Math.random() * 1.5, v: (Math.random() - 0.5) * 0.04,
    }));
    bright = Array.from({ length: Math.max(3, Math.round(n / 45)) }, () => ({
      x: Math.random() * W, y: Math.random() * H, r: 1.3 + Math.random() * 0.6, p: Math.random() * TAU, s: 0.3 + Math.random() * 0.5,
    }));
    const big = Math.max(W, H);
    const small = W < 640;
    shapes = SKY.filter((k, i) => !small || i % 2 === 0).map((k) => {
      const size = k.at[2] * big * (small ? 1.5 : 1);
      const ox = k.at[0] * W, oy = k.at[1] * H;
      return { name: k.name, phase: k.phase, e: k.e, pts: k.s.map(([x, y]) => [ox + x * size, oy + y * size * 0.8, 1.2 + Math.random() * 0.7]) };
    });
    milky = makeMilky();
  };
  /* The Milky Way: drawn once per size on its own canvas, then copied each frame. */
  const makeMilky = () => {
    const m = document.createElement("canvas");
    m.width = Math.round(W * dpr); m.height = Math.round(H * dpr);
    const g = m.getContext("2d");
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    const x0 = -0.1 * W, y0 = 1.05 * H, x1 = 1.1 * W, y1 = -0.05 * H;
    const len = Math.hypot(x1 - x0, y1 - y0), ux = (x1 - x0) / len, uy = (y1 - y0) / len, nx = -uy, ny = ux;
    const width = Math.min(W, H) * 0.22;
    for (let i = 0; i < 14; i++) {   // haze
      const t = Math.random() * len, d = gauss() * width * 0.4;
      const x = x0 + ux * t + nx * d, y = y0 + uy * t + ny * d, r = width * (0.6 + Math.random() * 0.6);
      const rg = g.createRadialGradient(x, y, 0, x, y, r);
      rg.addColorStop(0, "rgba(205,220,255,0.05)"); rg.addColorStop(1, "rgba(205,220,255,0)");
      g.fillStyle = rg; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
    }
    g.fillStyle = "#e8eeff";
    const dust = Math.round((len * width) / 260);
    for (let i = 0; i < dust; i++) {   // tiny stars along the band
      const t = Math.random() * len, d = gauss() * width;
      g.globalAlpha = 0.05 + Math.random() * 0.22 * (1 - Math.min(1, Math.abs(d) / width));
      g.beginPath(); g.arc(x0 + ux * t + nx * d, y0 + uy * t + ny * d, Math.random() * 0.6 + 0.2, 0, TAU); g.fill();
    }
    return m;
  };
  const fit = () => {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    const reseed = Math.abs(w - W) > 1 || h > H + 160;   // ignore the phone address bar showing and hiding
    W = w; H = h;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reseed || !stars.length) seed();
  };

  const dot = (x, y, r) => { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill(); };
  const draw = (t) => {
    const dark = isDark(), still = reduce.matches, sec = t / 1000;
    if (t - holesAt > 400 || t < holesAt) { findHoles(); holesAt = t; }
    ctx.clearRect(0, 0, W, H);
    ctx.save();
    if (holes.length) {   // keep the sky out of bare sidebars
      ctx.beginPath(); ctx.rect(0, 0, W, H);
      for (const h of holes) ctx.rect(h[0], h[1], h[2], h[3]);
      ctx.clip("evenodd");
    }
    const ink = dark ? "#ffffff" : "#136207", k = dark ? 0.85 : 0.3;
    const drift = still ? 0 : (scrollY * 0.03) % H;

    if (dark && milky) { ctx.globalAlpha = 0.9; ctx.drawImage(milky, 0, 0, W, H); }

    ctx.fillStyle = ink;
    for (const s of stars) {
      const tw = still ? 0.7 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin(sec * s.s + s.p));
      ctx.globalAlpha = tw * k;
      dot(s.x, (s.y - drift + H) % H, s.r);
      if (!still) { s.x += s.v; if (s.x < -2) s.x = W + 2; else if (s.x > W + 2) s.x = -2; }
    }
    for (const b of bright) {
      const tw = still ? 0.8 : 0.55 + 0.45 * Math.sin(sec * b.s + b.p);
      const y = (b.y - drift * 0.6 + H) % H;
      if (dark) {
        const rg = ctx.createRadialGradient(b.x, y, 0, b.x, y, b.r * 6);
        rg.addColorStop(0, `rgba(255,248,230,${0.35 * tw})`); rg.addColorStop(1, "rgba(255,248,230,0)");
        ctx.globalAlpha = 1; ctx.fillStyle = rg; dot(b.x, y, b.r * 6); ctx.fillStyle = ink;
      }
      ctx.globalAlpha = tw * k; dot(b.x, y, b.r);
    }

    ctx.font = 'italic 11px Georgia, "Times New Roman", serif';
    for (const sh of shapes) {
      const show = still ? 0.6 : Math.max(0, Math.sin(sec * 0.25 + sh.phase)) ** 1.5;   // slow fade in and out
      ctx.strokeStyle = ink; ctx.lineWidth = 0.8;
      ctx.globalAlpha = (dark ? 0.3 : 0.16) * show;
      if (ctx.globalAlpha > 0.005) {
        ctx.beginPath();
        for (const [a, b] of sh.e) { ctx.moveTo(sh.pts[a][0], sh.pts[a][1]); ctx.lineTo(sh.pts[b][0], sh.pts[b][1]); }
        ctx.stroke();
      }
      for (const [x, y, r] of sh.pts) {
        ctx.globalAlpha = (dark ? 0.55 + 0.4 * show : 0.22 + 0.2 * show);
        dot(x, y, r);
      }
      if (dark && show > 0.05) {
        const xs = sh.pts.map((p) => p[0]), ys = sh.pts.map((p) => p[1]);
        ctx.globalAlpha = 0.32 * show; ctx.fillStyle = "#dfe8dc";
        ctx.fillText(sh.name, Math.min(...xs), Math.max(...ys) + 16);
        ctx.fillStyle = ink;
      }
    }

    if (dark && !still) {
      if (!shoot && Math.random() < 0.0015) shoot = { x: Math.random() * W * 0.7, y: Math.random() * H * 0.35, d: 0 };
      if (shoot) {
        shoot.d += 11;
        const x = shoot.x + shoot.d, y = shoot.y + shoot.d * 0.42, len = 90;
        const g = ctx.createLinearGradient(x, y, x - len, y - len * 0.42);
        g.addColorStop(0, "rgba(255,255,255,.85)"); g.addColorStop(1, "rgba(255,255,255,0)");
        ctx.globalAlpha = 1; ctx.strokeStyle = g; ctx.lineWidth = 1.3;
        ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - len, y - len * 0.42); ctx.stroke();
        if (x - len > W || y - len > H) shoot = null;
      }
    }
    ctx.restore();
    ctx.globalAlpha = 1;
  };

  const loop = (t) => { raf = requestAnimationFrame(loop); if (t - last < 33) return; last = t; draw(t); };
  const start = () => {
    cancelAnimationFrame(raf);
    if (reduce.matches || document.hidden) { draw(performance.now()); return; }
    raf = requestAnimationFrame(loop);
  };
  fit(); start();
  addEventListener("resize", () => { fit(); holesAt = -1e9; draw(performance.now()); });
  addEventListener("scroll", () => { if (reduce.matches || document.hidden) { holesAt = -1e9; draw(performance.now()); } }, { passive: true });
  document.addEventListener("visibilitychange", start);
  reduce.addEventListener?.("change", start);
  darkOS.addEventListener?.("change", () => draw(performance.now()));
  new MutationObserver(() => draw(performance.now())).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
})();
