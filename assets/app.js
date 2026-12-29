// Nature Link Scholars v3 — advanced search (name/institution/country/field/subfield/citations/h-index/score/rank, lifetime & 5-year), filters & sorting — data-driven pages from data/*.json (embedded fallback for file://)
const EMBEDDED_SCHOLARS=[{"id":"NL-2026-0001","slug":"kishwar-ali","name":"Kishwar Ali","institution":"University of Doha for Science and Technology","country":"QA","countryName":"Qatar","field":"Ecology and Vegetation Dynamics","window":"2021-2025","citations":906,"nonSelfCitations":688,"works":56,"hIndex":18,"dIndex":6,"selfCitationRate":24.1,"worldRank":876,"worldTotal":11632,"percentileTop":7.53,"nationalRank":2,"score":87.7,"demo":false,"certificateId":"NL2026-0001-KA","leadership":{"singleAuthor":0,"firstAuthor":8,"lastAuthor":9,"corresponding":24,"coAuthorOnly":39},"lifetime":{"citations":906,"works":56,"hIndex":18,"worldRank":876,"worldTotal":11632,"percentileTop":7.53,"nationalRank":2,"score":87.7,"dIndex":6,"selfCitationRate":24.1},"fiveYear":{"citations":906,"works":56,"hIndex":18,"worldRank":876,"worldTotal":11632,"percentileTop":7.53,"nationalRank":2,"score":87.7,"dIndex":6,"selfCitationRate":33.3}}];
async function loadJSON(base,path,key,fallback){try{const r=await fetch(base+path+'?v=20261229-5');if(!r.ok)throw 0;return (await r.json())[key]}catch(e){return fallback}}
const loadScholars=b=>loadJSON(b,'data/scholars.json','scholars',EMBEDDED_SCHOLARS);
const tierOf=m=>{const p=m&&m.worldRank&&m.worldTotal?m.worldRank/m.worldTotal*100:null;if(p==null)return'';const tiers=[0.1,0.5,1,2,5,10,25,50];const th=tiers.find(x=>p<=x);return th?`Top ${th}%`:'Cohort member'};
const tierBadge=m=>{const th=tierOf(m);return th?` <span class="badge-tier" title="Recognition tier within the 2026 Nature Link cohort (rank ÷ cohort size)">${th}</span>`:''};
const pctOf=m=>(m&&m.worldRank&&m.worldTotal)?(m.worldRank/m.worldTotal*100).toFixed(2):(m&&m.percentileTop!=null?Number(m.percentileTop).toFixed(2):'–');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const num=v=>v==null?'–':Number(v).toLocaleString();
function scholarRow(s,base,win){
  const m=win==='fiveYear'?(s.fiveYear||{}):s;
  const rank=m.worldRank?`#${num(m.worldRank)} / ${num(m.worldTotal)}<br><small>Top ${pctOf(m)}%</small>`:'<small>verification pending</small>';
  const cites=win==='fiveYear'?m.citations:s.citations, works=win==='fiveYear'?m.works:s.works;
  const score=win==='fiveYear'?m.score:s.score, h=win==='fiveYear'?m.hIndex:s.hIndex;
  return `<tr><td><a href="${base}scholar/profile.html?slug=${s.slug}"><b>${esc(s.name)}</b></a><br><small>${esc(s.institution||'Institution not listed')}</small>${s.verified?' <span class="badge-demo">verified</span>':''}${tierBadge(m)}</td><td>${esc(s.field)}<br><small>${esc(s.subfield||'')}</small></td><td>${esc(s.countryName||'–')}</td><td>${rank}</td><td>${num(cites)}<br><small>${num(works)} works</small></td><td>${h??'–'}</td><td><b>${score??'–'}</b></td></tr>`}

