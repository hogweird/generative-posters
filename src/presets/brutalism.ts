import { FONTS } from '../fonts/faces.js'
import { capHeight, fitSize, measure, wrap } from '../measure.js'
import { BRUTAL } from '../palette.js'
import { h, rotate, translate, type Child } from '../svg.js'
import { text, textBlock } from '../text.js'
import type { Style } from './types.js'

// Brutalism: the grid exists so it can be ignored. Oversized type bleeding off
// the edges, outlines, hard offset shadows, a serif that has no business being
// there, raw default-ish colours.

export const brutalism: Style = {
  name: 'brutalism',
  compose({ rng, width: W, height: H, copy }) {
    const P = rng.fork('palette')
    const L = rng.fork('layout')
    const T = rng.fork('type')

    const pal = P.pick(BRUTAL)
    const ink = pal.fg
    const hot = pal.accent
    const alt = pal.extra[0] ?? pal.fg
    const body: Child[] = []

    const words = copy.title.filter((w) => w !== '&' && w.toLowerCase() !== 'the')
    const giant = words.reduce((a, b) => (b.length > a.length ? b : a), words[0] ?? 'x').toUpperCase()
    const last = (words[words.length - 1] ?? giant).toUpperCase()

    // ---- slab: a big block, usually hanging off one side
    const slab = L.chance(0.6)
    if (slab) {
      const sw = W * L.float(0.45, 0.9)
      const sh = H * L.float(0.2, 0.5)
      const sx = L.chance(0.5) ? -W * 0.05 : W - sw + W * 0.05
      body.push(h('rect', { x: sx, y: L.float(0, H - sh), width: sw, height: sh, fill: alt }))
    }

    // ---- the giant word
    const vertical = L.chance(0.35)
    const outlined = T.chance(0.25)
    const over = L.float(1.08, 1.45)
    const gface = FONTS.archivo
    const paint = outlined ? { stroke: ink, strokeWidth: 2 } : { fill: ink }
    let gsize: number
    if (vertical) {
      gsize = Math.min(fitSize(giant, gface, H * over, -0.02), W * 0.5)
      const len = measure(giant, gface, gsize, -0.02)
      const left = L.chance(0.5)
      const bx = left ? -gsize * 0.12 : W - capHeight(gface, gsize) + gsize * 0.12
      const by = -(len - H) * L.float(0.2, 0.8)
      body.push(text(giant, { x: 0, y: 0, size: gsize, face: gface, tracking: -0.02, transform: `${translate(bx, by)} ${rotate(90)}`, ...paint }))
    } else {
      gsize = Math.min(fitSize(giant, gface, W * over, -0.03), H * 0.42)
      const len = measure(giant, gface, gsize, -0.03)
      const x = -(len - W) * L.float(0.1, 0.9)
      const y = L.float(0.3, 0.95) * H
      body.push(text(giant, { x, y, size: gsize, face: gface, tracking: -0.03, ...paint }))
    }

    // ---- repeated stack: outlines, one of them filled
    const rface = T.pick([FONTS.archivo, FONTS.groteskBold, FONTS.bebas])
    const rsize = fitSize(last, rface, W * L.float(0.45, 0.85))
    const reps = L.int(3, 7)
    const filled = L.int(0, reps - 1)
    const rx = L.float(-0.08, 0.45) * W
    const ry = L.float(0.05, 0.55) * H + capHeight(rface, rsize)
    for (let i = 0; i < reps; i++) {
      const y = ry + i * rsize * 0.82
      body.push(
        i === filled
          ? text(last, { x: rx, y, size: rsize, face: rface, fill: hot, stroke: ink, strokeWidth: 1.5 })
          : text(last, { x: rx, y, size: rsize, face: rface, stroke: ink, strokeWidth: 1.2 }),
      )
    }

    // ---- info box with a hard shadow
    const iface = FONTS.groteskBold
    const isize = L.float(12, 17)
    const ilines = [...copy.info, `no. ${copy.number}`].map((s) => s.toUpperCase())
    const pad = isize * 0.8
    const boxW = Math.max(...ilines.map((l) => measure(l, iface, isize, 0.04))) + pad * 2
    const boxH = (ilines.length - 1) * isize * 1.25 + capHeight(iface, isize) + pad * 2
    const bx = L.float(0.04, 0.96) * (W - boxW)
    const by = L.float(0.04, 0.9) * (H - boxH)
    const d = L.int(6, 14)
    const border = L.int(3, 6)
    body.push(
      h('rect', { x: bx + d, y: by + d, width: boxW, height: boxH, fill: ink }),
      h('rect', { x: bx, y: by, width: boxW, height: boxH, fill: hot, stroke: ink, 'stroke-width': border }),
      ...textBlock(ilines, { x: bx + pad, y: by + pad + capHeight(iface, isize), size: isize, face: iface, fill: ink, tracking: 0.04, leading: 1.25 }),
    )

    // ---- a serif that shouldn't be here
    const serif = T.chance(0.7)
    if (serif) {
      const ssize = L.float(26, 44)
      const lines = wrap(copy.subtitle, FONTS.playfairItalic, ssize, W * 0.62)
      const sx = L.float(0.02, 0.3) * W
      const sy = L.float(0.08, 0.7) * H
      body.push(
        h('g', { transform: rotate(L.float(-7, 7), sx, sy) }, ...textBlock(lines, { x: sx, y: sy, size: ssize, face: FONTS.playfairItalic, fill: ink, leading: 1.05 })),
      )
    }

    // ---- barcode
    if (L.chance(0.6)) {
      const bh = L.float(36, 80)
      const y0 = L.chance(0.5) ? H - bh - L.float(10, 40) : L.float(10, 40)
      let x = L.float(0.05, 0.6) * W
      const end = Math.min(W - 10, x + L.float(110, 220))
      while (x < end) {
        const sw = L.int(1, 6)
        body.push(h('rect', { x, y: y0, width: sw, height: bh, fill: ink }))
        x += sw + L.int(1, 5)
      }
    }

    // ---- data strip along the top or bottom edge
    const strip = `${copy.small} -> ${copy.info[2]} -> ${copy.info[0]}`.toUpperCase()
    const top = L.chance(0.5)
    const sy = top ? 18 : H - 10
    body.push(
      h('rect', { x: 0, y: top ? 0 : H - 26, width: W, height: 26, fill: ink }),
      text(strip, { x: 10, y: sy, size: 10, face: FONTS.grotesk, fill: pal.bg, tracking: 0.08 }),
    )

    // ---- grain over everything, photocopy look
    body.push(
      h(
        'filter',
        { id: 'grain', x: 0, y: 0, width: '100%', height: '100%' },
        h('feTurbulence', { type: 'fractalNoise', baseFrequency: 0.9, numOctaves: 3, stitchTiles: 'stitch' }),
        h('feColorMatrix', { values: '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.35 0' }),
      ),
      h('rect', { width: W, height: H, filter: 'url(#grain)' }),
    )

    return {
      background: pal.bg,
      body,
      meta: {
        palette: pal.name,
        giant,
        vertical: String(vertical),
        outlined: String(outlined),
        reps,
        serif: String(serif),
        slab: String(slab),
      },
    }
  },
}
