import { FONTS } from '../fonts/faces.js'
import { capHeight, fitSize, measure } from '../measure.js'
import { BRUTAL } from '../palette.js'
import { h, rotate, translate, type Child } from '../svg.js'
import { text } from '../text.js'
import type { Style } from './types.js'

// Brutalism: the grid exists so it can be ignored. Oversized type bleeding off
// the edges, outlines, hard offset shadows, a serif that has no business being
// there, raw default-ish colours.

export const brutalism: Style = {
  name: 'brutalism',
  compose({ rng, width: W, height: H, copy }) {

    const pal = rng.pick(BRUTAL)
    const ink = pal.fg
    const hot = pal.accent
    const alt = pal.extra[0] ?? pal.fg
    const body: Child[] = []

    const words = copy.title.filter((w) => w !== '&' && w.toLowerCase() !== 'the')
    const giant = words.reduce((a, b) => (b.length > a.length ? b : a), words[0] ?? 'x').toUpperCase()
    const last = (words[words.length - 1] ?? giant).toUpperCase()

    // ---- slab: a big block, usually hanging off one side
    const slab = rng.chance(0.6)
    if (slab) {
      const sw = W * rng.float(0.45, 0.9)
      const sh = H * rng.float(0.2, 0.5)
      const sx = rng.chance(0.5) ? -W * 0.05 : W - sw + W * 0.05
      body.push(h('rect', { x: sx, y: rng.float(0, H - sh), width: sw, height: sh, fill: alt }))
    }

    // ---- the giant word
    const vertical = rng.chance(0.35)
    const outlined = rng.chance(0.25)
    const over = rng.float(1.08, 1.45)
    const gface = FONTS.archivo
    const paint = outlined ? { stroke: ink, strokeWidth: 2 } : { fill: ink }
    let gsize: number
    if (vertical) {
      gsize = Math.min(fitSize(giant, gface, H * over, -0.02), W * 0.5)
      const len = measure(giant, gface, gsize, -0.02)
      const left = rng.chance(0.5)
      const bx = left ? -gsize * 0.12 : W - capHeight(gface, gsize) + gsize * 0.12
      const by = -(len - H) * rng.float(0.2, 0.8)
      body.push(text(giant, { x: 0, y: 0, size: gsize, face: gface, tracking: -0.02, transform: `${translate(bx, by)} ${rotate(90)}`, ...paint }))
    } else {
      gsize = Math.min(fitSize(giant, gface, W * over, -0.03), H * 0.42)
      const len = measure(giant, gface, gsize, -0.03)
      const x = -(len - W) * rng.float(0.1, 0.9)
      const y = rng.float(0.3, 0.95) * H
      body.push(text(giant, { x, y, size: gsize, face: gface, tracking: -0.03, ...paint }))
    }

    // ---- repeated stack: outlines, one of them filled
    const rface = rng.pick([FONTS.archivo, FONTS.groteskBold, FONTS.bebas])
    const rsize = fitSize(last, rface, W * rng.float(0.45, 0.85))
    const reps = rng.int(3, 7)
    const filled = rng.int(0, reps - 1)
    const rx = rng.float(-0.08, 0.45) * W
    const ry = rng.float(0.05, 0.55) * H + capHeight(rface, rsize)
    for (let i = 0; i < reps; i++) {
      const y = ry + i * rsize * 0.82
      body.push(
        i === filled
          ? text(last, { x: rx, y, size: rsize, face: rface, fill: hot, stroke: ink, strokeWidth: 1.5 })
          : text(last, { x: rx, y, size: rsize, face: rface, stroke: ink, strokeWidth: 1.2 }),
      )
    }

    console.log('giant', giant, Math.round(gsize), vertical ? 'vertical' : '')

    return {
      background: pal.bg,
      body,
      meta: { palette: pal.name, giant },
    }
  },
}
