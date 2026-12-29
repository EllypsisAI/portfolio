// The desktop: take a thing, feed it to the computer, dive through its screen. Everything on it is listed in disks.js.
import {things as all} from './disks.js'
import {makeField} from './field.js'
import {makeFace} from './face.js'
import {makeBubble,makeHost,opening} from './host.js'
import {words,about} from './words.js'
const things=all.filter(d=>!d.off)
const $=s=>document.querySelector(s),body=document.body,desk=$('#desk'),screen=$('#screen'),world=$('#world'),sheet=$('#sheet')
const still=matchMedia('(prefers-reduced-motion: reduce)').matches
const mix=(a,b,t)=>a+(b-a)*t,clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),smooth=(a,b,v)=>{v=clamp((v-a)/(b-a));return v*v*(3-2*v)},ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2
const wait=ms=>new Promise(r=>setTimeout(r,still?0:ms))
const run=(ms,f)=>new Promise(done=>{if(still){f(1);return done()}const t0=performance.now();(function step(){const t=clamp((performance.now()-t0)/ms);f(t);t<1?requestAnimationFrame(step):done()})()})
const esc=s=>s.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c])
let host=null,at='desk',busy=false,off=false,current=null,close=null
const set=to=>{at=to;body.dataset.at=to;for(const e of [desk,$('#spots'),bubble.el])e.inert=to!=='desk'}

/* ---- sound, off until you ask for it ---- */
let ac=null,loud=false
const audio=()=>loud&&ac?.state==='running'?ac:null
function noise(len,freq,vol,q=1){const a=audio();if(!a)return;const n=a.createBufferSource(),b=a.createBuffer(1,a.sampleRate*len,a.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length)**3;n.buffer=b;const f=a.createBiquadFilter();f.type='bandpass';f.frequency.value=freq;f.Q.value=q;const g=a.createGain();g.gain.value=vol;n.connect(f).connect(g).connect(a.destination);n.start()}
$('#sound').onclick=e=>{loud=!loud;if(loud){ac??=new AudioContext;ac.resume().then(()=>noise(.04,2600,.5))}else ac?.suspend();e.currentTarget.setAttribute('aria-pressed',loud);e.currentTarget.textContent=loud?'Sound on':'Sound off'}

/* ---- the things ---- */
const img=n=>`<img src="art/things/${n}.webp" width="440" height="440" alt="" draggable="false">`
const picture=d=>img(d.id),food=picture
desk.innerHTML=things.map((d,i)=>`<button class="thing" data-id="${d.id}" style="--r:${[-3,2,-1,3,-2,2,0,0][i%8]}deg" aria-label="${esc(d.title+'. '+d.line)}"><span class="pic" style="display:block">${picture(d)}</span><span class=\"tag\"><span>${esc(d.title)}</span></span></button>`).join('')
const button=d=>desk.querySelector(`[data-id="${d.id}"]`),find=id=>things.find(d=>d.id===id)

