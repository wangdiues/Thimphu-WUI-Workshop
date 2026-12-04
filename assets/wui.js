/* Interactive tools for the Thimphu WUI guide (Practical 01). Plain JavaScript; works offline. */
(function () {
  "use strict";
  var COL = {"intermix": "#D55E00", "interface": "#E69F00", "non-WUI vegetated": "#009E73",
             "non-WUI developed": "#555555", "non-WUI other": "#dddddd"};
  var fmt = function (x, d) { return Number(x).toLocaleString("en", {maximumFractionDigits: d, minimumFractionDigits: 0}); };

  function classify(form) {
    var cells = JSON.parse(form.dataset.cells);
    var rule = form.querySelector("input[name=cl-rule]:checked").dataset;
    var D = +rule.d, V = +rule.v, P = +rule.p, A = +rule.a;
    var q = function (n) { return form.elements[n]; };
    var n = +q("n").value, veg = +q("veg").value, dist = +q("dist").value, area = +q("area").value, r = q("r").value;
    var km2 = cells[r] * 0.0025, dens = n / km2;
    form.querySelectorAll("input[type=range]").forEach(function (el) {
      var o = el.parentNode.querySelector("output"); o.textContent = fmt(el.value, 1) + o.dataset.unit;
    });
    var set = function (k, t) { form.querySelector('[data-out="' + k + '"]').textContent = t; };
    set("n", fmt(n, 0)); set("km2", fmt(km2, 4)); set("density", fmt(dens, 1));
    var dense = dens > D, vegd = veg >= V, near = dist <= P && area >= A;
    var step = function (k, state, text) { var li = form.querySelector('[data-step="' + k + '"]'); li.dataset.state = state; li.innerHTML = text; };
    step("dense", dense ? "yes" : "no", "Density " + fmt(dens, 1) + " " + (dense ? "&gt;" : "≤") + " D = " + fmt(D, 2) + ": <b>" + (dense ? "yes" : "no") + "</b>");
    step("veg", vegd ? "yes" : "no", "Vegetation " + veg + "% " + (vegd ? "≥" : "&lt;") + " V = " + V + "%: <b>" + (vegd ? "yes" : "no") + "</b>");
    var why = area < A ? "the patch is smaller than A = " + fmt(A, 1) + " km², so it does not count" :
              fmt(dist, 0) + " m " + (dist <= P ? "≤" : "&gt;") + " P = " + fmt(P, 0) + " m";
    step("near", !dense || vegd ? "skip" : (near ? "yes" : "no"),
         "Near a large patch? " + why + (!dense || vegd ? " (not asked for this cell)" : ": <b>" + (near ? "yes" : "no") + "</b>"));
    var cls = dense ? (vegd ? "intermix" : (near ? "interface" : "non-WUI developed")) : (vegd ? "non-WUI vegetated" : "non-WUI other");
    var out = form.querySelector('[data-out="class"]'); out.textContent = cls; out.style.setProperty("--c", COL[cls]);
  }

  function initClassify(form) {
    var defaults = {};
    Array.prototype.forEach.call(form.elements, function (el) { if (el.name) defaults[el.id || el.value] = el.type === "radio" ? el.checked : el.value; });
    var syncR = function () {
      var r = form.querySelector("input[name=cl-rule]:checked").dataset.r;
      form.elements.r.value = r;
    };
    form.addEventListener("input", function (e) { if (e.target.name === "cl-rule") syncR(); classify(form); });
    form.addEventListener("change", function (e) { if (e.target.name === "cl-rule") syncR(); classify(form); });
    form.querySelector("[data-tool-reset]").addEventListener("click", function () {
      Array.prototype.forEach.call(form.elements, function (el) {
        if (!el.name) return;
        if (el.type === "radio") el.checked = defaults[el.value]; else if (el.id in defaults) el.value = defaults[el.id];
      });
      classify(form);
    });
    classify(form);
  }

  function initOat(box) {
    var data = JSON.parse(box.dataset.oat), bars = box.querySelector(".tool-bars"), text = box.querySelector(".tool-oat-text");
    var show = function (p, i) {
      var x = p.values[i], dA = x.km2 - data.base.km2, dS = x.share - data.base.share;
      bars.querySelectorAll(".tool-bar").forEach(function (b, j) { b.setAttribute("aria-pressed", j === i ? "true" : "false"); });
      text.innerHTML = "<b>" + p.label + " = " + x.v + "</b>" + (x.base ? " (baseline)" : "") + ": WUI area <b>" + fmt(x.km2, 1) +
        " km²</b> (" + (dA >= 0 ? "+" : "−") + fmt(Math.abs(dA), 1) + " km²), of which intermix " + fmt(x.intermix, 1) +
        " km²; <b>" + fmt(x.b, 0) + "</b> buildings in WUI, a share of <b>" + fmt(x.share, 1) + "%</b> (" +
        (dS >= 0 ? "+" : "−") + fmt(Math.abs(dS), 1) + " pp). Across all values of this setting the share moves by " +
        fmt(p.pp, 1) + " pp.";
    };
    var pick = function (key) {
      var p = data.params[key];
      box.querySelectorAll(".tool-tab").forEach(function (t) { t.setAttribute("aria-pressed", t.dataset.param === key ? "true" : "false"); });
      bars.innerHTML = "";
      p.values.forEach(function (x, i) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "tool-bar";
        b.setAttribute("aria-label", p.label + " " + x.v + ": building share " + fmt(x.share, 1) + "%");
        b.innerHTML = '<span class="v">' + x.v + (x.base ? "*" : "") + '</span><span class="bar-wrap"><span class="bar" style="display:block;width:' +
          x.share + '%"></span></span><span class="pct">' + fmt(x.share, 1) + "%</span>";
        b.addEventListener("click", function () { show(p, i); });
        bars.appendChild(b);
      });
      var bi = p.values.findIndex(function (x) { return !x.base; });
      show(p, bi < 0 ? 0 : bi);
    };
    box.querySelectorAll(".tool-tab").forEach(function (t) { t.addEventListener("click", function () { pick(t.dataset.param); }); });
    pick(box.querySelector(".tool-tab").dataset.param);
  }

  document.querySelectorAll('[data-tool="cells"]').forEach(function (box) {
    var inp = box.querySelector("input"), out = box.querySelector('[data-out="ca"]');
    var upd = function () { var n = Math.max(0, +inp.value || 0), km = n * 0.0025;
      out.innerHTML = fmt(n, 0) + " cells × 0.0025 = <b>" + fmt(km, 4) + " km²</b> = " + fmt(km * 100, 2) + " ha"; };
    inp.addEventListener("input", upd); upd();
  });
  document.querySelectorAll('[data-tool="classify"]').forEach(initClassify);
  document.querySelectorAll('[data-tool="oat"]').forEach(initOat);
})();

  /* Calculators of the structural WUI guide sections. */
  (function () {
    var $ = function (id) { return document.getElementById("sg-" + id); };
    var fmt = function (n) { return Number(n).toLocaleString("en-US"); };
    if ($("circle")) {
      var radius = function (r) {
        var n = {250: 81, 500: 317, 1000: 1257}[r];
        $("circle").setAttribute("r", r * .12); $("rc").textContent = fmt(n); $("ra").textContent = (n * .0025).toFixed(4) + " km²";
        document.querySelectorAll("[data-sg-radius]").forEach(function (b) { b.setAttribute("aria-pressed", b.dataset.sgRadius == r ? "true" : "false"); });
      };
      document.querySelectorAll("[data-sg-radius]").forEach(function (b) { b.addEventListener("click", function () { radius(+b.dataset.sgRadius); }); });
      radius(500);
    }
    if ($("density")) {
      var density = function () {
        var n = +$("density").value; $("bn").textContent = n; $("bd").textContent = (n / .7925).toFixed(2);
        $("pass").textContent = n / .7925 > 6.17 ? "Passes the US density rule (more than 6.17 per km²)" : "Does not pass the US density rule";
      };
      $("density").addEventListener("input", density); density();
    }
    if ($("wb")) {
      var shares = function () {
        var b = +$("wb").value, c = +$("wc").value;
        $("wbout").textContent = fmt(b); $("wcout").textContent = fmt(c);
        $("share").textContent = (b / 29799 * 100).toFixed(2) + "%"; $("outside").textContent = fmt(29799 - b);
        $("area").textContent = fmt(Math.round(c * .0025 * 100) / 100) + " km²";
      };
      $("wb").addEventListener("input", shares); $("wc").addEventListener("input", shares); shares();
    }
  })();

  /* Calculators of the Practical 02 UNDERSTAND stage (wui_guide_p02.py). */
  (function () {
    var $ = function (id) { return document.getElementById("p2-" + id); };
    var G = ["Chang", "Dagala", "Genye", "Kawang", "Lingzhi", "Mewang", "Naro", "Soe"];
    document.querySelectorAll(".p2-chip").forEach(function (c) { c.style.setProperty("--h", c.dataset.g * 45); });
    if ($("sim")) {
      var keys = ["tp", "fn", "fp", "tn"], start = {tp: 5, fn: 1, fp: 2, tn: 2};
      var pc = function (x) { return isFinite(x) ? (100 * x).toFixed(1) + "%" : "–"; };
      var sim = function () {
        var c = {}; keys.forEach(function (k) { c[k] = +$(k).value; $("o-" + k).textContent = c[k]; });
        var n = c.tp + c.fn + c.fp + c.tn, se = c.tp / (c.tp + c.fn), sp = c.tn / (c.tn + c.fp);
        $("o-n").textContent = n; $("o-sens").textContent = pc(se); $("o-spec").textContent = pc(sp);
        $("o-j").textContent = isFinite(se + sp) ? (se + sp - 1).toFixed(3) : "–";
        $("o-acc").textContent = n ? pc((c.tp + c.tn) / n) : "–";
      };
      keys.forEach(function (k) { $(k).addEventListener("input", sim); });
      $("reset").addEventListener("click", function () { keys.forEach(function (k) { $(k).value = start[k]; }); sim(); });
      sim();
    }
    if ($("cv")) {
      var fold = function (i) {
        $("fold").value = i;
        document.querySelectorAll("[data-p2-gw]").forEach(function (g) {
          var t = +g.dataset.p2Gw === i; g.classList.toggle("is-test", t);
          g.querySelector("[data-role]").textContent = t ? "Testing" : "Training";
        });
        $("cv-text").innerHTML = "<b>Fold " + (i + 1) + "</b><br>Select the best rule using " +
          G.filter(function (_, k) { return k !== i; }).join(", ") + ".<br>Test the selected rule using only <b>" + G[i] + "</b>.";
        $("prev").disabled = i === 0; $("next").disabled = i === 7;
      };
      $("fold").addEventListener("change", function () { fold(+$("fold").value); });
      $("prev").addEventListener("click", function () { fold(Math.max(0, +$("fold").value - 1)); });
      $("next").addEventListener("click", function () { fold(Math.min(7, +$("fold").value + 1)); });
      fold(0);
    }
    if ($("boot")) {
      $("draw").addEventListener("click", function () {
        var d = [], n = [0, 0, 0, 0, 0, 0, 0, 0];
        for (var k = 0; k < 8; k++) { var g = Math.floor(Math.random() * 8); d.push(g); n[g]++; }
        $("draws").innerHTML = d.map(function (g, k) {
          return '<span class="p2-chip" style="--h:' + g * 45 + '"><small>Draw ' + (k + 1) + "</small>" + G[g] + "</span>";
        }).join("");
        $("counts").innerHTML = G.map(function (g, k) {
          return '<div class="p2-cnt"><span>' + g + '</span><i style="--w:' + Math.min(100, n[k] * 25) + '%"></i><b>' + n[k] + "</b></div>";
        }).join("");
      });
    }
    if ($("wil")) {
      var wil = function () {
        var n = +$("wn").value; $("wx").max = n; var x = Math.min(+$("wx").value, n); $("wx").value = x;
        var z = 1.96, p = x / n, den = 1 + z * z / n, c = (p + z * z / (2 * n)) / den,
            h = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)) / den, lo = Math.max(0, c - h), hi = Math.min(1, c + h);
        $("o-wn").textContent = n; $("o-wx").textContent = x; $("o-wp").textContent = (100 * p).toFixed(1) + "%";
        $("o-wi").textContent = (100 * lo).toFixed(1) + "–" + (100 * hi).toFixed(1) + "%";
        var X = function (v) { return 40 + 540 * v; };
        $("wbar").setAttribute("x1", X(lo)); $("wbar").setAttribute("x2", X(hi)); $("wdot").setAttribute("cx", X(p));
        document.querySelectorAll("[data-p2-village]").forEach(function (b) {
          b.setAttribute("aria-pressed", b.dataset.p2Village === n + "," + x ? "true" : "false");
        });
      };
      $("wn").addEventListener("input", wil); $("wx").addEventListener("input", wil);
      document.querySelectorAll("[data-p2-village]").forEach(function (b) {
        b.addEventListener("click", function () { var v = b.dataset.p2Village.split(","); $("wn").value = v[0]; $("wx").max = v[0]; $("wx").value = v[1]; wil(); });
      });
      wil();
    }
  })();

