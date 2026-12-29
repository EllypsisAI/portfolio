// The outside: a computer in a green field. Keys plant flowers, the mouse turns day into night, the light turns off the screen.
const IW=1672,IH=941,GLASS={x:695/IW,y:346/IH,w:271/IW,h:203/IH}
const PARTS={spotScreen:[688,340,283,215],spotDrive:[830,604,156,34],spotLight:[958,574,28,28],spotKeys:[532,716,582,90],spotMouse:[1098,712,176,92]}
const clamp=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t
const load=src=>new Promise((ok,no)=>{const i=new Image;i.onload=()=>ok(i);i.onerror=no;i.src=src})
const BIG=[[.081,.905,.05],[.182,.97,.04],[.281,.955,.026],[.89,.878,.03],[.848,.97,.035],[.945,.945,.05],[.384,.922,.024]]
const hill=x=>x<.39?mix(.645,.605,x/.39):x<.605?.6:mix(.568,.497,(x-.605)/.395)
const free=(x,y)=>y>hill(x)+.012&&!(x>.376&&x<.618&&y<.79)&&!BIG.some(([a,b,c])=>(x-a)**2+((y-b)*.56)**2<c*c)&&!(x>.31&&x<.665&&y>.75&&y<.875)&&!(x>.655&&x<.765&&y>.755&&y<.875)

