/* Progress tracker for the practical pages.
   Reads the "I ran this block" checkboxes that participant.js already saves
   (localStorage key "wui-participant-done-v1") and shows the progress:
   - a strip of small bars under "Run the practical" in the sidebar, one per block;
   - "N of M run" beside each stage (Setup, Analyse, Save, Verify);
   - a progress bar above the blocks, with a button that clears this page's ticks;
   - a "Ran" mark on every block that is ticked;
   - a second tick box and a "Next" link at the foot of every block.
   Loaded after participant.js, so the boxes already show the saved state. */
(() => {
  const boxes = [...document.querySelectorAll("input[data-done]")];
  if (!boxes.length) return;

  const css = `
.ticks{display:flex;gap:3px;padding:.15rem .6rem .45rem}
.tick{display:block;flex:1;min-width:4px;height:6px;border-radius:2px;background:var(--line)}
.tick.on{background:var(--teal)}
.tick:focus-visible{outline:2px solid var(--teal);outline-offset:2px}
.stage-count{font-weight:400;font-size:.85rem;color:var(--dim);margin-left:.6rem;font-variant-numeric:tabular-nums}
.stage-count.full{color:var(--teal);font-weight:650}
.blk.is-done{box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--teal) 45%,transparent)}
.blk.is-done>.blk-head h4::after{content:"✓ Ran";margin-left:.6rem;font-size:.8rem;font-weight:650;color:var(--teal-ink);background:var(--teal);border-radius:999px;padding:.08rem .55rem;vertical-align:middle;white-space:nowrap}
.blk .done{font-weight:600}
.run-progress{display:flex;flex-wrap:wrap;align-items:center;gap:.5rem 1rem;margin:1rem 0;padding:.7rem .9rem;border:1px solid var(--line);border-radius:8px}
.run-progress .rp-bar{display:block;flex:1 1 12rem;height:10px;border-radius:5px;background:var(--line);overflow:hidden}
.run-progress .rp-fill{display:block;height:100%;width:100%;background:var(--teal);transform:scaleX(0);transform-origin:left;transition:transform .25s}
@media (prefers-reduced-motion:reduce){.run-progress .rp-fill{transition:none}}
.run-progress .rp-text{font-variant-numeric:tabular-nums;font-weight:650}
.run-progress button{font:inherit;font-size:.85rem;padding:.25rem .7rem;border:1px solid var(--line);border-radius:6px;background:transparent;color:inherit;cursor:pointer}
.run-progress button.armed{border-color:currentColor;font-weight:650}
.run-progress .rp-hint{flex-basis:100%;margin:0;font-size:.85rem;color:var(--dim)}
.blk-foot{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:.5rem 1rem;margin-top:1rem;padding-top:.8rem;border-top:1px solid var(--line)}
.blk-next{font-weight:650;text-decoration:none;color:var(--teal)}
.blk-next:hover{text-decoration:underline}
@media print{.run-progress,.ticks,.blk-foot{display:none!important}}`;
  const style = document.createElement("style");
  style.textContent = css;
  document.head.append(style);

  const title = (box) => {
    const h = box.closest(".blk")?.querySelector("h4");
    return h ? h.textContent.trim() : box.dataset.done;
  };

  // Sidebar strip, under the "Run the practical" entry.
  const runLink = document.querySelector('.rail-toc a[data-rail$="-execute"]');
  if (runLink && !runLink.parentElement.querySelector(".ticks")) {
    const strip = document.createElement("span");
    strip.className = "ticks";
    for (const box of boxes) {
      const a = document.createElement("a");
      a.className = "tick";
      a.href = "#" + box.dataset.done;
      a.dataset.tick = box.dataset.done;
      a.title = title(box);
      a.setAttribute("aria-label", title(box));
      strip.append(a);
    }
    runLink.after(strip);
  }

  // Counts beside each stage heading.
  const stages = [...document.querySelectorAll("details.p1-stage")].map((d) => {
    const summary = d.querySelector(":scope > summary");
    const span = document.createElement("span");
    span.className = "stage-count";
    summary?.append(span);
    return { boxes: [...d.querySelectorAll("input[data-done]")], span };
  }).filter((s) => s.boxes.length);

  // Progress bar above the blocks.
  const firstStage = document.querySelector("details.p1-stage") || boxes[0].closest(".blk");
  const bar = document.createElement("div");
  bar.className = "run-progress";
  bar.innerHTML = '<span class="rp-text" aria-live="polite"></span><span class="rp-bar" role="progressbar" aria-label="Blocks run on this page" aria-valuemin="0"><span class="rp-fill"></span></span><button type="button">Clear my ticks on this page</button><p class="rp-hint">Tick “I ran this block” once a block finishes with no <code>Error</code> in the Console. Ticks stay in this browser.</p>';
  firstStage?.before(bar);
  const text = bar.querySelector(".rp-text"), fill = bar.querySelector(".rp-fill"), meter = bar.querySelector(".rp-bar");
  meter.setAttribute("aria-valuemax", String(boxes.length));

  const paint = () => {
    const n = boxes.filter((b) => b.checked).length;
    text.textContent = n === boxes.length ? `All ${n} blocks run ✓` : `${n} of ${boxes.length} blocks run`;
    fill.style.transform = `scaleX(${n / boxes.length})`;
    meter.setAttribute("aria-valuenow", String(n));
    for (const box of boxes) {
      box.closest(".blk")?.classList.toggle("is-done", box.checked);
      document.querySelector(`.tick[data-tick="${box.dataset.done}"]`)?.classList.toggle("on", box.checked);
    }
    for (const s of stages) {
      const k = s.boxes.filter((b) => b.checked).length;
      s.span.textContent = k === s.boxes.length ? `✓ ${k} of ${k} run` : `${k} of ${s.boxes.length} run`;
      s.span.classList.toggle("full", k === s.boxes.length);
    }
  };

  // A second tick box and a "Next" link at the foot of every block, so nobody has to scroll back up.
  // The foot box has no data-done: it only drives the header box, which participant.js saves.
  const feet = [];
  boxes.forEach((box, i) => {
    const blk = box.closest(".blk");
    if (!blk) return;
    const foot = document.createElement("footer");
    foot.className = "blk-foot";
    const label = document.createElement("label");
    label.className = "done";
    const twin = document.createElement("input");
    twin.type = "checkbox";
    label.append(twin, " I ran this block");
    foot.append(label);
    const next = boxes[i + 1]?.closest(".blk");
    const after = document.querySelector('section[id$="-generate"]');
    const target = next || after;
    if (target) {
      const a = document.createElement("a");
      a.className = "blk-next";
      a.href = "#" + target.id;
      a.textContent = next ? `Next: Block ${next.dataset.pos ? String(next.dataset.pos).padStart(2, "0") : i + 2} →` : "Next: find the outputs →";
      a.addEventListener("click", () => {
        for (let d = target.closest("details"); d; d = d.parentElement?.closest("details")) d.open = true;
      });
      foot.append(a);
    }
    blk.append(foot);
    twin.addEventListener("change", () => {
      box.checked = twin.checked;
      box.dispatchEvent(new Event("change"));
    });
    feet.push([box, twin]);
  });

  // participant.js saves each change; firing "change" keeps its saved list in step.
  // Clearing takes two clicks, so one stray click cannot wipe a morning's ticks.
  const clear = bar.querySelector("button");
  let armed = null;
  const disarm = () => { clearTimeout(armed); armed = null; clear.textContent = "Clear my ticks on this page"; clear.classList.remove("armed"); };
  clear.addEventListener("click", () => {
    if (!armed) {
      clear.textContent = "Click again to clear all ticks";
      clear.classList.add("armed");
      armed = setTimeout(disarm, 4000);
      return;
    }
    disarm();
    for (const box of boxes) if (box.checked) { box.checked = false; box.dispatchEvent(new Event("change")); }
    paint();
  });
  clear.addEventListener("blur", () => { if (armed) disarm(); });
  for (const box of boxes) box.addEventListener("change", paint);
  const paintFeet = () => { for (const [box, twin] of feet) twin.checked = box.checked; };
  for (const box of boxes) box.addEventListener("change", paintFeet);
  paint();
  paintFeet();
})();
