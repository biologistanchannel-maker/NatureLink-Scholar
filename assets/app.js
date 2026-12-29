// Nature Link Scholars v2 — data-driven pages from data/*.json (embedded fallback for file://)
const EMBEDDED_SCHOLARS=[{"id":"NL-2026-0001","slug":"kishwar-ali","name":"Kishwar Ali","institution":"University of Doha for Science and Technology","country":"QA","countryName":"Qatar","field":"Ecology and Vegetation Dynamics","window":"2021-2025","citations":906,"nonSelfCitations":688,"works":56,"hIndex":18,"dIndex":6,"selfCitationRate":24.1,"worldRank":876,"worldTotal":11632,"percentileTop":7.53,"nationalRank":2,"score":87.7,"demo":false,"certificateId":"NL2026-0001-KA","leadership":{"singleAuthor":0,"firstAuthor":8,"lastAuthor":9,"corresponding":24,"coAuthorOnly":39},"lifetime":{"citations":906,"works":56,"hIndex":18,"worldRank":876,"worldTotal":11632,"percentileTop":7.53,"nationalRank":2,"score":87.7,"dIndex":6,"selfCitationRate":24.1},"fiveYear":{"citations":906,"works":56,"hIndex":18,"worldRank":876,"worldTotal":11632,"percentileTop":7.53,"nationalRank":2,"score":87.7,"dIndex":6,"selfCitationRate":33.3}}];
async function loadJSON(base,path,key,fallback){try{const r=await fetch(base+path);if(!r.ok)throw 0;return (await r.json())[key]}catch(e){return fallback}}
const loadScholars=b=>loadJSON(b,'data/scholars.json','scholars',EMBEDDED_SCHOLARS);
const pctOf=m=>(m&&m.worldRank&&m.worldTotal)?(m.worldRank/m.worldTotal*100).toFixed(2):(m&&m.percentileTop!=null?Number(m.percentileTop).toFixed(2):'–');
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function scholarRow(s,base){return `<tr><td><a href="${base}scholar/profile.html?slug=${s.slug}"><b>${esc(s.name)}</b></a><br><small>${esc(s.institution)}</small></td><td>${esc(s.field)}</td><td>${esc(s.countryName)}</td><td>#${s.worldRank.toLocaleString()} / ${s.worldTotal.toLocaleString()}<br><small>Top ${pctOf(s)}%</small></td><td>${s.citations.toLocaleString()}</td><td>${s.hIndex}</td><td><b>${s.score}</b></td></tr>`}