/* ---- where everything lies ---- */
const field=await makeField($('#field'),still),face=makeFace($('#face'),still),home=new Map,bubble=makeBubble(desk.parentNode===body?body:body,still)
desk.before(bubble.el)
// a long line never covers the sentence under the name, or the paper
new ResizeObserver(()=>{const e=bubble.el;e.style.marginTop=e.style.marginBottom='0px';const r=e.getBoundingClientRect();if(!r.height)return;if(e.classList.contains('down')){const d=$('#hello').getBoundingClientRect().bottom+6-r.top;if(d>0)e.style.marginBottom=-d+'px'}}).observe(bubble.el)
bubble.el.style.position='fixed';bubble.el.style.zIndex=5;bubble.on=talk=>{if(!busy&&!off)face.set(talk?'talk':face.rest)}
let size
function layout(){
 const W=innerWidth,H=innerHeight,tall=W/H<.8,low=H<=560&&!tall,label=low?40:46,style=body.style
 if(tall){ // phones: the things stand in rows under the computer
  const cols=Math.min(4,things.length),rows=Math.ceil(things.length/cols),gap=10;size=Math.min((W-gap*5)/cols-26,H*.075,84);const cw=(W-gap*2)/cols,rh=size+label+16,top=H-rows*rh-6,name=$('#hello').getBoundingClientRect(),talk=Math.min(180,H*.21)
  things.forEach((d,i)=>home.set(d.id,[gap+cw*(i%cols)+(cw-size)/2,top+(i/cols|0)*rh]));style.setProperty('--cell',cw+3+'px')
  field.layout({top:name.bottom+talk,bottom:top-8});const m=field.mac;Object.assign(bubble.el.style,{left:'50%',right:'',top:'',bottom:H-m.y+14+'px',translate:'-50%',maxWidth:Math.min(360,W-28)+'px'});bubble.el.className='bub down'
 }else{ // disks in a column on the left like files, about me at the top right
  field.layout();size=Math.max(low?46:58,Math.min(W*.052,88,H*.085));const disks=things.filter(d=>!d.kind),cell=Math.max(size+48,low?96:122),rh=size+label+(low?4:12),head=low?12:22,fit=Math.max(1,Math.floor((H-head-10)/rh)),rows=Math.ceil(disks.length/Math.ceil(disks.length/fit)),x0=low?6:14
  const step=Math.min(rh*1.1,(H-head-10)/rows);disks.forEach((d,i)=>home.set(d.id,[x0+(i/rows|0)*cell+(cell-size)/2,head+(i%rows)*step]))
  for(const d of things)if(d.kind)home.set(d.id,[W-x0-(cell+size)/2,low?48:66]);style.setProperty('--cell',cell-4+'px')
  const m=field.mac,left=m.x+m.w+(low?16:30),room=W-left-cell-10;Object.assign(bubble.el.style,{left:left+'px',right:'',bottom:'',top:field.glass.y+(low?-6:4)+'px',translate:'',maxWidth:Math.max(low?170:190,Math.min(340,room))+'px'});bubble.el.className='bub'
 }
 style.setProperty('--s',size+'px');for(const d of things)lay(d);zoom(at==='world'?1:0)
}
const lay=(d,x,y)=>{const h=home.get(d.id);button(d).style.transform=`translate(${x??h[0]}px,${y??h[1]}px)`}

/* ---- the camera: 0 = the desktop, 1 = inside the screen ---- */
function zoom(z){
 const W=innerWidth,H=innerHeight,g=field.glass,K=Math.max(W/g.w,H/g.h)*1.03,k=Math.pow(K,z),u=(k-1)/(K-1),x=(W/2-(g.x+g.w/2)*K)*u,y=(H/2-(g.y+g.h/2)*K)*u
 if(z<1)field.camera(k,x,y)
 const m=smooth(.55,1,z),G=[g.x*k+x,g.y*k+y,g.w*k,g.h*k],R=[mix(G[0],0,m),mix(G[1],0,m),mix(G[2],W,m),mix(G[3],H,m)],c=Math.max(R[2]/W,R[3]/H)
 Object.assign(screen.style,{left:R[0]+'px',top:R[1]+'px',width:R[2]+'px',height:R[3]+'px',borderRadius:z<1?`${g.w*.075*k*(1-m)}px / ${g.w*.09*k*(1-m)}px`:'0'})
 Object.assign(world.style,{width:W+'px',height:H+'px',transform:z<1?`translate(${(R[2]-W*c)/2}px,${(R[3]-H*c)/2}px) scale(${c})`:'none'})
}

/* ---- feeding ---- */
const mouth=()=>{const s=field.glass.w/271,d=$('#spotDrive').getBoundingClientRect();return{x:d.left+d.width*.36,y:d.top+d.height*.42,w:d.width*.7,s}}
async function fly(d,from,to,ms,lift,f=ease){const el=document.createElement('div');el.id='fly';el.innerHTML=food(d);el.style.width=size+'px';body.append(el)
 await run(ms,t=>{const e=f(t),k=mix(from.k,to.k,e);el.style.transform=`translate(${mix(from.x,to.x,e)-size/2}px,${mix(from.y,to.y,e)-Math.sin(t*Math.PI)*lift-size*.5}px) scale(${k}) perspective(700px) rotateX(${mix(from.a,to.a,smooth(from.a?0:.4,from.a?.6:1,t))}deg)`;if(to.a&&t>.96)el.style.opacity=0});el.remove()}
