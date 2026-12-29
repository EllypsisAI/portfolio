// The host: the computer itself, with its face and its voice. It opens every place, then stands small in a corner. The desktop uses only the voice, because there the big computer talks.
import {makeFace} from './face.js'
const ART=new URL('art/host.webp',import.meta.url).href
const CSS=`
.bub{position:relative;box-sizing:border-box;background:#1a1613c9;-webkit-backdrop-filter:blur(16px) saturate(1.3);backdrop-filter:blur(16px) saturate(1.3);color:#fffdf6;border-radius:20px;padding:14px 18px 15px;font:500 17px/1.4 Switzer,system-ui,sans-serif;width:max-content;max-width:min(330px,calc(100vw - 32px));transition:opacity .25s,translate .4s cubic-bezier(.2,.9,.2,1);text-align:left}
.bub[hidden]{display:block;visibility:hidden;opacity:0;translate:0 8px;pointer-events:none;transition:opacity .2s,translate .2s,visibility 0s .2s}
.bub p{margin:0;text-wrap:pretty}
.bub div{display:flex;flex-wrap:wrap;gap:8px;margin-top:11px}.bub div:empty{display:none}
.bub button{font:600 15px/1.2 Switzer,system-ui,sans-serif;min-height:40px;padding:8px 15px;border-radius:99px;border:1.5px solid #fffdf680;background:none;color:#fffdf6;cursor:pointer}
.bub button:first-child{background:#fffdf6;border-color:#fffdf6;color:#191713}.bub button:hover{background:#ffe9b8;border-color:#ffe9b8;color:#191713}
.bub button:focus-visible,.host>button:focus-visible{outline:3px solid #fffdf6;box-shadow:0 0 0 6px #7c3f63}
.typed s{text-decoration:none;white-space:nowrap}.typed i{font-style:normal;opacity:0;transition:opacity .16s}.typed i.on{opacity:1}
.host{position:absolute;z-index:8;display:flex;align-items:flex-end;gap:14px;pointer-events:none}.host.wait{visibility:hidden!important}
.host>button{position:relative;flex:none;width:74px;height:79px;padding:0;border:0;border-radius:6px;background:url(${ART}) center/100% 100%;cursor:pointer;pointer-events:auto;filter:drop-shadow(0 8px 10px #0006);transition:scale .2s}
.host>button:hover{scale:1.06}.host canvas,.veil .mac canvas{position:absolute;left:13%;top:12%;width:74%;height:52%}
.host .bub{pointer-events:auto}
.host[data-place$=right]{flex-direction:row-reverse}.host[data-place^=top]{align-items:flex-start}
@media(max-width:600px){.host{gap:10px}.host>button{width:54px;height:58px}.host .bub{max-width:calc(100vw - 96px);font-size:16px;padding:11px 15px}}
@media(max-height:480px){.host>button{width:50px;height:54px}.host .bub{font-size:16px;padding:9px 14px}}
.veil{position:absolute;z-index:9;inset:0;display:grid;place-items:center;overflow:hidden;pointer-events:auto;cursor:default;color:#191713;visibility:visible;background:#fbf7efb8;-webkit-backdrop-filter:blur(38px) saturate(1.35);backdrop-filter:blur(38px) saturate(1.35);transition:background 1.1s ease,backdrop-filter 1.1s ease,-webkit-backdrop-filter 1.1s ease}
.veil.lift{background:#fbf7ef00;-webkit-backdrop-filter:blur(0) saturate(1);backdrop-filter:blur(0) saturate(1);pointer-events:none}
.veil .voice{display:flex;flex-direction:column;align-items:center;gap:clamp(14px,4vh,40px);padding:16px 22px;text-align:center;max-width:min(860px,100%)}
.veil .mac{position:relative;flex:none;width:clamp(76px,min(20vh,30vw),168px);aspect-ratio:220/236;background:url(${ART}) center/100% 100%;filter:drop-shadow(0 18px 20px #3a2a1240);opacity:0;scale:.9;transition:opacity .5s,scale .7s cubic-bezier(.2,1.3,.4,1)}.veil.on .mac{opacity:1;scale:1}
.veil p{margin:0;font:600 clamp(23px,min(3.3vw,5.4vh),42px)/1.24 Switzer,system-ui,sans-serif;letter-spacing:-.015em;text-wrap:balance;transition:color .6s}
.veil p+p{margin-top:.42em}.veil p.said{color:#191713a8}
.veil .typed i{display:inline-block;filter:blur(7px);translate:0 .18em;transition:opacity .22s,filter .38s,translate .38s cubic-bezier(.2,.9,.2,1)}.veil .typed i.on{filter:none;translate:0}
.veil i.now{position:relative}.veil i.now::after{content:'';position:absolute;left:calc(100% + .09em);bottom:.2em;width:.4em;height:.86em;border-radius:.09em;background:#e2552f;animation:caret 1s steps(1) infinite}
@keyframes caret{50%{opacity:0}}
.veil .acts{display:flex;flex-wrap:wrap;justify-content:center;gap:10px;min-height:54px}
.veil button{font:600 18px/1.2 Switzer,system-ui,sans-serif;min-height:52px;padding:14px 30px;border-radius:99px;border:0;background:#191713;color:#fffdf6;cursor:pointer;opacity:0;visibility:hidden;translate:0 8px;transition:opacity .4s,translate .5s cubic-bezier(.2,.9,.2,1),background .2s}
.veil.done .acts button{opacity:1;visibility:visible;translate:0}.veil button:hover{background:#c8401f}.veil .acts button+button{background:none;color:#191713;box-shadow:inset 0 0 0 1.5px #19171370}.veil .acts button+button:hover{background:#19171314}
.veil .past{position:absolute;right:16px;bottom:14px;min-height:44px;padding:10px 18px;font-size:16px;background:none;color:#191713}.veil.on:not(.done) .past{opacity:.75;visibility:visible;translate:0}.veil .past:hover{background:#19171314;opacity:1}
.veil button:focus-visible{outline:3px solid #191713;outline-offset:3px}
.veil.lift :is(p,button){opacity:0!important;transition:opacity .2s}.veil.lift .mac{scale:1}
@media(max-height:480px){.veil .voice{gap:10px}.veil .mac{width:66px}.veil p{font-size:21px}.veil button{min-height:46px;padding:11px 24px;font-size:16px}.veil .acts{min-height:46px}}
@media(prefers-reduced-motion:reduce){.bub,.veil,.veil *{transition:none!important;animation:none!important}}
.srhost{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`
let styled=false
const style=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
/** Types text into an element, one letter at a time, with a breath after a comma and a longer one after a sentence. Everything has its place from the start, so nothing jumps. Returns a function that finishes at once. */
function type(el,text,still,done){
 el.classList.add('typed');el.innerHTML='';const all=[];let t=0,i=0,last=null
 text.split(' ').forEach((w,k)=>{if(k)el.append(' ');const s=document.createElement('s');for(const ch of w){const x=document.createElement('i');x.textContent=ch;s.append(x);all.push(x)}el.append(s)})
 const end=()=>{clearTimeout(t);if(i<0)return;all.forEach(x=>x.classList.add('on'));last?.classList.remove('now');i=-1;done?.()}
 const step=()=>{if(i<0)return;const x=all[i];if(!x)return end();last?.classList.remove('now');x.classList.add('on','now');last=x;i++
  const ch=x.textContent;t=setTimeout(step,/[.!?]/.test(ch)?340:/[,:]/.test(ch)?190:20+Math.random()*26)}
 if(still)end();else step();return end}
