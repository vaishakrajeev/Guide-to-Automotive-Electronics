/* Text highlights and notes for every page of the guide.
   - Select text: a small bar offers four colours, Add note and Copy. Tap a highlight to change or delete it.
   - The round pen button opens "My highlights": every highlight on every page, grouped by chapter, with Export.
   - Saved only in the reader's own browser (localStorage key "ae-highlights"). Nothing is sent anywhere.
   - Painted with the CSS Custom Highlight API, so the page's own HTML is never changed and no simulator or
     link can break. Browsers without it do not show the feature.
   - A highlight is found again by its words plus the text on either side, not by position, so edits elsewhere
     in the chapter do not move it. If the passage itself is rewritten, the panel says "Text has changed".
   - Figures, simulators, calculators and live read-outs (SKIP below) are left out because they redraw themselves. */
(()=>{
const d=document;
if(!('Highlight' in window)||!window.CSS||!CSS.highlights)return;
const main=d.querySelector('main');if(!main)return;

const KEY='ae-highlights',CTX=40,MAX=3000;
const COLOURS=[['yellow','Yellow'],['green','Green'],['blue','Blue'],['pink','Pink']];
const SKIP='script,style,noscript,template,svg,canvas,button,input,select,textarea,label,audio,video,iframe,.fig-b,.fig-h,.calc,.ctrls,.status,.log,.chips,[aria-live],[contenteditable]';
const PAGE=(()=>{let p=location.pathname.split('/').pop()||'index.html';return p.includes('.')?p:p+'.html'})();
const PAGE_NAME=d.title.split(/\s[·|–—]\s/)[0].trim();
const views=[...d.querySelectorAll('section.view')];
const viewOf=n=>{const e=n&&(n.nodeType===1?n:n.parentElement);return e&&e.closest('section.view')};

/* ---------- storage ---------- */
let items=[],toastT=0;
const load=()=>{try{const a=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(a)?a.filter(x=>x&&x.id&&typeof x.quote==='string'):[]}catch(e){return[]}};
/* read again before each write, so two open tabs do not overwrite each other */
const change=fn=>{const next=fn(load());try{localStorage.setItem(KEY,JSON.stringify(next))}
  catch(e){toast('Could not save: this browser is blocking or out of storage.');return false}
  items=next;refresh();return true};

/* ---------- text index: whitespace-normalised text of a chapter, with a map back to the page ---------- */
const BLOCK='p,li,td,th,h1,h2,h3,h4,h5,h6,dt,dd,figcaption,summary,blockquote,pre,div,section,article';
function indexOf(view){
  const w=d.createTreeWalker(view,NodeFilter.SHOW_ELEMENT|NodeFilter.SHOW_TEXT,{acceptNode:n=>n.nodeType===3?1:n.matches(SKIP)?2:3});
  const nodes=[],at=[],off=[];let out='',space=true,last=null;
  for(let n;(n=w.nextNode());){
    const b=n.parentElement.closest(BLOCK),t=n.data,i=nodes.length;nodes.push(n);
    if(b!==last){if(!space){out+=' ';at.push(i);off.push(0);space=true}last=b}
    let s='';
    for(let k=0;k<t.length;k++){const c=t[k],ws=c===' '||c==='\n'||c==='\t'||c==='\r'||c==='\u00a0';
      if(ws){if(space)continue;s+=' ';space=true}else{s+=c;space=false}
      at.push(i);off.push(k)}
    out+=s;
  }
  return{text:out,nodes,at,off};
}
const toRange=(ix,a,b)=>{const r=d.createRange();r.setStart(ix.nodes[ix.at[a]],ix.off[a]);r.setEnd(ix.nodes[ix.at[b-1]],ix.off[b-1]+1);return r};
function fromRange(ix,r){
  let a=-1,b=-1;
  for(let c=0;c<ix.text.length;c++){
    const n=ix.nodes[ix.at[c]];
    if(a<0){if(r.comparePoint(n,ix.off[c])>=0)a=c;else continue}
    if(r.comparePoint(n,Math.min(ix.off[c]+1,n.length))>0)break;
    b=c+1;
  }
  if(a<0||b<=a)return null;
  while(a<b&&ix.text[a]===' ')a++;while(b>a&&ix.text[b-1]===' ')b--;
  if(b<=a)return null;
  /* a drag that stops inside a word takes the whole word */
  const L=/[\p{L}\p{N}]/u,t=ix.text;
  while(a>0&&L.test(t[a])&&L.test(t[a-1]))a--;while(b<t.length&&L.test(t[b-1])&&L.test(t[b]))b++;
  return[a,b];
}
const sameEnd=(x,y)=>{let n=0;while(n<x.length&&n<y.length&&x[x.length-1-n]===y[y.length-1-n])n++;return n};
const sameStart=(x,y)=>{let n=0;while(n<x.length&&n<y.length&&x[n]===y[n])n++;return n};
function find(ix,h){
  let best=null,score=-1;
  for(let i=ix.text.indexOf(h.quote);i>=0;i=ix.text.indexOf(h.quote,i+1)){
    const j=i+h.quote.length,c=sameEnd(ix.text.slice(Math.max(0,i-CTX),i),h.pre)+sameStart(ix.text.slice(j,j+CTX),h.post);
    const s=c-Math.min(1,Math.abs(i-h.pos)/1e6);
    if(s>score){score=s;best=[i,j,c]}
  }
  if(!best)return null;
  /* a short phrase such as "CAN" occurs everywhere: without matching neighbours it is a different passage */
  if(h.quote.length<60&&best[2]<Math.min(12,h.pre.length+h.post.length))return null;
  return best;
}

/* ---------- painting ---------- */
const paint={},ranges=new Map();
COLOURS.forEach(([c])=>{paint[c]=new Highlight();CSS.highlights.set('ae-'+c,paint[c])});
const alive=r=>r&&!r.collapsed&&r.startContainer.isConnected&&r.endContainer.isConnected;
function resolve(){
  const mine=items.filter(h=>h.page===PAGE),cache=new Map();
  ranges.clear();
  mine.forEach(h=>{const v=d.getElementById(h.view);if(!v)return;
    if(!cache.has(v))cache.set(v,indexOf(v));
    const ix=cache.get(v),m=find(ix,h);if(m)ranges.set(h.id,toRange(ix,m[0],m[1]))});
  COLOURS.forEach(([c])=>paint[c].clear());
  mine.forEach(h=>{const r=ranges.get(h.id);if(r)(paint[h.colour]||paint.yellow).add(r)});
}
function refresh(){resolve();badge();if(panel&&panel.classList.contains('open'))list()}
/* chapters that build their text with JavaScript (news, glossary): look again when it appears */
let moT=0;
new MutationObserver(ms=>{
  if(moT||!items.some(h=>h.page===PAGE))return;
  if(!ms.some(m=>{const e=m.target.nodeType===1?m.target:m.target.parentElement;return e&&!e.closest(SKIP)}))return;
  moT=setTimeout(()=>{moT=0;if(items.some(h=>h.page===PAGE&&!alive(ranges.get(h.id))))refresh()},600);
}).observe(main,{childList:true,subtree:true,characterData:true});

/* ---------- styles ---------- */
d.head.insertAdjacentHTML('beforeend',`<style>
::highlight(ae-yellow){background-color:#ffe27a;color:#15202b}
::highlight(ae-green){background-color:#b5e8b0;color:#15202b}
::highlight(ae-blue){background-color:#b4dcff;color:#15202b}
::highlight(ae-pink){background-color:#ffc6da;color:#15202b}
.hl-yellow{--hl:#ffe27a}.hl-green{--hl:#b5e8b0}.hl-blue{--hl:#b4dcff}.hl-pink{--hl:#ffc6da}
.hl-ui,.hl-ui *{box-sizing:border-box}
.hl-open{color:var(--ink);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hl-ui button{font:600 13.5px var(--f-body);color:var(--ink);cursor:pointer;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.hl-ui :focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.hl-ui [hidden]{display:none!important}
.hl-open{position:fixed;right:max(18px,env(safe-area-inset-right,0px));bottom:calc(72px + env(safe-area-inset-bottom,0px));z-index:900;width:44px;height:44px;display:grid;place-items:center;padding:0;border:1px solid var(--rule-2);border-radius:50%;background:var(--sheet);box-shadow:0 6px 18px -10px rgba(0,0,0,.45)}
.hl-open:hover{border-color:var(--accent)}
.hl-open svg{width:20px;height:20px}
.hl-open i{position:absolute;top:-5px;right:-5px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:var(--accent);color:var(--sheet);font:600 11.5px/20px var(--f-body);text-align:center}
.hl-bar{position:absolute;z-index:1200;display:flex;align-items:center;gap:2px;padding:4px;border:1px solid var(--rule-2);border-radius:12px;background:var(--sheet);box-shadow:0 14px 34px -14px rgba(0,0,0,.55)}
.hl-bar button{height:40px;padding:0 10px;border:0;border-radius:8px;background:none;white-space:nowrap}
.hl-bar button:hover{background:var(--paper)}
.hl-bar .hl-dot{width:36px;padding:0;display:grid;place-items:center}
.hl-dot::before{content:"";width:22px;height:22px;border-radius:50%;background:var(--hl);border:1px solid rgba(0,0,0,.35)}
.hl-dot[aria-pressed="true"]::before{box-shadow:0 0 0 2px var(--sheet),0 0 0 4px var(--accent)}
.hl-shade{position:fixed;inset:0;z-index:1900;background:rgba(8,14,20,.45)}
.hl-panel{position:fixed;z-index:1901;top:0;right:0;bottom:0;width:min(420px,100vw);display:flex;flex-direction:column;visibility:hidden;transform:translateX(100%);background:var(--sheet);color:var(--ink);border-left:1px solid var(--rule-2);font:400 15px/1.5 var(--f-body);padding:env(safe-area-inset-top,0px) env(safe-area-inset-right,0px) env(safe-area-inset-bottom,0px) 0;transition:transform .2s,visibility .2s}
.hl-panel.open{visibility:visible;transform:none}
.hl-head{display:flex;align-items:center;gap:8px;padding:14px 16px;border-bottom:1px solid var(--rule)}
.hl-head h2{flex:1;margin:0;padding:0;border:0;font:700 24px/1.1 var(--f-disp);color:var(--ink)}
.hl-head h2::before{content:none}
.hl-panel button{min-height:40px;padding:0 12px;border:1px solid var(--rule-2);border-radius:9px;background:var(--sheet)}
.hl-panel button:hover{border-color:var(--accent)}
.hl-list{flex:1;overflow:auto;overscroll-behavior:contain;padding:4px 16px 20px}
.hl-list h3{margin:20px 0 8px;padding:0;border:0;font:600 13.5px/1.4 var(--f-body);color:var(--ink-2)}
.hl-list h3::before{content:none}
.hl-item{margin:0 0 12px;border:1px solid var(--rule);border-radius:10px;overflow:hidden}
.hl-panel .hl-go{display:block;width:100%;min-height:44px;padding:10px 12px;border:0;border-radius:0;background:none;text-align:left;font:400 15px/1.5 var(--f-body)}
.hl-go span{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:5;overflow:hidden}
.hl-go mark{background:var(--hl);color:#15202b;padding:1px 2px;-webkit-box-decoration-break:clone;box-decoration-break:clone}
.hl-item p{margin:0;padding:0 12px 10px;max-width:none;white-space:pre-wrap;overflow-wrap:anywhere}
.hl-item .hl-lost{color:var(--ink-2);font-size:13.5px}
.hl-acts{display:flex;gap:4px;padding:0 6px 6px}
.hl-panel .hl-acts button{border-color:transparent;background:none;color:var(--ink-2);padding:0 8px}
.hl-foot{padding:10px 16px;border-top:1px solid var(--rule);color:var(--ink-2);font-size:13px;line-height:1.45}
.hl-empty{padding:24px 0;color:var(--ink-2)}
.hl-note{position:fixed;z-index:2000;left:50%;top:50%;transform:translate(-50%,-50%);width:min(440px,calc(100vw - 28px));margin:0;padding:16px;border:1px solid var(--rule-2);border-radius:14px;background:var(--sheet);color:var(--ink);font:400 15px/1.5 var(--f-body)}
.hl-note::backdrop{background:rgba(8,14,20,.45)}
.hl-note label{display:block;margin:0 0 8px;font-weight:600}
.hl-note textarea{display:block;width:100%;height:120px;padding:10px;border:1px solid var(--rule-2);border-radius:9px;background:var(--paper);color:var(--ink);font:400 16px/1.5 var(--f-body);resize:vertical}
.hl-note div{display:flex;justify-content:flex-end;gap:8px;margin-top:12px}
.hl-note button{min-height:42px;padding:0 16px;border:1px solid var(--rule-2);border-radius:9px;background:var(--sheet)}
.hl-note .hl-save{background:var(--accent);border-color:var(--accent);color:var(--sheet)}
.hl-toast{position:fixed;z-index:2100;left:50%;bottom:calc(20px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);width:max-content;max-width:calc(100vw - 28px);display:flex;align-items:center;gap:12px;padding:10px 16px;border-radius:12px;background:var(--ink);color:var(--sheet);font:500 14px/1.4 var(--f-body)}
.hl-toast button{color:inherit;background:none;border:0;padding:6px;text-decoration:underline}
@media (max-width:700px){.hl-toast{bottom:calc(128px + env(safe-area-inset-bottom,0px))}}
@media (prefers-reduced-motion:reduce){.hl-panel{transition:none}}
@media print{.hl-ui{display:none!important}}
</style>`);

/* ---------- small helpers ---------- */
const mk=(tag,cls,text)=>{const e=d.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;if(tag==='button')e.type='button';return e};
const add=e=>{d.body.appendChild(e);return e};
const toastEl=add(mk('div','hl-ui hl-toast'));toastEl.setAttribute('role','status');toastEl.hidden=true;
function toast(msg,label,fn){toastEl.replaceChildren(mk('span','',msg));
  if(fn){const b=mk('button','',label);b.onclick=()=>{toastEl.hidden=true;fn();if(panel.classList.contains('open'))bClose.focus()};toastEl.append(b)}
  toastEl.hidden=false;clearTimeout(toastT);toastT=setTimeout(()=>toastEl.hidden=true,fn?7000:3500)}
const clean=e=>{const c=e.cloneNode(true);c.querySelectorAll('button,svg,script,style').forEach(x=>x.remove());return c.textContent.replace(/\s+/g,' ').trim()};
const newId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);

/* ---------- the bar ---------- */
const bar=add(mk('div','hl-ui hl-bar'));bar.setAttribute('role','toolbar');bar.setAttribute('aria-label','Highlight');bar.hidden=true;
let draft=null,editing=null;
const dots=COLOURS.map(([c,n])=>{const b=mk('button','hl-dot hl-'+c);b.setAttribute('aria-label',n+' highlight');b.title=n;bar.append(b);
  b.onclick=()=>{if(editing){const id=editing;change(a=>a.map(h=>h.id===id?{...h,colour:c}:h));hide()}else make(c)};return b});
const bNote=mk('button','','Add note'),bCopy=mk('button','','Copy'),bDel=mk('button','','Delete');bar.append(bNote,bCopy,bDel);
bar.addEventListener('pointerdown',e=>e.preventDefault());   /* keep the text selected */
bar.addEventListener('mousedown',e=>e.preventDefault());
const hide=()=>{bar.hidden=true;draft=editing=null};
const coarse=matchMedia('(pointer:coarse)').matches;
function place(r){
  bar.hidden=false;const q=[...r.getClientRects()].filter(x=>x.width>0),a=q[0]||r.getBoundingClientRect(),z=q[q.length-1]||a;
  const w=bar.offsetWidth,h=bar.offsetHeight,vw=d.documentElement.clientWidth;
  /* touch: below the text, clear of the system's own menu and selection handles */
  let top=coarse&&!editing?z.bottom+30:a.top-h-10;
  if(top<60)top=z.bottom+10;
  top=Math.max(60,Math.min(top,innerHeight-h-12));
  const mid=(top>a.top?z:a),left=Math.max(8,Math.min(mid.left+mid.width/2-w/2,vw-w-8));
  /* measured from the bar's own containing block, which may be offset */
  bar.style.top=bar.style.left='0px';const o=bar.getBoundingClientRect();
  bar.style.top=top-o.top+'px';bar.style.left=left-o.left+'px';
}
function offer(){
  const s=getSelection();
  if(!s.rangeCount||s.isCollapsed){if(!editing)hide();return}
  const r=s.getRangeAt(0),v=viewOf(r.startContainer);
  if(!v||!main.contains(r.startContainer)){if(!editing)hide();return}
  const rr=r.cloneRange();if(viewOf(r.endContainer)!==v)rr.setEnd(v,v.childNodes.length);
  const ix=indexOf(v),m=fromRange(ix,rr);
  if(!m){hide();return}
  if(m[1]-m[0]>MAX){hide();toast('That is a long passage. Select a shorter one to highlight it.');return}
  editing=null;draft={v,ix,m};
  dots.forEach(b=>b.removeAttribute('aria-pressed'));bNote.textContent='Add note';bDel.hidden=true;place(rr);
}
function make(colour,note){
  if(!draft)return null;
  const{v,ix,m:[a,b]}=draft,quote=ix.text.slice(a,b),r=toRange(ix,a,b);
  let sec='';for(const x of v.querySelectorAll('h2,h3')){if(x.closest(SKIP))continue;if(r.comparePoint(x,0)<0)sec=clean(x);else break}
  const h1=v.querySelector('h1'),h={id:newId(),page:PAGE,pageName:PAGE_NAME,view:v.id,chapter:h1?clean(h1):PAGE_NAME,section:sec,quote,pre:ix.text.slice(Math.max(0,a-CTX),a),post:ix.text.slice(b,b+CTX),pos:a,order:views.indexOf(v),colour,note:note||'',at:Date.now()};
  const same=items.find(x=>x.page===PAGE&&x.view===h.view&&x.quote===quote&&x.pre===h.pre&&x.post===h.post);
  const ok=change(l=>same?l.map(x=>x.id===same.id?{...x,colour,note:note||x.note}:x):[...l,h]);
  getSelection().removeAllRanges();hide();
  if(ok&&!same&&items.length===1)toast('Saved in this browser. Find it again with the pen button.');
  return ok;
}
bNote.onclick=()=>{
  if(editing){const id=editing;hide();editNote(id);return}
  const keep=draft;askNote('',t=>{draft=keep;make('yellow',t)});hide()};
bCopy.onclick=()=>{const h=editing&&items.find(x=>x.id===editing),t=h?h.quote:draft&&draft.ix.text.slice(...draft.m);hide();
  if(!t)return;const no=()=>toast('Copying is blocked in this browser.');
  if(navigator.clipboard)navigator.clipboard.writeText(t).then(()=>toast('Copied.'),no);else no()};
bDel.onclick=()=>{const id=editing;hide();remove(id)};
function remove(id){const h=items.find(x=>x.id===id);if(!h)return;
  if(change(l=>l.filter(x=>x.id!==id)))toast('Highlight deleted.','Undo',()=>change(l=>[...l,h]))}

let selT=0,down=false;
d.addEventListener('pointerdown',e=>{down=!e.target.closest('.hl-ui');if(down&&!bar.hidden)hide()});
const up=()=>{if(!down)return;down=false;clearTimeout(selT);selT=setTimeout(offer,10)};
d.addEventListener('pointerup',up);d.addEventListener('pointercancel',()=>{down=false});
d.addEventListener('selectionchange',()=>{if(down||note.open)return;clearTimeout(selT);selT=setTimeout(()=>{if(!down&&!note.open)offer()},300)});
addEventListener('hashchange',hide);addEventListener('resize',()=>{if(editing)hide()});

/* tap an existing highlight */
main.addEventListener('click',e=>{
  if(!getSelection().isCollapsed||e.target.closest('a,button,input,select,textarea,label,summary,[role="button"],[tabindex]'))return;
  const hit=items.filter(h=>{const r=ranges.get(h.id);return r&&[...r.getClientRects()].some(q=>e.clientX>=q.left&&e.clientX<=q.right&&e.clientY>=q.top&&e.clientY<=q.bottom)}).sort((a,b)=>a.quote.length-b.quote.length)[0];
  if(!hit)return;
  clearTimeout(selT);draft=null;editing=hit.id;
  dots.forEach((b,i)=>b.setAttribute('aria-pressed',COLOURS[i][0]===hit.colour));
  bNote.textContent=hit.note?'Edit note':'Add note';bDel.hidden=false;place(ranges.get(hit.id));
});

/* ---------- note editor ---------- */
const note=add(mk('dialog','hl-ui hl-note'));
note.innerHTML='<form method="dialog"><label for="hl-text">Your note</label><textarea id="hl-text" maxlength="2000"></textarea><div><button type="button" class="hl-cancel">Cancel</button><button type="submit" class="hl-save">Save note</button></div></form>';
const area=note.querySelector('textarea');let onSave=null;
function askNote(text,fn){area.value=text;onSave=fn;note.showModal();area.focus()}
note.querySelector('.hl-cancel').onclick=()=>note.close();
note.querySelector('form').onsubmit=e=>{e.preventDefault();const f=onSave,t=area.value.trim();note.close();if(f)f(t)};
note.addEventListener('close',()=>{onSave=null});
note.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)){e.preventDefault();note.querySelector('form').requestSubmit()}});
const editNote=id=>{const h=items.find(x=>x.id===id);if(h)askNote(h.note||'',t=>change(l=>l.map(x=>x.id===id?{...x,note:t}:x)))};

