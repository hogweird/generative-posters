import { describe, expect, it } from 'vitest'
import { cell, colX, makeGrid, rowY, snapBaseline, spanH, spanW } from '../src/grid.js'

const g = makeGrid({ width: 600, height: 848, cols: 12, rows: 8, margin: 50, gutter: 12 })

describe('grid', () => {
  it('columns and gutters fill the live area exactly', () => {
    expect(spanW(g, 12)).toBeCloseTo(500)
    expect(spanH(g, 8)).toBeCloseTo(748)
    expect(colX(g, 11) + g.colWidth).toBeCloseTo(550)
    expect(rowY(g, 7) + g.rowHeight).toBeCloseTo(798)
  })

  it('cell() spans gutters between columns', () => {
    const c = cell(g, 2, 1, 3, 2)
    expect(c.x).toBeCloseTo(colX(g, 2))
    expect(c.w).toBeCloseTo(g.colWidth * 3 + g.gutter * 2)
    expect(c.h).toBeCloseTo(g.rowHeight * 2 + g.gutter)
  })

  it('accepts per-side margins', () => {
    const g2 = makeGrid({ width: 600, height: 848, cols: 4, rows: 4, gutter: 10, margin: { top: 80, right: 20, bottom: 40, left: 60 } })
    expect(g2.inner).toEqual({ x: 60, y: 80, w: 520, h: 728 })
  })

  it('refuses grids that do not fit', () => {
    expect(() => makeGrid({ width: 100, height: 100, cols: 20, rows: 2, margin: 10, gutter: 10 })).toThrow(/doesn't fit/)
  })

  it('snaps to the baseline grid', () => {
    expect((snapBaseline(g, 103) - g.inner.y) % g.baseline).toBeCloseTo(0)
  })
})
