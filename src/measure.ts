import type { Face } from './fonts/faces.js'

// Average advance per family in em, eyeballed from a couple of renders.
// TODO: read real widths from the font files at some point
const AVG: Record<string, number> = {
  Inter: 0.56,
  'Space Grotesk': 0.58,
  'Archivo Black': 0.72,
  'Bebas Neue': 0.4,
  'Playfair Display': 0.5,
}

/**
 * Width of a single line at `size`. `tracking` is letter-spacing in em
 * (so -0.02 = -2%), same as what ends up in the svg.
 */
export function measure(text: string, face: Face, size: number, tracking = 0): number {
  const avg = (AVG[face.family] ?? 0.55) * (face.weight >= 700 ? 1.06 : 1)
  const n = [...text].length
  return n * avg * size + Math.max(0, n - 1) * tracking * size
}

/** font size at which `text` is exactly `width` wide */
export function fitSize(text: string, face: Face, width: number, tracking = 0): number {
  const at1 = measure(text, face, 1, tracking)
  return at1 > 0 ? width / at1 : width
}

/** largest size that fits every line into `width` */
export function fitLines(lines: string[], face: Face, width: number, tracking = 0): number {
  return Math.min(...lines.map((l) => fitSize(l, face, width, tracking)))
}

/** greedy word wrap */
export function wrap(text: string, face: Face, size: number, width: number, tracking = 0): string[] {
  const words = text.split(/\s+/).filter(Boolean)
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    const next = line ? `${line} ${w}` : w
    if (line && measure(next, face, size, tracking) > width) {
      lines.push(line)
      line = w
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

export function capHeight(_face: Face, size: number): number {
  return size * 0.72
}