async function feed(d,from){
 if(busy||at!=='desk')return;if(d.kind==='paper'){stop();lay(d);note('about');return read()}
 busy=true;if(off)power();const b=button(d),r=b.querySelector('.pic').getBoundingClientRect(),a=from||{x:r.left+r.width/2,y:r.top+r.height/2}
 b.classList.add('gone');stopTour();bubble.quiet();face.set('near')
 const got=import(new URL(`worlds/${d.world}/world.js`,import.meta.url).href).catch(e=>(console.error(e),null)),m=mouth()
 await fly(d,{...a,k:1,a:0},{x:m.x,y:m.y,k:m.w/size,a:84},720,46)
 lay(d);noise(.06,240,1,2);face.set('chew');const mod=await got;await wait(420);noise(.04,1400,.4)
 if(!mod){face.set('meh',2200);b.classList.remove('gone');busy=false;say(d===failed?words.brokenTwice:words.broken);failed=d;return}
 current=d;zoom(0);await enter(d,mod);set('moving');screen.classList.add('showing');await wait(420);noise(.9,320,.3)
 await run(1500,t=>zoom(ease(t)));land()
}
// a heavy world stutters while it warms up: keep chewing until five frames in a row are quick, at most a second or so
const steady=()=>new Promise(r=>{const t0=performance.now();let last=t0,n=0;requestAnimationFrame(function f(t){n=t-last<24?n+1:0;last=t;n>=5||t-t0>1300?r():requestAnimationFrame(f)})})
async function enter(d,mod){ // the world is built at full size first, then shrunk into the screen
 world.replaceChildren();world.style.transform='none';const room=document.createElement('div');room.style.cssText='position:absolute;inset:0';world.append(room);const root=room.attachShadow({mode:'open'})
 const guide=makeHost($('#guide'),{still}),speak=guide.say;let first=null;guide.say=(...a)=>{first=a};host={el:guide,leave(){guide.remove()},go(){guide.say=speak;guide.land();if(first)setTimeout(()=>host?.el===guide&&speak(...first),still?0:350)}}
 const ctx={host:guide,base:new URL(`worlds/${d.world}/`,import.meta.url).href,still,audio,eject,start:d.start||'',first:!heard.has(d.id)}
 const open=guide.open;guide.open=(...a)=>{const o=open(...a);o.then(()=>heard.add(d.id));return o}
 try{close=await mod.default(root,ctx);await steady()}
 catch(e){console.error(e);close=null;root.innerHTML='<p style="color:#fff;font:600 18px Switzer,sans-serif;position:absolute;inset:0;display:grid;place-items:center;margin:0">I can’t read this one. Press Eject.</p>'}
 if(at!=='world')zoom(0)
}
function land(){zoom(1);field.hold=true;face.stop();set('world');screen.removeAttribute('aria-hidden');busy=false;host?.go();$('#eject').focus({preventScroll:true});note(current.id);document.title=current.title+' · Sewar Sidou'}
async function eject(){
 if(busy||at!=='world')return;busy=true;set('moving');screen.setAttribute('aria-hidden','true');host?.leave();host=null;const d=current,b=button(d);field.hold=false;face.set('chew');face.go();note('')
 await run(1200,t=>zoom(1-ease(t)));screen.classList.remove('showing');await wait(260)
 try{close?.()}catch(e){console.error(e)}close=null;world.replaceChildren();$('#guide').replaceChildren();current=null;zoom(0);face.set('wow');noise(.05,300,.9,2);set('desk')
 const m=mouth(),h=home.get(d.id);await fly(d,{x:m.x,y:m.y,k:m.w/size,a:80},{x:h[0]+size/2,y:h[1]+size*.5,k:1,a:0},640,60)
 b.classList.remove('gone');face.set('happy',1500);busy=false;document.title='Sewar Sidou · work with AI';b.focus({preventScroll:true});if(!d.world||heard.has(d.id)){seen.add(d.id);afterwards(d)}
}

/* ---- picking things up: click feeds, dragging moves, and near the computer it eats ---- */
let held=null,moved=false
const near=(x,y)=>{const m=field.mac;return x>m.x-20&&x<m.x+m.w+20&&y>m.y-10&&y<m.y+m.h+30}
desk.addEventListener('pointerdown',e=>{const b=e.target.closest('.thing');if(!b||e.button||busy)return;const r=b.getBoundingClientRect();moved=false;held={b,d:find(b.dataset.id),x:e.clientX,y:e.clientY,l:r.left,t:r.top,id:e.pointerId}})
addEventListener('pointermove',e=>{
 const g=field.glass;if(!gaze)face.look(clamp((e.clientX-g.x-g.w/2)/(innerWidth*.35),-1,1),clamp((e.clientY-g.y-g.h/2)/(innerHeight*.4),-1,1))
 if(!held||e.pointerId!==held.id)return
 if(!moved){if(Math.hypot(e.clientX-held.x,e.clientY-held.y)<7)return;moved=true;held.b.classList.add('held');body.classList.add('drag');stopTour();bubble.quiet()}
 lay(held.d,held.l+e.clientX-held.x,held.t+e.clientY-held.y);const n=near(e.clientX,e.clientY);if(n!==held.n){held.n=n;face.set(n?'near':face.rest);say(n?words.near:words.left)}})
