import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join } from 'node:path'
import { allFaces, fontsourceFile, type Face } from '../fonts/faces.js'
import { woffToSfnt } from './woff.js'

const require = createRequire(import.meta.url)

export function woffPath(face: Face): string {
  const { pkg, file } = fontsourceFile(face)
  return require.resolve(`${pkg}/files/${file}.woff`)
}

/** decoded sfnt bytes for a face */
export function loadFace(face: Face): Buffer {
  return woffToSfnt(readFileSync(woffPath(face)))
}

function cacheDir(fromFile: string): string {
  const i = fromFile.lastIndexOf('node_modules')
  const base = i >= 0 ? fromFile.slice(0, i + 'node_modules'.length) : dirname(fromFile)
  return join(base, '.cache', 'generative-posters')
}

/**
 * resvg-js only takes font *paths* (no buffers in the node build), so decode
 * every face once and keep the .ttf next to node_modules.
 */
export function fontFiles(faces: Face[] = allFaces()): string[] {
  return faces.map((face) => {
    const src = woffPath(face)
    const dir = cacheDir(src)
    const out = join(dir, `${fontsourceFile(face).file}.ttf`)
    if (!existsSync(out)) {
      mkdirSync(dir, { recursive: true })
      writeFileSync(out, woffToSfnt(readFileSync(src)))
    }
    return out
  })
}
