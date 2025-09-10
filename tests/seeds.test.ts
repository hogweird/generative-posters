import { describe, expect, it } from 'vitest'
import { stepSeed } from '../src/seeds.js'

describe('stepSeed', () => {
  it.each([
    ['foo', 1, 'foo-1'],
    ['foo', 3, 'foo-3'],
    ['foo-1', 1, 'foo-2'],
    ['foo-1', -1, 'foo'],
    ['foo', -1, 'foo'],
    ['42', 1, '43'],
    ['42', -1, '41'],
    ['0', -1, '0'],
    ['a9', 1, 'a10'],
  ])('%s %+d -> %s', (seed, d, want) => {
    expect(stepSeed(seed, d)).toBe(want)
  })
})
