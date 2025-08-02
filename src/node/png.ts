import { Resvg } from '@resvg/resvg-js'
import { createRequire } from 'node:module'
import { allFaces, type Face } from '../fonts/faces.js'

const require = createRequire(import.meta.url)

export interface PngOptions {
  /** output width in px; height follows the poster ratio */
  width?: number
  background?: string
}

function fontPath(f: Face): string {
  const slug = f.family.toLowerCase().replace(/\s+/g, '-')
  return require.resolve(`@fontsource/${slug}/files/${slug}-latin-${f.weight}-${f.style}.woff2`)
}

export function renderPng(svg: string, opts: PngOptions = {}): Buffer {
  const resvg = new Resvg(svg, {
    fitTo: opts.width ? { mode: 'width', value: opts.width } : { mode: 'original' },
    background: opts.background,
    font: {
      loadSystemFonts: false,
      // TODO: text doesn't render at all. files are found (resolve doesn't throw), resvg just ignores them?
      fontFiles: allFaces().map(fontPath),
      defaultFontFamily: 'Inter',
    },
    shapeRendering: 2,
    textRendering: 1,
  })
  return resvg.render().asPng()
}
