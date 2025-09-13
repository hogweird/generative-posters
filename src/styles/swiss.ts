import { FONTS } from '../fonts/faces.js'
import { colX, makeGrid, spanW, type Grid } from '../grid.js'
import { capHeight, fitLines, wrap } from '../measure.js'
import { SWISS } from '../palette.js'
import type { Rng } from '../rng.js'
import { h, rotate, translate, type Child } from '../svg.js'
import { applyCase, text, textBlock } from '../text.js'
import { RATIOS, typeScale } from '../type.js'
import type { Copy } from '../words.js'
import type { Style } from './types.js'

// Swiss / International style: one strict grid, flush-left ragged-right,
// one accent colour, a single geometric element, lots of air.

type Layout = 'bottom' | 'top' | 'vertical'
type Accent = 'circle' | 'bars' | 'block' | 'rules'

/** a rectangle of whole grid columns */
interface Region {
  col: number
  cols: number
  y0: number
  y1: number
}

/** glue words like "the" and "&" onto the next word instead of their own line */
export function headlineLines(words: string[]): string[] {
  const out: string[] = []
  let carry = ''
  for (const w of words) {
    if (w === '&' || w.toLowerCase() === 'the') {
      carry = carry ? `${carry} ${w}` : w
      continue
    }
    out.push(carry ? `${carry} ${w}` : w)
    carry = ''
  }
  if (carry) out.push(carry)
  return out
}

function colsFor(g: Grid, width: number): number {
  return Math.min(g.cols, Math.ceil((width + g.gutter) / (g.colWidth + g.gutter)))
}

export const swiss: Style = {
  name: 'swiss',
  compose({ rng, width: W, height: H, copy }) {
    const P = rng.fork('palette')
    const L = rng.fork('layout')
    const T = rng.fork('type')

    const base = P.pick(SWISS)
    const inverted = P.chance(0.2) && base.bg !== '#111111'
    const pal = inverted ? { ...base, bg: base.fg, fg: base.bg } : base

    const g = makeGrid({
      width: W,
      height: H,
      cols: L.pick([6, 8, 12]),
      rows: L.pick([8, 12, 16]),
      margin: W * L.pick([1 / 12, 1 / 14, 1 / 16]),
      gutter: W * L.pick([0.016, 0.02, 0.025]),
    })
    const scale = typeScale(10, T.pick([RATIOS.majorThird, RATIOS.perfectFourth, RATIOS.perfectFifth]))
    const layout = L.weighted<Layout>([
      ['bottom', 4],
      ['top', 3],
      ['vertical', 2],
    ])
    const accent = L.weighted<Accent>([
      ['circle', 4],
      ['bars', 2],
      ['block', 2],
      ['rules', 2],
    ])
    const caseMode = T.weighted<'lower' | 'upper' | 'asis'>([
      ['lower', 5],
      ['upper', 2],
      ['asis', 2],
    ])
    const face = T.chance(0.6) ? FONTS.interBold : FONTS.interBlack
    const tracking = caseMode === 'upper' ? -0.02 : -0.045
    const leading = caseMode === 'upper' ? 0.9 : 0.96
    const lines = headlineLines(copy.title).map((l) => applyCase(l, caseMode))

    const body: Child[] = []
    const { inner } = g
    let free: Region

    // ---- headline
    let size: number
    if (layout === 'vertical') {
      const maxBlock = spanW(g, Math.floor(g.cols / 2))
      size = Math.min(fitLines(lines, face, inner.h, tracking), maxBlock / (lines.length * leading))
      lines.forEach((l, i) => {
        const bx = inner.x + capHeight(face, size) + i * size * leading
        body.push(text(l, { x: 0, y: 0, size, face, fill: pal.fg, tracking, transform: `${translate(bx, inner.y + inner.h)} ${rotate(-90)}` }))
      })
      const used = capHeight(face, size) + (lines.length - 1) * size * leading + size * 0.25
      const col = Math.min(g.cols - 2, colsFor(g, used))
      free = { col, cols: g.cols - col, y0: inner.y, y1: inner.y + inner.h }
    } else {
      const headCols = L.chance(0.3) ? g.cols - Math.max(1, Math.round(g.cols / 6)) : g.cols
      size = Math.min(
        fitLines(lines, face, spanW(g, headCols), tracking),
        (inner.h * 0.55) / (lines.length * leading),
        H * 0.3,
      )
      const blockH = capHeight(face, size) + (lines.length - 1) * size * leading
      const first =
        layout === 'bottom' ? inner.y + inner.h - (lines.length - 1) * size * leading : inner.y + capHeight(face, size)
      body.push(...textBlock(lines, { x: inner.x, y: first, size, face, fill: pal.fg, tracking, leading }))
      free =
        layout === 'bottom'
          ? { col: 0, cols: g.cols, y0: inner.y, y1: inner.y + inner.h - blockH - g.gutter * 3 }
          : { col: 0, cols: g.cols, y0: inner.y + blockH + size * 0.3 + g.gutter * 2, y1: inner.y + inner.h }
    }

    // ---- split what's left between the info column and the accent
    const infoCols = Math.max(colsFor(g, 150), Math.round(free.cols * L.pick([1 / 3, 1 / 2])))
    let info: Region
    let acc: Region
    if (layout === 'vertical' || free.cols - infoCols < 2) {
      const infoH = (free.y1 - free.y0) * 0.38
      info = { ...free, y1: free.y0 + infoH }
      acc = { ...free, y0: free.y0 + infoH + g.gutter }
    } else if (L.chance(0.5)) {
      info = { ...free, cols: infoCols }
      acc = { ...free, col: free.col + infoCols, cols: free.cols - infoCols }
    } else {
      acc = { ...free, cols: free.cols - infoCols }
      info = { ...free, col: free.col + free.cols - infoCols, cols: infoCols }
    }

    body.push(...drawAccent(accent, acc, g, pal.accent, pal.fg, L))
    body.push(...drawInfo(info, g, copy, scale.step(1), scale.step(0), pal.fg))

    return {
      background: pal.bg,
      body,
      meta: {
        palette: pal.name + (inverted ? ' (inverted)' : ''),
        grid: `${g.cols}x${g.rows}`,
        ratio: scale.ratio.toFixed(3),
        layout,
        accent,
        headline: Math.round(size),
      },
    }
  },
}

