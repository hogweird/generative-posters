import { cell, makeGrid } from './grid.js'
import { Rng } from './rng.js'
import { h, render, type Child } from './svg.js'

export const WIDTH = 600
export const HEIGHT = 848

const WORDS = ['form', 'grid', 'sound', 'space', 'type', 'light', 'noise', 'order', 'signal', 'paper']
const COLORS = ['#e30613', '#111111', '#0047bb', '#f2b705', '#ffffff']

export function generate(seed: string): string {
  const rng = new Rng(seed)
  const body: Child[] = []

  const grid = makeGrid({ width: WIDTH, height: HEIGHT, cols: 6, rows: 8, margin: 40, gutter: 12 })

  // boxes snapped to the grid now instead of flying around
  const n = rng.int(3, 7)
  for (let i = 0; i < n; i++) {
    const cols = rng.int(1, 4)
    const rows = rng.int(1, 3)
    const c = cell(grid, rng.int(0, grid.cols - cols), rng.int(0, grid.rows - rows - 1), cols, rows)
    body.push(h('rect', { x: c.x, y: c.y, width: c.w, height: c.h, fill: rng.pick(COLORS) }))
  }

  const title = `${rng.pick(WORDS)} ${rng.pick(WORDS)}`
  body.push(h('text', { x: grid.inner.x, y: grid.inner.y + grid.inner.h, 'font-family': 'Inter, Helvetica, sans-serif', 'font-size': 80, 'font-weight': 700 }, title))

  return render(
    h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: WIDTH, height: HEIGHT, viewBox: `0 0 ${WIDTH} ${HEIGHT}` },
      h('rect', { width: WIDTH, height: HEIGHT, fill: '#f4f2ee' }),
      ...body,
    ),
  )
}
