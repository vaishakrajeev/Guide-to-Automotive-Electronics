/* Search for the deep-dive pages (diagnostics.html, ethernet.html, someip-sd.html, j1939.html, safety.html, crypto.html).
   Same look and behaviour as the search in index.html, but it indexes the page it is loaded on:
   parts, sections (including their text), figures and table rows. */
(()=>{
document.head.insertAdjacentHTML('beforeend',`<style>
section.view{scroll-margin-top:320px} /* opening a chapter lands at the very top, clear of the search pill */
section.view [id]{scroll-margin-top:72px}
@media (max-width:920px){section.view [id]{scroll-margin-top:calc(var(--qj-head,120px) + 62px)}}

/* Floating search pill: top centre, stays put while the page scrolls */
.qj-open{position:fixed;z-index:900;top:calc(12px + env(safe-area-inset-top,0px));left:50%;transform:translateX(-50%);display:flex;align-items:center;gap:9px;width:min(360px,calc(100vw - 32px));height:42px;padding:0 14px;border:1px solid color-mix(in srgb,var(--rule-2) 60%,transparent);border-radius:999px;background:color-mix(in srgb,var(--sheet) 78%,transparent);-webkit-backdrop-filter:blur(18px) saturate(1.6);backdrop-filter:blur(18px) saturate(1.6);box-shadow:0 8px 24px -10px rgba(0,0,0,.4);color:var(--ink-2);font:500 14.5px var(--f-body);cursor:pointer;text-align:left;transition:opacity .15s}
.qj-open:hover{border-color:var(--accent);color:var(--ink)}
.qj-open:focus-visible{border-radius:999px}
.qj-open svg{width:18px;height:18px;flex:none}
.qj-open span{flex:1}
.qj-open kbd,.qj-foot kbd{font:500 11px var(--f-mono);padding:1px 6px;border:1px solid var(--rule);border-bottom-width:2px;border-radius:5px;background:var(--paper);color:var(--ink-2)}
.qj-on .qj-open{opacity:0;pointer-events:none}
@media (min-width:921px){.shell>main{padding-top:78px}}
@media (max-width:920px){.qj-open{top:calc(var(--qj-head,100px) + 8px + env(safe-area-inset-top,0px));width:auto;height:38px;padding:0 18px 0 14px}.qj-open kbd{display:none}.shell>main{padding-top:62px}}
@media print{.qj-open{display:none}}

/* Search panel: a large glass field with a separate results card, in the manner of a tablet system search */
.qj{position:fixed;inset:0;z-index:2000;display:flex;justify-content:center;align-items:flex-start;padding:calc(min(9vh,84px) + env(safe-area-inset-top,0px)) 16px 16px;background:color-mix(in srgb,var(--paper) 45%,rgba(11,18,24,.4));-webkit-backdrop-filter:blur(22px) saturate(1.3);backdrop-filter:blur(22px) saturate(1.3);animation:qj-fade .18s ease-out}
.qj[hidden]{display:none!important}
.qj-box{width:min(660px,100%);max-height:calc(var(--qj-vh,100vh) - min(9vh,84px) - 20px - env(safe-area-inset-top,0px));display:flex;flex-direction:column;gap:12px;animation:qj-pop .24s cubic-bezier(.2,.9,.3,1.1);transform-origin:50% 0}
@keyframes qj-fade{from{opacity:0}}
@keyframes qj-pop{from{opacity:0;transform:translateY(-18px) scale(.94)}}
.qj-in,.qj-res{background:color-mix(in srgb,var(--sheet) 88%,transparent);border:1px solid color-mix(in srgb,var(--rule-2) 45%,transparent);box-shadow:0 20px 50px -16px rgba(0,0,0,.45)}
.qj-in{flex:none;display:flex;align-items:center;gap:12px;padding:0 10px 0 20px;border-radius:999px}
.qj-in svg{width:22px;height:22px;color:var(--ink-2);flex:none}
.qj-in input{flex:1;min-width:0;height:58px;padding:0;border:0;outline:0;background:transparent;color:var(--ink);font:500 20px var(--f-body);-webkit-appearance:none;appearance:none}
.qj-in input::placeholder{color:var(--ink-2);opacity:.85}
.qj-in input::-webkit-search-cancel-button{display:none}
.qj-x{flex:none;height:38px;border:0;border-radius:999px;background:color-mix(in srgb,var(--ink) 9%,transparent);color:var(--ink);font:600 13px var(--f-body);cursor:pointer;padding:0 14px}
.qj-x .tc{display:none}
@media (pointer:coarse){.qj-x .tc{display:inline}.qj-x .kb{display:none}}
.qj-res{min-height:0;display:flex;flex-direction:column;border-radius:24px;overflow:hidden}
.qj-list{list-style:none;margin:0;padding:8px;overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
.qj-g{padding:12px 12px 5px;font:600 13px var(--f-body);color:var(--ink-2)}
.qj-it{display:grid;grid-template-columns:36px minmax(0,1fr) auto;align-items:center;gap:12px;padding:8px 12px;border-radius:14px;cursor:pointer}
.qj-it[aria-selected="true"]{background:var(--accent-soft)}
.qj-k{display:grid;place-items:center;width:36px;height:36px;border-radius:9px;color:#fff;background:var(--kc,#0b6b73)}
.qj-k svg{width:20px;height:20px}
.qj-t{display:block;color:var(--ink);font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qj-s{display:block;color:var(--ink-2);font-size:12.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.qj-t mark{background:none;color:var(--accent);font-weight:700}
.qj-go{color:var(--ink-2);font:500 12px var(--f-mono);visibility:hidden}
.qj-it[aria-selected="true"] .qj-go{visibility:visible}
.qj-top1 .qj-k{width:46px;height:46px;border-radius:12px}
.qj-top1 .qj-k svg{width:26px;height:26px}
.qj-top1{grid-template-columns:46px minmax(0,1fr) auto}
.qj-top1 .qj-t{font-size:18px}
.qj-none{padding:28px 16px;text-align:center;color:var(--ink-2)}
.qj-foot{flex:none;display:flex;flex-wrap:wrap;gap:6px 16px;padding:9px 18px;border-top:1px solid var(--rule);font-size:12px;color:var(--ink-2)}
@media (pointer:coarse){.qj-foot{display:none}}
@media (max-width:600px){.qj{padding:calc(10px + env(safe-area-inset-top,0px)) 10px 10px}.qj-box{max-height:calc(var(--qj-vh,100vh) - 20px - env(safe-area-inset-top,0px))}.qj-in{padding-left:16px}.qj-in input{height:52px;font-size:17px}.qj-go,.qj-foot{display:none}.qj-it{grid-template-columns:36px minmax(0,1fr)}.qj-top1{grid-template-columns:46px minmax(0,1fr)}}
@media (prefers-reduced-motion:reduce){.qj,.qj-box{animation:none}}

.qj-open,.qj-it{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.solo-top{margin-top:calc(58px + env(safe-area-inset-top,0px))}
@media (max-width:760px){.solo-top{margin-top:0}}
@media print{.solo-top{margin-top:0}}
tr.qj-hit>*{animation:qj-hit 2.4s ease-out}
@keyframes qj-hit{0%,55%{background:var(--accent-soft)}}
</style>`);
document.body.insertAdjacentHTML('beforeend',`<div class="qj" id="qj" hidden>
  <div class="qj-box" role="dialog" aria-modal="true" aria-label="Search this page">
    <div class="qj-in">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
      <input type="search" id="qj-q" placeholder="Search this page" aria-label="Search this page" enterkeyhint="go" autocomplete="off" spellcheck="false" role="combobox" aria-expanded="true" aria-controls="qj-list" aria-autocomplete="list">
      <button type="button" class="qj-x" id="qj-x" aria-label="Close search"><span class="kb">Esc</span><span class="tc">Cancel</span></button>
    </div>
    <div class="qj-res">
    <ul class="qj-list" id="qj-list" role="listbox" aria-label="Results"></ul>
    <div class="qj-foot"><span><kbd>↑</kbd> <kbd>↓</kbd> move</span><span><kbd>Enter</kbd> open</span><span><kbd>Esc</kbd> close</span><span><kbd>/</kbd> or <kbd id="qj-mod">Ctrl K</kbd> from any page</span></div>
    </div>
  </div>
</div>
`);
const $=s=>document.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>String(t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const tidy=t=>t.replace(/\s+/g,' ').trim();
const reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
const MOD=/Mac|iPhone|iPad/.test(navigator.platform||navigator.userAgent)?'⌘ K':'Ctrl K';
const PAGE=(location.pathname.split('/').pop()||'').replace(/\.html$/,'');
const views=$$('section.view'),parts=$$('.side .nav a[href^="#"]');

/* Stable ids for headings and numbered figures that have none, so results can be shared as links */
const used=new Set($$('[id]').map(e=>e.id)),fresh=new Set();
const slug=t=>t.toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,48).replace(/-+$/,'');
const give=(e,b)=>{let s=b,n=2;while(used.has(s))s=b+'-'+n++;used.add(s);fresh.add(s);e.id=s};
views.forEach(v=>{
  $$('h2,h3',v).forEach(h=>{if(!h.id&&tidy(h.textContent))give(h,v.id+'-'+slug(h.textContent))});
  $$('figure',v).forEach(f=>{if(f.id)return;const m=f.querySelector('.cap b')?.textContent.match(/Fig\.\s*([\d.]+)/);if(m)give(f,'fig-'+m[1].replace(/\./g,'-'))});
});
if(fresh.has(decodeURIComponent(location.hash.slice(1)))){dispatchEvent(new Event('hashchange'));document.getElementById(decodeURIComponent(location.hash.slice(1))).scrollIntoView()}

function jump(id){
  if(location.hash==='#'+id)document.getElementById(id)?.scrollIntoView({behavior:reduce?'auto':'smooth'});
  else location.hash=id;
}
/* Table rows have no link of their own: open their part, scroll to the row and flash it */
function toRow(tr){
  const v=tr.closest('section.view'),go=()=>{tr.closest('details:not([open])')?.setAttribute('open','');tr.scrollIntoView({block:'center'});tr.classList.add('qj-hit');setTimeout(()=>tr.classList.remove('qj-hit'),2500)};
  if(v.hidden){location.hash=v.id;setTimeout(go,80)}else go();
}

/* Height of the sticky header on phones and tablets (pages with a rail only) */
const side=$('.side');
function headH(){document.documentElement.style.setProperty('--qj-head',(side&&matchMedia('(max-width:920px)').matches?side.offsetHeight:0)+'px')}
addEventListener('resize',headH);if(side)new ResizeObserver(headH).observe(side);headH();

const openBtn=document.createElement('button');openBtn.type='button';openBtn.className='qj-open';
openBtn.innerHTML=`<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg><span>Search this page</span><kbd>${MOD}</kbd>`;
openBtn.setAttribute('aria-label','Search this page ('+MOD.replace(' ','+')+')');
document.body.prepend(openBtn);$('#qj-mod').textContent=MOD;

let IDX=null;
const KC={Chapter:'#0b6b73',Section:'#1c6fc4',Figure:'#7a4fc9',Calculator:'#c2500f',Glossary:'#2b7d3c',Page:'#4a5a6a',Table:'#2b7d3c'};
const KI={Table:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="M4 10h16M10 10v9"/>',Chapter:'<path d="M5 4h10a4 4 0 0 1 4 4v12H9a4 4 0 0 1-4-4z"/><path d="M5 16a4 4 0 0 1 4-4h10"/>',Section:'<path d="M5 7h14M5 12h14M5 17h9"/>',Figure:'<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4 16 5-5 4 4 2-2 5 4"/>',Calculator:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M9 7h6M9 12h.01M12 12h.01M15 12h.01M9 16h.01M12 16h.01M15 16h.01"/>',Glossary:'<path d="m5 18 5-12 5 12M7 14h6M17 18h3"/>',Page:'<path d="M14 5h5v5M19 5l-8 8M10 6H5v13h13v-5"/>'};
const KP={Chapter:'Parts',Section:'Sections',Figure:'Figures',Calculator:'Calculators',Glossary:'Glossary',Page:'More of the guide',Table:'Table entries'};
const BASE={Chapter:30,Calculator:22,Section:20,Page:18,Figure:16,Table:14};
const PAGES=[
  ['','Guide to Automotive Electronics','Main guide · all chapters, calculators and glossary','./','home chapters'],
  ['diagnostics','Automotive diagnostics','Deep-dive page','diagnostics.html','uds obd doip dtc'],
  ['ethernet','Automotive Ethernet','Deep-dive page','ethernet.html','100base-t1 10base-t1s plca tsn some/ip doip phy'],
  ['someip-sd','SOME/IP Service Discovery','Deep-dive page','someip-sd.html','someip sd service discovery offerservice findservice subscribe eventgroup ttl reboot flag 30490 entries options'],
  ['j1939','SAE J1939','Deep-dive page','j1939.html','trucks buses pgn spn dm1 address claim transport protocol bam isobus'],
  ['safety','AUTOSAR functional safety','Deep-dive page','safety.html','iso 26262 asil ftti wdgm watchdog e2e os protection mpu dem fim spfm lfm pmhf decomposition'],
  ['crypto','Cryptography essentials','Deep-dive page','crypto.html','aes cmac rsa ecc hash tls secoc pqc security']];
function build(){
  const L=[];
  const name={};
  parts.forEach(a=>{const n=a.querySelector('.n')?.textContent||'',id=a.getAttribute('href').slice(1);name[id]=tidy(a.textContent.replace(n,''));
    L.push({k:'Chapter',t:name[id],s:'Part '+n,go:()=>jump(id)})});
  views.forEach(v=>{
    const ct=name[v.id]||tidy(v.querySelector('h1')?.textContent||'');let par='',cur=null;
    /* Walk the page in order, so that text is filed under the heading it follows */
    $$('h2,h3,figure,tr,p,li',v).forEach(e=>{
      if(/^H[23]$/.test(e.tagName)){
        const t=tidy(e.textContent);if(!t||!e.id)return;const main=e.tagName==='H2';if(main)par=t;
        cur={k:'Section',t,s:ct+(!main&&par?' › '+par:''),kw:'',main,go:()=>jump(e.id)};L.push(cur);
      }else if(e.tagName==='FIGURE'){
        const b=e.querySelector('.cap');if(!b||!e.id)return;const raw=tidy(b.textContent),m=raw.match(/^(Fig\.\s*[\d.]+)\s*·?\s*(.*)$/);
        L.push({k:'Figure',t:m?m[2]||m[1]:raw,s:(m?m[1]+' · ':'')+(par||ct),go:()=>jump(e.id)});
      }else if(e.closest('figure'))return;
      else if(e.tagName==='TR'){
        const c=[...e.cells].map(x=>tidy(x.textContent));
        if(c.length<2||!c[0]||!e.querySelector('td')||e.closest('thead'))return;
        const code=c[0].length<9&&c[1].length<70;
        L.push({k:'Table',t:(code?c[0]+' · '+c[1]:c[0]).slice(0,110),s:c.slice(code?2:1).filter(Boolean).join(' · ').slice(0,140)||par,kw:c.join(' ')+' '+par,go:()=>toRow(e)});
      }else if(cur&&!e.closest('td'))cur.kw+=' '+tidy(e.textContent);
    });
  });
  PAGES.filter(p=>p[0]!==PAGE).forEach(p=>L.push({k:'Page',t:p[1],s:p[2],kw:p[4],go:()=>{location.href=p[3]}}));
  L.forEach(x=>{x.key=x.k+'|'+x.t+'|'+x.s;x.tl=x.t.toLowerCase();x.hay=(x.t+' '+x.s+' '+(x.kw||'')).toLowerCase()});
  return L;
}
const reEsc=s=>s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
function search(q){
  const ql=q.toLowerCase().trim(),tok=ql.split(/\s+/).filter(Boolean),out=[];
  for(const x of IDX){
    if(!tok.every(t=>x.hay.includes(t)))continue;
    let s=BASE[x.k];
    if(x.tl===ql)s+=x.k==='Glossary'?45:100;else if(x.tl.startsWith(ql))s+=60;else if(new RegExp('\\b'+reEsc(ql)).test(x.tl))s+=40;else if(x.tl.includes(ql))s+=25;
    for(const t of tok){if(new RegExp('\\b'+reEsc(t)).test(x.tl))s+=10;else if(x.tl.includes(t))s+=5}
    /* An acronym finds the title it stands for: TSN → Time-Sensitive Networking */
    if(ql.length>2&&x.tl.split(/[^a-z0-9]+/).filter(Boolean).map(w=>w[0]).join('')===ql)s+=50;
    /* Text-only matches: the section that talks about the term most comes first; source lists come last */
    if(x.k==='Section'){s+=Math.min(12,Math.min(...tok.map(t=>x.hay.split(t).length-1)));if(/sources|references|revise/i.test(x.t+x.s))s-=14}
    s-=Math.min(x.t.length,80)/40;
    out.push([s,x]);
  }
  return out.sort((a,b)=>b[0]-a[0]).slice(0,40).map(a=>a[1]);
}
const mark=(t,tok)=>{let h=esc(t);if(!tok.length)return h;const re=new RegExp('('+tok.map(t=>reEsc(esc(t))).join('|')+')','ig');return h.replace(re,'<mark>$1</mark>')};

/* ---------- Recently opened (kept in this browser only) ---------- */
const RK='ae-recent:'+PAGE;
const recent=()=>{try{return JSON.parse(localStorage.getItem(RK)||'[]')}catch(e){return[]}};
const remember=x=>{try{localStorage.setItem(RK,JSON.stringify([x.key,...recent().filter(k=>k!==x.key)].slice(0,6)))}catch(e){}};

/* ---------- Palette ---------- */
const box=$('#qj'),inp=$('#qj-q'),list=$('#qj-list');
let shown=[],act=0,back=null;
function render(){
  const q=inp.value,tok=q.toLowerCase().split(/\s+/).filter(Boolean);let html='';shown=[];
  const row=(x,top)=>{const i=shown.push(x)-1;return `<li class="qj-it${top===true?' qj-top1':''}" role="option" id="qj-o${i}" data-i="${i}" aria-selected="false" style="--kc:${KC[x.k]}"><span class="qj-k" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${KI[x.k]}</svg></span><span><span class="qj-t">${mark(x.t,tok)}</span>${x.s?`<span class="qj-s">${esc(x.s)}</span>`:''}</span><span class="qj-go">↵</span></li>`};
  if(!q.trim()){
    const byKey=new Map(IDX.map(x=>[x.key,x]));const r=recent().map(k=>byKey.get(k)).filter(Boolean);
    if(r.length)html+='<li class="qj-g" role="presentation">Recently opened</li>'+r.map(row).join('');
    const first=IDX.filter(x=>parts.length?x.k==='Chapter':x.main);
    html+=`<li class="qj-g" role="presentation">${parts.length?'Parts':'On this page'}</li>`+first.map(row).join('');
    html+='<li class="qj-g" role="presentation">More of the guide</li>'+IDX.filter(x=>x.k==='Page').map(row).join('');
  }else{
    const res=search(q);
    /* Best match first, then the rest grouped by kind, groups in order of their best match */
    const grp=new Map();res.slice(1).forEach(x=>{if(!grp.has(x.k))grp.set(x.k,[]);grp.get(x.k).push(x)});
    html=res.length?'<li class="qj-g" role="presentation">Top hit</li>'+row(res[0],true)+[...grp].map(([k,xs])=>`<li class="qj-g" role="presentation">${KP[k]}</li>`+xs.map(x=>row(x)).join('')).join(''):`<li class="qj-none" role="presentation">No matches for “${esc(q)}”. This searches the current page only; the main guide has its own search.</li>`;
  }
  list.innerHTML=html;list.scrollTop=0;act=0;sel(0,false);
}
function sel(i,scroll=true){
  if(!shown.length){inp.removeAttribute('aria-activedescendant');return}
  act=(i+shown.length)%shown.length;
  $$('.qj-it',list).forEach(li=>li.setAttribute('aria-selected',+li.dataset.i===act?'true':'false'));
  const li=$('#qj-o'+act);inp.setAttribute('aria-activedescendant','qj-o'+act);
  if(scroll&&li)li.scrollIntoView({block:'nearest'});
}
function choose(i){const x=shown[i];if(!x)return;remember(x);close(false);x.go()}
/* Keep the results above the on-screen keyboard */
const vv=window.visualViewport;
function fit(){box.style.setProperty('--qj-vh',(vv?vv.height:innerHeight)+'px')}
if(vv)vv.addEventListener('resize',fit);
function open(){
  if(!box.hidden||document.querySelector('dialog[open]'))return;if(!IDX)IDX=build();
  back=document.activeElement;fit();box.hidden=false;document.documentElement.classList.add('qj-on');document.documentElement.style.overflow='hidden';
  inp.value='';render();inp.focus();
}
function close(restore=true){
  if(box.hidden)return;box.hidden=true;document.documentElement.classList.remove('qj-on');document.documentElement.style.overflow='';
  if(restore&&back&&back.focus)back.focus();
}
inp.addEventListener('input',render);
inp.addEventListener('keydown',e=>{
  if(e.key==='ArrowDown'){e.preventDefault();sel(act+1)}
  else if(e.key==='ArrowUp'){e.preventDefault();sel(act-1)}
  else if(e.key==='Enter'){e.preventDefault();choose(act)}
  else if(e.key==='Escape'){e.preventDefault();close()}
  else if(e.key==='Tab'){e.preventDefault()}
});
list.addEventListener('click',e=>{const li=e.target.closest('.qj-it');if(li)choose(+li.dataset.i)});
list.addEventListener('mousemove',e=>{const li=e.target.closest('.qj-it');if(li&&+li.dataset.i!==act)sel(+li.dataset.i,false)});
box.addEventListener('mousedown',e=>{if(e.target===box)close()});
$('#qj-x').onclick=()=>close();
openBtn.onclick=open;
addEventListener('keydown',e=>{
  if((e.key==='k'||e.key==='K')&&(e.ctrlKey||e.metaKey)&&!e.altKey){e.preventDefault();box.hidden?open():close();return}
  if(e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&box.hidden){
    const t=e.target;if(t.closest&&t.closest('input,textarea,select,[contenteditable=""],[contenteditable="true"]'))return;
    e.preventDefault();open();
  }
});
addEventListener('hashchange',()=>close(false));
})();
