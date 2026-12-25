/* Full-screen toggle for every page of the guide.
   A round button sits just left of the Light/Dark button. It is hidden where the browser has no
   full-screen support for pages (for example Safari on iPhone, which only allows full-screen video). */
(()=>{
const d=document,r=d.documentElement;
const can=d.fullscreenEnabled||d.webkitFullscreenEnabled;
if(!can)return;
const el=()=>d.fullscreenElement||d.webkitFullscreenElement;
const enter=()=>(r.requestFullscreen?r.requestFullscreen({navigationUI:'hide'}):r.webkitRequestFullscreen&&r.webkitRequestFullscreen());
const leave=()=>(d.exitFullscreen?d.exitFullscreen():d.webkitExitFullscreen&&d.webkitExitFullscreen());
d.head.insertAdjacentHTML('beforeend',`<style>
.fs-tg{position:fixed;top:14px;right:120px;z-index:1000;display:grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid var(--rule-2);border-radius:50%;background:var(--sheet);color:var(--ink);cursor:pointer;box-shadow:0 6px 18px -10px rgba(0,0,0,.45);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.fs-tg:hover{border-color:var(--accent)}
.fs-tg:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fs-tg svg{width:18px;height:18px}
.fs-tg .fs-out{display:none}
.fs-on .fs-tg .fs-in{display:none}
.fs-on .fs-tg .fs-out{display:block}
@media print{.fs-tg{display:none}}
</style>`);
const b=d.createElement('button');b.type='button';b.className='fs-tg';
b.innerHTML='<svg class="fs-in" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><svg class="fs-out" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
d.body.appendChild(b);
const place=()=>{const t=d.getElementById('theme-tg');if(!t)return;const q=t.getBoundingClientRect();if(!q.width)return;
  b.style.top=q.top+(q.height-38)/2+'px';b.style.right=(innerWidth-q.left+8)+'px'};
const sync=()=>{const on=!!el();r.classList.toggle('fs-on',on);const l=on?'Exit full screen (Esc)':'Full screen';b.setAttribute('aria-label',l);b.title=l;b.setAttribute('aria-pressed',on);place()};
b.addEventListener('click',()=>{try{const p=el()?leave():enter();if(p&&p.catch)p.catch(()=>{})}catch(e){}});
d.addEventListener('fullscreenchange',sync);d.addEventListener('webkitfullscreenchange',sync);
addEventListener('resize',place);
/* the theme button's label (Light / Dark) can change its width */
const t=d.getElementById('theme-tg');if(t&&'ResizeObserver' in window)new ResizeObserver(place).observe(t);
sync();
})();
