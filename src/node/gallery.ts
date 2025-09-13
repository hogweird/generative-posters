import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { generate } from '../poster.js'
import { isStyleName, type StyleName } from '../presets/index.js'
import { renderPng } from './png.js'

export interface Favourite {
  seed: string
  style: StyleName
  note?: string
}

// gallery pngs are committed, so keep them small. --width for a one-off bigger set.
const GALLERY_WIDTH = 360

export function readFavourites(dir = 'gallery'): Favourite[] {
  const list = JSON.parse(readFileSync(join(dir, 'favourites.json'), 'utf8')) as Favourite[]
  for (const f of list) {
    if (!isStyleName(f.style)) throw new Error(`favourites.json: unknown style ${f.style} for seed ${f.seed}`)
  }
  return list
}

export function galleryFile(f: Favourite): string {
  return `${f.style}-${f.seed}.png`
}

export function renderGallery(opts: { dir?: string; width?: number } = {}): void {
  const dir = opts.dir ?? 'gallery'
  for (const fav of readFavourites(dir)) {
    const poster = generate({ seed: fav.seed, style: fav.style })
    const png = renderPng(poster.svg, { width: opts.width ?? GALLERY_WIDTH })
    writeFileSync(join(dir, galleryFile(fav)), png)
    console.log(`${galleryFile(fav)}  ${(png.length / 1024).toFixed(1)} kB  ${fav.note ?? ''}`)
  }
}