/** What the computer says while you are busy: a caption without a box around the words. say(text,{buttons:[{label,do}],keep}) : without keep or buttons it goes away when there was time to read it. */
export function makeBubble(parent,still){
 style();const el=document.createElement('div'),live=document.createElement('div');el.className='bub';el.hidden=true;el.innerHTML='<p aria-hidden="true"></p><div></div>';live.className='srhost';live.setAttribute('aria-live','polite');parent.append(el,live)
 const p=el.firstChild,row=el.lastChild;let t1,end=null
 const B={el,last:null,on:()=>{},
  say(text,o={}){B.stop();B.last=[text,o];live.textContent=text
   row.replaceChildren(...(o.buttons||[]).map(b=>{const x=document.createElement('button');x.type='button';x.textContent=b.label;x.onclick=()=>b.do?.();return x}))
   el.hidden=false;if(!still)B.on(true);end=type(p,text,still,()=>B.on(false))
   if(!o.keep&&!o.buttons?.length)t1=setTimeout(()=>B.quiet(),2900+text.length*72)},
  stop(){clearTimeout(t1);const e=end;end=null;e?.()},
  quiet(){B.stop();el.hidden=true;B.on(false)},
  remove(){B.quiet();el.remove();live.remove()}}
 return B}
/** The opening of a place. The place is there but blurred; only the computer is sharp. It says in a few short lines what this is, then one button lifts the blur. to() = where the computer goes: its screen as {x,y,w}. */
export function opening(parent,{lines,buttons,still,to,landed=Promise.resolve(),tick}){
 style();const el=document.createElement('section');el.className='veil';el.setAttribute('aria-label','The computer says')
 el.innerHTML='<div class="voice"><div class="mac" aria-hidden="true"><canvas></canvas></div><div class="lines"></div><div class="acts"></div></div><button type="button" class="past">Skip</button>'
 const $=s=>el.querySelector(s),mac=$('.mac'),face=makeFace($('canvas'),still),box=$('.lines'),acts=$('.acts');let finish=null,all=false,gone=false,resolve
 box.innerHTML=lines.map(l=>`<p><span class="srhost">${l}</span><span aria-hidden="true"></span></p>`).join('')
 const ps=[...box.children];ps.forEach((p,i)=>type(p.lastChild,lines[i],true));ps.forEach(p=>p.querySelectorAll('i').forEach(x=>x.classList.remove('on')))
 acts.replaceChildren(...buttons.map(b=>{const x=document.createElement('button');x.type='button';x.textContent=b.label;x.onclick=e=>{e.stopPropagation();O.lift(b.do)};return x}))
 const done=()=>{all=true;el.classList.add('done');face.set('happy',1600);face.look(0,.3);acts.firstChild?.focus({preventScroll:true})}
 const say=i=>{if(gone)return;if(i>=ps.length)return done();ps.forEach((p,k)=>p.classList.toggle('said',k<i));face.set('talk')
  finish=type(ps[i].lastChild,lines[i],still||all,()=>{face.set('idle');if(all||still)say(i+1);else setTimeout(()=>say(i+1),420)})}
 const rush=()=>{if(gone||el.classList.contains('done'))return;all=true;finish?.()}
 el.onclick=rush;$('.past').onclick=e=>{e.stopPropagation();rush()}
 const O={el,ended:new Promise(r=>resolve=r),rush,
  async lift(then){if(gone)return;gone=true;face.set('wow',500);then?.();el.classList.add('lift');const t=!still&&to?.()
   if(t){const r=mac.getBoundingClientRect(),w=t.w/.74,k=w/r.width;await mac.animate([{transform:'none'},{transform:`translate(${t.x-.13*w-r.left}px,${t.y-.12*w*236/220-r.top}px) scale(${k})`}],{duration:950,easing:'cubic-bezier(.6,0,.2,1)',fill:'forwards'}).finished.catch(()=>{})}
   O.remove();resolve()},
  bare(){gone=true;face.stop();$('.voice').remove();$('.past').remove()},
  remove(){gone=true;face.stop();el.remove()}}
 mac.style.transformOrigin='0 0';parent.append(el)
 landed.then(()=>{if(gone)return;el.classList.add('on');face.look(0,1);setTimeout(()=>say(0),still?0:520)})
 return O}
