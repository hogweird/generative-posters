// Just enough of an sfnt reader to get advance widths and names out of a font.
// No kerning, no GSUB/GPOS -- layout only needs to be roughly right.

export interface SfntInfo {
  unitsPerEm: number
  ascender: number
  descender: number
  capHeight: number
  weightClass: number
  family: string
  subfamily: string
  /** advance width (font units) for a code point, or undefined if not mapped */
  advance(codePoint: number): number | undefined
}

export function readSfnt(buf: Buffer): SfntInfo {
  const numTables = buf.readUInt16BE(4)
  const tables = new Map<string, { offset: number; length: number }>()
  for (let i = 0; i < numTables; i++) {
    const p = 12 + i * 16
    tables.set(buf.toString('latin1', p, p + 4), { offset: buf.readUInt32BE(p + 8), length: buf.readUInt32BE(p + 12) })
  }
  const table = (tag: string) => {
    const t = tables.get(tag)
    if (!t) throw new Error(`font has no ${tag} table`)
    return t.offset
  }

  const head = table('head')
  const unitsPerEm = buf.readUInt16BE(head + 18)

  const hhea = table('hhea')
  const ascender = buf.readInt16BE(hhea + 4)
  const descender = buf.readInt16BE(hhea + 6)
  const numHMetrics = buf.readUInt16BE(hhea + 34)

  const os2 = tables.has('OS/2') ? table('OS/2') : -1
  const weightClass = os2 >= 0 ? buf.readUInt16BE(os2 + 4) : 400
  // sCapHeight only exists from OS/2 version 2 on
  const capHeight = os2 >= 0 && buf.readUInt16BE(os2) >= 2 ? buf.readInt16BE(os2 + 88) : Math.round(ascender * 0.7)

  const hmtx = table('hmtx')
  const glyphAdvance = (gid: number) => buf.readUInt16BE(hmtx + Math.min(gid, numHMetrics - 1) * 4)

  const cmap = readCmap(buf, table('cmap'))
  const names = readNames(buf, table('name'))

  return {
    unitsPerEm,
    ascender,
    descender,
    capHeight,
    weightClass,
    family: names.get(16) ?? names.get(1) ?? '',
    subfamily: names.get(17) ?? names.get(2) ?? '',
    advance(cp) {
      const gid = cmap(cp)
      return gid ? glyphAdvance(gid) : undefined
    },
  }
}

function readCmap(buf: Buffer, cmap: number): (cp: number) => number {
  const n = buf.readUInt16BE(cmap + 2)
  let best: { offset: number; format: number } | undefined
  for (let i = 0; i < n; i++) {
    const p = cmap + 4 + i * 8
    const platform = buf.readUInt16BE(p)
    const encoding = buf.readUInt16BE(p + 2)
    const offset = cmap + buf.readUInt32BE(p + 4)
    const format = buf.readUInt16BE(offset)
    const unicode = platform === 0 || (platform === 3 && (encoding === 1 || encoding === 10))
    if (!unicode || (format !== 4 && format !== 12)) continue
    // prefer format 12 (full unicode) when both are there
    if (!best || format === 12) best = { offset, format }
  }
  if (!best) throw new Error('no usable unicode cmap subtable')
  return best.format === 12 ? cmapFormat12(buf, best.offset) : cmapFormat4(buf, best.offset)
}

function cmapFormat4(buf: Buffer, p: number): (cp: number) => number {
  const segX2 = buf.readUInt16BE(p + 6)
  const ends = p + 14
  const starts = ends + segX2 + 2
  const deltas = starts + segX2
  const rangeOffsets = deltas + segX2
  return (cp) => {
    if (cp > 0xffff) return 0
    for (let i = 0; i < segX2; i += 2) {
      const end = buf.readUInt16BE(ends + i)
      if (cp > end) continue
      const start = buf.readUInt16BE(starts + i)
      if (cp < start) return 0
      const delta = buf.readUInt16BE(deltas + i)
      const ro = buf.readUInt16BE(rangeOffsets + i)
      if (ro === 0) return (cp + delta) & 0xffff
      const gid = buf.readUInt16BE(rangeOffsets + i + ro + (cp - start) * 2)
      return gid === 0 ? 0 : (gid + delta) & 0xffff
    }
    return 0
  }
}

function cmapFormat12(buf: Buffer, p: number): (cp: number) => number {
  const groups = buf.readUInt32BE(p + 12)
  return (cp) => {
    for (let i = 0; i < groups; i++) {
      const g = p + 16 + i * 12
      const start = buf.readUInt32BE(g)
      const end = buf.readUInt32BE(g + 4)
      if (cp >= start && cp <= end) return buf.readUInt32BE(g + 8) + (cp - start)
    }
    return 0
  }
}

function readNames(buf: Buffer, p: number): Map<number, string> {
  const count = buf.readUInt16BE(p + 2)
  const strings = p + buf.readUInt16BE(p + 4)
  const out = new Map<number, string>()
  for (let i = 0; i < count; i++) {
    const r = p + 6 + i * 12
    const platform = buf.readUInt16BE(r)
    const lang = buf.readUInt16BE(r + 4)
    const id = buf.readUInt16BE(r + 6)
    const len = buf.readUInt16BE(r + 8)
    const off = strings + buf.readUInt16BE(r + 10)
    // windows / en-US only; that's what every google font has anyway
    if (platform !== 3 || lang !== 0x409 || out.has(id)) continue
    const raw = buf.subarray(off, off + len)
    let s = ''
    for (let j = 0; j + 1 < raw.length; j += 2) s += String.fromCharCode(raw.readUInt16BE(j))
    out.set(id, s)
  }
  return out
}
