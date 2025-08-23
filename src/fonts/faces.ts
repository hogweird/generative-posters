// Font faces the styles are allowed to use. Family names must match what the
// font files report in their name table, otherwise resvg silently falls back.

export interface Face {
  family: string
  weight: number
  style: 'normal' | 'italic'
  /**
   * Family name inside the font file when it isn't `family`. Static instances
   * of some fonts register as their own family (Inter 900 = "Inter Black"),
   * so resvg needs that name; browsers go by the @font-face name instead.
   */
  local?: string
}

const face = (family: string, weight = 400, style: Face['style'] = 'normal', local?: string): Face =>
  local ? { family, weight, style, local } : { family, weight, style }

export const FONTS = {
  inter: face('Inter', 400),
  interBold: face('Inter', 700),
  interBlack: face('Inter', 900, 'normal', 'Inter Black'),
  grotesk: face('Space Grotesk', 400),
  groteskBold: face('Space Grotesk', 700),
  archivo: face('Archivo Black', 400),
  bebas: face('Bebas Neue', 400),
  playfairItalic: face('Playfair Display', 400, 'italic'),
  playfairBold: face('Playfair Display', 700),
} as const satisfies Record<string, Face>

export type FontName = keyof typeof FONTS

/** value for the svg font-family attribute */
export function fontFamily(f: Face): string {
  const generic = f.family.startsWith('Playfair') ? 'serif' : 'sans-serif'
  return [f.local, f.family, generic].filter(Boolean).join(', ')
}

export function faceKey(f: Face): string {
  return `${f.family}/${f.weight}/${f.style}`
}

/** fontsource package + file stem (latin subset) for each face */
export function fontsourceFile(f: Face): { pkg: string; file: string } {
  const slug = f.family.toLowerCase().replace(/\s+/g, '-')
  return { pkg: `@fontsource/${slug}`, file: `${slug}-latin-${f.weight}-${f.style}` }
}

export function allFaces(): Face[] {
  return Object.values(FONTS)
}
