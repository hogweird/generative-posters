import { Resvg } from '@resvg/resvg-js'
import { fontFiles } from './fonts.js'

export interface PngOptions {
  /** output width in px; height follows the poster ratio */
  width?: number
  background?: string
}

let cachedFonts: string[] | undefined

export function renderPng(svg: string, opts: PngOptions = {}): Buffer {
  cachedFonts ??= fontFiles()
  const resvg = new Resvg(svg, {
    fitTo: opts.width ? { mode: 'width', value: opts.width } : { mode: 'original' },
    background: opts.background,
    font: {
      loadSystemFonts: false,
      fontFiles: cachedFonts,
      defaultFontFamily: 'Inter',
    },
    shapeRendering: 2,
    textRendering: 1,
  })
  return resvg.render().asPng()
}