function preselectField(f,data){
  if(!f)return;
  const want=new URLSearchParams(location.search).get('field');
  if(!want)return;
  const fields=[...new Set(data.map(s=>s.field).filter(Boolean))];
  const alias={'Ecology and Vegetation Dynamics':'Ecology'};
  const match=fields.find(v=>v===want)||alias[want]
    ||fields.find(v=>want.toLowerCase().includes(v.toLowerCase())||v.toLowerCase().includes(want.toLowerCase()));
  const value=match||want;
  if(![...f.options||[]].some(o=>o.value===value)&&!f.innerHTML.includes('>'+esc(value)+'<'))
    f.innerHTML+=`<option>${esc(value)}</option>`;
  f.value=value;
}
function advancedControls(anchor,data){
  if(!anchor||document.getElementById('adv'))return;
  const d=document.createElement('div');d.className='controls adv';d.id='adv';
  const subs=[...new Set(data.map(s=>s.subfield).filter(Boolean))].sort();
  d.innerHTML=`<select id="subfield" aria-label="Subfield"><option value="">All subfields</option>${subs.map(v=>`<option>${esc(v)}</option>`).join('')}</select>
  <select id="window" aria-label="Window"><option value="lifetime">Lifetime</option><option value="fiveYear">Five-year (2021–2025)</option></select>
  <select id="sort" aria-label="Sort by"><option value="rank">Sort: rank</option><option value="citations">Sort: citations</option><option value="hIndex">Sort: h-index</option><option value="score">Sort: score</option><option value="works">Sort: works</option><option value="name">Sort: name A–Z</option></select>
  <input id="minCites" type="number" min="0" placeholder="Min citations">
  <input id="minH" type="number" min="0" placeholder="Min h-index">
  <input id="minScore" type="number" min="0" max="100" placeholder="Min score">
  <input id="maxRank" type="number" min="1" placeholder="Rank within top…">
  <button class="btn" id="clearFilters" type="button">Clear filters</button>`;
  anchor.after(d);
  d.querySelector('#clearFilters').addEventListener('click',()=>{
    ['q','field','country','subfield','minCites','minH','minScore','maxRank'].forEach(id=>{const e=document.getElementById(id);if(e)e.value=''});
    document.getElementById('window').value='lifetime';document.getElementById('sort').value='rank';
    (document.getElementById('q')||d).dispatchEvent(new Event('input',{bubbles:true}));});
  return d;
}
function applyFilters(data,opts={}){
  const g=id=>document.getElementById(id), q=(g('q')?.value||'').toLowerCase();
  const win=g('window')?.value||'lifetime', sort=g('sort')?.value||'rank';
  const metric=s=>win==='fiveYear'?(s.fiveYear||{}):s;
  let pool=opts.top1000?data.filter(s=>(metric(s).worldRank||1e9)<=1000):data.slice();
  const out=pool.filter(s=>{
    const m=metric(s);
    return (!q||[s.name,s.institution,s.field,s.subfield,s.countryName].join(' ').toLowerCase().includes(q))
      &&(!g('field')?.value||s.field===g('field').value)
      &&(!g('subfield')?.value||s.subfield===g('subfield').value)
      &&(!g('country')?.value||s.countryName===g('country').value)
      &&(!(g('minCites')?.value)||(win==='fiveYear'?m.citations:s.citations)>=+g('minCites').value)
      &&(!(g('minH')?.value)||(s.hIndex||0)>=+g('minH').value)
      &&(!(g('minScore')?.value)||(win==='fiveYear'?m.score:s.score)>=+g('minScore').value)
      &&(!(g('maxRank')?.value)||(m.worldRank&&m.worldRank<=+g('maxRank').value));});
  const key={rank:s=>metric(s).worldRank||1e9,citations:s=>-(win==='fiveYear'?metric(s).citations||0:s.citations),
    hIndex:s=>-(s.hIndex||0),score:s=>-(win==='fiveYear'?metric(s).score||0:s.score),
    works:s=>-(win==='fiveYear'?metric(s).works||0:s.works)}[sort];
  out.sort(sort==='name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>key(a)-key(b));
  return {out,pool,win};
}

// Live search across ALL scientists via OpenAlex public API (CC0, no key in frontend).
// Anonymous rate limits apply per visitor IP; failures are reported honestly.
const OA='https://api.openalex.org';
function oaRow(a,base){
  const inst=(a.last_known_institutions&&a.last_known_institutions[0])||{};
  const topic=(a.topics&&a.topics[0])||{};
  const oid=(a.id||'').split('/').pop();
  const h=a.summary_stats?a.summary_stats.h_index:null;
  return `<tr><td><a href="${base}scholar/profile.html?openalex=${oid}"><b>${esc(a.display_name)}</b></a><br><small>${esc(inst.display_name||'Institution not listed')}</small> <span class="badge-demo">OpenAlex live</span></td><td>${esc(topic.field?topic.field.display_name:(topic.display_name||'–'))}<br><small>${esc(topic.display_name||'')}</small></td><td>${esc(inst.country_code||'–')}</td><td><small>not in 2026 cohort</small></td><td>${num(a.cited_by_count)}<br><small>${num(a.works_count)} works</small></td><td>${h??'–'}</td><td><a href="https://openalex.org/${oid}" target="_blank" rel="noopener">OpenAlex ↗</a></td></tr>`;
}
async function searchOpenAlex(q,base,tb,countEl){
  tb.innerHTML='<tr><td colspan="7">Searching all scientists on OpenAlex…</td></tr>';
  try{
    const url=`${OA}/authors?search=${encodeURIComponent(q)}&per-page=25&select=id,display_name,works_count,cited_by_count,summary_stats,last_known_institutions,topics,orcid`;
    const r=await fetch(url);
    if(r.status===429)throw new Error('OpenAlex free daily limit reached for this network — please try again later, or search the 201-scholar cohort above.');
    if(!r.ok)throw new Error('OpenAlex search failed ('+r.status+'). Please try again.');
    const j=await r.json(), res=j.results||[];
    tb.innerHTML=res.map(a=>oaRow(a,base)).join('')||'<tr><td colspan="7">No scientists found on OpenAlex for “'+esc(q)+'”. Try a different spelling.</td></tr>';
    if(countEl)countEl.textContent=`OpenAlex live search (all scientists, CC0) — showing ${res.length} of ${num(j.meta?j.meta.count:res.length)} matches for “${q}”. Metrics are OpenAlex lifetime totals; these scholars are not ranked in the 2026 cohort.`;
    return res.length;
  }catch(e){
    tb.innerHTML=`<tr><td colspan="7">${esc(e.message||'OpenAlex search unavailable.')}</td></tr>`;
    if(countEl)countEl.textContent='OpenAlex live search unavailable right now.';
    return -1;
  }
}
function liveSearchControls(base,tb){
  if(document.getElementById('liveOA'))return;
  const anchor=document.getElementById('recordCount'); if(!anchor)return;
  const d=document.createElement('div');d.className='controls';d.id='liveOA';
  d.innerHTML=`<label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="allScientists" style="width:auto"> Search <b>all scientists</b> (live OpenAlex), not just the 201 cohort</label>
  <button class="btn" id="liveBtn" type="button">🔎 Search all scientists</button><span></span>`;
  anchor.after(d);
  d.querySelector('#liveBtn').addEventListener('click',()=>{
    const q=(document.getElementById('q')?.value||'').trim();
    if(q.length<2){tb.innerHTML='<tr><td colspan="7">Type a scientist name above, then search all scientists.</td></tr>';return}
    document.getElementById('allScientists').checked=true;
    searchOpenAlex(q,base,tb,document.getElementById('recordCount'));
  });
}

async function initRankings(base){
  const data=await loadScholars(base),tb=document.getElementById('rankRows');if(!tb)return;
  const f=document.getElementById('field');
  [...new Set(data.map(s=>s.field))].sort().forEach(v=>f.innerHTML+=`<option>${esc(v)}</option>`);
  preselectField(f,data);
  // rankings page already has a window select; add the rest of the criteria
  const adv=advancedControls(document.querySelector('.controls'),data);
  if(adv){const w2=adv.querySelector('#window');if(w2)w2.remove();}
  const render=()=>{const win=document.getElementById('window').value;
    const {out}=applyFilters(data,{});
    tb.innerHTML=out.map(s=>{const m=win==='fiveYear'?(s.fiveYear||{}):s;
      return `<tr><td><b>${m.worldRank?'#'+num(m.worldRank):'–'}</b><br><small>${m.worldTotal?'/ '+num(m.worldTotal):'pending'}</small></td><td><a href="${base}scholar/profile.html?slug=${s.slug}"><b>${esc(s.name)}</b></a><br><small>${esc(s.institution||'')}</small>${tierBadge(m)}</td><td>${esc(s.field)}<br><small>${esc(s.subfield||'')}</small></td><td>${m.worldRank?'Top '+pctOf(m)+'%':'–'}</td><td>${s.nationalRank?'#'+s.nationalRank+' ('+esc(s.countryName)+')':'–'}</td><td><b>${win==='fiveYear'?m.score??'–':s.score}</b></td><td>${num(win==='fiveYear'?m.citations:s.citations)}</td><td>${s.hIndex??'–'}</td><td>${s.certificateId?`<a href="${base}verify.html?id=${s.certificateId}">${esc(s.certificateId)}</a>`:'<small>OpenAlex record</small>'}</td></tr>`}).join('')
      ||'<tr><td colspan="9">No records match these criteria.</td></tr>';
    setCount('recordCount',out.length,data.length,'scholar')};
  document.querySelectorAll('.controls input,.controls select').forEach(el=>el.addEventListener('input',render));
  render()}
function setCount(id,shown,total,label){
  const el=document.getElementById(id); if(!el)return;
  el.textContent=total<1000
    ? `2026 production cohort (OpenAlex CC0) — showing ${shown} of ${total} ${label} records.`
    : `Showing ${shown} of ${total} ${label} records.`;
}
async function initTable(base,opts={}){const data=await loadScholars(base),q=document.getElementById('q'),f=document.getElementById('field'),c=document.getElementById('country'),tb=document.getElementById('rows');if(!tb)return;
[...new Set(data.map(s=>s.field))].sort().forEach(v=>f.innerHTML+=`<option>${esc(v)}</option>`);
[...new Set(data.map(s=>s.countryName).filter(Boolean))].sort().forEach(v=>c.innerHTML+=`<option>${esc(v)}</option>`);preselectField(f,data);
const qParam=new URLSearchParams(location.search).get('q');if(qParam&&q)q.value=qParam;
advancedControls(document.querySelector('.controls'),data);
liveSearchControls(base,tb);
let liveTimer=null;
const render=()=>{const {out,pool,win}=applyFilters(data,opts);
const qv=(q?.value||'').trim();
if(document.getElementById('allScientists')?.checked&&qv.length>=2){
  clearTimeout(liveTimer);liveTimer=setTimeout(()=>searchOpenAlex(qv,base,tb,document.getElementById('recordCount')),450);return}
tb.innerHTML=out.map(s=>scholarRow(s,base,win)).join('')||'<tr><td colspan="7">No scholars in the 2026 cohort match — searching all scientists on OpenAlex…</td></tr>';setCount('recordCount',out.length,pool.length,'scholar');
if(!out.length&&qv.length>=2){clearTimeout(liveTimer);liveTimer=setTimeout(()=>searchOpenAlex(qv,base,tb,document.getElementById('recordCount')),450)}};
document.querySelectorAll('.controls input,.controls select').forEach(el=>el.addEventListener('input',render));
document.getElementById('allScientists')?.addEventListener('change',render);render()}
async function initInstitutions(base,opts={}){const data=await loadJSON(base,'data/institutions.json','institutions',[]),q=document.getElementById('q'),c=document.getElementById('country'),tb=document.getElementById('instRows');if(!tb)return;
[...new Set(data.map(i=>i.countryName))].sort().forEach(v=>c.innerHTML+=`<option>${esc(v)}</option>`);
const adv=document.createElement('div');adv.className='controls adv';adv.innerHTML='<select id="isort"><option value="rank">Sort: rank</option><option value="citations">Sort: citations</option><option value="scholars">Sort: scholars</option><option value="score">Sort: score</option><option value="name">Sort: name A–Z</option></select><input id="minScholars" type="number" min="0" placeholder="Min scholars"><input id="minInstCites" type="number" min="0" placeholder="Min citations">';
document.querySelector('.controls')?.after(adv);
const render=()=>{const t=(q.value||'').toLowerCase();const pool=opts.top1000?data.filter(i=>i.worldRank<=1000):data;
const ms=+document.getElementById('minScholars').value||0,mc=+document.getElementById('minInstCites').value||0,sk=document.getElementById('isort').value;
const ik={rank:i=>i.worldRank,citations:i=>-i.citations,scholars:i=>-i.scholars,score:i=>-i.score}[sk];
tb.innerHTML=pool.filter(i=>(!t||(i.name+i.countryName).toLowerCase().includes(t))&&(!c.value||i.countryName===c.value)&&i.scholars>=ms&&i.citations>=mc).sort(sk==='name'?(a,b)=>a.name.localeCompare(b.name):(a,b)=>ik(a)-ik(b))
.map(i=>`<tr><td><b>#${i.worldRank}</b></td><td><a href="${base}institution/profile.html?slug=${i.slug}"><b>${esc(i.name)}</b></a></td><td>${esc(i.countryName)}</td><td>${i.scholars}</td><td>${i.citations.toLocaleString()}</td><td><b>${i.score}</b></td></tr>`).join('')||'<tr><td colspan="6">No institutions match these criteria.</td></tr>';const shown=pool.filter(i=>(!t||(i.name+i.countryName).toLowerCase().includes(t))&&(!c.value||i.countryName===c.value)&&i.scholars>=ms&&i.citations>=mc).length;setCount('recordCount',shown,pool.length,'institution')};
document.querySelectorAll('.controls input,.controls select').forEach(el=>el.addEventListener('input',render));render()}
async function initFields(base){const fields=await loadJSON(base,'data/fields.json','fields',[]),el=document.getElementById('fieldCards');
el.innerHTML=fields.map(f=>`<div class="card field-card"><div class="field-icon" aria-hidden="true">🌿</div><h3 class="field-name"><a href="${base}rankings.html?field=${encodeURIComponent(f.name)}">${esc(f.name)}</a></h3><p class="field-topics">${f.topics.map(esc).join('<br>')}</p><p><a class="btn" href="${base}rankings.html?field=${encodeURIComponent(f.name)}">View rankings</a></p></div>`).join('')}
function badgeSnippets(s){const url=`https://scholars.hindukushbiodiversity.com/scholar/profile.html?slug=${s.slug}`;
const img='https://scholars.hindukushbiodiversity.com/assets/badge.svg';
return{html:`<a href="${url}"><img src="${img}" alt="${s.name} — Nature Link Scholars profile" width="300"></a>`,
md:`[![${s.name} — Nature Link Scholars](${img})](${url})`}}
async function initBadge(base){const data=await loadScholars(base),sel=document.getElementById('badgeSlug');
sel.innerHTML=data.map(s=>`<option value="${s.slug}">${esc(s.name)}</option>`).join('');
const render=()=>{const s=data.find(x=>x.slug===sel.value)||data[0],b=badgeSnippets(s);
document.getElementById('badgeHtml').textContent=b.html;document.getElementById('badgeMd').textContent=b.md};
sel.addEventListener('input',render);render()}
async function initVerify(base){const certs=await loadJSON(base,'data/certificates.json','certificates',[]),
input=document.getElementById('certId'),out=document.getElementById('verifyOut');
const pre=new URLSearchParams(location.search).get('id');if(pre)input.value=pre;
const run=()=>{const id=input.value.trim().toUpperCase().replace(/\s+/g,'');if(!id){out.innerHTML='';return}
const c=certs.find(x=>x.certificateId.toUpperCase()===id);
out.innerHTML=c?`<div class="notice"><b>✅ Certificate verified (${esc(c.status)})</b><br><b>${esc(c.name)}</b> — ${esc(c.institution)}<br>Field: ${esc(c.field)} · Cohort rank #${c.worldRank.toLocaleString()} of ${num(c.worldTotal)}<br>${c.citations!=null?`Citations ${num(c.citations)} · Works ${num(c.works)} · h-index ${c.hIndex} · `:''}Edition: ${esc(c.edition)} · Data cutoff ${esc(c.dataCutoff)} · Issued ${esc(c.issued)}<br><a href="${base}scholar/profile.html?slug=${c.slug}">View scholar profile</a>${c.pdf?` · <a href="${base}${esc(c.pdf)}" download>⬇ Download PDF certificate</a>`:''}</div>`
:`<div class="notice"><b>❌ No certificate with ID ${esc(id)} in this registry.</b> Check the ID exactly as printed, or contact the editorial team.</div>`};
document.getElementById('verifyBtn').addEventListener('click',run);input.addEventListener('keydown',e=>{if(e.key==='Enter')run()});if(pre)run()}
async function initProfile(base){
const oaId=new URLSearchParams(location.search).get('openalex');
if(oaId){await initLiveProfile(base,oaId);return}
const slug=new URLSearchParams(location.search).get('slug')||'kishwar-ali';
const data=await loadScholars(base),s=data.find(x=>x.slug===slug)||data[0];
document.title=s.name+' | Nature Link Scholars';
const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
set('name',s.name);set('inst',s.institution+' · '+s.countryName);set('field',s.field+' · '+s.window);
set('ids',`Scholar ID ${s.id}${s.certificateId?' · Certificate '+s.certificateId:''}${s.orcid?' · ORCID '+s.orcid:''}${s.source?' · Source: '+s.source:''}${s.honour?' · '+s.honour:''}`);
set('initials',s.name.split(' ').map(w=>w[0]).slice(0,2).join(''));
[['citations',num(s.citations)],['nonself',s.nonSelfCitations!=null?num(s.nonSelfCitations):'–'],['works',s.works],['hindex',s.hIndex??'–'],['dindex',s.dIndex??'–'],['rank',s.cohortRank?'#'+num(s.cohortRank):(s.worldRank?'#'+num(s.worldRank):'–')],['pct',s.percentileTop!=null?tierOf(s)+' (Top '+pctOf(s)+'% of cohort)':'–'],['national',s.nationalRank?'#'+s.nationalRank+' ('+(s.countryName||s.country||'')+')':'–'],['score',s.score],['selfcite',s.selfCitationRate!=null?s.selfCitationRate+'%':'–']].forEach(([id,v])=>set(id,v));
const rec=(label,win,m)=>`<tr><td>${label}</td><td>${win}</td><td>${esc(s.field)}${s.subfield?' · '+esc(s.subfield):''}</td><td><b>${m.worldRank?'#'+num(m.worldRank):'–'}</b>${m.worldTotal?' / '+num(m.worldTotal):''}</td><td>${m.percentileTop!=null?tierOf(m)+'<br><small>Top '+pctOf(m)+'% of cohort</small>':'–'}</td><td>${s.nationalRank?'#'+s.nationalRank+' ('+esc(s.countryName||s.country||'')+')':'–'}</td><td><b>${m.score??'–'}</b></td><td>${num(m.citations)}</td><td>${m.hIndex??s.hIndex??'–'}</td><td>${s.certificateId?`<a href="${base}verify.html?id=${s.certificateId}">Verify</a>`:'<small>OpenAlex record</small>'}</td></tr>`;
document.getElementById('recordRows').innerHTML=rec('Five-year','2021–2025',s.fiveYear||s)+rec('Lifetime','All years (OpenAlex)',s.lifetime||s);
const L=s.leadership||{};document.getElementById('leadership').innerHTML=[['Single author',L.singleAuthor],['First author',L.firstAuthor],['Last author',L.lastAuthor],['Corresponding',L.corresponding],['Co-author only',L.coAuthorOnly]].map(([k,v])=>`<div class="card"><b>${v??'–'}</b><span>${k}</span></div>`).join('');
const cert=document.getElementById('certBtn');if(cert){if(s.certificateId)cert.href=base+'certificates/'+s.slug+'-certificate.pdf';else cert.style.display='none'}
const b=badgeSnippets(s);document.getElementById('badgeHtml').textContent=b.html;document.getElementById('badgeMd').textContent=b.md}

async function initLiveProfile(base,oid){
  const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
  set('name','Loading from OpenAlex…');
  try{
    const r=await fetch(`${OA}/authors/${encodeURIComponent(oid)}?select=id,display_name,works_count,cited_by_count,summary_stats,last_known_institutions,topics,orcid,counts_by_year`);
    if(r.status===429)throw new Error('OpenAlex free daily limit reached for this network — please try again later.');
    if(!r.ok)throw new Error('OpenAlex profile not found ('+r.status+').');
    const a=await r.json(),inst=(a.last_known_institutions&&a.last_known_institutions[0])||{},topic=(a.topics&&a.topics[0])||{};
    document.title=a.display_name+' | Nature Link Scholars';
    set('name',a.display_name);set('inst',(inst.display_name||'Institution not listed')+' · '+(inst.country_code||''));
    set('field',(topic.field?topic.field.display_name:'')+' · '+(topic.display_name||''));
    set('ids',`OpenAlex ${oid}${a.orcid?' · ORCID '+a.orcid.replace('https://orcid.org/',''):''} · Live OpenAlex record (CC0) — not ranked in the 2026 cohort`);
    set('initials',a.display_name.split(' ').map(w=>w[0]).slice(0,2).join(''));
    const fy=(a.counts_by_year||[]).filter(y=>y.year>=2021&&y.year<=2025);
    [['citations',num(a.cited_by_count)],['works',a.works_count],['hindex',a.summary_stats?a.summary_stats.h_index:'–'],['rank','–'],['pct','–'],['national','–'],['score','–']].forEach(([id,v])=>set(id,v));
    document.getElementById('recordRows').innerHTML=
      `<tr><td>Live OpenAlex</td><td>Lifetime</td><td>${esc(topic.display_name||'')}</td><td>–</td><td>–</td><td>–</td><td>–</td><td>${num(a.cited_by_count)}</td><td>${a.summary_stats?a.summary_stats.h_index:'–'}</td><td><a href="https://openalex.org/${oid}" target="_blank" rel="noopener">OpenAlex ↗</a></td></tr>`+
      `<tr><td>Live OpenAlex</td><td>2021–2025</td><td>${esc(topic.display_name||'')}</td><td>–</td><td>–</td><td>–</td><td>–</td><td>${num(fy.reduce((t,y)=>t+(y.cited_by_count||0),0))}</td><td>–</td><td><small>${fy.reduce((t,y)=>t+(y.works_count||0),0)} works</small></td></tr>`;
    const cert=document.getElementById('certBtn');if(cert)cert.style.display='none';
    const b=badgeSnippets({slug:'',name:a.display_name});
    document.getElementById('badgeHtml').textContent='Badge available for ranked cohort profiles.';
    document.getElementById('badgeMd').textContent='';
  }catch(e){set('name','Profile unavailable');set('inst',e.message)}
}

async function initInstitutionProfile(base){const slug=new URLSearchParams(location.search).get('slug');
const insts=await loadJSON(base,'data/institutions.json','institutions',[]),i=insts.find(x=>x.slug===slug)||insts[0];if(!i)return;
document.title=i.name+' | Nature Link Scholars';
const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
set('instName',i.name);set('instMeta',i.countryName+' · Nature Link Scholars 2026 Edition (in preparation)');
set('instRank','#'+i.worldRank);set('instScholars',i.scholars);set('instCites',i.citations.toLocaleString());set('instScore',i.score);
const scholars=await loadScholars(base),tb=document.getElementById('rows');
const mine=scholars.filter(s=>s.institution===i.name);
tb.innerHTML=mine.map(s=>scholarRow(s,base)).join('')||'<tr><td colspan="7">No scholars listed for this institution yet.</td></tr>'}