/* ---------- My highlights ---------- */
const open=add(mk('button','hl-ui hl-open'));open.title='My highlights';
open.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 14.5 6.5 17l-.8 2.2L4 21h5l1.5-1.5 2-2M9 14.5l3.5 3L21 8l-4-4zM13 21h7"/></svg><i hidden></i>';
const badge=()=>{const i=open.querySelector('i'),n=items.length;i.hidden=!n;i.textContent=n>99?'99+':n;open.setAttribute('aria-label',`My highlights (${n})`)};
const shade=add(mk('div','hl-ui hl-shade'));shade.hidden=true;
const panel=add(mk('div','hl-ui hl-panel'));panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-label','My highlights');
const head=mk('div','hl-head'),bExp=mk('button','','Export'),bClose=mk('button','','Close'),body=mk('div','hl-list');
head.append(mk('h2','','My highlights'),bExp,bClose);
panel.append(head,body,mk('div','hl-foot','Saved only in this browser on this device. Clearing browser data deletes them, and Safari may do so after about a week without a visit. Export to keep a copy.'));
const groups=()=>{const g=new Map();
  [...items].sort((a,b)=>(a.page==='index.html'?0:1)-(b.page==='index.html'?0:1)||a.page.localeCompare(b.page)||a.order-b.order||a.pos-b.pos)
  .forEach(h=>{const k=h.page+'#'+h.view;if(!g.has(k))g.set(k,{name:h.chapter===h.pageName||h.page==='index.html'?h.chapter:h.pageName+': '+h.chapter,list:[]});g.get(k).list.push(h)});return[...g.values()]};
