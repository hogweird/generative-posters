// Regenerates src/fonts/metrics.ts from the fontsource files.
//   npm run build && node dist/node/build-metrics.js
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { allFaces, faceKey } from '../fonts/faces.js'
import { loadFace } from './fonts.js'
import { readSfnt } from './sfnt.js'

// non-ascii characters the copy (or a --title) is likely to use
const EXTRA = '·–—‘’“”«»äöüßéèàçøå'

const target = fileURLToPath(new URL('../../src/fonts/metrics.ts', import.meta.url))

const entries: string[] = []
for (const face of allFaces()) {
  const info = readSfnt(loadFace(face))
  const k = 1000 / info.unitsPerEm
  const em = (v: number) => Math.round(v * k)
  const fallback = em(info.advance(0x6e) ?? info.unitsPerEm / 2) // 'n'
  const ascii: number[] = []
  for (let cp = 32; cp < 127; cp++) ascii.push(em(info.advance(cp) ?? fallback / k))
  const extra: Record<string, number> = {}
  for (const ch of EXTRA) {
    const a = info.advance(ch.codePointAt(0)!)
    if (a !== undefined) extra[ch] = em(a)
  }
  entries.push(
    `  ${JSON.stringify(faceKey(face))}: {\n` +
      `    family: ${JSON.stringify(info.family)},\n` +
      `    ascender: ${em(info.ascender)},\n` +
      `    descender: ${em(info.descender)},\n` +
      `    capHeight: ${em(info.capHeight)},\n` +
      `    fallback: ${fallback},\n` +
      `    ascii: [${ascii.join(', ')}],\n` +
      `    extra: ${JSON.stringify(extra)},\n` +
      `  },`,
  )
}

const src = `// Written by src/node/build-metrics.ts (npm run metrics) from the @fontsource files. Don't edit by hand.
// All values are per 1000 units of em.

export interface FaceMetrics {
  family: string
  ascender: number
  descender: number
  capHeight: number
  fallback: number
  /** advance widths for U+0020..U+007E */
  ascii: number[]
  extra: Record<string, number>
}

export const METRICS: Record<string, FaceMetrics> = {
${entries.join('\n')}
}
`
writeFileSync(target, src)
console.log(`wrote ${entries.length} faces to ${target}`)
