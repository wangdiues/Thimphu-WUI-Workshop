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
