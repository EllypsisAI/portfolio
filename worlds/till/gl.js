// Small 3D kit: shapes, one shader for matte, slightly grainy plastic, one soft shadow. No library.
export const mul = (a, b) => { const o = new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[r + 4] * b[c * 4 + 1] + a[r + 8] * b[c * 4 + 2] + a[r + 12] * b[c * 4 + 3]; return o }
export const move = (x, y, z) => new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, x, y, z, 1])
export const rotX = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([1, 0, 0, 0, 0, c, s, 0, 0, -s, c, 0, 0, 0, 0, 1]) }
export const rotZ = a => { const c = Math.cos(a), s = Math.sin(a); return new Float32Array([c, s, 0, 0, -s, c, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1]) }
export const rgb = h => [1, 3, 5].map(i => Math.pow(parseInt(h.slice(i, i + 2), 16) / 255, 2.2))

// A rounded rectangle pushed through a profile of [inset, height] steps, closed with a cap.
export function loft(w, h, r, prof, seg = 7) {
  const v = [], ix = [], n = (seg + 1) * 4
  prof.forEach(([ins, z], k) => {
    const hw = Math.max(.1, w / 2 - ins), hh = Math.max(.1, h / 2 - ins), rr = Math.min(Math.max(r - ins, .1), hw, hh)
    let a = 0, b = 0
    for (const [p, q] of [[prof[k - 1], prof[k]], [prof[k], prof[k + 1]]]) if (p && q) { const di = q[0] - p[0], dz = q[1] - p[1], l = Math.hypot(di, dz) || 1; a += dz / l; b += di / l }
    const l = Math.hypot(a, b) || 1; a /= l; b /= l
    for (let c = 0; c < 4; c++) for (let i = 0; i <= seg; i++) {
      const t = (c + i / seg) * Math.PI / 2, cx = Math.cos(t), cy = Math.sin(t)
      const x = (c == 0 || c == 3 ? 1 : -1) * (hw - rr) + cx * rr, y = (c < 2 ? 1 : -1) * (hh - rr) + cy * rr
      v.push(x, y, z, cx * a, cy * a, b, x / w + .5, y / h + .5)
    }
    if (k) for (let i = 0; i < n; i++) { const j = (i + 1) % n, A = (k - 1) * n, B = k * n; ix.push(A + i, A + j, B + i, A + j, B + j, B + i) }
  })
  const c = v.length / 8, B = (prof.length - 1) * n
  v.push(0, 0, prof.at(-1)[1], 0, 0, 1, .5, .5)
  for (let i = 0; i < n; i++) ix.push(B + i, B + (i + 1) % n, c)
  return { v: new Float32Array(v), ix: new Uint16Array(ix) }
}
export const bevel = (z0, z1, b, taper = 0) => { const p = [[0, z0]]; for (let i = 0; i <= 6; i++) { const t = i / 6 * Math.PI / 2; p.push([taper + b * (1 - Math.cos(t)), z1 - b + b * Math.sin(t)]) } p.push([taper + b + 1.5, z1]); return p }
// A key: rounded sides and a shallow dish on top for the finger.
export function keycap(w, h, r, z) {
  const t = Math.min(w, h), p = bevel(0, z, Math.min(9, t * .09), t * .055), k = p.length, s = p.at(-1)[0], e = t / 2 - .5, d = Math.min(8, t * .06)
  for (let i = 1; i <= 10; i++) p.push([s + (e - s) * i / 10, z])
  const m = loft(w, h, r, p), a = w / 2 - s, b = h / 2 - s, q = 2 * Math.max(1, w / h)
  for (let i = k * 32 * 8; i < m.v.length; i += 8) {
    const x = m.v[i] / a, y = m.v[i + 1] / b, fx = 1 - Math.abs(x) ** q, fy = 1 - y * y
    m.v[i + 2] = z - d * fx * fy; const nx = -d * q * Math.sign(x) * Math.abs(x) ** (q - 1) * fy / a, ny = -d * 2 * y * fx / b, l = Math.hypot(nx, ny, 1)
    m.v[i + 3] = nx / l; m.v[i + 4] = ny / l; m.v[i + 5] = 1 / l
  }
  return m
}
export function knob(r, len, ribs) {
  const v = [], ix = [], n = ribs * 4
  const ring = (x, k, nx) => { for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2, rr = r * k * (i % 4 < 2 ? 1 : .93), side = i % 4 == 1 ? .5 : i % 4 == 3 ? -.5 : 0; v.push(x, Math.cos(a) * rr, Math.sin(a) * rr, nx, Math.cos(a + side), Math.sin(a + side), 0, 0) } }
  ring(0, 1, 0); ring(len - 4, 1, 0); ring(len, .88, .7); ring(len, .86, 1); ring(len - 3, .6, .9); ring(len - 3, .01, 1)
  for (let k = 0; k < 5; k++) for (let i = 0; i < n; i++) { const A = k * (n + 1) + i, B = A + n + 1; ix.push(A, A + 1, B, A + 1, B + 1, B) }
  return { v: new Float32Array(v), ix: new Uint16Array(ix) }
}
export function saw(w, h, pitch) {
  const v = [], ix = [], n = Math.round(w / pitch), p = w / n
  for (let i = 0; i < n; i++) { const x = -w / 2 + i * p, k = v.length / 8; for (const [a, b] of [[x, 0], [x + p, 0], [x + p / 2, h]]) v.push(a, b, 0, 0, .35, .94, 0, 0); ix.push(k, k + 1, k + 2) }
  return { v: new Float32Array(v), ix: new Uint16Array(ix) }
}

