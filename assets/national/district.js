(() => {
const {districts,map}=window.bhutan;
const url=new URL(location.href);
let saved;
try { saved=localStorage.getItem('bhutan-district'); } catch {}
const pick=url.searchParams.get('dzongkhag') || saved;
const d=districts.find(x=>x.slug===pick)||districts.find(x=>x.slug==='thimphu');
window.wuiSuffix=d.slug==='thimphu'?'':'-'+d.slug;
try {localStorage.setItem('bhutan-district',d.slug)} catch {}
const pages=['index','sensitivity','calibration','growth','exposure','fire-management','data'];
const current=location.pathname.split('/').pop().replace('.html','')||'index';
const i=pages.indexOf(current);
const choose=slug=>{
 const next=new URL(location.href);
 next.searchParams.set('dzongkhag',slug);
 next.hash='district-panel';
 location.assign(next.href);
};
document.addEventListener('DOMContentLoaded',()=>{
 const el=document.getElementById('district-panel');
 document.title='Bhutan WUI · '+d.name+' · '+document.title.split(' · ')[0];
 const asset='assets/national/'+d.slug;
 const zip='https://github.com/wangdiues/Thimphu-WUI-Workshop/releases/download/bhutan-v3.0/Bhutan_WUI.zip';
 const tasks=['Structural mapping','Fire association','Settlement change','Exposure and sampling','Management screening'];
 const needs=['District boundary, buffered building points and vegetation shares.','Structural inputs and dated fire records. Missing records do not prove fire absence.','Structural inputs and at least two complete Dynamic World years from 2017 to 2025.','Structural map for survey design. Add population, walking time, susceptibility and gewogs for the corresponding summaries.','A reviewed local candidate pool, complete exclusion geometries and district constraints. Screening only, subject to field review and authority approval.'];
 const main=i===0||i===6;
 const code=['source("START_HERE.R")','set_dzongkhag("'+d.name+'")','check_inputs()','prepare_inputs()',main?'run_workshop("'+d.name+'")':'run_practical('+i+')','export_results()'];
 if(main)code.splice(3,3,code[4]);
 const metric=d[i];
 let result='';
 if(metric){
   const text=i===2?metric.records+' records linked to '+metric.provisional_events+' provisional events. Structural proximity J = '+Number(metric.J).toFixed(3)+'.':i===3?'2017–2025 proxy slope '+Number(metric.sen_km2_year).toFixed(2)+' km²/year on '+Number(metric.domain_km2).toFixed(2)+' km² with at least one observation.':metric.buildings+' mapped buildings in structural WUI. Population figures inherit the prepared grid’s missing-data assumptions.';
   result='<p><b>National toolkit run · '+d.name+'</b><br>'+text+' <a href="'+asset+i+'.csv" download>Download results ↓</a></p>';
 }
 if(i===5)result='<p><b>Local review required.</b> No approved district portfolio is supplied.</p>';
 el.innerHTML=`<section class="dz" aria-label="Dzongkhag workspace">
 <div class="dz-top"><div><small>Bhutan WUI Workshop</small><h2>${main?'Choose your dzongkhag':tasks[i-1]}</h2></div>
 <label>Dzongkhag<select id="dz-choice">${districts.map(x=>'<option value="'+x.slug+'" '+(x===d?'selected':'')+'>'+x.name+'</option>').join('')}</select></label></div>
 <div class="dz-content ${i===0?'dz-split':''}"><div>
 <h3>${d.name}</h3><p>${d.results?'Structural benchmark verified · 50 m grid':'Setup available · Local results pending'}</p>
 ${d.results?`<p><strong>${d.results[0].km2} km²</strong> of structural WUI · ${Number(d.results[0].inside).toLocaleString('en-US')} of ${Number(d.results[0].known).toLocaleString('en-US')} mapped buildings. <a href="${asset}.csv" download>36 scenarios ↓</a></p>`:''}
 ${i===1&&d.results?'<label>Maximum patch distance <select id="dz-distance"><option>2400</option><option>1000</option><option>500</option><option>100</option></select> m</label><output aria-live="polite"></output>':''}
 ${result}<p>${main?'Use one RStudio project for all 20 dzongkhags. Select your district and open the steps below.':needs[i-1]}</p>
 <a class="dz-zip" href="${zip}">Download Bhutan WUI toolkit ↓</a></div>
 ${i===0?`<div><svg viewBox="-5 -5 ${map.size[0]+10} ${map.size[1]+10}" role="img" aria-label="Bhutan with ${d.name} selected">${map.paths.map((p,j)=>'<path fill-rule="evenodd" data-code="'+districts[j].slug+'" class="'+(d===districts[j]?'chosen':'')+'" d="'+p+'"><title>'+districts[j].name+'</title></path>').join('')}</svg><small>District locator · simplified boundaries</small></div>`:''}
 </div>
 <details ${i===6?'open':''}><summary>${d.name} · ${main?'Data checklist and RStudio setup':'Run practical 0'+i+' locally'}</summary>
 <p>Extract the toolkit and open <b>Bhutan_WUI.Rproj</b>. The toolkit already includes this <a href="${asset}.json" download>district profile</a>. Run <code>source("INSTALL.R")</code> once. Use an authorised prepared inputs folder or <a href="${asset}.js" download>download the ${d.name} Earth Engine script</a>.</p>
 <p>Run the script in the Earth Engine Code Editor. Check the boundary, start the export tasks and extract the Drive files into <code>data/${d.slug}/</code>. See README.md for local layers and file conventions.</p>
 ${main?'<ol>'+tasks.map((t,j)=>'<li><b>'+t+'</b> · '+needs[j]+'</li>').join('')+'</ol>':''}
 <pre></pre><button type="button">Copy R commands</button><p>Check the input report before interpreting results. Local files stay on your computer.</p>
 </details></section>
 <div class="dz-note"><strong>Worked example · Thimphu</strong> — The original lessons, ZIP, code blocks and research comparisons below use the Thimphu workshop. For ${d.name}, use the toolkit above.</div>`;
 el.querySelector('pre').textContent=code.join('\n');
 el.querySelector('button').onclick=async e=>{
  const btn=e.currentTarget;
  try{await navigator.clipboard.writeText(code.join('\n'));btn.textContent='Copied'}catch{const r=document.createRange();r.selectNodeContents(el.querySelector('pre'));getSelection().removeAllRanges();getSelection().addRange(r);btn.textContent='Selected · copy manually'}
 };
 el.querySelector('#dz-choice').onchange=e=>choose(e.target.value);
 el.querySelectorAll('path').forEach(x=>x.onclick=()=>choose(x.dataset.code));
 const distance=el.querySelector('#dz-distance');
 if(distance){
  distance.onchange=()=>{const row=d.results.find(x=>x.D==='6.17'&&x.V==='50'&&x.P===distance.value);el.querySelector('output').textContent=row.km2+' km² · '+row.inside+' buildings in WUI'};
  distance.onchange();
 }
 for(const a of document.querySelectorAll('a[href]')){
  const h=a.getAttribute('href');
  if(pages.some(p=>h===p+'.html'||h.startsWith(p+'.html#')))a.setAttribute('href',h.replace('.html','.html?dzongkhag='+d.slug));
 }
});
})();
