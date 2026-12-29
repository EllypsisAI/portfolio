// Every sound is noise shaped in code. sound('press') does nothing while the site is muted.
export function sounds(ctx) {
  const cache = new WeakMap(); let bus = null, ac = null
  const make = (a, len, f) => { const n = Math.ceil(a.sampleRate * len), b = a.createBuffer(1, n, a.sampleRate), d = b.getChannelData(0); let q = 0; for (let i = 0; i < n; i++) { q += ((Math.random() * 2 - 1) - q) * .55; d[i] = f(i / a.sampleRate, q) } return b }
  const kit = a => ({
    press: make(a, .09, (t, n) => n * Math.exp(-t * 260) * .8 + Math.sin(t * 2 * Math.PI * (150 - t * 600)) * Math.exp(-t * 60) * .5),
    up: make(a, .05, (t, n) => n * Math.exp(-t * 340) * .4 + Math.sin(t * 2 * Math.PI * 260) * Math.exp(-t * 120) * .16),
    line: make(a, .075, (t, n) => { const p = t % .0072; return n * Math.exp(-p * 700) * (t < .058 ? .55 : 0) + (t > .06 ? n * Math.exp(-(t - .06) * 300) * .5 : 0) }),
    feed: make(a, .03, (t, n) => n * Math.exp(-t * 220) * .3),
    tear: make(a, .34, (t, n) => n * (.35 + .65 * (Math.sin(t * 700 + t * t * 2600) > 0)) * Math.min(1, t * 30) * Math.exp(-t * 6) * .8),
    ding: make(a, 1.1, t => (Math.sin(t * 2 * Math.PI * 1760) + .5 * Math.sin(t * 2 * Math.PI * 4410)) * Math.exp(-t * 5) * .22),
  })
  const play = (name, vol = 1, rate = 1) => {
    const a = ctx.audio(); if (!a) return
    if (a != ac) { bus?.disconnect(); ac = a; bus = a.createGain(); bus.gain.value = .22; bus.connect(a.destination) }
    if (!cache.has(a)) cache.set(a, kit(a))
    const s = a.createBufferSource(), g = a.createGain(); s.buffer = cache.get(a)[name]; s.playbackRate.value = rate * (.96 + Math.random() * .08); g.gain.value = vol; s.connect(g).connect(bus); s.start()
  }
  play.end = () => { bus?.disconnect(); bus = ac = null }
  return play
}
