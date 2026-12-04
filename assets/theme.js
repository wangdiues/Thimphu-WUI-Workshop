// Theme switch: Auto (follow the system), Light, Dark. The choice is kept in this browser only; the tiny inline
// script in each page's <head> applies it before the page paints, so there is no flash.
(() => {
  const KEY = "wui-theme";
  const root = document.documentElement;
  const read = () => { try { return localStorage.getItem(KEY); } catch { return null; } };
  const write = (v) => { try { v ? localStorage.setItem(KEY, v) : localStorage.removeItem(KEY); } catch { /* private window */ } };
  const ORDER = ["auto", "light", "dark"];
  const LABEL = { auto: "Theme: auto", light: "Theme: light", dark: "Theme: dark" };
  const current = () => (["light", "dark"].includes(read()) ? read() : "auto");
  const apply = (mode) => {
    if (mode === "auto") delete root.dataset.theme; else root.dataset.theme = mode;
    for (const b of document.querySelectorAll("[data-theme-toggle]")) {
      b.textContent = LABEL[mode];
      b.setAttribute("aria-label", `${LABEL[mode]}. Click to change.`);
    }
  };
  apply(current());
  for (const b of document.querySelectorAll("[data-theme-toggle]"))
    b.addEventListener("click", () => {
      const next = ORDER[(ORDER.indexOf(current()) + 1) % ORDER.length];
      write(next === "auto" ? null : next);
      apply(next);
    });
})();
