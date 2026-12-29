// The computer's face. It lives on the screen when nothing else does.
const mix=(a,b,t)=>a+(b-a)*t
const MOODS={ // eye height, eye width, mouth width, mouth opening, smile
 idle:[46,21,46,0,9],near:[58,25,40,34,0],chew:[34,22,40,14,3],happy:[10,28,66,0,20],sleep:[4,28,18,0,3],wow:[60,24,22,26,0],meh:[26,22,40,0,-5],off:[0,0,0,0,0],talk:[44,21,34,12,0]}
export function makeFace(cv,still){
 const g=cv.getContext('2d');let mood='idle',now=[...MOODS.idle],look=[0,0],to=[0,0],raf=0,blink=performance.now()+2500,back=0,run=true
 cv.width=542;cv.height=406
 const F={
  set(m,ms){mood=m;clearTimeout(back);if(ms)back=setTimeout(()=>mood=F.rest,ms);if(still){now=[...MOODS[m]];draw()}},rest:'idle',
  look(x,y){to=[x,y]},stop(){run=false;cancelAnimationFrame(raf);raf=0},go(){if(!run||!raf){run=true;loop()}}}
 function draw(){
  const t=performance.now(),want=MOODS[mood];now=now.map((v,i)=>mix(v,want[i],still?1:.2));look=look.map((v,i)=>mix(v,to[i],.14))
  let [eh,ew,mw,mo,sm]=now;if(mood==='talk'){mo=11+8*Math.sin(t/70)*Math.sin(t/190)}if(mood==='chew'){mo=10+9*Math.sin(t/55);eh+=5*Math.sin(t/110)}
  if(!still&&mood==='idle'&&t>blink){const b=(t-blink)/170;eh*=Math.max(.06,Math.abs(1-2*Math.min(1,b)));if(b>=1)blink=t+1800+Math.random()*4200}
  g.setTransform(2,0,0,2,0,0);g.clearRect(0,0,271,203);if(ew<1)return
  g.shadowColor='#ffb84d';g.shadowBlur=26;g.fillStyle=g.strokeStyle='#ffefc9';g.lineCap='round'
  const x=135+look[0]*15,y=84+look[1]*11+(still?0:Math.sin(t/900)*1.6)
  for(const s of[-1,1]){const px=x+s*(41+look[0]*s*2)
   if(mood==='happy'&&eh<16){g.lineWidth=8;g.beginPath();g.arc(px,y+10,15,Math.PI*1.12,Math.PI*1.88);g.stroke()}
   else{g.beginPath();g.roundRect(px-ew/2,y-eh/2,ew,Math.max(5,eh),Math.min(ew,Math.max(5,eh))/2);g.fill()}}
  const mx=x+look[0]*3,my=y+53
  if(mo>4){g.beginPath();g.roundRect(mx-mw/2,my-mo/2+4,mw,mo,Math.min(mw,mo)/2);g.fill()}
  else{g.lineWidth=7;g.beginPath();g.moveTo(mx-mw/2,my);g.quadraticCurveTo(mx,my+sm*1.6,mx+mw/2,my);g.stroke()}
  if(mood==='sleep'){g.shadowBlur=8;g.font='600 17px Switzer,sans-serif';for(let i=0;i<3;i++){const p=(t/2600+i/3)%1;g.globalAlpha=Math.sin(p*Math.PI)*.9;g.fillText('z',x+66+p*22,y-22-p*44)}g.globalAlpha=1}
 }
 function loop(){if(!run)return;if(!document.hidden)draw();raf=requestAnimationFrame(loop)}
 draw();if(!still)loop();return F
}
