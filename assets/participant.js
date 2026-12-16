// Participant guide: ticks, copy buttons, presenter view, where-am-I line, code markers, glossary pop-ups, quick checks,
// the Finish page and the lightbox.
(() => {
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem(key); return v === null ? fallback : JSON.parse(v); } catch { return fallback; } },
    set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* private window */ } },
  };

  // Presenter view (remembered in this browser).
  const presentBtn = document.querySelector("[data-present]");
  const setPresenter = (on) => {
    document.documentElement.classList.toggle("presenter", on);
    presentBtn?.setAttribute("aria-pressed", String(on));
  };
  setPresenter(store.get("wui-presenter", false));
  presentBtn?.addEventListener("click", () => {
    const on = !document.documentElement.classList.contains("presenter");
    setPresenter(on); store.set("wui-presenter", on);
  });

  // "I ran this block" ticks.
  const KEY = "wui-participant-done-v1" + (window.wuiSuffix || "");
  const done = new Set(store.get(KEY, []));
  const boxes = [...document.querySelectorAll("[data-done]")];
  const count = document.querySelector("[data-count]");
  const paint = () => {
    for (const box of boxes) {
      const id = box.dataset.done;
      box.checked = done.has(id);
      box.closest(".blk")?.classList.toggle("is-done", box.checked);
      document.querySelector(`[data-tick="${id}"]`)?.classList.toggle("on", box.checked);
    }
    const counted = boxes.filter((b) => b.dataset.done.startsWith("practical-"));
    if (count && counted.length) count.textContent = `${counted.filter((b) => b.checked).length} of ${counted.length} run`;
  };
  for (const box of boxes)
    box.addEventListener("change", () => { box.checked ? done.add(box.dataset.done) : done.delete(box.dataset.done); store.set(KEY, [...done]); paint(); });
  paint();

  // Copy buttons: whole scripts (data-copy = id of a code element) and single blocks (data-copy-text).
  const copy = async (text, status, fallbackEl) => {
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = "Copied. Paste it into RStudio.";
    } catch {
      if (fallbackEl instanceof HTMLTextAreaElement) {
        fallbackEl.value = text;
        fallbackEl.hidden = false;
        fallbackEl.focus();
        fallbackEl.select();
        status.textContent = "Selected. Press Ctrl+C to copy.";
      } else if (fallbackEl) {
        fallbackEl.closest("details")?.setAttribute("open", "");
        const range = document.createRange(); range.selectNodeContents(fallbackEl);
        const sel = window.getSelection(); sel.removeAllRanges(); sel.addRange(range);
        status.textContent = "Selected. Press Ctrl+C to copy.";
      } else status.textContent = "Copy failed: select the code and press Ctrl+C.";
    }
    setTimeout(() => { status.textContent = ""; }, 4000);
  };
  for (const button of document.querySelectorAll("[data-copy]")) {
    const code = document.getElementById(button.dataset.copy);
    const status = button.parentElement.querySelector(".copy-status");
    button.addEventListener("click", () => copy(code.textContent, status, code));
  }
  // Each single-block button gets its own fallback box, placed just after the button and filled with the button's
  // own text. (Before 2026-12-06 the fallback selected the block's first code, so a small "Look at the result"
  // command could select the whole analysis block when the clipboard was blocked.)
  const fallbackBox = (button) => {
    const head = button.parentElement;
    let box = head.nextElementSibling;
    if (!(box instanceof HTMLTextAreaElement && box.hasAttribute("data-copy-fallback"))) {
      box = document.createElement("textarea");
      box.setAttribute("data-copy-fallback", "");
      box.setAttribute("aria-label", "Code to copy");
      box.readOnly = true;
      box.hidden = true;
      box.rows = Math.min(14, button.dataset.copyText.split("\n").length + 1);
      box.style.cssText = "width:100%;margin:.3rem 0;font-family:var(--mono,monospace);font-size:.85rem";
      head.after(box);
    }
    return box;
  };
  for (const button of document.querySelectorAll("[data-copy-text]")) {
    const status = button.parentElement.querySelector(".copy-status");
    button.addEventListener("click", () => copy(button.dataset.copyText, status, fallbackBox(button)));
  }

  // Numbered markers: point at an explanation to light up its code line, and the other way round.
  for (const blk of document.querySelectorAll(".blk")) {
    const items = [...blk.querySelectorAll(".explain li")];
    const lines = [...blk.querySelectorAll(".ln")];
    items.forEach((li, i) => {
      const n = String(i + 1);
      const line = lines.find((l) => [...l.querySelectorAll(".mk")].some((m) => m.textContent === n));
      if (!line) return;
      const on = () => { li.classList.add("lit"); line.classList.add("lit"); };
      const off = () => { li.classList.remove("lit"); line.classList.remove("lit"); };
      li.addEventListener("mouseenter", on); li.addEventListener("mouseleave", off);
      for (const mk of line.querySelectorAll(".mk")) if (mk.textContent === n) { mk.addEventListener("mouseenter", on); mk.addEventListener("mouseleave", off); }
    });
  }

  // Glossary: the first use of each term on a page becomes a link to the Reference page that also opens a short
  // definition on hover, keyboard focus or a first tap. The definitions come from the page itself (glossary-data).
  let GLOSSARY = [];
  try { GLOSSARY = JSON.parse(document.getElementById("glossary-data")?.textContent || "[]"); } catch { GLOSSARY = []; }
  if (GLOSSARY.length) {
    const escapeRe = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const scope = [...document.querySelectorAll("main p, main li, main dd")]
      .filter((el) => !el.closest("pre, .blk-index, .pager, .console, .explain, .gloss, .qz, .record, h1, h2, h3, h4"));
    const tip = document.createElement("div");
    tip.className = "gl-tip"; tip.id = "gl-tip"; tip.setAttribute("role", "tooltip"); tip.hidden = true;
    document.body.append(tip);
    let openFor = null;
    const show = (a) => {
      const g = GLOSSARY.find((x) => x.id === a.dataset.gl);
      if (!g) return;
      tip.textContent = "";
      const b = document.createElement("b"); b.textContent = g.term;
      const d = document.createElement("span"); d.textContent = " " + g.def;
      tip.append(b, d);
      tip.hidden = false;
      const r = a.getBoundingClientRect();
      const w = Math.min(320, window.innerWidth - 24);
      tip.style.width = w + "px";
      tip.style.left = Math.max(12, Math.min(r.left + window.scrollX, window.scrollX + window.innerWidth - w - 12)) + "px";
      tip.style.top = (r.bottom + window.scrollY + 6) + "px";
      a.setAttribute("aria-describedby", "gl-tip");
      openFor = a;
    };
    const hide = () => { tip.hidden = true; openFor?.removeAttribute("aria-describedby"); openFor = null; };
    for (const g of GLOSSARY) {
      let linked = false;
      for (const term of g.match) {
        const re = new RegExp(`(^|[^\\w-])(${escapeRe(term)})(?![\\w-])`);
        for (const el of scope) {
          const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT,
            { acceptNode: (n) => (n.parentElement.closest("a, code, kbd, button, label, .gl") ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT) });
          let node;
          while ((node = walker.nextNode())) {
            const m = re.exec(node.data);
            if (!m) continue;
            const hit = node.splitText(m.index + m[1].length); hit.splitText(m[2].length);
            const a = document.createElement("span");
            a.className = "gl"; a.tabIndex = 0; a.dataset.gl = g.id; a.textContent = hit.data;
            a.addEventListener("mouseenter", () => show(a));
            a.addEventListener("mouseleave", () => { if (openFor === a && document.activeElement !== a) hide(); });
            a.addEventListener("focus", () => show(a));
            a.addEventListener("blur", hide);
            a.addEventListener("click", () => (openFor === a && !tip.hidden ? hide() : show(a)));
            hit.replaceWith(a); linked = true; break;
          }
          if (linked) break;
        }
        if (linked) break;
      }
    }
    document.addEventListener("keydown", (event) => { if (event.key === "Escape") hide(); });
    document.addEventListener("click", (event) => { if (openFor && !event.target.closest(".gl, .gl-tip")) hide(); });
    window.addEventListener("resize", hide);
  }

  // Quick checks: pick an answer, see right or wrong and why. The first answer to each question is what counts.
  const QKEY = "wui-quiz-v1" + (window.wuiSuffix || "");
  const answers = store.get(QKEY, {});
  const quizzes = [...document.querySelectorAll("[data-quiz]")];
  const scoreLine = document.querySelector("[data-quiz-score]");
  const paintScore = () => {
    if (!scoreLine || !quizzes.length) return;
    const tried = quizzes.filter((q) => q.dataset.quiz in answers);
    const right = tried.filter((q) => answers[q.dataset.quiz]).length;
    scoreLine.textContent = tried.length ? `First answers right: ${right} of ${tried.length} answered (${quizzes.length} questions).` : "";
  };
  const mark = (fs, input) => {
    const ok = input.hasAttribute("data-ok");
    fs.classList.remove("is-right", "is-wrong");
    fs.classList.add(ok ? "is-right" : "is-wrong");
    for (const l of fs.querySelectorAll(".qz-opt")) l.classList.toggle("is-ok", ok && l.contains(input));
    fs.querySelector(".qz-fb").textContent = ok ? "Right." : "Not quite. Try another answer, or open the answer below.";
    if (ok) fs.querySelector(".qz-why").open = true;
    if (!(fs.dataset.quiz in answers)) { answers[fs.dataset.quiz] = ok; store.set(QKEY, answers); }
    paintScore();
  };
  for (const fs of quizzes)
    for (const input of fs.querySelectorAll("input")) input.addEventListener("change", () => mark(fs, input));
  paintScore();

  // Finish page: counts of ticked blocks and quick-check answers, record of completion, feedback draft.
  const countCells = document.querySelectorAll("[data-count-ids]");
  if (countCells.length) {
    const ids = (el, attr) => el.getAttribute(attr).trim().split(/\s+/).filter(Boolean);
    const completed = [];
    let blocksDone = 0, blocksAll = 0;
    for (const row of document.querySelectorAll("[data-practical]")) {
      let full = true;
      for (const cell of row.querySelectorAll("[data-count-ids]")) {
        const list = ids(cell, "data-count-ids");
        const n = list.filter((id) => done.has(id)).length;
        cell.textContent = `${n} of ${list.length}`;
        cell.classList.toggle("is-full", n === list.length);
        blocksDone += n; blocksAll += list.length;
        if (n < list.length) full = false;
      }
      const qcell = row.querySelector("[data-quiz-ids]");
      if (qcell) {
        const qs = ids(qcell, "data-quiz-ids");
        const answered = qs.filter((id) => id in answers);
        qcell.textContent = answered.length ? `${answered.filter((id) => answers[id]).length} right of ${answered.length} answered` : `0 of ${qs.length} answered`;
      }
      if (full) completed.push(row.querySelector(".row-name").textContent + ": " + row.querySelector("small").textContent);
    }
    const summary = document.querySelector("[data-progress-summary]");
    if (summary) summary.textContent = `${blocksDone} of ${blocksAll} blocks ticked on pages 2 to 5.`;
    const list = document.querySelector("[data-record-list]");
    if (list && completed.length) {
      list.textContent = "";
      for (const c of completed) { const li = document.createElement("li"); li.textContent = c; list.append(li); }
    }
    const date = document.querySelector("[data-record-date]");
    if (date) date.textContent = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
    const nameIn = document.getElementById("record-name");
    const nameOut = document.querySelector("[data-record-name]");
    if (nameIn && nameOut) {
      nameIn.value = store.get("fire-record-name", "");
      const paintName = () => { nameOut.textContent = nameIn.value.trim() || "Your name"; };
      nameIn.addEventListener("input", () => { store.set("fire-record-name", nameIn.value); paintName(); });
      paintName();
    }
    document.querySelector("[data-print-record]")?.addEventListener("click", () => {
      document.documentElement.classList.add("print-record");
      window.print();
    });
    window.addEventListener("afterprint", () => document.documentElement.classList.remove("print-record"));
  }
  const form = document.querySelector("[data-feedback]");
  if (form) {
    const FKEY = "fire-feedback-draft-v1" + (window.wuiSuffix || "");
    const draft = store.get(FKEY, {});
    for (const el of form.elements) {
      if (!el.name || !(el.name in draft)) continue;
      if (el.type === "radio") el.checked = el.value === draft[el.name]; else el.value = draft[el.name];
    }
    const save = () => {
      const data = {};
      for (const el of form.elements) if (el.name && (el.type !== "radio" || el.checked)) data[el.name] = el.value;
      store.set(FKEY, data); return data;
    };
    form.addEventListener("input", save);
    form.addEventListener("change", save);
    const status = form.querySelector(".copy-status");
    form.querySelector("[data-fb-copy]")?.addEventListener("click", () => {
      const data = save();
      const lines = ["Burn severity mapping workshop, Paro and Thimphu: feedback"];
      for (const q of form.querySelectorAll(".fb-q")) {
        const label = q.querySelector("legend, label")?.textContent.trim();
        const name = q.querySelector("[name]")?.name;
        lines.push(`${label}\n${data[name] || "(no answer)"}`);
      }
      copy(lines.join("\n\n"), status, null);
    });
    form.querySelector("[data-fb-clear]")?.addEventListener("click", () => { form.reset(); store.set(FKEY, {}); });
  }

  // Lightbox for figures.
  const lightbox = document.querySelector(".lightbox");
  if (lightbox?.showModal) {
    const big = lightbox.querySelector("img");
    for (const link of document.querySelectorAll("a.zoom")) {
      link.addEventListener("click", (event) => {
        event.preventDefault();
        big.src = link.href; big.alt = link.querySelector("img")?.alt || "";
        lightbox.showModal();
      });
    }
    lightbox.addEventListener("click", (event) => { if (event.target === lightbox) lightbox.close(); });
  }

  // Where am I: the section in the rail, and on practical pages "Step 1 › Block 08 of 10" in the sticky bar.
  const links = new Map([...document.querySelectorAll("[data-rail]")].map((a) => [a.dataset.rail, a]));
  const now = document.querySelector("[data-now]");
  const pageTitle = now?.textContent || "";
  const box = document.querySelector(".rail-box");
  const narrow = window.matchMedia("(max-width: 68rem)");
  const fitRail = () => { if (box) box.open = !narrow.matches; };
  fitRail(); narrow.addEventListener?.("change", fitRail);
  box?.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => { if (narrow.matches) box.open = false; }));
  const sections = [...document.querySelectorAll("[data-section]")];
  const blocks = [...document.querySelectorAll(".blk[data-step]")];
  let last = "";
  const top = (el) => el.getBoundingClientRect().top + window.scrollY;
  const onScroll = () => {
    const y = window.scrollY + window.innerHeight * 0.3;
    let sec = null; for (const s of sections) if (top(s) <= y) sec = s.dataset.section;
    let blk = null; for (const b of blocks) if (b.getClientRects().length && top(b) <= y) blk = b;
    if (blk && sec && !blk.closest(`[data-section="${sec}"]`)) blk = null;
    const key = `${sec}|${blk?.id}`;
    if (key === last) return; last = key;
    for (const [k, a] of links) a.toggleAttribute("aria-current", k === sec);
    document.querySelectorAll(".tick.here").forEach((t) => t.classList.remove("here"));
    let label = pageTitle;
    if (blk) {
      document.querySelector(`[data-tick="${blk.dataset.step}"]`)?.classList.add("here");
      const step = "";
      label = `${pageTitle}${step ? " › " + step : ""} › Block ${blk.dataset.pos} of ${blk.dataset.total}`;
    } else if (sec && links.get(sec)) label = `${pageTitle} › ${links.get(sec).textContent.trim()}`;
    if (now) now.textContent = label;
  };
  let ticking = false;
  window.addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(() => { onScroll(); ticking = false; }); } }, { passive: true });
  onScroll();
})();
