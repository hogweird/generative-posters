import { STYLE_NAMES, STYLES, type StyleName } from './presets/index.js'
import { Rng } from './rng.js'
import { h, num, render } from './svg.js'
import { makeCopy } from './words.js'

// Poster size in svg units. 1:sqrt(2) so it scales to any A-format.
export const WIDTH = 600
export const HEIGHT = 848

export interface PosterOptions {
  seed: string | number
  /** leave out to let the seed pick one */
  style?: StyleName
  /** override the generated headline */
  title?: string
}

export interface Poster {
  seed: string
  style: StyleName
  width: number
  height: number
  svg: string
  meta: Record<string, string | number>
}

export function generate(opts: PosterOptions): Poster {
  const seed = String(opts.seed)
  const root = new Rng(seed)
  const style = opts.style ?? root.fork('style').pick(STYLE_NAMES)
  const rng = root.fork(style)
  const copy = makeCopy(rng.fork('copy'), { title: opts.title })
  const comp = STYLES[style].compose({ rng, width: WIDTH, height: HEIGHT, copy })

  const svg = render(
    h(
      'svg',
      {
        xmlns: 'http://www.w3.org/2000/svg',
        width: WIDTH,
        height: HEIGHT,
        viewBox: `0 0 ${num(WIDTH)} ${num(HEIGHT)}`,
        'data-seed': seed,
        'data-style': style,
      },
      h('rect', { width: WIDTH, height: HEIGHT, fill: comp.background }),
      ...comp.body,
    ),
  )
  return { seed, style, width: WIDTH, height: HEIGHT, svg, meta: { ...comp.meta, title: copy.title.join(' ') } }
}