const FIELD_ALIASES={'agriculture and agroecology':'Agroecology','biodiversity and conservation':'Conservation Biology','alpine and mountain ecology':'Alpine Botany'};
function preselectField(select,data){
  const want=new URLSearchParams(location.search).get('field'); if(!want||!select)return;
  const opts=[...select.options].map(o=>o.value).filter(Boolean);
  const norm=s=>s.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
  let hit=opts.find(v=>norm(v)===norm(want))||opts.find(v=>norm(v)===norm(FIELD_ALIASES[norm(want)]||''))
        ||opts.find(v=>norm(want).includes(norm(v))||norm(v).includes(norm(want)));
  if(!hit){ // field exists but no scholars yet: add it so filter shows empty state honestly
    const o=document.createElement('option');o.value=want;o.textContent=want;select.appendChild(o);hit=want;}
  select.value=hit;
}
function setCount(id,shown,total,label){
  const el=document.getElementById(id); if(!el)return;
  el.textContent=total<1000
    ? `2026 edition in preparation — showing ${shown} of ${total} published ${label} record${total===1?'':'s'} so far (Top 1000 fills as verified records are added).`
    : `Showing ${shown} of ${total} ${label} records.`;
}
async function initTable(base,opts={}){const data=await loadScholars(base),q=document.getElementById('q'),f=document.getElementById('field'),c=document.getElementById('country'),tb=document.getElementById('rows');if(!tb)return;
[...new Set(data.map(s=>s.field))].sort().forEach(v=>f.innerHTML+=`<option>${esc(v)}</option>`);
[...new Set(data.map(s=>s.countryName))].sort().forEach(v=>c.innerHTML+=`<option>${esc(v)}</option>`);preselectField(f,data);
const render=()=>{const t=(q.value||'').toLowerCase();const pool=opts.top1000?data.filter(s=>s.worldRank<=1000):data;const out=pool.filter(s=>(!t||(s.name+s.institution+s.field).toLowerCase().includes(t))&&(!f.value||s.field===f.value)&&(!c.value||s.countryName===c.value)).sort((a,b)=>a.worldRank-b.worldRank);
tb.innerHTML=out.map(s=>scholarRow(s,base)).join('')||'<tr><td colspan="7">No scholars match yet.</td></tr>';setCount('recordCount',out.length,pool.length,'scholar')};
[q,f,c].forEach(el=>el.addEventListener('input',render));render()}
async function initRankings(base){const data=await loadScholars(base),w=document.getElementById('window'),f=document.getElementById('field'),q=document.getElementById('q'),tb=document.getElementById('rankRows');
[...new Set(data.map(s=>s.field))].sort().forEach(v=>f.innerHTML+=`<option>${esc(v)}</option>`);preselectField(f,data);
const render=()=>{const t=(q.value||'').toLowerCase();tb.innerHTML=data.filter(s=>(!t||(s.name+s.field).toLowerCase().includes(t))&&(!f.value||s.field===f.value))
.map(s=>({s,m:s[w.value]||s})).sort((a,b)=>a.m.worldRank-b.m.worldRank)
.map(({s,m})=>`<tr><td><b>#${m.worldRank.toLocaleString()}</b><br><small>/ ${m.worldTotal.toLocaleString()}</small></td><td><a href="${base}scholar/profile.html?slug=${s.slug}"><b>${esc(s.name)}</b></a><br><small>${esc(s.institution)}</small></td><td>${esc(s.field)}</td><td>Top ${pctOf(m)}%</td><td>#${m.nationalRank} (${esc(s.country)})</td><td><b>${m.score}</b></td><td>${m.dIndex}</td><td>${m.selfCitationRate}%</td><td><a href="${base}verify.html?id=${s.certificateId}">${esc(s.certificateId)}</a></td></tr>`).join('')||'<tr><td colspan="9">No records match.</td></tr>'};
[w,f,q].forEach(el=>el.addEventListener('input',render));render()}
async function initInstitutions(base,opts={}){const data=await loadJSON(base,'data/institutions.json','institutions',[]),q=document.getElementById('q'),c=document.getElementById('country'),tb=document.getElementById('instRows');if(!tb)return;
[...new Set(data.map(i=>i.countryName))].sort().forEach(v=>c.innerHTML+=`<option>${esc(v)}</option>`);
const render=()=>{const t=(q.value||'').toLowerCase();const pool=opts.top1000?data.filter(i=>i.worldRank<=1000):data;tb.innerHTML=pool.filter(i=>(!t||(i.name+i.countryName).toLowerCase().includes(t))&&(!c.value||i.countryName===c.value)).sort((a,b)=>a.worldRank-b.worldRank)
.map(i=>`<tr><td><b>#${i.worldRank}</b></td><td><a href="${base}institution/profile.html?slug=${i.slug}"><b>${esc(i.name)}</b></a></td><td>${esc(i.countryName)}</td><td>${i.scholars}</td><td>${i.citations.toLocaleString()}</td><td><b>${i.score}</b></td></tr>`).join('')||'<tr><td colspan="6">No institution records published yet — rankings appear once verified OpenAlex aggregates are ready.</td></tr>';const shown=pool.filter(i=>(!t||(i.name+i.countryName).toLowerCase().includes(t))&&(!c.value||i.countryName===c.value)).length;setCount('recordCount',shown,pool.length,'institution')};
[q,c].forEach(el=>el.addEventListener('input',render));render()}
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
const run=()=>{const id=input.value.trim().toUpperCase();if(!id){out.innerHTML='';return}
const c=certs.find(x=>x.certificateId.toUpperCase()===id);
out.innerHTML=c?`<div class="notice"><b>✅ Certificate found (${esc(c.status)} record)</b><br>${esc(c.name)} — ${esc(c.institution)}<br>Field: ${esc(c.field)} · World rank #${c.worldRank.toLocaleString()} · Top ${pctOf(c)}%<br>Edition: ${esc(c.edition)} · Data cutoff ${esc(c.dataCutoff)} · Issued ${esc(c.issued)}<br><a href="${base}scholar/profile.html?slug=${c.slug}">View scholar profile</a></div>`
:`<div class="notice"><b>❌ No certificate with ID ${esc(id)} in this registry.</b> Check the ID exactly as printed, or contact the editorial team.</div>`};
document.getElementById('verifyBtn').addEventListener('click',run);input.addEventListener('keydown',e=>{if(e.key==='Enter')run()});if(pre)run()}
async function initProfile(base){const slug=new URLSearchParams(location.search).get('slug')||'kishwar-ali';
const data=await loadScholars(base),s=data.find(x=>x.slug===slug)||data[0];
document.title=s.name+' | Nature Link Scholars';
const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
set('name',s.name);set('inst',s.institution+' · '+s.countryName);set('field',s.field+' · '+s.window);
set('ids',`Scholar ID ${s.id} · Certificate ${s.certificateId}${s.orcid?' · ORCID '+s.orcid:''}${s.honour?' · '+s.honour:''}`);
set('initials',s.name.split(' ').map(w=>w[0]).slice(0,2).join(''));
[['citations',s.citations.toLocaleString()],['nonself',Number(s.nonSelfCitations||0).toLocaleString()],['works',s.works],['hindex',s.hIndex],['dindex',s.dIndex],['rank','#'+s.worldRank.toLocaleString()],['pct','Top '+pctOf(s)+'%'],['national','#'+s.nationalRank+' ('+s.country+')'],['score',s.score],['selfcite',s.selfCitationRate+'%']].forEach(([id,v])=>set(id,v));
const rec=(label,win,m)=>`<tr><td>${label}</td><td>${win}</td><td>${esc(s.field)}</td><td><b>#${m.worldRank.toLocaleString()}</b> / ${m.worldTotal.toLocaleString()}</td><td>Top ${pctOf(m)}%</td><td>#${m.nationalRank} (${esc(s.country)})</td><td><b>${m.score}</b></td><td>${m.dIndex}</td><td>${m.selfCitationRate}%</td><td><a href="${base}verify.html?id=${s.certificateId}">Verify</a></td></tr>`;
document.getElementById('recordRows').innerHTML=rec('Topic','2021–2025',s.fiveYear||s)+rec('Lifetime','All years',s.lifetime||s);
const L=s.leadership||{};document.getElementById('leadership').innerHTML=[['Single author',L.singleAuthor],['First author',L.firstAuthor],['Last author',L.lastAuthor],['Corresponding',L.corresponding],['Co-author only',L.coAuthorOnly]].map(([k,v])=>`<div class="card"><b>${v??'–'}</b><span>${k}</span></div>`).join('');
const cert=document.getElementById('certBtn');if(cert)cert.href=base+'certificates/'+s.slug+'-certificate.pdf';
const b=badgeSnippets(s);document.getElementById('badgeHtml').textContent=b.html;document.getElementById('badgeMd').textContent=b.md}
async function initInstitutionProfile(base){const slug=new URLSearchParams(location.search).get('slug');
const insts=await loadJSON(base,'data/institutions.json','institutions',[]),i=insts.find(x=>x.slug===slug)||insts[0];if(!i)return;
document.title=i.name+' | Nature Link Scholars';
const set=(id,v)=>{const e=document.getElementById(id);if(e)e.textContent=v};
set('instName',i.name);set('instMeta',i.countryName+' · Nature Link Scholars 2026 Edition (in preparation)');
set('instRank','#'+i.worldRank);set('instScholars',i.scholars);set('instCites',i.citations.toLocaleString());set('instScore',i.score);
const scholars=await loadScholars(base),tb=document.getElementById('rows');
const mine=scholars.filter(s=>s.institution===i.name);
tb.innerHTML=mine.map(s=>scholarRow(s,base)).join('')||'<tr><td colspan="7">No scholars listed for this institution yet.</td></tr>'}