(() => {
  if (!document.getElementById('practical-1-execute')) return;
  const stageFor = (hash) => document.getElementById(hash.slice(1))?.closest('details.p1-stage');
  const revealHash = () => {
    const stage = stageFor(location.hash);
    if (!stage || stage.open) return;
    stage.open = true;
    requestAnimationFrame(() => document.getElementById(location.hash.slice(1))?.scrollIntoView());
  };
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#practical-1-"]');
    const stage = link && stageFor(link.hash);
    if (stage) stage.open = true;
  });
  window.addEventListener('hashchange', revealHash);
  revealHash();
})();

(function () {
  const example = document.querySelector('[data-p3-threshold]');
  if (!example) return;
  const slider = example.querySelector('input[type="range"]');
  const output = example.querySelector('output');
  const summary = example.querySelector('[data-p3-summary]');
  const cards = [...example.querySelectorAll('[data-built-share]')];
  function draw() {
    const threshold = slider.valueAsNumber;
    output.value = threshold + '%';
    slider.setAttribute('aria-valuetext', threshold + ' percent');
    let settled = 0;
    for (const card of cards) {
      const qualifies = Number(card.dataset.builtShare) > threshold;
      settled += Number(qualifies);
      card.classList.toggle('is-settled', qualifies);
      card.querySelector('[data-p3-status]').textContent = qualifies ? 'Settled' : 'Outside settled class';
    }
    summary.textContent = settled + ' of ' + cards.length + ' neighbourhoods count as settled.';
  }
  slider.addEventListener('input', draw);
  draw();
})();

