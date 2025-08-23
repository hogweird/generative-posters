import { inflateSync } from 'node:zlib'

// resvg (fontdb / ttf-parser underneath) only reads raw sfnt, and fontsource
// only ships woff + woff2. WOFF 1.0 is just sfnt tables, each optionally
// zlib-compressed, so unpacking it is cheap. woff2 would need brotli plus the
// glyf/loca transform -- not worth it while plain woff is in the package.

const WOFF_SIGNATURE = 0x774f4646 // 'wOFF'
const HEADER_SIZE = 44
const DIR_ENTRY_SIZE = 20

interface Table {
  tag: number
  checksum: number
  data: Buffer
}

export function isWoff(buf: Uint8Array): boolean {
  return buf.length >= 4 && Buffer.from(buf.buffer, buf.byteOffset, 4).readUInt32BE(0) === WOFF_SIGNATURE
}

export function woffToSfnt(input: Uint8Array): Buffer {
  const buf = Buffer.from(input.buffer, input.byteOffset, input.byteLength)
  if (buf.length < HEADER_SIZE || buf.readUInt32BE(0) !== WOFF_SIGNATURE) {
    throw new Error('not a woff file')
  }
  const flavor = buf.readUInt32BE(4)
  const numTables = buf.readUInt16BE(12)

  const tables: Table[] = []
  for (let i = 0; i < numTables; i++) {
    const p = HEADER_SIZE + i * DIR_ENTRY_SIZE
    const tag = buf.readUInt32BE(p)
    const offset = buf.readUInt32BE(p + 4)
    const compLength = buf.readUInt32BE(p + 8)
    const origLength = buf.readUInt32BE(p + 12)
    const checksum = buf.readUInt32BE(p + 16)
    const raw = buf.subarray(offset, offset + compLength)
    const data = compLength < origLength ? inflateSync(raw) : Buffer.from(raw)
    if (data.length !== origLength) {
      throw new Error(`table ${tagName(tag)}: expected ${origLength} bytes, got ${data.length}`)
    }
    tables.push({ tag, checksum, data })
  }
  // sfnt wants the directory sorted by tag; woff should already be, but cheap to make sure
  tables.sort((a, b) => a.tag - b.tag)

  let pow2 = 1
  let log2 = 0
  while (pow2 * 2 <= numTables) {
    pow2 *= 2
    log2++
  }
  const searchRange = pow2 * 16

  const dirSize = 12 + 16 * numTables
  const total = tables.reduce((n, t) => n + align4(t.data.length), dirSize)
  const out = Buffer.alloc(total)
  out.writeUInt32BE(flavor, 0)
  out.writeUInt16BE(numTables, 4)
  out.writeUInt16BE(searchRange, 6)
  out.writeUInt16BE(log2, 8)
  out.writeUInt16BE(numTables * 16 - searchRange, 10)

  let offset = dirSize
  tables.forEach((t, i) => {
    const rec = 12 + i * 16
    out.writeUInt32BE(t.tag, rec)
    out.writeUInt32BE(t.checksum, rec + 4)
    out.writeUInt32BE(offset, rec + 8)
    out.writeUInt32BE(t.data.length, rec + 12)
    t.data.copy(out, offset)
    offset += align4(t.data.length)
  })
  return out
}

function align4(n: number): number {
  return (n + 3) & ~3
}

export function tagName(tag: number): string {
  return String.fromCharCode((tag >>> 24) & 255, (tag >>> 16) & 255, (tag >>> 8) & 255, tag & 255)
}
