import { describe, expect, it } from 'vitest'
import { allFaces, faceKey, FONTS } from '../src/fonts/faces.js'
import { METRICS } from '../src/fonts/metrics.js'
import { capHeight, fitLines, fitSize, measure, wrap } from '../src/measure.js'

describe('metrics', () => {
  it('has an entry for every face', () => {
    for (const f of allFaces()) expect(METRICS[faceKey(f)], faceKey(f)).toBeDefined()
  })

  it('bold is wider than regular, bebas is narrow', () => {
    const w = (f: (typeof FONTS)[keyof typeof FONTS]) => measure('Structure', f, 100)
    expect(w(FONTS.interBold)).toBeGreaterThan(w(FONTS.inter))
    expect(w(FONTS.bebas)).toBeLessThan(w(FONTS.inter))
  })
})

describe('measure', () => {
  it('scales linearly with size', () => {
    expect(measure('grid', FONTS.inter, 40)).toBeCloseTo(measure('grid', FONTS.inter, 20) * 2)
  })

  it('tracking adds space between letters only', () => {
    const plain = measure('abc', FONTS.inter, 10)
    expect(measure('abc', FONTS.inter, 10, 0.1)).toBeCloseTo(plain + 2)
  })

  it('falls back for characters the font lacks', () => {
    expect(measure('一', FONTS.inter, 10)).toBeGreaterThan(0)
  })

  it('fitSize hits the width', () => {
    const size = fitSize('concrete', FONTS.interBold, 480, -0.04)
    expect(measure('concrete', FONTS.interBold, size, -0.04)).toBeCloseTo(480)
  })

  it('fitLines is limited by the longest line', () => {
    const size = fitLines(['a', 'longer line'], FONTS.inter, 300)
    expect(size).toBeCloseTo(fitSize('longer line', FONTS.inter, 300))
  })

  it('wrap keeps every line inside the width', () => {
    const lines = wrap('symposium on structure and noise and other things', FONTS.inter, 14, 120)
    expect(lines.length).toBeGreaterThan(1)
    for (const l of lines.filter((l) => l.includes(' '))) expect(measure(l, FONTS.inter, 14)).toBeLessThanOrEqual(120)
  })

  it('cap height is below the em', () => {
    expect(capHeight(FONTS.inter, 100)).toBeGreaterThan(60)
    expect(capHeight(FONTS.inter, 100)).toBeLessThan(80)
  })
})
