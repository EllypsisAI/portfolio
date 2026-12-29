// The host: the computer itself, small, with its face and a speech bubble. The desktop uses only the bubble, because there the big computer talks.
import {makeFace} from './face.js'
const CSS=`
.bub{position:relative;box-sizing:border-box;background:#fffdf6;color:#191713;border-radius:16px;padding:13px 16px 14px;font:500 17px/1.38 Switzer,system-ui,sans-serif;width:max-content;max-width:min(330px,calc(100vw - 32px));box-shadow:0 0 0 1.5px #191713,0 14px 30px -14px #000a;transition:opacity .2s,translate .3s cubic-bezier(.2,.9,.2,1);text-align:left}
.bub[hidden]{display:block;visibility:hidden;opacity:0;translate:0 8px;pointer-events:none;transition:opacity .2s,translate .2s,visibility 0s .2s}
.bub::after{content:'';position:absolute;width:15px;height:15px;background:#fffdf6;border:solid #191713;border-width:0 0 1.5px 1.5px;rotate:45deg;left:-9px;top:var(--tail,26px)}
.bub.right::after{left:auto;right:-9px;rotate:225deg}.bub.up::after{left:calc(50% - 8px);top:-9px;rotate:135deg}.bub.down::after{left:calc(50% - 8px);top:auto;bottom:-9px;rotate:-45deg}
.bub p{margin:0;text-wrap:pretty}.bub p s{text-decoration:none;opacity:0}
.bub div{display:flex;flex-wrap:wrap;gap:8px;margin-top:11px}.bub div:empty{display:none}
.bub button{font:600 15px/1.2 Switzer,system-ui,sans-serif;min-height:40px;padding:8px 14px;border-radius:99px;border:1.5px solid #191713;background:none;color:#191713;cursor:pointer}
.bub button:first-child{background:#191713;color:#fffdf6}.bub button:hover{background:#7c3f63;border-color:#7c3f63;color:#fffdf6}
.bub button:focus-visible,.host>button:focus-visible{outline:3px solid #fffdf6;box-shadow:0 0 0 6px #7c3f63}
.host{position:absolute;z-index:8;display:flex;align-items:flex-end;gap:16px;pointer-events:none}
.host>button{position:relative;flex:none;width:74px;height:79px;padding:0;border:0;border-radius:6px;background:url(${new URL('art/host.webp',import.meta.url).href}) center/100% 100%;cursor:pointer;pointer-events:auto;filter:drop-shadow(0 8px 10px #0008);transition:scale .2s}
.host>button:hover{scale:1.06}.host canvas{position:absolute;left:13%;top:12%;width:74%;height:52%}
.host .bub{pointer-events:auto;--tail:auto}.host .bub::after{bottom:26px}
.host[data-place$=right]{flex-direction:row-reverse}.host[data-place^=top]{align-items:flex-start}.host[data-place^=top] .bub::after{top:26px;bottom:auto}
.host[data-place$=right] .bub::after{left:auto;right:-9px;rotate:225deg}
@media(max-width:600px){.host{gap:13px}.host>button{width:54px;height:58px}.host .bub{max-width:calc(100vw - 98px);font-size:16px;padding:10px 13px}.host .bub::after{bottom:18px}.host[data-place^=top] .bub::after{top:18px}}
@media(max-height:480px){.host>button{width:50px;height:54px}.host .bub{font-size:16px;padding:9px 13px}}
@media(prefers-reduced-motion:reduce){.bub{transition:none}}
.srhost{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}`
let styled=false
const style=()=>{if(styled)return;styled=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
/** A speech bubble. say(text,{buttons:[{label,do}],keep}) : without keep or buttons it goes away when there was time to read it. */
export function makeBubble(parent,still){
 style();const el=document.createElement('div'),live=document.createElement('div');el.className='bub';el.hidden=true;el.innerHTML='<p aria-hidden="true"></p><div></div>';live.className='srhost';live.setAttribute('aria-live','polite');parent.append(el,live)
 const p=el.firstChild,row=el.lastChild;let t1,t2;const words=[]
 const B={el,last:null,on:()=>{},
  say(text,o={}){clearTimeout(t1);clearInterval(t2);B.last=[text,o];live.textContent=text;p.innerHTML='';words.length=0
   for(const w of text.split(/(\s+)/)){const s=document.createElement('s');s.textContent=w;p.append(s);words.push(s)}
   row.replaceChildren(...(o.buttons||[]).map(b=>{const x=document.createElement('button');x.type='button';x.textContent=b.label;x.onclick=()=>b.do?.();return x}))
   el.hidden=false;let i=0;const show=()=>{for(let k=0;k<2;k++)if(words[i])words[i++].style.opacity=1;if(i>=words.length){clearInterval(t2);B.on(false)}}
   if(still)words.forEach(w=>w.style.opacity=1);else{B.on(true);t2=setInterval(show,55)}
   if(!o.keep&&!o.buttons?.length)t1=setTimeout(()=>B.quiet(),2600+text.length*62)},
  quiet(){clearTimeout(t1);clearInterval(t2);el.hidden=true;B.on(false)},
  remove(){B.quiet();el.remove();live.remove()}}
 return B}
/** The small host inside a world. */
export function makeHost(parent,{still=false,place='bottom-left'}={}){
 style();const el=document.createElement('div');el.className='host';const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label','Ask the computer what to do here');btn.innerHTML='<canvas></canvas>';el.append(btn);parent.append(el)
 const face=makeFace(btn.firstChild,still),B=makeBubble(el,still);let help=null;B.on=t=>face.set(t?'talk':'idle')
 const look=e=>{const r=btn.getBoundingClientRect();face.look(Math.max(-1,Math.min(1,(e.clientX-r.left-37)/420)),Math.max(-1,Math.min(1,(e.clientY-r.top-30)/320)))};addEventListener('pointermove',look,{passive:true})
 const H={el,say:B.say,quiet:B.quiet,mood:(m,ms=1200)=>face.set(m,ms),
  /** what the host says when someone clicks it: a text, [text, options], or a function that calls say */
  help(h){help=h},
  place(where,dx=16,dy=16){el.dataset.place=where;const [v,h]=where.split('-');Object.assign(el.style,{top:'',bottom:'',left:'',right:'',[v]:dy+'px',[h]:dx+'px'})},
  remove(){removeEventListener('pointermove',look);face.stop();B.remove();el.remove()}}
 btn.onclick=()=>{if(!B.el.hidden)return B.quiet();const h=help||B.last;typeof h==='function'?h():Array.isArray(h)?B.say(...h):h&&B.say(h)}
 H.place(place);return H}
