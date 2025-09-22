import type { Rect } from './grid.js'

export type Pt = [number, number]

/** points of a w x h rectangle centred on (cx, cy), turned by `deg` */
export function rotatedRect(cx: number, cy: number, w: number, h: number, deg: number): Pt[] {
  const a = (deg * Math.PI) / 180
  const cos = Math.cos(a)
  const sin = Math.sin(a)
  return ([[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]] as Pt[]).map(([x, y]) => [
    cx + x * cos - y * sin,
    cy + x * sin + y * cos,
  ])
}

/**
 * Sutherland-Hodgman against an axis-aligned rect. Used instead of
 * <clipPath> because clip ids collide when several posters sit inline
 * in one html page.
 */
export function clipToRect(poly: Pt[], r: Rect): Pt[] {
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p[0] >= r.x, (a, b) => atX(a, b, r.x)],
    [(p) => p[0] <= r.x + r.w, (a, b) => atX(a, b, r.x + r.w)],
    [(p) => p[1] >= r.y, (a, b) => atY(a, b, r.y)],
    [(p) => p[1] <= r.y + r.h, (a, b) => atY(a, b, r.y + r.h)],
  ]
  let out = poly
  for (const [inside, cross] of edges) {
    const input = out
    out = []
    for (let i = 0; i < input.length; i++) {
      const cur = input[i]!
      const prev = input[(i + input.length - 1) % input.length]!
      if (inside(cur)) {
        if (!inside(prev)) out.push(cross(prev, cur))
        out.push(cur)
      } else if (inside(prev)) {
        out.push(cross(prev, cur))
      }
    }
    if (out.length === 0) break
  }
  return out
}

function atX(a: Pt, b: Pt, x: number): Pt {
  const t = (x - a[0]) / (b[0] - a[0])
  return [x, a[1] + t * (b[1] - a[1])]
}

function atY(a: Pt, b: Pt, y: number): Pt {
  const t = (y - a[1]) / (b[1] - a[1])
  return [a[0] + t * (b[0] - a[0]), y]
}