function regionRect(r: Region, g: Grid) {
  return { x: colX(g, r.col), y: r.y0, w: spanW(g, r.cols), h: r.y1 - r.y0 }
}

function drawAccent(kind: Accent, r: Region, g: Grid, color: string, fg: string, L: Rng): Child[] {
  const box = regionRect(r, g)
  if (box.w <= 0 || box.h <= g.gutter * 2) return []
  switch (kind) {
    case 'circle': {
      const d = Math.min(box.w, box.h)
      const cx = L.chance(0.5) ? box.x + d / 2 : box.x + box.w - d / 2
      const cy = L.chance(0.6) ? box.y + d / 2 : box.y + box.h - d / 2
      return [h('circle', { cx, cy, r: d / 2, fill: color })]
    }
    case 'bars': {
      const n = L.int(3, 6)
      const out: Child[] = []
      let y = box.y
      for (let i = 0; i < n && y < box.y + box.h; i++) {
        const bh = Math.min(box.h / (n * 1.4) * (1 - i * 0.15), box.y + box.h - y)
        const cols = Math.max(1, r.cols - L.int(0, Math.floor(r.cols / 2)))
        out.push(h('rect', { x: box.x, y, width: spanW(g, cols), height: bh, fill: color }))
        y += bh + g.gutter
      }
      return out
    }
    case 'block': {
      const hh = box.h * L.float(0.5, 1)
      return [h('rect', { x: box.x, y: box.y, width: box.w, height: hh, fill: color })]
    }
    case 'rules': {
      const out: Child[] = []
      const step = g.rowHeight + g.gutter
      for (let y = box.y; y <= box.y + box.h; y += step) {
        out.push(h('line', { x1: box.x, y1: y, x2: box.x + box.w, y2: y, stroke: fg, 'stroke-width': 1 }))
      }
      out.push(h('rect', { x: box.x, y: box.y, width: box.w, height: g.gutter * 1.5, fill: color }))
      return out
    }
  }
}

function drawInfo(r: Region, g: Grid, copy: Copy, size: number, small: number, fg: string): Child[] {
  const x = colX(g, r.col)
  const width = spanW(g, r.cols)
  const lead = 1.3
  let y = r.y0 + capHeight(FONTS.interBold, size)
  const out: Child[] = []
  out.push(...textBlock(copy.info, { x, y, size, face: FONTS.interBold, fill: fg, leading: lead }))
  y += copy.info.length * size * lead + size * 0.6
  const sub = wrap(copy.subtitle, FONTS.inter, size, width)
  out.push(...textBlock(sub, { x, y, size, face: FONTS.inter, fill: fg, leading: lead }))
  out.push(text(copy.small, { x, y: r.y1, size: small, face: FONTS.inter, fill: fg, opacity: 0.8 }))
  return out
}
