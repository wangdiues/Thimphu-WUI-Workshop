(() => {
  const $ = id => document.getElementById('fm-' + id);
  const result = (box, value) => box.querySelector('[role=status]').textContent = value;
  function choices(id, draw, initial) {
    const box = $(id);
    const choose = value => {
      box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.value === value));
      draw(box, value);
    };
    box.querySelectorAll('button').forEach(b => b.onclick = () => choose(b.value));
    if (initial) choose(initial);
  }
  function slider(id, draw) {
    const box = $(id), input = box.querySelector('input');
    input.oninput = () => draw(box, +input.value);
    input.oninput();
  }
  choices('source', (b,v) => {
    const steps = v === 'fl' ? ['Calibrated WUI','Outer edge pieces','484.7 km to screen'] :
      ['Thimphu dzongkhag','50 × 50 m cells','179,662.2 ha to screen'];
    b.lastElementChild.innerHTML = '<div class="fm-flow">'+steps.map(t=>'<span>'+t+'</span>').join('')+'</div>';
  },'fl');
  choices('pass',(b,v)=>result(b, {
    A:'A passes both checks, but C scores higher.',
    B:'B fails the land rule. Its hypothetical score cannot compensate.',
    C:'Correct. Both A and C pass. C has the higher score.'
  }[v]));
  const grid = $('grid'), layers = ['110111011','101111110','111011111'];
  grid.firstElementChild.innerHTML = ['Land','Terrain','Environment','Intersection'].map((name,i)=>
    '<div>'+(i<3?'<label><input type="checkbox" checked> '+name+'</label>':'<b>'+name+'</b>')+'<div class="fm-nine"></div></div>').join('');
  const checks = [...grid.querySelectorAll('input')];
  function overlay(){
    const mask = Array.from(layers[0],(_,i)=>layers.every((l,j)=>!checks[j].checked||l[i]==='1')?'1':'0').join('');
    grid.querySelectorAll('.fm-nine').forEach((el,i)=>{
      el.style.opacity = i<3&&!checks[i].checked ? '.55':'1';
      el.innerHTML = [...(layers[i]||mask)].map(t=>'<span data-pass="'+t+'">'+t+'</span>').join('');
    });
    result(grid,[...mask].filter(t=>t==='1').length+' of 9 cells remain under the active rules.');
  }
  grid.onchange = overlay;
  grid.querySelectorAll('button').forEach(b=>b.onclick=()=>{checks.forEach(c=>c.checked=b.value==='all');overlay()});
  overlay();
  choices('order',(b,v)=>result(b,v==='land'?'Land removes 4, then terrain removes 1. Five remain.':'Terrain removes 3, then land removes 2. Five remain.'),'land');
  const funnel = $('funnel');
  let position = 0;
  function showRules(command) {
    const panel = document.querySelector('[data-p5-panel]:not([hidden])');
    const rows = [...panel.children], end = rows.length-1;
    position = command==='all'?end:command==='0'?0:Math.min(end,Math.max(0,position+Number(command)));
    rows.forEach((row,i)=>{row.hidden=i>position});
    funnel.querySelectorAll('button').forEach(btn=>btn.disabled=['0','-1'].includes(btn.value)?position===0:position===end);
    const row=rows[position];
    result(funnel,(position?'Rule '+position+' of '+end:'Starting point')+' · '+row.firstElementChild.textContent+' · '+row.lastElementChild.firstChild.textContent.trim()+' remaining');
  }
  funnel.querySelectorAll('button').forEach(b=>b.onclick=()=>showRules(b.value));
  document.querySelectorAll('[data-p5]').forEach(b=>b.addEventListener('click',()=>showRules('0')));
  showRules('0');
  slider('rank',(b,i)=>{
    const counts=[8,24,48,120,190];
    b.querySelector('.fm-track').innerHTML=counts.map((n,j)=>'<span data-pass="'+Number(i===j)+'">'+n+'</span>').join('');
    result(b,counts[i]+' buildings · '+i+' lower values ÷ 4 = '+(i/4).toFixed(2));
  });
  const score=$('score'), weights=[30,20,15,15,20], values=[.862,.702,.322,.512,.475];
  score.firstElementChild.innerHTML=['Exposure','Fuel','Fire history','Susceptibility','Topography'].map((label,i)=>
    '<label>'+label+'<input type="range" min="0" max="100" value="'+weights[i]+'"><output></output></label>').join('');
  const sliders=[...score.querySelectorAll('input')];
  function calculate(){
    const total=sliders.reduce((a,c)=>a+Number(c.value),0);
    let sum=0;
    sliders.forEach((c,i)=>{
      const share=total?c.value/total:0, contribution=share*values[i];
      sum+=contribution;
      c.nextElementSibling.textContent=total?(share*100).toFixed(1)+'% × '+values[i].toFixed(3)+' = '+contribution.toFixed(4):'—';
    });
    result(score,total?'Relative score · '+sum.toFixed(3)+'  ('+total+' points assigned)':'Assign at least one point to compute a score.');
  }
  score.oninput=calculate;
  score.querySelector('button').onclick=()=>{sliders.forEach((c,i)=>c.value=weights[i]);calculate()};
  calculate();
  const budget=$('budget'), areas=[6,6,4,3,2], scores=[95,92,88,85,80];
  budget.firstElementChild.innerHTML=areas.map((area,i)=>'<label><input type="checkbox"> '+ 'ABCDE'[i]+' · '+area+' ha · '+(scores[i]/100).toFixed(2)+'</label>').join('');
  function pair(){
    let area=0, sum=0, count=0;
    budget.querySelectorAll('input').forEach((c,i)=>{if(c.checked){area+=areas[i];sum+=scores[i];count++}});
    result(budget,area+' / 10 ha · Score '+(sum/100).toFixed(2)+' · '+(count!==2?'Choose exactly two sites.':area!==10?'The pair must total 10 ha.':sum===183?'Best feasible pair.':'Feasible. Can you improve the score?'));
  }
  budget.onchange=pair;
  budget.querySelector('button').onclick=()=>{budget.querySelectorAll('input').forEach(c=>c.checked=false);pair()};
  pair();
  slider('overlap',(b,n)=>{
    const ids='ABCDEFGHIJKLMN', sets=[ids.slice(0,7),ids.slice(7-n,14-n)];
    b.querySelector('.fm-sets').innerHTML=sets.map((set,i)=>'<div>'+(i?'Alternative':'Original')+'<div class="fm-track">'+[...set].map(k=>'<span data-pass="'+Number(sets[1-i].includes(k))+'">'+k+'</span>').join('')+'</div></div>').join('');
    result(b,n+' shared ÷ '+(14-n)+' distinct = '+(n/(14-n)).toFixed(3));
  });
  let limit=300;
  choices('distance',(b,v)=>{limit=+v;b.querySelector('input').dispatchEvent(new Event('input'))},'300');
  slider('distance',(b,d)=>{
    b.style.setProperty('--limit',limit/8+'%');
    b.style.setProperty('--point',d/8+'%');
    result(b,d+' m from the original · '+(d<=limit?'Within':'Outside')+' the '+limit+' m comparison distance.');
  });
  const field=$('field');
  field.onchange=()=>{
    const n=field.querySelectorAll(':checked').length;
    result(field,n===3?'All three topics covered. What would you do if the mapped and observed conditions disagree?':n+' of 3 topics covered. What could a map have missed?');
  };
  field.onchange();
})();