function drop(e){
 if(!held||e.pointerId!==held.id)return;const h=held;held=null;h.b.classList.remove('held');body.classList.remove('drag');if(!moved)return
 if(h.n)feed(h.d,{x:e.clientX,y:e.clientY});else{home.set(h.d.id,[clamp(h.l+e.clientX-h.x,0,innerWidth-size),clamp(h.t+e.clientY-h.y,0,innerHeight-size)]);lay(h.d)}}
addEventListener('pointerup',drop);addEventListener('pointercancel',e=>{if(held){const h=held;held=null;h.b.classList.remove('held');body.classList.remove('drag');lay(h.d)}})
desk.addEventListener('click',e=>{const b=e.target.closest('.thing');if(b&&!moved)feed(find(b.dataset.id));moved=false})
desk.addEventListener('dragstart',e=>e.preventDefault())

/* ---- the computer and the table ---- */
const say=(text,o)=>{if(at==='desk')bubble.say(text,o)}
/* the tour: the computer looks at one thing at a time and says why it is here */
let touring=-1,gaze=null;const seen=new Set,heard=new Set
function stopTour(){touring=-1;gaze=null;body.classList.remove('tour');desk.querySelector('.lit')?.classList.remove('lit')}
const look=el=>{const r=el.getBoundingClientRect(),g=field.glass;gaze=[clamp((r.left+r.width/2-g.x-g.w/2)/(innerWidth*.3),-1,1),clamp((r.top-g.y)/(innerHeight*.35),-1,1)];face.look(...gaze)}
const stop=()=>{stopTour();bubble.quiet()},ask=(text,yes,no)=>say(text,{buttons:[yes,no||{label:words.notnow,do:stop}]}),focusBubble=()=>bubble.el.querySelector('button')?.focus({preventScroll:true})
function tour(i=0){
 stopTour();const stops=words.tour.filter(([id])=>find(id));touring=i
 if(i>=stops.length)ask(words.feed[0],{label:words.feed[1],do:()=>feed(find(words.first))},{label:words.feed[2],do:stop})
 else{const [id,text]=stops[i],b=button(find(id));body.classList.add('tour');look(b);b.classList.add('lit');ask(text,{label:words.next,do:()=>tour(i+1)},{label:words.open,do:()=>feed(find(id))})}
 focusBubble()}
const greet=()=>ask(words.greet[0],{label:words.greet[1],do:()=>tour()},{label:words.greet[2],do:()=>say(words.snoop)})
function afterwards(d){const left=things.filter(x=>!seen.has(x.id)),own=words.after[d.id],[text,to,label]=own&&left.some(x=>x.id===own[1])?own:left.length?[words.another[0],left[0].id,words.another[1]]:[words.end[0]]
 face.set('happy',1200);setTimeout(()=>{if(at!=='desk'||busy||sheet.open)return
  if(to)ask(text,{label,do:()=>feed(find(to))});else ask(text,{label:words.end[1],do:()=>{location.href='mailto:'+words.mail}},{label:words.end[2],do:stop})},still?0:700)}
