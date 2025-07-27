import { bauhaus } from './bauhaus.js'
import { brutalism } from './brutalism.js'
import { swiss } from './swiss.js'
import { STYLE_NAMES, type Style, type StyleName } from './types.js'

export const STYLES: Record<StyleName, Style> = { swiss, brutalism, bauhaus }

export function isStyleName(s: string): s is StyleName {
  return (STYLE_NAMES as readonly string[]).includes(s)
}

export { STYLE_NAMES, type Style, type StyleName }
