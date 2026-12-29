/* Collapsible sidebar on tablets and on phones turned sideways, on every page of the guide.
   - A round button sits at the sidebar's top right corner. Tap it to hide the sidebar and give the page the full
     width; the same button, now at the top left, brings it back. The choice is remembered in this browser.
   - Load it in <head>, so a remembered choice applies before the page is drawn.
   - Only where the page shows a side column (921px and wider), and only on touch screens or screens at most 520px
     tall. Narrower screens have no side column, and laptops without touch keep their usual layout. */
(()=>{
const d=document,r=d.documentElement,KEY='ae-side',Q='(min-width:921px) and (max-height:520px),(min-width:921px) and (any-pointer:coarse)';
try{if(localStorage.getItem(KEY)==='min')r.classList.add('side-min')}catch(e){}
d.head.insertAdjacentHTML('beforeend',`<style>
.sb-tg{display:none}
@media ${Q}{
  .sb-tg{position:fixed;z-index:960;top:calc(10px + env(safe-area-inset-top,0px));left:calc(var(--sb-r,290px) - 28px);display:grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid var(--rule-2);border-radius:50%;background:var(--sheet);color:var(--ink);cursor:pointer;box-shadow:0 6px 18px -10px rgba(0,0,0,.45);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  .sb-tg::after{content:"";position:absolute;inset:-4px}
  .sb-tg:hover{border-color:var(--accent)}
  .sb-tg:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
  .sb-tg svg{width:18px;height:18px}
  html.side-min .sb-tg{left:max(12px,env(safe-area-inset-left,0px))}
  html.side-min .side,html.side-min .dn{display:none}
  html.side-min .shell{grid-template-columns:minmax(0,1fr)}
  html.side-min .shell>main{grid-column:1}
  html.side-min.dn-on .solo{padding-left:max(16px,env(safe-area-inset-left,0px))}
}
@media (min-width:921px) and (max-width:1000px){html .qj-open{width:300px}}
@media print{.sb-tg{display:none!important}}
</style>`);

d.addEventListener('DOMContentLoaded',()=>{
  const side=d.querySelector('.dn')||d.querySelector('.side');if(!side)return;
  if(!side.id)side.id='side';
  const b=d.createElement('button');b.type='button';b.className='sb-tg';b.setAttribute('aria-controls',side.id);
  b.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="4.5" width="17" height="15" rx="2.5"/><path d="M9.5 4.5v15"/><path class="sb-ar" d="M16.5 9.5 14 12l2.5 2.5"/></svg>';
  side.before(b);
  const sync=()=>{const min=r.classList.contains('side-min'),l=min?'Show sidebar':'Hide sidebar';
    b.setAttribute('aria-expanded',!min);b.setAttribute('aria-label',l);b.title=l;
    b.querySelector('.sb-ar').setAttribute('d',min?'M14 9.5 16.5 12 14 14.5':'M16.5 9.5 14 12l2.5 2.5');
    const q=side.getBoundingClientRect();if(q.width)r.style.setProperty('--sb-r',q.right+'px')};
  b.addEventListener('click',()=>{
    /* the text reflows, so hold on to the block the reader was looking at */
    const main=d.querySelector('main'),m=main.getBoundingClientRect();
    let e=scrollY>40?d.elementFromPoint(m.left+m.width/3,90):null;if(e&&(!main.contains(e)||e===main||e.matches('section.view')))e=null;
    const y=e&&e.getBoundingClientRect().top,min=r.classList.toggle('side-min');
    try{localStorage.setItem(KEY,min?'min':'full')}catch(x){}
    sync();dispatchEvent(new Event('resize'));
    if(e)scrollBy({top:e.getBoundingClientRect().top-y,behavior:'instant'});
  });
  addEventListener('resize',sync);sync();
});
})();