let veil=null,failed=null,poke=0,quietSince=performance.now(),idle=0
function power(){off=!off;face.rest=off?'off':field.night?'sleep':'idle';face.set(face.rest);noise(.05,1800,.6);off?say(words.off):bubble.quiet()}
function type(x,y){field.key(x,y);const n=field.plant();noise(.035,1500+Math.random()*900,.7,2);face.set(n%10===0?'happy':'idle',900);if(n===1||n%10===0)say(n===1?words.flower:words.flowers.replace('*',n))}
$('#spotScreen').onclick=$('#spotDrive').onclick=()=>{if(off)return power();if(!bubble.el.hidden)return bubble.quiet();if(!poke++)return greet();say(words.poke[(poke-2)%words.poke.length])}
$('#spotLight').onclick=power
$('#spotKeys').onclick=e=>e.detail?type(e.clientX,e.clientY):type()
$('#spotMouse').onclick=()=>{const n=!field.night;field.dark(n);body.classList.toggle('night',n);noise(.03,2200,.6,2);if(!off){face.rest=n?'sleep':'idle';face.set(face.rest)}say(n?words.night:words.morning)}
$('#eject').onclick=eject
for(const t of['pointermove','keydown','pointerdown'])addEventListener(t,()=>quietSince=performance.now(),{passive:true})
setInterval(()=>{if(at==='desk'&&!busy&&!off&&!field.night&&!sheet.open&&bubble.el.hidden&&performance.now()-quietSince>24000){quietSince=performance.now();say(words.idle[idle++%words.idle.length])}},2000)
addEventListener('keydown',e=>{
 if(sheet.open||e.metaKey||e.ctrlKey||e.altKey||e.defaultPrevented)return
 if(e.key==='Escape'){if(veil)return veil.lift(reveal);if(at==='world')eject();else{stopTour();bubble.quiet()}return}
 if(at==='desk'&&!busy&&!veil&&e.key.length===1&&!(e.key===' '&&document.activeElement!==body)){e.preventDefault();type()}})

/* ---- the opening: the parts arrive in the order they are needed ---- */
function begin(){
 body.dataset.stage='veil';for(const e of [desk,$('#spots'),$('header')])e.inert=true
 veil=opening(body,{lines:words.opening,buttons:[{label:words.openingButton,do:reveal}],still,to:()=>field.glass});veil.el.style.position='fixed'}
async function reveal(){
 await wait(650);body.dataset.stage='name';await wait(750);veil=null
 desk.querySelectorAll('.thing').forEach((b,i)=>still||b.animate([{opacity:0,scale:.7,translate:'0 14px'},{opacity:1,scale:1,translate:'0 0'}],{duration:520,delay:i*230,easing:'cubic-bezier(.2,1.2,.4,1)',fill:'backwards'}))
 body.dataset.stage='things';for(const e of [desk,$('#spots'),$('header')])e.inert=false;await wait(things.length*230+450)
 delete body.dataset.stage;if(at!=='desk'||busy||held||sheet.open||!bubble.el.hidden)return
 const b=button(find(words.first));body.classList.add('tour');look(b);b.classList.add('lit');ask(words.start[0],{label:words.start[1],do:()=>feed(find(words.first))},{label:words.start[2],do:()=>{stopTour();say(words.snoop)}})}

/* ---- all work, about ---- */
const link=([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${esc(t)}</a>`
function show(html){$('#sheetBody').innerHTML=html;sheet.showModal();sheet.scrollTop=0}
const read=()=>show(about)
$('#openAll').onclick=()=>{
 show(`<h2 id="sheetTitle">All work</h2>`+things.filter(d=>d.projects).map(d=>`<h3>${esc(d.title)} <button class="linkish" data-go="${d.id}">Open it</button></h3><ul>${d.projects.map(([t,l,u])=>`<li>${u?link([t,u]):`<strong>${esc(t)}</strong>`}<p>${esc(l)}</p></li>`).join('')}</ul>`).join(''))
 sheet.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{sheet.close();visit(b.dataset.go)})}
sheet.querySelector('.x').onclick=()=>sheet.close()
sheet.onclick=e=>{if(e.target===sheet)sheet.close()}
sheet.onclose=()=>{if(location.hash==='#about'){note('');const d=find('about');if(d){seen.add('about');afterwards(d)}}}

/* ---- addresses: #<thing> can be linked to, and the back button works ---- */
let quiet=false
function note(id){if(quiet||location.hash.slice(1)===id)return;try{history.pushState(null,'',id?'#'+id:location.pathname+location.search)}catch{}}
async function visit(id){if(id===(current?.id||''))return;if(at==='world')await eject();if(sheet.open)sheet.close();const d=find(id);if(d)await feed(d)}
addEventListener('popstate',async()=>{if(busy)return;quiet=true;try{await visit(location.hash.slice(1))}finally{quiet=false}})
let sizing;addEventListener('resize',()=>{layout();clearTimeout(sizing);sizing=setTimeout(layout,200)})
set('desk');await document.fonts.load('64px Tanker').catch(()=>{});layout()
const first=find(location.hash.slice(1))
if(first){quiet=true;if(first.world){busy=true;current=first;button(first).classList.add('gone');screen.classList.add('showing');zoom(1);set('moving');await enter(first,await import(new URL(`worlds/${first.world}/world.js`,import.meta.url).href).catch(()=>({})));land()}else read();quiet=false}
else begin()
window.ready=true