const VS = `#version 300 es
layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec2 t;
uniform mat4 V,M,S;out vec3 N,P,U;out vec2 T;out vec4 Q;
void main(){vec4 w=M*vec4(p,1.);P=w.xyz;U=p;N=mat3(M)*n;T=t;Q=S*w;gl_Position=V*w;}`
const FS = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 N,P,U;in vec2 T;in vec4 Q;out vec4 o;
uniform sampler2D tex;uniform sampler2DShadow sh;uniform vec3 col,L;uniform float D,mode,gloss,lift,soft,rough,size;
float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
float shade(vec3 n){vec3 q=Q.xyz*.5+.5;float b=.0016+.003*(1.-max(dot(n,L),0.));float s=0.;
 float a=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.283;
 for(int i=0;i<18;i++){float r=sqrt((float(i)+.5)/18.)*soft,f=float(i)*2.39996+a;s+=texture(sh,vec3(q.xy+vec2(cos(f),sin(f))*r,q.z-b));}return s/18.;}
void main(){
 vec3 n=normalize(N),v=normalize(vec3(0,0,D)-P);vec3 c=col;float g=gloss;
 if(mode>1.5&&mode<2.5){ // paper, printed on one side
  vec4 k=texture(tex,T);if(k.a<.5)discard;
  if(gl_FrontFacing)c=pow(k.rgb,vec3(2.2));else{n=-n;c=col*.97*mix(vec3(1),pow(k.rgb,vec3(2.2)),.1);}
 }else if(mode>.5&&mode<1.5){vec4 k=texture(tex,T);if(k.a>.004){c=mix(c,pow(k.rgb/k.a,vec3(2.2)),k.a);g*=1.-k.a*.85;} // printed label
 }else if(mode>2.5&&mode<3.5){c*=pow(texture(tex,T).rgb,vec3(2.2)); // tray with baked contact shade
 }else if(mode>3.5){vec4 k=texture(tex,T);c=pow(k.rgb,vec3(2.2));}
 vec2 q=U.xy/size;float a0=vn(q*.8),b0=vn(q*.19+9.),c0=vn(q*.012+3.); // moulded grain: fine speckle, soft mottling, slow drift
 c*=1.+rough*((a0-.5)*.16+(b0-.5)*.10+(c0-.5)*.10);n=normalize(n+rough*.30*vec3(vn(q*.8+vec2(.7,0))-a0,vn(q*.8+vec2(0,.7))-a0,0));
 float d=max(dot(n,L),0.),s=shade(n);
 vec3 amb=mix(vec3(.30,.17,.17),vec3(.47,.46,.49),n.y*.35+n.z*.5+.2);
 if(mode>1.5&&mode<2.5)amb=mix(amb,vec3(.5,.49,.49),.7);
 vec3 r=reflect(-v,n);
 float bx=r.x/max(r.z,.05)+.55,by=r.y/max(r.z,.05)-.95;
 float w=mix(.5,.07,g);float box=smoothstep(.5+w,.36-w*.3,abs(bx))*smoothstep(.34+w,.22-w*.3,abs(by))*step(.05,r.z);
 float strip=smoothstep(.12,.05,abs(r.x-.72))*smoothstep(-.3,.3,r.z);
 float fr=.045+.955*pow(1.-max(dot(n,v),0.),5.);
 vec3 hv=normalize(L+v);float sp=pow(max(dot(n,hv),0.),mix(18.,130.,g))*mix(.12,.5,g);
 vec3 e=mix(vec3(.35,.12,.10),vec3(1.),smoothstep(-.4,.8,r.y));
 vec3 x=c*(amb+d*s*.72);
 x+=g*(e*fr*.42+box*(.035+fr*.8)*mix(.4,1.,s)*.8+strip*.05)+sp*s*g;
 if(mode>3.5){x=c*1.15+box*.10+e*fr*.3;}
 x*=1.06-.30*smoothstep(.12,.62,length((P.xy-vec2(-.10,.16)*D)/D)); // one soft light, a little to the left
 x+=lift*c;
 o=vec4(pow(clamp(x,0.,1.),vec3(1./2.2)),1.);}`
const DV = `#version 300 es
layout(location=0) in vec3 p;layout(location=2) in vec2 t;uniform mat4 M,S;out vec2 T;void main(){T=t;gl_Position=S*M*vec4(p,1.);}`
const DF = `#version 300 es
precision mediump float;in vec2 T;uniform sampler2D tex;uniform float cut;void main(){if(cut>.5&&texture(tex,T).a<.5)discard;}`

export function engine(cv) {
  const gl = cv.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' }); if (!gl) return null
  const prog = (a, b) => {
    const p = gl.createProgram()
    for (const [t, s] of [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]]) { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); gl.attachShader(p, x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error(gl.getShaderInfoLog(x)) }
    gl.linkProgram(p); const u = {}; for (let i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k] = gl.getUniformLocation(p, k) } return { p, u }
  }
  const A = prog(VS, FS), B = prog(DV, DF), SZ = 2048
  const depth = gl.createTexture(), fb = gl.createFramebuffer()
  gl.bindTexture(gl.TEXTURE_2D, depth); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SZ, SZ)
  for (const [k, x] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, x)
  gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, depth, 0); gl.drawBuffers([gl.NONE]); gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  gl.enable(gl.DEPTH_TEST)
  const aniso = gl.getExtension('EXT_texture_filter_anisotropic')
  const mesh = (m, dyn) => {
    const o = { vao: gl.createVertexArray(), vb: gl.createBuffer(), ib: gl.createBuffer(), n: m.ix.length }
    gl.bindVertexArray(o.vao); gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bufferData(gl.ARRAY_BUFFER, m.v, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, o.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, m.ix, gl.STATIC_DRAW)
    ;[[0, 3, 0], [1, 3, 12], [2, 2, 24]].forEach(([i, n, off]) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, gl.FLOAT, false, 32, off) })
    gl.bindVertexArray(null); return o
  }
  const refill = (o, v, n) => { gl.bindBuffer(gl.ARRAY_BUFFER, o.vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, v); o.n = n }
  const drop = o => { if (!o) return; gl.deleteVertexArray(o.vao); gl.deleteBuffer(o.vb); gl.deleteBuffer(o.ib) }
  const tex = (c, old, mip = true) => {
    const t = old || gl.createTexture(); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR)
    if (mip) { gl.generateMipmap(gl.TEXTURE_2D); if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4) }
    return t
  }
  // things: {mesh, m, col, mode, gloss, tex, lift, cast}
  const draw = (things, { V, S, L, D, soft, bg }) => {
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, SZ, SZ); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(B.p); gl.uniformMatrix4fv(B.u.S, false, S); gl.uniform1i(B.u.tex, 0); gl.activeTexture(gl.TEXTURE0)
    for (const t of things) if (t.cast !== false) { gl.uniform1f(B.u.cut, t.mode == 2 ? 1 : 0); if (t.tex) gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.uniformMatrix4fv(B.u.M, false, t.m); gl.bindVertexArray(t.mesh.vao); gl.drawElements(gl.TRIANGLES, t.mesh.n, gl.UNSIGNED_SHORT, 0) }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(...bg, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    const u = A.u; gl.useProgram(A.p); gl.uniformMatrix4fv(u.V, false, V); gl.uniformMatrix4fv(u.S, false, S); gl.uniform3fv(u.L, L); gl.uniform1f(u.D, D); gl.uniform1f(u.soft, soft); gl.uniform1i(u.tex, 0); gl.uniform1i(u.sh, 1)
    gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, depth); gl.activeTexture(gl.TEXTURE0)
    for (const t of things) { gl.uniformMatrix4fv(u.M, false, t.m); gl.uniform3fv(u.col, t.col); gl.uniform1f(u.mode, t.mode || 0); gl.uniform1f(u.gloss, t.gloss ?? .6); gl.uniform1f(u.lift, t.lift || 0); gl.uniform1f(u.rough, t.rough ?? 1); gl.uniform1f(u.size, t.size || 1); if (t.tex) gl.bindTexture(gl.TEXTURE_2D, t.tex); gl.bindVertexArray(t.mesh.vao); gl.drawElements(gl.TRIANGLES, t.mesh.n, gl.UNSIGNED_SHORT, 0) }
    gl.bindVertexArray(null)
  }
  return { gl, mesh, refill, drop, tex, draw, dropTex: t => t && gl.deleteTexture(t), end: () => gl.getExtension('WEBGL_lose_context')?.loseContext() }
}
