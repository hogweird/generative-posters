import { createHash } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { generate } from '../src/poster.js'
import { STYLE_NAMES } from '../src/styles/index.js'

const SEEDS = ['a', 'b', 'poster', '1', '2', 'grid-7', 'concrete', 'zzz']
const sha = (s: string) => createHash('sha256').update(s).digest('hex').slice(0, 16)

describe.each(STYLE_NAMES)('%s', (style) => {
  it('same seed gives the exact same svg', () => {
    for (const seed of SEEDS) {
      expect(generate({ seed, style }).svg).toBe(generate({ seed, style }).svg)
    }
  })

  it('different seeds give different posters', () => {
    const all = new Set(SEEDS.map((seed) => generate({ seed, style }).svg))
    expect(all.size).toBe(SEEDS.length)
  })

  it('does not leak NaN/undefined into the markup', () => {
    for (let i = 0; i < 60; i++) {
      const { svg } = generate({ seed: `check-${i}`, style })
      expect(svg).not.toMatch(/NaN|undefined|Infinity|null/)
      expect(svg.startsWith('<svg')).toBe(true)
    }
  })

  // if this fails on purpose (composition rules changed), update with `npx vitest -u`
  // and re-render the gallery: old seeds won't look the same anymore
  it('output is pinned', () => {
    expect(Object.fromEntries(SEEDS.map((seed) => [seed, sha(generate({ seed, style }).svg)]))).toMatchSnapshot()
  })
})

describe('generate', () => {
  it('the seed picks a style when none is given, and always the same one', () => {
    const picked = SEEDS.map((seed) => generate({ seed }).style)
    expect(SEEDS.map((seed) => generate({ seed }).style)).toEqual(picked)
    expect(new Set(picked).size).toBeGreaterThan(1)
  })

  it('numbers and strings are the same seed', () => {
    expect(generate({ seed: 42 }).svg).toBe(generate({ seed: '42' }).svg)
  })

  it('a custom title ends up in the poster', () => {
    const { svg } = generate({ seed: 'x', style: 'swiss', title: 'Hello there' })
    expect(svg.toLowerCase()).toContain('hello')
  })

  it('escapes the title', () => {
    const { svg } = generate({ seed: 'x', style: 'swiss', title: 'R&D <night>' })
    expect(svg).not.toContain('<night>')
    expect(svg).toContain('&amp;')
  })

  it('never touches Math.random', () => {
    const orig = Math.random
    Math.random = () => {
      throw new Error('Math.random used')
    }
    try {
      for (const style of STYLE_NAMES) for (const seed of SEEDS) generate({ seed, style })
    } finally {
      Math.random = orig
    }
  })
})
