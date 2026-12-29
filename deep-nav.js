/* Content sidebar for the deep-dive pages. Load after deep-search.js, which gives every heading an id.
   - diagnostics.html, ethernet.html, someip-sd.html, j1939.html, safety.html: a full sidebar with the sections of the page
     (a slide-in panel behind a button on phones and portrait tablets).
   - crypto.html already has a sidebar with its parts: the sections of the open part are added under it. */
(()=>{
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=t=>t.replace(/&/g,'&amp;').replace(/</g,'&lt;'),tidy=h=>h.textContent.replace(/\s+/g,' ').trim();
document.head.insertAdjacentHTML('beforeend',`<style>
.dn a,.dn-sub a,.dn-btn,.dn-x{touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.dn{position:fixed;z-index:950;top:0;bottom:0;left:max(16px,env(safe-area-inset-left,0px),calc((100vw - 1300px)/2));width:252px;display:flex;flex-direction:column;gap:16px;padding:calc(24px + env(safe-area-inset-top,0px)) 6px 24px 0;overflow-y:auto;overscroll-behavior:contain;scrollbar-width:thin}
.dn .brand{text-decoration:none}
.dn-back{align-self:flex-start;padding:6px 12px;border:1px solid var(--rule-2);border-radius:999px;background:var(--sheet);color:var(--ink);font:600 12.5px/1.35 var(--f-body);text-decoration:none}
.dn-back:hover{border-color:var(--accent);color:var(--accent)}
.dn-h{margin:0 0 6px;padding-left:10px;font:600 11px var(--f-mono);letter-spacing:.1em;text-transform:uppercase;color:var(--ink-2)}
.dn ol,.dn ul,.dn-sub{list-style:none;margin:0;padding:0}
.dn li a{display:block;padding:5px 10px;border-radius:6px;color:var(--ink-2);font-size:14px;font-weight:500;line-height:1.35;text-decoration:none}
.dn li a:hover{background:var(--sheet);color:var(--ink)}
.dn li a.on{background:var(--accent-soft);color:var(--ink);font-weight:600}
.dn li li a,.dn-sub a{padding:3px 8px;font-size:13px;font-weight:400}
.dn li ol,.dn-sub{display:none;margin:2px 0 8px 14px;padding-left:10px;border-left:1px solid var(--rule)}
.dn li.open>ol,.dn-sub{display:block}
.dn li li a.on,.dn-sub a.on{background:none;color:var(--accent);font-weight:600}
.dn-sub{margin-left:24px}
.dn-sub a{display:block;border-radius:5px;color:var(--ink-2);line-height:1.35;text-decoration:none}
.dn-sub a:hover{background:var(--sheet);color:var(--ink)}
.dn-more{margin-top:auto;padding-top:14px;border-top:1px solid var(--rule)}
.dn-btn,.dn-x,.dn-bg{display:none}
.dn-toc{display:none;margin:14px 0 6px;border:1px solid var(--rule);border-radius:10px;background:var(--sheet)}
.dn-toc summary{cursor:pointer;padding:10px 14px;font-weight:600}
.dn-toc ol{margin:0;padding:0 14px 12px 34px}.dn-toc li{padding:3px 0}.dn-toc a{text-decoration:none}
@media (min-width:921px){
  .dn-on .solo{max-width:1300px;padding-left:calc(max(16px,env(safe-area-inset-left,0px)) + 288px);padding-right:max(16px,env(safe-area-inset-right,0px))}
  .dn-on .solo-top,.dn-on .solo-toc{display:none}
  .dn-on .solo>main{padding-top:calc(78px + env(safe-area-inset-top,0px))}
}
@media (max-width:920px){
  .dn-sub{display:none}.dn-toc{display:block}
  .dn{left:0;width:min(320px,86vw);padding:calc(16px + env(safe-area-inset-top,0px)) 14px calc(20px + env(safe-area-inset-bottom,0px)) max(16px,env(safe-area-inset-left,0px));background:var(--paper);border-right:1px solid var(--rule);box-shadow:0 0 40px rgba(0,0,0,.35);z-index:1500;visibility:hidden;transform:translateX(-102%);transition:transform .22s ease-out,visibility 0s .22s}
  .dn.show{visibility:visible;transform:none;transition:transform .22s ease-out}
  .dn .brand{padding-right:44px}
  .dn li a{padding:8px 10px;font-size:15px}.dn li li a{padding:6px 8px;font-size:14px}
  .dn-btn{position:fixed;z-index:900;top:calc(12px + env(safe-area-inset-top,0px));left:max(12px,env(safe-area-inset-left,0px));display:grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid var(--rule-2);border-radius:50%;background:color-mix(in srgb,var(--sheet) 82%,transparent);-webkit-backdrop-filter:blur(18px);backdrop-filter:blur(18px);color:var(--ink);cursor:pointer;box-shadow:0 8px 24px -10px rgba(0,0,0,.4)}
  .dn-btn svg{width:18px;height:18px}
  .dn-x{position:absolute;top:calc(12px + env(safe-area-inset-top,0px));right:12px;display:grid;place-items:center;width:36px;height:36px;border:0;border-radius:50%;background:color-mix(in srgb,var(--ink) 9%,transparent);color:var(--ink);font:500 20px/1 var(--f-body);cursor:pointer}
  .dn-bg{position:fixed;inset:0;z-index:1400;background:rgba(11,18,24,.45)}
  .dn-bg.show{display:block}
}
@media (prefers-reduced-motion:reduce){.dn,.dn.show{transition:none}}
@media print{.dn,.dn-btn,.dn-bg{display:none!important}.dn-on .solo{padding-left:0}}
</style>`);
const heads=(v,q)=>$$(q,v).filter(h=>h.id&&tidy(h)&&!h.closest('figure,details'));
const link=h=>`<a href="#${h.id}">${esc(tidy(h))}</a>`;
const lim=()=>innerHeight*.3;
const last=hs=>{let on=null;for(const h of hs){if(h.getBoundingClientRect().top<=lim())on=h;else break}
  if(hs.length&&innerHeight+scrollY>=document.documentElement.scrollHeight-2)on=hs[hs.length-1];return on};
/* Scroll the sidebar itself (never the page) so that the current entry stays in view */
const keep=(box,a)=>{if(!a)return;const r=a.getBoundingClientRect(),b=box.getBoundingClientRect();if(r.top<b.top+12)box.scrollTop-=b.top+12-r.top;else if(r.bottom>b.bottom-12)box.scrollTop+=r.bottom-b.bottom+12};
let spy=()=>{};

if($('.solo'))solo();else if($('.side .nav'))parts();
let tick=false;
addEventListener('scroll',()=>{if(tick)return;tick=true;requestAnimationFrame(()=>{tick=false;spy()})},{passive:true});
addEventListener('resize',()=>spy());

function solo(){
  const v=$('section.view'),here=location.pathname.split('/').pop().replace(/\.html$/,'');
  const hs=heads(v,'h2,h3'),brand=$('.solo-top .brand'),back=$('.solo-back');
  const tree=[];hs.forEach(h=>{if(h.tagName==='H2')tree.push([h,[]]);else if(tree.length)tree[tree.length-1][1].push(h)});
  const pages=[['diagnostics','Automotive diagnostics'],['ethernet','Automotive Ethernet'],['someip-sd','SOME/IP Service Discovery'],['j1939','SAE J1939'],['safety','AUTOSAR functional safety'],['crypto','Cryptography essentials']].filter(p=>p[0]!==here);
  const box=document.createElement('aside');box.className='dn';box.id='dn';box.setAttribute('aria-label','Contents');
  box.innerHTML=`${brand?brand.outerHTML:''}${back?`<a class="dn-back" href="${back.getAttribute('href')}">${esc(tidy(back).split(' · ')[0])}</a>`:''}<button type="button" class="dn-x" aria-label="Close contents">×</button>
<nav aria-label="Sections on this page"><p class="dn-h">${esc(tidy($('h1',v)))}</p><ol>${tree.map(([h,k])=>`<li>${link(h)}${k.length?`<ol>${k.map(x=>`<li>${link(x)}</li>`).join('')}</ol>`:''}</li>`).join('')}</ol></nav>
<nav class="dn-more" aria-label="Other deep-dive pages"><p class="dn-h">Other deep dives</p><ul>${pages.map(p=>`<li><a href="${p[0]}.html">${p[1]}</a></li>`).join('')}</ul></nav>`;
  const bg=document.createElement('div');bg.className='dn-bg';
  const btn=document.createElement('button');btn.type='button';btn.className='dn-btn';btn.setAttribute('aria-label','Contents');btn.setAttribute('aria-controls','dn');btn.setAttribute('aria-expanded','false');
  btn.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/></svg>';
  document.body.prepend(btn,box);document.body.append(bg);document.documentElement.classList.add('dn-on');
  const A={};$$('nav:not(.dn-more) a',box).forEach(a=>A[a.getAttribute('href').slice(1)]=a);
  spy=()=>{
    const cur=last(hs),h2=cur&&tree.find(([h,k])=>h===cur||k.includes(cur));
    $$('li.open',box).forEach(l=>l.classList.remove('open'));$$('a.on',box).forEach(a=>{a.classList.remove('on');a.removeAttribute('aria-current')});
    if(!cur)return;
    const a=A[h2[0].id];a.classList.add('on');a.parentElement.classList.add('open');
    const c=A[cur.id];c.classList.add('on');c.setAttribute('aria-current','location');keep(box,c)};
  const show=on=>{box.classList.toggle('show',on);bg.classList.toggle('show',on);btn.setAttribute('aria-expanded',on);document.documentElement.style.overflow=on?'hidden':'';if(on){spy();$('.dn-x',box).focus()}};
  btn.onclick=()=>show(true);bg.onclick=()=>show(false);$('.dn-x',box).onclick=()=>{show(false);btn.focus()};
  box.addEventListener('click',e=>{if(e.target.closest('a')&&box.classList.contains('show'))show(false)});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&box.classList.contains('show')){show(false);btn.focus()}});
  matchMedia('(min-width:921px)').addEventListener('change',e=>{if(e.matches&&box.classList.contains('show'))show(false)});
  /* The layout moved after the browser had already jumped to a linked section */
  const t=location.hash&&document.getElementById(decodeURIComponent(location.hash.slice(1)));if(t)t.scrollIntoView();
  spy();
}

