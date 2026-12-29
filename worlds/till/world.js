import cases from './cases.js'
import { compose } from './receipt.js'
import { engine, loft, bevel, keycap, knob, saw, mul, move, rotX, rotZ, rgb } from './gl.js'
import { sounds } from './sound.js'

const C = { table: '#e6d8c0', body: '#c4402c', dark: '#8b2a20', tray: '#7a231b', pink: '#f0c3ba', white: '#f4ebdd', yellow: '#f0b93a', blue: '#2f3f8f', ink: '#3a1512', paper: '#fdf9f1', steel: '#b9b2a8' }
const TONE = { test: [C.pink, C.ink], made: [C.white, C.ink], lead: [C.yellow, C.ink], total: [C.blue, '#fff'] }
const HOT = '1234567890abcdefg'
const SL = 34 // distance from the slot up to the line being printed

export default async function (root, ctx) {
  let dead = false
  root.innerHTML = `<style>
  :host{display:block}*{box-sizing:border-box;margin:0}
  .w{position:absolute;inset:0;overflow:hidden;overflow:clip;background:${C.table};font:500 16px/1.4 Switzer,Arial,sans-serif;color:${C.ink};user-select:none;-webkit-user-select:none}
  canvas.gl{position:absolute;inset:0;width:100%;height:100%;display:block}
  button{position:absolute;border:0;background:none;padding:0;color:transparent;font:600 15px Switzer,Arial,sans-serif;cursor:pointer;border-radius:14px;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
  button:focus-visible,a:focus-visible{outline:3px solid #fff;outline-offset:1px;box-shadow:0 0 0 7px ${C.blue}}
  .paper{position:absolute;overflow:hidden;overflow:clip;touch-action:none;cursor:grab;outline:0}.paper:active{cursor:grabbing}
  .paper:focus-visible{box-shadow:inset 0 0 0 3px ${C.blue}}
  .paper a{position:absolute;left:0;top:0;color:transparent;font-size:14px;overflow:hidden;-webkit-tap-highlight-color:transparent}
  @media(hover:hover){.paper a:hover{background:${C.blue}40}}
  .sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
  .flat button{background:${C.pink};color:${C.ink};box-shadow:0 5px 0 ${C.dark}}.flat{background:${C.body}}.flat .paper>canvas{position:absolute;left:0;bottom:-48px;width:100%}
  </style><div class="w"><canvas class="gl" aria-hidden="true"></canvas><h1 class="sr">AI in Accounting and Business</h1><p class="sr">A course at SDU, the University of Southern Denmark. The point: I don’t take AI’s word for it. I built it, counted, and saw where it breaks. Each key below prints one receipt, which is read aloud and stays as text at the end of this page.</p><div class="keys" role="group" aria-label="Keys of the calculator"></div><div class="paper" tabindex="0" role="region" aria-label="Paper tape. Arrow keys scroll it."></div><div class="sr" role="region" aria-label="Text of the latest receipt"><div aria-live="polite"></div></div></div>`
  const $ = s => root.querySelector(s), box = $('.w'), cv = $('canvas'), keysEl = $('.keys'), paperEl = $('.paper'), live = $('[aria-live]')
  await Promise.all(['40px Tanker', '600 20px Switzer', '500 20px Switzer'].map(f => document.fonts.load(f, 'Aé'))).catch(() => 0)

  const play = sounds(ctx), still = ctx.still
  let E = null; try { E = engine(cv) } catch (e) { console.warn('till: flat drawing instead of 3D', e) }
  if (!E) box.classList.add('flat')
  const timers = new Set(), later = (f, ms) => { const t = setTimeout(() => { timers.delete(t); f() }, ms); timers.add(t); return t }

  // ---- the computer that comes along: beside the keys when wide, seated on the machine when upright
  const guide = ctx.host, hostCss = guide?.el && document.createElement('style')
  const hostStyle = (land, short, w, W) => {
    if (!hostCss) return; guide.el.classList.add('till'); guide.el.append(hostCss)
    const btns = short ? 0 : 1
    hostCss.textContent = land
      ? `.host.till .bub{display:flex;align-items:center;gap:14px;max-width:${short ? W - 190 : 420}px;padding:${short ? 7 : 11}px 16px}.host.till .bub p{flex:1 1 auto}.host.till .bub div{flex:none;flex-direction:${btns ? 'column' : 'row'};margin:0}.host.till .bub button{min-height:44px}`
      : `.host.till{width:100vw;flex-direction:column-reverse;align-items:center;gap:12px}.host.till .bub{max-width:min(420px,calc(100vw - 28px))}.host.till .bub button{min-height:44px}`
  }

  // ---- state
  let W, H, G, dpr, raf = 0, last = 0
  let tape = [], T = 0, feed = 0, goal = null, vel = 0, job = null, falling = [], tilt = 0, tiltGoal = 0, busy = null, hover = null, first = true, seed = 1, spin = 0, headX = 0, sink = 0, sun = [0, 0], sunGoal = [0, 0], pan = 0, panGoal = 0, touched = false, ready = false, spoke = {}
  const tests = cases.filter(c => c.tone == 'test'), made = cases.filter(c => c.tone == 'made')
  const keys = [...[...tests, ...made].map((c, i) => ({ c, hot: HOT[i], label: c.key.split('|'), say: `${c.key.replace('|', ' ')}. ${c.tone == 'test' ? 'Tested and counted' : 'Built'}`, tone: c.tone })),
    { c: { id: 'total' }, hot: '=', label: ['Grand total'], say: 'Grand total, everything on one receipt', tone: 'total' }]
  const lead = keys[0]
  const tools = [{ id: 'tear', label: ['Tear off'], say: 'Tear off the paper', tool: true }, { id: 'feed', label: ['Feed'], say: 'Feed the paper', tool: true }]
  const all = [...keys, ...tools]
  all.forEach(k => {
    Object.assign(k, { z: 0, v: 0, down: false, hot: k.hot, lift: 0, done: false })
    const b = k.b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', k.say); if (k.hot) b.setAttribute('aria-keyshortcuts', k.hot); keysEl.append(b)
    b.onpointerdown = e => { if (e.button) return; k.down = true; play('press', k.tone == 'total' ? 1.3 : 1); kick() }
    b.onpointerup = b.onpointerleave = b.onpointercancel = () => { if (k.down) { k.down = false; play('up'); kick() } }
    b.onpointerenter = e => { if (e.pointerType == 'mouse') { hover = k; kick() } }
    b.addEventListener('pointerleave', () => { if (hover == k) { hover = null; kick() } })
    b.onclick = e => { if (!e.detail) tap(k); act(k, !e.detail) }
    if (!k.tool) b.onfocus = () => { if (panGoal && b.matches(':focus-visible')) look(0) }
  })
  const tap = k => { k.down = true; play('press'); kick(); later(() => { k.down = false; play('up', .7); kick() }, 90) }

  // ---- layout. World units are CSS pixels; the paper stands parallel to the screen so its print stays sharp.
  let things = [], paperMesh, own = [], ownTex = [], P = {}, pc = document.createElement('canvas'), pg = pc.getContext('2d'), paperTex
  const PV = new Float32Array(400 * 2 * 8), PI = (() => { const a = []; for (let i = 0; i < 399; i++) a.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2); return new Uint16Array(a) })()
  function layout() {
    W = box.clientWidth; H = box.clientHeight; if (!W || !H) return
    dpr = Math.min(2, devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr
    const land = W > H * 1.05, n = keys.length, tall = H > 560
    const hs = land ? 58 : 34, th = (land ? tall ? 11 : 14 : 13) * Math.PI / 180, c = Math.cos(th), s = Math.sin(th), D = Math.max(1500, Math.hypot(W, H) * 2.1)
    // the calculator is an object on a table: B = its edges on screen, with room around it
    const big0 = land && tall, bw0 = big0 ? Math.min(W * .75, H * 1.42, 1280) : W - 16, bh0 = big0 ? Math.min(H * .7, bw0 * .62) : 0
    const B = big0 ? { l: (W - bw0) / 2, r: (W + bw0) / 2, t: H * .54 - bh0 / 2, b: H * .54 + bh0 / 2 } : { l: 8, r: W - 8, t: land ? 8 : 54, b: H - 8 }, pad = big0 ? Math.round(bw0 * .045) : land ? 16 : 10
    const pw = Math.round(land ? big0 ? Math.max(300, Math.min(470, bw0 * .35)) : Math.max(300, W * .345) : Math.min(W - 44, 460))
    const hv = land ? (tall ? 74 : 58) : 60
    const n1 = tests.length, n2 = made.length + 1, short = land && !tall
    // two groups on one grid: the first key and the total grow to fill what is left over
    const fit = (w, h, min) => { let best = 1e9, c = 3; for (let q = 3; q <= 6; q++) { const r = Math.ceil(n1 / q) * 1.15 + Math.ceil(n2 / q), cw = w / q, m = Math.abs(Math.log(cw / (h / r) / 1.35)) + (cw < min ? 5 : 0); if (m < best) { best = m; c = q } } return c }
    const lab = land ? (tall ? 38 : 27) : 29, m = land ? (tall ? 13 : 7) : 6
    const colsP = fit(W - 48, 250, 72), rowsP = Math.ceil(n1 / colsP) + Math.ceil(n2 / colsP), kpH = land ? 0 : Math.min(rowsP * (W > 600 ? 96 : 60), Math.max(rowsP * 47, H * .34)) + 2 * lab + 4 * m + 16
    const slotY = Math.round(land ? B.b - hv - (big0 ? pad * .55 : 8) : H - kpH - hv - 12), left = land ? Math.round(B.l + pad + (big0 ? 34 : 30)) : Math.round((W - pw) / 2)
    const pcx = left + pw / 2 - W / 2, yTop = short ? 62 : land ? Math.max(24, B.t - H * .1) : H < 700 ? 126 : 142, strip = short ? 72 : 0
    const ys0 = H / 2 - slotY - hs * s, panMax = land ? 0 : Math.max(0, H - hv - 32 - slotY); let ys = ys0; const zs = -hs * c - 12
    const pr = (u, v, w) => { const Z = zs - v * s + w * c, k = D / (D - Z); return [W / 2 + u * k, H / 2 - (ys + v * c + w * s) * k, k] }
    const uv = (x, y, w) => { const q = H / 2 - y, v = (q * (D - zs - w * c) - D * (ys + w * s)) / (c * D - q * s); return [(x - W / 2) / pr(0, v, w)[2], v] }
    const deck = new Float32Array([1, 0, 0, 0, 0, c, -s, 0, 0, s, c, 0, 0, ys, zs, 1])
    const V = (() => { const n = D * .3, f = D * 2.2, a = (f + n) / (f - n), b = 2 * f * n / (f - n); return new Float32Array([2 * D / W, 0, 0, 0, 0, 2 * D / H, 0, 0, 0, 0, -a, -1, 0, 0, a * D - b, D]) })()
    const tex = c => { const t = E.tex(c); ownTex.push(t); return t }, mk = m => { const o = E.mesh(m); own.push(o); return o }
    own.forEach(E ? E.drop : () => 0); ownTex.forEach(t => E.dropTex(t)); own = []; ownTex = []; things = []
    const flatMax = slotY - yTop, canvasH = flatMax + panMax + 110
    const keepW = P.pw == pw
    P = { land, short, hs, c, s, D, pw, pcx, yTop, V, flat0: flatMax, flatMax, base: H / 2 - slotY, slotY, canvasH, panMax, still: [], cols: 1 }
    pc.width = pw * dpr; pc.height = canvasH * dpr

    // screen areas: keys, name plate, little display
    const kx0 = land ? left + pw + (big0 ? 34 + pad : 58) : B.l + 16, kx1 = B.r - (land ? big0 ? pad : 20 : 16)
    const ky0 = land ? big0 ? B.t + pad * .5 : strip + 4 : slotY + hv + 8, ky1 = B.b - (big0 ? pad * .7 : land ? 12 : 12)
    const kz0 = land ? (tall ? 34 : 18) : 16, [a0, vb] = uv(kx0, ky1, kz0), [a1, vt] = uv(kx0, ky0, 0), [b0] = uv(kx1, ky1, kz0), [b1] = uv(kx1, ky0, 0), uL = Math.max(a0, a1), uR = Math.min(b0, b1)
    const cols = land ? fit(uR - uL, vt - vb - 2 * lab - 4 * m, 74) : colsP, r1 = Math.ceil(n1 / cols), r2 = Math.ceil(n2 / cols)
    const gap = land && tall ? Math.max(7, Math.min(12, (uR - uL) / cols * .08)) : 6, cw = (uR - uL - gap * (cols - 1)) / cols, ch = (vt - vb - 9 - 2 * lab - 4 * m - gap * (r1 + r2 - 2)) / (r1 * 1.15 + r2), kz = Math.max(14, Math.min(36, ch * .28))
    const groups = []; let top = vt
    for (const [name, list, r, h] of [['Tested and counted', keys.slice(0, n1), r1, ch * 1.15], ['Built', keys.slice(n1), r2, ch]]) {
      const y1 = top - lab - m, spare = r * cols - list.length; let cell = 0
      for (const k of list) { const span = 1 + (k == lead || k.tone == 'total' ? spare : 0), q = cell % cols, row = Math.floor(cell / cols); cell += span; k.w = cw * span + gap * (span - 1); k.h = h; k.u = uL + q * (cw + gap) + k.w / 2; k.y = y1 - row * (h + gap) - h / 2; k.r = Math.min(22, Math.min(k.w, k.h) * .2); k.kz = kz; k.w0 = 2 }
      const y0 = y1 - r * h - (r - 1) * gap; groups.push({ name, list, top, y1, y0 }); top = y0 - m - 9
    }
    const bw = Math.min(118, (pw - 76) / 2), bh = land ? (short ? 44 : 48) : 48, by = -(hv + 2) / 2 - 3
    tools.forEach((k, i) => Object.assign(k, { w: bw, h: bh, u: pcx + (i ? 1 : -1) * (pw / 2 - bw / 2 - 6), y: by, r: 12, kz: 13, w0: hs }))
    // the real buttons lie exactly over the drawn keys, also while the view slides down along the paper
    P.slide = () => {
      const d = pan * panMax; ys = ys0 - d; deck[13] = ys; P.base = H / 2 - slotY - d; P.flatMax = flatMax + d; P.slotY = slotY + d; P.deck = deck
      all.forEach(k => {
        const p = [[-1, -1], [1, -1], [-1, 1], [1, 1]].flatMap(([a, b]) => [pr(k.u + a * k.w / 2, k.y + b * k.h / 2, k.w0 + k.kz)]), x = p.map(q => q[0]), y = p.map(q => q[1]), l = Math.min(...x), t = Math.min(...y)
        k.b.style.cssText = `left:${l}px;top:${t}px;width:${Math.max(...x) - l}px;height:${Math.max(...y) - t}px`
      })
      P.pt = yTop + 26; paperEl.style.cssText = `left:${left}px;top:${P.pt}px;width:${pw}px;height:${P.slotY - 48 - P.pt}px`
      for (const o of things) if (o.m && !o.fixed && !o.paper) o.m[13] = (o.y0 ??= o.m[13]) - d
      if (guide) { if (land) guide.place('top-right', short ? 14 : 24, short ? 9 : 20); else guide.place('bottom-left', 0, H - P.slotY - hv + 5) }
    }
    if (!E) all.forEach(k => k.b.textContent = k.label.join(' '))
    hostStyle(land, short, kx1 - kx0, W)
    if (E) {
      const at = (u, v, w) => mul(deck, move(u, v, w)), add = o => (things.push(o), o)
      const [tl, tv] = uv(B.l, B.t, 0), [tr] = uv(B.r, B.t, 0), bv = uv(0, B.b, 0)[1]
      const quad = { v: new Float32Array([-1, -1, 0, 0, 0, 1, 0, 0, 1, -1, 0, 0, 0, 1, 1, 0, 1, 1, 0, 0, 0, 1, 1, 1, -1, 1, 0, 0, 0, 1, 0, 1]), ix: new Uint16Array([0, 1, 2, 0, 2, 3]) }
      const plate = (w, h) => { const q = { v: quad.v.slice(), ix: quad.ix }; for (let i = 0; i < 4; i++) { q.v[i * 8] *= w / 2; q.v[i * 8 + 1] *= h / 2 } return mk(q) }
      add({ mesh: plate(W * 4, H * 4), m: at(0, 0, -74), col: rgb(C.table), gloss: 0, rough: 1.15, size: 1.4, cast: false })
      add({ mesh: mk(loft(tr - tl, tv - bv, big0 ? 46 : 26, bevel(-74, 0, 16), 12)), m: at((tl + tr) / 2, (tv + bv) / 2, 0), col: rgb(C.body), gloss: .06, rough: 1.2 })
      // a tray for each group, with the shade of every key baked in
      const tw = uR - uL + m * 2, tu = (uL + uR) / 2, tr2 = Math.min(30, lead.r + m)
      for (const { list, y0, y1 } of groups) {
        const thh = y1 - y0 + m * 2, tvv = (y0 + y1) / 2
        add({ mesh: mk(loft(tw + 14, thh + 14, tr2 + 7, [[0, 0], [.6, 3], [2, 5.4], [4.4, 6], [6, 4.5], [7.5, 1.5], [8, 1.2]], 10)), m: at(tu, tvv, 0), col: rgb(C.body), gloss: .06 })
        const tc = document.createElement('canvas'), q = .5; tc.width = tw * q; tc.height = thh * q; const g = tc.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, tc.width, tc.height)
        g.shadowColor = 'rgba(30,0,10,.9)'; g.fillStyle = '#5a4048'; for (const blur of [4, 11]) { g.shadowBlur = blur; for (const k of list) { g.beginPath(); g.roundRect((k.u - k.w / 2 - tu + tw / 2) * q, (thh / 2 - (k.y - tvv) - k.h / 2) * q, k.w * q, k.h * q, k.r * q); g.fill() } }
        add({ mesh: mk(loft(tw, thh, tr2, [[0, 1.6], [.1, 1.7], [2, 1.7]], 10)), m: at(tu, tvv, 0), col: rgb(C.tray), mode: 3, tex: tex(tc), gloss: .03 })
      }
      // housing, slot, tear edge, head
      const hw = pw + (land ? 66 : 14), hd = hv + 30, hc = -hv + hd / 2 - 2
      add({ mesh: mk(loft(hw, hd, 17, bevel(0, hs, 11, 2), 8)), m: at(pcx, hc, 0), col: rgb(C.dark), gloss: .08 })
      add({ mesh: mk(loft(pw + 14, 15, 6, [[0, hs + .5], [.1, hs + .6]])), m: at(pcx, 4, 0), col: rgb('#1c0209'), gloss: 0, cast: false })
      if (land) for (const d of [1, -1]) { const x = pcx + d * hw / 2; P['k' + d] = add({ mesh: mk(knob(Math.min(30, hs * .54), 24, 22)), m: null, col: rgb(C.pink), gloss: .1, at: [x, hc + 2, hs * .5], d }) }
      P.saw = add({ mesh: mk(saw(pw + 6, 8, 7)), m: move(pcx, P.base + 1, 5), col: rgb(C.steel), gloss: .3, rough: .4, cast: false })
      add({ mesh: mk(loft(pw + 6, 9, 2, [[0, 0], [.4, 5]])), m: move(pcx, P.base - 3, 0), col: rgb(C.steel), gloss: .3, rough: .4 })
      P.head = add({ mesh: mk(loft(58, 27, 6, bevel(0, 17, 5))), m: null, col: rgb(C.blue), gloss: .15 })
      // name plate and display
      const ink = (x0, x1, y0, y1, w, fn, o) => { const [l, vB] = uv(x0, y1, w), [r] = uv(x1, y1, w), vT = uv(x0, y0, w)[1], c = document.createElement('canvas'); c.width = (x1 - x0) * dpr; c.height = (y1 - y0) * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); fn(g, x1 - x0, y1 - y0); return { l, r, vB, vT, c, u: (l + r) / 2, v: (vB + vT) / 2, w: r - l, h: vT - vB } }
      // painted on the body: the name of the course, and a word above each group
      const F = px => `400 ${px}px Tanker, Impact, sans-serif`, big = big0, nx0 = big ? left : B.l + 14, nx1 = big ? left + pw : B.r - 14, small = H < 760, ny = big ? B.t + pad * (small ? .45 : .8) : B.t + 10
      const pl = short ? null : ink(nx0, nx1, ny, ny + (big ? pw * .42 : 40), 1, (g, w, h) => {
        g.fillStyle = '#fff'
        if (big) { const px = pw * (small ? .122 : .155); g.font = F(px); g.fillText('AI in Accounting', 0, px * .8); g.fillText('and Business', 0, px * 1.74); if (small) return; const sub = 'A course at the University of Southern Denmark', S = n => g.font = `600 ${n}px Switzer, Arial, sans-serif`; S(100); S(Math.min(20, (w - 6) / g.measureText(sub).width * 100)); g.fillText(sub, 1, px * 1.74 + 34) } // measured in the font that is really there, so it always fits
        else { g.font = F(100); const px = Math.min(27, w / g.measureText('AI in Accounting and Business').width * 98); g.font = F(px); g.textAlign = 'center'; g.fillText('AI in Accounting and Business', w / 2, 27) }
      })
      for (const { name, top } of groups) { const px = land ? (tall ? 25 : 18) : 19, w = 260, h = lab - 8, c = document.createElement('canvas'); c.width = w * dpr; c.height = h * dpr; const g = c.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = '#fff'; g.font = F(px); g.fillText(name, 2, h * .5 + px * .36); add({ mesh: plate(w, h), m: at(uL + w / 2 - m * .5, top - h / 2, .9), col: rgb(C.body), mode: 1, tex: tex(c), gloss: .08, cast: false }) }
      if (pl) add({ mesh: plate(pl.w, pl.h), m: at(pl.u, pl.v, .8), col: rgb(C.body), mode: 1, tex: tex(pl.c), gloss: .08, cast: false })
      // keys: one letter size for all, the biggest that fits the longest word
      { const g = pg; g.font = '400 100px Tanker, Impact, sans-serif'; P.px = Math.min(P.land ? 46 : 30, ...keys.filter(k => k != lead && k.tone != 'total').map(k => Math.min((k.w - (k.w > 100 ? 30 : 14)) / Math.max(...k.label.map(t => g.measureText(t).width)) * 100, (k.h - (k.h > 92 ? 40 : 14)) / k.label.length / .92))) }
      const shapes = new Map(); all.forEach(k => { const id = [k.w, k.h, k.kz].map(Math.round) + ''; if (!shapes.has(id)) shapes.set(id, mk(k.tool ? loft(k.w, k.h, k.r, bevel(0, k.kz, 5, 1)) : keycap(k.w, k.h, k.r, k.kz))); k.o = add({ mesh: shapes.get(id), m: null, col: rgb(k.tool ? C.white : TONE[tone(k)][0]), mode: 1, gloss: k.tool ? .05 : .09, rough: .8, tex: null }); cap(k) })
      if (!paperMesh) { paperMesh = E.mesh({ v: PV, ix: PI }, true); paperTex = E.tex(pc, null, false) }
      add({ mesh: paperMesh, m: move(0, 0, 0), col: rgb(C.paper), mode: 2, tex: paperTex, gloss: 0, rough: .35, paper: true })
      const LR = Math.hypot(W, H) * .56 + 60; P.LR = LR
    } else { paperEl.prepend(pc) }

    if (!keepW) { let y = LEAD(); tape.forEach(x => { x.m = compose(x.c, pw, cases, tail(x.c)); x.img = null; x.y = y; x.end = y + x.m.body; y += x.m.h; links(x) }); if (tape.length) { T = y; feed = Math.min(feed, T) } }
    job && finish(); if (P.land) pan = panGoal = 0; P.slide(); feed = Math.max(lo(), Math.min(T, feed)); kick()
  }
  const tone = k => k == lead && first && ready ? 'lead' : k.tone
  // upright, the computer sits on the machine and talks over the lower end of the paper, so that end stays blank
  const tail = c => P.land ? 0 : c.id == 'start' ? (H < 700 ? 24 : 0) : c.id == 'total' ? 170 : 0
  const LEAD = () => E ? 84 : 24
  const lo = () => Math.min(T, P.flatMax - SL + 40)

  // the words on a key cap; a short line appears once the key has been printed
  function cap(k) {
    const c = document.createElement('canvas'), w = k.w, h = k.h, col = k.tool ? (k.more ? '#fff' : C.ink) : TONE[tone(k)][1]; c.width = Math.ceil(w * dpr); c.height = Math.ceil(h * dpr)
    const g = c.getContext('2d'); g.scale(dpr, dpr); g.fillStyle = g.strokeStyle = col; g.textAlign = 'center'; g.textBaseline = 'alphabetic'
    const invite = k == lead && first && ready, L = !k.tool && w > h * 2.1 && (k == lead || k.tone == 'total') ? [k.label.join(' ')] : k.tone == 'total' ? k.label[0].split(' ') : k.label, top = 7
    const wideKey = !k.tool && (k == lead || k.tone == 'total') && L.length == 1; let px = k.tool ? 21 : wideKey ? Math.min(P.px * 1.3, h * (invite ? .36 : .42)) : P.px; const F = () => g.font = `400 ${px}px Tanker, Impact, sans-serif`; F()
    const wide = Math.max(...L.map(t => g.measureText(t).width)); const roomW = w - (w > 100 ? 26 : 14); if (wide > roomW) { px *= roomW / wide; F() }
    const lh = px * .92, y0 = top + (h - top - 7 - (invite ? 22 : 0) - lh * L.length) / 2 + px * .75; L.forEach((t, i) => g.fillText(t, w / 2, y0 + i * lh)); if (invite) { const f = g.font; g.font = '600 16px Switzer, Arial, sans-serif'; g.fillText('Start here', w / 2, y0 + (L.length - 1) * lh + 24); g.font = f }
    if (k.done) { g.beginPath(); g.roundRect(w / 2 - 12, h - (h > 92 ? 17 : 8), 24, 4, 2); g.fill() } // printed
    if (E) { k.o.tex = E.tex(c, k.t && E.gl.isTexture(k.t) ? k.t : null); k.t = k.o.tex; k.o.col = rgb(k.tool ? (k.more ? C.blue : C.white) : TONE[tone(k)][0]) }
  }

  // ---- printing
  function act(k, byKey) {
    touched = true
    if (k.id == 'tear') return tear(1)
    if (k.id == 'feed') { if (k.back) { look(0); if (byKey) (keys.find(k => !k.done) || keys.at(-1)).b.focus({ preventScroll: true }); return } return advance() }
    const again = job && job.s.c.id == k.c.id; if (job) finish(); if (again) return
    const was = first; first = false; k.done = true; if (was && k != lead) cap(lead); cap(k); guide?.quiet(); print(k.c)
  }
  // upright screens: slide down along the paper to read, and back up to the keys
  function look(to) { panGoal = P.land ? 0 : to; if (still) { pan = panGoal; P.slide() } kick(); if (!to && !P.land) later(after, 500) }
  const flatGoal = () => P.flat0 + panGoal * P.panMax
  function print(c) {
    clearTimeout(busy); const s = { c, m: compose(c, P.pw, cases, tail(c)), y: T || LEAD(), seed: seed++, img: null }; vel = 0; goal = null
    if (feed < T) feed = T
    tape.push(s); T = s.y + s.m.h; s.end = s.y + s.m.body; if (tape.length > 30) tape.shift()
    live.textContent = s.m.say
    job = { s, i: 0, t: 0, from: feed, dir: 1, per: Math.max(.022, Math.min(.075, 1.85 / s.m.lines.length)), beat: false }
    if (!P.land && c.id != 'start') look(1)
    if (still) finish(); kick()
  }
  function finish() {
    const s = job.s; job = null; feed = T; links(s); if (s.c.id == 'total') play('ding'); if (s.c.id != 'start') { last1 = s.c; if (P.land || s.c.id == 'total') later(after, P.land ? 700 : 1600) }
    // when the paper is longer than the window, wind it back so the case can be read from its title
    const want = s.y + flatGoal() - SL - (P.land ? 52 : H < 700 ? 38 : 48); if (s.c.id != 'start' && want + 16 < s.end) { if (still) feed = Math.max(want, lo()); else busy = later(() => { goal = Math.max(want, lo()); kick() }, 380) }
    kick()
  }
  function links(s) {
    s.a?.forEach(a => a.remove())
    s.a = s.m.links.map(l => { const a = document.createElement('a'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.t; a.style.width = l.w + 'px'; a.style.height = l.h + 'px'; a.draggable = false; a.onfocus = () => { paperEl.scrollTop = 0; if (a.matches(':focus-visible')) { const y = s.y + l.y + l.h, top = feed + SL - P.flatMax + 60; if (y > feed - 20 || y - l.h < top) { goal = Math.max(lo(), Math.min(T, y + 60)); kick() } } }; a.onclick = e => { if (moved) e.preventDefault() }; paperEl.append(a); return a })
  }
  function advance() {
    if (job) return finish()
    if (feed < T - 4) goal = Math.min(T, feed + (P.flatMax - SL) * .7); else { T += 40; goal = T }
    clearTimeout(busy); if (still) { feed = goal; goal = null } play('feed', 1.4); kick()
  }

  // ---- what the computer says: hello, what the first receipt meant, and the end
  let last1 = null
  const press = k => { tap(k); act(k) }
  const total = keys.at(-1), left1 = () => keys.filter(k => !k.done && k != total).length
  function intro() { if (!P.land) return; guide?.say('This is Sewar’s course, turned into a calculator. Each key prints what one test or build came to.', { buttons: [{ label: 'Print the first', do: () => press(lead) }] }) }
  function after() {
    if (dead || !guide || !last1 || job) return
    if (last1.id == 'total') { if (spoke.end) return; spoke.end = spoke.many = spoke.one = true; guide.mood('happy', 1600); return finale() }
    if (!spoke.one) { spoke.one = true; return guide.say(last1.neutral ? 'Sewar counted that one, and says how sure it is. Now pick any key you like.' : last1.tone == 'test' ? 'Each empty box is a mistake Sewar counted. Now pick any key you like.' : 'That one was built. The yellow and pink keys show what happened when Sewar counted.', {}) }
    if (!spoke.many && left1() <= keys.length - 5) { spoke.many = true; guide.say('Seen enough? Grand total puts it all on one receipt.', { buttons: [{ label: 'Print it', do: () => press(total) }] }) }
  }
  function finale() {
    const l = tests[0]?.links[0]
    guide.say('Build it, count, find where it breaks. Check Sewar’s counting yourself.', { buttons: [...(l ? [{ label: 'See the code', do: () => window.open(l[1], '_blank', 'noopener') }] : []), { label: 'Eject', do: () => ctx.eject() }] })
  }
  guide?.help(() => {
    if (first) return intro()
    if (panGoal) return guide.say('Drag the paper to read on. The keys are just below.', { buttons: [{ label: 'Show the keys', do: () => look(0) }] })
    if (last1?.id == 'total') return finale()
    if (tools[1].more) return guide.say('There is more paper. Drag it up, scroll, or press More.')
    guide.say(tape.length ? 'Press any key for its receipt. Pull the paper sideways to tear it off.' : 'Fresh paper. Press any key.', left1() ? { buttons: [{ label: 'Pick one for me', do: () => press(keys.find(k => !k.done)) }] } : {})
  })

  function tear(dir) {
    if (job) finish(); clearTimeout(busy); if (!tape.length && feed < 20) return
    play('tear', 1.2); draw()
    if (E && !still) {
      const c = document.createElement('canvas'); c.width = pc.width; c.height = pc.height; const g = c.getContext('2d'); g.drawImage(pc, 0, 0); g.globalCompositeOperation = 'destination-out'; g.scale(dpr, dpr); const y = P.canvasH - 8, w = P.pw; g.beginPath(); g.moveTo(0, P.canvasH + 5); for (let x = 0; x <= w; x += 7) { g.lineTo(x, y); g.lineTo(x + 3.5, y - 7) } g.lineTo(w, P.canvasH + 5); g.fill()
      falling.push({ mesh: E.mesh({ v: PV.slice(), ix: PI }), tex: E.tex(c, null, false), t: 0, dir, tilt, n: paperMesh.n }); falling.at(-1).mesh.n = paperMesh.n
    }
    tape.forEach(s => s.a?.forEach(a => a.remove())); tape = []; T = feed = 0; goal = null; vel = 0; tilt = tiltGoal = 0; live.textContent = 'Paper torn off.'; guide?.mood('wow', 1500); if (!P.land) look(0); kick()
  }

  // ---- the paper: a strip that stands up from the slot and rolls towards you
  function shape() {
    const free = feed + SL, { flatMax, base, pcx, pw, canvasH } = P, C0 = Math.min(74, free * .62), flat = Math.min(flatMax, free - C0), roll = free - flat
    const R = Math.min(P.land ? 44 : H < 700 ? 26 : 34, Math.sqrt(23 * 23 + roll * .5)), pts = []
    for (let i = 0; i <= 6; i++) { const s = Math.min(flat, i * 9), q = Math.max(0, 1 - s / 54); pts.push([base + s, -12 * q * q, -.32 * q, 1, s]) }
    pts.push([base + flat, 0, 0, 1, flat])
    let a = 0, s = 0, y = base + flat, z = 0; const st = .2
    while (s < roll && a < 19) { const r = R - a * .42, ds = Math.min(r * st, roll - s), da = ds / r; y += Math.cos(a + da / 2) * ds; z += Math.sin(a + da / 2) * ds; a += da; s += ds; pts.push([y, z, -Math.sin(a), Math.cos(a), flat + s]) }
    let j = 0; for (const [y, z, ny, nz, s] of pts) for (const e of [0, 1]) { PV[j] = pcx + (e - .5) * pw; PV[j + 1] = y; PV[j + 2] = z; PV[j + 3] = 0; PV[j + 4] = ny; PV[j + 5] = nz; PV[j + 6] = e; PV[j + 7] = s / canvasH; j += 8 }
    if (E) E.refill(paperMesh, PV, (pts.length - 1) * 6)
  }
  function ink() {
    const g = pg, w = P.pw, h = P.canvasH, off = Math.round((h - feed - SL) * dpr) / dpr
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h); g.fillStyle = C.paper; g.beginPath(); g.moveTo(0, h); g.lineTo(0, Math.max(-9, off + 7)); if (off > -9) for (let x = 0; x < w; x += 7) { g.lineTo(x + 3.5, off); g.lineTo(x + 7, off + 7) } else g.lineTo(w, -9); g.lineTo(w, h); g.fill()
    for (const s of tape) {
      const y = off + s.y; if (y > h || y + s.m.h < 0) { if (Math.abs(y) > 4000) s.img = null; continue }
      s.img ||= s.m.paint(dpr, s.seed)
      const cut = (y0, y1, x0, x1) => { if (y1 > y0 && x1 > x0) { const a = Math.round(y0 * dpr), b = Math.round(y1 * dpr); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(s.img, x0 * dpr, a, (x1 - x0) * dpr, b - a, x0 * dpr, Math.round(y * dpr) + a, (x1 - x0) * dpr, b - a); g.setTransform(dpr, 0, 0, dpr, 0, 0) } }
      if (job?.s != s) cut(0, s.m.h, 0, w)
      else { const L = s.m.lines[job.i]; if (L) { cut(0, L[0], 0, w); const x = Math.max(0, Math.min(w, headX)); job.on && (job.dir > 0 ? cut(L[0], L[1], 0, x) : cut(L[0], L[1], x, w)) } }
    }
    if (E) E.tex(pc, paperTex, false)
    for (const s of tape) s.m.links.forEach((l, i) => { const a = s.a?.[i]; if (!a) return; const y = P.slotY - (feed + SL - s.y - l.y) - P.pt; a.style.transform = `translate(${l.x}px,${y}px)`; a.style.visibility = y < -60 && !a.matches(':focus') && s != tape.at(-1) ? 'hidden' : '' })
  }

  function draw() {
    ink(); shape(); if (!E) return
    const { deck, V, pcx, base, D, LR } = P
    const l = [-.34 + sun[0] * .16, .56 + sun[1] * .12, .8], n = Math.hypot(...l), L = l.map(x => x / n)
    const r0 = Math.hypot(L[2], L[0]), r = [L[2] / r0, 0, -L[0] / r0], u = [L[1] * r[2] - L[2] * r[1], L[2] * r[0] - L[0] * r[2], L[0] * r[1] - L[1] * r[0]]
    const S = new Float32Array([r[0] / LR, u[0] / LR, -L[0] / 1700, 0, r[1] / LR, u[1] / LR, -L[1] / 1700, 0, r[2] / LR, u[2] / LR, -L[2] / 1700, 0, 0, 0, 0, 1])
    all.forEach(k => { k.o.m = mul(deck, move(k.u, k.y, k.w0 - k.z * k.kz * .52)); k.o.lift = k.lift })
    for (const d of [1, -1]) if (P['k' + d]) { const o = P['k' + d], [x, y, z] = o.at; o.m = mul(mul(deck, move(x, y, z)), rotX(-spin)); if (d < 0) { const a = o.m; for (let i = 0; i < 3; i++) a[i] *= -1 } }
    P.head.m = move(pcx - P.pw / 2 + Math.max(24, Math.min(P.pw - 24, headX)), base + 19 - sink * 34, 3 - sink * 30)
    const paper = things.find(t => t.paper), piv = move(pcx, base, 0), back = move(-pcx, -base, 0); paper.m = mul(mul(piv, rotZ(tilt)), back); paper.mesh = paperMesh
    const list = things.filter(t => t != P.head || sink < .9)
    for (const f of falling) { const t = f.t, mid = P.flatMax * .45, y = 60 * Math.min(1, t * 6) - 1500 * t * t * .9, x = f.dir * (60 * t + 90 * t * t) + Math.sin(t * 5) * 14; f.m = mul(mul(mul(mul(piv, move(x, y + mid, 60 + 180 * t)), rotZ(f.tilt - f.dir * (.05 + t * .55))), rotX(-Math.min(1, t * 1.4) * .75 - Math.sin(t * 6) * .12)), mul(move(0, -mid, 0), back)); list.push({ mesh: f.mesh, m: f.m, col: rgb(C.paper), mode: 2, tex: f.tex, gloss: 0, rough: .35 }) }
    E.draw(list, { V, S, L, D, soft: (P.land ? 24 : 13) / (2 * LR), bg: [.9, .85, .75] })
  }

  // ---- one clock for everything; it stops when nothing moves
  function frame(now) {
    raf = 0; if (dead || !P.pw) return
    const dt = Math.min(.04, (now - last) / 1000 || .016); last = now; let on = false
    if (job) {
      on = true; sink *= Math.exp(-dt * 40); let left = dt
      while (job && left > 0) {
        const j = job, L = j.s.m.lines[j.i]; if (!L) { finish(); break }
        const f = j.per * .34, a = Math.min(left, j.per - j.t); j.t += a; left -= a
        if (j.t < f) { feed = j.from + (L[1] + j.s.y - j.from) * (j.t / f); j.on = false }
        else { feed = L[1] + j.s.y; if (!j.on) { j.on = true; if (!j.skip) play('line', .55, 1.05); j.skip = !j.skip && j.per < .045 } const q = (j.t - f) / (j.per - f); headX = (j.dir > 0 ? q : 1 - q) * P.pw }
        if (j.t >= j.per - 1e-5) { j.from = feed; j.t = 0; j.i++; j.on = false; j.dir *= -1 }
      }
    } else if (!drag) {
      if (goal != null) { const d = goal - feed; feed += d * (1 - Math.exp(-dt * 9)); if (Math.abs(d) < .4) { feed = goal; goal = null } on = true }
      else if (Math.abs(vel) > 4) { feed += vel * dt; vel *= Math.exp(-dt * 3.4); on = true; const m = lo(); if (feed < m || feed > T) { feed = Math.max(m, Math.min(T, feed)); vel = 0 } } else vel = 0
      if (sink < .998) { sink += (1 - sink) * (1 - Math.exp(-dt * 9)); on = true }
      if (Math.abs(headX - 24) > .5) { headX += (24 - headX) * (1 - Math.exp(-dt * 10)); on = true }
    }
    if (Math.abs(panGoal - pan) > .0005) { const d = (panGoal - pan) * (1 - Math.exp(-dt * 8)); pan += d; if (Math.abs(panGoal - pan) < .002) pan = panGoal; P.slide(); on = true }
    spin = feed / 30
    if (Math.abs(tilt - tiltGoal) > .0005) { tilt += (tiltGoal - tilt) * (1 - Math.exp(-dt * 16)); on = true } else tilt = tiltGoal
    for (const k of all) { const want = k.down ? 1 : k.dip || (hover == k ? -.1 : 0); for (let i = 0; i < 10; i++) { k.v += ((want - k.z) * 1500 - k.v * 52) * dt / 10; k.z += k.v * dt / 10 } if (Math.abs(k.v) > .01 || Math.abs(want - k.z) > .002) on = true; else k.z = want; const wl = (hover == k ? .07 : 0) + (k.glow || 0); if (Math.abs(wl - k.lift) > .003) { k.lift += (wl - k.lift) * Math.min(1, dt * 12); on = true } }
    for (const f of falling) { f.t += dt; on = true } const gone = falling.filter(f => f.t > 1.5); gone.forEach(f => { E.drop(f.mesh); E.dropTex(f.tex) }); falling = falling.filter(f => f.t <= 1.5)
    for (const i of [0, 1]) if (Math.abs(sunGoal[i] - sun[i]) > .004) { sun[i] += (sunGoal[i] - sun[i]) * Math.min(1, dt * 6); on = true }
    const f = tools[1], more = !job && goal == null && feed + 16 < (tape.at(-1)?.end ?? 0), back = !more && panGoal == 1
    if (!job && goal == null && (more != !!f.more || back != !!f.back)) { f.more = more || back; f.back = back; f.label = [more ? 'More ↓' : back ? 'Keys ↑' : 'Feed']; f.b.setAttribute('aria-label', more ? 'More of this receipt' : back ? 'Back to the keys' : 'Feed the paper'); if (E) cap(f); else f.b.textContent = f.label[0] }
    draw(); if (on) kick(true)
  }
  const kick = go => { if (raf || dead) return; if (!go) last = performance.now() - 16; raf = requestAnimationFrame(frame) }

  // ---- hands: drag the paper up and down, pull it sideways to tear
  let drag = null, moved = false
  const scroll = d => { if (job) finish(); clearTimeout(busy); goal = null; feed = Math.max(lo(), Math.min(T, feed + d)); kick() }
  paperEl.onpointerdown = e => { if (e.button) return; moved = false; if (job) finish(); clearTimeout(busy); goal = null; vel = 0; drag = { x: e.clientX, y: e.clientY, ly: e.clientY, t: e.timeStamp, id: e.pointerId, mode: 0 } }
  paperEl.onpointermove = e => {
    if (!drag || e.pointerId != drag.id) return; const dx = e.clientX - drag.x, dy = e.clientY - drag.y
    if (!drag.mode && Math.hypot(dx, dy) > 7) { drag.mode = Math.abs(dx) > Math.abs(dy) * 1.5 ? 2 : 1; moved = true; drag.ly = e.clientY; paperEl.setPointerCapture(drag.id) }
    if (drag.mode == 1) { const d = drag.ly - e.clientY, dt = Math.max(4, e.timeStamp - drag.t); feed = Math.max(lo(), Math.min(T, feed + d)); vel = vel * .6 + d / dt * 1000 * .4; drag.ly = e.clientY; drag.t = e.timeStamp; kick() }
    if (drag.mode == 2) { tiltGoal = -Math.sign(dx) * (1 - Math.exp(-Math.abs(dx) / 260)) * .3; kick(); if (Math.abs(dx) > Math.min(130, W * .28)) { drag = null; tear(Math.sign(dx)) } }
  }
  const drop = e => { if (!drag || e.pointerId != drag.id) return; if (e.timeStamp - drag.t > 90 || still) vel = 0; tiltGoal = 0; drag = null; kick() }
  paperEl.onpointerup = paperEl.onpointercancel = drop
  paperEl.onscroll = () => { paperEl.scrollTop = 0 }
  const wheel = e => { if (e.ctrlKey) return; e.preventDefault(); if (tape.length) scroll(e.deltaY * (e.deltaMode ? 20 : 1)) }
  box.addEventListener('wheel', wheel, { passive: false })
  box.onpointermove = e => { if (e.pointerType != 'mouse' || still) return; sunGoal = [e.clientX / W * 2 - 1, 1 - e.clientY / H * 2]; kick() }
  const key = e => {
    if (e.metaKey || e.ctrlKey || e.altKey || dead) return
    const el = root.activeElement, i = keys.findIndex(k => k.b == el), a = e.key
    if (!el) return
    if (i >= 0 && a.startsWith('Arrow')) {
      const k = keys[i], dx = { ArrowLeft: -1, ArrowRight: 1 }[a] || 0, dy = { ArrowUp: 1, ArrowDown: -1 }[a] || 0
      const to = dx ? keys[i + dx] : keys.filter(o => (o.y - k.y) * dy > 5).sort((p, q) => Math.abs(p.y - k.y) * 9 + Math.abs(p.u - k.u) - Math.abs(q.y - k.y) * 9 - Math.abs(q.u - k.u))[0]
      to?.b.focus(); e.preventDefault(); return
    }
    const pg = P.flatMax * .7, d = { ArrowUp: -60, ArrowDown: 60, PageUp: -pg, PageDown: pg, Home: -1e6, End: 1e6 }[a]
    if (d) { if (tape.length) { if (job) finish(); clearTimeout(busy); goal = Math.max(lo(), Math.min(T, (goal ?? feed) + d)); if (still) { feed = goal; goal = null } kick() } e.preventDefault(); return }
    if (e.repeat) return
    const k = a == 'Delete' || a == 'Backspace' ? tools[0] : keys.find(k => k.hot == a.toLowerCase()); if (k) { tap(k); act(k, true) }
  }
  document.addEventListener('keydown', key)
  const lost = e => { e.preventDefault(); if (!dead) { E = null; box.classList.add('flat'); layout() } }
  cv.addEventListener('webglcontextlost', lost)
  const ro = new ResizeObserver(() => { if (!dead && (box.clientWidth != W || box.clientHeight != H)) layout() })

  layout(); ro.observe(box)
  // the computer says what this is, the paper prints its line, and then one key asks to be pressed
  const begin = () => { if (dead) return; print({ id: 'start' }); later(() => { ready = true; if (first) cap(lead) }, still ? 0 : 1500); later(pulse, 1700) }
  const asked = keys.find(k => k.c.id == ctx.start); if (asked) later(() => { if (!touched) { tap(asked); act(asked) } }, 1200)
  // the first key keeps nodding; after a while of nothing it presses itself, to show how it works
  let waited = 0
  const pulse = () => { if (!first) { lead.glow = lead.dip = 0; return kick() } if (!document.hidden) { if (++waited > 9 && !touched) { tap(lead); return act(lead) } if (!still) { lead.glow = .12; lead.dip = .4; kick(); later(() => { lead.glow = lead.dip = 0; kick() }, 320) } } later(pulse, 2400) }
  if (guide?.open && ctx.first !== false) guide.open(['This is a calculator.', 'Each key is something Sewar built or tested with AI.', 'Press one, and it prints what happened.'], [{ label: 'Show me' }]).then(() => later(begin, 250)); else { begin(); intro() }

  return () => {
    if (dead) return; dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); ro.disconnect(); document.removeEventListener('keydown', key); cv.removeEventListener('webglcontextlost', lost); play.end(); hostCss?.remove(); guide?.el?.classList.remove('till'); E?.end(); tape = []; root.replaceChildren()
  }
}