function list(){
  bExp.hidden=!items.length;const f=d.createDocumentFragment();
  if(!items.length)f.append(mk('p','hl-empty','Nothing here yet. Select any text in a chapter, then pick a colour.'));
  groups().forEach(g=>{f.append(mk('h3','',g.name));g.list.forEach(h=>{
    const it=mk('div','hl-item hl-'+h.colour),go=mk('button','hl-go'),sp=mk('span');sp.append(mk('mark','',h.quote));go.append(sp);go.onclick=()=>jump(h);it.append(go);
    if(h.note)it.append(mk('p','',h.note));
    if(h.page===PAGE&&!ranges.has(h.id))it.append(mk('p','hl-lost','Text has changed on the page since you saved this.'));
    const ac=mk('div','hl-acts'),n=mk('button','',h.note?'Edit note':'Add note'),x=mk('button','','Delete');
    n.onclick=()=>editNote(h.id);x.onclick=()=>{remove(h.id);bClose.focus()};ac.append(n,x);it.append(ac);f.append(it)})});
  const y=body.scrollTop;body.replaceChildren(f);body.scrollTop=y;
}
function show(){hide();toastEl.hidden=true;resolve();list();shade.hidden=false;panel.classList.add('open');bClose.focus()}
function close(back){if(!panel.classList.contains('open'))return;panel.classList.remove('open');shade.hidden=true;if(back)open.focus()}
open.onclick=show;bClose.onclick=()=>close(true);shade.onclick=()=>close(true);
panel.addEventListener('keydown',e=>{e.stopPropagation();
  if(e.key==='Tab'){const f=[...panel.querySelectorAll('button')].filter(b=>!b.hidden),a=f[0],z=f[f.length-1];
    if(e.shiftKey&&d.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&d.activeElement===z){e.preventDefault();a.focus()}}});
