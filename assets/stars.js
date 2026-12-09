/* Live background stars: a fixed canvas behind the page.
   Dark theme: soft white stars that twinkle and drift, with an occasional shooting star.
   Light theme: faint royal-green specks. Reduced motion: still stars. Paused while the tab is hidden.
   Stars stay out of a sidebar that has no panel behind it, so they never sit between its small text. */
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
  let W = 0, H = 0, stars = [], shoot = null, raf = 0, last = 0, holes = [], holesAt = 0;

  const alpha = (col) => { const m = col.match(/[\d.]+/g); return !m ? 0 : m.length > 3 ? +m[3] : 1; };
  const bare = (el) => {   // true when neither the element nor anything inside its top level paints a panel
    for (let p = el; p && p !== document.body; p = p.parentElement) if (alpha(getComputedStyle(p).backgroundColor) >= 0.5) return false;
    return ![...el.children].some((ch) => alpha(getComputedStyle(ch).backgroundColor) >= 0.5);
  };
  const findHoles = () => {
    holes = [];
    for (const el of document.querySelectorAll("nav.rail, .rail-box")) {
      const r = el.getBoundingClientRect();
      if (r.width && r.height && bare(el)) holes.push([r.left - 6, r.top - 6, r.right + 6, r.bottom + 6]);
    }
  };
  const inHole = (x, y) => holes.some((h) => x > h[0] && x < h[2] && y > h[1] && y < h[3]);

  const isDark = () => {
    const t = document.documentElement.getAttribute("data-theme");
    return t ? t === "dark" : darkOS.matches;
  };
  const seed = () => {
    const n = Math.round(Math.min(220, (W * H) / 7000));
    stars = Array.from({ length: n }, () => ({
      x: Math.random() * W, y: Math.random() * H,
      r: Math.random() * 1.1 + 0.3,
      p: Math.random() * Math.PI * 2,
      s: 0.5 + Math.random() * 1.5,
      v: (Math.random() - 0.5) * 0.04,
    }));
  };
  const fit = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = innerWidth, h = innerHeight;
    const reseed = Math.abs(w - W) > 1 || h > H + 160;   // ignore the phone address bar showing and hiding
    W = w; H = h;
    c.width = Math.round(W * dpr); c.height = Math.round(H * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (reseed || !stars.length) seed();
  };
  const draw = (t) => {
    const dark = isDark(), still = reduce.matches;
    if (t - holesAt > 400 || t < holesAt) { findHoles(); holesAt = t; }
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = dark ? "#ffffff" : "#136207";
    const k = dark ? 0.85 : 0.3;
    for (const s of stars) {
      const tw = still ? 0.7 : 0.3 + 0.7 * (0.5 + 0.5 * Math.sin((t / 1000) * s.s + s.p));
      if (!inHole(s.x, s.y)) {
        ctx.globalAlpha = tw * k;
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, 6.2832); ctx.fill();
      }
      if (!still) { s.x += s.v; if (s.x < -2) s.x = W + 2; else if (s.x > W + 2) s.x = -2; }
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
