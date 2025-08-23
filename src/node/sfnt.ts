// Just enough of an sfnt reader to see what a font calls itself.

export interface SfntInfo {
  unitsPerEm: number
  weightClass: number
  family: string
  subfamily: string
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
  const os2 = tables.has('OS/2') ? table('OS/2') : -1
  const names = readNames(buf, table('name'))

  return {
    unitsPerEm: buf.readUInt16BE(head + 18),
    weightClass: os2 >= 0 ? buf.readUInt16BE(os2 + 4) : 400,
    family: names.get(16) ?? names.get(1) ?? '',
    subfamily: names.get(17) ?? names.get(2) ?? '',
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
