// Modular type scales. Sizes are in poster units (the SVG viewBox), not pt.

export const RATIOS = {
  minorThird: 1.2,
  majorThird: 1.25,
  perfectFourth: 4 / 3,
  augmentedFourth: Math.SQRT2,
  perfectFifth: 1.5,
  golden: 1.618,
} as const

export type RatioName = keyof typeof RATIOS

export interface TypeScale {
  base: number
  ratio: number
  /** step(0) = base, step(1) = base * ratio, step(-1) = base / ratio ... */
  step(n: number): number
}

export function typeScale(base: number, ratio: number): TypeScale {
  return {
    base,
    ratio,
    step: (n) => base * Math.pow(ratio, n),
  }
}
