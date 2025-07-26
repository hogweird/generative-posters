import { FONTS, fontFamily } from './fonts/faces.js'
import { cell, makeGrid, spanW } from './grid.js'
import { capHeight, fitLines } from './measure.js'
import { SWISS } from './palette.js'
import { Rng } from './rng.js'
import { h, render, type Child } from './svg.js'
import { RATIOS, typeScale } from './type.js'
import { makeCopy } from './words.js'

export const WIDTH = 600
export const HEIGHT = 848

export function generate(seed: string): string {
  const rng = new Rng(seed)
  const pal = rng.pick(SWISS)
  const body: Child[] = []
  const grid = makeGrid({ width: WIDTH, height: HEIGHT, cols: 6, rows: 8, margin: 40, gutter: 12 })
  const scale = typeScale(10, rng.pick(Object.values(RATIOS)))
  const copy = makeCopy(rng)

  const n = rng.int(2, 5)
  for (let i = 0; i < n; i++) {
    const cols = rng.int(1, 4)
    const rows = rng.int(1, 3)
    const c = cell(grid, rng.int(0, grid.cols - cols), rng.int(0, grid.rows - rows - 2), cols, rows)
    body.push(h('rect', { x: c.x, y: c.y, width: c.w, height: c.h, fill: rng.chance(0.7) ? pal.accent : pal.fg }))
  }

  // headline fitted to the full width, one word per line, sitting on the bottom margin
  const face = FONTS.interBold
  const size = fitLines(copy.title, face, spanW(grid, grid.cols))
  const bottom = grid.inner.y + grid.inner.h
  copy.title.forEach((word, i) => {
    const y = bottom - (copy.title.length - 1 - i) * size * 0.92
    body.push(h('text', { x: grid.inner.x, y, 'font-family': fontFamily(face), 'font-weight': 700, 'font-size': size, fill: pal.fg }, word))
  })

  const info = scale.step(1)
  copy.info.forEach((line, i) => {
    const y = grid.inner.y + capHeight(face, info) + i * info * 1.3
    body.push(h('text', { x: grid.inner.x, y, 'font-family': fontFamily(FONTS.inter), 'font-size': info, fill: pal.fg }, line))
  })

  return render(
    h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: WIDTH, height: HEIGHT, viewBox: `0 0 ${WIDTH} ${HEIGHT}` },
      h('rect', { width: WIDTH, height: HEIGHT, fill: pal.bg }),
      ...body,
    ),
  )
}
