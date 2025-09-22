import { describe, expect, it } from 'vitest'
import { clipToRect, rotatedRect, type Pt } from '../src/geom.js'

const box = { x: 0, y: 0, w: 100, h: 100 }
const inside = (p: Pt) => p[0] >= -1e-9 && p[0] <= 100 + 1e-9 && p[1] >= -1e-9 && p[1] <= 100 + 1e-9

describe('geom', () => {
  it('rotatedRect at 0° is just the rect', () => {
    expect(rotatedRect(50, 50, 20, 10, 0)).toEqual([[40, 45], [60, 45], [60, 55], [40, 55]])
  })

  it('leaves a polygon that is already inside alone', () => {
    const p: Pt[] = [[10, 10], [90, 10], [90, 90]]
    expect(clipToRect(p, box)).toEqual(p)
  })

  it('cuts a long diagonal band at the edges', () => {
    const out = clipToRect(rotatedRect(50, 50, 400, 20, -45), box)
    expect(out.length).toBeGreaterThanOrEqual(4)
    expect(out.every(inside)).toBe(true)
  })

  it('returns nothing when the polygon misses the rect', () => {
    expect(clipToRect(rotatedRect(300, 300, 20, 20, 30), box)).toEqual([])
  })
})
