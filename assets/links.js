// Same-page links: open any closed section around the target, then hold the target in place while
// images and code above it finish loading (otherwise the page moves and the link stops short or overshoots).
(() => {
  let release = null;   // one target at a time: a new click releases the previous one
  const settle = (target) => {
    release?.();
    for (let d = target.closest("details:not([open])"); d; d = d.parentElement?.closest("details:not([open])")) d.open = true;
    const align = () => target.scrollIntoView({ block: "start", behavior: "instant" });
    align();
    const ro = new ResizeObserver(align);
    const timer = setTimeout(() => release?.(), 2500);
    const events = ["wheel", "touchstart", "keydown", "mousedown"];
    const stop = () => {
      ro.disconnect(); clearTimeout(timer);
      for (const ev of events) window.removeEventListener(ev, stop);
      if (release === stop) release = null;
    };
    release = stop;
    ro.observe(document.body);
    // The click's own mousedown has already fired, so only the reader's next action ends the hold.
    for (const ev of events) window.addEventListener(ev, stop, { passive: true });
  };
  const find = (hash) => { const id = decodeURIComponent(hash.slice(1)); return id ? document.getElementById(id) : null; };
  document.addEventListener("click", (event) => {
    const a = event.target.closest('a[href^="#"]');
    if (!a || a.classList.contains("zoom") || event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
    const target = find(a.getAttribute("href"));
    if (!target) return;
    event.preventDefault();
    // On phones the contents menu covers the page: close it (the block bars added by progress.js included).
    const menu = a.closest(".rail-box");
    if (menu && window.matchMedia("(max-width: 68rem)").matches) menu.open = false;
    history.pushState(null, "", a.getAttribute("href"));
    settle(target);
    if (target.id === "main") target.focus?.({ preventScroll: true });
  });
  window.addEventListener("popstate", () => { const t = location.hash && find(location.hash); if (t) settle(t); });
  if (location.hash) { const t = find(location.hash); if (t) settle(t); }
})();
