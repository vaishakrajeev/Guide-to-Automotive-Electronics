/* Full-screen toggle for every page of the guide.
   - A round button sits just left of the Light/Dark button.
   - Hidden only where the browser cannot show a page full screen (Safari on iPhone allows only video).
   - Also shown when the guide runs as an installed app (desktop/Android PWA, iPad Home Screen app):
     full screen there hides the window title bar or the system status bar.
   - iPadOS leaves full screen on its own system gestures (a downward swipe); a website cannot switch that off.
     The page stops its own pull-down bounce while full screen, and on iPad/iPhone a one-time tip explains
     the reliable alternative: Share → Add to Home Screen opens the guide without any browser bars. */
(()=>{
const d=document,r=d.documentElement;
const standalone=matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches||navigator.standalone===true;
const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);

/* Home Screen app: keep links to the other pages inside the app instead of opening a browser sheet */
if(standalone){
  r.classList.add('app-mode');
  d.addEventListener('click',e=>{const a=e.target.closest&&e.target.closest('a[target="_blank"]');if(!a)return;
    let u;try{u=new URL(a.href,location.href)}catch(x){return}
    if(u.origin===location.origin){e.preventDefault();location.href=u.href}},true);
}

const can=d.fullscreenEnabled||d.webkitFullscreenEnabled;
d.head.insertAdjacentHTML('beforeend',`<style>
.fs-tg{position:fixed;top:14px;right:120px;z-index:1000;display:grid;place-items:center;width:38px;height:38px;padding:0;border:1px solid var(--rule-2);border-radius:50%;background:var(--sheet);color:var(--ink);cursor:pointer;box-shadow:0 6px 18px -10px rgba(0,0,0,.45);touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.fs-tg:hover{border-color:var(--accent)}
.fs-tg:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.fs-tg svg{width:18px;height:18px}
.fs-tg .fs-out{display:none}
.fs-on .fs-tg .fs-in{display:none}
.fs-on .fs-tg .fs-out{display:block}
html.fs-on,html.fs-on body{overscroll-behavior-y:none}
.fs-tip{position:fixed;z-index:2100;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:min(460px,calc(100vw - 28px));display:flex;gap:12px;align-items:flex-start;padding:14px 14px 14px 16px;border:1px solid var(--rule-2);border-radius:14px;background:var(--sheet);color:var(--ink);box-shadow:0 18px 40px -16px rgba(0,0,0,.5);font:400 14px/1.45 var(--f-body)}
.fs-tip b{font-weight:600}.fs-tip p{margin:0;flex:1}
.fs-tip button{flex:none;border:0;background:var(--accent);color:#fff;border-radius:999px;padding:6px 12px;font:600 12.5px var(--f-body);cursor:pointer}
.fs-tip svg{width:16px;height:16px;vertical-align:-3px}
@media print{.fs-tg,.fs-tip{display:none}}
</style>`);

const share='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>';
const tip=(force)=>{if(standalone)return;let seen=false;try{seen=localStorage.getItem('ae-fs-tip')==='1'}catch(e){}
  if((seen&&!force)||d.querySelector('.fs-tip'))return;
  const t=d.createElement('div');t.className='fs-tip';t.setAttribute('role','status');
  t.innerHTML=`<p>${can?'On iPad, a downward swipe can leave full screen; iPadOS does that, not the page. ':''}For full screen that stays, tap <b>Share ${share}</b> then <b>Add to Home Screen</b>. The guide then opens like an app, without browser bars.</p><button type="button">Got it</button>`;
  d.body.appendChild(t);t.querySelector('button').onclick=()=>{t.remove();try{localStorage.setItem('ae-fs-tip','1')}catch(e){}}};

if(!can)return;
const el=()=>d.fullscreenElement||d.webkitFullscreenElement;
const enter=()=>(r.requestFullscreen?r.requestFullscreen({navigationUI:'hide'}):r.webkitRequestFullscreen&&r.webkitRequestFullscreen());
const leave=()=>(d.exitFullscreen?d.exitFullscreen():d.webkitExitFullscreen&&d.webkitExitFullscreen());
const b=d.createElement('button');b.type='button';b.className='fs-tg';
b.innerHTML='<svg class="fs-in" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg><svg class="fs-out" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"/></svg>';
d.body.appendChild(b);
const place=()=>{const t=d.getElementById('theme-tg');if(!t)return;const q=t.getBoundingClientRect();if(!q.width)return;
  b.style.top=q.top+(q.height-38)/2+'px';b.style.right=(innerWidth-q.left+8)+'px'};
let was=false;
const sync=()=>{const on=!!el();r.classList.toggle('fs-on',on);const l=on?'Exit full screen (Esc)':'Full screen';b.setAttribute('aria-label',l);b.title=l;b.setAttribute('aria-pressed',on);place();
  if(ios&&on&&!was)setTimeout(()=>tip(false),600);was=on};
b.addEventListener('click',()=>{try{const p=el()?leave():enter();if(p&&p.catch)p.catch(()=>{if(ios)tip(true)})}catch(e){if(ios)tip(true)}});
d.addEventListener('fullscreenchange',sync);d.addEventListener('webkitfullscreenchange',sync);
addEventListener('resize',place);
const t=d.getElementById('theme-tg');if(t&&'ResizeObserver' in window)new ResizeObserver(place).observe(t);
sync();
})();
