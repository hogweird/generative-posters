import { FONTS } from '../fonts/faces.js'
import { clipToRect, rotatedRect } from '../geom.js'
import { capHeight, fitLines, fitSize, measure } from '../measure.js'
import { BAUHAUS } from '../palette.js'
import type { Rng } from '../rng.js'
import { h, num, rotate, translate, type Child } from '../svg.js'
import { text } from '../text.js'
import type { Style } from './types.js'

// Bauhaus: a coarse grid of square modules, each holding one elementary shape
// (circle, half, quarter, triangle, square) in primaries, turned in 90° steps.
// Type is uppercase, condensed or very heavy, and sits in its own band.

type Tile = 'empty' | 'circle' | 'half' | 'quarter' | 'triangle' | 'square' | 'ring' | 'stripes'
type Band = 'top' | 'bottom' | 'side'

const TILES: [Tile, number][] = [
  ['empty', 3],
  ['circle', 2],
  ['half', 2],
  ['quarter', 3],
  ['triangle', 2],
  ['square', 1],
  ['ring', 1],
  ['stripes', 1],
  // ['cross', 1], looked like a pharmacy sign
]

function shape(kind: Tile, x: number, y: number, s: number, turn: number, color: string): Child {
  const cx = x + s / 2
  const cy = y + s / 2
  const t = turn ? rotate(turn * 90, cx, cy) : undefined
  switch (kind) {
    case 'empty':
      return null
    case 'circle':
      return h('circle', { cx, cy, r: s / 2, fill: color })
    case 'ring': {
      const sw = s * 0.14
      return h('circle', { cx, cy, r: s / 2 - sw / 2, fill: 'none', stroke: color, 'stroke-width': sw })
    }
    case 'half':
      return h('path', { d: `M${x} ${y + s}A${s / 2} ${s / 2} 0 0 1 ${x + s} ${y + s}Z`, fill: color, transform: t })
    case 'quarter':
      return h('path', { d: `M${x} ${y}L${x + s} ${y}A${s} ${s} 0 0 1 ${x} ${y + s}Z`, fill: color, transform: t })
    case 'triangle':
      return h('polygon', { points: `${x},${y} ${x + s},${y} ${x},${y + s}`, fill: color, transform: t })
    case 'square':
      return h('rect', { x, y, width: s, height: s, fill: color })
    case 'stripes': {
      const n = 4
      const bh = s / (n * 2 - 1)
      return h(
        'g',
        { transform: t },
        ...Array.from({ length: n }, (_, i) => h('rect', { x, y: y + i * bh * 2, width: s, height: bh, fill: color })),
      )
    }
  }
}

function pickColor(rng: Rng, colors: string[], avoid?: string): string {
  const options = colors.filter((c) => c !== avoid)
  return rng.pick(options.length ? options : colors)
}

