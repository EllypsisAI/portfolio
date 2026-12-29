// Sets one case as lines on the paper: where every word and box goes, and how the ink looks.
const INK = '#2b0d1c', RED = '#cf1f0c', MONO = 'ui-monospace, Menlo, monospace', BIG = 'Tanker, Impact, sans-serif'
const probe = document.createElement('canvas').getContext('2d')
const wrap = (text, font, w) => {
  probe.font = font; const out = []; let l = ''
  for (const word of text.split(' ')) { const t = l ? l + ' ' + word : word; if (l && probe.measureText(t).width > w) { out.push(l); l = word } else l = t }
  if (l) out.push(l); return out
}
const rand = s => () => (s = Math.imul(s ^ s >>> 15, 2246822519) + 0x9e3779b9 | 0, ((s ^ s >>> 13) >>> 0) / 4294967296)

export function compose(c, W, cases, tail = 0) {
  const pad = W > 380 ? 26 : 18, w = W - pad * 2, ops = [], lines = [], links = [], say = []
  const f = `500 16px ${MONO}`, fb = `700 16px ${MONO}`, small = `500 14px ${MONO}`, lh = 21
  let y = 14
  const line = (h, fn) => { ops.push([y, h, fn]); const n = Math.max(1, Math.round(h / 21)); for (let i = 0; i < n; i++) lines.push([y + h * i / n, y + h * (i + 1) / n]); y += h }
  const text = (g, s, x, base, font, col, right) => {
    g.font = font; g.fillStyle = col; let k = right ? x - g.measureText(s).width : x
    for (const ch of s) { g.globalAlpha = .84 + g.rnd() * .16; g.fillText(ch, k, base + (g.rnd() - .5) * .55); k += g.measureText(ch).width } g.globalAlpha = 1
  }
  const para = (s, font = f, col = INK, h = lh) => { say.push(s); for (const l of wrap(s, font, w)) line(h, (g, y) => text(g, l, pad, y + h * .74, font, col)) }
  const big = (s, px, col = INK) => { say.push(s); const font = `400 ${px}px ${BIG}`; for (const l of wrap(s, font, w)) line(px * 1.02, (g, y) => text(g, l, pad, y + px * .84, font, col)) }
  const rule = (two, gap = 9) => { y += gap; line(two ? 7 : 3, (g, y) => { g.fillStyle = INK; for (let x = pad; x < W - pad - 2; x += 6) { g.globalAlpha = .75 + g.rnd() * .25; g.fillRect(x, y, 4.4, 1.6); if (two) g.fillRect(x, y + 4.5, 4.4, 1.6) } g.globalAlpha = 1 }); y += gap }
  const boxes = (of, n, from = 0, neutral, least = 7) => {
    const per = of <= 30 ? of : [50, 40, 25, 20].find(p => of % p == 0 && w / (p + (Math.ceil(p / 10) - 1) * .6) >= least) || 20
    const step = of <= 30 ? 10 : per == 25 ? 5 : 10, gaps = Math.ceil(per / step) - 1, pitch = Math.min(17, w / (per + gaps * .6)), s = pitch * .76, tall = per >= 40 ? 1.5 : 1
    for (let r = 0; r < of / per; r++) line(pitch + s * (tall - 1) + (r % 5 == 4 && of > 100 ? 3 : 0), (g, y) => {
      for (let i = 0; i < per; i++) {
        const k = r * per + i; if (k >= of) break
        const x = pad + (i + Math.floor(i / step) * .6) * pitch, on = k >= from && k < from + n, jx = (g.rnd() - .5) * .5, jy = (g.rnd() - .5) * .5
        g.globalAlpha = .82 + g.rnd() * .18
        if (on) { g.fillStyle = INK; g.fillRect(x + jx, y + jy, s, s * tall) } else { const b = Math.max(.9, s * .11); g.strokeStyle = neutral ? INK : RED; g.lineWidth = b; g.strokeRect(x + b / 2 + jx, y + b / 2 + jy, s - b, s * tall - b) }
      } g.globalAlpha = 1 })
    y += 5
  }
  const T = cases.filter(x => x.tone == 'test'), M = cases.filter(x => x.tone == 'made'), all = T.length + M.length

  if (c.id == 'start') {
    const cramped = tail && tail < 100
    big('I don’t take AI’s word for it.', cramped ? 28 : W > 380 ? 46 : 40)
    if (!cramped) { y += 4; big('I built it and counted.', W > 380 ? 30 : 28, RED); y += 8 }
    if (!tail) { boxes(all, all, 0, true); para(`${all} things, one box each.`) }
  } else if (c.id == 'total') {
    big('Grand total', 42); y += 2
    const worst = T.filter(x => x.worst).map(x => ({ name: x.worst[0], total: x.worst[1] }))
    for (const [name, list] of [['Tested and counted', T], ['Where it broke', worst], ['Built', M]]) if (list.length) {
      rule(false, 4); para(name, fb)
      for (const { name = '', title, total } of list) { const label = name || title; probe.font = fb; const r = total && probe.measureText(label + total + '  ').width > w ? total.replace(' of ', '/') : total; say.push(label + (total ? ': ' + r : '')); line(lh + 2, (g, y) => { text(g, label, pad, y + lh * .8, f, INK); if (total) { text(g, r, W - pad, y + lh * .8, fb, INK, true); g.font = f; const a = pad + g.measureText(label).width + 8; g.font = fb; const b = W - pad - g.measureText(r).width - 6; g.fillStyle = INK; g.globalAlpha = .5; for (let i = b; i > a; i -= 8) g.fillRect(i - 2, y + lh * .74, 1.6, 1.6); g.globalAlpha = 1 } }) }
    }
    rule(true, 7); say.push(`Built or tested: ${all}`)
    line(44, (g, y) => { text(g, 'Built or tested', pad, y + 34, `400 28px ${BIG}`, INK); text(g, String(all), W - pad, y + 37, `400 44px ${BIG}`, INK, true) }); rule(true, 7)
    for (const x of cases) if (x.tone == 'plan') para(x.find, small, INK, 18)
  } else {
    para(c.title, fb); rule(false, 3); big(c.find, W > 380 ? 36 : 31); y += 7
    if (c.pic) { const px = 11, pw = c.pic[0].length; y += 6; c.pic.forEach(r => line(px, (g, y) => { for (let i = 0; i < pw; i++) if (r[i] == '#') { g.fillStyle = INK; g.globalAlpha = .8 + g.rnd() * .2; g.fillRect(pad + i * px, y, px * .8, px * .8) } g.globalAlpha = 1 })); y += 14 }
    para(c.setup); y += 9
    for (const [label, n, note, from] of c.rows || []) {
      const N = c.unit ? n + c.unit : n; say.push(`${label}: ${c.unit ? N : n + ' of ' + c.of}. ${note}`)
      probe.font = fb; const lw = probe.measureText(label).width; probe.font = `400 27px ${BIG}`; const nw = probe.measureText(String(N)).width; probe.font = small; const beside = note && lw + probe.measureText(note).width + nw + 18 < w
      line(24, (g, y) => { text(g, label, pad, y + 17, fb, INK); if (beside) text(g, note, pad + lw + 9, y + 17, small, INK); text(g, String(N), W - pad, y + 20, `400 27px ${BIG}`, INK, true) }); y += 2
      boxes(c.of, n, from, c.neutral, c.of * c.rows.length >= 300 ? 6 : 7)
      const keep = say.length; if (note && !beside) para(note, small, INK, 17); say.length = keep; y += 6
    }
    if (c.breaks) { rule(false, 3); para(c.breaksTitle || 'Where it breaks', fb); para(c.breaks) }
    if (c.links.length) {
      y += 12; probe.font = fb; const LH = 46, need = c.links.map(l => probe.measureText(l[0] + ' ↗').width + 28), side = need.length > 1 && need.reduce((a, b) => a + b + 10, -10) <= w
      const box = (g, x, y, bw, s) => { g.fillStyle = INK; g.globalAlpha = .96; g.fillRect(x, y, bw, LH); g.globalAlpha = 1; g.font = fb; g.fillStyle = '#fff'; g.fillText(s + ' ↗', x + 14, y + 29) }
      if (side) { const Y = y, sp = (w - 10 - need[0] - need[1]) / 2; let x = pad; c.links.forEach((l, i) => { const bw = need[i] + sp; links.push({ x, y: Y, w: bw, h: LH, t: l[0], url: l[1] }); x += bw + 10 }); line(LH, (g, y) => links.forEach(l => box(g, l.x, y, l.w, l.t))) }
      else for (const l of c.links) { links.push({ x: pad, y, w, h: LH, t: l[0], url: l[1] }); line(LH, (g, y) => box(g, pad, y, w, l[0])); y += 8 }
    }
  }
  const body = y; y += 26 + tail; const H = Math.ceil(y)
  const paint = (dpr, seed) => {
    const cv = document.createElement('canvas'); cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr); const g = cv.getContext('2d'); g.scale(dpr, dpr); g.rnd = rand(seed + 7)
    for (const [y, , fn] of ops) fn(g, y)
    // worn ribbon: faint pale streaks and specks, only where there is ink
    g.globalCompositeOperation = 'destination-out'; const r = rand(seed + 99)
    for (let i = 0; i < H * W / 260; i++) { g.globalAlpha = .1 + r() * .35; const s = .5 + r() * 1.1; g.fillRect(r() * W, r() * H, s, s) }
    for (let i = 0; i < H / 13; i++) { g.globalAlpha = .04 + r() * .12; g.fillRect(0, r() * H, W, .6 + r() * 1.6) }
    return cv
  }
  return { h: H, body, lines, links, paint, say: say.join(' ') }
}