/** The small host inside a world. */
export function makeHost(parent,{still=false,place='bottom-left'}={}){
 style();const el=document.createElement('div');el.className='host';const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','Ask the computer what to do here');btn.innerHTML='<canvas></canvas>';el.append(btn);parent.append(el)
 const face=makeFace(btn.firstChild,still),B=makeBubble(el,still);let help=null,open=null,land;const landed=new Promise(r=>land=r);B.on=t=>face.set(t?'talk':'idle')
 const look=e=>{const r=btn.getBoundingClientRect();face.look(Math.max(-1,Math.min(1,(e.clientX-r.left-37)/420)),Math.max(-1,Math.min(1,(e.clientY-r.top-30)/320)))};addEventListener('pointermove',look,{passive:true})
 const H={el,say:B.say,quiet:B.quiet,mood:(m,ms=1200)=>face.set(m,ms),
  /** what the host says when someone clicks it: a text, [text, options], or a function that calls say */
  help(h){help=h},land,
  /** the opening of this world; resolves when the blur is gone and the computer stands in its corner */
  open(lines,buttons){el.classList.add('wait');parent.parentNode.querySelector('#world').inert=true;open=opening(parent,{lines,buttons:buttons.map(b=>({...b,do(){parent.parentNode.querySelector('#world').inert=false;b.do?.()}})),still,landed,to:()=>{const r=btn.getBoundingClientRect();return{x:r.left+r.width*.13,y:r.top+r.height*.12,w:r.width*.74}}});return open.ended.then(()=>{el.classList.remove('wait');open=null})},
  place(where,dx=16,dy=16){el.dataset.place=where;const [v,h]=where.split('-');Object.assign(el.style,{top:'',bottom:'',left:'',right:'',[v]:dy+'px',[h]:dx+'px'})},
  remove(){removeEventListener('pointermove',look);face.stop();B.remove();el.remove();open?.bare();parent.parentNode.querySelector('#world').inert=false}}
 btn.onclick=()=>{if(!B.el.hidden)return B.quiet();const h=help||B.last;typeof h==='function'?h():Array.isArray(h)?B.say(...h):h&&B.say(h)}
 H.place(place);return H}
