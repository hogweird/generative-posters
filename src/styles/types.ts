import type { Rng } from '../rng.js'
import type { Child } from '../svg.js'
import type { Copy } from '../words.js'

export const STYLE_NAMES = ['swiss', 'brutalism', 'bauhaus'] as const
export type StyleName = (typeof STYLE_NAMES)[number]

export interface StyleContext {
  rng: Rng
  width: number
  height: number
  copy: Copy
}

export interface Composition {
  background: string
  body: Child[]
  /** whatever the style decided, handy for debugging and the web page */
  meta: Record<string, string | number>
}

export interface Style {
  name: StyleName
  compose(ctx: StyleContext): Composition
}