function parts(){
  const side=$('.side');let sub=null,hs=[];
  $$('section.view').forEach(v=>{const k=heads(v,'h2');if(k.length<3)return;
    const d=document.createElement('details');d.className='dn-toc';d.innerHTML=`<summary>In this part · ${k.length} sections</summary><ol>${k.map(h=>`<li>${link(h)}</li>`).join('')}</ol>`;
    d.addEventListener('click',e=>{if(e.target.closest('a'))d.open=false});k[0].before(d)});
  const draw=()=>{
    const v=$$('section.view').find(x=>!x.hidden),a=v&&$(`.nav a[href="#${v.id}"]`,side);
    if(sub&&sub.previousElementSibling===a){spy();return}
    sub?.remove();sub=null;hs=v?heads(v,'h2'):[];if(!a||hs.length<2)return;
    sub=document.createElement('ol');sub.className='dn-sub';sub.setAttribute('aria-label','Sections in this part');sub.innerHTML=hs.map(h=>`<li>${link(h)}</li>`).join('');a.after(sub);spy()};
  spy=()=>{if(!sub)return;const c=last(hs);$$('a',sub).forEach(a=>a.classList.toggle('on',!!c&&a.getAttribute('href')==='#'+c.id));if(matchMedia('(min-width:921px)').matches)keep(side,$('a.on',sub))};
  addEventListener('hashchange',()=>setTimeout(draw,0));draw();
}
})();
