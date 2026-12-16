(() => {
  const lab = document.querySelector('#wr-lab');
  if (lab) {
    const counts = JSON.parse(document.querySelector('#wr-counts').textContent);
    const show = () => {
      const key = [...lab.querySelectorAll('select')].map(x => x.value).join('|');
      const n = counts[key], percent = 100 * n / 29799;
      lab.querySelector('output').textContent = n.toLocaleString('en-US') + ' of 29,799 buildings in WUI (' + percent.toFixed(2) + '%)';
      lab.querySelector('.wr-track span').style.width = percent + '%';
    };
    lab.addEventListener('change', show);
    lab.addEventListener('reset', () => setTimeout(show, 0));
    lab.addEventListener('submit', e => e.preventDefault());
    lab.hidden = false;
    show();
  }
  const time = document.querySelector('#wr-time');
  if (time) {
    const rows = JSON.parse(document.querySelector('#wr-series').textContent);
    const show = () => {
      const years = rows.filter(row => row.min_obs === time.querySelector('select').value);
      const start = +years[0].wui_km2, end = +years[years.length - 1].wui_km2;
      time.querySelector('output').textContent = 'Fixed area ' + (+years[0].domain_km2).toFixed(2) + ' km² · Proxy WUI grew from ' + start.toFixed(2) + ' km² in 2017 to ' + end.toFixed(2) + ' km² in 2025.';
    };
    time.addEventListener('change', show);
    time.hidden = false;
    show();
  }
  const box = document.querySelector('#research details');
  const open = () => { if (box && location.hash === '#research') box.open = true; };
  window.addEventListener('hashchange', open);
  open();
})();
