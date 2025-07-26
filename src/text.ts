import { fontFamily, type Face } from './fonts/faces.js'
import { h, type Attrs, type SvgNode } from './svg.js'

export interface TextOptions {
  x: number
  y: number
  size: number
  face: Face
  fill?: string
  /** letter-spacing in em */
  tracking?: number
  anchor?: 'start' | 'middle' | 'end'
  transform?: string
  stroke?: string
  strokeWidth?: number
  opacity?: number
}

export function text(str: string, o: TextOptions): SvgNode {
  const a: Attrs = {
    x: o.x,
    y: o.y,
    'font-family': fontFamily(o.face),
    'font-size': o.size,
    'font-weight': o.face.weight !== 400 ? o.face.weight : undefined,
    'font-style': o.face.style === 'italic' ? 'italic' : undefined,
    'letter-spacing': o.tracking ? o.tracking * o.size : undefined,
    'text-anchor': o.anchor && o.anchor !== 'start' ? o.anchor : undefined,
    fill: o.fill ?? (o.stroke ? 'none' : undefined),
    stroke: o.stroke,
    'stroke-width': o.stroke ? (o.strokeWidth ?? 1) : undefined,
    opacity: o.opacity,
    transform: o.transform,
  }
  return h('text', a, str)
}

/** lines stacked downwards from the first baseline at y */
export function textBlock(lines: string[], o: TextOptions & { leading: number }): SvgNode[] {
  return lines.map((l, i) => text(l, { ...o, y: o.y + i * o.size * o.leading }))
}

export function applyCase(s: string, mode: 'upper' | 'lower' | 'asis'): string {
  return mode === 'upper' ? s.toUpperCase() : mode === 'lower' ? s.toLowerCase() : s
}
