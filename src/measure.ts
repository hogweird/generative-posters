import { faceKey, type Face } from './fonts/faces.js'
import { METRICS, type FaceMetrics } from './fonts/metrics.js'

export function metricsFor(face: Face): FaceMetrics {
  const m = METRICS[faceKey(face)]
  if (!m) throw new Error(`no metrics for ${faceKey(face)} (run the metrics script?)`)
  return m
}

function advance(m: FaceMetrics, ch: string): number {
  const cp = ch.codePointAt(0)!
  if (cp >= 32 && cp < 127) return m.ascii[cp - 32]!
  return m.extra[ch] ?? m.fallback
}

/**
 * Width of a single line at `size`. `tracking` is letter-spacing in em
 * (so -0.02 = -2%), same as what ends up in the svg.
 */
export function measure(text: string, face: Face, size: number, tracking = 0): number {
  const m = metricsFor(face)
  let w = 0
  let n = 0
  for (const ch of text) {
    w += advance(m, ch)
    n++
  }
  return (w / 1000) * size + Math.max(0, n - 1) * tracking * size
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

export function capHeight(face: Face, size: number): number {
  return (metricsFor(face).capHeight / 1000) * size
}