export const bauhaus: Style = {
  name: 'bauhaus',
  compose({ rng, width: W, height: H, copy }) {
    const P = rng.fork('palette')
    const L = rng.fork('layout')
    const T = rng.fork('type')

    const pal = P.pick(BAUHAUS)
    const colors = [pal.accent, ...pal.extra, pal.fg]
    const margin = W * L.pick([0.06, 0.08, 0.1])
    const cols = L.pick([3, 4, 4, 5])
    const band = L.weighted<Band>([
      ['bottom', 3],
      ['top', 2],
      ['side', 2],
    ])
    // own stream so turning this on didn't reshuffle every existing seed
    const D = rng.fork('diagonal')
    const diagonal = band !== 'side' && D.chance(0.35)
    const body: Child[] = []

    // ---- tile area
    const barW = band === 'side' ? (W - margin * 2) / (cols + 1) : 0
    const barLeft = L.chance(0.5)
    const areaX = margin + (band === 'side' && barLeft ? barW : 0)
    const areaW = W - margin * 2 - barW
    const m = areaW / cols
    const bandH = band === 'side' ? H * 0.12 : H * L.float(0.2, 0.28)
    const rows = Math.max(1, Math.floor((H - margin * 2 - bandH) / m))
    const areaH = rows * m
    const areaY = band === 'top' ? H - margin - areaH : margin

    const taken = new Set<string>()
    // one big shape over 2x2 modules sometimes
    if (cols >= 3 && rows >= 3 && L.chance(0.45)) {
      const c = L.int(0, cols - 2)
      const r = L.int(0, rows - 2)
      const kind = L.pick<Tile>(['circle', 'quarter', 'half'])
      body.push(shape(kind, areaX + c * m, areaY + r * m, m * 2, L.int(0, 3), pickColor(L, colors)))
      for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]] as const) taken.add(`${c + dc},${r + dr}`)
    }

    let prev: string | undefined
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        if (taken.has(`${c},${r}`)) continue
        const kind = L.weighted(TILES)
        const x = areaX + c * m
        const y = areaY + r * m
        // tile with its own background now and then
        if (kind !== 'empty' && L.chance(0.3)) {
          const under = pickColor(L, colors, prev)
          body.push(h('rect', { x, y, width: m, height: m, fill: under }))
          body.push(shape(kind, x, y, m, L.int(0, 3), pickColor(L, [...colors, pal.bg], under)))
          prev = under
        } else {
          const color = pickColor(L, colors, prev)
          body.push(shape(kind, x, y, m, L.int(0, 3), color))
          prev = color
        }
      }
    }

    // ---- type
    const face = T.pick([FONTS.bebas, FONTS.archivo])
    const title = copy.title.join(' ').toUpperCase()
    const isize = T.float(10, 12)
    const iface = FONTS.groteskBold
    const info = copy.info.map((s) => s.toUpperCase())

    if (band === 'side') {
      const bx = barLeft ? margin : W - margin - barW
      const barColor = pickColor(T, colors.filter((c) => c !== pal.fg))
      body.push(h('rect', { x: bx, y: margin, width: barW * 0.86, height: areaH, fill: barColor }))
      const size = Math.min(fitSize(title, face, areaH * 0.92), barW * 0.7)
      body.push(
        text(title, {
          x: 0,
          y: 0,
          size,
          face,
          fill: pal.fg === barColor ? pal.bg : pal.fg,
          transform: `${translate(bx + barW * 0.43 + capHeight(face, size) / 2, margin + areaH * 0.96)} ${rotate(-90)}`,
        }),
      )
      const y = margin + areaH + isize * 2.2
      info.forEach((l, i) => {
        body.push(text(l, { x: margin + (i * (W - margin * 2)) / info.length, y, size: isize, face: iface, fill: pal.fg, tracking: 0.12 }))
      })
    } else if (diagonal) {
      // title on a sash running along the diagonal of the tile area
      const cx = areaX + areaW / 2
      const cy = areaY + areaH / 2
      const angle = (-Math.atan2(areaH, areaW) * 180) / Math.PI
      const len = Math.hypot(areaW, areaH)
      const size = Math.min(fitSize(title, face, len * 0.78), m * 0.85)
      const sashH = capHeight(face, size) + size * 0.55
      const sash = D.pick(colors)
      // the sash stops at the tile area, otherwise it runs over the info text
      const pts = clipToRect(rotatedRect(cx, cy, len * 2, sashH, angle), { x: areaX, y: areaY, w: areaW, h: areaH })
      body.push(
        h('polygon', { points: pts.map(([x, y]) => `${num(x)},${num(y)}`).join(' '), fill: sash }),
        text(title, {
          x: cx,
          y: cy + capHeight(face, size) / 2,
          size,
          face,
          fill: sash === pal.fg ? pal.bg : pal.fg,
          anchor: 'middle',
          transform: rotate(angle, cx, cy),
        }),
      )
      const bandTop = band === 'bottom' ? areaY + areaH + m * 0.25 : margin
      const sub = copy.subtitle.toUpperCase()
      const ssize = Math.min(fitSize(sub, iface, W - margin * 2, 0.06), isize * 2)
      body.push(text(sub, { x: margin, y: bandTop + capHeight(iface, ssize) + isize, size: ssize, face: iface, fill: pal.fg, tracking: 0.06 }))
      const iy = bandTop + ssize + isize * 3
      body.push(text(info.join('   /   '), { x: margin, y: iy, size: isize, face: iface, fill: pal.fg, tracking: 0.12 }))
      body.push(text(copy.number, { x: W - margin, y: iy, size: isize * 2.6, face: FONTS.archivo, fill: pal.accent, anchor: 'end' }))
    } else {
      const innerW = W - margin * 2
      const words = title.split(' ')
      const two = words.length > 1 && fitSize(title, face, innerW) < bandH * 0.42
      const lines = two ? [words.slice(0, Math.ceil(words.length / 2)).join(' '), words.slice(Math.ceil(words.length / 2)).join(' ')] : [title]
      const lead = face === FONTS.bebas ? 0.92 : 1
      const size = Math.min(fitLines(lines, face, innerW), (bandH * 0.62) / (lines.length * lead))
      const bandTop = band === 'bottom' ? areaY + areaH : margin
      let y = bandTop + (band === 'bottom' ? m * 0.25 : 0) + capHeight(face, size)
      for (const l of lines) {
        body.push(text(l, { x: margin, y, size, face, fill: pal.fg }))
        y += size * lead
      }
      // info in a row under the title, with the number pushed right
      const iy = Math.min(H - margin, y - size * lead + size * 0.35 + isize * 1.6)
      body.push(text(info.join('   /   '), { x: margin, y: iy, size: isize, face: iface, fill: pal.fg, tracking: 0.12 }))
      const nsize = isize * 2.6
      body.push(text(copy.number, { x: W - margin, y: iy, size: nsize, face: FONTS.archivo, fill: pal.accent, anchor: 'end' }))
      if (measure(info.join('   /   '), iface, isize, 0.12) > innerW - measure(copy.number, FONTS.archivo, nsize)) {
        // TODO: info row collides with the number on long venue names
      }
    }

    return {
      background: pal.bg,
      body,
      meta: { palette: pal.name, modules: `${cols}x${rows}`, band, diagonal: String(diagonal) },
    }
  },
}
