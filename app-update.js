/* "Updated version" message for the installed web app (Home Screen icon), on every page of the guide.
   The web app has no reload button, and iPadOS and iOS often bring back the page as it was left, so readers could
   stay on an old copy for days. When the app opens or comes back to the front, this asks the server for the page's
   Last-Modified date and offers Refresh if it is newer than the open copy. It never reloads by itself, because that
   would reset a running simulator. Browser tabs are left alone: they have their own reload button. */
(()=>{
const d=document;
const app=navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches&&!d.fullscreenElement;
if(!app||!location.protocol.startsWith('http'))return;
const mine=Date.parse(d.lastModified),url=location.pathname;
let last=0,box=null,skip=0;
d.head.insertAdjacentHTML('beforeend',`<style>
.up-box{position:fixed;z-index:2050;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 28px);display:flex;align-items:center;gap:8px;padding:8px 8px 8px 16px;border:1px solid var(--rule-2);border-radius:14px;background:var(--sheet);color:var(--ink);box-shadow:0 18px 40px -16px rgba(0,0,0,.5);font:500 14.5px/1.4 var(--f-body)}
.up-box button{flex:none;min-height:40px;padding:0 14px;border:0;border-radius:9px;background:none;color:var(--ink);font:600 14px var(--f-body);cursor:pointer;touch-action:manipulation}
.up-box .up-go{background:var(--accent);color:var(--sheet)}
.up-box :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
@media print{.up-box{display:none}}
</style>`);
async function refresh(b){
  b.disabled=true;b.textContent='Refreshing…';
  /* replace the saved copies of this page and its scripts, then reload */
  const files=[url,...[...d.querySelectorAll('script[src]')].map(s=>s.src).filter(s=>s.startsWith(location.origin))];
  await Promise.race([Promise.allSettled(files.map(f=>fetch(f,{cache:'reload'}).then(r=>r.arrayBuffer()))),new Promise(r=>setTimeout(r,8000))]);
  location.reload();
}
function offer(when){
  if(box)return;
  box=d.createElement('div');box.className='up-box';box.setAttribute('role','status');
  box.innerHTML='<span>The guide has been updated.</span><button type="button" class="up-later">Later</button><button type="button" class="up-go">Refresh</button>';
  d.body.appendChild(box);
  box.querySelector('.up-later').onclick=()=>{skip=when;box.remove();box=null};
  box.querySelector('.up-go').onclick=e=>refresh(e.currentTarget);
}
async function check(){
  if(d.visibilityState!=='visible'||Date.now()-last<60000)return;last=Date.now();
  try{const r=await fetch(url,{method:'HEAD',cache:'no-store'});if(!r.ok)return;
    const now=Date.parse(r.headers.get('last-modified')||'');
    if(now>mine+1000&&now>skip)offer(now)}catch(e){last=0}   /* offline: try again next time */
}
d.addEventListener('visibilitychange',check);addEventListener('pageshow',check);addEventListener('online',check);check();
})();