(function () {
  document.querySelectorAll('[data-p5]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var k = btn.getAttribute('data-p5');
      document.querySelectorAll('[data-p5]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      document.querySelectorAll('[data-p5-panel]').forEach(function (p) { p.hidden = p.getAttribute('data-p5-panel') !== k; });
    });
  });
  var box = document.getElementById('p5-w');
  if (!box) return;
  var sites = JSON.parse(box.getAttribute('data-sites'));
  var inputs = box.querySelectorAll('[data-p5w]');
  var start = {}; inputs.forEach(function (i) { start[i.getAttribute('data-p5w')] = i.value; });
  var base = null;
  function draw() {
    var w = {}, tot = 0;
    inputs.forEach(function (i) { w[i.getAttribute('data-p5w')] = +i.value; tot += +i.value; });
    inputs.forEach(function (i) { box.querySelector('[data-p5w-out="' + i.getAttribute('data-p5w') + '"]').textContent = (+i.value).toFixed(2); });
    var rows = sites.map(function (s) {
      var sc = 0; for (var k in w) sc += w[k] * s[k];
      return { id: s.id, g: s.g, s: tot ? sc / tot : 0 };
    }).sort(function (a, b) { return b.s - a.s; });
    if (!base) base = rows.map(function (r) { return r.id; });
    box.querySelector('[data-p5w-list]').innerHTML = rows.map(function (r, i) {
      var moved = base.indexOf(r.id) - i;
      return '<li><b style="text-align:left">' + r.id + '</b><span>' + r.g + '</span><i style="--w:' + (100 * r.s).toFixed(1) + '%"></i><b>' + r.s.toFixed(2) + '</b></li>';
    }).join('');
    var changed = rows.filter(function (r, i) { return base[i] !== r.id; }).length;
    box.querySelector('[data-p5w-note]').textContent = (tot ? '' : 'All weights are zero. ') +
      (changed ? changed + ' of ' + rows.length + ' sites changed place compared with the agreed weights.' : 'Same order as with the agreed weights.') +
      ' Weights are divided by their total, so only their proportions matter.';
  }
  inputs.forEach(function (i) { i.addEventListener('input', draw); });
  box.querySelector('[data-p5w-reset]').addEventListener('click', function () { inputs.forEach(function (i) { i.value = start[i.getAttribute('data-p5w')]; }); draw(); });
  draw();
})();
