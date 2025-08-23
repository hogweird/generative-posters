import { describe, expect, it } from 'vitest'
import { renderPng } from '../src/node/png.js'
import { generate } from '../src/poster.js'

const PNG_SIG = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const size = (png: Buffer) => ({ w: png.readUInt32BE(16), h: png.readUInt32BE(20) })

describe('png export', () => {
  it('renders the same bytes twice', () => {
    const { svg } = generate({ seed: 'png', style: 'bauhaus' })
    const a = renderPng(svg, { width: 200 })
    const b = renderPng(svg, { width: 200 })
    expect(a.subarray(0, 8)).toEqual(PNG_SIG)
    expect(a.equals(b)).toBe(true)
  })

  it('scales to the requested width and keeps the ratio', () => {
    const { svg } = generate({ seed: 'png', style: 'swiss' })
    expect(size(renderPng(svg, { width: 300 }))).toEqual({ w: 300, h: 424 })
  })

  it('actually draws the text (fonts loaded)', () => {
    // same poster with the headline coloured away vs. not: if fonts were
    // missing both would come out identical
    const { svg } = generate({ seed: 'png-text', style: 'swiss', title: 'WWWW' })
    const noText = svg.replace(/<text[^>]*>[^<]*<\/text>/g, '')
    expect(renderPng(svg, { width: 150 }).equals(renderPng(noText, { width: 150 }))).toBe(false)
  })
})