export async function makeField(cv,still){
 const g=cv.getContext('2d'),[meadow,blooms]=await Promise.all([load('art/meadow.webp'),load('art/flowers.webp')])
 const top=document.createElement('canvas');top.width=5;top.height=1;top.getContext('2d').drawImage(meadow,0,0,IW,4,0,0,5,1)
 let W,H,D,pic,cam={k:1,x:0,y:0},night=0,nightTo=0,press=null,raf=0;const flowers=[],stars=Array.from({length:130},()=>[Math.random(),Math.random()**1.4*.5,Math.random()])
 const F={hold:false,
  layout(room){
   W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio||1,2);cv.width=W*D;cv.height=H*D
   const tall=W/H<.8,s=tall?Math.max(W*1.03/IW,Math.min(W*.6/(IW*.205),(room.bottom-room.top)/(.575*IH))):Math.max(W/IW,H/IH),w=IW*s,h=IH*s
   pic={x:(W-w)/2+(tall?w*.003:0),y:tall?room.bottom-.885*h:(H-h)*.72,w,h,tall}
   F.glass={x:pic.x+GLASS.x*w,y:pic.y+GLASS.y*h,w:GLASS.w*w,h:GLASS.h*h};F.mac={x:pic.x+645*s,y:pic.y+296*s,w:372*s,h:400*s};F.mouse={x:pic.x+1278*s,y:pic.y+700*s};F.keys=pic.x+525*s
   for(const id in PARTS){const [x,y,a,b]=PARTS[id];Object.assign(document.getElementById(id).style,{left:pic.x+x*s+'px',top:pic.y+y*s+'px',width:a*s+'px',height:b*s+'px'})}
   if(blooms)F.paint()},
  camera(k,x,y){cam={k,x,y};F.paint()},
  plant(){
   for(let i=0;i<300;i++){const x=(Math.random()*W-pic.x)/pic.w,y=mix(hill(x),(H-pic.y)/pic.h,Math.random()**.8)
    if(x<0||x>1||!free(x,y)||flowers.some(f=>Math.hypot((f.x-x)*1.8,f.y-y)<.022))continue
    const near=clamp((y-hill(x))/(1-hill(x)));flowers.push({x,y,near,kind:Math.random()*3|0,turn:(Math.random()-.5)*.9,t:performance.now()});if(flowers.length>400)flowers.shift();F.wake();return flowers.length}
   return flowers.length},
  key(px,py){ // a key goes down where you pressed, or somewhere on the keyboard
   const [x,y,w,h]=PARTS.spotKeys,s=pic.w/IW
   press={x:px??pic.x+(x+w*(.12+Math.random()*.76))*s,y:py??pic.y+(y+h*(.2+Math.random()*.4))*s,t:performance.now()};F.wake()},
  dark(on){nightTo=on?1:0;if(still)night=nightTo;F.wake()},
  get night(){return nightTo===1},get flowers(){return flowers.length},
  wake(){if(!raf&&!F.hold)raf=requestAnimationFrame(F.paint)},
  paint(){
   raf=0;const now=performance.now();let busy=false
   if(Math.abs(night-nightTo)>.004){night+=(nightTo-night)*.07;busy=true}else night=nightTo
   g.setTransform(D*cam.k,0,0,D*cam.k,D*cam.x,D*cam.y);g.imageSmoothingQuality='high'
   if(pic.y>0)g.drawImage(top,pic.x,-1,pic.w,pic.y+2)
   g.drawImage(meadow,pic.x,pic.y,pic.w,pic.h)
   const under=H-pic.y-pic.h
   if(under>1){const q=.1,a=q*pic.h;for(let i=0;i*a<under;i++){const y=pic.y+pic.h+i*a-.5;g.save();if(i%2)g.translate(0,y);else{g.translate(0,y+a);g.scale(1,-1)}g.drawImage(meadow,0,IH*(1-q),IW,IH*q,pic.x,-.5,pic.w,a+1);g.restore()}}
   if(press){const t=(now-press.t)/220;if(t<1){busy=true;const s=pic.w/IW;g.fillStyle=`rgba(60,35,10,${.45*(1-t)})`;g.beginPath();g.roundRect(press.x-15*s,press.y-7*s,30*s,14*s,4*s);g.fill()}else press=null}
   if(night>0){
    g.save();g.globalCompositeOperation='multiply';g.globalAlpha=night;g.fillStyle='#17275f';g.fillRect(-W,-H,W*3,H*3);g.restore()
    const b=pic.y+pic.h*.5
    for(const [x,y,z] of stars){g.fillStyle=`rgba(255,250,230,${night*(.35+.65*z)*(still?1:.75+.25*Math.sin(now/600+z*40))})`;const r=.5+z*1.1,sx=x*W,sy=y*b;if(sy>pic.y+hill((sx-pic.x)/pic.w)*pic.h*.8||sx>pic.x+.385*pic.w&&sx<pic.x+.615*pic.w&&sy>pic.y+.31*pic.h)continue;g.beginPath();g.arc(sx,sy,r,0,7);g.fill()}
    if(!still)busy=true
   }
   const big=(pic.tall?38:52)*Math.max(.62,pic.h/900)
   for(const f of [...flowers].sort((a,b)=>a.y-b.y)){
    const t=still?1:clamp((now-f.t)/650);if(t<1)busy=true
    const e=t<1?1+2.2*Math.pow(t-1,3)+1.2*Math.pow(t-1,2):1,s=big*mix(.34,1,f.near)*Math.max(.05,e),x=pic.x+f.x*pic.w,y=pic.y+f.y*pic.h
    g.save();g.translate(x,y)
    if(night>.02){const q=g.createRadialGradient(0,0,0,0,0,s*1.5);q.addColorStop(0,`rgba(255,150,205,${.55*night})`);q.addColorStop(1,'rgba(255,150,205,0)');g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(-s*1.5,-s*1.5,s*3,s*3);g.globalCompositeOperation='source-over'}
    g.fillStyle='#12300a55';g.beginPath();g.ellipse(s*.08,s*.24,s*.4,s*.16,0,0,7);g.fill()
    g.rotate(f.turn+(1-t)*1.2);g.drawImage(blooms,f.kind*128,0,128,128,-s*.59,-s*.59,s*1.18,s*1.18);g.restore()}
   if(busy&&!document.hidden)F.wake()}
 }
 return F
}