d.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel.classList.contains('open')&&!note.open){e.preventDefault();e.stopPropagation();close(true)}},true);
d.addEventListener('keydown',e=>{if(e.key==='Escape'&&!bar.hidden){hide();getSelection().removeAllRanges()}});

/* ---------- jump to a highlight ---------- */
function jump(h){
  close();
  if(h.page!==PAGE){location.href=h.page+'?hl='+encodeURIComponent(h.id)+'#'+h.view;return}
  const v=d.getElementById(h.view);
  const go=()=>{if(!alive(ranges.get(h.id)))resolve();const r=ranges.get(h.id);
    if(!r){if(v)scrollTo(0,0);toast('That text has changed. Your copy is still in My highlights.');return}
    for(let e=r.startContainer.parentElement;e&&e!==v;e=e.parentElement)if(e.tagName==='DETAILS')e.open=true;
    requestAnimationFrame(()=>{const q=r.getBoundingClientRect();scrollTo({top:scrollY+q.top-innerHeight/3,behavior:'instant'})})};
  if(v&&v.hidden){addEventListener('hashchange',()=>requestAnimationFrame(()=>requestAnimationFrame(go)),{once:true});location.hash=h.view}else go();
}

/* ---------- export: plain text, opens on any phone or computer ---------- */
bExp.onclick=()=>{
  const day=new Date().toLocaleDateString('en-GB',{day:'numeric',month:'long',year:'numeric'});
  let t="My highlights\nVaishak Rajeev's Guide to Automotive Electronics\nExported "+day+'\n';
  groups().forEach(g=>{t+='\n\n'+g.name.toUpperCase()+'\n'+'='.repeat(Math.min(60,g.name.length))+'\n';let s='';
    g.list.forEach(h=>{if(h.section&&h.section!==s){s=h.section;t+='\n'+s+'\n'}t+='\n"'+h.quote+'"\n';if(h.note)t+='Note: '+h.note+'\n'})});
  const a=mk('a'),u=URL.createObjectURL(new Blob(['\ufeff'+t.replace(/\n/g,'\r\n')],{type:'text/plain;charset=utf-8'}));
  a.href=u;a.download='automotive-electronics-highlights.txt';add(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),10000);
};

/* ---------- start ---------- */
items=load();refresh();
addEventListener('storage',e=>{if(e.key===KEY||e.key===null){items=load();refresh()}});
const q=new URLSearchParams(location.search),want=q.get('hl');
if(want){q.delete('hl');const s=q.toString();history.replaceState(history.state,'',location.pathname+(s?'?'+s:'')+location.hash);
  const h=items.find(x=>x.id===want);if(h){const f=()=>setTimeout(()=>jump(h),150);d.readyState==='complete'?f():addEventListener('load',f)}}
})();
