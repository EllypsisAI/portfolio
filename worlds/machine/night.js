// What you see with your eyes closed: warm red darkness that answers to touch and to a voice.
const F=`precision mediump float;uniform vec2 r,p,h;uniform float t,w,a,k,o;
float n(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);
#define R(c) fract(sin(dot(i+c,vec2(27.17,91.31)))*4375.85)
return mix(mix(R(vec2(0)),R(vec2(1,0)),f.x),mix(R(vec2(0,1)),R(vec2(1)),f.x),f.y);}
float fb(vec2 q){return .5*n(q)+.27*n(q*2.1+7.)+.15*n(q*4.3+3.)+.08*n(q*8.7);}
void main(){vec2 u=vec2(gl_FragCoord.x,r.y-gl_FragCoord.y),q=u/r.y;
vec2 c=q-h/r.y;float d=length(c);
vec2 m=q+.16*vec2(fb(q*2.+t*.05),fb(q*2.-t*.04+9.));
float f=fb(m*2.4+t*.03),v=exp(-pow((d-w)*7.,2.))*a;
float g=sin(length(m-h/r.y)*64.-t*1.1)*sin(atan(c.y,c.x)*14.+f*7.);
float s=smoothstep(.1,.95,g)*(.055+.46*v)*smoothstep(.02,.4,d);
vec3 x=mix(vec3(.075,.012,.012),vec3(.36,.065,.035),f*f*1.25);
x+=vec3(.95,.24,.09)*s*(.35+f);
x+=vec3(1.,.36,.14)*v*.22*f;
x+=vec3(1.,.55,.25)*exp(-d*d*16.)*o;
x+=vec3(.9,.25,.12)*exp(-pow(length(q-p/r.y)*4.6,2.))*k;
x*=1.-.5*smoothstep(.45,1.15,length(u/r-.5)*1.35);
x+=(fract(sin(dot(u,vec2(12.98,78.23)))*43758.5)-.5)*.014;
gl_FragColor=vec4(x,1.);}`
export function night(cv){
 const g=cv.getContext('webgl',{antialias:false,alpha:false});if(!g)return null
 const sh=(t,s)=>{const x=g.createShader(t);g.shaderSource(x,s);g.compileShader(x);return x},p=g.createProgram()
 g.attachShader(p,sh(g.VERTEX_SHADER,'attribute vec2 a;void main(){gl_Position=vec4(a,0,1);}'));g.attachShader(p,sh(g.FRAGMENT_SHADER,F));g.linkProgram(p)
 if(!g.getProgramParameter(p,g.LINK_STATUS))return null
 g.useProgram(p);g.bindBuffer(g.ARRAY_BUFFER,g.createBuffer());g.bufferData(g.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),g.STATIC_DRAW);g.enableVertexAttribArray(0);g.bindAttribLocation(p,0,'a');g.vertexAttribPointer(g.getAttribLocation(p,'a'),2,g.FLOAT,false,0,0)
 const U={};for(const k of'rphtwako')U[k]=g.getUniformLocation(p,k)
 return{size(w,h){cv.width=Math.ceil(w/2.5);cv.height=Math.ceil(h/2.5);g.viewport(0,0,cv.width,cv.height)},
  draw(s,W){const z=cv.width/W;g.uniform2f(U.r,cv.width,cv.height);g.uniform2f(U.p,s.px*z,s.py*z);g.uniform2f(U.h,s.hx*z,s.hy*z);g.uniform1f(U.t,s.t);g.uniform1f(U.w,s.w);g.uniform1f(U.a,s.a);g.uniform1f(U.k,s.k);g.uniform1f(U.o,s.o);g.drawArrays(g.TRIANGLES,0,3)},
  end(){g.getExtension('WEBGL_lose_context')?.loseContext()}}
}
