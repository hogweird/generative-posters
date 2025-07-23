import { Rng } from './rng.js'
import { h, render, type Child } from './svg.js'

export const WIDTH = 600
export const HEIGHT = 848

const WORDS = ['form', 'grid', 'sound', 'space', 'type', 'light', 'noise', 'order', 'signal', 'paper']
const COLORS = ['#e30613', '#111111', '#0047bb', '#f2b705', '#ffffff']

export function generate(seed: string): string {
  const rng = new Rng(seed)
  const body: Child[] = []

  for (let i = 0; i < rng.int(3, 8); i++) {
    body.push(
      h('rect', {
        x: rng.float(0, WIDTH * 0.8),
        y: rng.float(0, HEIGHT * 0.8),
        width: rng.float(40, 300),
        height: rng.float(40, 300),
        fill: rng.pick(COLORS),
      }),
    )
  }

  const title = `${rng.pick(WORDS)} ${rng.pick(WORDS)}`
  body.push(h('text', { x: 40, y: HEIGHT - 60, 'font-family': 'Inter, Helvetica, sans-serif', 'font-size': 80, 'font-weight': 700 }, title))

  return render(
    h('svg', { xmlns: 'http://www.w3.org/2000/svg', width: WIDTH, height: HEIGHT, viewBox: `0 0 ${WIDTH} ${HEIGHT}` },
      h('rect', { width: WIDTH, height: HEIGHT, fill: '#f4f2ee' }),
      ...body,
    ),
  )
}
