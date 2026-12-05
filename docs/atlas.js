const {ATLAS_DOMAIN_RANGES: DOMAIN_RANGES, ATLAS_PURPOSES: PURPOSES, ATLAS_SYSTEMS: CATALOG} = window;
const SHORTLIST_KEY = 'atlas-architecture-shortlist';
function loadShortlist() {
  try {
    const ids = JSON.parse(localStorage.getItem(SHORTLIST_KEY));
    return Array.isArray(ids) ? ids.filter(id => /^F\d{2,3}$/.test(id)).slice(0, 3) : [];
  } catch {
    return [];
  }
}
function saveShortlist() {
  try {
    localStorage.setItem(SHORTLIST_KEY, JSON.stringify([...selected]));
  } catch {
    // The current shortlist still works when browser storage is unavailable.
  }
}
const grid=document.getElementById('atlas-grid'),filters=document.getElementById('atlas-filters'),search=document.getElementById('atlas-search'),count=document.getElementById('atlas-result-count'),total=document.getElementById('atlas-total'),empty=document.getElementById('atlas-empty'),error=document.getElementById('atlas-error'),reset=document.getElementById('atlas-reset');let systems=[],activeDomain='All';const selected=new Set(loadShortlist());
function domainFor(id){const n=Number(id.replace('F',''));return DOMAIN_RANGES.find(d=>n>=d.min&&n<=d.max)?.name||'Other'}
function purposeFor(id){return PURPOSES[Number(id.slice(1))-1]||'A domain-specific multi-agent reference architecture with explicit orchestration, evaluation, governance, and human authority boundaries.'}
function createFilters(){filters.innerHTML=['All',...DOMAIN_RANGES.map(d=>d.name)].map(name=>`<button type="button" data-domain="${name}" class="atlas-filter${name==='All'?' is-active':''}">${name}</button>`).join('');filters.querySelectorAll('button').forEach(button=>button.addEventListener('click',()=>{activeDomain=button.dataset.domain;filters.querySelectorAll('button').forEach(b=>b.classList.toggle('is-active',b===button));render()}))}
function shareUrl(system){return `${location.origin}${location.pathname}#${system.id.toLowerCase()}`}
function systemCard(system){return `<article class="atlas-card" id="${system.id.toLowerCase()}"><div class="atlas-card-meta"><span class="atlas-id">${system.id}</span><span class="atlas-domain">${system.domain}</span></div><h2>${system.name}</h2><p class="atlas-card-purpose">${system.purpose}</p><div class="atlas-card-footer"><a href="${system.url}" target="_blank" rel="noopener">Inspect repository →</a><a href="verification.html?system=${encodeURIComponent(system.id+' '+system.name)}">Assess system →</a><button class="atlas-select" type="button" data-compare="${system.id}" aria-pressed="${selected.has(system.id)}">${selected.has(system.id)?"Selected":"Compare +"}</button><button class="atlas-share" type="button" data-share="${system.id}" aria-label="Copy share link for ${system.id}">Share system</button></div></article>`}
function render(){const query=search.value.trim().toLowerCase();const filtered=systems.filter(s=>(activeDomain==='All'||s.domain===activeDomain)&&(!query||`${s.id} ${s.name} ${s.domain} ${s.purpose}`.toLowerCase().includes(query)));grid.innerHTML=filtered.map(systemCard).join('');count.textContent=`${filtered.length} of ${systems.length} systems`;empty.hidden=filtered.length!==0;grid.querySelectorAll('[data-compare]').forEach(b=>b.addEventListener('click',()=>{const id=b.dataset.compare;if(selected.has(id))selected.delete(id);else if(selected.size<3)selected.add(id);else{document.getElementById('atlas-comparison').hidden=false;renderComparison();return;}saveShortlist();render();renderComparison();document.querySelector('[data-compare="'+id+'"]')?.focus();}));grid.querySelectorAll('.atlas-share').forEach(button=>button.addEventListener('click',async()=>{const system=systems.find(s=>s.id===button.dataset.share),url=shareUrl(system);try{await navigator.clipboard.writeText(url);button.textContent='Link copied';setTimeout(()=>button.textContent='Share system',1600)}catch{location.hash=system.id.toLowerCase()}}))}
function focusHash(){const id=location.hash.replace('#','').toUpperCase();if(!/^F\d{2,3}$/.test(id))return;const system=systems.find(s=>s.id===id);if(!system)return;search.value=id;activeDomain='All';filters.querySelectorAll('button').forEach(b=>b.classList.toggle('is-active',b.dataset.domain==='All'));render();setTimeout(()=>document.getElementById(id.toLowerCase())?.scrollIntoView({behavior:'smooth',block:'center'}),100)}
function selectAllDomains(){activeDomain='All';filters.querySelectorAll('button').forEach(b=>b.classList.toggle('is-active',b.dataset.domain==='All'));filters.querySelector('[data-domain="All"]')?.scrollIntoView({behavior:'smooth',block:'nearest',inline:'start'})}
search.addEventListener('input',()=>{render()});reset.addEventListener('click',()=>{search.value='';selectAllDomains();history.replaceState(null,'',location.pathname);render()});window.addEventListener('hashchange',focusHash);
function renderComparison(){document.getElementById('atlas-selected-count').textContent=selected.size;const panel=document.getElementById('atlas-comparison-grid');panel.replaceChildren();if(!selected.size){panel.textContent='Select up to three systems using Compare + in the catalog.';return;}systems.filter(s=>selected.has(s.id)).forEach(s=>{const card=document.createElement('article');const title=document.createElement('h3');title.textContent=s.id+' · '+s.name;const domain=document.createElement('small');domain.textContent=s.domain;const purpose=document.createElement('p');purpose.textContent=s.purpose;const link=document.createElement('a');link.href=s.url;link.textContent='Inspect source ↗';link.target='_blank';link.rel='noopener';const remove=document.createElement('button');remove.type='button';remove.textContent='Remove';remove.addEventListener('click',()=>{selected.delete(s.id);saveShortlist();render();renderComparison();document.getElementById('atlas-compare-close').focus();});card.append(title,domain,purpose,link,remove);panel.append(card);});}
document.querySelectorAll('[data-mission-domain]').forEach(b=>b.addEventListener('click',()=>{search.value='';filters.querySelectorAll('button').forEach(f=>{if(f.dataset.domain===b.dataset.missionDomain)f.click();});document.querySelector('.atlas-controls-wrap').scrollIntoView({block:'start'});}));
document.getElementById('atlas-clear').addEventListener('click',()=>reset.click());
document.getElementById('atlas-compare-open').addEventListener('click',()=>{document.getElementById('atlas-comparison').hidden=false;renderComparison();document.getElementById('atlas-comparison').scrollIntoView({block:'start'});});
document.getElementById('atlas-compare-close').addEventListener('click',()=>document.getElementById('atlas-comparison').hidden=true);
['grid','list'].forEach(mode=>document.getElementById('atlas-view-'+mode).addEventListener('click',()=>{grid.classList.toggle('compact',mode==='list');['grid','list'].forEach(m=>document.getElementById('atlas-view-'+m).setAttribute('aria-pressed',String(m===mode)));}));
function init() {
  try {
    if (DOMAIN_RANGES?.length !== 15 || CATALOG?.length !== 170 || PURPOSES?.length !== 170) {
      throw new Error('Bundled Atlas catalog is incomplete');
    }
    systems = CATALOG.map(system => ({
      ...system,
      domain: domainFor(system.id),
      purpose: purposeFor(system.id)
    }));
    createFilters();
    total.textContent = systems.length;
    render();
    renderComparison();
    focusHash();
  } catch (err) {
    console.error(err);
    count.textContent = 'Catalog unavailable';
    error.hidden = false;
  }
}
init();
