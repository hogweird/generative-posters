import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { allFaces } from '../src/fonts/faces.js'
import { loadFace, woffPath } from '../src/node/fonts.js'
import { readSfnt } from '../src/node/sfnt.js'
import { isWoff, woffToSfnt } from '../src/node/woff.js'

describe('woff -> sfnt', () => {
  it('rejects things that are not woff', () => {
    expect(() => woffToSfnt(Buffer.from('definitely not a font, just some bytes here, long enough'))).toThrow(/not a woff/)
  })

  it('produces a truetype header with the same tables', () => {
    const woff = readFileSync(woffPath(allFaces()[0]!))
    expect(isWoff(woff)).toBe(true)
    const ttf = woffToSfnt(woff)
    expect(ttf.readUInt32BE(0)).toBe(0x00010000)
    expect(ttf.readUInt16BE(4)).toBe(woff.readUInt16BE(12))
    // every table offset is 4-byte aligned
    for (let i = 0; i < ttf.readUInt16BE(4); i++) expect(ttf.readUInt32BE(12 + i * 16 + 8) % 4).toBe(0)
  })

  // resvg picks fonts by the name inside the file, so these have to line up
  it.each(allFaces().map((f) => [`${f.family} ${f.weight} ${f.style}`, f] as const))('%s: name table matches', (_, face) => {
    const info = readSfnt(loadFace(face))
    expect(info.family).toBe(face.local ?? face.family)
    expect(info.weightClass).toBe(face.weight)
    expect(info.advance('H'.codePointAt(0)!)).toBeGreaterThan(0)
  })
})
