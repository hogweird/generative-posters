import { describe, expect, it } from 'vitest'
import { hashSeed, Rng } from '../src/rng.js'

const take = (rng: Rng, n: number) => Array.from({ length: n }, () => rng.next())

describe('rng', () => {
  it('same seed, same sequence', () => {
    expect(take(new Rng('poster'), 50)).toEqual(take(new Rng('poster'), 50))
  })

  it('different seeds diverge', () => {
    expect(take(new Rng('a'), 5)).not.toEqual(take(new Rng('b'), 5))
  })

  it('hash is a stable uint32', () => {
    // pinned: changing the hash would silently change every seed
    expect(hashSeed('')).toBe(hashSeed(''))
    expect(hashSeed('swiss')).toMatchInlineSnapshot(`2291873741`)
    for (const s of ['', 'a', 'seed-1', 'ÜBER', '🙂']) {
      const h = hashSeed(s)
      expect(Number.isInteger(h)).toBe(true)
      expect(h).toBeGreaterThanOrEqual(0)
      expect(h).toBeLessThan(2 ** 32)
    }
  })

  it('next() stays in [0, 1)', () => {
    for (const x of take(new Rng('range'), 10_000)) {
      expect(x).toBeGreaterThanOrEqual(0)
      expect(x).toBeLessThan(1)
    }
  })

  it('int() is inclusive on both ends', () => {
    const rng = new Rng('int')
    const seen = new Set<number>()
    for (let i = 0; i < 2000; i++) seen.add(rng.int(1, 4))
    expect([...seen].sort()).toEqual([1, 2, 3, 4])
  })

  it('weighted() roughly follows the weights', () => {
    const rng = new Rng('weights')
    const counts = { a: 0, b: 0 }
    for (let i = 0; i < 10_000; i++) counts[rng.weighted<'a' | 'b'>([['a', 3], ['b', 1]])]++
    expect(counts.a / counts.b).toBeGreaterThan(2.6)
    expect(counts.a / counts.b).toBeLessThan(3.4)
  })

  it('shuffle keeps the items', () => {
    const items = [1, 2, 3, 4, 5, 6, 7]
    expect(new Rng('s').shuffle(items).sort()).toEqual(items)
  })

  it('pick() on an empty list throws instead of returning undefined', () => {
    expect(() => new Rng('x').pick([])).toThrow()
  })

  it('forks are independent of how much the parent was used', () => {
    const a = new Rng('root')
    const b = new Rng('root')
    take(b, 17)
    expect(take(a.fork('layout'), 5)).toEqual(take(b.fork('layout'), 5))
    expect(take(a.fork('layout'), 5)).not.toEqual(take(a.fork('palette'), 5))
  })
})
