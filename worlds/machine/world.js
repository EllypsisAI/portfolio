import{groups,questions,others,credits,links}from'./tools.js'
import{scenes}from'./scenes.js'
import{night}from'./night.js'
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ease=t=>t<.5?4*t*t*t:1-(2-2*t)**3/2
const total=groups.reduce((s,g)=>s+g.n,0),has=q=>groups.some(g=>g.id===q.tool),QS=questions.filter(q=>q.play&&has(q)),STOP={}
const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!=null)e.innerHTML=html;return e}

export default async function(root,ctx){
 const css=el('link');css.rel='stylesheet';css.href=ctx.base+'world.css'
 const styled=new Promise(r=>{css.onload=css.onerror=r;setTimeout(r,2500)})
 const W0=el('div','w'+(ctx.still?' still':''),`<div class="wall"></div><canvas class="night"></canvas><canvas class="ink"></canvas>
 <section class="intro"><h1>My users are AI. They can’t see.</h1><p class="sr">You use an app by looking at it. An AI can’t. Close your eyes and try an app made for an AI.</p><div class="acts"><button class="go">Close your eyes</button><button class="quiet">Show all ${total} tools</button></div></section>
 <div class="far" aria-hidden="true"></div><section class="say" hidden></section><section class="card" aria-label="The app’s form" hidden></section><section class="roam" aria-label="All ${total} tools" hidden></section><div class="hang" role="group" aria-label="Tools, grouped by system"></div>
 <div class="skip" hidden><span class="count"></span><button>Skip to the end</button></div><i class="lid up"></i><i class="lid lo"></i>`)
 W0.style.visibility='hidden';root.append(css,W0)
 const mono=new FontFace('JetBrains Mono',`url(${ctx.base}../../fonts/jetbrains-mono-400.woff2)`);document.fonts.add(mono);mono.load().catch(()=>{})
 await Promise.all([styled,document.fonts?.load('600 16px Switzer').catch(()=>{}),document.fonts?.load('40px Tanker').catch(()=>{})])
 W0.style.visibility=''
 const $=s=>W0.querySelector(s),cv=$('.ink'),c=cv.getContext('2d'),far=$('.far'),say=$('.say'),card=$('.card'),roam=$('.roam'),intro=$('.intro'),skip=$('.skip'),count=$('.count'),hang=$('.hang')
 const sky=night($('.night')),off=new AbortController,on=(t,e,f)=>t.addEventListener(e,f,{signal:off.signal,passive:true})
 let W=1,H=1,D=1,raf=0,last=0,now=0,token=0,mode='intro',seen=0,dead=false,hot=null,sel=null,answering=null,waiters=[]
 const S={px:0,py:0,hx:0,hy:0,t:0,w:9,a:0,k:0,o:0},P={x:0,y:0,lx:0,ly:0,on:false,rx:0,ry:0},A={x:0,y:0}
 const host=ctx.host||{say(){},help(){},place(){},quiet(){},mood(){}},hel=ctx.host?.el||null
 let rope=null,reachA=0,waveT=-9,form=null,fade=1,laid=''

 // the chimes: one per tool
 let k=0
 const G=groups.map((d,gi)=>{const T=Array.from({length:d.n},(_,i)=>{const u=d.n>1?i/(d.n-1):0,s=[.62+.38*Math.sin(u*Math.PI),1-.42*u,.6+.4*u,.72+.28*Math.cos(u*TAU),1-.36*Math.sin(u*Math.PI)][gi%5]*(1-.09*((i*7)%3))
   return{i,k:k++,s,a:0,v:0,g:0,st:52+((i*13)%9)*3,th:0,cool:0,hollow:i>=d.n-(d.hollow||0)}})
  const two=d.n>24,m=two?Math.ceil(d.n*.6):d.n;T.forEach((t,i)=>{t.ring=i<m?1:.56;t.th=i<m?i/m*TAU:(i-m)/(d.n-m)*TAU})
  const b=el('button','t',`<span class="nm"><b>${d.n}</b> <span>${d.name}</span></span><small class="full">(${d.en})</small><small class="brief">(${d.sh})</small>`);b.type='button';b.setAttribute('aria-label',`${d.name} (${d.en}), ${d.n} tools`);hang.append(b)
  const g={d,T,b,h:0,x:0,y:0,R:1,L:1,flat:0,pitch:1,ry:0,bot:0}
  on(b,'click',()=>press(g));on(b,'pointerenter',e=>e.pointerType!=='touch'&&hover(g));on(b,'pointerleave',()=>hover(null));on(b,'focus',()=>b.matches(':focus-visible')&&hover(g,true));on(b,'blur',()=>hover(null))
  return g})

 // in the dark the systems hang in a mixed order; the Tab key follows what is on screen
 const N0=G.length,st=N0%3?3:7,mixed=G.map((_,i)=>N0>3&&N0%st?G[i*st%N0]:G[i]),tabOrder=l=>l.forEach(g=>hang.append(g.b))

 // ---- layout
 function layout(){
  const r=W0.getBoundingClientRect();W=r.width;H=r.height;if(!W||!H)return
  D=Math.min(2,devicePixelRatio||1);cv.width=W*D;cv.height=H*D;sky?.size(W,H)
  const short=H<520&&W>H,dark=mode==='dark',k=W0.classList
  k.toggle('thin',short||W<700);k.toggle('short',short);k.toggle('tight',short||W<1240||H<760);k.toggle('one',!short&&W>=1200);k.toggle('form',!!form);const was=G.map(g=>[g.y,g.L])
  // where the host stands, and how wide it may be
  const left=dark||!short&&W<700||short&&mode==='intro'
  host.place(left?'bottom-left':'bottom-right');if(hel)hel.style.maxWidth=(short?(dark?W*.46:mode==='intro'?W*.52:W*.44)-22:dark&&W>=1000?Math.min(440,W/2-(say.querySelector('.acts')?204:180)):!dark&&W>=700?Math.min(440,W*.4):W-24)+'px'
  k.remove('bare');if(dark)layDark(short);else layLight(short)
  G.forEach((g,i)=>{g.Lt=g.L;g.yt=g.y;if(dark&&laid==='dark'&&!ctx.still)[g.y,g.L]=was[i];else if(!dark&&g.Ln&&!ctx.still)g.L=g.Ln});laid=mode
  for(const g of G){const s=g.b.style;s.left=g.bx-g.bw/2+'px';s.top=g.by+'px';s.width=g.bw+'px';s.height=g.bh+'px'}
 }
 const box=(e,x,y,w,h)=>{e.style.left=x+'px';e.style.top=y+'px';e.style.width=w+'px';e.style.height=h==null?'':h+'px'}
 // room the host takes at the bottom right now
 const hostH=()=>{const b=hel?.querySelector('.bub'),f=hel?.querySelector('button');return hel?16+Math.max(f.offsetHeight,b&&!b.hidden?b.offsetHeight:0)+10:0}
 function layDark(short){
  const N=G.length,wide=W>=1000&&!short,tight=W0.classList.contains('tight'),ord=mixed
  const put=(g,x,y,cw,L)=>{const z=Math.sqrt(g.d.n/48);Object.assign(g,{x,y,flat:0,R:Math.min(cw*.42,20+z*(wide?52:26)),L:L*(.8+.2*z)});g.ry=g.R*.26;g.bot=y+g.ry+g.L+12;g.bx=x;g.bw=cw-4;g.by=y-g.ry-14;g.bh=g.bot+(tight?42:60)-g.by}
  let sx,sy,sw,sh,tx,ty,tw,th
  if(wide){const cw=(W-24)/N;ord.forEach((g,i)=>{const x=12+(i+.5)*cw,u=Math.abs(2*x/W-1);form?put(g,x,mix(44,100,u**1.8),cw,H*.08):put(g,x,mix(H*.075,H*.36,u**1.8),cw,H*.125)})
   ty=H*(H<760?.62:.64);th=H-ty-12;tw=Math.min(W-48,900);tx=(W-tw)/2;sw=H*.4
   sy=Math.max(...G.filter(g=>Math.abs(g.x-W/2)<sw/2+90).map(g=>g.by+g.bh))+10;sh=Math.min(H*.31,ty-12-sy);sw=sh*1.42;sx=(W-sw)/2}
  else{const x0=short?W*.47:4,aw=W-x0-4,cols=Math.ceil(N/3),rows=Math.ceil(N/cols),y0=short?56:58,small=H<720,y1=short?H-4:H*(small?.42:.42),rh=(y1-y0)/rows
   let i=0;for(let r=0;r<rows;r++){const left=N-i,m=Math.min(cols,Math.ceil(left/(rows-r)));for(let j=0;j<m;j++,i++){const cw=aw/m;put(ord[i],x0+(j+.5)*cw,y0+r*rh+12,Math.min(cw,150),rh-12-12-38-4)}}
   for(const g of G){g.R=Math.min(g.R,short?40:44);g.ry=Math.min(g.R*.26,9);g.L-=g.ry;g.L=Math.max(9,g.L);g.bot=g.y+g.ry+g.L+12;g.by=g.y-6;g.bh=g.bot+38-g.by}
   if(short){sh=84;sw=126;sx=132;sy=12;tw=W*.45;tx=10;ty=106;th=H-ty-8}
   else{sy=y1+8;tw=W-28;tx=14;const end=H-(small?130:156);ty=end-(small?140:158);sh=ty-10-sy;sw=Math.min(W-40,sh*1.5);sx=(W-sw)/2;th=end-ty}}
  if(form){ // the form: beside the host on wide and low screens, above it on a phone
   const cwd=wide?Math.min(tight?600:700,W-430):short?Math.min(520,W-300):Math.min(W-24,560),x=wide?Math.max((W-cwd)/2,Math.min(410,W-cwd-16)):short?W-cwd-10:(W-cwd)/2
   const y=wide?Math.max(...G.filter(g=>Math.abs(g.x-x-cwd/2)<cwd/2+g.bw/2).map(g=>g.by+g.bh))+12+Math.max(0,(H-760)*.2):short?60:62+Math.max(0,(H-660)*.45)
   box(card,x,y,cwd);card.style.maxHeight=H-y-(wide||short?10:hostH())+'px';if(hel)hel.style.maxWidth=wide||short?x-26+'px':W-24+'px'}
  box(far,sx,sy,sw,sh);box(say,tx,ty,tw,th)
  S.hx=sx+sw/2;S.hy=sy+sh/2;A.x=tx+tw/2;A.y=ty-6
 }
 function layLight(short){
  const pre=mode==='intro',aw=short?W*(pre?.42:.56):W,top=pre?intro.offsetTop:0,sx=short&&pre?W*.55:0,bare=pre&&(short?W<800:W<700&&top<330),rowsN=bare&&!short?2:short||W<700?4:W<1200?2:1,big=G.filter(g=>g.d.n>20),sm=G.filter(g=>g.d.n<=20)
  W0.classList.toggle('bare',bare)
  let rows=rowsN===1?[G]:rowsN===2?[sm,big]:[sm.slice(0,Math.ceil(sm.length/2)),sm.slice(Math.ceil(sm.length/2)),...big.map(g=>[g])];rows=rows.filter(r=>r.length)
  const one=rowsN===1,thin=short||W<700,y0=thin&&!(short&&pre)?60:0,y1=short?H-6:pre?(thin?top-6:top-14):H*(thin?(H<720?.57:.5):one?.565:.5),rh=(y1-y0)/rows.length,pad=thin?8:32
  const tight=W0.classList.contains('tight'),mw=(f,t)=>{c.font=f+' Switzer,Arial,sans-serif';return c.measureText(t).width},two=t=>{const w=t.split(' ');return w.length<2?mw('500 14px',t):Math.min(...w.slice(1).map((_,i)=>Math.max(mw('500 14px',w.slice(0,i+1).join(' ')),mw('500 14px',w.slice(i+1).join(' ')))))}
  rows.forEach((row,ri)=>{const lw=g=>Math.max(mw('600 '+(thin?15:16)+'px',g.d.name)+(thin?7+9*String(g.d.n).length:0),tight?mw('500 14px',`(${g.d.sh})`):Math.max(two(`(${g.d.en})`),74)+6)+(thin?5:12)
   let p=16,wd;for(;p>1.5;p-=.1){wd=row.map(g=>Math.max(lw(g),(g.d.n+(g.d.hollow?1.5:0))*p+(thin?8:22)));if(wd.reduce((a,b)=>a+b)<=aw-pad*2)break}
   const gap=(aw-pad*2-wd.reduce((a,b)=>a+b))/row.length;let x=pad+sx
   row.forEach((g,i)=>{const w=wd[i]+gap,y=y0+ri*rh+(one?H*.1+H*.035*Math.sin(i*1.9+.6):thin?(H<720&&!short?7:14):ri?22:H*.11)
    g.ri=ri;g.end=[i===0,i===row.length-1];g.edge=[pad-6,aw-pad+6];const tiny=thin&&!short&&H<720,lab=bare?4:tiny?38:thin?44:tight?76:94;const pp=thin?Math.min(12,(w-(pre?8:14))/(g.d.n+(g.d.hollow?1.5:0))):p;Object.assign(g,{x:x+w/2,y,flat:1,pitch:pp,ry:0,R:g.d.n*pp/2,L:y0+(ri+1)*rh-y-lab-(one?H*.012*(1+Math.sin(i*2.7)):tiny?0:4)-10});g.bot=y+10+g.L
    g.bx=g.x;g.bw=Math.max(44,w-4);g.by=y-8;g.bh=g.bot+lab-g.by;x+=w})})
  const hh=hostH();if(short)box(roam,aw+12,12,W-aw-22,H-14-hh);else if(thin)box(roam,14,y1+10,W-28,H-y1-10-hh);else {const b=hel?.querySelector('.bub'),open=b&&!b.hidden;W0.classList.toggle('three',!open&&W>=940);box(roam,30,y1+(one?16:8),W-(open?46+Math.min(440,W*.4):138),H-y1-(one?24:12))}
  roam.classList.toggle('more',roam.scrollHeight>roam.clientHeight+4)
 }
 const tubeXY=(t,g,rot)=>{if(g.flat){const e=g.d.hollow?1.5:0;return[g.x+(t.i-(g.d.n-1+e)/2+(t.hollow?e:0))*g.pitch,g.y,0]}
  const a=t.th+rot*(t.ring<1?-1:1);return[g.x+Math.cos(a)*g.R*t.ring,g.y+Math.sin(a)*g.ry*t.ring,Math.sin(a)]}

 // ---- sound: every tool is a small bell, tuned by its place in the row
 let bus=null,lastRing=0
 function bell(t,vol=.05){const ac=ctx.audio();if(!ac||now-lastRing<.03)return;lastRing=now
  if(!bus||bus.context!==ac){bus=ac.createGain();bus.gain.value=.8;bus.connect(ac.destination)}
  const st=Math.floor((1-t.k/total)*16),f=220*2**(Math.floor(st/5)+[0,2,4,7,9][st%5]/12),T0=ac.currentTime
  for(const[m,v,d]of[[1,1,1.9],[2.76,.42,.9],[5.4,.16,.4]]){const o=ac.createOscillator(),a=ac.createGain();o.frequency.value=f*m;a.gain.setValueAtTime(0,T0);a.gain.linearRampToValueAtTime(vol*v,T0+.004);a.gain.exponentialRampToValueAtTime(.0001,T0+d);o.connect(a).connect(bus);o.start();o.stop(T0+d+.05)}}
 const ring=(t,p,vol)=>{if(t.cool>now)return;t.cool=now+.16;t.g=1;t.v+=p;bell(t,vol)}
 const chord=(g,n=5)=>{for(let i=0;i<Math.min(n,g.d.n);i++)later(i*.07,()=>ring(g.T[Math.floor(i*g.d.n/n)],(i%2?-1:1)*(g.flat?1.1:3.4),.06));g.T.forEach(t=>{t.v+=(Math.random()-.5)*(g.flat?1.2:5)})}

 // ---- time that stops with the page
 const later=(s,f)=>{if(ctx.still&&!s)f();else waiters.push([now+s,f])}
 const clock=()=>{const me=token;return s=>new Promise((ok,no)=>later(ctx.still?Math.min(s,.05):s,()=>me===token&&!dead?ok():no(STOP)))}
 const guard=f=>f().catch(e=>{if(e!==STOP)throw e})

 // ---- the pointer is your reach
 const move=e=>{const r=W0.getBoundingClientRect();P.x=e.clientX-r.left;P.y=e.clientY-r.top;P.on=true;if(P.fresh){P.lx=P.x;P.ly=P.y;P.fresh=false}}
 on(W0,'pointermove',move);on(W0,'pointerdown',e=>{P.fresh=true;move(e)});on(W0,'pointerleave',()=>{P.on=false;P.fresh=true});on(W0,'pointerup',e=>{if(e.pointerType==='touch'){P.on=false;P.fresh=true}})
 P.fresh=true
 function hover(g,key){hot=g;if(g&&key&&mode==='dark'){P.x=g.bx;P.y=g.by+g.bh}}
 const words=s=>s.split(' ').map((w,i)=>`<i style="animation-delay:${(i*.07).toFixed(2)}s">${w}</i>`).join(' ')
 function speak(h,{btns=[],small,sr,focus}={}){say.hidden=false;say.innerHTML=`<h2 tabindex="-1"${h.length<10?' class="big"':''}>${words(h)}</h2>${sr?`<p class="sr">${sr}</p>`:''}${small?`<small>${small}</small>`:''}`;if(btns.length){const d=el('div','acts');btns.forEach(([t,f],i)=>{const b=el('button',i?'quiet':'go',t);b.type='button';b.onclick=f;d.append(b)});say.append(d)}(focus==='h'?say.firstChild:say.querySelector('.go')||say.firstChild).focus({preventScroll:true});layout()}

 // ---- the minute with your eyes closed
 let asking=false,qi=0,asked=0,nudged=0,swept=7,taught=false
 const still=()=>{asked=now;nudged=0},gof=q=>G.find(g=>g.d.id===q.tool)
 const start=()=>guard(async()=>{token++;const wait=clock();host.quiet()
  W0.classList.remove('open','held');W0.classList.add('shut');await wait(1.05)
  mode='dark';tabOrder(mixed);W0.dataset.world='dark';W0.classList.add('nameless','busy');intro.hidden=roam.hidden=true;skip.hidden=false;sel=null;asking=taught=false;qi=0;far.className='far';far.innerHTML='';G.forEach(g=>g.b.removeAttribute('aria-pressed'))
  W0.classList.remove('shut');ask()})
 // a question comes in; the first time, the names light up one breath later
 const ask=()=>guard(async()=>{const wait=clock(),q=QS[qi];if(!q)return wake();answering=null;far.className='far near';far.innerHTML=`<div class="in">${scenes[q.tool]||''}</div>`;waveT=now
  count.textContent=`${qi+1} of ${QS.length}`;clean();speak(q.ask,{focus:'h'})
  host.quiet()
  if(W0.classList.contains('nameless')){await wait(2);W0.classList.remove('nameless');G.forEach((g,i)=>later(i*.05,()=>ring(g.T[g.d.n>>1],-3,.03)));await wait(1.1)}
  if(!qi)host.say('A question came in. Which one of these would know? Pick a name.',{keep:true})
  host.help(()=>host.say(hint()));W0.classList.remove('busy');asking=true;still()})
 const clean=()=>G.forEach(g=>{g.b.classList.remove('no','on');g.b.removeAttribute('aria-disabled')})
 // what to do now, in words: the right name, the right value, or Send
 const hint=()=>{const q=QS[qi];if(form){const f=form.now;return f?`Look at the question. “${f.value}” goes in here.`:'The form is filled in. Press Send.'}
  if(asking){const g=gof(q).d;return`Read the names. One that fits here is ${g.name} (${g.en}).`}return q.host}
 // nobody does anything: the right one stirs, then the host says it
 function nudge(){if(!asking&&!form||ctx.still&&now-asked<15)return;const t=now-asked,stir=()=>{if(!form)return chord(gof(QS[qi]),4);const b=card.querySelector('[data-ok]');if(b){b.classList.remove('stir');void b.offsetWidth;b.classList.add('stir')}}
  if(t>9&&nudged<1||t>14&&nudged<2){nudged++;stir()}else if(t>18&&nudged<3){nudged=3;stir();host.say(hint(),{keep:true})}}
 function press(g){if(mode==='dark'){if(asking)use(g)}else if(mode==='light')pick(g)}
 const next=()=>{qi++;guard(async()=>{const w=clock();far.classList.remove('ok');await w(.3);ask()})}
 // a name is picked: you get to read what it does
 const use=g=>guard(async()=>{const wait=clock(),good=g===gof(QS[qi]);if(g.b.classList.contains('no'))return
  asking=false;W0.classList.add('busy');answering=g;g.b.classList.add('on');host.quiet();chord(g,good?6:2);await wait(good?.7:.45)
  if(good)return fill(g)
  g.b.classList.remove('on');g.b.classList.add('no');g.b.setAttribute('aria-disabled','true');answering=null;host.mood('meh',1500)
  host.say(`${g.d.name}: “${g.d.long.split('. ')[0].replace(/\.$/,'')}.” Not the one for this question. Pick another.`,{keep:true});asking=true;still();W0.classList.remove('busy')})
 // the form: the real name, the description, one field at a time
 const glue=t=>t.replace(/_/g,'_<wbr>')
 function fill(g){const q=QS[qi],left=q.fields.filter(f=>!f.filled);form={now:left[0]};say.hidden=true;hang.inert=true
  card.innerHTML=`<div class="cin"><p class="q">${q.ask}</p><h2 tabindex="-1">${glue(q.name)}</h2><p class="ds">${q.does}</p><div class="flds">${q.fields.map((f,i)=>`<div class="fld${f.filled?' has half':''}" data-i="${i}"><span class="lb"><b>${f.name}</b> <small>${f.means?f.means+', ':''}${f.type}</small></span><span class="slot">${f.filled?`<span>${f.value}</span>`:''}</span></div>`).join('')}</div><div class="ch" role="group"></div><p class="why" aria-live="polite"></p></div>`
  card.classList.remove('off');card.hidden=false;options();layout();card.querySelector('h2').focus({preventScroll:true})
  if(!taught){taught=true;host.say('Here’s the description, and a form. An AI fills it in from the question. What goes in?',{keep:true})}}
 function options(focus){const q=QS[qi],f=form.now,ch=card.querySelector('.ch'),i=q.fields.indexOf(f);ch.replaceChildren();still()
  card.querySelectorAll('.fld').forEach((e,k)=>e.classList.toggle('now',k===i))
  if(!f){const b=el('button','go','Send');b.type='button';b.dataset.ok='';b.onclick=send;ch.append(b);ch.removeAttribute('aria-label');b.focus({preventScroll:true});return}
  ch.setAttribute('aria-label',`What goes in ${f.name}?`)
  const two=[f.value,f.wrong[0]];if((qi+i)%2===0)two.reverse()
  for(const v of two){const b=el('button','opt',v);b.type='button';ch.append(b);if(v===f.value)b.dataset.ok='';b.onclick=()=>choose(b,f,v)}
  if(focus)ch.firstChild.focus({preventScroll:true})}
 const choose=(b,f,v)=>guard(async()=>{if(form?.now!==f||form.busy)return;const wait=clock(),q=QS[qi],why=card.querySelector('.why');still()
  if(v!==f.value){b.classList.add('nope');b.setAttribute('aria-disabled','true');why.textContent=f.wrong[1];host.mood('meh',1200);host.quiet();ring(answering.T[0],1.2,.03);return}
  form.busy=true;host.quiet();const row=card.querySelector(`[data-i="${q.fields.indexOf(f)}"]`),slot=row.querySelector('.slot'),x=el('span','',v),a=b.getBoundingClientRect();slot.append(x);row.classList.add('has');b.style.visibility='hidden'
  const z=x.getBoundingClientRect();if(!ctx.still)x.animate([{transform:`translate(${a.left+18-z.left}px,${a.top+a.height/2-z.top-z.height/2}px)`},{transform:'none'}],{duration:520,easing:'cubic-bezier(.3,1.25,.5,1)'})
  chord(answering,2);await wait(.6);const open=q.fields.filter(f=>!f.filled);form.now=open[open.indexOf(f)+1];form.busy=false;why.innerHTML=`<span class="sr">${f.name} is filled in.${form.now?'':' You can send it now.'}</span>`;options(true)})
 // the filled-in form goes up, the text comes back, and somebody has their answer
 const send=()=>guard(async()=>{if(!form)return;const wait=clock(),q=QS[qi],g=answering;host.quiet();form=null;card.classList.add('off')
  say.hidden=false;say.innerHTML=`<p class="sent" tabindex="-1"><span class="sr">Sent to </span>${glue(q.name)}</p>`;say.firstChild.focus({preventScroll:true});layout();await wait(.3);card.hidden=true
  rope={text:q.name+'   '+q.fields.map(f=>f.name+': '+f.value).join('   '),from:{x:A.x,y:A.y},to:{x:g.x,y:g.bot+42},t0:now,d:1.25,up:1};await wait(1.1);chord(g,6);await wait(.5)
  rope={text:q.big+'   '+q.big,from:{x:g.x,y:g.bot+42},to:{x:S.hx,y:S.hy},t0:now,d:1.15,gold:1};await wait(1);answering=null
  waveT=now;far.classList.add('ok');host.mood('happy',1800);hang.inert=false
  speak(q.big,{sr:q.seen,small:`Real answer, recorded ${q.when}`,btns:[...(qi<QS.length-1?[['Next question',next]]:[]),['Open your eyes',wake]]});host.say(q.host,{keep:true})})
 const wake=()=>guard(async()=>{token++;const wait=clock(),dark=mode==='dark';rope=form=null;asking=hang.inert=false;card.hidden=true;card.innerHTML='';clean();host.quiet()
  if(dark){W0.classList.add('held');await wait(.12)}
  mode='light';tabOrder(G);W0.dataset.world='light';W0.classList.remove('nameless','busy','shut');answering=null;far.className='far';far.innerHTML='';say.hidden=skip.hidden=intro.hidden=true;say.innerHTML='';sel=null;panel();roam.hidden=false;layout()
  if(ctx.still)seen=1;roam.querySelector('h2').focus({preventScroll:true})
  host.help(['Every group is one MCP. Press a name to read what it’s for. Eject takes you back.',{}])
  if(W0.classList.contains('held')){seen=1;W0.classList.add('open');W0.classList.remove('held');await wait(.9);G.forEach((g,i)=>later(i*.06,()=>chord(g,2)));await wait(.9);W0.classList.remove('open')}else await wait(.6)
  host.say((dark?'What you just used is called an MCP. It’s an app, and its user is an AI.':'Each group is an MCP. That’s an app, and its user is an AI.')+' Sewar builds them.',{keep:true,buttons:[{label:links.site[0],do:()=>open(links.site[1],'_blank','noopener')},{label:'Look around',do:()=>host.quiet()}]})})
 function pick(g){sel=sel===g?null:g;G.forEach(x=>x.b.setAttribute('aria-pressed',x===sel));chord(g,6);host.quiet();panel()}
 const link=([t,u])=>`<a href="${u}" target="_blank" rel="noopener">${t}</a>`
 function panel(){const d=sel?.d,q=d&&questions.find(q=>q.tool===d.id)
  roam.innerHTML=`<div class="read" aria-live="polite">${q&&scenes[q.tool]?`<div class="pic ok" aria-hidden="true">${scenes[q.tool]}</div>`:''}<div><h2 tabindex="-1">${d?`${d.name} <span>(${d.en})</span>`:'An MCP is an app for an AI'}</h2><p>${d?`${d.n} tools. ${d.long}`:'It has no screen. For each thing it can do, the AI gets a name, a description and a form to fill in, and it gets text back. Here are the ones I work on. Press a name to see what it’s for.'}</p>${q?`<p>Asked ${q.when}: “${q.ask}” <b>${q.big}.</b></p>`:''}${d?.link?`<p>${link(d.link)}</p>`:''}</div></div>
  ${d?'':`<div><h3>An app for you</h3><p>Screens, buttons and menus. You look around until you find the right place.</p></div>
  <div><h3>An app for an AI</h3><p>Names, descriptions and forms. The words have to be good, because they’re all the AI gets.</p></div>
  <div><h3>What it’s for</h3><p>You ask your AI a question, and it looks in the right system for you. We also connect ${others.join(', ').replace(/, ([^,]*)$/,' and $1')}.</p></div>`}
  <div class="foot"><button class="go">Be the AI${ctx.still?'':' again'}</button><p class="small">Real tools, fields and answers. The descriptions and forms are shortened, and a real AI gets to read all of them at once. The people and the wrong choices are made up. ${credits}</p></div>`
  roam.querySelector('.go').onclick=start;roam.scrollTop=0;if(!roam.hidden)layout()}
 roam.onscroll=()=>roam.classList.toggle('more',roam.scrollTop+roam.clientHeight<roam.scrollHeight-4)
 intro.querySelector('.go').onclick=start;intro.querySelector('.quiet').onclick=skip.querySelector('button').onclick=wake

 // ---- drawing
 function step(ms){raf=requestAnimationFrame(step);const dt=Math.min(.05,(ms-last)/1000||.016);last=ms;now+=dt
  if(waiters.length){const due=waiters.filter(w=>w[0]<=now);if(due.length){waiters=waiters.filter(w=>w[0]>now);due.forEach(w=>w[1]())}}
  if(dead)return
  nudge();if(mode==='intro'&&!ctx.still&&now>swept){swept=now+9;G.forEach((g,i)=>later(i*.12,()=>chord(g,3)))}
  if(mode==='light')seen=ctx.still?1:cl(seen+dt*.9)
  const dark=mode==='dark',rot=ctx.still?0:now*.1,vx=P.x-P.lx,x0=Math.min(P.x,P.lx)-3,x1=Math.max(P.x,P.lx)+3,live=P.on&&!P.fresh&&(vx||P.y!==P.ly)
  P.rx+=(P.x-P.rx)*(1-Math.exp(-dt*11));P.ry+=(P.y-P.ry)*(1-Math.exp(-dt*11))
  c.setTransform(D,0,0,D,0,0);c.clearRect(0,0,W,H);c.lineCap='round'
  const age=now-waveT,wr=age*.62
  if(dark&&sky){S.t=ctx.still?4:now;S.w=ctx.still?9:wr;S.a=cl(1.5-age*.6);S.k+=((P.on&&asking?.32:.0)-S.k)*.08;S.px=P.rx;S.py=P.ry;S.o+=((far.classList.contains('ok')?.5:far.classList.contains('near')?.22+.05*Math.sin(now*2):0)-S.o)*.06;sky.draw(S,W)}
  fade+=((form&&(W<1000||H<520)?0:1)-fade)*(ctx.still?1:1-Math.exp(-dt*7))
  for(const g of G){g.Ln=g.L+=(g.Lt-g.L)*(1-Math.exp(-dt*5));g.y+=(g.yt-g.y)*(1-Math.exp(-dt*5))
   const lit=answering===g?1:hot===g&&(asking||!dark)||sel===g?.75:0;g.h+=(lit-g.h)*(1-Math.exp(-dt*9))
   const dist=Math.hypot(g.x-S.hx,g.y+g.L/2-S.hy)/H,wv=dark?Math.exp(-(((dist-wr)*6)**2))*cl(1.6-age*.6):0
   const pts=g.T.map(t=>{const[x,y,z]=tubeXY(t,g,rot),L=g.L*t.s
    if(live&&x>=x0&&x<=x1&&P.y>g.y-12&&P.y<g.y+L+34)ring(t,(cl(vx*.35,-5,5)||1.5)*(dark?1:.6),dark?.018:.035)
    if(!ctx.still){t.v+=(-t.st*t.a-1.5*t.v+Math.sin(now*.8+t.k*.35)*.35)*dt;t.a+=t.v*dt;t.a=cl(t.a,-.6,.6)}else t.a=0
    t.g*=Math.exp(-dt*1.9);return[x,y,z,L,t]})
   if(!g.flat)pts.sort((a,b)=>a[2]-b[2])
   if(dark){c.globalAlpha=fade*(form&&g!==answering?.55:1);drawDark(g,pts,wv);c.globalAlpha=1}else drawLight(g,pts)}
  P.lx=P.x;P.ly=P.y
  if(dark)drawWords(dt)}
 const line=(a,b,x,y)=>{c.beginPath();c.moveTo(a,b);c.lineTo(x,y);c.stroke()}
 function hoop(g,rx,ry){c.beginPath();c.ellipse(g.x,g.y,rx,ry,0,0,TAU);c.stroke()}
 function drawDark(g,pts,wv){const b0=.2+g.h*.75+wv*.8,ty=g.y-Math.max(16,g.R*.55)
  c.strokeStyle=`rgba(255,150,110,${.14+.35*g.h+.3*wv})`;c.lineWidth=1.1;line(g.x,-5,g.x,ty);for(const s of[-1,1])line(g.x,ty,g.x+s*g.R,g.y);line(g.x,ty,g.x,g.y+g.ry)
  c.lineWidth=2.2;c.strokeStyle=`rgba(255,150,110,${.3+.5*g.h+.3*wv})`;hoop(g,g.R,g.ry);if(g.d.n>24)hoop(g,g.R*.56,g.ry*.56)
  const w=cl(g.R*TAU/g.d.n*.62,2.2,6.5)
  for(const[x,y,z,L,t]of pts){const b=cl(b0*(.72+.4*z)+t.g*.8,0,1.15),sx=Math.sin(t.a),cx=Math.cos(t.a),ax=x+sx*8,ay=y+cx*8,bx=x+sx*(L+8),by=y+cx*(L+8)
   c.strokeStyle=`rgba(255,150,110,${.12+b*.4})`;c.lineWidth=.8;line(x,y,ax,ay)
   if(b>.5){c.globalCompositeOperation='lighter';c.strokeStyle=`rgba(255,84,30,${(b-.5)*.24})`;c.lineWidth=w*4;line(ax,ay,bx,by);c.globalCompositeOperation='source-over'}
   c.strokeStyle=`rgb(${mix(62,255,b)|0},${mix(18,128,b*b)|0},${mix(14,78,b*b)|0})`;c.lineWidth=w;line(ax,ay,bx,by)
   c.strokeStyle=`rgba(255,${mix(140,236,b)|0},${mix(100,200,b)|0},${.16+b*.7})`;c.lineWidth=Math.max(.8,w*.28);line(ax-w*.2,ay+1,bx-w*.2,by-1)}}
 function drawLight(g,pts){const w=cl(g.pitch*.6,2.4,8.5),sh=Math.min(34,H*.035)*seen,half=pts.length?Math.abs(pts.at(-1)[0]-pts[0][0])/2+w:0
  // shadows on the wall
  c.strokeStyle=`rgba(38,62,84,${.2})`;c.lineWidth=2;line(g.x-half+sh,g.y+sh*.8,g.x+half+sh,g.y+sh*.8);if(!g.ri)line(g.x+sh,-5,g.x+sh,g.y+sh*.8)
  c.lineWidth=w;c.strokeStyle=`rgba(38,62,84,${mix(.27,.15,seen)})`;for(const[x,y,,L,t]of pts){const sx=Math.sin(t.a);line(x+sh+sx*8,y+8+sh*.8,x+sh+sx*(L+8),y+L+8+sh*.8)}
  if(seen<=0)return
  c.globalAlpha=seen;c.strokeStyle='#2a0a08';c.lineWidth=1.3;if(!g.ri)line(g.x,-5,g.x,g.y);else for(const s of[0,1])if(g.end[s]){line(g.edge[s],-5,g.edge[s],g.y);line(g.edge[s],g.y,g.x,g.y)}else line(g.x,g.y,g.x+(s?1:-1)*g.bw/2+(s?4:-4),g.y);c.lineWidth=4;line(g.x-half,g.y,g.x+half,g.y)
  const dim=sel&&sel!==g
  for(const[x,y,,L,t]of pts){const sx=Math.sin(t.a),cx=Math.cos(t.a),ax=x+sx*9,ay=y+cx*9,bx=x+sx*(L+8),by=y+cx*(L+8)
   c.strokeStyle='#2a0a08';c.lineWidth=.8;line(x,y,ax,ay)
   const l=cl(t.g+g.h*.25);c.strokeStyle=dim?`rgb(${mix(226,240,l)|0},${mix(140,120,l)|0},${mix(124,80,l)|0})`:`rgb(${mix(206,255,l)|0},${mix(44,122,l)|0},${mix(22,48,l)|0})`;c.lineWidth=w;line(ax,ay,bx,by)
   if(t.hollow){c.strokeStyle='#eef3f5';c.lineWidth=w*.46;line(ax,ay,bx,by)}
   else{if(w>3.4){c.strokeStyle='rgba(110,12,4,.38)';c.lineWidth=w*.26;line(ax+w*.3,ay,bx+w*.3,by)}c.strokeStyle=`rgba(255,226,206,${.45+l*.5})`;c.lineWidth=w*.2;line(ax-w*.2,ay+1,bx-w*.2,by-1)}}
  c.globalAlpha=1}

 // ---- words that move: your arm, the question going out, the answer going back
 const F='600 16px Switzer,Arial,sans-serif',widths={}
 const cw=ch=>widths[ch]??=c.measureText(ch).width+.6
 function path(a,b,up){const d=Math.max(50,Math.abs(b.y-a.y)*.55),k=ctx.still?0:Math.sin(now*1.7)*16,c1=up?{x:a.x+(b.x-a.x)*.1+k,y:a.y-d*.5}:{x:a.x+k,y:a.y+d*.9},c2=up?{x:b.x-k,y:b.y+d}:{x:b.x-k,y:b.y-d*.7}
  const pt=[];let L=0,q;for(let i=0;i<=44;i++){const t=i/44,m=1-t,x=m*m*m*a.x+3*m*m*t*c1.x+3*m*t*t*c2.x+t*t*t*b.x,y=m*m*m*a.y+3*m*m*t*c1.y+3*m*t*t*c2.y+t*t*t*b.y;if(q)L+=Math.hypot(x-q[0],y-q[1]);pt.push(q=[x,y,L])}return pt}
 function letters(pt,text,shift,al,col,from=0,to=1e9){const LL=pt.at(-1)[2],flip=pt.at(-1)[0]<pt[0][0];c.font=F;c.textAlign='center';c.textBaseline='middle'
  let tw=0;for(const ch of text)tw+=cw(ch);let s=((shift%tw)+tw)%tw-tw,j=1,i=0;const seq=flip?[...text].reverse():[...text]
  while(s<LL){const ch=seq[i++%seq.length],w=cw(ch),m=s+w/2;s+=w;if(m<from||m>to||m<0||m>LL||ch===' ')continue;while(j<44&&pt[j][2]<m)j++
   const a=pt[j-1],b=pt[j],u=(m-a[2])/(b[2]-a[2]||1),an=Math.atan2(b[1]-a[1],b[0]-a[0])+(flip?Math.PI:0);c.globalAlpha=al*cl(m/40)*cl((LL-m)/18+.3);c.fillStyle=col;c.save();c.translate(mix(a[0],b[0],u),mix(a[1],b[1],u));c.rotate(an);c.fillText(ch,0,0);c.restore()}c.globalAlpha=1}
 function drawWords(dt){
  reachA+=((asking&&P.on&&!ctx.still?1:0)-reachA)*.1
  if(reachA>.02&&QS[qi]){const b=hot?{x:mix(P.rx,hot.bx,.8),y:hot.by+hot.bh+12}:{x:P.rx,y:P.ry};if(Math.hypot(b.x-A.x,b.y-A.y)>70&&b.y<A.y-20)letters(path(A,b,1),QS[qi].ask+'   ',now*46,reachA*.8,'#ffb698')}
  if(rope&&!ctx.still){const u=(now-rope.t0)/rope.d;if(u>1.35)rope=null;else{const pt=path(rope.from,rope.to,rope.up),LL=pt.at(-1)[2],hd=ease(cl(u))*LL,tl=ease(cl(u*1.05-.3))*LL
    letters(pt,rope.text+'   ',now*150,1,rope.gold?'#fff3d6':'#ffd2bd',tl,hd);const p=pt[cl(Math.round(u*44),0,44)];const gr=c.createRadialGradient(p[0],p[1],0,p[0],p[1],60);gr.addColorStop(0,`rgba(255,170,90,${.5*cl(1.3-u)})`);gr.addColorStop(1,'rgba(255,120,60,0)');c.fillStyle=gr;c.fillRect(p[0]-60,p[1]-60,120,120)}}
 }

 W0.dataset.world='light';on(window,'resize',layout);const ro=new ResizeObserver(layout);ro.observe(W0);layout()
 const mo=new MutationObserver(()=>{if(mode!=='intro')layout()});if(hel){const b=hel.querySelector('.bub');b&&mo.observe(b,{attributes:true,attributeFilter:['hidden']});b&&ro.observe(b)}
 const mi=new MutationObserver(()=>{hang.inert=!intro.hidden});mi.observe(intro,{attributes:true});hang.inert=!ctx.still
 if(host.open&&ctx.first!==false){intro.style.visibility='hidden';host.open(['Some apps have no screen.','Their user is an AI. It can’t see, it can only read.','For the next minute, that’s you.'],[{label:'Close your eyes',do:start},{label:'Skip to the explanation',do:wake}])}
 else if(ctx.still)wake();else{const t=`You use an app by looking at it. An AI can’t. So what does an app for an AI look like? Close your eyes and try one.`;host.say(t,{keep:true});host.help(t)}
 raf=requestAnimationFrame(step)
 return()=>{dead=true;token++;cancelAnimationFrame(raf);off.abort();ro.disconnect();mo.disconnect();mi.disconnect();waiters=[];if(bus){try{bus.gain.setTargetAtTime(0,bus.context.currentTime,.03);const b=bus;setTimeout(()=>b.disconnect(),200)}catch{}}sky?.end();W0.remove();css.remove();document.fonts.delete(mono)}
}
